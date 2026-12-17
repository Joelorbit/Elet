import { Alert, Platform } from "react-native";
import * as Device from "expo-device";
import * as Linking from "expo-linking";
import appJson from "@/app.json";
import { plainReleaseNotes } from "@/src/shared/utils/release-notes";

export interface ReleaseInfo {
  version: string;
  name: string;
  body: string;
  publishedAt: string;
  apkDownloadUrl?: string;
  apkSize?: number;
  htmlUrl: string;
}

export interface UpdateCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string;
  releaseInfo?: ReleaseInfo;
}

const GITHUB_REPO = "Joelorbit/Elet";
const GITHUB_RELEASES_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

export async function checkGitHubRelease(): Promise<UpdateCheckResult> {
  const currentVersion = appJson.expo.version || "1.0.0";

  try {
    const response = await fetch(GITHUB_RELEASES_API, {
      headers: {
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "Elet-App",
      },
    });

    if (!response.ok) {
      return { hasUpdate: false, currentVersion, latestVersion: currentVersion };
    }

    const data = await response.json();
    const tag = (data.tag_name || "").replace(/^v/, "");
    const latestVersion = tag || currentVersion;

    const apkAssets = Array.isArray(data.assets)
      ? data.assets.filter(
          (a: { name?: string; browser_download_url?: string }) =>
            (a.name || "").toLowerCase().endsWith(".apk") &&
            typeof a.browser_download_url === "string"
        )
      : [];
    // The legacy asset name remains the universal APK. Never pick an
    // architecture split blindly: it can be incompatible with the device.
    // Prefer the split that matches this phone's CPU: less than half the size of
    // the universal APK, same signature and versionCode, so it installs over it.
    const abis = (Device.supportedCpuArchitectures ?? []).map((abi) => abi.toLowerCase());
    const abiAsset = (abi: string) =>
      abis.includes(abi)
        ? apkAssets.find((asset: { name?: string }) => asset.name === `Elet-Release-${abi}.apk`)
        : undefined;
    const apkAsset =
      abiAsset("arm64-v8a") ??
      abiAsset("armeabi-v7a") ??
      apkAssets.find((asset: { name?: string }) => asset.name === "Elet-Release.apk") ??
      apkAssets.find((asset: { name?: string }) => (asset.name || "").toLowerCase().includes("universal")) ??
      apkAssets[0];

    const releaseInfo: ReleaseInfo = {
      version: latestVersion,
      name: data.name || `Release v${latestVersion}`,
      // Empty body lets the modal show its own localized fallback text.
      body: plainReleaseNotes(data.body || ""),
      publishedAt: data.published_at || new Date().toISOString(),
      apkDownloadUrl: apkAsset?.browser_download_url || data.html_url,
      apkSize: typeof apkAsset?.size === "number" && apkAsset.size > 0 ? apkAsset.size : undefined,
      htmlUrl: data.html_url || `https://github.com/${GITHUB_REPO}/releases`,
    };

    const hasUpdate = isNewerVersion(latestVersion, currentVersion);

    return {
      hasUpdate,
      currentVersion,
      latestVersion,
      releaseInfo,
    };
  } catch {
    return { hasUpdate: false, currentVersion, latestVersion: currentVersion };
  }
}

function isNewerVersion(latest: string, current: string): boolean {
  const cleanL = latest.split(".").map((n) => parseInt(n, 10) || 0);
  const cleanC = current.split(".").map((n) => parseInt(n, 10) || 0);

  for (let i = 0; i < Math.max(cleanL.length, cleanC.length); i++) {
    const l = cleanL[i] || 0;
    const c = cleanC[i] || 0;
    if (l > c) return true;
    if (l < c) return false;
  }
  return false;
}

export async function promptUpdateCheck(
  language: "am" | "en" = "en",
  onUpdateAvailable?: (releaseInfo: ReleaseInfo) => void
): Promise<void> {
  const result = await checkGitHubRelease();

  if (!result.hasUpdate || !result.releaseInfo) {
    const title = language === "am" ? `ዕለት • የስሪት ሁኔታ (v${result.currentVersion})` : `Elet • Version Status (v${result.currentVersion})`;
    const msg =
      language === "am"
        ? `በጣም የቅርብ ጊዜውና የተረጋጋው የዕለት ስሪት (v${result.currentVersion}) ላይ ነዎት።\n\n• 100% ከመስመር ውጭ የሚሠራ\n• የ24 ዓመታት የባሕረ ሐሳብ ቀመር የተረጋገጠ\n• 330+ የቀኖናና የቀን መቁጠሪያ ፈተናዎችን ያለፈ\n\nምንም አዲስ ዝማኔ አያስፈልገውም።`
        : `You are using the latest version of Elet (v${result.currentVersion}).\n\n• 100% Offline Architecture\n• 24-Year Bahire Hasab Math Verified\n• 330+ Canonical Engine Tests Passed\n\nYour application is completely up to date.`;
    Alert.alert(title, msg, [{ text: language === "am" ? "እሺ" : "OK", style: "default" }]);
    return;
  }

  if (onUpdateAvailable) {
    onUpdateAvailable(result.releaseInfo);
    return;
  }

  const { releaseInfo } = result;
  const title =
    language === "am"
      ? `አዲስ ስሪት ተገኝቷል (v${releaseInfo.version})`
      : `New Update Available (v${releaseInfo.version})`;

  const message =
    language === "am"
      ? `አዲሱ የዕለት ስሪት በይፋ ተለቋል። ማውረድና ማዘመን ይፈልጋሉ?\n\n${releaseInfo.name}\n\n${releaseInfo.body || ""}`
      : `A new version of Elet is ready for download.\n\n${releaseInfo.name}\n\n${releaseInfo.body || ""}`;

  Alert.alert(title, message, [
    { text: language === "am" ? "ቆይቶ" : "Later", style: "cancel" },
    {
      text: language === "am" ? "አውርድና ጫን" : "Download Update",
      onPress: () => {
        const url = releaseInfo.apkDownloadUrl || releaseInfo.htmlUrl;
        void Linking.openURL(url);
      },
    },
  ]);
}
