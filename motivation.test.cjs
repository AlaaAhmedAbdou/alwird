
const fs = require("node:fs");
const assert = require("node:assert/strict");
const html = fs.readFileSync(__dirname+"/index.html","utf8");
for(const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) new Function(match[1]);
const modelSource=html.slice(html.indexOf("    function motivationModel("),html.indexOf("    let motivationContext"));
function fixture(){
  const state={user:{},userId:"a",wird:{},quran:{read:0},counters:[],night:{today:0,target:100},
    custom:[],wardPrefs:{focus:"morning"},finishedDays:[],wardHistory:{},gam:{}};
  const options={stats:{done:0,total:4},enabled:new Set(["morning","evening","quran"]),disabled:new Set(["night"]),qstatus:""};
  const fn=new Function("state","progressParts","todayKey","dkAddDays","wardEnabled","wardDayStatus","WARD_TITLES","quranDailyStatus","actOn",
    modelSource+";return motivationModel;");
  const model=fn(state,()=>options.stats,()=>"2026-11-30",()=>"2026-11-29",k=>options.enabled.has(k),
    (d,k)=>state.wardHistory[d]?.[k],{morning:"الصباح",evening:"المساء"},()=>options.qstatus,k=>!options.disabled.has(k));
  return {state,options,run:h=>model({getHours:()=>h})};
}
let passed=0;
function test(name,run){run(); passed++; console.log("PASS "+name);}
test("morning excludes evening/night",()=>{const f=fixture(); assert.deepEqual(f.run(9).candidates.map(x=>x.id),["morning","quran"]);});
test("evening excludes morning",()=>{const f=fixture(); assert.equal(f.run(18).candidates[0].id,"evening");});
test("night appears only during night hours",()=>{const f=fixture();f.options.disabled.clear();assert(!f.run(18).candidates.some(x=>x.id==="night"));assert(f.run(22).candidates.some(x=>x.id==="night"));assert(f.run(2).candidates.some(x=>x.id==="night"));});
test("disabled items excluded",()=>{const f=fixture();f.options.enabled.clear();assert.equal(f.run(9).candidates.length,0);});
test("completed ward and Quran excluded",()=>{const f=fixture();f.state.wird.morning=true;f.options.qstatus="done";assert.equal(f.run(9).candidates.length,0);});
test("partial Quran prioritized",()=>{const f=fixture();f.options.qstatus="partial";assert.equal(f.run(9).candidates[0].id,"quran");});
test("counters use targets and switches",()=>{const f=fixture();f.state.counters=[{id:"a",count:100,target:100},{id:"b",count:3,target:100},{id:"c",count:0,target:100}];f.options.disabled.add("c_c");assert.deepEqual(f.run(9).candidates.filter(x=>x.action==="counter").map(x=>x.id),["counter:b"]);});
test("custom daily tasks only; completed excluded",()=>{const f=fixture();f.state.custom=[{id:"a",period:"daily",type:"check",done:false},{id:"b",period:"daily",type:"check",done:true},{id:"c",period:"weekly",type:"check",done:false},{id:"d",period:"daily",type:"count",count:5,target:5}];assert.deepEqual(f.run(9).candidates.filter(x=>x.action==="custom").map(x=>x.id),["custom:a"]);});
test("completion needs actual full total",()=>{const f=fixture();f.options.stats={done:4,total:4};assert(f.run(9).complete);assert.equal(f.run(9).candidates.length,0);f.options.stats.done=3.99;assert(!f.run(9).complete);});
test("empty selection is not completion",()=>{const f=fixture();f.options.stats={done:0,total:0};assert(f.run(9).empty);assert(!f.run(9).complete);});
test("return after gap",()=>{const f=fixture();f.state.finishedDays=[{key:"2026-11-27",pct:20}];assert(f.run(9).message.includes("رجوعك"));});
test("yesterday activity is not a gap",()=>{const f=fixture();f.state.finishedDays=[{key:"2026-11-29",pct:20}];assert(!f.run(9).message.includes("رجوعك"));});
test("pause is gentle",()=>{const f=fixture();f.state.gam.paused=true;assert(f.run(9).message.includes("طاقتك"));});
test("model does not change saved data",()=>{const f=fixture();const before=JSON.stringify(f.state);f.run(9);assert.equal(JSON.stringify(f.state),before);});
test("message opens only from its button",()=>{
 assert.deepEqual(html.split("\n").filter(line=>line.includes('gamiOpenSheet("msg")')).map(line=>line.trim()),['on("btnMsg", () => gamiOpenSheet("msg"));']);
});
test("unread badge follows the active account and day",()=>{
 const src=html.slice(html.indexOf('      const dm = $("#dotMsg");'),html.indexOf("\n    }",html.indexOf('      const dm = $("#dotMsg");')));
 const button={setAttribute(){}}, badge={classList:{toggle:(name,hidden)=>badge.hidden=hidden}};
 const draw=new Function("$","g","todayKey",src);
 for(const [seen,hidden] of [[undefined,false],["today",true],["yesterday",false]]){
   draw(id=>id==="#dotMsg"?badge:button,{msgSeen:seen},()=>"today");assert.equal(badge.hidden,hidden);
 }
});
console.log(passed+" tests passed");
