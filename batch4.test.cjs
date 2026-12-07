const fs = require("node:fs");
const assert = require("node:assert/strict");

const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const appJs = fs.readFileSync(__dirname + "/app.js", "utf8");
const manifest = JSON.parse(fs.readFileSync(__dirname + "/manifest.webmanifest", "utf8"));

new Function(appJs);

let passed = 0;
function test(name, fn) { fn(); passed++; console.log("PASS " + name); }

test("manifest.webmanifest allows any orientation", () => {
  assert.equal(manifest.orientation, "any");
});

test("yearly heatmap card and lazy renderYearHeatmap exist alongside 7-day trendChart", () => {
  assert(html.includes('id="trendChart"'));
  assert(html.includes('id="yearHeatmap"'));
  assert(html.includes(".hm-scroll{overflow-x:auto"));
  assert(appJs.includes("function renderYearHeatmap()"));
});

console.log(`${passed} Batch 4 tests passed`);
