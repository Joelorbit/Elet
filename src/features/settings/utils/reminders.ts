import { Platform } from "react-native";
import type * as NotificationsModule from "expo-notifications";
import { getMonthlyCommemoration, getAnnualFeast } from "@/src/features/liturgy/utils/monthly-commemorations";
import { gregorianToEthiopian, isFastingDay } from "@/src/features/liturgy/utils/calendar";
import { getDailyBibleReference } from "@/src/features/bible/utils/daily-bible";
import { formatDateKey } from "@/src/features/streaks/utils/streaks";
import type {
  CustomReadingPlan,
  FastingPreferences,
  PrayerRoutine,
  UserPreferences,
} from "@/src/types/app";
import {
  isNativeAlarmAvailable,
  setNativeAlarms,
  scheduleNativeFullScreenAlarmInSeconds,
  openFullScreenIntentSettings,
  openExactAlarmSettings,
  requestIgnoreBatteryOptimizations,
  hasFullScreenIntentPermission,
  hasExactAlarmPermission,
  type NativeAlarmSpec,
} from "@/src/shared/utils/native-alarm";

export { openFullScreenIntentSettings, hasFullScreenIntentPermission, hasExactAlarmPermission };

let notificationsApi: typeof NotificationsModule | null = null;

async function getNotificationsApi() {
  if (Platform.OS === "web") return null;
  if (!notificationsApi) {
    try {
      notificationsApi = await import("expo-notifications");
    } catch {
      return null;
    }
  }
  return notificationsApi;
}

// Versioned IDs let Android recreate channel settings after users have an older,
// silent channel saved by the OS. Android channel settings cannot be edited later.
const DAILY_CHANNEL = "daily-practice-v2";
const PRAYER_CHANNEL = "prayer-routine-v2";
const FEAST_CHANNEL = "orthodox-feasts-v2";
const FASTING_CHANNEL = "fasting-alerts-v2";
const SCRIPTURE_CHANNEL = "daily-scripture-v2";

// Android tints the small notification icon with this colour. Dark brown vanished on
// dark notification shades (Samsung, Xiaomi, dark mode); gold reads on light and dark.
const NOTIFICATION_TINT = "#C89D42";

// Native alarm id ranges (see EletAlarmScheduler.kt: snooze uses 800000+, tests 990001).
const DEVOTION_ALARM_ID = 95001;
const FASTING_ALARM_ID = 95002;
const CUSTOM_FAST_ALARM_BASE = 96000;
const TEST_ALARM_ID = 990001;

/** Days ahead for date-specific content (saint of the day, verse of the day, fasting days). */
const CONTENT_DAYS_AHEAD = Platform.OS === "ios" ? 7 : 14;
const FASTING_DAYS_AHEAD = 60;

export async function requestNotificationPermissions(): Promise<boolean> {
  const Notifications = await getNotificationsApi();
  if (!Notifications) return false;

  try {
    const settings = await Notifications.getPermissionsAsync();
    let isGranted = settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

    if (!isGranted && settings.canAskAgain !== false) {
      const request = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
        },
      });
      isGranted = request.granted || request.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL || false;
    }

    return isGranted;
  } catch {
    return false;
  }
}

export async function openBatterySettings() {
  if (Platform.OS !== "android") return;
  if (await requestIgnoreBatteryOptimizations()) return;
  try {
    const IntentLauncher = await import("expo-intent-launcher");
    await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.APPLICATION_DETAILS_SETTINGS, {
      data: "package:me.eyuel.elet",
    });
  } catch {}
}

export async function openAlarmSettings() {
  if (Platform.OS !== "android") return;
  if (await openExactAlarmSettings()) return;
  try {
    const IntentLauncher = await import("expo-intent-launcher");
    await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.APPLICATION_DETAILS_SETTINGS, {
      data: "package:me.eyuel.elet",
    });
  } catch {}
}

export async function setupNotificationChannels(): Promise<void> {
  const Notifications = await getNotificationsApi();
  if (!Notifications || Platform.OS !== "android") return;

  try {
    await Notifications.setNotificationChannelAsync(DAILY_CHANNEL, {
      name: "Daily Practice & Reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#8E4424",
      enableVibrate: true,
      enableLights: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      showBadge: true,
    });

    await Notifications.setNotificationChannelAsync(PRAYER_CHANNEL, {
      name: "Seven Prayer Hours (ሰዓታት)",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 300, 200, 300],
      lightColor: "#C89D42",
      enableVibrate: true,
      enableLights: true,
      bypassDnd: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      showBadge: true,
      audioAttributes: {
        usage: Notifications.AndroidAudioUsage.ALARM,
        contentType: Notifications.AndroidAudioContentType.SONIFICATION,
      },
    });

    await Notifications.setNotificationChannelAsync(FEAST_CHANNEL, {
      name: "Daily Tabot & Feasts",
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: "#2D6A4F",
      enableVibrate: true,
      enableLights: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      showBadge: true,
    });

    await Notifications.setNotificationChannelAsync(FASTING_CHANNEL, {
      name: "Fasting Alarms & Break Times",
      importance: Notifications.AndroidImportance.MAX,
      lightColor: "#C89D42",
      enableVibrate: true,
      enableLights: true,
      bypassDnd: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      showBadge: true,
      audioAttributes: {
        usage: Notifications.AndroidAudioUsage.ALARM,
        contentType: Notifications.AndroidAudioContentType.SONIFICATION,
      },
    });

    await Notifications.setNotificationChannelAsync(SCRIPTURE_CHANNEL, {
      name: "Daily Holy Scripture",
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: "#8E4424",
      enableVibrate: true,
      enableLights: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      showBadge: true,
    });
  } catch {
    // Ignore channel creation errors
  }
}

function buildTriggers(
  Notifications: typeof NotificationsModule,
  hour: number,
  minute: number,
  channelId: string,
  repeatDays?: number[]
): NotificationsModule.NotificationTriggerInput[] {
  if (!repeatDays || repeatDays.length === 0 || repeatDays.length === 7) {
    if (Platform.OS === "android") {
      return [{
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId,
      }];
    }
    return [{
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      hour,
      minute,
      repeats: true,
    }];
  }

  return repeatDays.map((day) => {
    if (Platform.OS === "android") {
      return {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: day + 1, // Expo uses 1=Sunday, 2=Monday, 7=Saturday
        hour,
        minute,
        channelId,
      };
    }
    return {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      weekday: day + 1,
      hour,
      minute,
      repeats: true,
    };
  });
}

function dateTrigger(
  Notifications: typeof NotificationsModule,
  date: Date,
  channelId: string
): NotificationsModule.NotificationTriggerInput {
  return {
    type: Notifications.SchedulableTriggerInputTypes.DATE,
    date,
    ...(Platform.OS === "android" ? { channelId } : {}),
  };
}

/** The next [count] calendar days at hh:mm that are still in the future. */
function upcomingDays(hour: number, minute: number, count: number, from = new Date()): Date[] {
  const result: Date[] = [];
  for (let offset = 0; result.length < count && offset < count + 1; offset++) {
    const d = new Date(from);
    d.setDate(d.getDate() + offset);
    d.setHours(hour, minute, 0, 0);
    if (d.getTime() > from.getTime()) result.push(d);
  }
  return result;
}

function parseDateKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(key);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/** Stable positive id in 1000..90999 from a string, avoiding ids already used. */
function stableAlarmId(key: string, used: Set<number>): number {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  let id = (Math.abs(hash) % 90000) + 1000;
  while (used.has(id)) id = id >= 90999 ? 1000 : id + 1;
  used.add(id);
  return id;
}

export interface ReminderSyncPayload {
  preferences: UserPreferences;
  prayers: PrayerRoutine[];
  readingPlans?: CustomReadingPlan[];
  fastingPreferences?: FastingPreferences;
  /** True once some prayer or reading is done today; skips tonight's streak reminder. */
  practicedToday?: boolean;
  /** Names of people on the active intercession list. */
  intercessionNames?: string[];
  /** Whether there is personal data worth backing up (notes, confessions, intercessions). */
  hasPersonalData?: boolean;
}

const BACKUP_INTERVAL_DAYS = 30;

/** "Abebe, Sara and 3 others" style list for notification bodies. */
function joinNames(names: string[], language: "am" | "en") {
  const shown = names.slice(0, 3);
  const rest = names.length - shown.length;
  if (rest <= 0) return shown.join(language === "am" ? "፣ " : ", ");
  return language === "am"
    ? `${shown.join("፣ ")} እና ሌሎች ${rest}`
    : `${shown.join(", ")} and ${rest} other${rest === 1 ? "" : "s"}`;
}

async function scheduleNotificationMulti(
  Notifications: typeof NotificationsModule,
  content: NotificationsModule.NotificationContentInput,
  triggers: NotificationsModule.NotificationTriggerInput[]
) {
  for (const trigger of triggers) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          ...content,
          priority: Notifications.AndroidNotificationPriority.MAX,
        },
        trigger,
      });
    } catch {
      // One bad trigger (e.g. a date that just passed) must not abort the rest.
    }
  }
}

interface AlarmText {
  titleAm: string;
  titleEn: string;
  subtitleAm: string;
  subtitleEn: string;
}

function localized(text: AlarmText, language: "am" | "en") {
  return {
    title: language === "am" ? text.titleAm : text.titleEn,
    body: language === "am" ? text.subtitleAm : text.subtitleEn,
  };
}

/** Fasting days in the coming window, from the Bahire Hasab calendar plus active personal fasts. */
function upcomingFastingDates(hour: number, minute: number, from = new Date()): number[] {
  return upcomingDays(hour, minute, FASTING_DAYS_AHEAD, from)
    .filter((d) => isFastingDay(d).isFast)
    .map((d) => d.getTime());
}

function customFastDates(
  plan: FastingPreferences["customFastPlans"][number],
  from = new Date()
): number[] {
  const start = parseDateKey(plan.startDateKey);
  const end = parseDateKey(plan.endDateKey);
  if (!start || !end) return [];
  const result: number[] = [];
  const cursor = new Date(Math.max(start.getTime(), new Date(from).setHours(0, 0, 0, 0)));
  let guard = 0;
  while (cursor.getTime() <= end.getTime() && guard++ < 400 && result.length < FASTING_DAYS_AHEAD) {
    const at = new Date(cursor);
    at.setHours(plan.breakFastHour ?? 15, plan.breakFastMinute ?? 0, 0, 0);
    if (at.getTime() > from.getTime() && !plan.completedDates?.includes(formatDateKey(cursor))) {
      result.push(at.getTime());
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}

// Syncs run on every settings change and every return to the foreground. Run them one
// at a time and collapse bursts, so cancel-then-reschedule never interleaves.
let syncRunning: Promise<void> | null = null;
let pendingPayload: ReminderSyncPayload | null = null;

export function syncAllAppReminders(store: ReminderSyncPayload): Promise<void> {
  pendingPayload = store;
  if (!syncRunning) {
    syncRunning = (async () => {
      try {
        while (pendingPayload) {
          const next = pendingPayload;
          pendingPayload = null;
          await runSync(next);
        }
      } finally {
        syncRunning = null;
      }
    })();
  }
  return syncRunning;
}

async function runSync(store: ReminderSyncPayload): Promise<void> {
  const { preferences, prayers, readingPlans, fastingPreferences } = store;
  const language = preferences.language;
  const useNative = Platform.OS === "android" && isNativeAlarmAvailable();
  const nativeSpecs: NativeAlarmSpec[] = [];
  const usedIds = new Set<number>();

  const Notifications = await getNotificationsApi();
  let notificationsReady = false;
  if (Notifications) {
    notificationsReady = await requestNotificationPermissions();
    if (notificationsReady) {
      await setupNotificationChannels();
      try {
        await Notifications.cancelAllScheduledNotificationsAsync();
      } catch {}
    }
  }

  /** Full alarms go to the native ringer on Android; everything else is a notification. */
  const schedule = async (args: {
    text: AlarmText;
    alarmMode: "full_alarm" | "notification_only";
    hour: number;
    minute: number;
    days?: number[];
    dates?: number[];
    channelId: string;
    color: string;
    nativeId: number;
    kind: NativeAlarmSpec["kind"];
  }) => {
    if (useNative && args.alarmMode === "full_alarm") {
      nativeSpecs.push({
        id: args.nativeId,
        hour: args.hour,
        minute: args.minute,
        days: args.days,
        dates: args.dates,
        kind: args.kind,
        ...args.text,
      });
      return;
    }
    if (!Notifications || !notificationsReady) return;
    const { title, body } = localized(args.text, language);
    const triggers = args.dates
      ? args.dates.map((t) => dateTrigger(Notifications, new Date(t), args.channelId))
      : buildTriggers(Notifications, args.hour, args.minute, args.channelId, args.days);
    await scheduleNotificationMulti(
      Notifications,
      {
        title,
        body,
        sound: true,
        color: args.color,
        data: { alarmMode: args.alarmMode, ...args.text },
      },
      triggers
    );
  };

  try {
    // 1. Morning devotion
    if (preferences.dailyReminderEnabled) {
      await schedule({
        text: {
          titleAm: "ዕለት • የጠዋት ጸሎትና ንባብ",
          titleEn: "Elet • Morning Devotion",
          subtitleAm: "ቀንዎን በእግዚአብሔር ቃልና በጸሎት ይጀምሩ።",
          subtitleEn: "Begin your day with prayer, holy scripture, and canonical reflection.",
        },
        alarmMode: preferences.reminderAlarmMode ?? "full_alarm",
        hour: preferences.reminderHour ?? 7,
        minute: preferences.reminderMinute ?? 30,
        days: preferences.reminderRepeatDays,
        channelId: DAILY_CHANNEL,
        color: NOTIFICATION_TINT,
        nativeId: DEVOTION_ALARM_ID,
        kind: "devotion",
      });
    }

    // 2–3. Saint of the day and verse of the day: content differs every day, so each
    // day is scheduled individually instead of repeating today's text forever.
    if (Notifications && notificationsReady) {
      if (preferences.feastReminderEnabled !== false) {
        for (const at of upcomingDays(preferences.feastReminderHour ?? 7, 30, CONTENT_DAYS_AHEAD)) {
          const eth = gregorianToEthiopian(at);
          const annualFeast = getAnnualFeast(eth.month, eth.day, eth.year);
          const commemoration = getMonthlyCommemoration(eth.day);
          const feastTitle = annualFeast
            ? annualFeast.title[language] || annualFeast.title.en
            : commemoration
            ? commemoration.title[language] || commemoration.title.en
            : language === "am"
            ? "የዕለቱ ቅዱስ መታሰቢያ"
            : "Daily Saint Commemoration";

          await scheduleNotificationMulti(
            Notifications,
            {
              title: language === "am" ? `የዕለቱ ቅዱስ ታቦት • ${feastTitle}` : `Daily Commemoration • ${feastTitle}`,
              body:
                language === "am"
                  ? `${eth.day} ቀን — ${commemoration?.description?.am || "የቅዱሳን በረከት ይደርብን።"}`
                  : commemoration?.description?.en || `Blessed commemoration of ${feastTitle}.`,
              sound: true,
              color: NOTIFICATION_TINT,
              data: { alarmMode: "notification_only", route: "/calendar" },
            },
            [dateTrigger(Notifications, at, FEAST_CHANNEL)]
          );
        }
      }

      if (preferences.dailyVerseReminderEnabled !== false) {
        for (const at of upcomingDays(12, 0, CONTENT_DAYS_AHEAD)) {
          const verse = getDailyBibleReference(at, language);
          await scheduleNotificationMulti(
            Notifications,
            {
              title:
                language === "am"
                  ? `የዕለቱ ቅዱስ ቃል • ${verse.reference.am}`
                  : `Daily Holy Scripture • ${verse.reference.en}`,
              body: `«${verse.verseText}»`,
              sound: true,
              color: NOTIFICATION_TINT,
              data: { alarmMode: "notification_only", route: "/daily-scripture" },
            },
            [dateTrigger(Notifications, at, SCRIPTURE_CHANNEL)]
          );
        }
      }

      // 4. Evening streak protection (8:30 PM), skipped tonight once today is already kept
      if (preferences.streakProtectionReminderEnabled !== false) {
        const evenings = upcomingDays(20, 30, 7).filter(
          (d) => !(store.practicedToday && d.toDateString() === new Date().toDateString())
        );
        for (const at of evenings) {
          await scheduleNotificationMulti(
            Notifications,
            {
              title: language === "am" ? "ዕለት • የጸሎት ጽናት ማሳሰቢያ" : "Elet • Daily Devotion Reminder",
              body:
                language === "am"
                  ? "የዛሬውን የሠርክ ወይም የንዋም ጸሎት ለመፈጸም ጥቂት ደቂቃዎችን ይውሰዱ።"
                  : "Take a few moments for your evening or compline prayer before the day concludes.",
              sound: true,
              color: NOTIFICATION_TINT,
              data: { alarmMode: "notification_only", route: "/practice" },
            },
            [dateTrigger(Notifications, at, DAILY_CHANNEL)]
          );
        }
      }

      // 4b. Weekly intercession remembrance (Sunday 6:00 PM)
      const names = (store.intercessionNames ?? []).filter((n) => n.trim());
      if (preferences.intercessionReminderEnabled !== false && names.length > 0) {
        await scheduleNotificationMulti(
          Notifications,
          {
            title: language === "am" ? "ዕለት • የምልጃ ጸሎት" : "Elet • Prayers of Intercession",
            body:
              language === "am"
                ? `በጸሎትዎ ያስቧቸው፦ ${joinNames(names, "am")}።`
                : `Remember in your prayers: ${joinNames(names, "en")}.`,
            sound: true,
            color: NOTIFICATION_TINT,
            data: { alarmMode: "notification_only", route: "/intercessions" },
          },
          buildTriggers(Notifications, 18, 0, DAILY_CHANNEL, [0])
        );
      }

      // 4c. Backup reminder, 30 days after the last export (once there is something to lose)
      if (preferences.backupReminderEnabled !== false && store.hasPersonalData) {
        const last = preferences.lastBackupAt ? new Date(preferences.lastBackupAt) : null;
        const due = new Date(last && !Number.isNaN(last.getTime()) ? last : Date.now());
        due.setDate(due.getDate() + (last ? BACKUP_INTERVAL_DAYS : 7));
        due.setHours(10, 0, 0, 0);
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(10, 0, 0, 0);
        const at = due.getTime() < tomorrow.getTime() ? tomorrow : due;
        await scheduleNotificationMulti(
          Notifications,
          {
            title: language === "am" ? "ዕለት • ውሂብዎን ያስቀምጡ" : "Elet • Keep your notes safe",
            body:
              language === "am"
                ? "ማስታወሻዎችዎ በዚህ ስልክ ብቻ ይገኛሉ። ከቅንብሮች ውስጥ ቅጂ ያስቀምጡ።"
                : "Your notes live only on this phone. Export a backup from Settings.",
            sound: true,
            color: NOTIFICATION_TINT,
            data: { alarmMode: "notification_only", route: "/settings" },
          },
          [dateTrigger(Notifications, at, DAILY_CHANNEL)]
        );
      }
    }

    // 5. Canonical and custom prayer hours (ሰዓታት)
    if (preferences.prayerRemindersEnabled !== false) {
      for (const prayer of prayers) {
        if (prayer.reminderEnabled === false || prayer.reminderHour === undefined) continue;
        await schedule({
          text: {
            titleAm: `የሰዓታት ጸሎት • ${prayer.title.am}`,
            titleEn: `Canonical Prayer • ${prayer.title.en}`,
            subtitleAm: `የ${prayer.timeLabel.am} የጸሎት ሰዓት ደርሷል — በጸሎትና በምስጋና ወደ ፈጣሪዎ ይቅረቡ።`,
            subtitleEn: `Canonical prayer hour: ${prayer.title.en}. Lift your heart in prayer.`,
          },
          alarmMode: prayer.alarmMode ?? "full_alarm",
          hour: prayer.reminderHour,
          minute: prayer.reminderMinute ?? 0,
          days: prayer.repeatDays,
          channelId: PRAYER_CHANNEL,
          color: NOTIFICATION_TINT,
          nativeId: stableAlarmId(`prayer:${prayer.id}`, usedIds),
          kind: "prayer",
        });
      }
    }

    // 6. Scripture reading plans
    if (preferences.readingRemindersEnabled !== false && readingPlans) {
      for (const reading of readingPlans) {
        if (reading.reminderEnabled === false || reading.reminderHour === undefined) continue;
        await schedule({
          text: {
            titleAm: `የመጽሐፍ ቅዱስ ንባብ • ${reading.title.am}`,
            titleEn: `Scripture Reading • ${reading.title.en}`,
            subtitleAm: `የዕለቱ የመጽሐፍ ቅዱስ ንባብ ሰዓት ደርሷል (${reading.reference})።`,
            subtitleEn: `Scripture reading reminder: ${reading.reference}.`,
          },
          alarmMode: reading.alarmMode ?? "notification_only",
          hour: reading.reminderHour,
          minute: reading.reminderMinute ?? 0,
          days: reading.repeatDays,
          channelId: SCRIPTURE_CHANNEL,
          color: NOTIFICATION_TINT,
          nativeId: stableAlarmId(`reading:${reading.id}`, usedIds),
          kind: "reading",
        });
      }
    }

    // 7. Break-fast hour, only on actual fasting days of the Church calendar.
    const fastingEnabled =
      preferences.fastingRemindersEnabled !== false && fastingPreferences?.fastingReminderEnabled !== false;
    if (fastingEnabled && fastingPreferences) {
      const hour = fastingPreferences.breakFastHour ?? 15;
      const minute = fastingPreferences.breakFastMinute ?? 0;
      const fastingText: AlarmText = {
        titleAm: "የጾም ፍጻሜ • መፍቻ ሰዓት ደርሷል",
        titleEn: "Fasting Completed • Break Fast Hour",
        subtitleAm: "የዛሬው የጾም ሰዓት ተፈጽሟል፤ በጸሎትና በምስጋና ይፍቱ። በረከቱ ይደርብን።",
        subtitleEn: "Today's canonical fasting hours are completed. Break fast with thanksgiving and prayer.",
      };
      const dates = upcomingFastingDates(hour, minute);
      if (dates.length > 0) {
        await schedule({
          text: fastingText,
          alarmMode: fastingPreferences.alarmMode ?? "full_alarm",
          hour,
          minute,
          dates: Platform.OS === "ios" ? dates.slice(0, 10) : dates,
          channelId: FASTING_CHANNEL,
          color: NOTIFICATION_TINT,
          nativeId: FASTING_ALARM_ID,
          kind: "fasting",
        });
      }

      // Personal fasting vows
      const plans = (fastingPreferences.customFastPlans ?? []).filter((p) => p.isActive);
      for (const [index, plan] of plans.entries()) {
        const planDates = customFastDates(plan);
        if (planDates.length === 0) continue;
        await schedule({
          text: {
            titleAm: `የግል ጾም • ${plan.title}`,
            titleEn: `Personal Fast • ${plan.title}`,
            subtitleAm: fastingText.subtitleAm,
            subtitleEn: fastingText.subtitleEn,
          },
          alarmMode: plan.alarmMode ?? "notification_only",
          hour: plan.breakFastHour ?? 15,
          minute: plan.breakFastMinute ?? 0,
          dates: Platform.OS === "ios" ? planDates.slice(0, 7) : planDates,
          channelId: FASTING_CHANNEL,
          color: NOTIFICATION_TINT,
          nativeId: CUSTOM_FAST_ALARM_BASE + index,
          kind: "fasting",
        });
      }
    }
  } catch {
    // Keep going: the native alarms below must still be saved.
  }

  // Native alarms do not need notification permission to ring, so always sync them.
  if (useNative) {
    await setNativeAlarms(nativeSpecs, language);
  }
}

export async function sendTestNotificationNow(language: "am" | "en" = "am"): Promise<boolean> {
  const Notifications = await getNotificationsApi();
  if (!Notifications) return false;

  try {
    const granted = await requestNotificationPermissions();
    if (!granted) return false;

    await setupNotificationChannels();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: language === "am" ? "ዕለት • የጸሎት ደወልና ማሳወቂያ" : "Elet • Canonical Bell & Notification",
        body:
          language === "am"
            ? "የሰዓታት ጸሎት፣ የአጽዋማትና የበዓላት ማሳወቂያ ሥርዓት በተሟላ ሁኔታ እየሠራ ነው።"
            : "Prayer bells, fasting alerts, and liturgical notifications are active.",
        sound: true,
        color: NOTIFICATION_TINT,
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: Platform.OS === "android" ? { channelId: DAILY_CHANNEL } : null,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Test alarm. On Android this uses the same native path as real alarms, so it rings
 * with the app swiped away and the screen locked.
 */
export async function scheduleTestAlarmInSeconds(
  seconds: number = 10,
  language: "am" | "en" = "am",
  customText?: Partial<AlarmText>
): Promise<boolean> {
  const text: AlarmText = {
    titleAm: customText?.titleAm || "የሰዓታት ጸሎት • የሙከራ ደወል",
    titleEn: customText?.titleEn || "Canonical Prayer • Test Alarm",
    subtitleAm: customText?.subtitleAm || "የጸሎት ደወሉ በትክክል እየሠራ ነው።",
    subtitleEn: customText?.subtitleEn || "Your prayer alarm is working.",
  };

  if (Platform.OS === "android" && isNativeAlarmAvailable()) {
    const { title, body } = localized(text, language);
    return scheduleNativeFullScreenAlarmInSeconds({
      alarmId: TEST_ALARM_ID,
      seconds,
      title,
      body,
      data: { ...text, kind: "test" },
    });
  }

  const Notifications = await getNotificationsApi();
  if (!Notifications) return false;

  try {
    const granted = await requestNotificationPermissions();
    if (!granted) return false;
    await setupNotificationChannels();
    const { title, body } = localized(text, language);
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        color: NOTIFICATION_TINT,
        priority: Notifications.AndroidNotificationPriority.MAX,
        data: { alarmMode: "full_alarm", ...text },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        repeats: false,
        ...(Platform.OS === "android" ? { channelId: PRAYER_CHANNEL } : {}),
      },
    });
    return true;
  } catch {
    return false;
  }
}
