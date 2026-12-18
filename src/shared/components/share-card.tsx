import React, { useCallback, useRef, useState } from "react";
import { Share, StyleSheet, Text, View } from "react-native";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { cacheDirectory, EncodingType, writeAsStringAsync } from "expo-file-system/legacy";

import type { AppLanguage } from "@/src/types/app";

export interface ShareCardContent {
  language: AppLanguage;
  /** Small line above the title, e.g. the Ethiopian date. */
  eyebrow: string;
  title: string;
  body: string;
  /** Show the body as a quotation (scripture). */
  quote?: boolean;
}

const CARD_WIDTH = 360;
const CARD_HEIGHT = 450;

const INK = "#1C120D";
const GOLD = "#C89D42";
const PAPER = "#F6EAD9";
const MUTED = "#CDB8A3";

// Native font names: fontWeight is left out so Android keeps the loaded family.
function fonts(language: AppLanguage) {
  return language === "am"
    ? { regular: "NotoSansEthiopic_400Regular", bold: "NotoSansEthiopic_700Bold" }
    : { regular: "Lexend_400Regular", bold: "Outfit_700Bold" };
}

function bodySize(text: string, language: AppLanguage) {
  const length = text.length * (language === "am" ? 1.5 : 1);
  if (length > 420) return 13;
  if (length > 300) return 15;
  if (length > 200) return 17;
  if (length > 120) return 19;
  return 22;
}

const ShareCard = React.forwardRef<View, { content: ShareCardContent; onLayout: () => void }>(
  ({ content, onLayout }, ref) => {
    const f = fonts(content.language);
    const size = bodySize(content.body, content.language);
    const body = content.quote ? `«${content.body}»` : content.body;
    return (
      <View ref={ref} collapsable={false} onLayout={onLayout} style={styles.card}>
        <View style={styles.frame}>
          <Text style={[styles.cross, { fontFamily: f.regular }]}>☩</Text>
          <Text style={[styles.eyebrow, { fontFamily: f.regular }]} numberOfLines={1}>
            {content.eyebrow}
          </Text>
          <Text style={[styles.title, { fontFamily: f.bold }]} numberOfLines={2}>
            {content.title}
          </Text>
          <View style={styles.rule} />
          <Text
            style={[styles.body, { fontFamily: f.regular, fontSize: size, lineHeight: Math.round(size * 1.55) }]}
            numberOfLines={14}
          >
            {body}
          </Text>
          <View style={{ flex: 1 }} />
          <View style={styles.footer}>
            <Text style={[styles.brand, { fontFamily: fonts("en").bold }]}>
              Elet <Text style={{ fontFamily: fonts("am").bold, color: GOLD }}>ዕለት</Text>
            </Text>
            <Text style={[styles.site, { fontFamily: fonts("en").regular }]}>elet.eyuel.me</Text>
          </View>
        </View>
      </View>
    );
  }
);
ShareCard.displayName = "ShareCard";

/**
 * Renders a card off screen, captures it as a PNG and opens the share sheet with the image.
 * Falls back to sharing [fallbackMessage] as text if the capture fails.
 */
export function useShareCard() {
  const ref = useRef<View>(null);
  const [content, setContent] = useState<ShareCardContent | null>(null);
  const [renderKey, setRenderKey] = useState(0);
  const laidOut = useRef<(() => void) | null>(null);

  const onLayout = useCallback(() => {
    laidOut.current?.();
    laidOut.current = null;
  }, []);

  const shareCard = useCallback(async (next: ShareCardContent, fallbackMessage: string) => {
    try {
      const ready = new Promise<void>((resolve) => {
        laidOut.current = resolve;
        setTimeout(resolve, 1500);
      });
      setContent(next);
      setRenderKey((key) => key + 1);
      await ready;
      // One more frame so text is drawn before the capture.
      await new Promise((resolve) => setTimeout(resolve, 60));
      // Captured as base64 and written to the app's own cache folder: expo-sharing always
      // accepts files there, whereas view-shot's temp file can land in external storage.
      const base64 = await captureRef(ref, {
        format: "png",
        quality: 1,
        result: "base64",
        width: CARD_WIDTH * 3,
        height: CARD_HEIGHT * 3,
      });
      const uri = `${cacheDirectory as string}Elet-${Date.now()}.png`;
      await writeAsStringAsync(uri, base64, { encoding: EncodingType.Base64 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: "image/png",
          UTI: "public.png",
          dialogTitle: next.title,
        });
        return;
      }
    } catch {
      // Fall through to text.
    }
    try {
      await Share.share({ message: fallbackMessage });
    } catch {}
  }, []);

  const element = content ? (
    <View pointerEvents="none" style={styles.offscreen} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <ShareCard key={renderKey} ref={ref} content={content} onLayout={onLayout} />
    </View>
  ) : null;

  return { shareCard, shareCardElement: element };
}

const styles = StyleSheet.create({
  offscreen: { position: "absolute", left: -10000, top: 0, width: CARD_WIDTH, height: CARD_HEIGHT },
  card: { width: CARD_WIDTH, height: CARD_HEIGHT, backgroundColor: INK, padding: 14 },
  frame: {
    flex: 1,
    borderWidth: 1,
    borderColor: GOLD,
    borderRadius: 18,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 18,
    alignItems: "center",
  },
  cross: { color: GOLD, fontSize: 34, lineHeight: 42 },
  eyebrow: { color: GOLD, fontSize: 12, marginTop: 6, textAlign: "center" },
  title: { color: PAPER, fontSize: 21, lineHeight: 30, marginTop: 8, textAlign: "center" },
  rule: { width: 40, height: 1, backgroundColor: GOLD, opacity: 0.7, marginVertical: 14 },
  body: { color: PAPER, textAlign: "center" },
  footer: { alignItems: "center", gap: 2 },
  brand: { color: PAPER, fontSize: 15 },
  site: { color: MUTED, fontSize: 11 },
});
