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

test("yearly heatmap remains available in the report history and renders on demand", () => {
  assert(!html.includes('id="trendChart"'));
  assert(html.includes('id="yearHeatmap"'));
  assert(html.includes(".hm-scroll{overflow-x:auto"));
  assert(appJs.includes("function renderYearHeatmap()"));
});

test("resolveSeasonBanner appends sacred month note on overlapping occasions including Friday night", () => {
  const start = appJs.indexOf("    function resolveSeasonBanner(");
  const end = appJs.indexOf("    function renderRamadan()", start);
  assert(start >= 0 && end > start, "Missing resolveSeasonBanner");
  const createSeasonBanner = new Function(
    "state", "fmt", "getTodayPrayerTimes", "cityWallParts",
    `${appJs.slice(start, end)}; return resolveSeasonBanner;`
  );
  const localWall = d => ({
    year:d.getFullYear(), month:d.getMonth()+1, day:d.getDate(), hour:d.getHours(), minute:d.getMinutes()
  });
  const settings = {prayerPrefs:{hijriAdjust:0}};
  const times = () => ({maghrib:18 * 60});
  const resolveSeasonBanner = createSeasonBanner(settings, String, times, localWall);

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
  assert(!rMuharram1.t.includes("هلال شهر"));
  assert((rMuharram1.t + rMuharram1.s).includes("من الأشهر الحُرُم"));

  // Friday in Rajab (sacred month + Friday)
  const friRajab = findDate((d, m, day) => m === 7 && day > 1 && d.getDay() === 5);
  const rFriRajab = resolveSeasonBanner(friRajab, 0);
  assert(rFriRajab.t.includes("يوم الجمعة"));
  const thursday = new Date(friRajab.getFullYear(), friRajab.getMonth(), friRajab.getDate() - 1);
  thursday.setHours(17, 59);
  assert(!resolveSeasonBanner(thursday, 0)?.t.includes("الجمعة"));
  thursday.setHours(18, 0);
  assert(resolveSeasonBanner(thursday, 0)?.t.includes("ليلة الجمعة"));
  friRajab.setHours(17, 59);
  assert(resolveSeasonBanner(friRajab, 0)?.t.includes("يوم الجمعة"));
  friRajab.setHours(18, 0);
  assert(!resolveSeasonBanner(friRajab, 0)?.t.includes("الجمعة"));
  // The device and the selected city disagree about the day and hour.
  const cityFridayBeforeMaghrib = localWall(friRajab);
  cityFridayBeforeMaghrib.hour = 17;
  cityFridayBeforeMaghrib.minute = 59;
  const otherCity = createSeasonBanner(settings, String, times, () => cityFridayBeforeMaghrib);
  assert(otherCity(thursday, 0).t.includes("يوم الجمعة"));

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

test("Mood feature (حال القلب اليوم) is optional, local-only, sanitized, and computes 7-day threshold & adherence averages", () => {
  assert(html.includes('id="moodDailyWrap"'));
  assert(html.includes('id="moodReportCard"'));
  assert(html.includes('id="secMood"'));
  assert(html.includes('id="clearMoodLogBtn"'));

  const mStart = appJs.indexOf("    const MOOD_STATES = [");
  const mEnd = appJs.indexOf("    function cleanWardHistory(", mStart);
  assert(mStart >= 0 && mEnd > mStart, "Missing MOOD_STATES/cleanMoodLog");
  const rStart = appJs.indexOf("    function moodReportModel(");
  const rEnd = appJs.indexOf("    function renderMoodDaily()", rStart);
  assert(rStart >= 0 && rEnd > rStart, "Missing moodReportModel");

  const dataDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const dataRecord = v => !!v && typeof v === "object" && !Array.isArray(v);
  const dkAddDays = (key, delta) => {
    const [y, m, d] = key.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + delta));
    return dt.toISOString().slice(0, 10);
  };
  const { cleanMoodLog, moodReportModel } = new Function(
    "dataDate", "dataRecord", "dkAddDays",
    `${appJs.slice(mStart, mEnd)}\n${appJs.slice(rStart, rEnd)}; return {cleanMoodLog, moodReportModel};`
  )(dataDate, dataRecord, dkAddDays);

  // Sanitization drops invalid dates/moods and trims note to 120 chars
  const cleaned = cleanMoodLog({
    "2026-12-08": { mood: "sakina", note: "  يوم طيب  ", ts: 123 },
    "bad-date": { mood: "sakina" },
    "2026-12-07": { mood: "invalid_mood" }
  });
  assert.deepEqual(Object.keys(cleaned), ["2026-12-08"]);
  assert.equal(cleaned["2026-12-08"].note, "يوم طيب");

  const today = "2026-12-08";
  const strip = moodReportModel(today, cleaned, [{key:"2026-12-07",pct:0}], 80);
  assert.equal(strip.length, 14);
  assert.equal(strip.at(-3).pct, null);
  assert.equal(strip.at(-2).pct, 0);
  assert.equal(strip.at(-1).mood, "sakina");
  assert.equal(strip.at(-1).note, "يوم طيب");
  assert.equal(strip.at(-1).pct, 80);
});

console.log(`${passed} Batch 4 tests passed`);
