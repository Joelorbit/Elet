"use strict";

/* ------------------------------------------------------------------ words */
// English lives in index.html. These are the same lines in Amharic.
const AMHARIC = {
  skip: "ወደ ዋናው ይዘት ይሂዱ",
  navLabel: "ዋና ማውጫ",
  navPrayer: "የጸሎት ሰዓታት",
  navApp: "መተግበሪያው",
  navYear: "አጽዋማትና በዓላት",
  barDownload: "አውርድ",
  heroTitle: "ሰዓታቱን ጠብቁ።",
  heroLead: "ዕለት ለኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ምእመናን የተዘጋጀ ነጻ የጸሎት መተግበሪያ ነው። በሰባቱ የጸሎት ሰዓታት ይደውላል፤ አጽዋማትንና በዓላትን ያሳያል፤ ያለ ኢንተርኔትም ይሠራል።",
  download: "ለአንድሮይድ አውርድ",
  seeApp: "መተግበሪያውን ይዩ",
  psalm: "ስለ ጽድቅህ ፍርድ ሰባት ጊዜ በቀን አመሰግንሃለሁ።",
  psalmRef: "መዝሙረ ዳዊት 118፥164",
  dayIntro: "ወደ ታች እየወረዱ በላሊበላ በቅዱስ ጊዮርጊስ ውቅር ቤተ ክርስቲያን አንድ ቀን ይዋሉ። ፀሐይ በዚያ እንደምትጓዝ እዚህም ትጓዛለች።",
  trackLabel: "ሰባቱ የጸሎት ሰዓታት",
  h1Clock: "1፡00", h1Time: "ጠዋት", h1Name: "የጠዋት ጸሎት፣ የመጀመሪያው ሰዓት",
  h1Body: "ጌታችን በጲላጦስ አደባባይ የቆመበት ሰዓት። ለአዲሱ ቀን ብርሃን ምስጋና እናቀርባለን።",
  h2Clock: "3፡00", h2Time: "ረፋድ", h2Name: "ሦስተኛው ሰዓት",
  h2Body: "ቅዱስ ገብርኤል እመቤታችንን ያበሠረበት፣ ጌታችን የተገረፈበት፣ መንፈስ ቅዱስም ለሐዋርያት የወረደበት ሰዓት።",
  h3Clock: "6፡00", h3Time: "ቀትር", h3Name: "ስድስተኛው ሰዓት፣ ቀትር",
  h3Body: "ጌታችን በቀራንዮ የተሰቀለበትና ጨለማ ምድርን የሸፈነበት ሰዓት።",
  h4Clock: "9፡00", h4Time: "ከሰዓት", h4Name: "ዘጠነኛው ሰዓት",
  h4Body: "ጌታችን በመስቀል ላይ ቅድስት ነፍሱን ከቅዱስ ሥጋው የለየበት ሰዓት።",
  h5Clock: "11፡00", h5Time: "ምሽት", h5Name: "የሠርክ ጸሎት፣ አሥራ አንደኛው ሰዓት",
  h5Body: "የጌታችን ቅዱስ ሥጋ ወደ መቃብር የወረደበት ሰዓት።",
  h6Clock: "3፡00", h6Time: "ምሽት", h6Name: "የመኝታ ጸሎት",
  h6Body: "ጌታችን በጌቴሴማኒ ደቀ ዛሙርቱን ጸሎት ያስተማረበት ሰዓት። ቀኑ አልፎ በሌሊቱ ይተካል።",
  h7Clock: "6፡00", h7Time: "እኩለ ሌሊት", h7Name: "የእኩለ ሌሊት ጸሎት",
  h7Body: "ጌታችን በሌሊት ተወለደ፤ በሌሊትም ሞትን ድል አድርጎ ተነሣ። ቤተ ክርስቲያን ዳግም ምጽአቱን ነቅታ ትጠብቃለች።",
  closeTitle: "ዕለት ሰዓታቱን ከእርስዎ ጋር ይጠብቃል።",
  closeBody: "የሚጠብቋቸውን ሰዓታት ይምረጡ። ስልኩ ቢቆለፍም መተግበሪያው ቢዘጋም ዕለት በእያንዳንዱ ሰዓት ይደውላል።",
  closeNote: "አንዳንድ ስልኮች ባትሪ ለመቆጠብ ደወልን ያዘገያሉ። ዕለት ይህን ፈትሾ የትኛውን ቅንብር መቀየር እንዳለብዎ ያሳይዎታል።",
  alarmLabel: "የዕለት የደወል ገጽ፦ ሙሉ ጥቁር ገጽ ላይ ሰዓቱ፣ መስቀል፣ የጸሎቱ ስም፣ እንዲሁም ለመጀመር፣ ለማዘግየትና ለማቆም የሚያገለግሉ ቁልፎች።",
  alarmBrand: "ዕለት",
  alarmTime: "00:00",
  alarmTitle: "የሰዓታት ጸሎት • የመንፈቀ ሌሊት ጸሎት",
  alarmSub: "የእኩለ ሌሊት 6፡00 የጸሎት ሰዓት ደርሷል — በጸሎትና በምስጋና ወደ ፈጣሪዎ ይቅረቡ።",
  alarmBegin: "ጸሎት ጀምር",
  alarmSnooze: "ለ10 ደቂቃ አዘግይ",
  alarmDismiss: "አቁም",
  appTitle: "የቤተ ክርስቲያን ሕይወት በየዕለቱ።",
  appIntro: "ቤተ ክርስቲያን ዛሬ የምታስበውን ይመልከቱ፤ ለጸሎት፣ ለንባብና ለተመስጦ ጊዜ ይስጡ።",
  s1Title: "ዛሬ",
  s1Body: "የዕለቱ ቅዱስና ታቦት፣ ያሉበት ጾም፣ እስከ መፍቻው የቀረው ሰዓት፣ እንዲሁም የዕለቱ ጥቅስ።",
  altToday: "የዕለት የመጀመሪያ ገጽ፦ የኢትዮጵያ ቀን፣ የዕለቱ ቅዱስ፣ የአሁኑ ጾምና ጥቅስ።",
  s2Title: "ቀን መቁጠሪያ",
  s2Body: "የኢትዮጵያ ዓመት እያንዳንዱ ቀን ከበዓሉ፣ ከታቦቱና ከጾሙ ጋር፤ ከጎኑም የጎርጎርዮስ ቀን።",
  altCalendar: "በዕለት ውስጥ አንድ የኢትዮጵያ ወር፤ በዓላትና አጽዋማት በየቀኑ ምልክት ተደርጎባቸዋል።",
  s3Title: "የጸሎት ሰዓታት",
  s3Body: "ሰባቱን ሰዓታት ይጠብቁ፣ የራስዎን ይጨምሩ፣ ከጸለዩ በኋላም ምልክት ያድርጉ።",
  altHours: "በዕለት ውስጥ ሰባቱ የጸሎት ሰዓታት፤ ሁለቱ እንደተጸለዩ ምልክት ተደርጎባቸዋል።",
  s4Title: "የግል ማስታወሻ",
  s4Body: "የስብከት ማስታወሻዎች፣ ምስጋናዎችና በቃል የሚያዙ ጥቅሶች። በስልክዎ ላይ ይቀመጣሉ፤ ዕለትንም በጣት አሻራ፣ በፊት ወይም በፒን መቆለፍ ይችላሉ።",
  altJournal: "በዕለት ውስጥ የግል ማስታወሻ ገጽ ከሦስት አጫጭር ማስታወሻዎች ጋር።",
  also: "ዕለት በተጨማሪ የንባብ ዕቅድ፣ የጾም ሰዓት ግብ፣ የንስሐ ዝግጅት፣ ለሌሎች የሚጸልዩበት ዝርዝር፣ የስልክ መነሻ ገጽ መግብርና እርስዎ የሚይዙት ምትኬ አለው።",
  yearTitle: "ትንሣኤ መቼ ነው?",
  yearLabel: "የኢትዮጵያ ዓመት",
  yearPrev: "ያለፈው ዓመት",
  yearNext: "የሚቀጥለው ዓመት",
  yearIntro: "በየዓመቱ ባሕረ ሐሳብ የጾመ ነነዌን ቀን ይወስናል፤ ሌሎቹ ተንቀሳቃሽ በዓላትና አጽዋማት ሁሉ ከእርሱ ይቆጠራሉ። ዓመቱን ሲቀይሩ ሁሉም አብረው ይንቀሳቀሳሉ።",
  keyFast: "ጾም",
  keyFeast: "በዓል",
  keyFixed: "በየዓመቱ በአንድ ቀን የሚውል",
  dlTitle: "ዕለትን ይጫኑ",
  step1: "ፋይሉን በአንድሮይድ ስልክዎ ያውርዱ።",
  step2: "ፋይሉን ይክፈቱ። አንድሮይድ ከጠየቀ አሳሽዎ መተግበሪያ እንዲጭን ይፍቀዱ፤ ከዚያ «Install» የሚለውን ይንኩ።",
  step3: "ዕለትን ከፍተው የደወልና የማሳወቂያ ፈቃድ ይስጡ፤ እንዲደውል ያስፈልጋል።",
  smallTitle: "ኢንተርኔትዎ ቀርፋፋ ነው?",
  file64: "ለአብዛኞቹ አዳዲስ ስልኮች",
  file32: "ለቆዩና ለቀላል ስልኮች",
  smallNote: "ከእነዚህ አንዱ ካልተጫነ ከላይ ያለውን ሙሉ ፋይል ይጠቀሙ። በሁሉም ስልክ ይሠራል።",
  qrCaption: "በኮምፒውተር ነው ያሉት? ይህን ገጽ በስልክዎ ለመክፈት ይቃኙ።",
  qTitle: "ከመጫንዎ በፊት",
  q1: "አንድሮይድ ስለ ፋይሉ ለምን ያስጠነቅቀኛል?",
  a1: "ዕለት በGoogle Play ላይ የለም። ለሁሉም ክፍት ከሆነው የGitHub ገጹ እንደ ፋይል ስለሚወርድ አንድሮይድ እንዲፈቅዱለት ይጠይቃል።",
  q2: "ደወሉ ቢዘገይ ወይም ባይደውልስ?",
  a2: "አንዳንድ ስልኮች ባትሪ ለመቆጠብ በጀርባ ያሉ መተግበሪያዎችን ያቆማሉ። በዕለት ውስጥ ቅንብሮችን ከፍተው «የደወልና ማሳወቂያ ፍተሻ ሥርዓት» የሚለውን ይንኩ። ስልክዎ ምን እንደከለከለና የት እንደሚቀየር ያሳይዎታል።",
  q3: "ኢንተርኔት ያስፈልገዋል?",
  a3: "ዕለትንና ዝማኔዎቹን ለማውረድ ብቻ። የጸሎት ሰዓታት፣ ቀን መቁጠሪያው፣ ጥቅሶቹና ማስታወሻው ያለ ኢንተርኔት ይሠራሉ።",
  q4: "ማስታወሻዬን ማን ማንበብ ይችላል?",
  a4: "በስልክዎ ላይ ዕለትን መክፈት የሚችል ሰው ብቻ። ማስታወሻዎችና የንስሐ ዝግጅት በስልክዎ ላይ እንጂ በሌላ ቦታ አይቀመጡም። ስልክ ከመቀየርዎ በፊት በቅንብሮች ውስጥ ምትኬ ያስቀምጡ።",
  q5: "ዝማኔዎች እንዴት ይደርሱኛል?",
  a5: "አዲስ ስሪት ሲወጣ ዕለት ይነግርዎታል፣ ያወርደዋል፣ መጫኛውንም ይከፍታል። መረጃዎ በቦታው ይቆያል።",
  q6: "ለአይፎን አለ?",
  a6: "የለም። ዕለት ለአንድሮይድ ብቻ ነው።",
  footFree: "ዕለት ነጻና ክፍት ምንጭ ነው።",
  footLabel: "ማያያዣዎች",
  footReleases: "ሁሉም ስሪቶች",
  footReport: "ችግር ያሳውቁ",
};

// Sentences that are put together while the page runs.
const LINES = {
  en: {
    title: "Elet ዕለት: Ethiopian Orthodox prayer hours, fasts and feasts",
    toDark: "Use dark theme",
    toLight: "Use light theme",
    place: "Bete Giyorgis, Lalibela",
    placeNow: "Lalibela, right now",
    bell: "Hear the bell",
    bellStop: "Stop the bell",
    release: (r) => `Version ${r.version}, ${r.sizes.full} MB. Free and open source.`,
    releaseFull: (r) => `Version ${r.version}, ${r.sizes.full} MB. Works on every phone with Android 8 or newer.`,
    wait: (h, m) => `in ${[h && `${h} hour${h > 1 ? "s" : ""}`, m && `${m} minute${m > 1 ? "s" : ""}`].filter(Boolean).join(" ")}`,
    next: (hour, wait) => `Where you are, the next hour is <span lang="am">${hour.am}</span> at ${hour.t}, <b>${wait}</b>.`,
    days: (n) => `${n} days`,
    until: (n) => (n === 0 ? ", today" : n === 1 ? ", tomorrow" : `, in ${n} days`),
    today: "Today",
  },
  am: {
    title: "ዕለት፦ የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ የጸሎት ሰዓታት፣ አጽዋማትና በዓላት",
    toDark: "ወደ ጨለማ ገጽታ ቀይር",
    toLight: "ወደ ብርሃን ገጽታ ቀይር",
    place: "ቤተ ጊዮርጊስ፣ ላሊበላ",
    placeNow: "ላሊበላ አሁን",
    bell: "ደወሉን ይስሙ",
    bellStop: "ደወሉን ያቁሙ",
    release: (r) => `ስሪት ${r.version}፣ ${r.sizes.full} MB። ነጻና ክፍት ምንጭ።`,
    releaseFull: (r) => `ስሪት ${r.version}፣ ${r.sizes.full} MB። አንድሮይድ 8 እና ከዚያ በላይ ባላቸው ስልኮች ሁሉ ይሠራል።`,
    wait: (h, m) => `${[h && `ከ${h} ሰዓት`, m && `ከ${m} ደቂቃ`].filter(Boolean).join(" ")} በኋላ`,
    next: (hour, wait) => `ባሉበት ቦታ ቀጣዩ የጸሎት ሰዓት ${hour.am} ነው፤ ${ethiopianClock(hour.h).part} ${ethiopianClock(hour.h).text}፣ <b>${wait}</b>።`,
    days: (n) => `${n} ቀናት`,
    until: (n) => (n === 0 ? "፣ ዛሬ" : n === 1 ? "፣ ነገ" : `፣ ${n} ቀናት ቀርተዋል`),
    today: "ዛሬ",
  },
};

const HOURS = [
  { h: 7, am: "ነግህ", en: "Morning prayer", t: "07:00" },
  { h: 9, am: "ሠለስት", en: "Third hour", t: "09:00" },
  { h: 12, am: "ቀትር", en: "Sixth hour", t: "12:00" },
  { h: 15, am: "ተስዓቱ ሰዓት", en: "Ninth hour", t: "15:00" },
  { h: 17, am: "ሠርክ", en: "Evening prayer", t: "17:00" },
  { h: 21, am: "ንዋም", en: "Compline", t: "21:00" },
  { h: 24, am: "መንፈቀ ሌሊት", en: "Midnight", t: "00:00" },
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const page = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const DAY_MS = 86400000;
const HOUR_MS = 3600000;

function remember(key, value) {
  try { localStorage.setItem(key, value); } catch { /* The page works without storage. */ }
}

/* ------------------------------------------------------ language and theme */
let language = page.lang === "am" ? "am" : "en";
let theme = page.dataset.theme === "dark" ? "dark" : "light";
const line = () => LINES[language];
const english = new Map($$("[data-i18n]").map((element) => [element, element.innerHTML]));
const englishLabel = new Map($$("[data-i18n-label]").map((element) => [element, element.getAttribute("aria-label")]));
const englishAlt = new Map($$("[data-i18n-alt]").map((element) => [element, element.alt]));
const languageButton = $("#lang-toggle");
const themeButton = $("#theme-toggle");

function showScreens() {
  $$("[data-screen]").forEach((image) => {
    const source = `assets/app/${image.dataset.screen}-${language}-${theme}.webp`;
    if (image.getAttribute("src") !== source) image.src = source;
  });
}

function applyTheme() {
  page.dataset.theme = theme;
  const label = theme === "dark" ? line().toLight : line().toDark;
  themeButton.setAttribute("aria-label", label);
  themeButton.title = label;
  showScreens();
  paintBrowserBar();
}

function paintBrowserBar() {
  const onScene = $(".header-bar").classList.contains("on-dark");
  $('meta[name="theme-color"]').content = onScene ? "#140d0a" : theme === "dark" ? "#211d1a" : "#f7f2ea";
}

function applyLanguage() {
  const amharic = language === "am";
  page.lang = language;
  document.title = line().title;
  english.forEach((html, element) => { element.innerHTML = amharic ? AMHARIC[element.dataset.i18n] : html; });
  englishLabel.forEach((label, element) => { element.setAttribute("aria-label", amharic ? AMHARIC[element.dataset.i18nLabel] : label); });
  englishAlt.forEach((alt, element) => { element.alt = amharic ? AMHARIC[element.dataset.i18nAlt] : alt; });
  $$(".track a").forEach((link, index) => {
    const hour = HOURS[index];
    const clock = ethiopianClock(hour.h);
    link.setAttribute("aria-label", amharic ? `${hour.am}፣ ${clock.part} ${clock.text}` : `${hour.en}, ${hour.t}`);
  });
  languageButton.textContent = amharic ? "English" : "አማርኛ";
  languageButton.lang = amharic ? "en" : "am";
  applyTheme();
  showRelease();
  showNextHour();
  showYear();
  showBell();
  day?.relabel();
  page.classList.remove("translating");
}

languageButton.hidden = false;
languageButton.addEventListener("click", () => {
  language = language === "am" ? "en" : "am";
  remember("elet-lang", language);
  const address = new URL(location.href);
  if (address.searchParams.has("lang")) {
    address.searchParams.delete("lang");
    history.replaceState(null, "", address);
  }
  applyLanguage();
});
themeButton.hidden = false;
themeButton.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  remember("elet-theme", theme);
  applyTheme();
});

/* ---------------------------------------------------------- latest release */
let release = null;

function showRelease() {
  if (!release) return;
  $$("[data-release]").forEach((element) => { element.textContent = line().release(release); });
  $$("[data-release-full]").forEach((element) => { element.textContent = line().releaseFull(release); });
}

// The links in the page always reach the newest files. GitHub only adds the version and sizes.
// It allows few requests from one address, which many phones can share, so an answer is kept
// for an hour.
async function loadRelease() {
  try {
    const kept = JSON.parse(localStorage.getItem("elet-release") ?? "null");
    if (kept && Date.now() - kept.at < HOUR_MS) { useRelease(kept.release); return; }
  } catch { /* Ask GitHub instead. */ }
  try {
    const response = await fetch("https://api.github.com/repos/Joelorbit/Elet/releases/latest", { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) return;
    const data = await response.json();
    const megabytes = (name) => {
      const asset = data.assets?.find((item) => item.name === name);
      return asset ? Math.round(asset.size / 1048576) : 0;
    };
    const sizes = { full: megabytes("Elet-Release.apk"), "arm64-v8a": megabytes("Elet-Release-arm64-v8a.apk"), "armeabi-v7a": megabytes("Elet-Release-armeabi-v7a.apk") };
    if (!sizes.full || !data.tag_name) return;
    useRelease({ version: String(data.tag_name).replace(/^v/, ""), sizes });
    remember("elet-release", JSON.stringify({ at: Date.now(), release }));
  } catch { /* The download links do not depend on this. */ }
}

function useRelease(found) {
  release = found;
  $$("[data-file]").forEach((link) => {
    const size = release.sizes[link.dataset.file];
    if (size) $("[data-size]", link).textContent = `${size} MB`;
  });
  showRelease();
}

/* ------------------------------------------------------------------ clocks */
function clockText(hours) {
  const total = Math.round((((hours % 24) + 24) % 24) * 60) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

// Ethiopian time counts from dawn, so 07:00 is one o’clock in the morning.
function ethiopianClock(hours) {
  const total = Math.round((((hours % 24) + 24) % 24) * 60) % 1440;
  const h = Math.floor(total / 60);
  const part = h < 6 ? "ሌሊት" : h < 9 ? "ጠዋት" : h < 12 ? "ረፋድ" : h < 13 ? "ቀትር" : h < 17 ? "ከሰዓት" : h < 22 ? "ምሽት" : "ሌሊት";
  return { text: `${(h + 6) % 12 || 12}፡${String(total % 60).padStart(2, "0")}`, part: hours === 24 || hours === 0 ? "እኩለ ሌሊት" : part };
}

function showNextHour() {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const hour = HOURS.find((item) => item.h * 60 > minutes) ?? HOURS[0];
  const wait = (hour.h * 60 - minutes + 1440) % 1440 || 1440;
  const target = $("#next-hour");
  target.innerHTML = line().next(hour, line().wait(Math.floor(wait / 60), wait % 60));
  target.hidden = false;
}

/* -------------------------------------------------------- the movable year */
// The day of the Ethiopian year on which the Fast of Nineveh begins, 2018 to 2041 E.C.,
// from the app’s Bahire Hasab table (YEBEALAT_MAWECHA_2018_2041). Every other movable
// day is a fixed number of days later.
const FIRST_YEAR = 2018;
const NINEVEH = [145, 165, 149, 141, 161, 146, 165, 157, 142, 162, 153, 138, 158, 150, 169, 154, 146, 166, 157, 142, 162, 154, 138, 158];
const HAMLE_4 = 304;
const MOVABLE = [
  { id: "nineveh", after: 0, days: 3, en: ["Fast of Nineveh"], am: ["ጾመ ነነዌ"], short: { en: "Nineveh", am: "ነነዌ" } },
  { id: "lent", after: 14, days: 55, en: ["Great Lent"], am: ["ዐቢይ ጾም"], short: { en: "Great Lent", am: "ዐቢይ ጾም" } },
  { id: "debre-zeyt", after: 41, dot: true, en: ["Debre Zeyt", "Mount of Olives"], am: ["ደብረ ዘይት", "የዐቢይ ጾም እኩሌታ"] },
  { id: "hosanna", after: 62, dot: true, en: ["Hosanna", "Palm Sunday"], am: ["ሆሣዕና", "በዓለ ዘንባባ"] },
  { id: "siklet", after: 67, en: ["Siklet", "Good Friday"], am: ["ስቅለት", "ዓርበ ስቅለት"] },
  { id: "tensae", after: 69, dot: true, en: ["Tensae", "Easter"], am: ["ትንሣኤ", "ፋሲካ"], short: { en: "Tensae", am: "ትንሣኤ" } },
  { id: "rikbe-kahnat", after: 93, en: ["Rikbe Kahnat", "Assembly of priests"], am: ["ርክበ ካህናት", "የካህናት ጉባኤ"] },
  { id: "erget", after: 108, dot: true, side: "before", en: ["Erget", "Ascension"], am: ["ዕርገት", "ከትንሣኤ በኋላ 40ኛው ቀን"], short: { en: "Erget", am: "ዕርገት" } },
  { id: "peraqlitos", after: 118, dot: true, side: "after", en: ["Peraqlitos", "Pentecost"], am: ["ጰራቅሊጦስ", "ከትንሣኤ በኋላ 50ኛው ቀን"], short: { en: "Peraqlitos", am: "ጰራቅሊጦስ" } },
  { id: "apostles", after: 119, until: HAMLE_4, en: ["Fast of the Apostles"], am: ["ጾመ ሐዋርያት"], short: { en: "Apostles", am: "ሐዋርያት" } },
  { id: "salvation", after: 121, en: ["Tsome Dihnet", "Wednesday and Friday fasts resume"], am: ["ጾመ ድኅነት", "የረቡዕና የዓርብ ጾም መመለሻ"] },
];
const FIXED = [
  { id: "prophets", from: 75, to: 118, short: { en: "Prophets", am: "ነቢያት" } },
  { id: "filseta", from: 331, to: 345, short: { en: "Filseta", am: "ፍልሰታ" } },
];
const MONTHS = {
  en: ["Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit", "Megabit", "Miazia", "Ginbot", "Sene", "Hamle", "Nehasse", "Pagume"],
  am: ["መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን"],
};

const isLeap = (year) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
// Midnight UTC of 1 Meskerem: 11 September, or 12 before a Gregorian leap year.
const yearStart = (year) => Date.UTC(year + 7, 8, isLeap(year + 8) ? 12 : 11);

function dayOfYear(year, day) {
  return { year, day, month: Math.floor((day - 1) / 30) + 1, date: ((day - 1) % 30) + 1, utc: yearStart(year) + (day - 1) * DAY_MS };
}

function movableDates(year) {
  const start = NINEVEH[year - FIRST_YEAR];
  return MOVABLE.map((item) => {
    const from = start + item.after;
    const to = item.until ?? from + (item.days ?? 1) - 1;
    return { ...item, from: dayOfYear(year, from), to: dayOfYear(year, to), length: to - from + 1, fast: Boolean(item.days || item.until) };
  });
}

const today = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};
const tensaeOf = (year) => dayOfYear(year, NINEVEH[year - FIRST_YEAR] + 69);
const lastYear = FIRST_YEAR + NINEVEH.length - 1;
let nextTensaeYear = FIRST_YEAR;
while (nextTensaeYear < lastYear && tensaeOf(nextTensaeYear).utc < today()) nextTensaeYear += 1;

const yearSelect = $("#year-select");
for (let year = FIRST_YEAR; year <= lastYear; year += 1) yearSelect.add(new Option("", year, false, year === nextTensaeYear));
const ethiopianDate = (d, withYear) => (language === "am"
  ? `${MONTHS.am[d.month - 1]} ${d.date}${withYear ? ` ቀን ${d.year} ዓ.ም.` : ""}`
  : `${MONTHS.en[d.month - 1]} ${d.date}${withYear ? `, ${d.year} E.C.` : ""}`);
const ethiopianSpan = (from, to) => (from.month === to.month
  ? `${ethiopianDate(from)}–${to.date}`
  : `${ethiopianDate(from)} – ${ethiopianDate(to)}`);
const gregorian = (options) => new Intl.DateTimeFormat(language === "am" ? "am-ET" : "en-GB", { calendar: "gregory", timeZone: "UTC", day: "numeric", month: "long", ...options });
// "22–24 February", but "8 March – 1 May": the browser spaces the dash differently in each language.
const gregorianSpan = (from, to) => gregorian().formatRange(from, to)
  .replace(/\s*–\s*/, new Date(from).getUTCMonth() === new Date(to).getUTCMonth() ? "–" : " – ");

const strip = $("#strip");
const marks = {};
function buildStrip() {
  const add = (className, id) => {
    const element = document.createElement("span");
    element.className = className;
    if (id) element.dataset.id = id;
    strip.append(element);
    return element;
  };
  add("strip-line");
  marks.months = MONTHS.en.map((_, i) => {
    const month = add(`strip-month${i % 3 === 0 && i < 12 ? " is-quarter" : ""}`);
    month.style.left = `${(i * 30 / 365) * 100}%`;
    return month;
  });
  for (const item of [...FIXED, ...MOVABLE]) {
    const fixed = "to" in item;
    if (!fixed && !item.dot && !item.days && !item.until) continue;
    const mark = add(item.dot ? `strip-dot moves${item.id === "tensae" ? " is-tensae" : ""}` : `strip-bar moves${fixed ? " is-fixed" : ""}`, item.id);
    let name = null;
    if (item.short) {
      const place = item.id === "tensae" ? "is-tensae" : item.dot ? `above is-minor ${item.side}` : "below";
      name = add(`strip-name moves ${place}`, item.id);
    }
    marks[item.id] = { mark, name };
  }
  marks.today = add("strip-today");
  marks.today.append(document.createElement("span"));
}

function placeStrip(year, dates) {
  const share = (day) => `${((day - 1) / 365) * 100}%`;
  const place = ({ id, short, dot }, from, to) => {
    const { mark, name } = marks[id] ?? {};
    if (!mark) return;
    mark.style.left = dot ? share(from + 0.5) : share(from);
    if (!dot) mark.style.width = `calc(${((to - from + 1) / 365) * 100}% - 2px)`;
    if (name) {
      name.textContent = short[language];
      name.style.left = dot ? share(from + 0.5) : share((from + to + 1) / 2);
    }
  };
  FIXED.forEach((item) => place(item, item.from, item.to));
  dates.forEach((item) => place(item, item.from.day, item.to.day));
  marks.months.forEach((month, i) => { month.textContent = i < 12 ? MONTHS[language][i] : ""; });
  const now = Math.round((today() - yearStart(year)) / DAY_MS) + 1;
  marks.today.hidden = now < 1 || now > 366;
  marks.today.style.left = share(now + 0.5);
  marks.today.firstChild.textContent = line().today;
}

function showYear() {
  const year = Number(yearSelect.value);
  const dates = movableDates(year);
  [...yearSelect.options].forEach((option) => { option.textContent = language === "am" ? `${option.value} ዓ.ም.` : `${option.value} E.C.`; });
  $("#year-prev").disabled = year === FIRST_YEAR;
  $("#year-next").disabled = year === lastYear;

  const tensae = tensaeOf(year);
  const long = { weekday: "long", year: "numeric" };
  const left = Math.round((tensae.utc - today()) / DAY_MS);
  const until = year === nextTensaeYear && left >= 0 ? line().until(left) : "";
  const [main, other] = language === "am"
    ? [ethiopianDate(tensae, true), gregorian(long).format(tensae.utc)]
    : [gregorian(long).format(tensae.utc), ethiopianDate(tensae, true)];
  $("#tensae-main").textContent = main;
  $("#tensae-other").textContent = other + until;

  $("#dates").replaceChildren(...dates.map((item) => {
    const inEthiopia = item.length > 1 ? ethiopianSpan(item.from, item.to) : ethiopianDate(item.from);
    const abroad = item.length > 1
      ? gregorianSpan(item.from.utc, item.to.utc)
      : gregorian({ weekday: "short" }).format(item.from.utc);
    const row = document.createElement("li");
    row.dataset.id = item.id;
    const cells = [
      ["b", "", item[language][0]],
      ["span", "when", language === "am" ? inEthiopia : abroad],
      ["span", "", item.fast ? line().days(item.length) : item[language][1] ?? ""],
      ["span", "other", language === "am" ? abroad : inEthiopia],
    ];
    row.append(...cells.map(([tag, className, text]) => {
      const cell = document.createElement(tag);
      if (className) cell.className = className;
      cell.textContent = text;
      return cell;
    }));
    return row;
  }));
  placeStrip(year, dates);
}

function startYear() {
  buildStrip();
  strip.hidden = false;
  $("#legend").hidden = false;
  $("#year-pick").hidden = false;
  yearSelect.addEventListener("change", showYear);
  const step = (by) => {
    yearSelect.value = String(Math.min(lastYear, Math.max(FIRST_YEAR, Number(yearSelect.value) + by)));
    showYear();
  };
  $("#year-prev").addEventListener("click", () => step(-1));
  $("#year-next").addEventListener("click", () => step(1));

  // Pointing at a row or a mark picks out the same day in both places.
  const focusOn = (id) => {
    const known = Boolean(id && marks[id]?.mark);
    strip.classList.toggle("has-focus", known);
    $$("[data-id]", strip).forEach((element) => element.classList.toggle("is-focus", element.dataset.id === id));
    $$("#dates li").forEach((row) => row.classList.toggle("is-focus", row.dataset.id === id));
  };
  for (const area of [strip, $("#dates")]) {
    area.addEventListener("pointerover", (event) => {
      if (event.pointerType === "mouse") focusOn(event.target.closest("[data-id]")?.dataset.id);
    });
    area.addEventListener("pointerleave", () => focusOn(null));
  }
}

/* ------------------------------------------------------------- app screens */
// Phones swipe through all four screens. Wide windows show one, chosen from the list,
// so only there do the headings become buttons.
function startScreens() {
  const wide = matchMedia("(min-width: 901px)");
  const screens = $$(".screen").map((element) => {
    const heading = $("h3", element);
    const button = document.createElement("button");
    button.type = "button";
    const screen = { element, heading, button, label: $("span", heading) };
    button.addEventListener("click", () => select(screen));
    return screen;
  });
  function select(chosen) {
    screens.forEach((screen) => {
      screen.element.classList.toggle("is-on", screen === chosen);
      screen.button.setAttribute("aria-expanded", String(screen === chosen));
    });
  }
  function arrange() {
    screens.forEach(({ heading, button, label }) => {
      if (wide.matches) button.append(label);
      heading.replaceChildren(wide.matches ? button : label);
    });
  }
  wide.addEventListener?.("change", arrange);
  arrange();
  select(screens[0]);
}

/* ---------------------------------------------------------------- the bell */
const bellButton = $("#bell");
const bell = new Audio();
let strikes = 0;

function showBell() {
  $("#bell-label").textContent = strikes ? line().bellStop : line().bell;
  bellButton.setAttribute("aria-pressed", String(strikes > 0));
  $(".alarm").classList.toggle("is-ringing", strikes > 0);
}

function stopBell() {
  if (!strikes) return;
  strikes = 0;
  bell.pause();
  navigator.vibrate?.(0);
  showBell();
}

function startBell() {
  bell.preload = "none";
  bell.src = "assets/bell.mp3";
  bellButton.hidden = false;
  bellButton.addEventListener("click", () => {
    if (strikes) { stopBell(); return; }
    strikes = 6;
    bell.currentTime = 0;
    bell.play().catch(stopBell);
    navigator.vibrate?.([600, 400, 600, 400, 600, 400, 600]);
    showBell();
  });
  bell.addEventListener("ended", () => {
    strikes -= 1;
    if (strikes > 0) bell.play().catch(stopBell);
    else { strikes = 1; stopBell(); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopBell(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stopBell(); }).observe($(".alarm"));
  }
}

/* ------------------------------------------------- a day at Bete Giyorgis */
let day = null;

// Where the camera stands at each stop: the hour, how far it leans from straight above,
// its bearing, its distance, half the height it takes in, and the height it looks at.
// The bearing follows the sun from east to west, so it always sees the lit walls.
const STOPS = [
  { hours: null, tilt: 0, yaw: -0.2, dist: 9, half: 2.15, z: -0.2 },
  { hours: 6.35, tilt: 0.34, yaw: 0.45, dist: 8, half: 2, z: -0.35 },
  { hours: 7, tilt: 0.6, yaw: 0.78, dist: 6, half: 1.8, z: -0.5 },
  { hours: 9, tilt: 0.66, yaw: 0.46, dist: 4.8, half: 1.68, z: -0.6 },
  { hours: 12, tilt: 0.1, yaw: 0.12, dist: 7, half: 1.95, z: -0.3 },
  { hours: 15, tilt: 0.66, yaw: -0.42, dist: 4.4, half: 1.64, z: -0.65 },
  { hours: 17, tilt: 0.76, yaw: -0.8, dist: 3.9, half: 1.56, z: -0.68 },
  { hours: 21, tilt: 0.4, yaw: -1.05, dist: 6.5, half: 2, z: -0.6 },
  { hours: 24, tilt: 0.74, yaw: -1.32, dist: 3.4, half: 1.45, z: -0.85 },
  { hours: 24.7, tilt: 0, yaw: -1.77, dist: 9, half: 1.95, z: -0.2 },
];

function lalibelaDayStart() {
  const offset = 3 * HOUR_MS;
  return Math.floor((Date.now() + offset) / DAY_MS) * DAY_MS - offset;
}

// How green the highlands are: dry most of the year, green from the June rains to October.
function greenness() {
  const now = new Date();
  const month = now.getMonth() + now.getDate() / 31;
  return EletScene.smooth(5.3, 6.7, month) * (1 - EletScene.smooth(9.2, 10.8, month));
}

function startDay() {
  const section = $("#day");
  const canvas = $("#day-canvas");
  const hud = $("#hud");
  const clock = $("#day-clock");
  const clockBox = $(".hud-clock");
  const header = $(".header-bar");
  const place = $("#hud-place");
  const track = $(".track");
  const sunMark = $("#track-sun");
  const links = $$(".track a");
  const blocks = $$(".day-block", section);
  const stacked = matchMedia("(max-width: 700px), (max-aspect-ratio: 1/1)");
  const low = matchMedia("(max-height: 520px)");
  const green = greenness();
  page.classList.add("day-js");

  let tops = [];
  function measure() {
    tops = blocks.map((block) => {
      const box = block.getBoundingClientRect();
      return box.top + scrollY + Math.min(box.height, innerHeight) / 2;
    });
  }

  // The page position as a number: 3.5 is halfway between stop 3 and stop 4.
  // Time rests on each stop while its text is read.
  function position() {
    const centre = scrollY + innerHeight / 2;
    if (centre <= tops[0]) return 0;
    for (let i = 0; i < tops.length - 1; i += 1) {
      if (centre < tops[i + 1]) return i + EletScene.smooth(0.16, 0.84, (centre - tops[i]) / (tops[i + 1] - tops[i]));
    }
    return tops.length - 1;
  }

  // Between two stops everything moves together. The first stop is the present moment
  // in Lalibela, unwrapped so the first scroll takes the shorter way to dawn.
  function viewAt(at) {
    const now = (Date.now() - lalibelaDayStart()) / HOUR_MS;
    const ahead = (((STOPS[1].hours - now) % 24) + 24) % 24;
    const live = ahead <= 12 ? STOPS[1].hours - ahead : STOPS[1].hours + 24 - ahead;
    const i = Math.min(STOPS.length - 2, Math.floor(at));
    const f = at - i;
    const mix = (key) => {
      const a = STOPS[i][key] ?? live;
      return a + (STOPS[i + 1][key] - a) * f;
    };
    return { hours: mix("hours"), tilt: mix("tilt"), yaw: mix("yaw"), dist: mix("dist"), half: mix("half"), z: mix("z") };
  }

  let active = -1;
  let shownClock = "";
  function updateText(view, target) {
    const nearest = Math.round(target);
    if (nearest !== active) {
      active = nearest;
      blocks.forEach((block, i) => block.classList.toggle("is-active", i === active));
      links.forEach((link, i) => {
        if (i === active - 2) link.setAttribute("aria-current", "step");
        else link.removeAttribute("aria-current");
      });
      place.textContent = active === 0 ? line().placeNow : line().place;
    }
    const clockNow = language === "am" ? ethiopianClock(view.hours) : { text: clockText(view.hours) };
    const text = clockNow.text + (clockNow.part ?? "");
    if (text !== shownClock) {
      shownClock = text;
      clock.textContent = clockNow.text;
      if (clockNow.part) clock.insertAdjacentHTML("beforeend", `<small>${clockNow.part}</small>`);
      const wall = view.hours >= 24 ? view.hours : ((view.hours % 24) + 24) % 24;
      const along = Math.min(1, Math.max(0, (wall - 7) / 17));
      sunMark.style.setProperty("--at", along.toFixed(4));
      sunMark.style.opacity = wall < 6.2 ? 0 : 1;
      sunMark.classList.toggle("is-moon", wall < 6 || wall > 18);
      track.style.setProperty("--done", `${(along * 100).toFixed(2)}%`);
    }
    const bottom = section.getBoundingClientRect().bottom;
    const closing = (stacked.matches || low.matches) && active === blocks.length - 1;
    hud.classList.toggle("is-on", bottom > innerHeight - 30 && !closing);
    // The header darkens while text passes under it. On phones the clock sits above the
    // text, and gives way when the text reaches it.
    const textTop = blocks[active].firstElementChild.getBoundingClientRect().top;
    header.classList.toggle("is-over", textTop < header.offsetHeight);
    clockBox.classList.toggle("is-covered", stacked.matches && textTop < clockBox.offsetTop + clockBox.offsetHeight + 4);
  }

  let renderer = null;
  let scale = 1;
  function resize() {
    if (!renderer) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const budget = 2.6e6 * scale * scale;
    const pixels = canvas.clientWidth * canvas.clientHeight * ratio * ratio * scale * scale;
    const k = ratio * scale * Math.min(1, Math.sqrt(budget / pixels));
    const width = Math.max(2, Math.round(canvas.clientWidth * k));
    const height = Math.max(2, Math.round(canvas.clientHeight * k));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  const started = performance.now();
  const lean = { x: 0, y: 0, toX: 0, toY: 0 };
  let shown = null;
  let raf = 0;
  let dirty = true;
  let visible = true;
  let lastFrame = 0;
  let lastDraw = 0;
  const LOWEST = 0.42;
  let slowFrames = 0;
  let slowTime = 0;
  let quickTime = 0;
  let stalled = 0;
  let lowered = false;
  let calm = false;

  function useStill() {
    renderer = null;
    page.classList.remove("is-lit");
    section.classList.add("no-gl");
  }

  // The picture grows while there is time to spare and shrinks when frames come late.
  // If the smallest size is still too much, it only moves while the page is scrolled,
  // and if even that is slow, a still picture takes its place. Three frames of a third of a
  // second in a row mean there is no working graphics chip, so then it does so at once.
  function watchSpeed(took) {
    stalled = took > 350 ? stalled + 1 : 0;
    if (stalled >= 3) { useStill(); return; }
    if (took > 45) {
      slowFrames += 1;
      slowTime += took;
      quickTime = 0;
    } else {
      slowFrames = Math.max(0, slowFrames - 1);
      if (!slowFrames) slowTime = 0;
      quickTime = took < 24 ? quickTime + took : 0;
    }
    if (quickTime > 2500 && scale < 1 && !lowered) {
      scale = Math.min(1, scale * 1.25);
      quickTime = 0;
      resize();
    } else if (slowFrames >= 6) {
      if (scale > LOWEST) {
        scale = Math.max(LOWEST, scale * Math.min(0.85, Math.max(0.55, Math.sqrt(30 * slowFrames / slowTime))));
        lowered = true;
        resize();
      } else if (!calm) calm = true;
      else useStill();
      slowFrames = 0;
      slowTime = 0;
    }
  }

  function draw(now) {
    const target = position();
    const follow = reduced.matches ? 1 : 1 - Math.exp(-Math.min(60, now - lastDraw) / 90);
    shown = shown === null ? target : shown + (target - shown) * follow;
    if (Math.abs(target - shown) < 0.0006) shown = target;
    lean.x += (lean.toX - lean.x) * follow * 0.6;
    lean.y += (lean.toY - lean.y) * follow * 0.6;
    const view = viewAt(shown);
    updateText(view, target);
    if (!renderer) return;
    const still = reduced.matches;
    const seconds = still ? 4 : (now - started) / 1000;
    const camera = still ? { ...STOPS[2], hours: view.hours } : view;
    const aspect = canvas.width / canvas.height;
    renderer.draw({
      sun: EletScene.sunDirection(lalibelaDayStart() + view.hours * HOUR_MS),
      clock: seconds,
      walk: 0.35 - seconds * 0.014,
      green,
      tilt: camera.tilt + lean.y * 0.07,
      yaw: camera.yaw + lean.x * 0.12 + (still ? 0 : Math.sin(seconds / 9) * 0.014),
      dist: camera.dist,
      half: stacked.matches ? Math.max(camera.half, (camera.half * 0.7) / aspect) : camera.half,
      target: [0, 0, camera.z],
      shift: stacked.matches ? [0, 0.4] : [0.36, 0],
    });
  }

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) { lastFrame = 0; return; }
    const moving = shown !== null && shown !== position();
    if (dirty || moving || now - lastDraw >= 31) {
      if (renderer && lastFrame && now - started > 1500) watchSpeed(now - lastFrame);
      draw(now);
      lastDraw = now;
      dirty = false;
    }
    lastFrame = now;
    if (moving || (renderer && !calm && !reduced.matches)) raf = requestAnimationFrame(frame);
    else lastFrame = 0;
  }
  function request() {
    dirty = true;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  async function light() {
    let made = null;
    try { made = await EletScene.create(canvas); } catch (error) { console.warn(error); }
    renderer = made;
    section.classList.toggle("no-gl", !made);
    if (!made) return;
    // Basic phones start with fewer pixels. watchSpeed then finds the right size for each.
    scale = (navigator.deviceMemory ?? 8) <= 4 ? 0.7 : 1;
    resize();
    draw(performance.now());
    page.classList.add("is-lit");
    request();
  }
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    renderer = null;
    page.classList.remove("is-lit");
  });
  canvas.addEventListener("webglcontextrestored", light);

  measure();
  updateText(viewAt(position()), position());
  addEventListener("scroll", request, { passive: true });
  const settle = () => { measure(); resize(); request(); };
  if ("ResizeObserver" in window) new ResizeObserver(settle).observe(section);
  addEventListener("resize", settle);
  document.fonts?.ready.then(settle);
  document.addEventListener("visibilitychange", request);
  reduced.addEventListener?.("change", request);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    addEventListener("pointermove", (event) => {
      lean.toX = event.clientX / innerWidth - 0.5;
      lean.toY = event.clientY / innerHeight - 0.5;
    }, { passive: true });
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) request();
      else hud.classList.remove("is-on");
    }).observe(section);
  }
  setInterval(() => { showNextHour(); request(); }, 30000);
  requestAnimationFrame(() => setTimeout(light, 0));

  return { relabel() { active = -1; shownClock = ""; measure(); request(); } };
}

/* ------------------------------------------------------------------ header */
function startHeader() {
  const bar = $(".header-bar");
  const sections = [[$("#day"), "#prayer"], [$("#app"), "#app"], [$("#year"), "#year"]];
  const prayer = $("#prayer");
  function update() {
    const dark = sections[0][0].getBoundingClientRect().bottom > bar.offsetHeight * 0.6;
    if (dark !== bar.classList.contains("on-dark") || !update.ran) {
      bar.classList.toggle("on-dark", dark);
      paintBrowserBar();
      update.ran = true;
    }
    const middle = innerHeight / 2;
    const current = sections.find(([element, hash]) => {
      const box = element.getBoundingClientRect();
      const top = hash === "#prayer" ? prayer.getBoundingClientRect().top : box.top;
      return top < middle && box.bottom > middle;
    });
    $$(".nav a").forEach((link) => {
      if (current && link.hash === current[1]) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}

startYear();
startScreens();
startBell();
startHeader();
applyLanguage();
day = startDay();
void loadRelease();
