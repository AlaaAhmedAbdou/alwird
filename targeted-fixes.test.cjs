const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const app = fs.readFileSync(__dirname + "/app.js", "utf8").replace(/\r\n/g, "\n");
const html = fs.readFileSync(__dirname + "/index.html", "utf8");

function section(start, end) {
  const from = app.indexOf(start);
  const to = app.indexOf(end, from);
  assert(from >= 0 && to > from, start);
  return app.slice(from, to);
}

test("initial app startup leaves the reading bundle to its on-demand callers", () => {
  assert.doesNotMatch(section("    async function startApp()", "    void startApp();"), /loadWirdTexts\(/);
});

test("a repeated mood tap preserves the note and timeline days are buttons", () => {
  const handler = section('      document.addEventListener("click", e => {\n        const mp', '      $("#moodReportBody").addEventListener("click", event => {');
  const day = "2026-12-09";
  const record = {mood:"tired", note:"ذكرى اليوم"};
  const state = {user:{}, moodLog:{[day]:record}};
  new Function("document", "state", "MOOD_MAP", "todayKey", "saveDataSoon", "renderMoodDaily", "renderMoodReport", handler)(
    {addEventListener:(_, click) => click({target:{closest:()=>({dataset:{moodPick:"tired"}})}})},
    state, {tired:{}}, () => day, () => {}, () => {}, () => {}
  );
  assert.deepEqual(state.moodLog[day], record);
  assert.match(section("    function renderMoodReport()", "    function renderDetailedWorks()"), /<button[^>]*data-mood-day=/);
  assert.match(html, /id="clearTodayMood"/);
});

test("tree uses per-counter recorded days and can drop the unavailable image", () => {
  assert.match(section("    function renderMonthlyTree()", "    function moodReportModel("), /dhikrPeriodTotals\(dhLog, id,/);
  const mediaExport = fs.readFileSync(__dirname + "/modules/media-export.js", "utf8");
  assert.match(section('    $("#saveTreeImage").addEventListener', '    $("#reportPeriod")'), /exportTreePng/);
  assert.match(mediaExport, /catch[^\n]*\{[^\n]*image\.remove\(/);
});

test("level reads do not update state and accept the remembered level", () => {
  const levels = app.match(/    const LEVELS = \[[\s\S]*?\n    \];/)[0];
  const source = section("    function levelInfo(", "    function gamBand(");
  const state = {gam:{levelBest:0}};
  const fn = new Function("state", "fmt", levels + source + "return levelInfo;")(state, String);
  assert(fn(26000).idx > 0);
  assert.equal(state.gam.levelBest, 0);
  assert.equal(fn(0, 5).idx, 5);
});

test("personal formula IDs can be generated without the secure-context UUID API", () => {
  const source = section("    const PERSONAL_FORMULA_PLACES =", "    let adhkarOpenKey");
  const migrate = new Function("crypto", source + "return migratePersonalFormulas;")({getRandomValues(bytes){bytes.fill(1);return bytes;}});
  const profile = {formulas:{adhkarMorning:"دعاء مخصص"},personalFormulas:[]};
  assert.equal(migrate(profile, "default morning", "default evening"), true);
  assert.match(profile.personalFormulas[0].id, /^[0-9a-f-]{36}$/);
});
