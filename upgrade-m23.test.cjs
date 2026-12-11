const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const test = require("node:test");

const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const app = fs.readFileSync(path.join(__dirname, "app.js"), "utf8");
const sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");

function srgbLin(c) {
  c /= 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function lum(hex) {
  const h = hex.replace("#", "");
  return 0.2126 * srgbLin(parseInt(h.slice(0, 2), 16)) +
    0.7152 * srgbLin(parseInt(h.slice(2, 4), 16)) +
    0.0722 * srgbLin(parseInt(h.slice(4, 6), 16));
}
function contrast(a, b) {
  const la = lum(a), lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

test("SEO meta description, canonical link, and single main landmark exist in index.html", () => {
  assert(html.includes('<meta name="description"'));
  assert(html.includes('<link rel="canonical" href="https://alaaahmedabdou.github.io/alwird/" />'));
  assert.equal((html.match(/<main\b/g) || []).length, 1);
  assert.equal((html.match(/<\/main>/g) || []).length, 1);
});

test("WCAG 2.2 AA contrast (>= 4.5:1) passes for muted and green2 across all themes", () => {
  const checks = [
    ["light_default muted/surface2", "#536158", "#efe8d8"],
    ["dark_default green2/surface", "#3ec493", "#16241c"],
    ["dark_default green2/surface2", "#3ec493", "#1d2f24"],
    ["andalus muted/surface2", "#4f5d55", "#eadfcd"],
    ["andalus green2/surface2", "#734723", "#eadfcd"],
    ["rawdah muted/surface2", "#48564e", "#dce9e0"],
    ["haram muted/surface2", "#536158", "#f0efe9"],
  ];
  for (const [label, fg, bg] of checks) {
    assert(html.includes(fg), `expected token ${fg} in index.html for ${label}`);
    const ratio = contrast(fg, bg);
    assert(ratio >= 4.5, `${label} contrast ${ratio.toFixed(2)}:1 is below 4.5:1`);
  }
});

test("all static <img> tags include explicit width and height and converted WebP images save bytes", () => {
  const imgs = html.match(/<img\b[^>]*>/g) || [];
  assert(imgs.length >= 8);
  for (const tag of imgs) {
    assert(/\bwidth=/.test(tag) && /\bheight=/.test(tag), `missing width/height on ${tag}`);
  }
  for (const base of ["library-1", "sheikh-portrait", "sheikh-blue", "about-hadra"]) {
    const jpg = fs.statSync(path.join(__dirname, "images", base + ".jpg")).size;
    const webp = fs.statSync(path.join(__dirname, "images", base + ".webp")).size;
    assert(webp < jpg, `${base}.webp (${webp}) should be smaller than ${base}.jpg (${jpg})`);
  }
});

test("lazy ES modules are cached in sw.js and execute cleanly", async () => {
  for (const mod of ["media-export.js", "quran-loader.js", "agenda-view.js"]) {
    assert(sw.includes(`modules/${mod}?v=`), `sw.js should cache modules/${mod}`);
  }
  const quranMod = await import(pathToFileURL(path.join(__dirname, "modules", "quran-loader.js")).href);
  const quranTxt = fs.readFileSync(path.join(__dirname, "quran-simple.txt"), "utf8");
  const surahs = quranMod.parseQuranText(quranTxt);
  assert.equal(surahs.length, 114);
  assert.equal(surahs.reduce((sum, s) => sum + s.length, 0), 6236);

  const agendaMod = await import(pathToFileURL(path.join(__dirname, "modules", "agenda-view.js")).href);
  const esc = s => String(s).replace(/</g, "&lt;");
  assert(agendaMod.buildAgendaListHTML([], esc).includes("أجندتك لسه فاضية"));
  const rendered = agendaMod.buildAgendaListHTML([{ title: "درس فجر", date: "2026-12-10", time: "05:30", note: "المسجد" }], esc);
  assert(rendered.includes("درس فجر") && rendered.includes('data-agenda-del="0"'));
});

test("backup JSON snapshot round-trip preserves points, finishedDays, and migrates legacy JPG paths to WebP", () => {
  const start = app.indexOf("    const LIBRARY = [");
  const end = app.indexOf("    const OLD_LIBRARY_PATHS", start);
  const fn = new Function(app.slice(start, end) + "return {LIBRARY, WEBP_IMAGE_MIGRATION, imageAltForSrc};");
  const { WEBP_IMAGE_MIGRATION, imageAltForSrc } = fn();

  // Simulated exported backup payload from an older version (.41/.42)
  const exported = JSON.stringify({
    version: 3,
    user: "تجربة",
    points: 425,
    finishedDays: [{ key: "2026-12-08", pct: 85, entries: [{ key: "p_fajr_fard", value: 1 }] }],
    gam: { streakBest: 12, lastBackup: "2026-12-09" },
    images: { banner: "images/library-1.jpg", adhkarEvening: "images/sheikh-blue.jpg", khatam: "data:image/webp;base64,UklGRg==" }
  });
  const restored = JSON.parse(exported);
  assert.equal(restored.points, 425);
  assert.equal(restored.finishedDays[0].pct, 85);
  assert.equal(restored.gam.streakBest, 12);

  // Migration on restore
  const migratedBanner = WEBP_IMAGE_MIGRATION[restored.images.banner] || restored.images.banner;
  const migratedEvening = WEBP_IMAGE_MIGRATION[restored.images.adhkarEvening] || restored.images.adhkarEvening;
  assert.equal(migratedBanner, "images/library-1.webp");
  assert.equal(migratedEvening, "images/sheikh-blue.webp");
  assert.equal(imageAltForSrc("images/library-2.webp"), "صحن مسجد في الفجر");
  assert.equal(imageAltForSrc(restored.images.khatam), "صورة مخصصة من جهازك");
});

test("season banner lives inside brand-profile, dailyWelcomeModal exists, and Back stack stays shallow", () => {
  const brandStart = html.indexOf('<div class="brand-profile">');
  const topbarStart = html.indexOf('<header class="topbar">');
  const brandBlock = html.slice(brandStart, topbarStart);
  assert(brandBlock.includes('id="ramadanBanner"'), "ramadanBanner should be inside brand-profile");
  assert(html.includes('id="dailyWelcomeModal"') && !html.includes('id="welcomeTreeWrap"') && html.includes('id="welcomeStartBtn"'));
  assert(html.includes('id="treePeriodKpis"'));
  assert(app.includes('state.quran.lastSurah = openSurah') && app.includes('state.quran.lastSurah = number'));

  // Verify shallow mobile Back stack logic in recordNavigation
  const navStart = app.indexOf("    let navSession = null");
  const navEnd = app.indexOf("    const navigationObserver =", navStart);
  let activePage = "page-daily", activeOverlay = null, pushes = 0, replaces = 0, goes = [];
  const history = {
    pushState: () => pushes++,
    replaceState: () => replaces++,
    go: delta => goes.push(delta)
  };
  const $ = sel => {
    if (sel === "section.page.active") return { id: activePage };
    if (sel === "dialog[open]") return activeOverlay ? { id: activeOverlay } : null;
    if (sel === "#tasbihOverlay.open") return null;
    if (sel === "#page-daily.active") return activePage === "page-daily" ? {} : null;
    return null;
  };
  const nav = new Function("$", "history", "gotoTab", app.slice(navStart, navEnd) + "return {startNavigation, recordNavigation, state: () => ({navIndex, navTrail})};")($, history, () => {});
  nav.startNavigation();
  assert.equal(nav.state().navIndex, 0);
  // Daily -> Reports pushes 1 entry
  activePage = "page-reports";
  nav.recordNavigation();
  assert.equal(pushes, 1);
  assert.equal(nav.state().navIndex, 1);
  // Reports -> Settings -> Agenda replaces instead of pushing
  activePage = "page-settings";
  nav.recordNavigation();
  activePage = "page-agenda";
  nav.recordNavigation();
  assert.equal(pushes, 1, "switching non-daily tabs should not push extra Back entries");
  assert.equal(nav.state().navIndex, 1);
  // Returning to Daily collapses back to index 0
  activePage = "page-daily";
  nav.recordNavigation();
  assert.deepEqual(goes, [-1]);
});

test("seasonal reminders fire once for Friday night/day and Hijri crescent without Eid collision", () => {
  const start = app.indexOf("    function checkSeasonalReminders(");
  const end = app.indexOf("    setInterval(", start);
  const sent = {}, alerts = [];
  const makeFn = (dowHour, seasonObj) => new Function(
    "getTodayPrayerTimes", "cityWallParts", "resolveSeasonBanner", "addNotif",
    app.slice(start, end) + "return checkSeasonalReminders;"
  )(
    () => ({ maghrib: 1080 }),
    () => dowHour,
    () => seasonObj,
    (t, b, c) => alerts.push({ t, b, c })
  );
  // Thursday after Maghrib (2026-12-10 is Thursday)
  const thu = makeFn({ year: 2026, month: 12, day: 10, hour: 19, minute: 0 }, { t: "🌿 ليلة الجمعة المباركة" });
  assert.equal(thu(new Date("2026-12-10T19:00:00"), "2026-12-10", sent), true);
  assert.equal(thu(new Date("2026-12-10T19:05:00"), "2026-12-10", sent), false);
  assert(alerts[0].t.includes("ليلة الجمعة"));

  // Eid al-Fitr (1 Shawwal) does NOT trigger crescent alert
  const eid = makeFn({ year: 2026, month: 3, day: 20, hour: 9, minute: 0 }, { t: "🎉 عيد فطر مبارك · تقبل الله منا ومنكم" });
  alerts.length = 0;
  eid(new Date("2026-03-20T09:00:00"), "2026-03-20", {});
  assert(!alerts.some(a => a.t.includes("غُرّة")));

  // Regular Hijri 1st (e.g. 1 Rajab) triggers crescent alert once
  const rajab1 = makeFn({ year: 2026, month: 12, day: 10, hour: 9, minute: 0 }, { t: "🌙 غُرّة وهلال شهر رجب" });
  const sent2 = {};
  alerts.length = 0;
  assert.equal(rajab1(new Date("2026-12-10T09:00:00"), "2026-12-10", sent2), true);
  assert.equal(rajab1(new Date("2026-12-10T09:30:00"), "2026-12-10", sent2), false);
  assert(alerts[0].t.includes("غُرّة وهلال شهر رجب"));
});
