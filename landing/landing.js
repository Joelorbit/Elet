"use strict";

const translations = {
  skip: "ወደ ዋናው ይዘት ይሂዱ",
  navPrayer: "የጸሎት ሰዓታት",
  navFeatures: "መተግበሪያው",
  barDownload: "አውርድ",
  themeLight: "ወደ ብርሃን ገጽታ ቀይር",
  heroButton: "ለአንድሮይድ አውርድ",
  quickCalendar: "የባሕረ ሐሳብ ቀን መቁጠሪያ",
  featuresTitle: "የቤተ ክርስቲያን ሕይወት በየዕለቱ።",
  featuresIntro: "የዕለቱን መታሰቢያ ይመልከቱ። ለጸሎት፣ ለንባብና ለማሰላሰል ጊዜ ይስጡ።",
  calendarAlt: "የዕለት የኢትዮጵያ ቀን መቁጠሪያ",
  f2Title: "የቤተ ክርስቲያን ቀን መቁጠሪያ",
  f2Body: "የዕለቱን ቅዱስ፣ ታቦትና ጾም ያግኙ። በባሕረ ሐሳብ የሚሰሉትን ተንቀሳቃሽ በዓላትና አጽዋማት ይከታተሉ።",
  findTensae: "የትንሣኤን ቀን ያግኙ",
  practiceAlt: "የዕለት ጸሎትና ንባብ ገጽ",
  scriptureTitle: "ጸሎትና ቅዱሳት መጻሕፍት",
  scriptureBody: "ከ81ዱ ቅዱሳት መጻሕፍት ያንብቡ፣ የንባብ ዕቅድ ይከተሉ፣ የጸለዩባቸውንም ቀናት ይመዝግቡ። ሁሉም ያለ ኢንተርኔት ይሠራሉ።",
  notesAlt: "የዕለት የግል ማስታወሻ",
  f4Title: "የግል ማስታወሻ",
  f4Body: "ማስታወሻዎና የንስሐ ዝግጅትዎ በስልክዎ ላይ ብቻ ይቀመጣሉ። በጣት አሻራ፣ በፊት ወይም በፒን ይቆልፉ።",
  hasabTitle: "ትንሣኤ መቼ ነው?",
  hasabIntro: "ዕለት የሚጠቀምባቸውን የትንሣኤ ቀናት ከ2018 እስከ 2041 ዓ.ም. ይፈልጉ።",
  ethiopianYear: "የኢትዮጵያ ዓመት",
  dlTitle: "ዕለትን ይጫኑ",
  step1: "የAPK ፋይሉን በአንድሮይድ ስልክዎ ያውርዱ።",
  step2: "የAPK ፋይሉን ይክፈቱ። አንድሮይድ ሲጠይቅ አሳሹ መተግበሪያ እንዲጭን ይፍቀዱ።",
  step3: "ዕለትን ከፍተው ደወልና ማሳወቂያን ይፍቀዱ።",
  qrCaption: "ለማውረድ ይቃኙ",
  smallerBuilds: "ለተወሰኑ ስልኮች ያነሱ የAPK ፋይሎች",
  footFree: "ዕለት ነጻና ክፍት ምንጭ ነው።",
  footReleases: "ሁሉም ስሪቶች",
  heroTitle: "ሰዓታቱን ጠብቁ።",
  heroLead: "ለኢትዮጵያ ኦርቶዶክስ ጸሎት ነጻና ያለ ኢንተርኔት የሚሠራ ጓደኛ፤ ሰባቱ የጸሎት ሰዓታት፣ የባሕረ ሐሳብ ቀን መቁጠሪያ፣ ጾምና ቅዱሳት መጻሕፍት።",
  explore: "ቀኑን ይጓዙ",
  place: "ቤተ ጊዮርጊስ፣ ላሊበላ",
  railLabel: "ሰባቱ ሰዓታት",
  psalm: "ስለ ጽድቅህ ፍርድ በቀን ሰባት ጊዜ አመሰገንሁህ።",
  psalmRef: "መዝሙረ ዳዊት 118፥164",
  dayIntro: "በቤተ ጊዮርጊስ አንድ ቀንን ከነግህ እስከ መንፈቀ ሌሊት ይጓዙ። ፀሐይ በላሊበላ ሰማይ እንደምትጓዝ በቤተ ክርስቲያኑ ላይ ትጓዛለች።",
  h1Name: "የጠዋት ጸሎት፣ የመጀመሪያው ሰዓት",
  h1Body: "ለአዲሱ ቀን ብርሃን ምስጋና፤ የጌታችንን ትንሣኤ በማሰብ።",
  h2Name: "ሦስተኛው ሰዓት",
  h2Body: "በዚህ ሰዓት ጌታ በጲላጦስ ፊት ቆመ፤ መንፈስ ቅዱስም በሐዋርያት ላይ ወረደ።",
  h3Name: "ስድስተኛው ሰዓት፣ ቀትር",
  h3Body: "ጌታ የተሰቀለበትና ጨለማ ምድርን የሸፈነበት ሰዓት።",
  h4Name: "ዘጠነኛው ሰዓት",
  h4Body: "ጌታ በመስቀል ላይ ነፍሱን የሰጠበት ሰዓት።",
  h5Name: "የሠርክ ጸሎት፣ አሥራ አንደኛው ሰዓት",
  h5Body: "ሥጋው ከመስቀል የወረደበት ሰዓት።",
  h6Name: "ከመኝታ በፊት",
  h6Body: "ከመኝታ በፊት ቤተ ክርስቲያን የጌታን መቀበር ታስባለች።",
  h7Name: "እኩለ ሌሊት",
  h7Body: "የእኩለ ሌሊት ትጋት፤ ሙሽራውን በንቃት መጠበቅ።",
  closeTitle: "ዕለት ሰዓታቱን ከእርስዎ ጋር ይጠብቃል።",
  closeBody: "የሚጠብቋቸውን ሰዓታት ይምረጡ። ስልኩ ቢቆለፍም መተግበሪያው ቢዘጋም ዕለት በእያንዳንዱ ሰዓት ይደውላል።",
};

const HOURS = [
  { h: 7,  num: "፩", am: "ነግህ",        en: "Morning prayer",     t: "07:00" },
  { h: 9,  num: "፪", am: "ሠለስት",       en: "Third hour",          t: "09:00" },
  { h: 12, num: "፫", am: "ቀትር",        en: "Sixth hour",          t: "12:00" },
  { h: 15, num: "፬", am: "ተስዓቱ ሰዓት",   en: "Ninth hour",          t: "15:00" },
  { h: 17, num: "፭", am: "ሠርክ",        en: "Evening prayer",     t: "17:00" },
  { h: 21, num: "፮", am: "ንዋም",        en: "Compline",            t: "21:00" },
  { h: 24, num: "፯", am: "መንፈቀ ሌሊት",   en: "Midnight",            t: "00:00" },
];

// Tensae (Ethiopian Easter) for 2018–2041 E.C., generated from the app's
// Bahire Hasab engine (YEBEALAT_MAWECHA_2018_2041). [E.C. year, Gregorian date]
const TENSAE = [
  [2018,"2026-04-12"],[2019,"2027-05-02"],[2020,"2028-04-16"],[2021,"2029-04-08"],
  [2022,"2030-04-28"],[2023,"2031-04-13"],[2024,"2032-05-02"],[2025,"2033-04-24"],
  [2026,"2034-04-09"],[2027,"2035-04-29"],[2028,"2036-04-20"],[2029,"2037-04-05"],
  [2030,"2038-04-25"],[2031,"2039-04-17"],[2032,"2040-05-06"],[2033,"2041-04-21"],
  [2034,"2042-04-13"],[2035,"2043-05-03"],[2036,"2044-04-24"],[2037,"2045-04-09"],
  [2038,"2046-04-29"],[2039,"2047-04-21"],[2040,"2048-04-05"],[2041,"2049-04-25"],
];

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const localizedText = document.querySelectorAll("[data-i18n]");
const localizedAlt = document.querySelectorAll("[data-i18n-alt]");
const english = new Map([...localizedText].map((element) => [element, element.textContent]));
const englishAlt = new Map([...localizedAlt].map((element) => [element, element.alt]));
const languageButton = document.querySelector("#lang-toggle");
const themeButton = document.querySelector("#theme-toggle");
const yearSelect = document.querySelector("#hasab-year");
const easterDates = new Map(TENSAE);
let language = navigator.language.startsWith("am") ? "am" : "en";
try {
  const saved = localStorage.getItem("elet-lang");
  if (saved === "en" || saved === "am") language = saved;
} catch {
  // The page still works when the browser disables local storage.
}
const savedTheme = (() => {
  try { return localStorage.getItem("elet-theme"); } catch { return null; }
})();
let theme = savedTheme === "dark" || savedTheme === "light"
  ? savedTheme
  : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

function applyTheme() {
  const dark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute("aria-label", dark
    ? (language === "am" ? translations.themeLight : "Use light theme")
    : (language === "am" ? "ወደ ጥቁር ገጽታ ቀይር" : "Use dark theme"));
  themeButton.title = themeButton.getAttribute("aria-label");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#211d1a" : "#f6f1e8";
}

themeButton.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("elet-theme", theme); } catch {}
  applyTheme();
});

let release = null;

function updateTensae() {
  const date = new Date(`${easterDates.get(Number(yearSelect.value))}T12:00:00Z`);
  const format = new Intl.DateTimeFormat(language === "am" ? "am-ET" : "en-GB", {
    calendar: "gregory", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
  document.querySelector("#tensae-date").textContent = format.format(date);
}

function renderRelease() {
  const fallback = language === "am" ? "ነጻ · ክፍት ምንጭ · ያለ መለያ" : "Free · Open source · No account";
  const details = release
    ? [release.version, `${release.megabytes} MB`, language === "am" ? "ነጻና ክፍት ምንጭ" : "Free and open source"].join(" · ")
    : fallback;
  document.querySelectorAll("[data-release-meta]").forEach((element) => { element.textContent = details; });
}

const today = new Date().toISOString().slice(0, 10);
const [nextYear] = TENSAE.find(([, date]) => date >= today) ?? TENSAE.at(-1);
for (const [year] of TENSAE) yearSelect.add(new Option(year, year, false, year === nextYear));
yearSelect.addEventListener("change", updateTensae);
document.querySelector("#hasab-date").hidden = false;
languageButton.hidden = false;
languageButton.addEventListener("click", () => {
  language = language === "am" ? "en" : "am";
  try { localStorage.setItem("elet-lang", language); } catch {}
  applyLanguage();
});
async function loadRelease() {
  try {
    const response = await fetch("https://api.github.com/repos/Joelorbit/Elet/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return;
    const data = await response.json();
    const asset = data.assets?.find(({ name }) => name === "Elet-Release.apk");
    if (!asset || !data.tag_name) return;
    const url = new URL(asset.browser_download_url);
    if (url.origin !== "https://github.com" || !url.pathname.startsWith("/Joelorbit/Elet/releases/download/")) return;
    document.querySelectorAll("[data-apk]").forEach((element) => { element.href = url.href; });
    release = { version: data.tag_name, megabytes: Math.round(asset.size / 1048576) };
    renderRelease();
  } catch {
    // The stable latest-release URL works independently of the GitHub API.
  }
}
void loadRelease();


function applyLanguage() {
  const amharic = language === "am";
  document.documentElement.lang = language;
  document.title = amharic ? "ዕለት | የኢትዮጵያ ኦርቶዶክስ ጓደኛ" : "Elet ዕለት | An Ethiopian Orthodox companion";
  localizedText.forEach((element) => {
    element.textContent = amharic ? translations[element.dataset.i18n] : english.get(element);
  });
  localizedAlt.forEach((element) => {
    element.alt = amharic ? translations[element.dataset.i18nAlt] : englishAlt.get(element);
  });
  document.querySelectorAll("[data-i18n-label]").forEach((element) => {
    if (!element.dataset.enLabel) element.dataset.enLabel = element.getAttribute("aria-label");
    element.setAttribute("aria-label", amharic ? translations[element.dataset.i18nLabel] : element.dataset.enLabel);
  });
  document.querySelectorAll(".day-rail a").forEach((link, index) => {
    const hour = HOURS[index];
    link.setAttribute("aria-label", `${amharic ? hour.am : hour.en}, ${hour.t}`);
  });
  languageButton.textContent = amharic ? "English" : "አማርኛ";
  languageButton.lang = amharic ? "en" : "am";
  document.querySelector(".nav").setAttribute("aria-label", amharic ? "ዋና ማውጫ" : "Main navigation");
  applyTheme();
  updateTensae();
  renderRelease();
  renderNext();
  renderLive();
}


function watchSize(element, resize) {
  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(element);
  } else {
    window.addEventListener("resize", resize);
  }
}

// The next prayer hour where the visitor is, with the milliseconds until it begins.
function nextPrayer(now = new Date()) {
  const minutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  for (const hour of HOURS) {
    if (hour.h * 60 > minutes) return { hour, ms: (hour.h * 60 - minutes) * 60000 };
  }
  return { hour: HOURS[0], ms: (24 * 60 - minutes + HOURS[0].h * 60) * 60000 };
}

function formatWait(ms) {
  const total = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (language === "am") return h ? `በ${h} ሰዓት ${m} ደቂቃ` : `በ${m} ደቂቃ`;
  return h ? `in ${h} h ${String(m).padStart(2, "0")} min` : `in ${m} min`;
}

function renderNext() {
  const { hour, ms } = nextPrayer();
  const target = document.querySelector("#hero-next");
  if (!target) return;
  target.textContent = language === "am"
    ? `ባሉበት ቀጣዩ ጸሎት፦ ${hour.am} · ${hour.t} · ${formatWait(ms)}`
    : `Next hour where you are: ${hour.am}, ${hour.t}, ${formatWait(ms)}`;
}

/* ------------------------------------------------------------------ */
/* A day at Bete Giyorgis                                              */
/* ------------------------------------------------------------------ */

const LALIBELA = { lat: 12.0317, lon: 39.0473, utcOffset: 3 };
const HOUR_MS = 3600000;

function lalibelaDayStart(now = Date.now()) {
  const offset = LALIBELA.utcOffset * HOUR_MS;
  return Math.floor((now + offset) / 86400000) * 86400000 - offset;
}
const lalibelaHoursNow = () => (Date.now() - lalibelaDayStart()) / HOUR_MS;

function clockText(hours) {
  const total = Math.round((((hours % 24) + 24) % 24) * 60) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function renderLive() {
  const target = document.querySelector("#day-live");
  if (!target) return;
  const time = clockText(lalibelaHoursNow());
  target.textContent = language === "am"
    ? `አሁን ላሊበላ ባለው ብርሃን የበራ፤ በላሊበላ ሰዓት ${time}።`
    : `Lit as Lalibela is lit right now, at ${time} local time.`;
}

// Direction to the sun over Lalibela (x east, y north, z up) at a UTC time in ms.
function sunDirection(ms) {
  const rad = Math.PI / 180;
  const d = ms / 86400000 - 10957.5;
  const g = (357.529 + 0.98560028 * d) * rad;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = 18.697374558 + 24.06570982441908 * d;
  const ha = (gmst * 15 + LALIBELA.lon) * rad - ra;
  const lat = LALIBELA.lat * rad;
  const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(ha));
  return [Math.cos(alt) * Math.sin(az), Math.cos(alt) * Math.cos(az), Math.sin(alt)];
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix3 = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const scale3 = (a, k) => a.map((value) => value * k);
const normalize3 = (a) => scale3(a, 1 / Math.hypot(...a));
const MOON = normalize3([-0.35, 0.3, 0.88]);

function lightFor(sun) {
  const e = sun[2];
  const up = smooth(-0.03, 0.09, e);
  const high = smooth(0.05, 0.6, e);
  const twilight = smooth(-0.22, 0.0, e) * (1 - smooth(0.04, 0.32, e));
  const useSun = e > -0.03;
  const keyDir = useSun ? sun : MOON;
  const keyCol = useSun
    ? scale3(mix3([1.0, 0.4, 0.14], [1.0, 0.88, 0.72], high), (3.1 - 0.6 * high) * up)
    : scale3([0.36, 0.46, 0.78], 0.75 * smooth(-0.03, -0.16, e));
  let skyTop = mix3([0.03, 0.045, 0.11], [0.33, 0.41, 0.56], smooth(-0.06, 0.3, e));
  skyTop = mix3(skyTop, [0.46, 0.27, 0.3], twilight * 0.7);
  const skyLow = mix3([0.012, 0.012, 0.025], [0.3, 0.19, 0.12], up);
  const morning = sun[0] > 0 ? 1 : 0.2;
  return {
    keyDir,
    keyCol,
    skyTop,
    skyLow,
    mistCol: mix3([0.05, 0.06, 0.11], [0.34, 0.22, 0.17], up),
    mist: 0.6 * smooth(-0.14, 0.0, e) * (1 - smooth(0.08, 0.3, e)) * morning,
    night: smooth(0.07, -0.1, e),
  };
}

const VERTEX = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uClock;
uniform vec3 uKeyDir;
uniform vec3 uKeyCol;
uniform vec3 uSkyTop;
uniform vec3 uSkyLow;
uniform vec3 uMistCol;
uniform float uNight;
uniform float uMist;
uniform float uTilt;
uniform float uYaw;
uniform float uZoom;
uniform vec2 uOffset;
uniform vec2 uPilgrims[16];
uniform vec3 uTrees[18];

const float FLOOR = -1.0;
const float TOP = 0.42;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}
float sdBox(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdCross(vec2 p, float l, float w) { return min(sdBox(p, vec2(l, w)), sdBox(p, vec2(w, l))); }
float pitSD(vec2 p) { return sdBox(p, vec2(1.32)) - 0.08; }
float trenchSD(vec2 p) { return sdBox(p - vec2(-2.1, 0.35), vec2(0.74, 0.12)); }

// Height of the rock: ground at 0, the courtyard floor at -1, and the church,
// a cross cut down into the rock, with its roof level with the ground.
float H(vec2 p) {
  float h = 0.0;
  float pit = pitSD(p);
  if (pit < 0.0) {
    h = FLOOR;
  } else if (trenchSD(p) < 0.0) {
    h = mix(FLOOR, -0.16, clamp((-p.x - 1.38) / 1.46, 0.0, 1.0));
  }
  if (sdCross(p, 1.0, 0.34) < 0.0) {
    h = 0.0;
    if (sdCross(p, 0.88, 0.25) < 0.0) h = 0.02;
    if (sdCross(p, 0.74, 0.16) < 0.0) h = 0.036;
    if (sdCross(p, 0.58, 0.075) < 0.0) h = 0.05;
    return h;
  }
  float r = length(p);
  if (pit < 0.0 && abs(r - 1.19) < 0.08) {
    for (int i = 0; i < 16; i++) {
      vec2 q = p - uPilgrims[i];
      float d2 = dot(q, q);
      if (d2 < 0.0006) h = max(h, FLOOR + 0.03 + 0.06 * sqrt(1.0 - d2 / 0.0006));
    }
  } else if (r > 1.95 && h > -0.01) {
    for (int i = 0; i < 18; i++) {
      vec2 q = p - uTrees[i].xy;
      float d2 = dot(q, q);
      float r2 = uTrees[i].z * uTrees[i].z;
      if (d2 < r2) h = max(h, uTrees[i].z * 1.5 * sqrt(1.0 - d2 / r2));
    }
  }
  return h;
}

float shadow(vec3 ro, vec3 rd) {
  float res = 1.0;
  float t = 0.004;
  for (int i = 0; i < 64; i++) {
    vec3 q = ro + rd * t;
    if (q.z > TOP) break;
    float d = q.z - H(q.xy);
    if (d < 0.0) return 0.0;
    res = min(res, 16.0 * d / t);
    t += clamp(d * 0.6, 0.008, 0.04);
  }
  return clamp(res, 0.0, 1.0);
}

void main() {
  vec2 s = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y * 2.0 * uZoom - uOffset;
  vec2 right = vec2(cos(uYaw), sin(uYaw));
  vec2 fwd = vec2(-right.y, right.x);
  vec3 dir = normalize(vec3(fwd * sin(uTilt), -cos(uTilt)));
  vec3 up = vec3(fwd * cos(uTilt), sin(uTilt));
  vec3 O = vec3(0.0, 0.0, -0.45) + vec3(right, 0.0) * s.x + up * s.y - dir * 4.0;
  float tA = (O.z - TOP) / -dir.z;
  float tB = (O.z - FLOOR + 0.01) / -dir.z;
  float dt = (tB - tA) / 84.0;
  float t = tA;
  float tPrev = tA;
  bool hit = false;
  for (int i = 0; i < 86; i++) {
    vec3 q = O + dir * t;
    if (q.z < H(q.xy)) { hit = true; break; }
    tPrev = t;
    t += dt;
  }
  if (hit) {
    float a = tPrev; float b = t;
    for (int k = 0; k < 7; k++) {
      float m = 0.5 * (a + b);
      vec3 q = O + dir * m;
      if (q.z < H(q.xy)) b = m; else a = m;
    }
    t = b;
  } else {
    t = (O.z - FLOOR) / -dir.z;
  }
  vec3 P = O + dir * t;

  vec2 e = vec2(0.0025, 0.0);
  float hx = H(P.xy + e.xy) - H(P.xy - e.xy);
  float hy = H(P.xy + e.yx) - H(P.xy - e.yx);
  vec3 n = normalize(vec3(-hx, -hy, 2.0 * e.x));

  float hHere = H(P.xy);
  bool onTop = abs(P.z - hHere) < 0.012;
  float c = sdCross(P.xy, 1.0, 0.34);
  float pit = pitSD(P.xy);
  bool carved = pit < 0.0 || trenchSD(P.xy) < 0.0;
  bool ring = pit < 0.0 && abs(length(P.xy) - 1.19) < 0.1;
  float rough = fbm(P.xy * 7.0);

  // 0 ground, 1 courtyard floor, 2 courtyard wall, 3 roof, 4 church wall, 5 tree, 6 pilgrim
  float m = 0.0;
  if (onTop) {
    if (c < 0.0) m = 3.0;
    else if (carved && P.z < -0.12) m = (ring && P.z > FLOOR + 0.02) ? 6.0 : 1.0;
    else if (P.z > 0.015) m = 5.0;
  } else {
    if (P.z > 0.0) m = 5.0;
    else if (ring && P.z < FLOOR + 0.1) m = 6.0;
    else m = abs(c) < 0.04 ? 4.0 : 2.0;
  }

  vec3 alb;
  float win = 0.0;
  if (m == 0.0) {
    alb = mix(vec3(0.55, 0.36, 0.24), vec3(0.64, 0.53, 0.33), fbm(P.xy * 1.6 + 4.0));
    alb = mix(alb, vec3(0.33, 0.38, 0.19), smoothstep(0.55, 0.74, fbm(P.xy * 0.9 + 11.0)) * 0.8);
    alb *= 0.8 + 0.32 * rough;
  } else if (m == 1.0) {
    alb = vec3(0.47, 0.3, 0.22) * (0.78 + 0.36 * rough);
  } else if (m == 2.0) {
    alb = vec3(0.64, 0.39, 0.29) * (0.86 + 0.14 * sin(P.z * 48.0 + rough * 7.0)) * (0.85 + 0.25 * rough);
  } else if (m == 3.0) {
    alb = mix(vec3(0.74, 0.5, 0.38), vec3(0.6, 0.58, 0.48), smoothstep(0.5, 0.78, fbm(P.xy * 4.5)) * 0.5);
    alb *= 0.88 + 0.22 * rough;
  } else if (m == 4.0) {
    alb = vec3(0.7, 0.45, 0.33) * (0.9 + 0.16 * rough);
    float along = abs(n.x) > abs(n.y) ? P.y : P.x;
    float f = fract(along * 3.0 + 0.5);
    float rows = max(step(-0.64, P.z) * step(P.z, -0.48), step(-0.34, P.z) * step(P.z, -0.2));
    win = rows * step(0.4, f) * step(f, 0.6);
    alb = mix(alb, vec3(0.12, 0.06, 0.04), win);
  } else if (m == 5.0) {
    alb = vec3(0.17, 0.25, 0.11) * (0.5 + 0.9 * noise(P.xy * 70.0));
  } else {
    alb = vec3(0.95, 0.93, 0.88);
  }
  alb = pow(alb, vec3(2.2));

  if (m < 4.0 && onTop) {
    n = normalize(n + vec3(noise(P.xy * 38.0) - 0.5, noise(P.yx * 38.0 + 3.0) - 0.5, 0.0) * 0.16);
  }

  float ndl = max(dot(n, uKeyDir), 0.0);
  float sh = ndl > 0.0 ? shadow(P + n * 0.004 + vec3(0.0, 0.0, 0.002), uKeyDir) : 0.0;
  float ao = mix(0.3, 1.0, smoothstep(FLOOR, 0.0, P.z));
  if (onTop && (m == 1.0 || m == 6.0)) ao *= mix(0.5, 1.0, smoothstep(0.0, 0.3, min(-pit, c)));
  vec3 amb = mix(uSkyLow, uSkyTop, clamp(n.z * 0.5 + 0.5, 0.0, 1.0)) * ao;
  vec3 col = alb * (amb + uKeyCol * ndl * sh);

  // Candlelight: each pilgrim carries a taper around the church after dark.
  if (uNight > 0.01) {
    vec3 candle = vec3(0.0);
    vec3 glow = vec3(0.0);
    for (int i = 0; i < 16; i++) {
      float fi = float(i);
      float flicker = 0.82 + 0.18 * sin(uClock * 11.0 + fi * 2.7) * sin(uClock * 7.3 + fi);
      vec3 fp = vec3(uPilgrims[i] + vec2(0.012, 0.0), FLOOR + 0.115);
      vec3 dv = fp - P;
      float d2 = dot(dv, dv);
      candle += flicker * max(dot(n, normalize(dv)), 0.0) / (1.0 + d2 * 110.0);
      vec3 w = fp - O;
      float tf = dot(w, dir);
      if (tf < t + 0.03) {
        vec3 off = w - dir * tf;
        float d = dot(off, off);
        glow += flicker * (exp(-d * 60000.0) * 3.0 + exp(-d * 900.0) * 0.22);
      }
    }
    float below = smoothstep(-0.05, -0.45, P.z);
    col += alb * vec3(1.0, 0.6, 0.26) * candle * 0.6 * uNight * below;
    col += vec3(1.0, 0.68, 0.32) * glow * uNight;
    col += win * vec3(1.0, 0.55, 0.2) * 0.8 * uNight * (0.85 + 0.15 * sin(uClock * 3.0 + P.x * 9.0));
  }

  // Morning mist settles in the courtyard and drifts.
  float drift = fbm(P.xy * 1.4 + vec2(uClock * 0.02, uClock * 0.013));
  col = mix(col, uMistCol, uMist * (smoothstep(-0.1, FLOOR, P.z) * (0.12 + 0.3 * drift) + 0.03));

  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  vec2 uv = gl_FragCoord.xy / uRes;
  col *= 0.72 + 0.28 * pow(16.0 * uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y), 0.22);
  col += (hash(gl_FragCoord.xy + fract(uClock) * 61.0) - 0.5) * 0.022;
  gl_FragColor = vec4(col, 1.0);
}`;

function createRenderer(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const names = ["uRes", "uClock", "uKeyDir", "uKeyCol", "uSkyTop", "uSkyLow", "uMistCol", "uNight", "uMist", "uTilt", "uYaw", "uZoom", "uOffset", "uPilgrims", "uTrees"];
  const u = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));

  // Juniper and olive trees on the rim, placed once with a fixed seed.
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trees = [];
  while (trees.length < 18 * 3) {
    const angle = random() * Math.PI * 2;
    const radius = 2.15 + random() * 2.7;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    const size = 0.1 + random() * 0.15;
    if (x < -1.0 && Math.abs(y - 0.35) < 0.45 + size) continue;
    trees.push(x, y, size);
  }
  gl.uniform3fv(u.uTrees, new Float32Array(trees));
  const pilgrimJitter = Array.from({ length: 16 }, () => [(random() - 0.5) * 0.24, (random() - 0.5) * 0.08]);
  const pilgrims = new Float32Array(32);

  return {
    canvas,
    draw(state) {
      const { width, height } = canvas;
      gl.viewport(0, 0, width, height);
      const light = lightFor(state.sun);
      pilgrimJitter.forEach(([angle, radius], i) => {
        const a = state.walk + (i / 16) * Math.PI * 2 + angle;
        pilgrims[i * 2] = Math.cos(a) * (1.19 + radius);
        pilgrims[i * 2 + 1] = Math.sin(a) * (1.19 + radius);
      });
      gl.uniform2f(u.uRes, width, height);
      gl.uniform1f(u.uClock, state.clock);
      gl.uniform3fv(u.uKeyDir, light.keyDir);
      gl.uniform3fv(u.uKeyCol, light.keyCol);
      gl.uniform3fv(u.uSkyTop, light.skyTop);
      gl.uniform3fv(u.uSkyLow, light.skyLow);
      gl.uniform3fv(u.uMistCol, light.mistCol);
      gl.uniform1f(u.uNight, light.night);
      gl.uniform1f(u.uMist, light.mist);
      gl.uniform1f(u.uTilt, state.tilt);
      gl.uniform1f(u.uYaw, state.yaw);
      gl.uniform1f(u.uZoom, state.zoom);
      gl.uniform2f(u.uOffset, state.offset[0], state.offset[1]);
      gl.uniform2fv(u.uPilgrims, pilgrims);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

function startDay() {
  const section = document.querySelector("#day");
  const canvas = document.querySelector("#day-canvas");
  const clock = document.querySelector("#day-clock");
  const rail = [...document.querySelectorAll(".day-rail a")];
  const blocks = [...section.querySelectorAll(".day-block")];
  const hourBlocks = [...section.querySelectorAll(".hour")];
  document.documentElement.classList.add("day-js");

  // Anchors pair a block with an hour of the day in Lalibela. Between two
  // anchors time runs forward, and it rests on each hour while its text is read.
  let anchors = [];
  function measure() {
    anchors = blocks.map((block) => {
      const box = block.getBoundingClientRect();
      return { block, y: box.top + scrollY + box.height / 2 };
    });
  }
  function hoursForBlock(index, live) {
    const block = blocks[index];
    if (block.classList.contains("day-hero")) return live;
    if (block.classList.contains("day-psalm")) return 6.1;
    if (block.classList.contains("day-close")) return 24.7;
    return HOURS[hourBlocks.indexOf(block)].h;
  }
  function timeline() {
    const center = scrollY + innerHeight / 2;
    // The live hour is unwrapped so the first scroll takes the shorter way to dawn.
    const now = lalibelaHoursNow();
    const ahead = (((6.1 - now) % 24) + 24) % 24;
    const live = ahead <= 12 ? 6.1 - ahead : 6.1 + (24 - ahead);
    let hours = hoursForBlock(0, live);
    let active = 0;
    for (let i = 0; i < anchors.length - 1; i += 1) {
      const a = anchors[i];
      const b = anchors[i + 1];
      if (center < a.y) break;
      const f = Math.min(1, (center - a.y) / (b.y - a.y));
      const eased = smooth(0.18, 0.82, f);
      hours = hoursForBlock(i, live) + (hoursForBlock(i + 1, live) - hoursForBlock(i, live)) * eased;
      active = f > 0.5 ? i + 1 : i;
    }
    const box = section.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
    return { hours, active, progress };
  }

  let lastActive = -1;
  let lastClock = "";
  function updateText(view) {
    if (view.active !== lastActive) {
      lastActive = view.active;
      blocks.forEach((block, index) => block.classList.toggle("is-active", index === view.active));
      const hourIndex = hourBlocks.indexOf(blocks[view.active]);
      rail.forEach((link, index) => {
        if (index === hourIndex) link.setAttribute("aria-current", "step");
        else link.removeAttribute("aria-current");
      });
    }
    const text = clockText(view.hours);
    if (text !== lastClock) {
      lastClock = text;
      clock.textContent = text;
    }
  }

  let renderer = null;
  try { renderer = createRenderer(canvas); } catch { renderer = null; }
  if (!renderer) section.classList.add("no-gl");
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    renderer = null;
    section.classList.add("no-gl");
  });

  let quality = innerWidth < 700 ? 0.62 : 0.85;
  function resize() {
    if (!renderer) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.5) * quality;
    let width = Math.round(canvas.clientWidth * ratio);
    let height = Math.round(canvas.clientHeight * ratio);
    const budget = 1.25e6;
    if (width * height > budget) {
      const k = Math.sqrt(budget / (width * height));
      width = Math.round(width * k);
      height = Math.round(height * k);
    }
    canvas.width = Math.max(2, width);
    canvas.height = Math.max(2, height);
  }

  let raf = 0;
  let dirty = true;
  let visible = true;
  let lastDraw = 0;
  let slowFrames = 0;
  let fastFrames = 0;
  const startTime = performance.now();

  function draw(now) {
    const view = timeline();
    updateText(view);
    if (!renderer) return;
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    const portrait = aspect < 0.9;
    const reveal = smooth(0.0, 0.2, view.progress);
    const idle = motion.matches ? 0 : Math.sin((now - startTime) / 9000) * 0.035;
    let zoom = portrait ? Math.max(1.75, 1.6 / aspect) : 2.05;
    zoom *= 1 - 0.2 * reveal;
    const offset = portrait ? [0, zoom * 0.42] : [aspect * zoom * 0.4, 0];
    const ms = lalibelaDayStart() + view.hours * HOUR_MS;
    renderer.draw({
      sun: sunDirection(ms),
      clock: (now - startTime) / 1000,
      walk: motion.matches ? 0.4 : (now - startTime) / 1000 * 0.016,
      tilt: 0.5 * reveal,
      yaw: -0.2 + view.progress * 1.05 + idle,
      zoom,
      offset,
    });
  }

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const animate = !motion.matches && renderer;
    if (dirty || (animate && now - lastDraw >= 32)) {
      if (animate && lastDraw) {
        const interval = now - lastDraw;
        if (interval > 52) slowFrames += 1; else slowFrames = Math.max(0, slowFrames - 1);
        if (interval < 36) fastFrames += 1; else fastFrames = 0;
        if (slowFrames > 12 && quality > 0.42) { quality *= 0.85; slowFrames = 0; resize(); }
        if (fastFrames > 90 && quality < 1) { quality = Math.min(1, quality * 1.1); fastFrames = 0; resize(); }
      }
      draw(now);
      lastDraw = now;
      dirty = false;
    }
    if (animate) raf = requestAnimationFrame(frame);
  }
  function request() {
    dirty = true;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  measure();
  resize();
  addEventListener("scroll", request, { passive: true });
  watchSize(section, () => { measure(); resize(); request(); });
  document.fonts?.ready.then(() => { measure(); request(); });
  document.addEventListener("visibilitychange", request);
  motion.addEventListener("change", request);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) request();
    }).observe(section);
  }
  setInterval(() => { renderLive(); renderNext(); request(); }, 30000);
  request();
}

function startHeader() {
  const header = document.querySelector(".header-bar");
  const day = document.querySelector("#day");
  const prayer = document.querySelector("#prayer");
  const features = document.querySelector("#features");
  const links = [...document.querySelectorAll(".nav a")];
  function onScroll() {
    const dayBottom = day.getBoundingClientRect().bottom;
    header.classList.toggle("on-dark", dayBottom > 72);
    header.classList.toggle("is-scrolled", scrollY > 8 && dayBottom <= 72);
    const center = innerHeight / 2;
    const inPrayer = prayer.getBoundingClientRect().top < center && dayBottom > center;
    const featureBox = features.getBoundingClientRect();
    const inFeatures = featureBox.top < center && featureBox.bottom > center;
    links.forEach((link) => {
      const active = (link.hash === "#prayer" && inPrayer) || (link.hash === "#features" && inFeatures);
      if (active) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
}

applyLanguage();
startHeader();
startDay();
