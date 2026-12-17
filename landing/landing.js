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

function startHero() {
  const frame = document.querySelector("#hero-art");
  const surface = canvasSurface(document.querySelector("#hero-canvas"));
  if (!surface) return;
  const tau = 2 * Math.PI;
  const dust = Array.from({ length: 34 }, (_, index) => ({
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

  function paint(time) {
    const { ctx, width, height } = size;
    const unit = Math.min(width, height);
    const cx = width * .5 + x * 17;
    const cy = height * .49 + y * 13;
    ctx.clearRect(0, 0, width, height);
    const halo = ctx.createRadialGradient(cx, cy, unit * .15, cx, cy, unit * .58);
    halo.addColorStop(0, "#ffd5a26b");
    halo.addColorStop(.55, "#ffbf8340");
    halo.addColorStop(1, "#ffbf8300");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-.12);
    ctx.strokeStyle = "#ffe0b67b";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, unit * .37, unit * .43, 0, 0, tau);
    ctx.stroke();

    const crossHeight = unit * .36;
    const crossWidth = unit * .13;
    ctx.strokeStyle = "#ffe0b694";
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(0, -crossHeight);
    ctx.lineTo(0, crossHeight);
    ctx.moveTo(-crossHeight * .73, 0);
    ctx.lineTo(crossHeight * .73, 0);
    ctx.stroke();

    for (const [pointX, pointY] of [[0, -crossHeight], [0, crossHeight], [-crossHeight * .73, 0], [crossHeight * .73, 0]]) {
      ctx.save();
      ctx.translate(pointX, pointY);
      ctx.rotate(Math.atan2(pointY, pointX) + Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, -crossWidth);
      ctx.bezierCurveTo(crossWidth * .7, -crossWidth * .65, crossWidth * .7, crossWidth * .65, 0, crossWidth);
      ctx.bezierCurveTo(-crossWidth * .7, crossWidth * .65, -crossWidth * .7, -crossWidth * .65, 0, -crossWidth);
      ctx.stroke();
      ctx.restore();
    }

    const shimmer = (time * .00012) % tau;
    ctx.fillStyle = "#ffe4bd";
    ctx.shadowColor = "#ffca8a";
    ctx.shadowBlur = 13;
    ctx.beginPath();
    ctx.arc(Math.cos(shimmer) * unit * .37, Math.sin(shimmer) * unit * .43, 1.8, 0, tau);
    ctx.fill();
    ctx.restore();
    for (const mote of dust) {
      const flicker = .18 + .35 * (.5 + .5 * Math.sin(mote.phase + time * .0017));
      const px = mote.x * width + Math.sin(mote.phase + time * .00055) * 11;
      const py = mote.y * height + Math.cos(mote.phase + time * .00067) * 12;
      ctx.fillStyle = `rgba(255, 223, 189, ${flicker})`;
      ctx.beginPath();
      ctx.arc(px, py, mote.radius, 0, tau);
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
  paint(0);
  sync();
}

function startHours() {
  const canvas = document.querySelector("#hours-canvas");
  const surface = canvasSurface(canvas);
  if (!surface) return;
  let position = HOURS[selectedHour].h;
  let animation = 0;
  let size = surface();

  function paint() {
    const { ctx, width, height } = size;
    const margin = Math.min(width * .1, 85);
    const baseline = height * .69;
    const amplitude = height * .52;
    const point = (hour) => {
      const progress = (hour - HOURS[0].h) / (HOURS.at(-1).h - HOURS[0].h);
      return [margin + progress * (width - margin * 2), baseline - Math.sin(progress * Math.PI) * amplitude];
    };
    function trace(endHour) {
      ctx.beginPath();
      ctx.moveTo(...point(HOURS[0].h));
      for (let step = 1; step <= 70; step += 1) {
        ctx.lineTo(...point(HOURS[0].h + (endHour - HOURS[0].h) * step / 70));
      }
    }
    ctx.clearRect(0, 0, width, height);
    trace(24);
    ctx.lineTo(width - margin, baseline);
    ctx.lineTo(margin, baseline);
    const gradient = ctx.createLinearGradient(0, baseline - amplitude, 0, baseline);
    gradient.addColorStop(0, "#a95e3544");
    gradient.addColorStop(1, "#a95e3500");
    ctx.fillStyle = gradient;
    ctx.fill();
    trace(24);
    ctx.strokeStyle = "#b18a6b89";
    ctx.lineWidth = 1;
    ctx.stroke();
    trace(position);
    ctx.strokeStyle = "#f6bb82";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    for (const hour of HOURS) {
      const [x, y] = point(hour.h);
      ctx.strokeStyle = "#dfab7740";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, baseline + 8);
      ctx.stroke();
      ctx.fillStyle = "#e7b083";
      ctx.beginPath();
      ctx.arc(x, y, 2.8, 0, 2 * Math.PI);
      ctx.fill();
    }
    const [x, y] = point(position);
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 34);
    glow.addColorStop(0, "#f6bb829f");
    glow.addColorStop(1, "#f6bb8200");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 34, y - 34, 68, 68);
    ctx.fillStyle = "#ffe5bc";
    ctx.beginPath();
    ctx.arc(x, y, 5.5, 0, 2 * Math.PI);
    ctx.fill();
  }

  drawHour = () => {
    cancelAnimationFrame(animation);
    const target = HOURS[selectedHour].h;
    if (motion.matches || position === target) {
      position = target;
      paint();
      return;
    }
    const start = position;
    const begin = performance.now();
    function move(now) {
      const fraction = Math.min(1, (now - begin) / 460);
      position = start + (target - start) * (1 - (1 - fraction) ** 3);
      paint();
      if (fraction < 1) animation = requestAnimationFrame(move);
    }
    animation = requestAnimationFrame(move);
  };
  watchSize(canvas, () => { size = surface(); paint(); });
  motion.addEventListener("change", drawHour);
  paint();
}

startHero();
startHours();
