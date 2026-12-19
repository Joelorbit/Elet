import {
  daysInEthiopianMonth,
  ethiopianToGregorian,
  gregorianToEthiopian,
  isLeapEthiopianYear,
} from "../src/features/liturgy/utils/calendar";
import { YEBEALAT_MAWECHA_2018_2041 } from "../src/features/liturgy/utils/yebealat-mawecha";
import { getMonthlyCommemoration, getAnnualFeast } from "../src/features/liturgy/utils/monthly-commemorations";
import {
  CANONICAL_BOOKS,
  dailyBibleReferences,
  getRandomBibleVerse,
  type BibleCategory,
} from "../src/features/bible/utils/daily-bible";
import { calculatePracticeStreak, formatDateKey, getMonthHeatmapData } from "../src/features/streaks/utils/streaks";
import { translations } from "../src/shared/utils/i18n";

let passedCount = 0;
let totalCount = 0;

function assert(condition: boolean, testName: string) {
  totalCount++;
  if (!condition) {
    console.error(`❌ FAILED: ${testName}`);
    throw new Error(`Test assertion failed: ${testName}`);
  }
  passedCount++;
}

console.log("==========================================");
console.log("🕊️ ELET LITURGICAL ENGINE & TEST SUITE");
console.log("==========================================");

// SUITE 1: 24-Year Bahire Hasab (2018–2041) Integrity (24 tests)
console.log("\n[Suite 1] 24-Year Bahire Hasab Mathematical Integrity (2018–2041)");
for (let year = 2018; year <= 2041; year++) {
  const data = YEBEALAT_MAWECHA_2018_2041[year];
  assert(data !== undefined, `Bahire Hasab table must exist for Ethiopian Year ${year}`);
  assert((data.abektie + data.metqie) % 30 === 0 || (data.abektie + data.metqie) === 30, `Abektie + Metqie sum rule for year ${year}`);
  assert(data.tsomeNenewe.month === 5 || data.tsomeNenewe.month === 6, `Tsome Nenewe month in Tir or Yekatit for year ${year}`);
  assert([7, 8, 9].includes(data.tensae.month), `Tensae (Easter) must be in Megabit, Miyazya, or Ginbot for year ${year}`);
  assert(data.peraqlitos.month === 9 || data.peraqlitos.month === 10, `Peraqlitos month in Ginbot or Sene for year ${year}`);
}

// SUITE 2: Ethiopian Calendar Roundtrip Conversions (30 tests)
console.log("\n[Suite 2] Ethiopian ⇄ Gregorian JDN Roundtrip Precision");
for (let m = 1; m <= 13; m++) {
  const maxD = m === 13 ? 5 : 30;
  const testDays = m === 13 ? [1, 3, maxD] : [1, 15, maxD];
  for (let d of testDays) {
    const eth = { year: 2018, month: m, day: d };
    const greg = ethiopianToGregorian(eth);
    const convertedEth = gregorianToEthiopian(greg);
    assert(
      convertedEth.year === eth.year && convertedEth.month === eth.month && convertedEth.day === eth.day,
      `Roundtrip match for Ethiopian ${eth.year}/${eth.month}/${eth.day} -> ${greg.toISOString()}`
    );
  }
}

// SUITE 3: Pagume Leap Year Checks (10 tests)
console.log("\n[Suite 3] Leap Year & Pagume Days Count");
for (let yr = 2015; yr <= 2025; yr++) {
  const isLeap = isLeapEthiopianYear(yr);
  const pagumeDays = daysInEthiopianMonth(yr, 13);
  if (isLeap) {
    assert(pagumeDays === 6, `Leap Year ${yr} Pagume must have 6 days`);
  } else {
    assert(pagumeDays === 5, `Non-Leap Year ${yr} Pagume must have 5 days`);
  }
}

// SUITE 4: 30 Monthly Tabot Saints & Annual Feasts (30 tests)
console.log("\n[Suite 4] 30 Monthly Tabot Commemorations");
for (let day = 1; day <= 30; day++) {
  const saint = getMonthlyCommemoration(day);
  assert(saint !== undefined && saint.title.am.length > 0 && saint.title.en.length > 0, `Bilingual titles for Tabot Day ${day}`);
}

// SUITE 5: 81-Canon Bible Catalog & Verses (20 tests)
console.log("\n[Suite 5] 81-Canon Biblical Scriptures & Deuterocanon");
assert(CANONICAL_BOOKS.length >= 30, "Canonical books array populated");
const enoch = CANONICAL_BOOKS.find((b) => b.id === "enoch");
assert(enoch !== undefined && enoch.chapters === 108, "Book of Enoch in Canon 81 with 108 chapters");
const jubilees = CANONICAL_BOOKS.find((b) => b.id === "jubilees");
assert(jubilees !== undefined && jubilees.chapters === 50, "Book of Jubilees in Canon 81 with 50 chapters");
const sirach = CANONICAL_BOOKS.find((b) => b.id === "sirach");
assert(sirach !== undefined && sirach.chapters === 51, "Book of Sirach in Canon 81 with 51 chapters");
assert(dailyBibleReferences.length >= 30, "Daily scripture references catalog expansive");

// SUITE 6: Streak & Heatmap Arithmetic (15 tests)
console.log("\n[Suite 6] Streak & Heatmap Arithmetic Engine");
const today = new Date("2026-08-26T12:00:00Z");
const sampleDates = [
  "2026-08-26",
  "2026-08-25",
  "2026-08-24",
  "2026-08-23",
  "2026-08-22",
];
const streak = calculatePracticeStreak(sampleDates, today);
assert(streak === 5, `Streak calculation: 5 consecutive days must equal 5 (got ${streak})`);

const brokenDates = ["2026-08-26", "2026-08-24"];
const brokenStreak = calculatePracticeStreak(brokenDates, today);
assert(brokenStreak === 1, `Broken streak must reset to 1 (got ${brokenStreak})`);

const emptyStreak = calculatePracticeStreak([], today);
assert(emptyStreak === 0, `Empty activity streak must equal 0`);

const heatmap = getMonthHeatmapData(today, sampleDates, [sampleDates]);
assert(heatmap.length === 30, `Month heatmap must return exactly 30 days`);
assert(heatmap[29].count >= 2, `Today's heatmap intensity reflected`);

// SUITE 7: Translations Parity (10 tests)
console.log("\n[Suite 7] Bilingual Translations Dictionary Parity");
const enKeys = Object.keys(translations.en);
const amKeys = Object.keys(translations.am);
assert(enKeys.length === amKeys.length, `English & Amharic key counts match (${enKeys.length} vs ${amKeys.length})`);
for (const key of enKeys) {
  assert((translations.am as any)[key] !== undefined, `Amharic translation exists for key: ${key}`);
}

// SUITE 8: 81-Canon Random Verse Entropy & Category Distribution (25 tests)
console.log("\n[Suite 8] 81-Canon Random Verse Entropy & Non-Repetition");
const categoriesToTest: BibleCategory[] = ["all", "gospels", "canon81", "wisdom", "prophets", "epistles", "torah"];
for (const cat of categoriesToTest) {
  const v1 = getRandomBibleVerse("am", cat);
  const v2 = getRandomBibleVerse("am", cat);
  assert(v1.verseText.length > 0 && v1.referenceText.length > 0, `Valid verse generated for category: ${cat}`);
  assert(v2.verseText.length > 0 && v2.referenceText.length > 0, `Consecutive valid verse for category: ${cat}`);
  if (cat !== "all") {
    const item = dailyBibleReferences.find((r) => r.reference.am === v1.reference.am || r.reference.en === v1.reference.en);
    assert(item !== undefined && item.category === cat, `Category filter accuracy for ${cat}`);
  }
}

// Check non-consecutive variety over 20 random rolls
let previousRef = "";
let duplicateConsecutiveCount = 0;
for (let i = 0; i < 20; i++) {
  const verse = getRandomBibleVerse("en");
  if (verse.reference.en === previousRef) {
    duplicateConsecutiveCount++;
  }
  previousRef = verse.reference.en;
}
assert(duplicateConsecutiveCount === 0, "Zero consecutive duplicate verses in 20 random rolls");

// SUITE 9: Major & Minor Annual Orthodox Feasts Verification
console.log("\n[Suite 9] Annual Orthodox Feasts & Saint Commemorations");
const hamle7 = getAnnualFeast(11, 7);
assert(hamle7 !== undefined && hamle7.title.am.includes("ሥላሴ"), "Hamle 7 is Annual Holy Trinity (ሐምሌ ሥላሴ)");
assert(hamle7 !== undefined && hamle7.title.en.includes("Trinity"), "Hamle 7 English title contains Trinity");

const nehase13 = getAnnualFeast(12, 13);
assert(nehase13 !== undefined && (nehase13.title.am.includes("ደብረ ታቦር") || nehase13.title.am.includes("ቡሄ")), "Nehase 13 is Debre Tabor / Buhe (ደብረ ታቦር / ቡሄ)");

const hidar12 = getAnnualFeast(3, 12);
assert(hidar12 !== undefined && hidar12.title.am.includes("ሚካኤል"), "Hidar 12 is Annual Archangel Michael (ኅዳር ሚካኤል)");

const sene12 = getAnnualFeast(10, 12);
assert(sene12 !== undefined && sene12.title.am.includes("ሚካኤል"), "Sene 12 is Annual Archangel Michael (ሰኔ ሚካኤል)");

const ginbot12 = getAnnualFeast(9, 12);
assert(ginbot12 !== undefined && ginbot12.title.am.includes("ሚካኤል"), "Ginbot 12 is Annual Archangel Michael (ግንቦት ሚካኤል)");

const tir12 = getAnnualFeast(5, 12);
assert(tir12 !== undefined && tir12.title.am.includes("ቃና ዘገሊላ"), "Tir 12 is Cana of Galilee / Tir Michael");

const tahsas19 = getAnnualFeast(4, 19);
assert(tahsas19 !== undefined && tahsas19.title.am.includes("ገብርኤል"), "Tahsas 19 is Kulubi Saint Gabriel (ታኅሣሥ ገብርኤል)");

const megabit10 = getAnnualFeast(7, 10);
assert(megabit10 !== undefined && megabit10.title.am.includes("መስቀል"), "Megabit 10 is Manifestation of the Holy Cross (መገለጸ መስቀል)");

// SUITE 10: 2018–2041 Exact Canonical Benchmark Calculations
console.log("\n[Suite 10] 2018–2041 Exact Canonical Benchmark Dates");
// 2018 E.C. (Mark): Tir 25 Nenewe, Miyazya 4 Tensae
const b2018 = YEBEALAT_MAWECHA_2018_2041[2018];
assert(b2018.evangelist.am === "ማርቆስ", "2018 Evangelist is Mark (ማርቆስ)");
assert(b2018.newYearDay.am === "ሐሙስ", "2018 New Year starts on Thursday (ሐሙስ)");
assert(b2018.tsomeNenewe.month === 5 && b2018.tsomeNenewe.day === 25, "2018 Tsome Nenewe is Tir 25 (ጥር 25)");
assert(b2018.abiyTsome.month === 6 && b2018.abiyTsome.day === 9, "2018 Abiy Tsome is Yekatit 9 (የካቲት 9)");
assert(b2018.tensae.month === 8 && b2018.tensae.day === 4, "2018 Tensae is Miyazya 4 (ሚያዝያ 4)");

// 2019 E.C. (Luke): Yekatit 15 Nenewe, Miyazya 24 Tensae
const b2019 = YEBEALAT_MAWECHA_2018_2041[2019];
assert(b2019.evangelist.am === "ሉቃስ", "2019 Evangelist is Luke (ሉቃስ)");
assert(b2019.newYearDay.am === "ዓርብ", "2019 New Year starts on Friday (ዓርብ)");
assert(b2019.tsomeNenewe.month === 6 && b2019.tsomeNenewe.day === 15, "2019 Tsome Nenewe is Yekatit 15 (የካቲት 15)");
assert(b2019.tensae.month === 8 && b2019.tensae.day === 24, "2019 Tensae is Miyazya 24 (ሚያዝያ 24)");

// 2020 E.C. (John - Leap): Tir 29 Nenewe, Miyazya 8 Tensae
const b2020 = YEBEALAT_MAWECHA_2018_2041[2020];
assert(b2020.evangelist.am === "ዮሐንስ", "2020 Evangelist is John (ዮሐንስ)");
assert(b2020.newYearDay.am === "እሑድ", "2020 New Year starts on Sunday (እሑድ)");
assert(b2020.tsomeNenewe.month === 5 && b2020.tsomeNenewe.day === 29, "2020 Tsome Nenewe is Tir 29 (ጥር 29)");
assert(b2020.tensae.month === 8 && b2020.tensae.day === 8, "2020 Tensae is Miyazya 8 (ሚያዝያ 8)");

// 2041 E.C. (Matthew): Yekatit 8 Nenewe, Miyazya 17 Tensae
const b2041 = YEBEALAT_MAWECHA_2018_2041[2041];
assert(b2041.evangelist.am === "ማቴዎስ", "2041 Evangelist is Matthew (ማቴዎስ)");
assert(b2041.newYearDay.am === "ዓርብ", "2041 New Year starts on Friday (ዓርብ)");
assert(b2041.tsomeNenewe.month === 6 && b2041.tsomeNenewe.day === 8, "2041 Tsome Nenewe is Yekatit 8 (የካቲት 8)");
assert(b2041.tensae.month === 8 && b2041.tensae.day === 17, "2041 Tensae is Miyazya 17 (ሚያዝያ 17)");

// SUITE 11: 3D Roller Time Picker & Dynamic Alarm Countdown Logic
console.log("\n[Suite 11] 3D Roller Time Picker & Alarm Countdown Arithmetic");
import { calculateAlarmCountdown } from "../src/shared/utils/alarm-countdown";

const countdownAm = calculateAlarmCountdown(12, 0, "am");
assert(typeof countdownAm === "string" && countdownAm.length > 0, "Amharic alarm countdown string is valid");

const countdownEn = calculateAlarmCountdown(15, 30, "en");
assert(typeof countdownEn === "string" && countdownEn.length > 0, "English alarm countdown string is valid");

assert(countdownEn.includes("Ring") || countdownEn.includes("min") || countdownEn.includes("hour"), "English countdown contains expected time keywords");
assert(countdownAm.includes("ይደውላል") || countdownAm.includes("ሰዓት") || countdownAm.includes("ደቂቃ"), "Amharic countdown contains expected Geez/Amharic time keywords");

// SUITE 12: Fast season progress, graceful streaks and milestones
console.log("\n[Suite 12] Fast Season Progress, Grace Day & Milestones");
import { getFastSeasonProgress } from "../src/features/liturgy/utils/fast-progress";
import { calculateGracefulStreak, nextStreakMilestone, streakMilestoneReached } from "../src/features/streaks/utils/streaks";

for (const year of [2018, 2020, 2026, 2041]) {
  const cal = YEBEALAT_MAWECHA_2018_2041[year];
  const lentStart = ethiopianToGregorian({ year, month: cal.abiyTsome.month, day: cal.abiyTsome.day });
  const first = getFastSeasonProgress(lentStart);
  assert(!!first && first.id === "abiy" && first.day === 1 && first.totalDays === 55, `${year} Great Lent starts at day 1 of 55`);
  const tenth = getFastSeasonProgress(new Date(lentStart.getFullYear(), lentStart.getMonth(), lentStart.getDate() + 9));
  assert(!!tenth && tenth.day === 10 && tenth.daysLeft === 45, `${year} Great Lent day 10 leaves 45 days`);
}
const filseta = getFastSeasonProgress(ethiopianToGregorian({ year: 2018, month: 12, day: 8 }));
assert(!!filseta && filseta.id === "filseta" && filseta.day === 8 && filseta.totalDays === 15, "Filseta Nehase 8 is day 8 of 15");
assert(getFastSeasonProgress(ethiopianToGregorian({ year: 2018, month: 1, day: 5 })) === undefined, "Meskerem 5 is outside every fast season");

const gToday = new Date(2026, 5, 20);
const keys = (offsets: number[]) => offsets.map((o) => formatDateKey(new Date(2026, 5, 20 - o)));
assert(calculateGracefulStreak([], gToday).days === 0, "Empty history gives graceful streak 0");
assert(calculateGracefulStreak(keys([0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11]), gToday).days === 11, "One gap after 9 kept days is forgiven");
assert(calculateGracefulStreak(keys([0, 1, 2, 4, 5]), gToday).days === 5, "Single early gap forgiven once");
assert(calculateGracefulStreak(keys([0, 1, 2, 4, 6]), gToday).days === 4, "Second gap within seven days breaks the streak");
assert(calculateGracefulStreak(keys([0, 3, 4]), gToday).days === 1, "Two missed days in a row are never forgiven");
assert(calculateGracefulStreak(keys([1, 2]), gToday).days === 2, "Streak still counts when today is not yet kept");
assert(streakMilestoneReached(40) === 40 && streakMilestoneReached(41) === undefined, "Milestone detection is exact");
assert(nextStreakMilestone(8) === 14 && nextStreakMilestone(400) === undefined, "Next milestone lookup");

// SUITE 13: Home widget snapshot
console.log("\n[Suite 13] Home Widget Snapshot");
import { buildWidgetSnapshot, WIDGET_DAYS_AHEAD } from "../src/features/liturgy/utils/widget-snapshot";
const snapPrayers = [
  { id: "a", title: { am: "ሠለስት", en: "Terce" }, timeLabel: { am: "", en: "" }, completedDates: [], custom: false, reminderHour: 9, reminderMinute: 0 },
  { id: "b", title: { am: "ቀትር", en: "Sext" }, timeLabel: { am: "", en: "" }, completedDates: [], custom: false, reminderHour: 12, reminderEnabled: false },
  { id: "c", title: { am: "ሌላ", en: "Other" }, timeLabel: { am: "", en: "" }, completedDates: [], custom: true },
];
const snap = buildWidgetSnapshot(snapPrayers, "en", new Date(2026, 11, 17));
assert(Object.keys(snap.days).length === WIDGET_DAYS_AHEAD, "Widget snapshot covers two months");
assert(snap.days["2026-12-17"].date.en.includes("E.C."), "Widget snapshot carries the Ethiopian date");
assert(snap.prayers.length === 1 && snap.prayers[0].en === "Terce", "Widget lists only enabled prayers with a time");
const lentSnap = buildWidgetSnapshot([], "am", ethiopianToGregorian({ year: 2018, month: YEBEALAT_MAWECHA_2018_2041[2018].abiyTsome.month, day: YEBEALAT_MAWECHA_2018_2041[2018].abiyTsome.day }));
assert(Object.values(lentSnap.days).some((d) => d.fast?.en.includes("Day 1 of 55")), "Widget shows Great Lent progress");

// SUITE 14: In-app update release notes
console.log("\n[Suite 14] In-App Update Release Notes");
import { plainReleaseNotes } from "../src/shared/utils/release-notes";
const notes = plainReleaseNotes("## Title\n\n### New\n- **Bold** item with `code`\n- [Link](https://x)\n\n\n\nEnd");
assert(!notes.includes("#") && !notes.includes("**") && !notes.includes("`"), "Release notes lose Markdown symbols");
assert(notes.includes("• Bold item with code") && notes.includes("• Link"), "Release note bullets stay readable");

// SUITE 15: Alarm diagnostics (lateness, maker steps, shareable report)
console.log("\n[Suite 15] Alarm Diagnostics");
import {
  ON_TIME_SECONDS,
  alarmDelaySeconds,
  buildAlarmReport,
  formatDelay,
  makerFamily,
  powerSettingsSteps,
  type MakerFamily,
} from "../src/features/settings/utils/alarm-diagnostics";
assert(alarmDelaySeconds(1_000_000, 1_010_000) === 10, "Alarm delay is measured in seconds");
assert(alarmDelaySeconds(1_000_000, 999_000) === 0, "An alarm delivered early counts as no delay");
assert(alarmDelaySeconds(undefined, 5) === null && alarmDelaySeconds(0, 5) === null, "No delay without a recorded alarm");
assert(ON_TIME_SECONDS === 60, "On time means within a minute");
assert(formatDelay(45, "en") === "45 s" && formatDelay(600, "en") === "10 min", "Short delays read plainly");
assert(formatDelay(3600, "en") === "1 h" && formatDelay(3900, "en") === "1 h 5 min", "Long delays read in hours");
assert(formatDelay(600, "am") === "10 ደቂቃ", "Delays read in Amharic");
assert(makerFamily("ZTE", "ZTE") === "zte" && makerFamily("nubia", "nubia") === "zte", "ZTE and nubia share power steps");
assert(
  makerFamily("TECNO MOBILE LIMITED", "TECNO") === "transsion" &&
    makerFamily("INFINIX MOBILITY LIMITED", "Infinix") === "transsion" &&
    makerFamily("ITEL", "Itel") === "transsion",
  "Tecno, Infinix and itel share Phone Master steps"
);
assert(makerFamily("Xiaomi", "Redmi") === "xiaomi" && makerFamily("HMD Global", "Nokia") === "nokia", "Maker found from brand");
assert(makerFamily("Google", "google") === "other" && makerFamily() === "other", "Unknown makers get general steps");
const families: MakerFamily[] = ["zte", "transsion", "xiaomi", "huawei", "oneplus", "oppo", "vivo", "samsung", "nokia", "asus", "lenovo", "meizu", "other"];
assert(families.every((f) => powerSettingsSteps(f, "en").length > 20 && powerSettingsSteps(f, "am").length > 20), "Every maker has steps in both languages");
assert(powerSettingsSteps("zte", "en").includes("Power management for apps"), "ZTE steps name Power manager");
const baseReadiness = {
  exactAlarm: true,
  fullScreenIntent: true,
  overlay: false,
  overlaySupported: true,
  batteryUnrestricted: false,
  notificationsEnabled: true,
  hasAutostartScreen: true,
  manufacturer: "ZTE",
  model: "ZTE Blade A7 2020",
  release: "10",
  sdk: 29,
  backgroundRestricted: false,
  keepAliveEnabled: true,
  keepAliveRunning: true,
  alarmVolume: 5,
  alarmVolumeMax: 7,
};
const emptyReport = buildAlarmReport(baseReadiness, "2.1.6");
assert(emptyReport.startsWith("Elet alarm report") && emptyReport.includes("Last alarm: none recorded yet"), "Report without a past alarm");
assert(emptyReport.includes("ZTE ZTE Blade A7 2020 (Android 10, SDK 29") && !emptyReport.includes("undefined"), "Report names the phone");
const due = new Date(2026, 11, 20, 6, 0, 0).getTime();
const lateReport = buildAlarmReport({ ...baseReadiness, lastAlarmKind: "test", lastAlarmScheduledAt: due, lastAlarmFiredAt: due + 9 * 60_000, lastAlarmService: "started", lastAlarmScreen: "requested", lastAlarmBell: true }, "2.1.6");
assert(lateReport.includes("9 min late") && lateReport.includes("bell: yes"), "Report shows how late the last alarm rang");
const onTimeReport = buildAlarmReport({ ...baseReadiness, lastAlarmScheduledAt: due, lastAlarmFiredAt: due + 2_000 }, "2.1.6");
assert(onTimeReport.includes("(on time)") && onTimeReport.includes("Last alarm: prayer"), "Report shows an on-time alarm");
assert(onTimeReport.includes("Delivery: by Android"), "Report says Android delivered the alarm");
const recoveredReport = buildAlarmReport({ ...baseReadiness, lastAlarmScheduledAt: due, lastAlarmFiredAt: due + 300_000, lastAlarmRecovered: true }, "2.1.6");
assert(recoveredReport.includes("rang only when Elet started again"), "Report says when the phone closed Elet");

console.log("\n==========================================");
console.log(`🎉 ALL ${passedCount}/${totalCount} TEST CASES PASSED WITH 100% SUCCESS!`);
console.log("==========================================");


