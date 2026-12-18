import { useCallback, useEffect, useState } from "react";
import { Alert, AppState, Platform, Pressable, View } from "react-native";
import * as Haptics from "expo-haptics";

import { AppText as Text, LucideIcon, useAppColors } from "@/src/theme/app-ui";
import type { AppLanguage } from "@/src/types/app";
import {
  getAlarmReadiness,
  getNextNativeAlarmTime,
  openAppNotificationSettings,
  openAutostartSettings,
  openExactAlarmSettings,
  openFullScreenIntentSettings,
  openOverlaySettings,
  openPopupPermissionSettings,
  raiseAlarmVolume,
  requestIgnoreBatteryOptimizations,
  type AlarmReadiness,
} from "@/src/shared/utils/native-alarm";
import {
  requestNotificationPermissions,
  scheduleTestAlarmInSeconds,
  sendTestNotificationNow,
} from "@/src/features/settings/utils/reminders";

type Status = "ok" | "missing" | "unknown";

interface CheckItem {
  key: string;
  title: string;
  detail: string;
  status: Status;
  required: boolean;
  onFix: () => Promise<unknown> | void;
}

export function AlarmReadinessPanel({ language }: { language: AppLanguage }) {
  const colors = useAppColors();
  const am = language === "am";
  const [readiness, setReadiness] = useState<AlarmReadiness | null>(null);
  const [notificationsGranted, setNotificationsGranted] = useState<boolean | null>(null);
  const [nextAlarm, setNextAlarm] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    try {
      const Notifications = await import("expo-notifications");
      const settings = await Notifications.getPermissionsAsync();
      setNotificationsGranted(settings.granted);
    } catch {
      setNotificationsGranted(null);
    }
    setReadiness(await getAlarmReadiness());
    setNextAlarm(await getNextNativeAlarmTime());
  }, []);

  useEffect(() => {
    void refresh();
    // Re-check when the user comes back from a system settings screen.
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const isAndroid = Platform.OS === "android";
  const items: CheckItem[] = [
    {
      key: "notifications",
      title: am ? "ማሳወቂያ ፈቃድ" : "Notifications",
      detail: am ? "የበዓል፣ የንባብና የማሳሰቢያ መልእክቶች" : "Feast, scripture and reminder messages",
      status: notificationsGranted === null ? "unknown" : notificationsGranted ? "ok" : "missing",
      required: true,
      onFix: async () => {
        const granted = await requestNotificationPermissions();
        if (!granted) await openAppNotificationSettings();
      },
    },
  ];

  if (isAndroid && readiness) {
    items.push(
      {
        key: "exact",
        title: am ? "ትክክለኛ ሰዓት ደወል" : "Alarms & reminders",
        detail: am ? "ደወሉ በደቂቃው ትክክል እንዲደውል" : "Rings at the exact minute",
        status: readiness.exactAlarm ? "ok" : "missing",
        required: true,
        onFix: openExactAlarmSettings,
      },
      {
        key: "fsi",
        title: am ? "በተቆለፈ ስልክ ላይ ሙሉ ገጽ" : "Full-screen on lock screen",
        detail: am ? "ስልኩ ተቆልፎ እያለ የደወል ገጹ እንዲከፈት" : "Shows the alarm screen when the phone is locked",
        status: readiness.fullScreenIntent ? "ok" : "missing",
        required: true,
        onFix: openFullScreenIntentSettings,
      },
      ...(readiness.overlaySupported === false
        ? []
        : [
            {
              key: "overlay",
              title: am ? "በሌሎች መተግበሪያዎች ላይ ማሳየት" : "Display over other apps",
              detail: am
                ? "ሌላ መተግበሪያ እየተጠቀሙ እያለ ደወሉ ሙሉ ገጹን እንዲሸፍን"
                : "Fills the screen with the alarm while you use another app",
              status: (readiness.overlay ? "ok" : "missing") as Status,
              required: true,
              onFix: openOverlaySettings,
            },
          ]),
      ...(typeof readiness.alarmVolume === "number" && typeof readiness.alarmVolumeMax === "number"
        ? [
            {
              key: "volume",
              title: am ? "የደወል ድምፅ መጠን" : "Alarm volume",
              detail:
                readiness.alarmVolume === 0
                  ? am
                    ? "የደወል ድምፅ ጠፍቷል፤ ደወሉ ድምፅ አያሰማም።"
                    : "Alarm volume is off, so alarms ring silently."
                  : am
                    ? "ደወሉ እንዲሰማ በቂ ድምፅ"
                    : "Loud enough to wake you",
              status: (readiness.alarmVolume * 3 < readiness.alarmVolumeMax ? "missing" : "ok") as Status,
              required: true,
              onFix: async () => {
                await raiseAlarmVolume();
              },
            },
          ]
        : []),
      {
        key: "battery",
        title: am ? "ባትሪ ያለገደብ" : "Unrestricted battery",
        detail: am ? "ስልኩ ደወሉን እንዳያዘገይ ወይም እንዳያቆም" : "Stops the phone from delaying or killing alarms",
        status: readiness.batteryUnrestricted ? "ok" : "missing",
        required: false,
        onFix: requestIgnoreBatteryOptimizations,
      }
    );
    if (readiness.hasPopupPermissionScreen) {
      items.push({
        key: "popup",
        title: am ? "ብቅ-ባይ መስኮትና የመቆለፊያ ገጽ" : "Pop-up windows and lock screen",
        detail: am
          ? "«በጀርባ ሲሠራ ብቅ-ባይ መስኮት አሳይ» እና «በመቆለፊያ ገጽ ላይ አሳይ» ን ይፍቀዱ።"
          : "Allow \"Display pop-up windows while running in the background\" and \"Show on lock screen\".",
        status: "unknown",
        required: false,
        onFix: openPopupPermissionSettings,
      });
    }
    if (readiness.hasAutostartScreen) {
      items.push({
        key: "autostart",
        title: am ? "ራስ-ጀምር (Autostart)" : "Autostart / background launch",
        detail: am
          ? `${readiness.manufacturer} ስልኮች ይህን መፍቀድ ይፈልጋሉ። ዕለትን ያብሩ።`
          : `${readiness.manufacturer} phones need this. Turn Elet on.`,
        status: "unknown",
        required: false,
        onFix: openAutostartSettings,
      });
    }
  }

  const missingItems = items.filter((i) => i.required && i.status === "missing");
  const missingRequired = missingItems.length;

  const scheduleTest = async () => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const ok = await scheduleTestAlarmInSeconds(10, language);
    Alert.alert(
      ok ? (am ? "የሙከራ ደወል በ10 ሰከንድ" : "Test alarm in 10 seconds") : am ? "ደወሉ አልተያዘም" : "Could not schedule",
      ok
        ? am
          ? "አሁን ስልኩን ይቆልፉ፣ ወይም ወደ ሌላ መተግበሪያ ይሂዱ። ደወሉ ይደውልና ሙሉ ገጹን ይሸፍናል።"
          : "Now lock the phone or open another app. The alarm will ring and fill the screen."
        : am
        ? "እባክዎ ከላይ ያሉትን ፈቃዶች ያረጋግጡ።"
        : "Check the permissions above."
    );
  };

  const runTestAlarm = () => {
    const first = missingItems[0];
    if (!first) {
      void scheduleTest();
      return;
    }
    const names = missingItems.map((i) => `• ${i.title}`).join("\n");
    Alert.alert(
      am ? "መጀመሪያ ይህን ይፍቀዱ" : "Allow this first",
      am
        ? `ያለዚህ ደወሉ ሙሉ ገጹን ሊሸፍን ወይም ሊደውል አይችልም፦\n${names}`
        : `Without it the alarm cannot ring or fill the screen:\n${names}`,
      [
        { text: am ? "ለማንኛውም ሞክር" : "Test anyway", style: "cancel", onPress: () => void scheduleTest() },
        { text: am ? "አስተካክል" : "Fix", onPress: () => void first.onFix() },
      ]
    );
  };

  const runTestNotification = async () => {
    const ok = await sendTestNotificationNow(language);
    Alert.alert(
      ok ? (am ? "ተልኳል" : "Sent") : am ? "አልተላከም" : "Not sent",
      ok
        ? am
          ? "የሙከራ ማሳወቂያው ከላይ ይታያል።"
          : "The test notification should appear at the top of the screen."
        : am
        ? "የማሳወቂያ ፈቃድ ያረጋግጡ።"
        : "Check notification permission."
    );
  };

  return (
    <View
      style={{
        marginTop: 8,
        padding: 14,
        backgroundColor: colors.secondary,
        borderRadius: 14,
        gap: 12,
        borderWidth: 1,
        borderColor: missingRequired > 0 ? colors.danger : colors.border,
      }}
    >
      <View style={{ gap: 2 }}>
        <Text tone="title" style={{ fontSize: 15, color: colors.text }}>
          {missingRequired > 0
            ? am
              ? `${missingRequired} ፈቃድ ይቀራል`
              : `${missingRequired} setting${missingRequired > 1 ? "s" : ""} need attention`
            : am
            ? "ደወሎች ዝግጁ ናቸው"
            : "Alarms are ready"}
        </Text>
        {isAndroid && (
          <Text style={{ fontSize: 12, color: colors.muted }}>
            {nextAlarm
              ? am
                ? `ቀጣይ ደወል: ${nextAlarm.toLocaleString()}`
                : `Next alarm: ${nextAlarm.toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}`
              : am
              ? "ምንም የተያዘ ደወል የለም"
              : "No alarm scheduled"}
          </Text>
        )}
      </View>

      {items.map((item) => (
        <View key={item.key} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <LucideIcon
            name={item.status === "ok" ? "check-circle" : item.status === "missing" ? "x" : "info"}
            size={18}
            color={item.status === "ok" ? colors.emerald : item.status === "missing" ? colors.danger : colors.muted}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, color: colors.text }}>
              {item.title}
              {!item.required && item.status !== "ok" ? (am ? " (የሚመከር)" : " (recommended)") : ""}
            </Text>
            <Text style={{ fontSize: 11, color: colors.muted }}>{item.detail}</Text>
          </View>
          {item.status !== "ok" && (
            <Pressable
              accessibilityRole="button"
              onPress={() => void item.onFix()}
              style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: colors.primary }}
            >
              <Text style={{ fontSize: 12, color: "#FFFFFF" }}>
                {item.status === "unknown" ? (am ? "ክፈት" : "Open") : am ? "አስተካክል" : "Fix"}
              </Text>
            </Pressable>
          )}
        </View>
      ))}

      <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => void runTestAlarm()}
          style={{ flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center", backgroundColor: colors.primary }}
        >
          <Text style={{ fontSize: 13, color: "#FFFFFF" }}>{am ? "ደወል ሞክር (10 ሰ)" : "Test alarm (10s)"}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => void runTestNotification()}
          style={{
            flex: 1,
            paddingVertical: 12,
            borderRadius: 12,
            alignItems: "center",
            borderWidth: 1,
            borderColor: colors.primary,
          }}
        >
          <Text style={{ fontSize: 13, color: colors.primary }}>{am ? "ማሳወቂያ ሞክር" : "Test notification"}</Text>
        </Pressable>
      </View>
    </View>
  );
}
