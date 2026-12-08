const fs = require("node:fs");
const assert = require("node:assert/strict");

const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const appJs = fs.readFileSync(__dirname + "/app.js", "utf8");
const sw = fs.readFileSync(__dirname + "/sw.js", "utf8");

// Validate JS syntax in app.js, index.html, and sw.js
new Function(appJs);
for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) if(match[1].trim()) new Function(match[1]);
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

test("index.html stays under 420 KB budget after legacy hash compression", () => {
  const kb = Buffer.byteLength(html, "utf8") / 1024;
  assert(kb < 420, `Expected < 420 KB, got ${kb.toFixed(1)} KB`);
});

test("about page uses 3 distinct images (no repeated library-1.jpg)", () => {
  const about = section('<section class="page" id="page-about">', "</section>");
  const imgs = [...about.matchAll(/src=['"]([^'"]+)['"]/g)].map(m => m[1]);
  assert.equal(imgs.length, 3);
  assert.equal(new Set(imgs).size, 3);
});

test("sw.js caches quran-simple.txt in background rather than blocking CORE_ASSETS", () => {
  const a = sw.indexOf("const CORE_ASSETS =");
  const b = sw.indexOf("const BACKGROUND_ASSETS =", a);
  assert(a >= 0 && b > a, "Missing CORE_ASSETS/BACKGROUND_ASSETS in sw.js");
  const core = sw.slice(a, b);
  assert(!core.includes("quran-simple.txt"), "quran-simple.txt should not block CORE_ASSETS");
  const background = sw.slice(b, sw.indexOf("];", b) + 2);
  assert.match(background, /"quran-simple\.txt"/, "quran-simple.txt should be an optional background asset");
  assert.match(sw, /async\s+function\s+cacheBackgroundAssets\s*\(/);
  assert.match(sw, /\bfor\s*\(\s*const\s+path\s+of\s+BACKGROUND_ASSETS\s*\)/);
  assert.match(sw, /event\.data\?\.type\s*!==\s*"CACHE_BACKGROUND_ASSETS"/);
  assert.match(sw, /\bbackgroundCaching\s*=\s*cacheBackgroundAssets\s*\(/);
  assert.match(appJs, /postMessage\s*\(\s*\{\s*type:\s*"CACHE_BACKGROUND_ASSETS"\s*\}\s*\)/);
});

test("evening wird OCR repairs fix Quranic and dua typos", () => {
  const normSrc = section("    function normalizeWirdText(", "    const CORRECTED_DEFAULT_WIRD_MORNING =");
  const normalizeWirdText = new Function(`${normSrc}; return normalizeWirdText;`)();
  const sample = "فَاسَْعُونِ وَافْتََوا أَلَْ يَرَوْا وَاسْتُْنِي السَّمِيعُ { حُجَِّت تَْحمِــــلُنِ بِهِ إِلَ عِليِّين";
  const out = normalizeWirdText("evening", sample);
  assert(out.includes("فَاسْمَعُونِ"));
  assert(out.includes("وَافْتَرَوْا"));
  assert(out.includes("أَلَمْ يَرَوْا"));
  assert(out.includes("وَاسْتُرْنِي"));
  assert(!out.includes("{"));
  assert(out.includes("حُجَّتِي"));
  assert(out.includes("تَحْمِلُنِي بِهِ إِلَى عِلِّيِّين"));
});

test("addNightCount rolls over cleanly to a new cycle after 1,300,000", () => {
  const nightSrc = section("    function addNightCount(", "    function addCounterCount(");
  const NIGHT_NAMES = ["لا إله إلا الله","الله","هو","حي","واحد","عزيز","ودود","حق","قهار","قيوم","وهاب","مهيمن","باسط"];
  const state = {
    night: {
      nameIdx: 0,
      nameCounts: Object.fromEntries(NIGHT_NAMES.map(n => [n, 100000])),
      today: 0,
      min: 2000,
      target: 2000,
      cycles: 0
    }
  };
  const addNightCount = new Function(
    "state", "NIGHT_NAMES", "NAME_TARGET", "recordQuestProgress", "nightCheck", "checkOverTargetBonus", "toast", "fmt",
    `${nightSrc}; return addNightCount;`
  )(state, NIGHT_NAMES, 100000, (_, cb) => cb(), () => {}, () => {}, () => {}, n => String(n));
  addNightCount(10);
  assert.equal(state.night.cycles, 1);
  assert.equal(state.night.today, 10);
  assert.equal(state.night.nameCounts[NIGHT_NAMES[0]], 10);
});

test("weightMode supports both equal and fard50 modes", () => {
  const progSrc = section("    function quranWholeNumber(", "    function quranDailyStatus(") + section("    function resultPercent(", "    function matrixPctCalc(");
  const PRAYERS = [
    { id: "fajr", name: "الفجر", sunnah: [["قبلية", 2]] },
    { id: "dhuhr", name: "الظهر", sunnah: [["قبلية", 4], ["بعدية", 2]] },
    { id: "asr", name: "العصر", sunnah: [["قبلية", 4]] },
    { id: "maghrib", name: "المغرب", sunnah: [["بعدية", 2]] },
    { id: "isha", name: "العشاء", sunnah: [["بعدية", 2]] }
  ];
  const NAWAFIL = [["duha", "الضحى"], ["witr", "الوتر"], ["qiyam", "قيام الليل"]];
  const WARD_TITLES = { morning: "الورد الصباحي", evening: "الورد المسائي" };
  const state = {
    gam: { weightMode: "equal" },
    prayers: Object.fromEntries(PRAYERS.map(p => [p.id, { done: true, sunnahDone: {}, khatam: false }])),
    nawafil: { duha: false, witr: false, qiyam: false },
    wird: { morning: false, evening: false },
    counters: [{ id: "istighfar", name: "الاستغفار", count: 0, target: 100 }, { id: "salat", name: "الصلاة", count: 0, target: 100 }],
    night: { today: 0, target: 2000 },
    quran: { read: 0, readTarget: 5, mem: 0, memTarget: 5, rev: 0, revTarget: 5 },
    custom: []
  };
  const { progressParts } = new Function("PRAYERS", "NAWAFIL", "WARD_TITLES", "state", "actOff", "actOn", "secOn", "fmt", `${progSrc}; return {progressParts};`)(
    PRAYERS, NAWAFIL, WARD_TITLES, state, () => false, () => true, () => true, n => String(n)
  );
  assert.equal(progressParts().pct, 19); // 5 / 27 = 18.5% -> 19%
  state.gam.weightMode = "fard50";
  assert.equal(progressParts().pct, 50); // 5/5 fards = 50%
});

test("calcPrayerTimes computes accurate ordered times for Cairo, Makkah, and London", () => {
  const ptSrc = section("    const PRAYER_METHODS =", "    function formatMinutes12(");
  const calcPrayerTimes = new Function(`${ptSrc}; return calcPrayerTimes;`)();
  // Cairo Dec 1, 2026 (UTC+2)
  const cairo = calcPrayerTimes(new Date(2026, 11, 1), 30.0444, 31.2357, 2, "egypt", "shafii");
  assert(cairo.fajr < cairo.sunrise && cairo.sunrise < cairo.dhuhr && cairo.dhuhr < cairo.asr && cairo.asr < cairo.maghrib && cairo.maghrib < cairo.isha);
  assert(cairo.fajr >= 290 && cairo.fajr <= 315, `Cairo Fajr out of range: ${cairo.fajr}`); // ~5:01 AM
  assert(cairo.dhuhr >= 695 && cairo.dhuhr <= 725, `Cairo Dhuhr out of range: ${cairo.dhuhr}`); // ~11:44 AM
  assert(cairo.maghrib >= 1000 && cairo.maghrib <= 1030, `Cairo Maghrib out of range: ${cairo.maghrib}`); // ~4:55 PM
  // Makkah (UTC+3, Umm al-Qura: Isha = Maghrib + 90m)
  const makkah = calcPrayerTimes(new Date(2026, 11, 1), 21.4225, 39.8262, 3, "makkah", "shafii");
  assert.equal(makkah.isha - makkah.maghrib, 90);
  // London (UTC+0, MWL)
  const london = calcPrayerTimes(new Date(2026, 11, 1), 51.5072, -0.1276, 0, "mwl", "shafii");
  assert(london.fajr < london.sunrise && london.sunrise < london.dhuhr && london.dhuhr < london.asr && london.asr < london.maghrib && london.maghrib < london.isha);
});

test("reports use the same Quran reading goal as daily progress", () => {
  assert(appJs.includes('k === "read" ? quranReadingProgress(q).fraction'));
});

test("renderDhikrStats uses todayKey() rather than raw new Date()", () => {
  const dhikrSrc = section("    function renderDhikrStats(){", "    $(\"#dhikrPeriod\")");
  assert(dhikrSrc.includes("const range = reportDateRange(period, end);"));
  assert(!dhikrSrc.includes("new Date().getFullYear()"));
});

test("UI includes share backup button, Quran font size button, and tasbih undo button", () => {
  assert(html.includes('id="shareBackupBtn"'));
  assert(html.includes('id="quranReaderSize"'));
  assert(html.includes('id="tasbihMinus"'));
  assert(html.includes('id="weightModeSelect"'));
  assert(html.includes('id="ptCity"'));
});


test("page migration preserves old progress separately and leaves memorization and bookmarks intact", () => {
  const source = section("    function quranWholeNumber(", "    function quranDailyStatus(");
  const {migrateQuranUnit, quranReadAmount, quranEntryUnit} = new Function(
    source + ";return {migrateQuranUnit,quranReadAmount,quranEntryUnit};")();
  const q = {unit:"page", read:3, readTarget:6, mem:4, memTarget:8, rev:2, revTarget:4,
    positions:{1:3}, surahStatus:"partial"};
  migrateQuranUnit(q,"2026-12-03",false);
  assert.deepEqual([q.unit,q.read,q.mem,q.rev],["ayah",0,4,0]);
  assert.deepEqual(q.previousPages,{day:"2026-12-03",read:3,readTarget:6,rev:2,revTarget:4,surahStatus:"partial"});
  assert.equal(q.positions[1],3);
  q.read = 2;
  migrateQuranUnit(q,"2026-12-03",false);
  assert.equal(q.read,2);
  assert.equal(quranReadAmount({...q,readTarget:10,surahStatus:"done",surahVerses:3}),5);
  assert.equal(quranReadAmount({...q,read:5,surahStatus:"done",surahVerses:3}),8);
  assert.equal(quranEntryUnit({counted:true,key:"q_read"}),"صفحة");
  assert.equal(quranEntryUnit({counted:true,key:"q_read",unit:"ayah"}),"آية");
  assert.equal(quranEntryUnit({counted:true,key:"q_mem"}),"آية");
});

test("wird-texts.json is bundled in CORE_ASSETS and contains all formulas", () => {
  const coreBlock = sw.slice(sw.indexOf("const CORE_ASSETS ="), sw.indexOf("const BACKGROUND_ASSETS ="));
  assert(coreBlock.includes('"wird-texts.json"'), "wird-texts.json must be in CORE_ASSETS for offline first-load");
  const wt = JSON.parse(fs.readFileSync(__dirname + "/wird-texts.json", "utf8"));
  assert(typeof wt.morning === "string" && wt.morning.length > 5000);
  assert(typeof wt.evening === "string" && wt.evening.length > 5000);
  assert(typeof wt.fawatih === "string" && wt.fawatih.length > 200);
  assert(typeof wt.khatam === "string" && wt.khatam.length > 200);
});

console.log(`${passed} new feature & regression tests passed`);
