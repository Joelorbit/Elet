import { useEffect, useState, useCallback, useRef } from "react";
import { Alert, AppState, type AppStateStatus, Platform } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";

import { useAppStore } from "@/src/features/settings/store/app-store";
import type { AppLanguage, AutoLockTimeout } from "@/src/types/app";

// Global mutex to prevent lock from triggering during native dialogs (Share, picker, biometrics)
let globalLockPauseUntil = 0;

export function pauseAppLock(durationMs = 3500) {
  globalLockPauseUntil = Date.now() + durationMs;
}

function getTimeoutMilliseconds(timeout?: AutoLockTimeout): number {
  switch (timeout) {
    case "1_min":
      return 60 * 1000;
    case "5_min":
      return 5 * 60 * 1000;
    case "15_min":
      return 15 * 60 * 1000;
    case "1_hour":
      return 60 * 60 * 1000;
    case "immediately":
    default:
      // Require at least 1500ms background elapsed time to ignore transient OS sheets (e.g. Share dialog)
      return 1500;
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** BiometricPrompt fails if shown before the activity is resumed (e.g. right at launch). */
async function waitUntilActive(timeoutMs = 3000) {
  const start = Date.now();
  while (AppState.currentState !== "active" && Date.now() - start < timeoutMs) {
    await sleep(100);
  }
  // Give the activity a moment to finish resuming and attaching fragments.
  await sleep(Platform.OS === "android" ? 250 : 50);
}

export type DeviceAuthResult =
  | { success: true }
  | { success: false; reason: "no_device_security" | "cancelled" | "failed"; error?: string };

/** Whether the phone has any screen lock (PIN, pattern, password, fingerprint or face). */
export async function hasDeviceSecurity(): Promise<boolean> {
  if (Platform.OS === "web") return true;
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    return level !== LocalAuthentication.SecurityLevel.NONE;
  } catch {
    return true;
  }
}

/**
 * Prompts for fingerprint, face or the phone's PIN/pattern/password. Works on phones with
 * only a PIN, with weak (camera) face unlock, and on Android 8–10 credential screens.
 */
export async function authenticateDevice(language: AppLanguage, promptMessage?: string): Promise<DeviceAuthResult> {
  if (Platform.OS === "web") return { success: true };

  if (!(await hasDeviceSecurity())) {
    return { success: false, reason: "no_device_security" };
  }

  const options: LocalAuthentication.LocalAuthenticationOptions = {
    promptMessage:
      promptMessage ??
      (language === "am" ? "ዕለትን ለመክፈት ማንነትዎን ያረጋግጡ" : "Unlock Elet"),
    promptSubtitle: language === "am" ? "የጣት አሻራ፣ ፊት ወይም የስልክ መክፈቻ" : "Fingerprint, face or phone PIN",
    fallbackLabel: language === "am" ? "የስልክ መክፈቻ ተጠቀም" : "Use phone PIN",
    cancelLabel: language === "am" ? "ሰርዝ" : "Cancel",
    disableDeviceFallback: false,
    requireConfirmation: false,
    biometricsSecurityLevel: "weak",
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    await waitUntilActive();
    pauseAppLock(60_000);
    try {
      const result = await LocalAuthentication.authenticateAsync(options);
      pauseAppLock(2000);
      if (result.success) return { success: true };

      // Transient: the prompt was torn down by the system or a previous prompt was still
      // closing. Retry rather than leaving the user on the lock screen.
      if (result.error === "app_cancel" || result.error === "system_cancel") {
        await sleep(600);
        continue;
      }
      if (result.error === "not_enrolled") {
        return { success: false, reason: "no_device_security" };
      }
      if (result.error === "user_cancel") {
        return { success: false, reason: "cancelled", error: result.error };
      }
      return { success: false, reason: "failed", error: result.error };
    } catch (error) {
      // MissingActivity during a cold start: wait and retry.
      pauseAppLock(2000);
      await sleep(600);
      if (attempt === 2) return { success: false, reason: "failed", error: String(error) };
    }
  }
  return { success: false, reason: "failed" };
}

function warnNoDeviceSecurity(language: AppLanguage) {
  Alert.alert(
    language === "am" ? "የስልክ መቆለፊያ የለም" : "No screen lock on this phone",
    language === "am"
      ? "ዕለትን ለመቆለፍ መጀመሪያ በስልክዎ ቅንብሮች ውስጥ ፒን፣ ፓተርን፣ የጣት አሻራ ወይም የፊት መክፈቻ ያዘጋጁ።"
      : "To lock Elet, first set a PIN, pattern, fingerprint or face unlock in your phone's settings."
  );
}

/** Used by screens that protect a single section (e.g. confession notes). */
export async function authenticateBiometrics({
  promptMessage,
  language = "am",
}: {
  promptMessage: string;
  fallbackLabel?: string;
  cancelLabel?: string;
  language?: AppLanguage;
}): Promise<boolean> {
  const result = await authenticateDevice(language, promptMessage);
  if (result.success) return true;
  if (result.reason === "no_device_security") {
    // The phone itself is unprotected, so there is nothing to verify against.
    // Opening rather than locking the user out of their own notes.
    warnNoDeviceSecurity(language);
    return true;
  }
  return false;
}

export function useAppLock() {
  const { preferences, isReady } = useAppStore();
  const [isLocked, setIsLocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const appState = useRef(AppState.currentState);
  const authInProgress = useRef(false);
  const backgroundTimestamp = useRef<number>(0);
  const hasHandledInitialBoot = useRef(false);

  // STRICT RULE: Only lock entire app when appLockMode is explicitly "app"
  const shouldLockEntireApp = preferences.appLockMode === "app";
  const language = preferences.language;

  const authenticate = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === "web") {
      setIsLocked(false);
      return true;
    }
    if (authInProgress.current) return false;

    authInProgress.current = true;
    setIsAuthenticating(true);
    setLastError(null);
    try {
      const result = await authenticateDevice(language);
      if (result.success) {
        setIsLocked(false);
        backgroundTimestamp.current = Date.now();
        return true;
      }
      if (result.reason === "no_device_security") {
        setIsLocked(false);
        warnNoDeviceSecurity(language);
        return true;
      }
      if (result.reason === "failed") {
        setLastError(
          language === "am"
            ? "ማረጋገጥ አልተሳካም። እንደገና ይሞክሩ።"
            : "Could not verify. Please try again."
        );
      }
      return false;
    } finally {
      authInProgress.current = false;
      setIsAuthenticating(false);
    }
  }, [language]);

  // Trigger lock on initial boot when store becomes ready
  useEffect(() => {
    if (isReady && !hasHandledInitialBoot.current) {
      hasHandledInitialBoot.current = true;
      if (shouldLockEntireApp) {
        setIsLocked(true);
        void authenticate();
      }
    }
  }, [isReady, shouldLockEntireApp, authenticate]);

  useEffect(() => {
    if (!shouldLockEntireApp) {
      setIsLocked(false);
      return;
    }

    const subscription = AppState.addEventListener("change", (nextAppState: AppStateStatus) => {
      const prev = appState.current;
      appState.current = nextAppState;

      if (prev === "active" && (nextAppState === "inactive" || nextAppState === "background")) {
        if (!authInProgress.current && Date.now() >= globalLockPauseUntil) {
          backgroundTimestamp.current = Date.now();
        }
      }

      const isComingFromBackground = /inactive|background/.test(prev) && nextAppState === "active";
      if (!isComingFromBackground) return;
      if (authInProgress.current || Date.now() < globalLockPauseUntil) return;

      const threshold = getTimeoutMilliseconds(preferences.autoLockTimeout);
      const elapsed = Date.now() - (backgroundTimestamp.current || 0);
      if (elapsed >= threshold) {
        setIsLocked(true);
        void authenticate();
      }
    });

    return () => subscription.remove();
  }, [shouldLockEntireApp, preferences.autoLockTimeout, authenticate]);

  return {
    isLocked,
    isAuthenticating,
    lastError,
    authenticate,
    unlockManually: () => {
      setIsLocked(false);
      authInProgress.current = false;
      backgroundTimestamp.current = Date.now();
      pauseAppLock(2000);
    },
  };
}
