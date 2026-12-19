import { useEffect } from "react";
import { Alert, AppState, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import type { AppLanguage } from "@/src/types/app";
import {
  getAlarmReadiness,
  getNextNativeAlarmTime,
  openExactAlarmSettings,
  openFullScreenIntentSettings,
  openOverlaySettings,
  openAppDetailsSettings,
  requestIgnoreBatteryOptimizations,
} from "@/src/shared/utils/native-alarm";

const SNOOZED_UNTIL_KEY = "elet-alarm-permission-nudge-until";
const LATER_MS = 3 * 24 * 60 * 60 * 1000;

let asking = false;
// Switches the user already went to Settings for in this session: not asked again until restart.
const askedThisSession = new Set<string>();

/**
 * When alarms are set but Android would keep them from ringing or filling the screen,
 * asks for the missing switch. After "Allow" it checks again on return from Settings,
 * so the user is walked through each missing switch in turn; a switch is asked for once
 * per session. "Later" waits three days.
 */
export function useAlarmPermissionNudge(language: AppLanguage, enabled: boolean) {
  useEffect(() => {
    if (Platform.OS !== "android" || !enabled) return;
    const am = language === "am";
    let cancelled = false;

    const check = async () => {
      if (asking) return;
      try {
        const until = Number((await AsyncStorage.getItem(SNOOZED_UNTIL_KEY)) ?? 0);
        if (Date.now() < until) return;
        if (!(await getNextNativeAlarmTime())) return;
        const readiness = await getAlarmReadiness();
        if (!readiness || cancelled) return;

        const missing = [
          !readiness.exactAlarm && {
            key: "exact",
            title: am ? "ደወሎች በሰዓቱ እንዲደውሉ" : "Ring at the exact minute",
            body: am
              ? "«ደወሎችና ማስታወሻዎች» ን ለዕለት ይፍቀዱ።"
              : "Turn on \"Alarms & reminders\" for Elet.",
            fix: openExactAlarmSettings,
          },
          !readiness.fullScreenIntent && {
            key: "fsi",
            title: am ? "በተቆለፈ ስልክ ላይ ሙሉ ገጽ" : "Full screen on the lock screen",
            body: am
              ? "ስልኩ ተቆልፎ እያለ የደወሉ ገጽ እንዲከፈት «ሙሉ ገጽ ማሳወቂያዎች» ን ይፍቀዱ።"
              : "Allow \"Full-screen notifications\" so the alarm opens over the lock screen.",
            fix: openFullScreenIntentSettings,
          },
          !readiness.overlay && readiness.overlaySupported !== false && {
            key: "overlay",
            title: am ? "ደወሉ ሙሉ ገጹን እንዲሸፍን" : "Let the alarm fill the screen",
            body: am
              ? "ሌላ መተግበሪያ እየተጠቀሙ እያለ ደወሉ ሙሉ ገጹን እንዲሸፍን «በሌሎች መተግበሪያዎች ላይ አሳይ» ን ለዕለት ያብሩ።"
              : "Turn on \"Display over other apps\" for Elet, so the alarm fills the screen while you use another app.",
            fix: openOverlaySettings,
          },
          !readiness.batteryUnrestricted && {
            key: "battery",
            title: am ? "ደወሉ እንዳይዘገይ" : "Keep alarms from running late",
            body: am
              ? "ስልኩ ደወሉን እንዳያዘገይ ወይም እንዳያቆም ዕለትን ከባትሪ ቁጠባ ገደብ ነፃ ያድርጉ።"
              : "Let Elet run without battery restrictions, so the phone does not delay or stop alarms.",
            fix: requestIgnoreBatteryOptimizations,
          },
          readiness.backgroundRestricted && {
            key: "background",
            title: am ? "በጀርባ መሥራት ተከልክሏል" : "Background use is restricted",
            body: am
              ? "በዚህ ገደብ ደወሎች አይደውሉም። በመተግበሪያ መረጃ «Battery» ውስጥ የጀርባ ገደቡን ያንሱ።"
              : "Alarms cannot ring while Elet is restricted. In App info, Battery, remove the background restriction.",
            fix: openAppDetailsSettings,
          },
        ].filter(Boolean) as { key: string; title: string; body: string; fix: () => Promise<boolean> }[];

        const first = missing.find((item) => !askedThisSession.has(item.key));
        if (!first || cancelled) return;
        asking = true;
        Alert.alert(
          first.title,
          first.body,
          [
            {
              text: am ? "በኋላ" : "Later",
              style: "cancel",
              onPress: () => {
                asking = false;
                void AsyncStorage.setItem(SNOOZED_UNTIL_KEY, String(Date.now() + LATER_MS));
              },
            },
            {
              text: am ? "ፍቀድ" : "Allow",
              onPress: () => {
                asking = false;
                askedThisSession.add(first.key);
                void first.fix();
              },
            },
          ],
          { cancelable: false }
        );
      } catch {
        asking = false;
      }
    };

    const timer = setTimeout(() => void check(), 3000);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") setTimeout(() => void check(), 800);
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      subscription.remove();
    };
  }, [enabled, language]);
}
