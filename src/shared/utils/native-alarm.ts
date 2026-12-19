import { NativeModules, Platform } from 'react-native';

// Registered by EletAlarmPackage in MainApplication (see plugins/withAndroidAlarmOverlay.js).
const EletAlarmModule = Platform.OS === 'android' ? NativeModules.EletAlarmModule : undefined;

export function isNativeAlarmAvailable(): boolean {
  return !!EletAlarmModule;
}

export interface NativeAlarmSpec {
  /** Stable positive integer, unique per alarm. */
  id: number;
  hour: number;
  minute: number;
  /** 0 = Sunday … 6 = Saturday. Omit or pass all seven for every day. */
  days?: number[];
  /** Explicit one-off trigger times (epoch ms). When present, hour/minute/days are ignored. */
  dates?: number[];
  titleAm: string;
  titleEn: string;
  subtitleAm: string;
  subtitleEn: string;
  kind: 'prayer' | 'fasting' | 'reading' | 'devotion' | 'test';
}

export interface AlarmReadiness {
  exactAlarm: boolean;
  fullScreenIntent: boolean;
  overlay: boolean;
  batteryUnrestricted: boolean;
  notificationsEnabled: boolean;
  hasAutostartScreen: boolean;
  /** Xiaomi, Redmi and POCO: pop-up and lock-screen switches on the MIUI permission editor. */
  hasPopupPermissionScreen?: boolean;
  /** False on Android 10+ Go edition, which never grants "Display over other apps". */
  overlaySupported?: boolean;
  alarmVolume?: number;
  alarmVolumeMax?: number;
  manufacturer: string;
  brand?: string;
  model?: string;
  /** Android version name, such as "10". */
  release?: string;
  sdk: number;
  lowRam?: boolean;
  /** Android 9+ battery "Background restriction": the ringing service may not start. */
  backgroundRestricted?: boolean;
  /** "Keep alarms on time": Elet stays in the foreground while an alarm is set. */
  keepAliveEnabled?: boolean;
  keepAliveRunning?: boolean;
  /** The most recent alarm: when it was due and when Android delivered it (epoch ms). */
  lastAlarmScheduledAt?: number;
  lastAlarmFiredAt?: number;
  lastAlarmKind?: string;
  /** "started", "refused" or "failed". */
  lastAlarmService?: string;
  /** "overlay" (drawn over other apps) or "requested" (alarm screen or full-screen notification). */
  lastAlarmScreen?: string;
  lastAlarmBell?: boolean;
  /** True when the alarm never reached Elet at its time and rang only once Elet started again. */
  lastAlarmRecovered?: boolean;
}

/**
 * Replaces every native alarm. The native side stores them and re-arms each one after it
 * rings, after reboot and after clock changes, so they keep ringing with the app closed.
 */
export async function setNativeAlarms(
  specs: NativeAlarmSpec[],
  language: 'am' | 'en',
  snoozeMinutes = 10
): Promise<boolean> {
  if (!EletAlarmModule) return false;
  try {
    const normalized = specs.map((s) => ({
      ...s,
      days: s.days && s.days.length > 0 && s.days.length < 7 ? s.days : [],
    }));
    await EletAlarmModule.setAlarms(JSON.stringify(normalized), language, snoozeMinutes);
    return true;
  } catch {
    return false;
  }
}

export async function scheduleNativeFullScreenAlarmInSeconds(params: {
  alarmId?: number;
  seconds: number;
  title: string;
  body: string;
  channelId?: string;
  data: Record<string, string>;
}): Promise<boolean> {
  if (!EletAlarmModule) return false;
  try {
    await EletAlarmModule.scheduleFullScreenAlarm(
      params.alarmId ?? 990001,
      Date.now() + params.seconds * 1000,
      params.title,
      params.body,
      params.channelId ?? '',
      JSON.stringify(params.data)
    );
    return true;
  } catch {
    return false;
  }
}

export async function cancelNativeAlarm(alarmId: number): Promise<void> {
  if (!EletAlarmModule) return;
  try {
    await EletAlarmModule.cancelFullScreenAlarm(alarmId);
  } catch {}
}

export async function cancelAllNativeAlarms(): Promise<void> {
  if (!EletAlarmModule) return;
  try {
    await EletAlarmModule.cancelAllFullScreenAlarms();
  } catch {}
}

export async function getNextNativeAlarmTime(): Promise<Date | null> {
  if (!EletAlarmModule) return null;
  try {
    const ms = await EletAlarmModule.getNextAlarmTime();
    return typeof ms === 'number' && ms > 0 ? new Date(ms) : null;
  } catch {
    return null;
  }
}

export async function getAlarmReadiness(): Promise<AlarmReadiness | null> {
  if (!EletAlarmModule) return null;
  try {
    return (await EletAlarmModule.getAlarmReadiness()) as AlarmReadiness;
  } catch {
    return null;
  }
}

export async function hasFullScreenIntentPermission(): Promise<boolean> {
  if (!EletAlarmModule) return true;
  try {
    return await EletAlarmModule.hasFullScreenIntentPermission();
  } catch {
    return true;
  }
}

export async function hasExactAlarmPermission(): Promise<boolean> {
  if (!EletAlarmModule) return Platform.OS !== 'android';
  try {
    return await EletAlarmModule.hasExactAlarmPermission();
  } catch {
    return false;
  }
}

async function callOpener(method: string): Promise<boolean> {
  if (!EletAlarmModule?.[method]) return false;
  try {
    return !!(await EletAlarmModule[method]());
  } catch {
    return false;
  }
}

export const openFullScreenIntentSettings = () => callOpener('openFullScreenIntentSettings');
export const openExactAlarmSettings = () => callOpener('openExactAlarmSettings');
export const openOverlaySettings = () => callOpener('openOverlaySettings');
export const requestIgnoreBatteryOptimizations = () => callOpener('requestIgnoreBatteryOptimizations');
export const openAutostartSettings = () => callOpener('openAutostartSettings');
export const openPopupPermissionSettings = () => callOpener('openPopupPermissionSettings');
export const raiseAlarmVolume = () => callOpener('raiseAlarmVolume');
export const openAppNotificationSettings = () => callOpener('openNotificationSettings');
export const openAppDetailsSettings = () => callOpener('openAppDetailsSettings');

/** Turns "Keep alarms on time" on or off. Returns false when the native module is missing. */
export async function setKeepAliveEnabled(enabled: boolean): Promise<boolean> {
  if (!EletAlarmModule?.setKeepAliveEnabled) return false;
  try {
    return !!(await EletAlarmModule.setKeepAliveEnabled(enabled));
  } catch {
    return false;
  }
}

export interface WidgetSnapshot {
  language?: 'am' | 'en';
  /** Keyed by local date, YYYY-MM-DD. */
  days: Record<
    string,
    {
      date: { am: string; en: string };
      feast?: { am: string; en: string };
      fast?: { am: string; en: string };
    }
  >;
  prayers: { am: string; en: string; hour: number; minute: number; days: number[] }[];
}

/** Hands the home-screen widget its data for the coming days. No-op off Android. */
export async function updateHomeWidget(snapshot: WidgetSnapshot): Promise<void> {
  if (!EletAlarmModule?.updateWidget) return;
  try {
    await EletAlarmModule.updateWidget(JSON.stringify(snapshot));
  } catch (error) {
    console.warn('[Elet] Widget update failed', error);
  }
}

/**
 * Saves a file in the phone's Downloads folder (Android 10+, no permission needed).
 * Returns the saved file name, or null when this Android version needs a folder picker.
 * Throws when the write fails.
 */
export async function saveFileToDownloads(fileName: string, content: string, mimeType: string): Promise<string | null> {
  if (!EletAlarmModule?.saveToDownloads) return null;
  return (await EletAlarmModule.saveToDownloads(fileName, content, mimeType)) ?? null;
}

/** Return false when the installed Android build has no native APK launcher. */
export async function installDownloadedApk(fileUri: string): Promise<boolean> {
  if (!EletAlarmModule?.installApk) return false;
  await EletAlarmModule.installApk(fileUri);
  return true;
}
