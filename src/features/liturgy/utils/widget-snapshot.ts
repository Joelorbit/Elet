import type { PrayerRoutine } from "@/src/types/app";
import type { WidgetSnapshot } from "@/src/shared/utils/native-alarm";
import {
  formatEthiopianDate,
  getMovableFeastForDate,
  gregorianToEthiopian,
} from "@/src/features/liturgy/utils/calendar";
import {
  getAnnualFeast,
  getMonthlyCommemoration,
  localizedAnnualFeastTitle,
  localizedCommemorationTitle,
} from "@/src/features/liturgy/utils/monthly-commemorations";
import { formatFastProgress, getFastSeasonProgress } from "@/src/features/liturgy/utils/fast-progress";
import { formatDateKey } from "@/src/features/streaks/utils/streaks";

// Two months: the widget keeps showing the right date and feast even if Elet is not opened for weeks.
export const WIDGET_DAYS_AHEAD = 60;

/** Feast or commemoration title for a day, in the same order of precedence as the Today screen. */
export function feastTitleForDate(date: Date, language: "am" | "en"): string {
  const eth = gregorianToEthiopian(date);
  const movable = getMovableFeastForDate(eth);
  if (movable) return movable.name[language];
  const annual = getAnnualFeast(eth.month, eth.day, eth.year);
  if (annual) return localizedAnnualFeastTitle(annual, language);
  const commemoration = getMonthlyCommemoration(eth.day);
  return commemoration ? localizedCommemorationTitle(commemoration, language) : "";
}

export function buildWidgetSnapshot(
  prayers: PrayerRoutine[],
  language: "am" | "en",
  from = new Date()
): WidgetSnapshot {
  const days: WidgetSnapshot["days"] = {};
  for (let offset = 0; offset < WIDGET_DAYS_AHEAD; offset++) {
    const day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
    const eth = gregorianToEthiopian(day);
    const feastAm = feastTitleForDate(day, "am");
    const feastEn = feastTitleForDate(day, "en");
    const season = getFastSeasonProgress(day);
    days[formatDateKey(day)] = {
      date: { am: formatEthiopianDate(eth, "am"), en: formatEthiopianDate(eth, "en") },
      ...(feastAm || feastEn ? { feast: { am: feastAm, en: feastEn } } : {}),
      ...(season
        ? {
            fast: {
              am: `${season.name.am} • ${formatFastProgress(season, "am")}`,
              en: `${season.name.en} • ${formatFastProgress(season, "en")}`,
            },
          }
        : {}),
    };
  }
  return {
    language,
    days,
    prayers: prayers
      .filter((p) => p.reminderHour !== undefined && p.reminderEnabled !== false)
      .map((p) => ({
        am: p.title.am,
        en: p.title.en,
        hour: p.reminderHour as number,
        minute: p.reminderMinute ?? 0,
        days: p.repeatDays ?? [],
      })),
  };
}
