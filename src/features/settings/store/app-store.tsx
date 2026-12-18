import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import type {
  AppLanguage,
  AppStateData,
  ConfessionSession,
  ConfessionTick,
  CustomFastPlan,
  CustomReadingPlan,
  FastingPreferences,
  Intercession,
  JournalNote,
  PenanceItem,
  PrayerRoutine,
  ReadingProgress,
  SpiritualFatherProfile,
  ThemeMode,
  UserPreferences,
} from "@/src/types/app";
import { formatDateKey } from "@/src/features/streaks/utils/streaks";
import { syncAllAppReminders } from "@/src/features/settings/utils/reminders";
import { AppState, Platform } from "react-native";
import { cancelAllNativeAlarms, updateHomeWidget } from "@/src/shared/utils/native-alarm";
import { buildWidgetSnapshot } from "@/src/features/liturgy/utils/widget-snapshot";

const STORAGE_KEY = "@elet_state_v3";

const DEFAULT_PRAYERS: PrayerRoutine[] = [
  {
    id: "prayer-morning",
    title: { am: "የነግህ ጸሎት (1 ሰዓት)", en: "Morning Prayer (1st Hour - 7:00 AM)" },
    timeLabel: { am: "ጠዋት 1፡00", en: "7:00 AM" },
    completedDates: [],
    custom: false,
    reminderHour: 7,
    reminderMinute: 0,
    reminderEnabled: true,
  },
  {
    id: "prayer-3rd",
    title: { am: "የሠለስት ጸሎት (3 ሰዓት)", en: "Third Hour Prayer (9:00 AM)" },
    timeLabel: { am: "ረፋድ 3፡00", en: "9:00 AM" },
    completedDates: [],
    custom: false,
    reminderHour: 9,
    reminderMinute: 0,
    reminderEnabled: true,
  },
  {
    id: "prayer-noon",
    title: { am: "የቀትር ጸሎት (6 ሰዓት)", en: "Sixth Hour Prayer (Noon - 12:00 PM)" },
    timeLabel: { am: "ቀትር 6፡00", en: "12:00 PM" },
    completedDates: [],
    custom: false,
    reminderHour: 12,
    reminderMinute: 0,
    reminderEnabled: true,
  },
  {
    id: "prayer-9th",
    title: { am: "የተስዓት ጸሎት (9 ሰዓት)", en: "Ninth Hour Prayer (3:00 PM)" },
    timeLabel: { am: "ከሰዓት 9፡00", en: "3:00 PM" },
    completedDates: [],
    custom: false,
    reminderHour: 15,
    reminderMinute: 0,
    reminderEnabled: true,
  },
  {
    id: "prayer-evening",
    title: { am: "የሰርክ ጸሎት (11 ሰዓት)", en: "Evening Prayer (11th Hour - 5:00 PM)" },
    timeLabel: { am: "ምሽት 11፡00", en: "5:00 PM" },
    completedDates: [],
    custom: false,
    reminderHour: 17,
    reminderMinute: 0,
    reminderEnabled: true,
  },
  {
    id: "prayer-bedtime",
    title: { am: "የንዋም ጸሎት (የመኝታ)", en: "Compline Prayer (Before Sleep)" },
    timeLabel: { am: "ምሽት 3፡00", en: "9:00 PM" },
    completedDates: [],
    custom: false,
    reminderHour: 21,
    reminderMinute: 0,
    reminderEnabled: true,
  },
  {
    id: "prayer-midnight",
    title: { am: "የመንፈቀ ሌሊት ጸሎት", en: "Midnight Office (መንፈቀ ሌሊት)" },
    timeLabel: { am: "እኩለ ሌሊት 6፡00", en: "12:00 AM" },
    completedDates: [],
    custom: false,
    reminderHour: 0,
    reminderMinute: 0,
    reminderEnabled: true,
  },
];

const DEFAULT_READINGS: CustomReadingPlan[] = [
  {
    id: "reading-1",
    theme: { am: "ወንጌል", en: "Gospels" },
    title: { am: "የማቴዎስ ወንጌል — ተራራው ስብከት", en: "Gospel of Matthew — Sermon on the Mount" },
    reference: "Matthew 5–7",
    completedDates: [],
    custom: false,
    reminderHour: 8,
    reminderMinute: 0,
    reminderEnabled: true,
  },
  {
    id: "reading-2",
    theme: { am: "ጥበብና መዝሙር", en: "Psalms & Wisdom" },
    title: { am: "መዝሙረ ዳዊት — የጠዋት ምስጋና", en: "Book of Psalms — Morning Praise" },
    reference: "Psalm 1–5",
    completedDates: [],
    custom: false,
    reminderHour: 13,
    reminderMinute: 0,
    reminderEnabled: true,
  },
  {
    id: "reading-3",
    theme: { am: "ቀኖና 81", en: "Canon 81" },
    title: { am: "መጽሐፈ ሄኖክ — የጻድቃን በረከት", en: "Book of Enoch — Blessing of the Righteous" },
    reference: "1 Enoch 1–2",
    completedDates: [],
    custom: false,
    reminderHour: 18,
    reminderMinute: 0,
    reminderEnabled: true,
  },
  {
    id: "reading-4",
    theme: { am: "መልእክታት", en: "Epistles" },
    title: { am: "ወደ ሮሜ ሰዎች — የእምነት ጽድቅ", en: "Epistle to the Romans — Life in the Spirit" },
    reference: "Romans 8",
    completedDates: [],
    custom: false,
    reminderHour: 20,
    reminderMinute: 0,
    reminderEnabled: true,
  },
];

function todayKeyForSync() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  language: "en",
  themeMode: "system",
  textScale: "standard",
  onboardingComplete: false,
  dailyReminderEnabled: true,
  reminderHour: 7,
  reminderMinute: 30,
  feastReminderEnabled: true,
  feastReminderHour: 7,
  prayerRemindersEnabled: true,
  fastingRemindersEnabled: true,
  readingRemindersEnabled: true,
  streakProtectionReminderEnabled: true,
  dailyVerseReminderEnabled: true,
  appLockEnabled: false,
  appLockMode: "none",
  autoLockTimeout: "immediately",
};

const DEFAULT_FASTING: FastingPreferences = {
  breakFastHour: 15,
  breakFastMinute: 0,
  hasFastingTargetSet: false,
  fastingReminderEnabled: true,
  customRules: [],
  personalVowNote: "",
  customFastPlans: [],
};

const isObject = (v: unknown): v is Record<string, any> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Drops fields with the wrong shape so a damaged or foreign file can't crash the app. */
export function sanitizeBackup(input: unknown): Partial<AppStateData> {
  if (!isObject(input)) throw new Error("Not an Elet backup");
  const out: Partial<AppStateData> = {};
  const arrayOf = <T,>(value: unknown, check: (item: any) => boolean): T[] | undefined =>
    Array.isArray(value) ? (value.filter(check) as T[]) : undefined;
  const hasId = (item: any) => isObject(item) && typeof item.id === "string";
  const withDates = (item: any) =>
    hasId(item) && (item.completedDates === undefined || Array.isArray(item.completedDates));

  if (isObject(input.preferences)) out.preferences = input.preferences as UserPreferences;
  out.prayers = arrayOf<PrayerRoutine>(input.prayers, withDates)?.map((p) => ({ ...p, completedDates: p.completedDates ?? [] }));
  out.readingPlans = arrayOf<CustomReadingPlan>(input.readingPlans, withDates)?.map((r) => ({ ...r, completedDates: r.completedDates ?? [] }));
  if (isObject(input.fastingPreferences)) {
    const f = input.fastingPreferences as FastingPreferences;
    out.fastingPreferences = { ...f, customFastPlans: arrayOf<CustomFastPlan>(f.customFastPlans, hasId) ?? [] };
  }
  if (isObject(input.spiritualFather)) {
    const sf = input.spiritualFather as SpiritualFatherProfile;
    out.spiritualFather = { ...sf, penanceItems: Array.isArray(sf.penanceItems) ? sf.penanceItems : [] };
  }
  if (isObject(input.readingProgress)) {
    const rp = input.readingProgress as ReadingProgress;
    out.readingProgress = {
      completedIds: Array.isArray(rp.completedIds) ? rp.completedIds : [],
      reflections: isObject(rp.reflections) ? (rp.reflections as Record<string, string>) : {},
      favoriteIds: Array.isArray(rp.favoriteIds) ? rp.favoriteIds : [],
    };
  }
  out.dailyPracticeDates = arrayOf<string>(input.dailyPracticeDates, (d) => typeof d === "string");
  out.notes = arrayOf<JournalNote>(input.notes, hasId);
  out.confessionSessions = arrayOf<ConfessionSession>(input.confessionSessions, hasId);
  out.confessionTicks = arrayOf<ConfessionTick>(input.confessionTicks, hasId);
  out.intercessions = arrayOf<Intercession>(input.intercessions, hasId)?.map((i) => ({
    ...i,
    prayedDates: Array.isArray(i.prayedDates) ? i.prayedDates : [],
  }));
  for (const key of Object.keys(out) as (keyof AppStateData)[]) {
    if (out[key] === undefined) delete out[key];
  }
  // A JSON file from another app has none of Elet's sections: refuse it rather
  // than report a restore that changed nothing.
  if (Object.keys(out).length === 0) throw new Error("Not an Elet backup");
  return out;
}

const DEFAULT_SPIRITUAL_FATHER: SpiritualFatherProfile = {
  name: "",
  church: "",
  phone: "",
  notes: "",
  penanceItems: [],
};

interface AppStoreContextType {
  preferences: UserPreferences;
  prayers: PrayerRoutine[];
  readingPlans: CustomReadingPlan[];
  fastingPreferences: FastingPreferences;
  spiritualFather: SpiritualFatherProfile;
  readingProgress: ReadingProgress;
  dailyPracticeDates: string[];
  notes: JournalNote[];
  confessionSessions: ConfessionSession[];
  confessionTicks: ConfessionTick[];
  intercessions: Intercession[];
  isReady: boolean;
  confessionLocked: boolean;
  setConfessionLocked: (locked: boolean) => void;
  setLanguage: (language: AppLanguage) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  togglePrayerCompletion: (prayerId: string) => void;
  addCustomPrayer: (prayer: { titleAm: string; titleEn: string; timeLabel: string; hour: number; minute?: number; repeatDays?: number[]; alarmMode?: "full_alarm" | "notification_only" }) => void;
  updatePrayer: (id: string, patch: Partial<PrayerRoutine>) => void;
  deletePrayer: (id: string) => void;
  toggleReadingCompletion: (readingId: string) => void;
  addCustomReading: (reading: { titleAm: string; titleEn: string; themeAm?: string; themeEn?: string; reference: string; hour?: number; minute?: number; repeatDays?: number[]; alarmMode?: "full_alarm" | "notification_only" }) => void;
  deleteReading: (id: string) => void;
  updateReading: (id: string, patch: Partial<CustomReadingPlan>) => void;
  createCustomFastPlan: (plan: Omit<CustomFastPlan, "id" | "createdAt" | "completedDates" | "isActive">) => void;
  toggleCustomFastDate: (planId: string, dateKey: string) => void;
  deleteCustomFastPlan: (planId: string) => void;
  updateFastingPreferences: (patch: Partial<FastingPreferences>) => void;
  togglePenanceItem: (penanceId: string) => void;
  addPenanceItem: (title: string, targetCount?: number) => void;
  updatePenanceItem: (id: string, patch: Partial<PenanceItem>) => void;
  deletePenanceItem: (id: string) => void;
  addConfessionTick: (text: string) => void;
  updateConfessionTick: (id: string, text: string) => void;
  toggleConfessionTick: (id: string) => void;
  deleteConfessionTick: (id: string) => void;
  setDailyReminder: (enabled: boolean, hour?: number, minute?: number) => Promise<boolean>;
  saveNote: (note: Omit<JournalNote, "id" | "createdAt" | "updatedAt"> & { id?: string }) => void;
  deleteNote: (id: string) => void;
  saveConfessionSession: (session: Omit<ConfessionSession, "id" | "createdAt" | "updatedAt"> & { id?: string; title?: string }) => void;
  deleteConfessionSession: (id: string) => void;
  addIntercession: (name: string, intention: string) => void;
  togglePrayForIntercession: (id: string) => void;
  deleteIntercession: (id: string) => void;
  clearAllData: () => Promise<void>;
  importBackupData: (data: Partial<AppStateData>) => Promise<void>;
}

const AppStoreContext = createContext<AppStoreContextType | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [prayers, setPrayers] = useState<PrayerRoutine[]>(DEFAULT_PRAYERS);
  const [readingPlans, setReadingPlans] = useState<CustomReadingPlan[]>(DEFAULT_READINGS);
  const [fastingPreferences, setFastingPreferences] = useState<FastingPreferences>(DEFAULT_FASTING);
  const [spiritualFather, setSpiritualFather] = useState<SpiritualFatherProfile>(DEFAULT_SPIRITUAL_FATHER);
  const [readingProgress, setReadingProgress] = useState<ReadingProgress>({
    completedIds: [],
    reflections: {},
    favoriteIds: [],
  });
  const [dailyPracticeDates, setDailyPracticeDates] = useState<string[]>([]);
  const [notes, setNotes] = useState<JournalNote[]>([]);
  const [confessionSessions, setConfessionSessions] = useState<ConfessionSession[]>([]);
  const [confessionTicks, setConfessionTicks] = useState<ConfessionTick[]>([]);
  const [intercessions, setIntercessions] = useState<Intercession[]>([]);
  const [confessionLocked, setConfessionLocked] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const saveBlocked = useRef(false);

  // Load from AsyncStorage on mount
  useEffect(() => {
    async function loadStoredState() {
      let raw: string | null = null;
      try {
        raw = await AsyncStorage.getItem(STORAGE_KEY);
      } catch {
        // Storage could not be read (e.g. a row too large for the cursor window). Saved
        // data may still be intact, so never overwrite it during this session.
        saveBlocked.current = true;
        setIsReady(true);
        return;
      }
      try {
        if (raw) {
          const parsed = sanitizeBackup(JSON.parse(raw));
          if (parsed.preferences) setPreferences((prev) => ({ ...prev, ...parsed.preferences }));
          if (parsed.prayers) setPrayers(parsed.prayers);
          if (parsed.readingPlans) setReadingPlans(parsed.readingPlans);
          if (parsed.fastingPreferences) {
            setFastingPreferences({
              ...DEFAULT_FASTING,
              ...parsed.fastingPreferences,
              customFastPlans: parsed.fastingPreferences.customFastPlans || DEFAULT_FASTING.customFastPlans,
            });
          }
          if (parsed.spiritualFather) setSpiritualFather(parsed.spiritualFather);
          if (parsed.readingProgress) setReadingProgress(parsed.readingProgress);
          if (parsed.dailyPracticeDates) setDailyPracticeDates(parsed.dailyPracticeDates);
          if (parsed.notes) setNotes(parsed.notes);
          if (parsed.confessionSessions) setConfessionSessions(parsed.confessionSessions);
          if (parsed.confessionTicks) setConfessionTicks(parsed.confessionTicks);
          if (parsed.intercessions) setIntercessions(parsed.intercessions);
        }
      } catch {
        // Unreadable JSON: keep a copy before defaults are saved over it.
        if (raw) {
          await AsyncStorage.setItem(STORAGE_KEY + "_corrupt_" + Date.now(), raw).catch(() => {});
        }
      } finally {
        setIsReady(true);
      }
    }
    void loadStoredState();
  }, []);

  // Today counts toward the streak only while at least one prayer or reading is
  // checked off today; unchecking the last one removes it again. Past days are kept.
  useEffect(() => {
    if (!isReady) return;
    const todayKey = formatDateKey(new Date());
    const doneToday =
      prayers.some((p) => p.completedDates?.includes(todayKey)) ||
      (readingPlans ?? []).some((r) => r.completedDates?.includes(todayKey));
    setDailyPracticeDates((prev) => {
      const has = prev.includes(todayKey);
      if (doneToday && !has) return [...prev, todayKey];
      if (!doneToday && has) return prev.filter((d) => d !== todayKey);
      return prev;
    });
  }, [isReady, prayers, readingPlans]);

  // Save to AsyncStorage on change
  useEffect(() => {
    if (!isReady || saveBlocked.current) return;
    const dataToStore: AppStateData = {
      preferences,
      prayers,
      readingPlans,
      fastingPreferences,
      spiritualFather,
      readingProgress,
      dailyPracticeDates,
      notes,
      confessionSessions,
      confessionTicks,
      intercessions,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataToStore)).catch(() => {});
  }, [
    isReady,
    preferences,
    prayers,
    readingPlans,
    fastingPreferences,
    spiritualFather,
    readingProgress,
    dailyPracticeDates,
    notes,
    confessionSessions,
    confessionTicks,
    intercessions,
  ]);

  // Keep the home-screen widget's two-week snapshot fresh.
  useEffect(() => {
    if (!isReady || Platform.OS !== "android") return;
    const push = () => void updateHomeWidget(buildWidgetSnapshot(prayers, preferences.language));
    push();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") push();
    });
    return () => subscription.remove();
  }, [isReady, prayers, preferences.language]);

  // Derived inputs for reminders, reduced to stable primitives so ordinary edits
  // (typing a note, ticking a penance item) do not trigger a full resync.
  const practicedToday = dailyPracticeDates.includes(todayKeyForSync());
  const intercessionNamesKey = intercessions
    .filter((i) => !i.archived)
    .map((i) => i.name.trim())
    .filter(Boolean)
    .join("\u0001");
  const hasPersonalData = notes.length + confessionSessions.length + intercessions.length > 0;

  // Automatically keep device notifications in sync with settings, routines & fasts
  useEffect(() => {
    if (!isReady || !preferences.onboardingComplete) return;

    const doSync = () => {
      void syncAllAppReminders({
        preferences,
        prayers,
        readingPlans,
        fastingPreferences,
        practicedToday,
        intercessionNames: intercessionNamesKey ? intercessionNamesKey.split("\u0001") : [],
        hasPersonalData,
      });
    };

    const timer = setTimeout(doSync, 1000);

    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        doSync();
      }
    });

    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [
    isReady,
    preferences.onboardingComplete,
    preferences.dailyReminderEnabled,
    preferences.reminderHour,
    preferences.reminderMinute,
    preferences.feastReminderEnabled,
    preferences.feastReminderHour,
    preferences.prayerRemindersEnabled,
    preferences.fastingRemindersEnabled,
    preferences.readingRemindersEnabled,
    preferences.streakProtectionReminderEnabled,
    preferences.dailyVerseReminderEnabled,
    preferences.intercessionReminderEnabled,
    preferences.backupReminderEnabled,
    preferences.lastBackupAt,
    preferences.language,
    practicedToday,
    intercessionNamesKey,
    hasPersonalData,
    prayers,
    readingPlans,
    fastingPreferences,
  ]);

  const setLanguage = useCallback((language: AppLanguage) => {
    setPreferences((prev) => ({ ...prev, language }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const togglePrayerCompletion = useCallback((prayerId: string) => {
    const todayKey = formatDateKey(new Date());
    setPrayers((prev) =>
      prev.map((p) => {
        if (p.id !== prayerId) return p;
        const exists = p.completedDates.includes(todayKey);
        const nextDates = exists
          ? p.completedDates.filter((d) => d !== todayKey)
          : [...p.completedDates, todayKey];
        return { ...p, completedDates: nextDates };
      })
    );
  }, []);

  const addCustomPrayer = useCallback(
    ({
      titleAm,
      titleEn,
      timeLabel,
      hour,
      minute = 0,
      repeatDays = [0, 1, 2, 3, 4, 5, 6],
      alarmMode = "full_alarm",
    }: {
      titleAm: string;
      titleEn: string;
      timeLabel: string;
      hour: number;
      minute?: number;
      repeatDays?: number[];
      alarmMode?: "full_alarm" | "notification_only";
    }) => {
      const newPrayer: PrayerRoutine = {
        id: `prayer-custom-${Date.now()}`,
        title: { am: titleAm || titleEn, en: titleEn || titleAm },
        timeLabel: { am: timeLabel, en: timeLabel },
        completedDates: [],
        custom: true,
        reminderHour: hour,
        reminderMinute: minute,
        reminderEnabled: true,
        repeatDays,
        alarmMode,
      };
      setPrayers((prev) => [...prev, newPrayer]);
    },
    []
  );

  const updatePrayer = useCallback((id: string, patch: Partial<PrayerRoutine>) => {
    setPrayers((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const deletePrayer = useCallback((id: string) => {
    setPrayers((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const toggleReadingCompletion = useCallback((readingId: string) => {
    const todayKey = formatDateKey(new Date());
    setReadingPlans((prev) =>
      prev.map((r) => {
        if (r.id !== readingId) return r;
        const exists = r.completedDates.includes(todayKey);
        const nextDates = exists
          ? r.completedDates.filter((d) => d !== todayKey)
          : [...r.completedDates, todayKey];
        return { ...r, completedDates: nextDates };
      })
    );
  }, []);

  const addCustomReading = useCallback(
    ({
      titleAm,
      titleEn,
      themeAm = "ንባብ",
      themeEn = "Reading",
      reference,
      hour = 8,
      minute = 0,
      repeatDays = [0, 1, 2, 3, 4, 5, 6],
      alarmMode = "notification_only",
    }: {
      titleAm: string;
      titleEn: string;
      themeAm?: string;
      themeEn?: string;
      reference: string;
      hour?: number;
      minute?: number;
      repeatDays?: number[];
      alarmMode?: "full_alarm" | "notification_only";
    }) => {
      const newReading: CustomReadingPlan = {
        id: `reading-custom-${Date.now()}`,
        theme: { am: themeAm, en: themeEn },
        title: { am: titleAm || titleEn, en: titleEn || titleAm },
        reference,
        completedDates: [],
        custom: true,
        reminderHour: hour,
        reminderMinute: minute,
        reminderEnabled: true,
        repeatDays,
        alarmMode,
      };
      setReadingPlans((prev) => [...prev, newReading]);
    },
    []
  );

  const deleteReading = useCallback((id: string) => {
    setReadingPlans((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const updateReading = useCallback((id: string, patch: Partial<CustomReadingPlan>) => {
    setReadingPlans((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const createCustomFastPlan = useCallback(
    (planInput: Omit<CustomFastPlan, "id" | "createdAt" | "completedDates" | "isActive">) => {
      const newPlan: CustomFastPlan = {
        ...planInput,
        id: `fast-${Date.now()}`,
        createdAt: new Date().toISOString(),
        completedDates: [],
        isActive: true,
      };
      setFastingPreferences((prev) => ({
        ...prev,
        customFastPlans: [newPlan, ...(prev.customFastPlans || [])],
      }));
    },
    []
  );

  const toggleCustomFastDate = useCallback((planId: string, dateKey: string) => {
    setFastingPreferences((prev) => ({
      ...prev,
      customFastPlans: (prev.customFastPlans || []).map((p) => {
        if (p.id !== planId) return p;
        const exists = p.completedDates.includes(dateKey);
        const nextDates = exists
          ? p.completedDates.filter((d) => d !== dateKey)
          : [...p.completedDates, dateKey];
        return { ...p, completedDates: nextDates };
      }),
    }));
  }, []);

  const deleteCustomFastPlan = useCallback((planId: string) => {
    setFastingPreferences((prev) => ({
      ...prev,
      customFastPlans: (prev.customFastPlans || []).filter((p) => p.id !== planId),
    }));
  }, []);

  const updateFastingPreferences = useCallback((patch: Partial<FastingPreferences>) => {
    setFastingPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const togglePenanceItem = useCallback((penanceId: string) => {
    setSpiritualFather((prev) => ({
      ...prev,
      penanceItems: prev.penanceItems.map((item) =>
        item.id === penanceId ? { ...item, completed: !item.completed } : item
      ),
    }));
  }, []);

  const addPenanceItem = useCallback((title: string, targetCount?: number) => {
    const newItem: PenanceItem = {
      id: `pen-${Date.now()}`,
      title,
      targetCount,
      currentCount: 0,
      frequency: "daily",
      completed: false,
    };
    setSpiritualFather((prev) => ({
      ...prev,
      penanceItems: [newItem, ...prev.penanceItems],
    }));
  }, []);

  const updatePenanceItem = useCallback((id: string, patch: Partial<PenanceItem>) => {
    setSpiritualFather((prev) => ({
      ...prev,
      penanceItems: prev.penanceItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  }, []);

  const deletePenanceItem = useCallback((id: string) => {
    setSpiritualFather((prev) => ({
      ...prev,
      penanceItems: prev.penanceItems.filter((i) => i.id !== id),
    }));
  }, []);

  const setDailyReminder = useCallback(async (enabled: boolean, hour = 7, minute = 30) => {
    setPreferences((prev) => ({
      ...prev,
      dailyReminderEnabled: enabled,
      reminderHour: hour,
      reminderMinute: minute,
    }));
    return true;
  }, []);

  const saveNote = useCallback(
    (noteInput: Omit<JournalNote, "id" | "createdAt" | "updatedAt"> & { id?: string }) => {
      const now = new Date().toISOString();
      if (noteInput.id) {
        const id = noteInput.id;
        setNotes((prev) =>
          prev.some((n) => n.id === id)
            ? prev.map((n) => (n.id === id ? { ...n, ...noteInput, id, updatedAt: now } : n))
            : // Note vanished meanwhile (e.g. a backup import): keep the text as a new note.
              [{ ...noteInput, id, createdAt: now, updatedAt: now }, ...prev]
        );
      } else {
        const newNote: JournalNote = {
          ...noteInput,
          id: `note-${Date.now()}`,
          createdAt: now,
          updatedAt: now,
        };
        setNotes((prev) => [newNote, ...prev]);
      }
    },
    []
  );

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const saveConfessionSession = useCallback(
    (sessionInput: Omit<ConfessionSession, "id" | "createdAt" | "updatedAt"> & { id?: string; title?: string }) => {
      const now = new Date().toISOString();
      if (sessionInput.id) {
        setConfessionSessions((prev) =>
          prev.map((s) => (s.id === sessionInput.id ? { ...s, ...sessionInput, updatedAt: now } : s))
        );
      } else {
        const newSession: ConfessionSession = {
          ...sessionInput,
          id: `conf-${Date.now()}`,
          createdAt: now,
          updatedAt: now,
        };
        setConfessionSessions((prev) => [newSession, ...prev]);
      }
    },
    []
  );

  const deleteConfessionSession = useCallback((id: string) => {
    setConfessionSessions((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addConfessionTick = useCallback((text: string) => {
    if (!text.trim()) return;
    const newTick: ConfessionTick = {
      id: `tick-${Date.now()}`,
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setConfessionTicks((prev) => [newTick, ...prev]);
  }, []);

  const updateConfessionTick = useCallback((id: string, text: string) => {
    if (!text.trim()) return;
    setConfessionTicks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text: text.trim() } : t))
    );
  }, []);

  const toggleConfessionTick = useCallback((id: string) => {
    setConfessionTicks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }, []);

  const deleteConfessionTick = useCallback((id: string) => {
    setConfessionTicks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addIntercession = useCallback((name: string, intention: string) => {
    const now = new Date().toISOString();
    const newItem: Intercession = {
      id: `int-${Date.now()}`,
      name,
      intention,
      createdAt: now,
      updatedAt: now,
      prayedDates: [],
      archived: false,
    };
    setIntercessions((prev) => [newItem, ...prev]);
  }, []);

  const togglePrayForIntercession = useCallback((id: string) => {
    const todayKey = formatDateKey(new Date());
    setIntercessions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const exists = item.prayedDates.includes(todayKey);
        const nextDates = exists
          ? item.prayedDates.filter((d) => d !== todayKey)
          : [...item.prayedDates, todayKey];
        return { ...item, prayedDates: nextDates };
      })
    );
  }, []);

  const deleteIntercession = useCallback((id: string) => {
    setIntercessions((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const importBackupData = useCallback(async (input: Partial<AppStateData>) => {
    const data = sanitizeBackup(input);
    if (data.preferences) data.preferences = { ...DEFAULT_PREFERENCES, ...data.preferences, onboardingComplete: true };
    if (data.fastingPreferences) {
      data.fastingPreferences = {
        ...DEFAULT_FASTING,
        ...data.fastingPreferences,
        customFastPlans: data.fastingPreferences.customFastPlans || DEFAULT_FASTING.customFastPlans,
      };
    }
    saveBlocked.current = false;
    if (data.preferences) setPreferences(data.preferences);
    if (data.prayers) setPrayers(data.prayers);
    if (data.readingPlans) setReadingPlans(data.readingPlans);
    if (data.fastingPreferences) setFastingPreferences(data.fastingPreferences);
    if (data.spiritualFather) setSpiritualFather(data.spiritualFather);
    if (data.readingProgress) setReadingProgress(data.readingProgress);
    if (data.dailyPracticeDates) setDailyPracticeDates(data.dailyPracticeDates);
    if (data.notes) setNotes(data.notes);
    if (data.confessionSessions) setConfessionSessions(data.confessionSessions);
    if (data.confessionTicks) setConfessionTicks(data.confessionTicks);
    if (data.intercessions) setIntercessions(data.intercessions);
    
    const dataToStore: AppStateData = {
      preferences: data.preferences ?? preferences,
      prayers: data.prayers ?? prayers,
      readingPlans: data.readingPlans ?? readingPlans,
      fastingPreferences: data.fastingPreferences ?? fastingPreferences,
      spiritualFather: data.spiritualFather ?? spiritualFather,
      readingProgress: data.readingProgress ?? readingProgress,
      dailyPracticeDates: data.dailyPracticeDates ?? dailyPracticeDates,
      notes: data.notes ?? notes,
      confessionSessions: data.confessionSessions ?? confessionSessions,
      confessionTicks: data.confessionTicks ?? confessionTicks,
      intercessions: data.intercessions ?? intercessions,
    };
    // Let the caller report a failed write instead of claiming success.
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataToStore));
  }, [preferences, prayers, readingPlans, fastingPreferences, spiritualFather, readingProgress, dailyPracticeDates, notes, confessionSessions, confessionTicks, intercessions]);

  const clearAllData = useCallback(async () => {
    saveBlocked.current = false;
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {}
    // Deleted prayers must stop ringing too.
    await cancelAllNativeAlarms();
    if (Platform.OS !== "web") {
      try {
        const Notifications = await import("expo-notifications");
        await Notifications.cancelAllScheduledNotificationsAsync();
      } catch {}
    }
    setPreferences(DEFAULT_PREFERENCES);
    setPrayers(DEFAULT_PRAYERS);
    setReadingPlans(DEFAULT_READINGS);
    setFastingPreferences(DEFAULT_FASTING);
    setSpiritualFather(DEFAULT_SPIRITUAL_FATHER);
    setReadingProgress({ completedIds: [], reflections: {}, favoriteIds: [] });
    setDailyPracticeDates([]);
    setNotes([]);
    setConfessionSessions([]);
    setConfessionTicks([]);
    setIntercessions([]);
  }, []);

  const value = useMemo(
    () => ({
      preferences,
      prayers,
      readingPlans,
      fastingPreferences,
      spiritualFather,
      readingProgress,
      dailyPracticeDates,
      notes,
      confessionSessions,
      confessionTicks,
      intercessions,
      isReady,
      confessionLocked,
      setConfessionLocked,
      setLanguage,
      updatePreferences,
      togglePrayerCompletion,
      addCustomPrayer,
      updatePrayer,
      deletePrayer,
      toggleReadingCompletion,
      addCustomReading,
      deleteReading,
      updateReading,
      createCustomFastPlan,
      toggleCustomFastDate,
      deleteCustomFastPlan,
      updateFastingPreferences,
      togglePenanceItem,
      addPenanceItem,
      updatePenanceItem,
      deletePenanceItem,
      addConfessionTick,
      updateConfessionTick,
      toggleConfessionTick,
      deleteConfessionTick,
      setDailyReminder,
      saveNote,
      deleteNote,
      saveConfessionSession,
      deleteConfessionSession,
      addIntercession,
      togglePrayForIntercession,
      deleteIntercession,
      clearAllData,
      importBackupData,
    }),
    [
      preferences,
      prayers,
      readingPlans,
      fastingPreferences,
      spiritualFather,
      readingProgress,
      dailyPracticeDates,
      notes,
      confessionSessions,
      confessionTicks,
      intercessions,
      isReady,
      confessionLocked,
      setConfessionLocked,
      setLanguage,
      updatePreferences,
      togglePrayerCompletion,
      addCustomPrayer,
      updatePrayer,
      deletePrayer,
      toggleReadingCompletion,
      addCustomReading,
      deleteReading,
      updateReading,
      createCustomFastPlan,
      toggleCustomFastDate,
      deleteCustomFastPlan,
      updateFastingPreferences,
      togglePenanceItem,
      addPenanceItem,
      updatePenanceItem,
      deletePenanceItem,
      addConfessionTick,
      updateConfessionTick,
      toggleConfessionTick,
      deleteConfessionTick,
      setDailyReminder,
      saveNote,
      deleteNote,
      saveConfessionSession,
      deleteConfessionSession,
      addIntercession,
      togglePrayForIntercession,
      deleteIntercession,
      clearAllData,
      importBackupData,
    ]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const context = useContext(AppStoreContext);
  if (!context) {
    throw new Error("useAppStore must be used within an AppStoreProvider");
  }
  return context;
}

export function useAppLanguage(): AppLanguage {
  return useAppStore().preferences.language;
}

/** Today's date key; re-renders at midnight and when the app returns to the foreground. */
export function useTodayKey(): string {
  const [key, setKey] = useState(() => formatDateKey(new Date()));
  useEffect(() => {
    const refresh = () => setKey(formatDateKey(new Date()));
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const now = new Date();
      const next = new Date(now);
      next.setHours(24, 0, 1, 0);
      timer = setTimeout(() => {
        refresh();
        schedule();
      }, next.getTime() - now.getTime());
    };
    schedule();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, []);
  return key;
}
