"use strict";

const translations = {
  skip: "ወደ ዋናው ይዘት ይሂዱ",
  navPrayer: "የጸሎት ሰዓታት",
  navFeatures: "መተግበሪያው",
  barDownload: "አውርድ",
  tradition: "የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ",
  heroTitle: "ሰዓታቱን ጠብቁ።",
  heroAccent: "ከጸሎት ጋር ይሁኑ።",
  themeLight: "ወደ ብርሃን ገጽታ ቀይር",
  heroLead: "ለሰባቱ የጸሎት ሰዓታት፣ ለኢትዮጵያ ቀን መቁጠሪያ፣ ለጾምና ለቅዱሳት መጻሕፍት የተዘጋጀ። በአንድሮይድ ላይ በነጻና ያለ ኢንተርኔት ይሠራል።",
  heroButton: "ለአንድሮይድ አውርድ",
  explore: "ሰዓታቱን ይመልከቱ",
  todayLabel: "የዛሬ ገጽ",
  todayAlt: "የዕለት የዛሬ ገጽ ቀኑን፣ ጾሙንና የዕለቱን ቃል ያሳያል",
  quickPrayer: "ሰባቱ የጸሎት ሰዓታት",
  quickCalendar: "የባሕረ ሐሳብ ቀን መቁጠሪያ",
  quickScripture: "ቅዱሳት መጻሕፍት ያለ ኢንተርኔት",
  hoursTitle: "ሰባቱ የጸሎት ሰዓታት",
  hoursIntro: "ከነግህ እስከ እኩለ ሌሊት መጸለይ የሚፈልጉባቸውን ሰዓታት ይምረጡ። ዕለት ይደውላል፣ ጸሎቱንም በተቆለፈው ማያ ላይ ይከፍታል።",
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
};

const HOURS = [
  { h: 7,  num: "፩", am: "ነግህ",        en: "Morning, 1st hour",  t: "07:00" },
  { h: 9,  num: "፪", am: "ሠለስት",       en: "Third hour",          t: "09:00" },
  { h: 12, num: "፫", am: "ቀትር",        en: "Sixth hour",          t: "12:00" },
  { h: 15, num: "፬", am: "ተስዓቱ ሰዓት",   en: "Ninth hour",          t: "15:00" },
  { h: 17, num: "፭", am: "ሠርክ",        en: "Evening, 11th hour",  t: "17:00" },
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
const hourList = document.querySelector("#hour-list");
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
const localHour = new Date().getHours();
let selectedHour = HOURS.findLastIndex((hour) => localHour >= hour.h);
if (selectedHour === -1) selectedHour = HOURS.length - 1;
let drawHour = () => {};
const hourButtons = Array.from(hourList.children, (item, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.append(...item.children);
  item.append(button);
  button.addEventListener("click", () => {
    selectedHour = index;
    updateHour();
  });
  return button;
});

function updateHour() {
  const hour = HOURS[selectedHour];
  document.querySelector("#hour-am").textContent = hour.am;
  document.querySelector("#hour-name").textContent = language === "am"
    ? hour.t
    : `${hour.en} · ${hour.t}`;
  hourButtons.forEach((button, index) => {
    const item = HOURS[index];
    button.setAttribute("aria-pressed", String(index === selectedHour));
    button.setAttribute("aria-label", language === "am" ? `${item.am}, ${item.t}` : `${item.en}, ${item.t}`);
  });
  drawHour();
}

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
  languageButton.textContent = amharic ? "English" : "አማርኛ";
  languageButton.lang = amharic ? "en" : "am";
  document.querySelector("nav").setAttribute("aria-label", amharic ? "ዋና ማውጫ" : "Main navigation");
  applyTheme();
  updateHour();
  updateTensae();
  renderRelease();
  renderNext();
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
applyLanguage();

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

function canvasSurface(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  return () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { ctx, width, height };
  };
}

function watchSize(element, resize) {
  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(element);
  } else {
    window.addEventListener("resize", resize);
  }
}

function hourLabel(hour) {
  return language === "am" ? hour.am : hour.en;
}

// The next prayer hour after `now`, with the milliseconds until it begins.
function nextPrayer(now = new Date()) {
  const minutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  for (const hour of HOURS) {
    const start = (hour.h % 24) * 60;
    const at = hour.h === 24 ? 24 * 60 : start;
    if (at > minutes) return { hour, ms: (at - minutes) * 60000 };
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
  if (target) {
    target.textContent = language === "am"
      ? `ቀጣዩ ጸሎት፦ ${hour.am} · ${hour.t} · ${formatWait(ms)}`
      : `Next: ${hour.am} · ${hour.t} · ${formatWait(ms)}`;
  }
  const countdown = document.querySelector("#hour-countdown");
  if (countdown) {
    const selected = HOURS[selectedHour];
    const now = new Date();
    const at = new Date(now);
    at.setHours(0, 0, 0, 0);
    at.setHours(selected.h);
    if (at <= now) at.setDate(at.getDate() + 1);
    const isNext = selected === hour;
    countdown.textContent = language === "am"
      ? (isNext ? `ቀጣዩ ሰዓት · ${formatWait(at - now)}` : formatWait(at - now))
      : (isNext ? `Next hour, ${formatWait(at - now)}` : `Begins ${formatWait(at - now)}`);
  }
}

function startHero() {
  const frame = document.querySelector("#hero-art");
  const surface = canvasSurface(document.querySelector("#hero-canvas"));
  if (!surface) return;
  const tau = 2 * Math.PI;
  const dust = Array.from({ length: 38 }, (_, index) => ({
    x: ((index * 53 + 11) % 101) / 101,
    y: ((index * 27 + 17) % 103) / 103,
    radius: (index % 3 + 1) * .45,
    phase: index * 1.19,
  }));
  let elapsed = 0;
  let previousTime = null;
  let animation = 0;
  let visible = true;
  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;
  let size = surface();
  // Midnight at the top, noon at the bottom: a 24-hour dial around the phone.
  const angleOf = (hours) => (hours / 24) * tau - Math.PI / 2;

  function paint(time) {
    const { ctx, width, height } = size;
    const unit = Math.min(width, height);
    const cx = width * .5 + x * 14;
    const cy = height * .5 + y * 10;
    const radius = unit * .41;
    const intro = motion.matches ? 1 : Math.min(1, time / 1600);
    const ease = 1 - (1 - intro) ** 3;
    const now = new Date();
    const nowHours = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    ctx.clearRect(0, 0, width, height);

    const halo = ctx.createRadialGradient(cx, cy, unit * .08, cx, cy, unit * .62);
    halo.addColorStop(0, "#ffd5a266");
    halo.addColorStop(.5, "#ffbf8326");
    halo.addColorStop(1, "#ffbf8300");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineCap = "round";

    // Outer ring, drawn in on load.
    ctx.strokeStyle = "#ffe0b670";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + tau * ease);
    ctx.stroke();
    ctx.strokeStyle = "#ffe0b630";
    ctx.beginPath();
    ctx.arc(0, 0, radius * .9, 0, tau);
    ctx.stroke();

    // Hour ticks.
    for (let h = 0; h < 24; h += 1) {
      const a = angleOf(h);
      const long = h % 6 === 0;
      ctx.strokeStyle = long ? "#ffe0b6a0" : "#ffe0b650";
      ctx.lineWidth = long ? 1.3 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * radius * .9, Math.sin(a) * radius * .9);
      ctx.lineTo(Math.cos(a) * radius * (long ? .955 : .935), Math.sin(a) * radius * (long ? .955 : .935));
      ctx.stroke();
    }

    // The part of the day already kept, from morning prayer to now.
    const from = HOURS[0].h;
    const to = nowHours >= from ? nowHours : nowHours + 24;
    ctx.strokeStyle = "#ffd59a";
    ctx.lineWidth = 2;
    ctx.shadowColor = "#ffb86b";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, radius, angleOf(from), angleOf(from + (to - from) * ease));
    ctx.stroke();
    ctx.shadowBlur = 0;

    // The seven hours, numbered in Ge'ez.
    const labelSize = Math.max(12, unit * .036);
    ctx.font = `600 ${labelSize}px "Noto Serif Ethiopic", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    HOURS.forEach((hour, index) => {
      const a = angleOf(hour.h);
      const shown = Math.min(1, Math.max(0, ease * 8 - index));
      const kept = (hour.h >= from ? hour.h : hour.h + 24) <= to;
      ctx.globalAlpha = shown;
      ctx.fillStyle = kept ? "#ffe4bd" : "#3a1c14";
      ctx.strokeStyle = "#ffe0b6b0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * radius, Math.sin(a) * radius, 4, 0, tau);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe6c4";
      ctx.fillText(hour.num, Math.cos(a) * radius * .82, Math.sin(a) * radius * .82);
    });
    ctx.globalAlpha = 1;

    // The present moment: a small sun travelling the dial.
    const a = angleOf(nowHours);
    const sx = Math.cos(a) * radius;
    const sy = Math.sin(a) * radius;
    const pulse = motion.matches ? 1 : .85 + .15 * Math.sin(time * .003);
    const sun = ctx.createRadialGradient(sx, sy, 0, sx, sy, 22 * pulse);
    sun.addColorStop(0, "#fff1d6");
    sun.addColorStop(.25, "#ffd08acc");
    sun.addColorStop(1, "#ffb86b00");
    ctx.globalAlpha = ease;
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(sx, sy, 22 * pulse, 0, tau);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();

    for (const mote of dust) {
      const flicker = .15 + .35 * (.5 + .5 * Math.sin(mote.phase + time * .0017));
      const px = mote.x * width + Math.sin(mote.phase + time * .00055) * 11;
      const py = mote.y * height + Math.cos(mote.phase + time * .00067) * 12 - (time * .004 % height);
      ctx.fillStyle = `rgba(255, 223, 189, ${flicker})`;
      ctx.beginPath();
      ctx.arc(px, ((py % height) + height) % height, mote.radius, 0, tau);
      ctx.fill();
    }
  }

  function canAnimate() {
    return visible && !document.hidden && !motion.matches;
  }

  function tick(timestamp) {
    if (previousTime !== null) elapsed += Math.min(timestamp - previousTime, 34);
    previousTime = timestamp;
    x += (targetX - x) * .055;
    y += (targetY - y) * .055;
    frame.style.setProperty("--tilt-x", `${x * 5}deg`);
    frame.style.setProperty("--tilt-y", `${y * -4}deg`);
    paint(elapsed);
    animation = requestAnimationFrame(tick);
  }

  function sync() {
    if (canAnimate()) {
      if (!animation) animation = requestAnimationFrame(tick);
      return;
    }
    cancelAnimationFrame(animation);
    animation = 0;
    previousTime = null;
    if (motion.matches) {
      x = y = targetX = targetY = 0;
      frame.style.removeProperty("--tilt-x");
      frame.style.removeProperty("--tilt-y");
      paint(0);
    }
  }

  frame.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || motion.matches) return;
    const bounds = frame.getBoundingClientRect();
    targetX = 2 * ((event.clientX - bounds.left) / bounds.width) - 1;
    targetY = 2 * ((event.clientY - bounds.top) / bounds.height) - 1;
  });
  frame.addEventListener("pointerleave", () => { targetX = targetY = 0; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(frame);
  }
  watchSize(frame, () => {
    size = surface();
    paint(motion.matches ? 0 : elapsed);
  });
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  // Fonts change the numeral metrics; repaint once they arrive.
  document.fonts?.ready.then(() => paint(motion.matches ? 0 : elapsed));
  // Without animation the sun still has to move with the clock.
  setInterval(() => { if (!animation) paint(0); }, 60000);
  paint(0);
  sync();
}

function startHours() {
  const canvas = document.querySelector("#hours-canvas");
  const surface = canvasSurface(canvas);
  if (!surface) return;
  let position = selectedHour;
  let animation = 0;
  const detail = document.querySelector(".hour-detail");
  let size = surface();
  const last = HOURS.length - 1;

  // Columns of the hour list below: hour i sits over the centre of cell i.
  // Between two hours, x moves linearly with the clock.
  function indexAt(hours) {
    if (hours <= HOURS[0].h) return 0;
    for (let i = 0; i < last; i += 1) {
      if (hours <= HOURS[i + 1].h) return i + (hours - HOURS[i].h) / (HOURS[i + 1].h - HOURS[i].h);
    }
    return last;
  }
  function hoursAt(index) {
    const i = Math.min(last - 1, Math.floor(index));
    return HOURS[i].h + (HOURS[i + 1].h - HOURS[i].h) * (index - i);
  }

  function paint() {
    const { ctx, width, height } = size;
    // On narrow screens the hour name sits above the path, not over it.
    const top = width < 640 ? (detail?.offsetHeight ?? 0) + 30 : 0;
    const usable = height - top;
    const horizon = top + usable * .62;
    const lift = usable * .44;
    const sink = usable * .26;
    const cell = width / HOURS.length;
    const xAt = (index) => cell * (index + .5);
    // Sun altitude: rises at 06:00, peaks at noon, sets at 18:00.
    const yAt = (hours) => {
      const altitude = Math.sin(Math.PI * (hours - 6) / 12);
      return horizon - altitude * (altitude > 0 ? lift : sink);
    };
    // A Catmull-Rom curve through the seven hours keeps the path smooth even
    // though the gaps between hours differ (two hours, then four, then three).
    const knots = HOURS.map((hour, index) => [xAt(index), yAt(hour.h)]);
    const pointAt = (index) => {
      const i = Math.min(last - 1, Math.max(0, Math.floor(index)));
      const t = Math.min(1, Math.max(0, index - i));
      const p0 = knots[Math.max(0, i - 1)];
      const p1 = knots[i];
      const p2 = knots[i + 1];
      const p3 = knots[Math.min(last, i + 2)];
      const t2 = t * t;
      const t3 = t2 * t;
      return [0, 1].map((k) => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t
        + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2
        + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3));
    };
    const trace = (fromIndex, toIndex) => {
      ctx.beginPath();
      const steps = Math.max(2, Math.round((toIndex - fromIndex) * 40));
      for (let step = 0; step <= steps; step += 1) {
        const [px, py] = pointAt(fromIndex + (toIndex - fromIndex) * step / steps);
        if (step === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
    };
    ctx.clearRect(0, 0, width, height);

    // Horizon.
    ctx.strokeStyle = "#e7b08333";
    ctx.setLineDash([3, 6]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(width, horizon);
    ctx.stroke();
    ctx.setLineDash([]);

    // Daylight under the arc.
    trace(0, last);
    ctx.lineTo(xAt(last), horizon);
    ctx.lineTo(xAt(0), horizon);
    ctx.closePath();
    const fill = ctx.createLinearGradient(0, horizon - lift, 0, horizon);
    fill.addColorStop(0, "#c9784a3d");
    fill.addColorStop(1, "#c9784a00");
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, horizon);
    ctx.clip();
    trace(0, last);
    ctx.lineTo(xAt(last), horizon);
    ctx.lineTo(xAt(0), horizon);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();

    // The whole path, then the part up to the selected hour.
    trace(0, last);
    ctx.strokeStyle = "#b18a6b70";
    ctx.lineWidth = 1;
    ctx.stroke();
    if (position > 0) {
      trace(0, position);
      ctx.strokeStyle = "#f6bb82";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Hour markers with Ge'ez numerals.
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.font = `600 ${Math.max(12, Math.min(17, width * .016))}px "Noto Serif Ethiopic", serif`;
    HOURS.forEach((hour, index) => {
      const [px, py] = pointAt(index);
      ctx.strokeStyle = "#dfab7733";
      ctx.beginPath();
      ctx.moveTo(px, py + 6);
      ctx.lineTo(px, height);
      ctx.stroke();
      const reached = index <= position + 1e-6;
      ctx.fillStyle = reached ? "#f6bb82" : "#251b16";
      ctx.strokeStyle = "#e7b083";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = reached ? "#ffdcb4" : "#c9a688";
      ctx.fillText(hour.num, px, py - 10);
    });

    // Live clock: where the sun is now.
    const now = new Date();
    const nowHours = now.getHours() + now.getMinutes() / 60;
    const nowIndex = nowHours < HOURS[0].h ? null : indexAt(nowHours === 0 ? 24 : nowHours);
    if (nowIndex !== null) {
      const [nx, ny] = pointAt(nowIndex);
      ctx.strokeStyle = "#ffe5bc66";
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(nx, height);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#ffe5bc";
      ctx.font = `600 11px "DM Sans", sans-serif`;
      ctx.textBaseline = "bottom";
      ctx.fillText(language === "am" ? "አሁን" : "Now", nx, height - 6);
    }

    // Selected hour.
    const [x, y] = pointAt(position);
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 36);
    glow.addColorStop(0, "#f6bb82a8");
    glow.addColorStop(1, "#f6bb8200");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 36, y - 36, 72, 72);
    ctx.fillStyle = "#ffe5bc";
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, 2 * Math.PI);
    ctx.fill();
  }

  drawHour = () => {
    cancelAnimationFrame(animation);
    renderNext();
    const target = selectedHour;
    if (motion.matches || position === target) {
      position = target;
      paint();
      return;
    }
    const start = position;
    const begin = performance.now();
    function move(now) {
      const fraction = Math.min(1, (now - begin) / 520);
      position = start + (target - start) * (1 - (1 - fraction) ** 3);
      paint();
      if (fraction < 1) animation = requestAnimationFrame(move);
    }
    animation = requestAnimationFrame(move);
  };
  watchSize(canvas, () => { size = surface(); paint(); });
  motion.addEventListener("change", drawHour);
  document.fonts?.ready.then(paint);
  setInterval(() => { paint(); renderNext(); }, 30000);
  paint();
}

function startHeader() {
  const header = document.querySelector(".header-bar");
  const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const links = [...document.querySelectorAll(".nav a")];
  const sections = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach((link) => {
        const active = link.getAttribute("href") === `#${entry.target.id}`;
        if (active) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
      });
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((section) => observer.observe(section));
}

startHeader();
startHero();
startHours();
renderNext();
