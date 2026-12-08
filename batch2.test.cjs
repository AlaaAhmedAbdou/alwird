const fs = require("node:fs");
const assert = require("node:assert/strict");

const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const appJs = fs.readFileSync(__dirname + "/app.js", "utf8");
const sw = fs.readFileSync(__dirname + "/sw.js", "utf8");

new Function(appJs);
new Function(sw);

function section(start, end) {
  const src = appJs.includes(start) ? appJs : html;
  const a = src.indexOf(start);
  const b = src.indexOf(end, a);
  assert(a >= 0 && b > a, `Missing section: ${start}`);
  return src.slice(a, b);
}

let passed = 0;
function test(name, fn) { fn(); passed++; console.log("PASS " + name); }

test("app.js is bundled in CORE_ASSETS and formulaForm is removed from Settings", () => {
  const coreBlock = sw.slice(sw.indexOf("const CORE_ASSETS ="), sw.indexOf("const BACKGROUND_ASSETS ="));
  assert(coreBlock.includes('"app.js"'), "app.js must be in CORE_ASSETS");
  assert.match(html, /<script src="app\.js\?v=\d{4}\.\d{2}\.\d{2}\.\d+" defer><\/script>/);
  assert(!html.includes('id="formulaForm"'), "Read-only formulaForm should be removed from Settings");
});

test("Asr sunnah is 2 rakahs (q2) and fawatihModal includes Sheikh image slot", () => {
  assert(appJs.includes('{id:"asr", name:"العصر", time:"وقت العصر", sunnah:[["قبلية",2]]}'));
  assert(html.includes('id="fawatihImgView"'));
  assert(appJs.includes('["fawatih","صورة الفواتح"]'));
});

test("nightKey assigns pre-Fajr hours to the previous night", () => {
  const daySrc = section("    function dayKey(d){", "    function migrateActiveDayKey(");
  const ptSrc = section("    const PRAYER_CITIES =", "    function formatMinutes12(");
  const dkSrc = section("    function dkParse(k){", "    function reportDateRange(");
  const state = {
    dayStart: 4,
    dayStartMode: "fajr",
    prayerPrefs: { city: "cairo", lat: 30.0444, lng: 31.2357, method: "egypt", madhab: "shafii", offsets: {} }
  };
  const { nightKey } = new Function(
    "state", "document", "$",
    `${dkSrc}\n${ptSrc}\n${daySrc}\nreturn {nightKey};`
  )(state, { getElementById: () => null }, () => null);

  assert.equal(nightKey(new Date(2026, 11, 1, 22, 0)), "2026-12-01");
  assert.equal(nightKey(new Date(2026, 11, 2, 2, 30)), "2026-12-01");
  assert.equal(nightKey(new Date(2026, 11, 2, 6, 0)), "2026-12-02");
});

test("addNightCount logs last night separately and nightStageInfo tracks 13-name stages", () => {
  const stageSrc = section("    const NIGHT_STAGES =", "    function renderNight(");
  const nightSrc = section("    function addNightCount(", "    function addCounterCount(");
  const NIGHT_NAMES = ["لا إله إلا الله","الله","هو","حي","واحد","عزيز","ودود","حق","قهار","قيوم","وهاب","مهيمن","باسط"];
  const state = {
    night: {
      nameIdx: 0,
      nameCounts: Object.fromEntries(NIGHT_NAMES.map((n, i) => [n, i < 3 ? 100000 : 0])),
      today: 0,
      min: 2000,
      target: 2000,
      cycles: 0,
      nightLog: {}
    },
    dhikrLog: {}
  };
  const { nightStageInfo, addNightCount } = new Function(
    "state", "NIGHT_NAMES", "NAME_TARGET", "nightKey", "recordQuestProgress", "nightCheck", "checkOverTargetBonus", "evalBadges", "toast", "fmt",
    `${stageSrc}\n${nightSrc}\nreturn {nightStageInfo, addNightCount};`
  )(state, NIGHT_NAMES, 100000, () => "2026-12-07", (_, cb) => cb(), () => {}, () => {}, () => {}, () => {}, n => String(n));

  assert.equal(nightStageInfo().stageName, "العزم");
  assert.equal(nightStageInfo().completed, 3);

  addNightCount(25000, "2026-12-06");
  assert.equal(state.night.today, 0, "Logging last night must not inflate tonight's counter");
  assert.equal(state.night.nightLog["2026-12-06"], 25000);
  assert.equal(state.dhikrLog["2026-12-06"].night, 25000);
});

test("g2- night, names, and khatma badges are defined and awarded properly", () => {
  for (const id of ["g2-night-quarter","g2-night-half","g2-night-full","g2-night-luzum","g2-night-dawam","g2-names-1","g2-names-5","g2-khatmas-5"]) {
    assert(appJs.includes(`id:"${id}"`), `Missing badge ${id}`);
  }
  assert(appJs.includes("totalKhatmas"));
});

console.log(`${passed} Batch 2 tests passed`);
