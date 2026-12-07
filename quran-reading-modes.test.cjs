const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");

const app = fs.readFileSync(__dirname + "/app.js", "utf8");
const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const start = app.indexOf("    function quranWholeNumber(");
const end = app.indexOf("    function quranDailyStatus(", start);
const model = () => new Function(app.slice(start, end) + `
  return {quranReadingProgress, migrateQuranSurahProgress, setQuranSurahResult, quranReadAmount};
`)();

test("Quran reading offers the three modes in Settings", () => {
  for(const mode of ["ayah","surah","both"]){
    assert.match(html, new RegExp('name="quranReadMode" value="' + mode + '"'));
  }
});

test("the old verse goal remains the default and both goals must be met in the combined mode", () => {
  const {quranReadingProgress,setQuranSurahResult} = model();
  const q = {unit:"ayah", read:0, readTarget:10, dailySurahs:[1,112]};
  setQuranSurahResult(q,1,"done",7);
  let p = quranReadingProgress(q);
  assert.deepEqual([p.mode,p.ayahDone,p.surahDone,p.status],["ayah",7,1,"partial"]);
  q.readMode = "both";
  q.read = 3;
  p = quranReadingProgress(q);
  assert.equal(p.status,"partial");
  assert.equal(p.fraction,.75);
  setQuranSurahResult(q,112,"done",4);
  assert.equal(quranReadingProgress(q).status,"done");
  q.readTarget = 20;
  assert.equal(quranReadingProgress(q).status,"partial");
  q.readMode = "surah";
  assert.equal(quranReadingProgress(q).status,"done");
});

test("each surah contributes verses once and undo preserves the other surahs and manual verses", () => {
  const {quranReadingProgress,quranReadAmount,setQuranSurahResult} = model();
  const q = {unit:"ayah",read:3,readMode:"both",readTarget:10,dailySurahs:[1,112]};
  setQuranSurahResult(q,1,"done",7);
  setQuranSurahResult(q,1,"done",7);
  setQuranSurahResult(q,112,"partial",4);
  assert.equal(quranReadAmount(q),10);
  setQuranSurahResult(q,112,"done",4);
  setQuranSurahResult(q,1,"");
  assert.deepEqual([quranReadAmount(q),quranReadingProgress(q).surahDone],[7,1]);
  q.dailySurahs = [];
  assert.equal(quranReadingProgress(q).status,"partial");
  assert.equal(quranReadingProgress(q).surahTarget,0);
});

test("a saved single-surah record migrates without counting its verses twice", () => {
  const {quranReadingProgress,quranReadAmount,migrateQuranSurahProgress} = model();
  const old = {unit:"ayah",read:2,readTarget:5,dailySurah:1,surahStatus:"done",surahVerses:7,positions:{1:3}};
  migrateQuranSurahProgress(old);
  migrateQuranSurahProgress(old);
  assert.equal(quranReadAmount(old),9);
  assert.deepEqual(old.surahProgress,{1:{status:"done",verses:7}});
  assert.equal(old.positions[1],3);
  assert.equal(quranReadingProgress(old).mode,"ayah");
  const orphan = {unit:"ayah",read:2,surahStatus:"done",surahVerses:7};
  migrateQuranSurahProgress(orphan);
  assert.equal(quranReadAmount(orphan),9);
});
