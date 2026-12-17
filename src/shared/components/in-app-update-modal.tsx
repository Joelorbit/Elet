import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import * as Linking from "expo-linking";
import * as Haptics from "expo-haptics";
import * as Device from "expo-device";
import { applicationId } from "expo-application";
import { installDownloadedApk } from "@/src/shared/utils/native-alarm";
import { LucideIcon } from "@/src/shared/components/icons";
import { useAppColors } from "@/src/theme/theme-provider";
import { AppText as Text, Card, PrimaryButton } from "@/src/theme/app-ui";
import type { ReleaseInfo } from "@/src/shared/utils/update-checker";
import type { AppLanguage } from "@/src/types/app";

const MIN_APK_BYTES = 1_000_000;

async function hasCompleteApk(uri: string, expectedSize?: number): Promise<boolean> {
  const info = await FileSystem.getInfoAsync(uri);
  if (!info.exists || info.isDirectory) return false;
  return expectedSize === undefined ? info.size >= MIN_APK_BYTES : info.size === expectedSize;
}

interface InAppUpdateModalProps {
  visible: boolean;
  releaseInfo?: ReleaseInfo;
  language: AppLanguage;
  onClose: () => void;
}

export function InAppUpdateModal({
  visible,
  releaseInfo,
  language,
  onClose,
}: InAppUpdateModalProps) {
  const colors = useAppColors();

  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadedMB, setDownloadedMB] = useState("0");
  const [totalMB, setTotalMB] = useState("0");
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadedFileUri, setDownloadedFileUri] = useState<string | null>(null);
  const [isCheckingDownload, setIsCheckingDownload] = useState(true);
  const [isLaunching, setIsLaunching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const actionInProgress = useRef(false);

  const documentDirectory = FileSystem.documentDirectory;
  const version = releaseInfo?.version.replace(/[^a-zA-Z0-9._-]/g, "_");
  const targetFileUri = Platform.OS === "android" && documentDirectory && version
    ? `${documentDirectory}Elet-Update-v${version}.apk`
    : null;
  const apkSize = releaseInfo?.apkSize;
  const isDownloaded = targetFileUri !== null && downloadedFileUri === targetFileUri;

  useEffect(() => {
    if (!visible || !targetFileUri) return;

    let active = true;
    setIsCheckingDownload(true);
    void hasCompleteApk(targetFileUri, apkSize)
      .then((complete) => {
        if (active) setDownloadedFileUri(complete ? targetFileUri : null);
      })
      .catch(() => {
        if (active) setDownloadedFileUri(null);
      })
      .finally(() => {
        if (active) setIsCheckingDownload(false);
      });

    return () => {
      active = false;
    };
  }, [visible, targetFileUri, apkSize]);

  if (!releaseInfo) return null;

  const handleStartDownload = async () => {
    if (actionInProgress.current) return;
    actionInProgress.current = true;
    setErrorMessage(null);
    const downloadUrl = releaseInfo.apkDownloadUrl || releaseInfo.htmlUrl;
    const partialFileUri = targetFileUri ? `${targetFileUri}.part` : null;

    try {
      if (!documentDirectory || !targetFileUri || !partialFileUri || !downloadUrl.endsWith(".apk")) {
        await Linking.openURL(downloadUrl);
        onClose();
        return;
      }

      setIsDownloading(true);
      setDownloadProgress(0);
      setDownloadedMB("0");
      setTotalMB("0");
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

      // Clear older versions and partial downloads before starting a new transfer.
      const files = await FileSystem.readDirectoryAsync(documentDirectory).catch(() => []);
      await Promise.all(
        files
          .filter((name) => /^Elet-Update-v.*\.apk(?:\.part)?$/.test(name))
          .map((name) => FileSystem.deleteAsync(`${documentDirectory}${name}`, { idempotent: true })
            .catch(() => {}))
      );

      const download = FileSystem.createDownloadResumable(
        downloadUrl,
        partialFileUri,
        {},
        ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
          if (totalBytesExpectedToWrite > 0) {
            setDownloadProgress(Math.min(1, totalBytesWritten / totalBytesExpectedToWrite));
            setDownloadedMB((totalBytesWritten / (1024 * 1024)).toFixed(1));
            setTotalMB((totalBytesExpectedToWrite / (1024 * 1024)).toFixed(1));
          }
        }
      );
      const result = await download.downloadAsync();

      if (result && (result.status < 200 || result.status >= 300)) {
        throw new Error(
          language === "am"
            ? `ማውረድ አልተሳካም (HTTP ${result.status})። እባክዎ እንደገና ይሞክሩ።`
            : `Download failed (HTTP ${result.status}). Please try again.`
        );
      }

      if (!result || !(await hasCompleteApk(partialFileUri, apkSize))) {
        throw new Error(
          language === "am"
            ? "የወረደው ፋይል ያልተሟላ ነው። እባክዎ እንደገና ያውርዱ።"
            : "The download is incomplete. Please download again."
        );
      }

      // Only completed downloads have the final filename, including after a restart.
      await FileSystem.moveAsync({ from: partialFileUri, to: targetFileUri });
      setDownloadedFileUri(targetFileUri);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (error) {
      if (partialFileUri) {
        await FileSystem.deleteAsync(partialFileUri, { idempotent: true }).catch(() => {});
      }
      setErrorMessage(error instanceof Error ? error.message : "Download failed.");
    } finally {
      setIsDownloading(false);
      actionInProgress.current = false;
    }
  };

  const triggerInstall = async () => {
    if (!isDownloaded || !targetFileUri || actionInProgress.current) return;
    actionInProgress.current = true;
    setIsLaunching(true);
    setErrorMessage(null);

    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

      if (!(await hasCompleteApk(targetFileUri, apkSize))) {
        setDownloadedFileUri(null);
        setErrorMessage(language === "am"
          ? "የዝማኔው ፋይል አልተገኘም። እባክዎ እንደገና ያውርዱ።"
          : "The update file is missing or incomplete. Please download it again.");
        return;
      }

      if (!(await Device.isSideLoadingEnabledAsync())) {
        await IntentLauncher.startActivityAsync(
          Number(Platform.Version) >= 26
            ? "android.settings.MANAGE_UNKNOWN_APP_SOURCES"
            : "android.settings.SECURITY_SETTINGS",
          Number(Platform.Version) >= 26 && applicationId ? { data: `package:${applicationId}` } : {}
        );
        if (!(await Device.isSideLoadingEnabledAsync())) {
          setErrorMessage(language === "am"
            ? "ለመቀጠል ዕለት መተግበሪያ እንዲጭን ይፍቀዱ።"
            : "Allow Elet to install apps to continue.");
          return;
        }
      }

      if (!(await installDownloadedApk(targetFileUri))) {
        const contentUri = await FileSystem.getContentUriAsync(targetFileUri);
        await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
          data: contentUri,
          flags: 1, // Intent.FLAG_GRANT_READ_URI_PERMISSION
          type: "application/vnd.android.package-archive",
        });
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not open the Android installer.");
    } finally {
      setIsLaunching(false);
      actionInProgress.current = false;
    }
  };

  const progressPercent = Math.round(downloadProgress * 100);
  const sizeLabel = apkSize ? ` (${Math.round(apkSize / (1024 * 1024))} MB)` : "";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          {/* Header */}
          <View style={[styles.headerRow, { borderBottomColor: colors.border }]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
              <View style={[styles.iconCircle, { backgroundColor: colors.primaryContainer, borderColor: colors.primary }]}>
                <LucideIcon name="sparkles" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text tone="label" style={{ color: colors.primary, fontWeight: "800", fontSize: 11 }}>
                  {language === "am" ? "አዲስ ዝማኔ ተገኝቷል" : "NEW UPDATE READY"}
                </Text>
                <Text tone="title" style={{ fontSize: 17, fontWeight: "900", color: colors.text }}>
                  {`Elet v${releaseInfo.version}`}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onClose}
              style={({ pressed }) => [styles.closeBtn, { opacity: pressed ? 0.6 : 1 }]}
            >
              <LucideIcon name="close" size={22} color={colors.muted} />
            </Pressable>
          </View>

          {/* Release Notes */}
          <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent}>
            <Card style={{ backgroundColor: colors.surface, borderColor: colors.border, padding: 14, gap: 8 }}>
              <Text tone="label" style={{ fontSize: 11, fontWeight: "800", color: colors.primary }}>
                {language === "am" ? "ምን አዲስ ነገር አለ?" : "WHAT'S NEW IN THIS VERSION"}
              </Text>
              <Text style={{ fontSize: 13, lineHeight: 19, color: colors.text }}>
                {releaseInfo.body ||
                  (language === "am"
                    ? "የአፈጻጸም ማሻሻያዎች፣ የባሕረ ሐሳብ ቀመር ማስተካከያዎች እና የደወል ስርዓት ማሻሻያ ተካቷል።"
                    : "Performance enhancements, liturgical calculation updates and alarm reliability improvements.")}
              </Text>
            </Card>

            {/* Download Progress Card */}
            {isDownloading && (
              <Card style={{ backgroundColor: colors.surface, borderColor: colors.primary, padding: 14, gap: 10, borderWidth: 1.5 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text tone="title" style={{ fontSize: 13, fontWeight: "800", color: colors.text }}>
                    {language === "am" ? "በማውረድ ላይ..." : "Downloading Update..."}
                  </Text>
                  <Text tone="label" style={{ fontSize: 13, fontWeight: "900", color: colors.primary }}>
                    {`${progressPercent}%`}
                  </Text>
                </View>

                {/* Progress Track */}
                <View style={[styles.progressTrack, { backgroundColor: colors.secondary }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: colors.primary,
                        width: `${progressPercent}%`,
                      },
                    ]}
                  />
                </View>

                <Text style={{ fontSize: 11, color: colors.muted, textAlign: "right" }}>
                  {totalMB !== "0" ? `${downloadedMB} MB / ${totalMB} MB` : `${downloadedMB} MB`}
                </Text>
              </Card>
            )}

            {/* Download Complete Confirmation Card */}
            {isDownloaded && (
              <Card style={{ backgroundColor: colors.primaryContainer, borderColor: colors.primary, padding: 14, gap: 6, borderWidth: 1.5 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <LucideIcon name="check" size={18} color={colors.primary} strokeWidth={2.8} />
                  <Text tone="title" style={{ fontSize: 14, fontWeight: "800", color: colors.primary }}>
                    {language === "am" ? "ዝማኔው ወርዷል!" : "Download Complete!"}
                  </Text>
                </View>
                <Text style={{ fontSize: 12, color: colors.text }}>
                  {language === "am"
                    ? "አዲሱ ስሪት ወደ ስልክዎ ወርዷል። «አሁን ጫን» ይጫኑ። አንድሮይድ ከጠየቀ ዕለት መተግበሪያ እንዲጭን ይፍቀዱና ይመለሱ።"
                    : "The update is saved on your phone. Tap Install Now. If Android asks, allow Elet to install apps and return here."}
                </Text>
              </Card>
            )}

          </ScrollView>

          {/* Error Display */}
          {errorMessage && (
            <Card style={{ backgroundColor: colors.dangerContainer, borderColor: colors.danger, padding: 12, marginHorizontal: 16, gap: 8 }}>
              <Text style={{ fontSize: 12, color: colors.danger, fontWeight: "700" }}>
                {`${language === "am" ? "ማውረድ/መጫን አልተሳካም" : "Download / Install Error"}: ${errorMessage}`}
              </Text>
              <Pressable
                accessibilityRole="link"
                onPress={() => void Linking.openURL(releaseInfo.apkDownloadUrl || releaseInfo.htmlUrl)}
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, paddingVertical: 4 })}
              >
                <Text style={{ fontSize: 12, color: colors.primary, fontWeight: "800", textDecorationLine: "underline" }}>
                  {language === "am" ? "በአሳሽ አውርድና ጫን" : "Download in the browser instead"}
                </Text>
              </Pressable>
            </Card>
          )}

          {/* Action Buttons */}
          <View style={[styles.actionsRow, { borderTopColor: colors.border }]}>
            {!isDownloaded ? (
              <PrimaryButton
                label={
                  isDownloading
                    ? language === "am"
                      ? "በማውረድ ላይ..."
                      : "Downloading..."
                    : language === "am"
                    ? `አውርድና ጫን${sizeLabel}`
                    : `Download & Install${sizeLabel}`
                }
                icon={isDownloading ? "refresh" : "sparkles"}
                disabled={isDownloading || (targetFileUri !== null && isCheckingDownload)}
                onPress={handleStartDownload}
              />
            ) : (
              <PrimaryButton
                label={
                  isLaunching
                    ? language === "am"
                      ? "ጫኚው እየተከፈተ ነው..."
                      : "Opening installer..."
                    : language === "am"
                    ? "አሁን ጫን"
                    : "Install Now"
                }
                icon="check"
                disabled={isLaunching}
                onPress={() => void triggerInstall()}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1.5,
    maxHeight: "85%",
    paddingBottom: 24,
    ...Platform.select({
      web: { boxShadow: "0px -8px 24px rgba(0, 0, 0, 0.35)" },
      default: { elevation: 16 },
    }),
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollArea: {
    paddingHorizontal: 16,
    marginTop: 12,
  },
  scrollContent: {
    gap: 12,
    paddingBottom: 16,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    width: "100%",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  actionsRow: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
});
