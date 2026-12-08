const fs = require("node:fs");
const assert = require("node:assert/strict");

const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const appJs = fs.readFileSync(__dirname + "/app.js", "utf8");
const manifest = JSON.parse(fs.readFileSync(__dirname + "/manifest.webmanifest", "utf8"));

new Function(appJs);

let passed = 0;
function test(name, fn) { fn(); passed++; console.log("PASS " + name); }

test("manifest.webmanifest allows any orientation", () => {
  assert.equal(manifest.orientation, "any");
});

test("yearly heatmap card and lazy renderYearHeatmap exist alongside 7-day trendChart", () => {
  assert(html.includes('id="trendChart"'));
  assert(html.includes('id="yearHeatmap"'));
  assert(html.includes(".hm-scroll{overflow-x:auto"));
  assert(appJs.includes("function renderYearHeatmap()"));
});

test("resolveSeasonBanner appends sacred month note on overlapping occasions including Friday night", () => {
  const start = appJs.indexOf("    function resolveSeasonBanner(");
  const end = appJs.indexOf("    function renderRamadan()", start);
  assert(start >= 0 && end > start, "Missing resolveSeasonBanner");
  const resolveSeasonBanner = new Function(
    "state", "fmt", "calcPrayerTimes",
    `${appJs.slice(start, end)}; return resolveSeasonBanner;`
  )({prayerPrefs:{hijriAdjust:0}}, n => String(n), () => ({maghrib: 18 * 60}));

  // Find specific Hijri dates in 2026-2027 dynamically via Intl so test is exact
  function findDate(pred) {
    const base = new Date(2026, 0, 1, 12, 0, 0);
    for (let i = 0; i < 400; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i, 12, 0, 0);
      const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {month:"numeric", day:"numeric"}).formatToParts(d);
      const m = parseInt(parts.find(p => p.type === "month")?.value, 10);
      const day = parseInt(parts.find(p => p.type === "day")?.value, 10);
      if (pred(d, m, day)) return d;
    }
    throw new Error("Matching date not found");
  }

  // 1st of Muharram (sacred month + crescent)
  const muharram1 = findDate((_, m, day) => m === 1 && day === 1);
  const rMuharram1 = resolveSeasonBanner(muharram1, 0);
  assert(rMuharram1.t.includes("هلال شهر"));
  assert(rMuharram1.s.includes("من الأشهر الحُرُم"));

  // Friday in Rajab (sacred month + Friday)
  const friRajab = findDate((d, m, day) => m === 7 && day > 1 && d.getDay() === 5);
  const rFriRajab = resolveSeasonBanner(friRajab, 0);
  assert(rFriRajab.t.includes("ليلة الجمعة"));
  assert(rFriRajab.s.includes("من الأشهر الحُرُم"));

  // 9th of Dhu al-Hijjah (Arafah + sacred month)
  const arafah = findDate((_, m, day) => m === 12 && day === 9);
  const rArafah = resolveSeasonBanner(arafah, 0);
  assert(rArafah.t.includes("العشر الأوائل"));
  assert(rArafah.s.includes("عرفة") && rArafah.s.includes("من الأشهر الحُرُم"));

  // Eid al-Adha (10 Dhu al-Hijjah + sacred month)
  const adha = findDate((_, m, day) => m === 12 && day === 10);
  const rAdha = resolveSeasonBanner(adha, 0);
  assert(rAdha.t.includes("عيد أضحى") && rAdha.s.includes("من الأشهر الحُرُم"));

  // Eid al-Fitr (1 Shawwal — NOT sacred)
  const fitr = findDate((_, m, day) => m === 10 && day === 1);
  const rFitr = resolveSeasonBanner(fitr, 0);
  assert(rFitr.t.includes("عيد فطر") && !rFitr.s.includes("من الأشهر الحُرُم"));
});

test("Monthly Wird Tree uses compressed WebP, 31-day coords, and per-dhikr + points averages", () => {
  assert(fs.existsSync(__dirname + "/images/wird-tree-bg.webp"), "wird-tree-bg.webp should exist");
  assert(fs.statSync(__dirname + "/images/wird-tree-bg.webp").size < 100 * 1024, "wird-tree-bg.webp should be < 100 KB");
  assert(appJs.includes("images/wird-tree-bg.webp"));
  assert(appJs.includes("متوسط النقاط / يوم"));
  assert(appJs.includes("متوسط الذكر / يوم"));
  assert(appJs.includes("الاستغفار:"));
  assert(appJs.includes("الصلاة ﷺ:"));
  assert(appJs.includes("الذكر الليلي:"));
});

test("Sheikh portrait uses centered 3-column reader grid and Night Dhikr card is compacted", () => {
  assert(html.includes("ward-reader-head-grid"));
  assert(html.includes("ward-reader-portrait"));
  assert(appJs.includes('class="night-name-box"'));
  assert(html.includes("#nightDhikrCard .nmeaning"));
});

console.log(`${passed} Batch 4 tests passed`);
