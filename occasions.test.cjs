const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const source = readFileSync(join(__dirname, "app.js"), "utf8");
const start = source.indexOf("    const HIJRI_OCCASION_MONTHS");
const end = source.indexOf("    function renderOccasionBanner(", start);
assert(start >= 0 && end > start, "The occasions calendar is missing");
const keyStart = source.indexOf("    function dayKey(");
const dayKey = source.slice(keyStart, source.indexOf("\n", keyStart));
const { readOccasionHijriDay, occasionNotices, validMawlid } = new Function(
  "dataDate", `${dayKey}\n${source.slice(start, end)}\nreturn {readOccasionHijriDay, occasionNotices, validMawlid};`
)(value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value));

function hijriDate(month, day){
  const date = new Date(2026, 0, 1, 12);
  for(let i = 0; i < 390; i++, date.setDate(date.getDate() + 1)){
    const hijri = readOccasionHijriDay(date, 0);
    if(hijri.month === month && hijri.day === day) return date;
  }
  throw Error("Hijri date not found");
}
const alarms = {maghrib:1080, fajr:300};
const defaults = {hidden:[], mawlids:[]};

test("night occasions start at Maghrib on the previous civil day and end at Fajr", () => {
  for(const [id, month, day] of [["isra",7,27], ["nisf-shaban",8,15]]){
    const when = hijriDate(month, day);
    const eve = new Date(when);
    eve.setDate(eve.getDate() - 1);
    const at = (date, minute, settings = defaults, adjust = 0) =>
      occasionNotices(date, minute, adjust, alarms, settings).some(notice => notice.id === id);
    assert.equal(at(eve, 1079), false);
    assert.equal(at(eve, 1080), true);
    assert.equal(at(when, 299), true);
    assert.equal(at(when, 300), false);
    assert.equal(at(eve, 1080, {hidden:[id], mawlids:[]}), false);
    assert.equal(at(when, 1080, defaults, -1), true);
  }
});

test("day occasions and custom dates can appear together, with independent banner controls", () => {
  const date = hijriDate(1, 10);
  const civil = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  const mawlids = [
    {id:"dated", name:"موعد ميلادي", calendar:"gregorian", date:civil, show:true},
    {id:"annual", name:"موعد هجري", calendar:"hijri", month:1, day:10, show:true},
    {id:"quiet", name:"موعد محفوظ", calendar:"gregorian", date:civil, show:false}
  ];
  assert(mawlids.every(validMawlid));
  assert.equal(validMawlid({...mawlids[1], day:31}), false);
  assert.deepEqual(occasionNotices(date, 720, 0, alarms, {hidden:[], mawlids}).map(n => n.id), ["ashura","dated","annual"]);
  assert.deepEqual(occasionNotices(date, 720, 0, alarms, {hidden:["ashura"], mawlids}).map(n => n.id), ["dated","annual"]);
  assert.deepEqual(occasionNotices(date, 720, -1, alarms, {hidden:[], mawlids}).map(n => n.id), ["dated"]);
});
