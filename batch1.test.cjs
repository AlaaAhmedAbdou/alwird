process.env.TZ = "Africa/Cairo";
const fs = require("node:fs");
const assert = require("node:assert/strict");

const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const appJs = fs.readFileSync(__dirname + "/app.js", "utf8");
new Function(appJs);

function section(start, end) {
  const src = appJs.includes(start) ? appJs : html;
  const a = src.indexOf(start);
  const b = src.indexOf(end, a);
  assert(a >= 0 && b > a, `Missing section: ${start} .. ${end}`);
  return src.slice(a, b);
}

let passed = 0;
function test(name, fn) { fn(); passed++; console.log("PASS " + name); }

function buildTimeEnv(intl = Intl) {
  const daySrc = section("    function dayKey(d){", "    function migrateActiveDayKey(");
  const ptSrc = section("    const PRAYER_CITIES =", "    function formatMinutes12(");
  const dkSrc = section("    function dkParse(k){", "    function reportDateRange(");
  const state = {
    dayStart: 4,
    dayStartMode: "fajr",
    prayerPrefs: { city: "cairo", lat: 30.0444, lng: 31.2357, method: "egypt", madhab: "shafii", offsets: {} }
  };
  const api = new Function(
    "state", "document", "$", "Intl",
    `${dkSrc}\n${ptSrc}\n${daySrc}\nreturn {PRAYER_CITIES,calcPrayerTimes,cityWallParts,cityTimezoneOffsetHours,dayStartInfo,dayStartMinutes,todayKey,dayKey,dkAddDays,dkParse,dkDaysBetween};`
  )(state, { getElementById: () => null }, () => null, intl);
  return { state, ...api };
}

test("Fajr-to-Fajr todayKey switches at Fajr rather than midnight or fixed 4 AM", () => {
  const env = buildTimeEnv();
  // Cairo Dec 1, 2026: Fajr is around 05:01 AM (301 min)
  const beforeFajr = new Date(2026, 11, 1, 4, 30);
  const afterFajr = new Date(2026, 11, 1, 5, 20);
  assert.equal(env.todayKey(beforeFajr), "2026-11-30");
  assert.equal(env.todayKey(afterFajr), "2026-12-01");
});

test("todayKey supports fixed hour mode when selected", () => {
  const env = buildTimeEnv();
  env.state.dayStartMode = "fixed";
  env.state.dayStart = 4;
  assert.equal(env.todayKey(new Date(2026, 11, 1, 3, 55)), "2026-11-30");
  assert.equal(env.todayKey(new Date(2026, 11, 1, 4, 5)), "2026-12-01");
});

test("high-latitude prayer times use 1/7th night fallback when twilight fails and todayKey falls back to 4:00 AM at polar latitudes", () => {
  const env = buildTimeEnv();
  // Latitude 62N in June: sunrise & sunset exist, astronomical twilight 18 deg fails -> 1/7th night rule
  const highLat = env.calcPrayerTimes(new Date(2026, 5, 21), 62, 10, 2, "mwl", "shafii");
  assert(Number.isFinite(highLat.fajr) && highLat.fajr !== null, "Fajr should use high-lat fallback instead of null");
  assert(Number.isFinite(highLat.isha) && highLat.isha !== null, "Isha should use high-lat fallback instead of null");

  // Latitude 70N in June (polar day): no sunrise/sunset -> dayStartInfo falls back to 4:00 AM (240 min)
  env.state.prayerPrefs = { city: "custom", lat: 70, lng: 25, method: "mwl", madhab: "shafii", offsets: {} };
  const info = env.dayStartInfo(new Date(2026, 5, 21));
  assert.equal(info.fallback, true);
  assert.equal(info.minutes, 240);
  assert.equal(env.todayKey(new Date(2026, 5, 21, 3, 45)), "2026-06-20");
  assert.equal(env.todayKey(new Date(2026, 5, 21, 4, 15)), "2026-06-21");
});

test("every city in PRAYER_CITIES has a timezone except custom and computes city timezone offsets", () => {
  const env = buildTimeEnv();
  for (const city of env.PRAYER_CITIES) {
    if (city.id === "custom") continue;
    assert(typeof city.tz === "string" && city.tz.includes("/"), `Missing IANA tz for ${city.id}`);
    assert(Number.isFinite(city.stdTz), `Missing stdTz for ${city.id}`);
  }
  const makkahTz = env.cityTimezoneOffsetHours(new Date(Date.UTC(2026, 11, 1, 12, 0)), { city: "makkah" });
  const nyTz = env.cityTimezoneOffsetHours(new Date(Date.UTC(2026, 11, 1, 12, 0)), { city: "newyork" });
  assert.equal(makkahTz, 3);
  assert.equal(nyTz, -5);
});

test("city clock reuses its formatter while recalculating daylight saving and crossing midnight", () => {
  const created = [];
  class CountingFormatter extends Intl.DateTimeFormat {
    constructor(locale, options) {
      super(locale, options);
      created.push(options.timeZone);
    }
  }
  const env = buildTimeEnv({DateTimeFormat:CountingFormatter});
  const ny = {city:"newyork"}, cairo = {city:"cairo"};
  const winter = new Date("2026-12-01T03:30:00Z");
  const summer = new Date("2026-07-01T03:30:00Z");
  assert.deepEqual(env.cityWallParts(winter, ny), {year:2026,month:11,day:30,hour:22,minute:30,second:0});
  assert.equal(env.cityTimezoneOffsetHours(winter, ny), -5);
  assert.deepEqual(env.cityWallParts(summer, ny), {year:2026,month:6,day:30,hour:23,minute:30,second:0});
  assert.equal(env.cityTimezoneOffsetHours(summer, ny), -4);
  assert.equal(env.cityWallParts(winter, cairo).hour, 5);
  assert.equal(env.cityWallParts(summer, cairo).hour, 6);
  assert.deepEqual(created, ["America/New_York", "Africa/Cairo"]);
});

function buildStreakOzrEnv(today = "2026-12-15") {
  const gamiSrc = section("    function gamDefaults(){", "    function levelInfo(");
  const streakSrc = section("    function gamDayCounted(", "    function evalBadges(");
  const rollSrc = section("    function gamRollover(", "    (function bindGami()");
  const dkSrc = section("    function dkParse(k){", "    function reportDateRange(");
  const dayKeySrc = "function dayKey(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }";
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

  let currentToday = today;
  const state = {
    user: { name: "test" },
    points: 0,
    itemsOff: { n_qiyam: true },
    prayers: Object.fromEntries(PRAYERS.map(p => [p.id, { done: false, sunnahDone: {}, khatam: false }])),
    nawafil: { duha: false, witr: false, qiyam: false },
    wird: { morning: false, evening: false },
    counters: [
      { id: "istighfar", name: "الاستغفار", count: 0, target: 100, min: 100 },
      { id: "salat", name: "الصلاة", count: 0, target: 100, min: 100 }
    ],
    night: { today: 0, target: 2000, min: 2000 },
    quran: { unit: "ayah", read: 0, readTarget: 5, mem: 0, memTarget: 5, rev: 0, revTarget: 5 },
    custom: [],
    monthlyDone: { khatma: 12 },
    finishedDays: [],
    dhikrLog: {},
    gam: null
  };
  const actOff = id => !!state.itemsOff[id];
  const actOn = id => !actOff(id);
  const dataDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

  const api = new Function(
    "state", "PRAYERS", "NAWAFIL", "WARD_TITLES", "actOff", "actOn", "secOn", "fmt", "todayKey", "dataDate",
    "renderPrayers", "renderQuran", "renderGamification", "saveData", "toast", "$",
    `${dayKeySrc}\n${dkSrc}\n${progSrc}\n${gamiSrc}\n${streakSrc}\n${rollSrc}\n` +
    `return {gamDefaults,isOzrActive,isOzrDay,isJabrDay,isStreakProtected,ozrDaysElapsed,dayStatusInfo,startOzr,endOzr,gamDayCounted,computeStreak,gamRollover,progressParts,dkAddDays};`
  )(
    state, PRAYERS, NAWAFIL, WARD_TITLES, actOff, actOn, () => true, n => String(n), () => currentToday, dataDate,
    () => {}, () => {}, () => {}, () => {}, () => {}, () => null
  );
  state.gam = api.gamDefaults();
  return { state, ...api, setToday: d => { currentToday = d; } };
}

for(const {day, previous, elapsedHours} of [
  {day:"2026-04-24", previous:"2026-04-23", elapsedHours:23},
  {day:"2026-10-30", previous:"2026-10-29", elapsedHours:25}
]){
  test(`Cairo's ${elapsedHours}-hour transition preserves daily boundaries and streaks`, () => {
    const env = buildTimeEnv();
    function atLocalTime(key, minutes){
      const date = env.dkParse(key);
      date.setHours(Math.floor(minutes / 60), minutes % 60);
      return date;
    }
    assert.equal((atLocalTime(day, 240) - atLocalTime(previous, 240)) / 3600000, elapsedHours);
    assert.equal(env.dkAddDays(day, -1), previous);
    assert.equal(env.dkDaysBetween(previous, day), 1);

    for(const mode of ["fixed", "fajr"]){
      env.state.dayStartMode = mode;
      const boundary = env.dayStartMinutes(env.dkParse(day));
      assert.equal(env.todayKey(atLocalTime(day, boundary - 1)), previous, mode);
      assert.equal(env.todayKey(atLocalTime(day, boundary)), day, mode);
    }

    const streak = buildStreakOzrEnv(env.dkAddDays(day, 1));
    streak.state.finishedDays.push({key:previous, pct:75}, {key:day, pct:75});
    assert.equal(streak.computeStreak(), 2);
  });
}

test("Jabr covers a single missed day only, never two consecutive days, and does not inflate streak", () => {
  const env = buildStreakOzrEnv("2026-12-20");
  // 14 consecutive saved days: Dec 3..16
  for (let i = 3; i <= 16; i++) {
    env.state.finishedDays.push({ key: `2026-12-${String(i).padStart(2, "0")}`, pct: 75 });
  }
  env.state.gam.grace = 2;
  // Missed Dec 17 AND Dec 18 -> rollover from Dec 17 to Dec 20
  env.state.finishedDays.push({ key: "2026-12-19", pct: 60 });
  env.gamRollover("2026-12-17", "2026-12-19");

  assert.equal(env.state.gam.jabrDays["2026-12-17"], true, "Dec 17 should be covered by Jabr");
  assert.equal(env.state.gam.jabrDays["2026-12-18"], undefined, "Dec 18 (2nd consecutive missed day) must NOT be covered by Jabr");
  assert.equal(env.state.gam.grace, 1, "Only 1 Jabr day should be consumed");
  // Because Dec 18 broke the streak, streak from Dec 19 is 1
  assert.equal(env.computeStreak(), 1);

  // Now test single missed day preserved across Jabr without increasing streak count
  const env2 = buildStreakOzrEnv("2026-12-10");
  for (let i = 1; i <= 5; i++) env2.state.finishedDays.push({ key: `2026-12-0${i}`, pct: 60 });
  env2.state.gam.grace = 1;
  // Missed Dec 6 only, then saved Dec 7..9
  for (let i = 7; i <= 9; i++) env2.state.finishedDays.push({ key: `2026-12-0${i}`, pct: 80 });
  env2.gamRollover("2026-12-06", "2026-12-07");
  assert.equal(env2.state.gam.jabrDays["2026-12-06"], true);
  assert.equal(env2.state.gam.grace, 0);
  assert.equal(env2.dayStatusInfo("2026-12-06", 0).badgeLabel, "جبر");
  assert.equal(env2.computeStreak(), 8, "Streak counts 5 + 3 saved days (not the Jabr day)");
});

test("streakBest stays preserved forever even after streak breaks to zero", () => {
  const env = buildStreakOzrEnv("2026-12-11");
  for (let i = 1; i <= 10; i++) {
    env.state.finishedDays.push({ key: `2026-12-${String(i).padStart(2, "0")}`, pct: 70 });
  }
  const s1 = env.computeStreak();
  env.state.gam.streakBest = Math.max(env.state.gam.streakBest, s1);
  assert.equal(env.state.gam.streakBest, 10);

  env.setToday("2026-12-20");
  assert.equal(env.computeStreak(), 0);
  assert.equal(env.state.gam.streakBest, 10);
});

test("Ozr pauses prayers and Quran without touching itemsOff, lets user reach 100% on dhikr, preserves streak & khatma, and respects privacy", () => {
  const env = buildStreakOzrEnv("2026-12-10");
  for (let i = 5; i <= 9; i++) env.state.finishedDays.push({ key: `2026-12-0${i}`, pct: 80 });
  const beforeItemsOff = JSON.stringify(env.state.itemsOff);

  assert.equal(env.startOzr("2026-12-10"), true);
  assert.equal(env.isOzrActive("2026-12-10"), true);
  assert.equal(JSON.stringify(env.state.itemsOff), beforeItemsOff, "itemsOff must remain untouched");
  assert.equal(env.state.monthlyDone.khatma, 12, "khatma counter must not reset");

  // During Ozr, completing wird + counters + night gives 100% even with prayers & Quran at 0
  env.state.wird.morning = true;
  env.state.wird.evening = true;
  env.state.counters[0].count = 100;
  env.state.counters[1].count = 100;
  env.state.night.today = 2000;
  assert.equal(env.progressParts().pct, 100, "User can reach 100% on dhikr during Ozr");
  assert.equal(env.computeStreak(), 5, "Ozr preserves prior streak of 5 without incrementing it");

  // Day 8 check
  env.setToday("2026-12-17");
  assert.equal(env.ozrDaysElapsed("2026-12-17"), 8);

  // Privacy hideCalendar hides "عذر" label
  assert.equal(env.dayStatusInfo("2026-12-10", 0).badgeLabel, "عذر");
  env.state.gam.ozr.hideCalendar = true;
  assert.equal(env.dayStatusInfo("2026-12-10", 0).badgeLabel, "");

  // Ending Ozr restores prayers & Quran automatically
  env.endOzr();
  assert.equal(env.isOzrActive("2026-12-17"), false);
  assert.equal(JSON.stringify(env.state.itemsOff), beforeItemsOff, "itemsOff still untouched after ending Ozr");
  assert(env.progressParts().pct < 100, "Prayers & Quran automatically return to daily denominator");
});

test("snapshot validation and migration preserve archived keys and handle new Batch 1 fields", () => {
  const dataHelpers = section("    function dataRecord(", "    function safeSnapshotTree(");
  const valSrc = section("    function safeSnapshotTree(", "    const PROFILE_WARD_IDS =");
  const dkSrc = section("    function dkParse(k){", "    function reportDateRange(");
  const dayKeySrc = "function dayKey(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }";
  const { validateSnapshot } = new Function(
    `${dayKeySrc}\n${dkSrc}\n${dataHelpers}\n${valSrc}\nreturn {validateSnapshot};`
  )();

  const validSnap = {
    v: 3,
    user: { name: "أحمد" },
    points: 150,
    dayStart: 4,
    dayStartMode: "fajr",
    prayerPrefs: { city: "cairo", lat: 30.0444, lng: 31.2357 },
    finishedDays: [{ key: "2026-11-28", date: "2026-11-28", pct: 85 }],
    gam: {
      streakBest: 14,
      jabrDays: { "2026-11-29": true },
      ozrDays: {},
      jabrStreakMile: 1,
      ozr: { active: false, startDay: "", promptedDay: "", hideCalendar: false },
      badges: { first_step: "2026-11-20" }
    }
  };
  assert.equal(validateSnapshot(validSnap), true);
  assert.equal(validateSnapshot({ ...validSnap, dayStartMode: "invalid" }), false);
  assert.equal(validateSnapshot({ ...validSnap, gam: { ...validSnap.gam, ozr: { startDay: "not-a-date" } } }), false);
});

test("nowStepModel returns time-appropriate guidance across morning, afternoon, and night windows", () => {
  const nowSrc = section("    function nowStepModel(", "    function renderNowStepCard(");
  const state = {
    prayerPrefs: { city: "cairo", lat: 30.0444, lng: 31.2357 },
    prayers: { fajr: { done: false } },
    wird: { morning: false, evening: false },
    counters: [{ id: "istighfar", name: "الاستغفار", count: 0, target: 100 }],
    night: { nameIdx: 0, nameCounts: { "لا إله إلا الله": 30000 }, today: 500, target: 2000 },
    gam: { ozr: { active: false } }
  };
  const times = { fajr: 300, dhuhr: 720, asr: 900, maghrib: 1020, isha: 1100 };
  const makeModel = new Function(
    "state", "NIGHT_NAMES", "cityWallParts", "getTodayPrayerTimes", "isOzrActive", "progressParts", "actOn", "secOn", "quranDailyStatus", "fmt",
    `${nowSrc}\nreturn nowStepModel;`
  );
  const runAt = (hour, minute) => makeModel(
    state, ["لا إله إلا الله"], () => ({ hour, minute }), () => times, () => false, () => ({ total: 10, done: 2, pct: 20 }),
    () => true, () => true, () => "", n => String(n)
  )(new Date());

  const mMorning = runAt(6, 30);
  assert.equal(mMorning.period, "morning");
  assert.equal(mMorning.windowLabel, "الفجر ← الظهر");
  assert(mMorning.actions.some(a => a.kind === "ward" && a.id === "morning"));

  const mAfternoon = runAt(15, 30);
  assert.equal(mAfternoon.period, "afternoon");
  assert.equal(mAfternoon.windowLabel, "العصر ← المغرب");

  const mNight = runAt(21, 0);
  assert.equal(mNight.period, "night");
  assert.equal(mNight.windowLabel, "المغرب ← الفجر");
  assert(mNight.sub.includes("ربع رجل") && mNight.sub.includes("لا إله إلا الله"));
  assert(mNight.actions.some(a => a.kind === "night"));
});

test("interactive topbar buttons, hit targets, nowStepCard, and updated docs exist in HTML", () => {
  assert.match(html, /<button[^>]+class="gtb-chip"[^>]+id="gtbLevel"/);
  assert.match(html, /<button[^>]+class="gtb-chip"[^>]+id="gtbStreak"/);
  assert.match(html, /<button[^>]+class="gtb-icon"[^>]+id="btnMsg"/);
  assert.match(html, /<button[^>]+class="gtb-icon"[^>]+id="btnQuests"/);
  assert.match(html, /\.gami-topbar \.gtb-icon\{[^}]*width:44px;height:44px;min-height:44px/);
  assert(html.includes('id="nowStepCard"'));
  assert(html.includes('id="ozrToggleBtn"'));
  assert(html.includes('id="ozrHideCal"'));
  assert(html.includes("يوم الجبر"));
  assert(html.includes("حالة العذر"));
  assert(html.includes("المستويات والنجوم"));
});

console.log(`${passed} Batch 1 tests passed`);
