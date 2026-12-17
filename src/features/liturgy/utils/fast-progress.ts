import type { LocalizedText } from "@/src/types/app";
import { getEthiopianFastForDate, gregorianToEthiopian } from "@/src/features/liturgy/utils/calendar";

export interface FastSeasonProgress {
  id: string;
  name: LocalizedText;
  /** 1-based day of the season that `date` falls on. */
  day: number;
  totalDays: number;
  daysLeft: number;
  start: Date;
  end: Date;
}

const MAX_SEASON_DAYS = 70;

function shift(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function fastIdOn(date: Date) {
  return getEthiopianFastForDate(gregorianToEthiopian(date))?.id;
}

/**
 * Progress through the canonical fast season that contains `date`
 * (e.g. Great Lent day 12 of 55). Season bounds come from the Bahire Hasab
 * fast table, so movable fasts follow YEBEALAT_MAWECHA_2018_2041.
 * Returns undefined outside a season and for one-day fasts (Gahad).
 */
export function getFastSeasonProgress(date: Date): FastSeasonProgress | undefined {
  const today = shift(date, 0);
  const fast = getEthiopianFastForDate(gregorianToEthiopian(today));
  if (!fast) return undefined;

  let start = today;
  for (let i = 0; i < MAX_SEASON_DAYS && fastIdOn(shift(start, -1)) === fast.id; i++) start = shift(start, -1);
  let end = today;
  for (let i = 0; i < MAX_SEASON_DAYS && fastIdOn(shift(end, 1)) === fast.id; i++) end = shift(end, 1);

  const dayMs = 86_400_000;
  const totalDays = Math.round((end.getTime() - start.getTime()) / dayMs) + 1;
  if (totalDays < 2) return undefined;
  const day = Math.round((today.getTime() - start.getTime()) / dayMs) + 1;
  return { id: fast.id, name: fast.name, day, totalDays, daysLeft: totalDays - day, start, end };
}

export function formatFastProgress(progress: FastSeasonProgress, language: "am" | "en") {
  return language === "am"
    ? `ቀን ${progress.day} ከ${progress.totalDays}`
    : `Day ${progress.day} of ${progress.totalDays}`;
}
