const fs = require("node:fs");
const assert = require("node:assert/strict");

const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const appJs = fs.readFileSync(__dirname + "/app.js", "utf8");
new Function(appJs);

function section(start, end) {
  const a = appJs.indexOf(start);
  const b = appJs.indexOf(end, a);
  assert(a >= 0 && b > a, `Missing source section: ${start}`);
  return appJs.slice(a, b);
}

const prayerSource = section("    function quranWholeNumber(", "    function quranDailyStatus(") + section("    function resultPercent(", "    function matrixPctCalc(");
const PRAYERS = [
  { id: "fajr", name: "الفجر", sunnah: [["قبلية", 2]] },
  { id: "dhuhr", name: "الظهر", sunnah: [["قبلية", 4], ["بعدية", 2]] },
  { id: "asr", name: "العصر", sunnah: [["قبلية", 4]] },
  { id: "maghrib", name: "المغرب", sunnah: [["بعدية", 2]] },
  { id: "isha", name: "العشاء", sunnah: [["بعدية", 2]] }
];
const NAWAFIL = [["duha", "الضحى"], ["witr", "الوتر"], ["qiyam", "قيام الليل"]];
const WARD_TITLES = { morning: "الورد الصباحي", evening: "الورد المسائي" };

function progressFixture(disabled = []) {
  const off = new Set(disabled);
  const state = {
    prayers: Object.fromEntries(PRAYERS.map(p => [p.id, { done: false, sunnahDone: {}, khatam: false }])),
    nawafil: { duha: false, witr: false, qiyam: false },
    wird: { morning: false, evening: false },
    counters: [
      { id: "istighfar", name: "الاستغفار", count: 0, target: 100 },
      { id: "salat", name: "الصلاة على النبي ﷺ", count: 0, target: 100 }
    ],
    night: { today: 0, target: 2000 }, quran: { read: 0, readTarget: 5, mem: 0, memTarget: 5, rev: 0, revTarget: 5 },
    custom: []
  };
  const api = new Function("PRAYERS", "NAWAFIL", "WARD_TITLES", "state", "actOff", "actOn", "secOn", "fmt", `${prayerSource}; return {progressParts,resultPercent};`)(
    PRAYERS, NAWAFIL, WARD_TITLES, state, id => off.has(id), id => !off.has(id), () => !off.has("quran"), n => String(n)
  );
  return { state, ...api };
}

const reportWorkSource = section("    function quranGoalText(", "    function quranEntryUnit(") + section("    function reportWorkDay(", "    function renderSingleWorkReport(");
const singleRenderSource = section("    function renderSingleWorkReport(", "    function renderCompareWorkReport(");
const compareRenderSource = section("    function renderCompareWorkReport(", "    function renderReports()");
const reportApiFactory = new Function("state", "todayKey", "wardDayStatus", "progressParts", "dkParse", "dkDaysBetween", "dkAddDays", "fmt", "esc", `${reportWorkSource}; return {reportWorkDay,reportRangeDays,reportStateRow,reportSummaryCounts,REPORT_STATUS_LABELS};`);
const normalizeWirdSource = section("    function normalizeWirdText(", "    const CORRECTED_DEFAULT_WIRD_MORNING =");
const normalizeWirdText = new Function(`${normalizeWirdSource}; return normalizeWirdText;`)();
function reportFixture({ today = "2026-12-01", days = {}, wards = {} } = {}) {
  const state = { finishedDays: Object.entries(days).map(([key, entries]) => ({ key, pct: 0, entries })) };
  const parse = key => new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, Number(key.slice(8, 10)));
  const keyOf = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const add = (key, n) => { const date = parse(key); date.setDate(date.getDate() + n); return keyOf(date); };
  const api = reportApiFactory(state, () => today, (day, kind) => wards[day]?.[kind] || "", () => [], parse,
    (a, b) => Math.round((parse(b) - parse(a)) / 86400000), add, n => String(n), s => String(s));
  return { state, ...api, addDays: add };
}

const rewardSource = section("    function rewardDayTotals()", "    function rewardPeriodForDeed(");
const bonusSource = section("    const BONUS_MAX_TIERS =", "    function renderPrayers(");
function rewardFixture() {
  let today = "2026-12-01";
  const state = { user: { name: "test" }, points: 20, gam: { ledger: {}, rewardAmounts: {}, rewardLog: [], rewardDayTotals: {} } };
  const rewardLedger = () => state.gam.ledger;
  const periodKey = (period, day = today) => period === "day" ? day : period === "week" ? "week:" + day : "month:" + day.slice(0, 7);
  const funcs = new Function("state", "todayKey", "dkAddDays", "rewardLedger", "rewardPeriodKey", "saveDataSoon", "renderGamification", "toast", "$", "fmt", "dataDate", "rememberHighestLevel", `${rewardSource}; return {rewardDayTotals,rewardLogPush,rewardLogDay,rewardPointsToday,hasReward,awardOnce,syncCompletionReward};`)(
    state, () => today, (day, n) => day, rewardLedger, periodKey, () => {}, () => {}, () => {}, () => ({ textContent: "" }), n => String(n), value => /^\d{4}-\d{2}-\d{2}$/.test(value), () => {}
  );
  return { state, ...funcs, setDay: day => { today = day; } };
}
function bonusFixture() {
  const state = { user: { name: "test" }, points: 0, gam: { hits: {}, ledger: {} }, paid: new Set() };
  const today = "2026-12-01";
  const awardOnce = (id, period, points) => {
    if(state.paid.has(id)) return false;
    state.paid.add(id); state.points += points; return true;
  };
  const hasReward = id => state.paid.has(id);
  const onCounterTargetHit = counter => { state.gam.hits[counter.id] = today; };
  const api = new Function("state", "todayKey", "hasReward", "awardOnce", "onCounterTargetHit", "toast", "fmt", `${bonusSource}; return {bonusTiersEarned,checkOverTargetBonus,counterCheck,nightCheck};`)(
    state, () => today, hasReward, awardOnce, onCounterTargetHit, () => {}, n => String(n)
  );
  return { state, ...api };
}

let passed = 0;
function test(name, run) { run(); passed++; console.log("PASS " + name); }

test("default daily plan has 27 equal-weight items", () => {
  const f = progressFixture();
  assert.equal(f.progressParts().total, 27);
});
test("points reports show the calendar week or month through today and keep gaps separate from zero", () => {
  const source = section("    function pointsReportModel(", "    function renderPointsReport(");
  const plus = (key,n) => new Date(Date.parse(key) + n * 86400000).toISOString().slice(0,10);
  const between = (a,b) => (Date.parse(b) - Date.parse(a)) / 86400000;
  const parse = key => new Date(Number(key.slice(0,4)),Number(key.slice(5,7))-1,Number(key.slice(8,10)));
  const build = new Function("dkParse","dkAddDays","dkDaysBetween",source + ";return pointsReportModel;")(parse,plus,between);
  const report = build("2026-12-07", "monthly", {
    "2026-11-30":40,"2026-12-01":12,"2026-12-02":0,"2026-12-04":-5,"2026-12-07":5,"2026-12-08":40
  });
  assert.deepEqual(report.days.map(day => day.points),[12,0,null,0,null,null,5]);
  assert.deepEqual([report.todayPoints,report.total,report.average,report.recorded],[5,17,4.25,4]);
  assert.equal(build("2026-02-01", "monthly", {}).days.length,1);
  assert.equal(build("2026-02-01", "monthly", {}).todayPoints,0);
  assert.equal(build("2026-01-31", "monthly", {}).days.length,31);
  const week = build("2026-12-02", "weekly", {"2026-11-27":99,"2026-11-29":30,"2026-11-30":10,"2026-12-02":8});
  assert.deepEqual(week.days,[{day:"2026-11-28",points:null},{day:"2026-11-29",points:30},{day:"2026-11-30",points:10},{day:"2026-12-01",points:null},{day:"2026-12-02",points:8}]);
  assert.deepEqual([week.total,week.average],[48,16]);
  assert.equal(build("2026-12-05", "weekly", {}).days.length,1);
  assert.equal(build("2026-12-11", "weekly", {}).days.length,7);
});
test("combined Quran goals stay one work and show both counts in the report", () => {
  const f = progressFixture();
  Object.assign(f.state.quran,{unit:"ayah",readMode:"both",readTarget:10,dailySurahs:[1,112],surahProgress:{1:{status:"done",verses:7}}});
  const entries = [];
  assert.equal(f.progressParts(null,entries).total,27);
  const q = entries.filter(e=>e.key==="q_read");
  assert.equal(q.length,1);
  assert.equal(q[0].value,.6);
  const report = reportFixture({days:{"2026-11-30":q}});
  const work = {key:"q_read",wardKey:"quran"};
  assert.equal(report.reportWorkDay("2026-11-30",work).status,"partial");
  assert.match(report.reportStateRow("2026-11-30",work),/1 من 2 سورة · 7 من 10 آيات/);
});
test("a counter contributes proportional progress and is capped at its target", () => {
  const f = progressFixture(["p_fajr", "p_dhuhr", "p_asr", "p_maghrib", "p_isha", "n_duha", "n_witr", "n_qiyam", "w_morning", "w_evening", "c_salat", "night", "quran"]);
  f.state.counters[0].count = 50;
  assert.deepEqual((( {done,total,pct} ) => ({done,total,pct}))(f.progressParts()), { done: 0.5, total: 1, pct: 50 });
  f.state.counters[0].count = 180;
  assert.equal(f.progressParts().pct, 100);
});
test("disabled categories leave the denominator and empty selection stays at zero", () => {
  const f = progressFixture(["p_fajr", "p_dhuhr", "p_asr", "p_maghrib", "p_isha", "n_duha", "n_witr", "n_qiyam", "w_morning", "w_evening", "c_istighfar", "c_salat", "night", "quran"]);
  assert.deepEqual(f.progressParts(), { total: 0, done: 0, pct: 0 });
});
test("progress entries have stable keys for prayer and wird rows", () => {
  const f = progressFixture();
  const entries = [];
  f.progressParts(null, entries);
  assert(entries.some(entry => entry.key === "p_fajr_fard" && entry.label === "فرض الفجر"));
  assert(entries.some(entry => entry.key === "p_fajr_sunnah_0"));
  assert(entries.some(entry => entry.key === "w_evening"));
  assert(entries.every(entry => Number.isFinite(entry.value) && entry.target > 0));
});
test("percentage rounds normally but does not show 100 until all work is complete", () => {
  const f = progressFixture();
  assert.equal(f.resultPercent(1, 3), 33);
  assert.equal(f.resultPercent(99.5, 100), 99);
  assert.equal(f.resultPercent(0, 0), 0);
});

const fard = { key: "p_fajr_fard", label: "فرض الفجر", value: 1, target: 1, counted: false };
const missedFard = { ...fard, value: 0 };
const work = { key: fard.key, label: fard.label };
test("single-work report distinguishes done, missed, and unavailable days", () => {
  const f = reportFixture({ days: { "2026-11-29": [fard], "2026-11-30": [missedFard], "2026-11-28": [] } });
  assert.equal(f.reportWorkDay("2026-11-29", work).status, "done");
  assert.equal(f.reportWorkDay("2026-11-30", work).status, "missed");
  assert.equal(f.reportWorkDay("2026-11-28", work), null);
  assert.equal(f.reportWorkDay("2026-11-27", work), null);
});
test("no unrecorded current day is mistaken for a missed work", () => {
  const f = reportFixture({ today: "2026-12-01" });
  assert.equal(f.reportWorkDay("2026-12-01", work), null);
});
test("prayer group summarizes equal-weight components and preserves their detail", () => {
  const f = reportFixture({ days: { "2026-11-30": [fard, { key: "p_fajr_sunnah_0", label: "سنة الفجر قبلية", value: 0, target: 1, counted: false }, { key: "p_fajr_khatam", label: "ختام الفجر", value: 1, target: 1, counted: false }] } });
  const result = f.reportWorkDay("2026-11-30", { key: "prayer_fajr", children: [
    { key: "p_fajr_fard", label: "فرض الفجر" }, { key: "p_fajr_sunnah_0", label: "سنة الفجر قبلية" }, { key: "p_fajr_khatam", label: "ختام الفجر" }
  ] });
  assert.equal(result.status, "partial");
  assert.equal(result.value, 2);
  assert.equal(result.target, 3);
});
test("partial wird history is not reported as missed", () => {
  const f = reportFixture({ wards: { "2026-11-30": { evening: "partial" } } });
  assert.equal(f.reportWorkDay("2026-11-30", { key: "w_evening", label: "الورد المسائي", wardKey: "evening" }).status, "partial");
});
test("date ranges are inclusive, reject future or reversed dates, and cap at one year", () => {
  const f = reportFixture({ today: "2026-12-01" });
  assert.equal(f.reportRangeDays("2026-11-29", "2026-12-01").length, 3);
  assert.equal(f.reportRangeDays("2026-12-01", "2026-11-29"), null);
  assert.equal(f.reportRangeDays("2026-12-01", "2026-12-02"), null);
  assert.equal(f.reportRangeDays("2025-11-30", "2026-12-01").error !== undefined, true);
});
test("period comparison counts unknown days separately and computes completion over known days", () => {
  const f = reportFixture({ days: { "2026-11-29": [fard], "2026-11-30": [missedFard] } });
  assert.deepEqual(f.reportSummaryCounts(["2026-11-29", "2026-11-30", "2026-12-01"], work), {
    done: 1, partial: 0, missed: 1, unknown: 1, known: 2, rate: 50
  });
});

test("daily points grant once and rollback removes the paid points", () => {
  const f = rewardFixture();
  assert.equal(f.awardOnce("p:fajr", "day", 5, "فرض الفجر"), true);
  assert.equal(f.awardOnce("p:fajr", "day", 5, "فرض الفجر"), false);
  assert.equal(f.state.points, 25);
  assert.equal(f.rewardPointsToday(), 5);
  f.syncCompletionReward(false, "p:fajr", "day", 5, "فرض الفجر");
  assert.equal(f.state.points, 20);
  assert.equal(f.rewardPointsToday(), 0);
});
test("correction can be repeated without accumulating points", () => {
  const f = rewardFixture();
  f.awardOnce("c:salat", "day", 5, "هدف الصلاة على النبي");
  f.syncCompletionReward(false, "c:salat", "day", 5, "هدف الصلاة على النبي");
  f.awardOnce("c:salat", "day", 5, "هدف الصلاة على النبي");
  f.syncCompletionReward(false, "c:salat", "day", 5, "هدف الصلاة على النبي");
  assert.equal(f.state.points, 20);
  assert.equal(f.rewardPointsToday(), 0);
});
test("daily reward can be earned once again on the next registration day", () => {
  const f = rewardFixture();
  assert(f.awardOnce("p:fajr", "day", 5, "فرض الفجر"));
  f.setDay("2026-12-02");
  assert(f.awardOnce("p:fajr", "day", 5, "فرض الفجر"));
  assert.equal(f.state.points, 30);
});
test("over-target bonus starts after the target and stops at three tiers", () => {
  const f = bonusFixture();
  assert.equal(f.bonusTiersEarned(100, 100, 100), 0);
  assert.equal(f.checkOverTargetBonus("c:salat", "الصلاة على النبي", 100, 100, 100), 0);
  assert.equal(f.checkOverTargetBonus("c:salat", "الصلاة على النبي", 500, 100, 100), 3);
  assert.equal(f.checkOverTargetBonus("c:salat", "الصلاة على النبي", 500, 100, 100), 0);
  assert.equal(f.state.points, 3);
});
test("counter and night goals award five points only when the target is reached", () => {
  const f = bonusFixture();
  f.counterCheck({ id: "salat", name: "الصلاة على النبي", count: 99, target: 100 });
  assert.equal(f.state.points, 0);
  f.counterCheck({ id: "salat", name: "الصلاة على النبي", count: 100, target: 100 });
  f.counterCheck({ id: "salat", name: "الصلاة على النبي", count: 100, target: 100 });
  assert.equal(f.state.points, 5);
  f.state.night = { today: 1999, target: 2000 };
  f.nightCheck();
  assert.equal(f.state.points, 5);
  f.state.night.today = 2000;
  f.nightCheck();
  f.nightCheck();
  assert.equal(f.state.points, 10);
});

test("single-work report renders statuses and day-detail controls", () => {
  const f = reportFixture({ days: { "2026-11-30": [fard], "2026-11-29": [missedFard] } });
  const elements = {
    singleReportFrom: { value: "2026-11-29" }, singleReportTo: { value: "2026-12-01" },
    singleWorkSelect: { value: fard.key }, singleReportSummary: { innerHTML: "" }, singleReportDays: { innerHTML: "" },
    singleWorkDaysDetails: { open: false }
  };
  const render = new Function("$", "todayKey", "reportWorkForKey", "reportRangeDays", "reportSummaryCounts", "reportStateRow", "fmt", "esc", singleRenderSource + "return renderSingleWorkReport;")(
    selector => elements[selector.slice(1)], () => "2026-12-01", key => key === fard.key ? work : null,
    f.reportRangeDays, f.reportSummaryCounts, f.reportStateRow, n => String(n), s => String(s)
  );
  render();
  assert.match(elements.singleReportSummary.innerHTML, /أيام مكتملة/);
  assert.match(elements.singleReportSummary.innerHTML, /بلا بيانات/);
  assert.equal(elements.singleReportDays.innerHTML, "");
  elements.singleWorkDaysDetails.open = true;
  render();
  assert.match(elements.singleReportDays.innerHTML, /data-report-day="2026-11-29"/);
  assert.match(elements.singleReportDays.innerHTML, /data-status="missed"/);
  assert.match(elements.singleReportDays.innerHTML, /data-status="unknown"/);
});
test("period comparison rejects unequal ranges and requires half-period data coverage", () => {
  const days = {};
  for (let offset = 0; offset < 14; offset++) {
    const date = new Date(2026, 10, 18 + offset);
    const day = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
    days[day] = [fard];
  }
  const f = reportFixture({ days });
  const elements = {
    singleWorkSelect: { value: fard.key }, compareFromA: { value: "2026-11-18" }, compareToA: { value: "2026-11-24" },
    compareFromB: { value: "2026-11-25" }, compareToB: { value: "2026-12-01" }, compareReportResult: { innerHTML: "" }
  };
  const render = new Function("$", "todayKey", "dkAddDays", "reportWorkForKey", "reportRangeDays", "reportSummaryCounts", "reportStateRow", "dkParse", "fmt", "esc", compareRenderSource + "return renderCompareWorkReport;")(
    selector => elements[selector.slice(1)], () => "2026-12-01", f.addDays, key => key === fard.key ? work : null,
    f.reportRangeDays, f.reportSummaryCounts, f.reportStateRow,
    key => new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, Number(key.slice(8, 10))), n => String(n), s => String(s)
  );
  elements.compareToB.value = "2026-11-30";
  render();
  assert.match(elements.compareReportResult.innerHTML, /نفس الطول/);
  elements.compareToB.value = "2026-12-01";
  for (const day of ["2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21"]) delete f.state.finishedDays.find(entry => entry.key === day).entries;
  render();
  assert.match(elements.compareReportResult.innerHTML, /نص أيام كل فترة على الأقل/);
  f.state.finishedDays.find(entry => entry.key === "2026-11-21").entries = [fard];
  render();
  assert.match(elements.compareReportResult.innerHTML, /الفترة الأولى/);
  assert.match(elements.compareReportResult.innerHTML, /تفاصيل الأيام لكل فترة/);
});
test("morning wird corrections preserve the text and repair the reported spelling errors", () => {
  const source = [
    "ينالَّلهُمَّ صلي على سيدنا محمد سيد الصالحين",
    "للهم صلي على سيدنا محمد النبي الأمي التقيا",
    "ول يسعني غير عفوك",
    "فإن ل يكن لذنبي عذر",
    "والكون ال محض ودك",
    "الشربه الت اعددتها",
    "قلوب المخلصين من عبادك أن ترحمني وتلصني"
  ].join("\n");
  const result = normalizeWirdText("morning", source);
  for(const expected of ["الَّلهُمَّ صلي", "اللهم صلي", "ولم يسعني", "فإن لم يكن", "والركون إلى محض ودك", "الشربة التي أعددتها", "وتخلصني"]) assert(result.includes(expected), expected);
  assert(result.includes("قلوب المخلصين من عبادك أن ترحمني"));
  const marked = normalizeWirdText("morning", "ولَْ يسَعْنِى غيرُ عَفْـــــوِك\nفَإِنْ لَْ يَكُنْ لِذَنْبيِ مِنْكَ عُذْرٌ\nوَالرُّكُونِ إِلَ محَْضِ وِدِّكَ\nالشَّرْبَةَ الَِّت أَعْدَدتَها");
  for(const expected of ["ولَمْ يسَعْنِى", "فَإِنْ لَمْ يَكُنْ", "إِلَى محَْضِ", "الَّتِي أَعْدَدتَها"]) assert(marked.includes(expected), expected);
});
test("evening wird correction adds the missing ya and spacing", () => {
  assert.equal(normalizeWirdText("evening", "وسامحن وساند ياكريم"), "وسامحني وساند يا كريم");
  assert.equal(normalizeWirdText("evening", "وَسَامحِْنِ وَسَانِدْ يَا كَرِيمُ"), "وَسَامِحْنِي وَسَانِدْ يَا كَرِيمُ");
  const poem = normalizeWirdText("evening", "قبل الأبيات\r\n إلَ بَابِ الكَرِيم  \r\nإل بابِ الكريمِ أشـــدُّ رَحْلِي\r\nأَغِثْنِى يَا مُغِيثَ الـلاَّهِفَــــاتِ إِلَيْكَ يَدِي فَخُذْهَا حَيثُ تَرْضَى");
  assert(poem.includes("قبل الأبيات\r\n\r\nإلى بَابِ الكَرِيم"));
  assert(poem.includes("إلى بابِ الكريمِ أشـــدُّ رَحْلِي"));
  assert(poem.includes("الـلاَّهِفَــــاتِ\r\nإِلَيْكَ يَدِي"));
});
test("bundled morning and evening wird contain the four corrected passages", () => {
  const wirdTexts = JSON.parse(fs.readFileSync(__dirname + "/wird-texts.json", "utf8"));
  const morning = wirdTexts.morning;
  const evening = wirdTexts.evening;
  assert(typeof morning === "string" && morning.length > 5000, "Missing bundled MORNING wird");
  assert(typeof evening === "string" && evening.length > 5000, "Missing bundled EVENING wird");
  assert(morning.includes("غَيْرَ مُتَكَبِّرِينَ"));
  assert(evening.includes("لِنَحْمِلَ عَلَيْهِمْ\nفَلَا يَسْتَثْنُونَ وَإِنْ نَشَأْ\nنُغْرِقْهُمْ"));
  assert(evening.includes("تَحْمِلُنِي بِهِ إِلَى عِلِّيِّينَ"));
  assert(evening.includes("وَمَثَلُهُمْ فِي الْإِنْجِيلِ\nوَاكْفِنَا شَرَّ التَّحْوِيلِ"));
});
test("morning and evening reader uses justified paragraphs with spacing", () => {
  assert.match(html, /ward-reader-body\.formula\{[^}]*text-align:justify/);
  assert.match(html, /ward-reader-body\.formula p\{[^}]*text-align:justify[^}]*margin:0 0 \.9rem/);
  assert(appJs.includes('paragraphs.map(paragraph => `<p>${esc(paragraph.trim()).replace'));
});
console.log(`${passed} report and points tests passed`);
