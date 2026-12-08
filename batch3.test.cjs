const fs = require("node:fs");
const assert = require("node:assert/strict");

const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const appJs = fs.readFileSync(__dirname + "/app.js", "utf8");

new Function(appJs);

function section(start, end) {
  const a = appJs.indexOf(start);
  const b = appJs.indexOf(end, a);
  assert(a >= 0 && b > a, `Missing section: ${start}`);
  return appJs.slice(a, b);
}

let passed = 0;
function test(name, fn) { fn(); passed++; console.log("PASS " + name); }

test("LEVELS has 14 levels up to 100,000 and levelInfo grants stars every 25,000 above 100,000", () => {
  const lvlConst = section("    const LEVELS =", "    const THEMES =");
  const lvlFn = section("    function levelInfo(", "    function gamBand(");
  const { LEVELS, levelInfo } = new Function("fmt", `${lvlConst}\n${lvlFn}\nreturn {LEVELS, levelInfo};`)(n => String(n));

  assert.equal(LEVELS.length, 14);
  assert.equal(LEVELS[11].name, "سلام");
  assert.equal(LEVELS[11].min, 50000);
  assert.equal(LEVELS[13].name, "أُنس");
  assert.equal(LEVELS[13].min, 100000);
  assert.equal(levelInfo(26000).cur.name, "خشوع");
  assert.equal(levelInfo(100000).stars, 0);
  assert.equal(levelInfo(125000).stars, 1);
  assert.equal(levelInfo(150000).stars, 2);
});

test("himma badges (3x, 10x, 30x) and 5 unlockable themes exist", () => {
  for (const id of ["g2-himma-3", "g2-himma-10", "g2-himma-30"]) {
    assert(appJs.includes(`id:"${id}"`), `Missing badge ${id}`);
  }
  for (const theme of ["emerald", "andalus", "haram", "layl", "rawdah"]) {
    assert(appJs.includes(`id:"${theme}"`), `Missing theme ${theme}`);
  }
  assert(html.includes('id="themeSelect"'));
  assert(html.includes('id="gamiHaptics"'));
});

test("CSP meta tag and progressive PIN backoff exist", () => {
  assert(html.includes('http-equiv="Content-Security-Policy"'));
  assert(appJs.includes("pinLockUntil"));
});

console.log(`${passed} Batch 3 tests passed`);
