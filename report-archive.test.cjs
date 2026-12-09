const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");

const app = fs.readFileSync(__dirname + "/app.js", "utf8");
function section(first, next){
  const start = app.indexOf("    function " + first + "(");
  const end = app.indexOf("    function " + next + "(", start + 1);
  assert.ok(start >= 0 && end > start);
  return app.slice(start, end);
}

const {correctedArchivePercent} = new Function(
  section("resultPercent","progressParts") +
  section("correctedArchivePercent","renderWardYesterday") +
  "return {correctedArchivePercent};"
)();
const entry = (key,value) => ({key,label:key,value,target:1});
const deeds = [
  ...["fajr","dhuhr","asr","maghrib","isha"].map(id => entry("p_"+id+"_fard",1)),
  ...Array.from({length:10}, (_, i) => entry(i ? "custom_"+i : "w_morning",0))
];
const morningDone = deeds.map(row => row.key === "w_morning" ? {...row,value:1} : row);

test("yesterday uses the recorded weight mode, even if the live setting would differ", () => {
  const weighted = {entries:deeds,pct:50,weightMode:"fard50"};
  assert.deepEqual(correctedArchivePercent(weighted,morningDone),{pct:55,weightMode:"fard50"});
  const equal = {entries:deeds,pct:33,weightMode:"equal"};
  assert.deepEqual(correctedArchivePercent(equal,morningDone),{pct:40,weightMode:"equal"});
});

test("legacy data infers a unique matching mode and preserves an ambiguous old percentage", () => {
  assert.deepEqual(correctedArchivePercent({entries:deeds,pct:50},morningDone),{pct:55,weightMode:"fard50"});
  const untouched = deeds.map(row => ({...row,value:0}));
  assert.deepEqual(correctedArchivePercent({entries:untouched,pct:0},morningDone.map(row => (
    row.key.endsWith("_fard") ? {...row,value:0} : row
  ))),{pct:0,pctUnverified:true});
});

function archiveFixture(){
  const state = {gam:{weightMode:"fard50"},finishedDays:[]};
  const date = "2026-12-08";
  const api = new Function("state","todayKey","wardDayStatus",
    section("autoRecordDay","updateProgress") + section("dedupeFinishedDays","loadDataFor") +
    "return {autoRecordDay,dedupeFinishedDays};"
  )(state,() => date,() => "");
  return {state,date,...api};
}

test("leaves an untouched day absent but keeps confirmed and recorded-then-undone zeros", () => {
  const fixture = archiveFixture();
  const blank = [entry("w_morning",0)];
  const active = [entry("w_morning",1)];
  fixture.autoRecordDay(0,blank,fixture.date);
  assert.deepEqual(fixture.state.finishedDays,[]);
  fixture.autoRecordDay(100,active,fixture.date);
  fixture.autoRecordDay(0,blank,fixture.date);
  const explicitDay = "2026-12-09";
  fixture.autoRecordDay(0,blank,explicitDay,"9 ديسمبر");
  assert.deepEqual(fixture.dedupeFinishedDays().map(({key,pct,weightMode}) => [key,pct,weightMode]),[
    [fixture.date,0,"fard50"],[explicitDay,0,"fard50"]
  ]);
});
