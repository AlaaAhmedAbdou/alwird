const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");

const app = fs.readFileSync(__dirname + "/app.js", "utf8");
const html = fs.readFileSync(__dirname + "/index.html", "utf8");

const section = (from, to) => {
  const a = app.indexOf("    function " + from + "(");
  const b = app.indexOf("    function " + to + "(", a);
  assert(a >= 0 && b > a, "missing section " + from + " -> " + to);
  return app.slice(a, b);
};

const dayKey = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
const dataDate = key => typeof key === "string" && /^\d{4}-\d{2}-\d{2}$/.test(key);

function makeEnv(stateOverride = {}, today = "2026-12-09", liveEntries = [], livePct = 0) {
  const state = {
    finishedDays: [],
    gam: { ozrDays: {}, jabrDays: {}, explicitDays: {}, ozr: { active: false } },
    itemsOff: {},
    sections: { quran: true, weekly: true, monthly: true, mood: true },
    ...stateOverride
  };
  const PRAYERS = [{ id: "fajr" }, { id: "dhuhr" }, { id: "asr" }, { id: "maghrib" }, { id: "isha" }];
  const wardStatus = {};
  const fn = new Function(
    "state", "PRAYERS", "dayKey", "dataDate", "todayKey",
    "actOff", "actOn", "secOn", "isOzrDay", "isJabrDay", "gamDayCounted",
    "wardDayStatus", "progressParts", "reportWorkDay",
    section("dkParse", "reportRangeLabel") +
    section("treeDayVisual", "renderMonthlyTree") +
    "return {treeDayVisual, computeRolling30Consistency, computeWeeklyDiagnosis};"
  );
  const actOff = k => !!(state.itemsOff && state.itemsOff[k]);
  const actOn = k => !actOff(k);
  const secOn = k => state.sections?.[k] !== false;
  const isOzrDay = k => !!(state.gam?.ozrDays && state.gam.ozrDays[k]);
  const isJabrDay = k => !!(state.gam?.jabrDays && state.gam.jabrDays[k]);
  const gamDayCounted = (k, map, pctToday) => {
    if (isOzrDay(k) || isJabrDay(k)) return false;
    const pct = Number(k === today ? pctToday : map[k]) || 0;
    return pct >= 50 || (pct > 0 && !!(state.gam?.explicitDays && state.gam.explicitDays[k]));
  };
  const wardDayStatus = (k, w) => wardStatus[k + ":" + (w || "")] || "";
  const progressParts = (_items, entries) => {
    if (entries) liveEntries.forEach(e => entries.push(e));
    return { pct: livePct, done: 0, total: 1 };
  };
  const reportWorkDay = (day, work, records) => {
    const ent = day === today ? (liveEntries.length ? liveEntries : null) : records?.[day]?.entries;
    if (!ent) return null;
    const saved = ent.find(e => e.key === work.key || e.label === work.label);
    if (!saved) return null;
    const fraction = Math.max(0, Math.min(1, (Number(saved.value) || 0) / Math.max(1, Number(saved.target) || 1)));
    return { status: fraction >= 1 ? "done" : fraction > 0 ? "partial" : "missed", fraction };
  };
  return fn(
    state, PRAYERS, dayKey, dataDate, () => today,
    actOff, actOn, secOn, isOzrDay, isJabrDay, gamDayCounted,
    wardDayStatus, progressParts, reportWorkDay
  );
}

test("treeDayVisual uses actual entries when present and falls back to pct for legacy days", () => {
  const { treeDayVisual } = makeEnv();
  const actual = treeDayVisual("2026-12-08", 90, [
    { key: "p_fajr_fard", value: 1 },
    { key: "p_dhuhr_fard", value: 1 },
    { key: "p_asr_fard", value: 1 },
    { key: "p_maghrib_fard", value: 0 },
    { key: "p_isha_fard", value: 0 },
    { key: "w_morning", value: 1 },
    { key: "q_read", value: 0, target: 2 }
  ], false);
  assert.equal(actual.actual, true);
  assert.equal(actual.prayers, 3);
  assert.equal(actual.wird, true);
  assert.equal(actual.quran, false);

  const legacy = treeDayVisual("2026-11-15", 85, null, false);
  assert.equal(legacy.actual, false);
  assert.equal(legacy.prayers, 4);
  assert.equal(legacy.wird, true);
  assert.equal(legacy.quran, true);

  const ozr = treeDayVisual("2026-12-05", 0, null, true);
  assert.equal(ozr.prayers, 5);
  assert.equal(ozr.wird, false);
  assert.equal(ozr.quran, false);
});

test("computeRolling30Consistency counts 50%+ days, ozr, and jabr within last 30 days only", () => {
  const { computeRolling30Consistency } = makeEnv({
    finishedDays: [
      { key: "2026-12-08", pct: 70 },
      { key: "2026-12-07", pct: 40 },
      { key: "2026-12-06", pct: 60 },
      { key: "2026-10-01", pct: 100 }
    ],
    gam: {
      ozrDays: { "2026-12-05": true },
      jabrDays: { "2026-12-04": true },
      explicitDays: {},
      ozr: { active: false }
    }
  }, "2026-12-09", [], 80);
  const res = computeRolling30Consistency("2026-12-09");
  assert.equal(res.total, 30);
  assert.equal(res.consistent, 5);
  assert.equal(res.pct, 17);
});

test("computeWeeklyDiagnosis computes core 30-day rate, weekly trend, and single bottleneck", () => {
  const makeEntries = (fardsDone, wirdDone, quranDone, adhkarDone) => [
    { key: "p_fajr_fard", value: fardsDone >= 1 ? 1 : 0 },
    { key: "p_dhuhr_fard", value: fardsDone >= 2 ? 1 : 0 },
    { key: "p_asr_fard", value: fardsDone >= 3 ? 1 : 0 },
    { key: "p_maghrib_fard", value: fardsDone >= 4 ? 1 : 0 },
    { key: "p_isha_fard", value: fardsDone >= 5 ? 1 : 0 },
    { key: "w_morning", value: wirdDone ? 1 : 0 },
    { key: "w_evening", value: wirdDone ? 1 : 0 },
    { key: "q_read", value: quranDone ? 2 : 0, target: 2 },
    { key: "a_morning", value: adhkarDone ? 1 : 0 },
    { key: "a_evening", value: adhkarDone ? 1 : 0 },
    { key: "c_istighfar", value: 0, target: 100 }
  ];
  const finishedDays = [
    // Previous week (lower scores)
    { key: "2026-11-29", pct: 50, entries: makeEntries(4, 1, 0, 0) },
    { key: "2026-11-30", pct: 50, entries: makeEntries(4, 1, 0, 0) },
    { key: "2026-12-01", pct: 50, entries: makeEntries(4, 1, 0, 0) },
    // Current week (higher scores, adhkar is clearly the bottleneck)
    { key: "2026-12-06", pct: 80, entries: makeEntries(5, 1, 1, 0) },
    { key: "2026-12-07", pct: 80, entries: makeEntries(5, 1, 1, 0) },
    { key: "2026-12-08", pct: 80, entries: makeEntries(5, 1, 1, 0) }
  ];
  const { computeWeeklyDiagnosis } = makeEnv({ finishedDays }, "2026-12-09", [], 0);
  const diag = computeWeeklyDiagnosis("2026-12-09");
  assert.equal(diag.known30Days, 6);
  assert(diag.trendDelta > 0, "expected positive weekly trend");
  assert.equal(diag.bottleneck.id, "adhkar");
  assert.equal(diag.bottleneck.rate, 0);
});

test("P1 markup is present in index.html without P2 focus mode", () => {
  assert(html.includes('id="weeklyDiagnosisCard"'));
  assert(html.includes('id="weeklyDiagnosisBody"'));
  assert(html.includes('id="diagConsistencyBadge"'));
  assert(html.includes('id="gamiConsistencyChip"'));
  assert(!html.includes('id="dailyFocusModeToggle"'));
});

test("weekly Quran reading tip follows the profile's chosen goal without changing the score", () => {
  for (const [readMode, expected] of [[undefined, /آيات/], ["ayah", /آيات/], ["surah", /سور/], ["both", /آيات وسور/]]) {
    const env = makeEnv({ quran: { readMode } }, "2026-12-09", [{key:"q_read", value:1, target:4}], 25);
    const q = env.computeWeeklyDiagnosis("2026-12-09").pillars.find(p => p.id === "quran");
    assert.match(q.tip, expected);
    assert.doesNotMatch(q.tip, /صفحة|صفحتين/);
    assert.equal(q.w7.rate, 25);
  }
});
