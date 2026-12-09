const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const app = fs.readFileSync(__dirname + "/app.js","utf8");
const section = (from,to) => {
  const a=app.indexOf("    function "+from+"("), b=app.indexOf("    function "+to+"(",a);
  assert(a>=0 && b>a,from);
  return app.slice(a,b);
};
const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const make=()=>new Function("dayKey","dataDate",section("dkParse","reportRangeLabel")+section("reportProgressModel","reportProgressHTML")+"return reportProgressModel;")(dayKey, key=>typeof key==="string" && /^\d{4}-\d{2}-\d{2}$/.test(key));
const rows=(...pairs)=>pairs.map(([key,pct])=>({key,pct}));
const makeMonthlyTrend=()=>new Function("dayKey","dataDate",
  section("dkParse","reportRangeLabel")+
  section("reportProgressModel","reportProgressHTML")+
  section("monthlyTrendModel","renderMonthlyTrend")+
  "return (today,records,live) => monthlyTrendModel(reportProgressModel('monthly',today,records,live).summary);"
)(dayKey, key=>typeof key==="string" && /^\d{4}-\d{2}-\d{2}$/.test(key));

test("weekly overview compares the same number of completed days and shows today's progress separately",()=>{
  const model=make()("weekly","2026-12-09",rows(["2026-12-05",80],["2026-12-06",0],["2026-12-07",100],["2026-12-09",30],["2026-11-28",40],["2026-11-29",40],["2026-11-30",40]),100);
  assert.equal(model.summary.count,4);
  assert.equal(model.summary.average,70);
  assert.equal(model.comparison.days,4);
  assert.equal(model.comparison.current.end,"2026-12-08");
  assert.equal(model.comparison.prior.end,"2026-12-01");
  assert.equal(model.comparison.current.count,3);
  assert.equal(model.comparison.current.average,60);
  assert.equal(model.comparison.delta,20);
});

test("sparse history can show a recorded zero and leaves the change unclassified",()=>{
  const model=make()("weekly","2026-12-09",rows(["2026-12-05",0],["2026-12-05",0],["2026-11-28",100]),0);
  assert.equal(model.summary.count,1);
  assert.equal(model.summary.average,0);
  assert.equal(model.comparison.prior.count,1);
  assert.equal(model.comparison.delta,null);
  assert.equal(make()("daily","2026-12-09",[],0).summary.average,null);
});

test("monthly comparison clamps the elapsed period to a short prior month and waits on day one",()=>{
  const month=make()("monthly","2026-03-31",[],0);
  assert.equal(month.comparison.days,28);
  assert.equal(month.comparison.current.end,"2026-03-28");
  assert.equal(month.comparison.prior.end,"2026-02-28");
  assert.equal(make()("monthly","2026-04-01",[],0).comparison.days,0);
});

test("the comparison flags a changed plan or weighting and leaves out unverified percentages",()=>{
  const build=make();
  const points=rows(["2026-12-05",80],["2026-12-06",80],["2026-12-07",99],["2026-11-28",40],["2026-11-29",40]);
  points[2].pctUnverified=true;
  points.forEach(record=>{record.weightMode="equal";record.entries=[{key:"q_read",target:10}];});
  const comparable=build("weekly","2026-12-09",points,0);
  assert.equal(comparable.summary.average,80);
  assert.equal(comparable.summary.count,2);
  assert.equal(comparable.comparison.delta,40);
  points[0].weightMode="fard50";
  assert.equal(build("weekly","2026-12-09",points,0).comparison.delta,null);
  points[0].weightMode="equal";
  points[0].entries[0].target=20;
  assert.equal(build("weekly","2026-12-09",points,0).comparison.changed,true);
});

test("monthly trend has no intervals until the first day has ended",()=>{
  const trend=makeMonthlyTrend();
  assert.deepEqual(trend("2026-12-01",rows(["2026-11-30",80],["2026-12-01",40]),40),[]);
});

test("monthly trend clips report weeks to month start and yesterday, with explicit gaps and recorded zero",()=>{
  const trend=makeMonthlyTrend();
  const points=rows(["2026-11-30",100],["2026-12-01",0],["2026-12-03",100],["2026-12-07",80],
    ["2026-12-12",50],["2026-12-13",80],["2026-12-14",100]);
  points[3].pctUnverified=true;
  assert.deepEqual(trend("2026-12-13",points,80),[
    {start:"2026-12-01",end:"2026-12-04",days:4,count:2,average:50},
    {start:"2026-12-05",end:"2026-12-11",days:7,count:0,average:null},
    {start:"2026-12-12",end:"2026-12-12",days:1,count:1,average:50}
  ]);
  assert.deepEqual(trend("2026-12-05",rows(["2026-12-01",0]),0),[
    {start:"2026-12-01",end:"2026-12-04",days:4,count:1,average:0}
  ]);
});
