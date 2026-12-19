/**
 * Pure helpers for Alarm & Notification Diagnostics: how late the last alarm rang, the
 * phone maker's own power settings, and a plain-text report a person can send without
 * a computer. No React Native imports, so the unit tests can load this file.
 */
import type { AlarmReadiness } from "@/src/shared/utils/native-alarm";

type Language = "am" | "en";

/** An alarm delivered within this many seconds of its time counts as on time. */
export const ON_TIME_SECONDS = 60;

/** Seconds between when an alarm was due and when Android delivered it, or null. */
export function alarmDelaySeconds(scheduledAt?: number, firedAt?: number): number | null {
  if (!scheduledAt || !firedAt || scheduledAt <= 0 || firedAt <= 0) return null;
  return Math.max(0, Math.round((firedAt - scheduledAt) / 1000));
}

export function formatDelay(seconds: number, language: Language): string {
  const am = language === "am";
  if (seconds < 60) return am ? `${seconds} ሰከንድ` : `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return am ? `${minutes} ደቂቃ` : `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (am) return rest ? `${hours} ሰዓት ${rest} ደቂቃ` : `${hours} ሰዓት`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export type MakerFamily =
  | "zte"
  | "transsion"
  | "xiaomi"
  | "huawei"
  | "oneplus"
  | "oppo"
  | "vivo"
  | "samsung"
  | "nokia"
  | "asus"
  | "lenovo"
  | "meizu"
  | "other";

export function makerFamily(manufacturer = "", brand = ""): MakerFamily {
  const maker = `${manufacturer} ${brand}`.toLowerCase();
  if (/\bzte\b|nubia/.test(maker)) return "zte";
  if (/tecno|infinix|\bitel\b|transsion/.test(maker)) return "transsion";
  if (/xiaomi|redmi|poco/.test(maker)) return "xiaomi";
  if (/huawei|honor/.test(maker)) return "huawei";
  if (/oneplus/.test(maker)) return "oneplus";
  if (/oppo|realme/.test(maker)) return "oppo";
  if (/vivo|iqoo/.test(maker)) return "vivo";
  if (/samsung/.test(maker)) return "samsung";
  if (/nokia|\bhmd\b/.test(maker)) return "nokia";
  if (/asus/.test(maker)) return "asus";
  if (/lenovo/.test(maker)) return "lenovo";
  if (/meizu/.test(maker)) return "meizu";
  return "other";
}

/**
 * Where each phone maker hides the switches that hold alarms back. Menu names are kept
 * in English because most phones show them that way; they vary a little by model.
 */
const POWER_STEPS: Record<MakerFamily, { am: string; en: string }> = {
  zte: {
    en: "Open Power manager (in Settings, or as its own app), then Power management for apps, and choose Elet. Turn off screen-lock cleaning, scheduled background wake-up and deep sleep. If auto-start is listed, allow it. Then test the alarm again.",
    am: "«Power manager» ን (በቅንብሮች ውስጥ ወይም ራሱን ችሎ) ይክፈቱ፣ ቀጥሎ «Power management for apps» ን ከፍተው ዕለትን ይምረጡ። «screen-lock cleaning»፣ «scheduled background wake-up» እና «deep sleep» ን ያጥፉ። «auto-start» ካለ ይፍቀዱት። ከዚያ ደወሉን እንደገና ይሞክሩ።",
  },
  transsion: {
    en: "Open Phone Master and allow Elet under Auto-start. Then in Settings, Battery, let Elet run in the background without restrictions.",
    am: "«Phone Master» ን ከፍተው በ«Auto-start» ውስጥ ዕለትን ይፍቀዱ። ከዚያ በቅንብሮች፣ «Battery» ውስጥ ዕለት ያለገደብ በጀርባ እንዲሠራ ያድርጉ።",
  },
  xiaomi: {
    en: "Turn on Autostart for Elet, set its Battery saver to No restrictions, and in recent apps pull Elet down to lock it.",
    am: "ለዕለት «Autostart» ን ያብሩ፣ «Battery saver» ን «No restrictions» ያድርጉ፣ በቅርብ ጊዜ መተግበሪያዎች ውስጥ ዕለትን ወደ ታች ጎትተው ይቆልፉት።",
  },
  huawei: {
    en: "Settings, Battery, App launch: set Elet to Manage manually and turn on Auto-launch, Secondary launch and Run in background.",
    am: "ቅንብሮች፣ «Battery»፣ «App launch» ውስጥ ዕለትን «Manage manually» ያድርጉና «Auto-launch»፣ «Secondary launch» እና «Run in background» ን ያብሩ።",
  },
  oneplus: {
    en: "Settings, Battery, Battery optimization: set Elet to Don't optimize, and turn off Advanced optimization if the phone has it.",
    am: "ቅንብሮች፣ «Battery»፣ «Battery optimization» ውስጥ ዕለትን «Don't optimize» ያድርጉ፤ «Advanced optimization» ካለ ያጥፉት።",
  },
  oppo: {
    en: "Settings, Battery: allow background activity for Elet (or Don't optimize), and turn on Auto launch in Elet's app settings.",
    am: "ቅንብሮች፣ «Battery» ውስጥ ለዕለት የጀርባ ሥራን ይፍቀዱ (ወይም «Don't optimize»)፤ በዕለት የመተግበሪያ ቅንብር ደግሞ «Auto launch» ን ያብሩ።",
  },
  vivo: {
    en: "Settings, Battery, High background power consumption: allow Elet. In i Manager, turn on Auto-start for Elet.",
    am: "ቅንብሮች፣ «Battery»፣ «High background power consumption» ውስጥ ዕለትን ይፍቀዱ። በ«i Manager» ውስጥ ለዕለት «Auto-start» ን ያብሩ።",
  },
  samsung: {
    en: "Settings, Battery, Background usage limits: add Elet to Never sleeping apps, and set Elet's battery use to Unrestricted.",
    am: "ቅንብሮች፣ «Battery»፣ «Background usage limits» ውስጥ ዕለትን ወደ «Never sleeping apps» ያክሉ፤ የዕለትን የባትሪ አጠቃቀም «Unrestricted» ያድርጉ።",
  },
  nokia: {
    en: "Settings, Battery, Battery optimization: set Elet to Don't optimize. On older Nokia phones, also turn off Power saver protection for Elet.",
    am: "ቅንብሮች፣ «Battery»፣ «Battery optimization» ውስጥ ዕለትን «Don't optimize» ያድርጉ። በቆዩ የNokia ስልኮች ለዕለት የ«Power saver» ጥበቃንም ያጥፉ።",
  },
  asus: {
    en: "Open Mobile Manager, then Auto-start manager, and allow Elet. Turn off any power saving for Elet.",
    am: "«Mobile Manager» ውስጥ «Auto-start manager» ን ከፍተው ዕለትን ይፍቀዱ። ለዕለት የኃይል ቁጠባ ገደቦችን ያጥፉ።",
  },
  lenovo: {
    en: "Settings, Battery, Background app management: allow Elet to run in the background.",
    am: "ቅንብሮች፣ «Battery»፣ «Background app management» ውስጥ ዕለት በጀርባ እንዲሠራ ይፍቀዱ።",
  },
  meizu: {
    en: "Security, Permissions, Background management: allow Elet to run in the background.",
    am: "«Security»፣ «Permissions»፣ «Background management» ውስጥ ዕለት በጀርባ እንዲሠራ ይፍቀዱ።",
  },
  other: {
    en: "Settings, Apps, Elet, Battery: choose Unrestricted (or Don't optimize).",
    am: "ቅንብሮች፣ «Apps»፣ ዕለት፣ «Battery» ውስጥ «Unrestricted» (ወይም «Don't optimize») ን ይምረጡ።",
  },
};

export function powerSettingsSteps(family: MakerFamily, language: Language): string {
  return POWER_STEPS[family][language];
}

function yesNo(value: boolean | undefined): string {
  if (value === undefined) return "unknown";
  return value ? "yes" : "no";
}

function clock(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/**
 * A plain-text report of this phone's alarm setup and the last alarm, written in English
 * for whoever helps. It holds no notes, names or prayer content.
 */
export function buildAlarmReport(r: AlarmReadiness, appVersion: string, now: Date = new Date()): string {
  const lines = [
    "Elet alarm report",
    `App: ${appVersion}`,
    `Phone: ${[r.manufacturer, r.model].filter(Boolean).join(" ")} (Android ${r.release ?? "?"}, SDK ${r.sdk}, low-RAM ${yesNo(r.lowRam)})`,
    `Exact alarms: ${yesNo(r.exactAlarm)}`,
    `Full-screen notifications: ${yesNo(r.fullScreenIntent)}`,
    `Display over other apps: ${yesNo(r.overlay)} (possible on this phone: ${yesNo(r.overlaySupported ?? true)})`,
    `Notifications: ${yesNo(r.notificationsEnabled)}`,
    `Battery unrestricted: ${yesNo(r.batteryUnrestricted)}`,
    `Background restricted: ${yesNo(r.backgroundRestricted)}`,
    `Keep alarms on time: ${r.keepAliveEnabled === false ? "off" : "on"} (running: ${yesNo(r.keepAliveRunning)})`,
    `Alarm volume: ${r.alarmVolume ?? "?"}/${r.alarmVolumeMax ?? "?"}`,
  ];
  const delay = alarmDelaySeconds(r.lastAlarmScheduledAt, r.lastAlarmFiredAt);
  if (delay !== null && r.lastAlarmScheduledAt && r.lastAlarmFiredAt) {
    lines.push(
      `Last alarm: ${r.lastAlarmKind || "prayer"}, due ${clock(r.lastAlarmScheduledAt)}, delivered ${clock(
        r.lastAlarmFiredAt
      )} (${delay <= ON_TIME_SECONDS ? "on time" : `${formatDelay(delay, "en")} late`})`,
      `Ringing service: ${r.lastAlarmService || "unknown"}, bell: ${yesNo(r.lastAlarmBell)}, screen: ${
        r.lastAlarmScreen || "unknown"
      }`,
      r.lastAlarmRecovered
        ? "Delivery: missed at its time; rang only when Elet started again (phone off, or the phone closed Elet)"
        : "Delivery: by Android's alarm service"
    );
  } else {
    lines.push("Last alarm: none recorded yet");
  }
  lines.push(`Report made: ${clock(now.getTime())}`);
  return lines.join("\n");
}
