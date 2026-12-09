const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");
const {gzipSync} = require("node:zlib");
const {webcrypto} = require("node:crypto");

const read = name => fs.readFileSync(__dirname + "/" + name, "utf8");
const html = read("index.html");
const app = read("app.js");
const worker = read("sw.js");
const textBundle = JSON.parse(read("wird-texts.json"));
const scope = "https://alwird.test/app/";
const version = html.match(/<meta name="alwird-release" content="([^"]+)"/)?.[1];

function appSection(start, end){
  const from = app.indexOf("    function " + start + "(");
  const to = app.indexOf(end, from);
  assert(from >= 0 && to > from, "Missing app section: " + start);
  return app.slice(from,to);
}

test("all files declare the same release", () => {
  assert(version);
  assert.equal(app.match(/const APP_RELEASE = "([^"]+)"/)[1], version);
  assert.equal(worker.match(/const APP_RELEASE = "([^"]+)"/)[1], version);
  assert.equal(textBundle.release, version);
  assert(html.includes('src="app.js?v=' + version + '"'));
  assert(html.includes('dir="ltr">' + version + "</bdi>"));
});

test("initial interface download estimate stays close to the bundled assets", () => {
  const label = html.match(/id="appInterfaceDownloadKb"[^>]*>(\d+)<\/bdi>/);
  assert(label, "missing initial interface download estimate");
  const bytes = gzipSync(html.replace(/\r\n/g,"\n")).byteLength +
    gzipSync(app.replace(/\r\n/g,"\n")).byteLength +
    gzipSync(fs.readFileSync(__dirname + "/fonts/Amiri-Regular.ttf")).byteLength +
    fs.statSync(__dirname + "/images/library-1.jpg").size;
  assert(Math.abs(Number(label[1]) - bytes / 1000) <= 5, "update the rounded download estimate after a size change");
});

test("legacy adhkar migrate only after defaults load and keep customized text once", () => {
  const start = app.indexOf("    const PERSONAL_FORMULA_PLACES =");
  const end = app.indexOf("    let adhkarOpenKey", start);
  assert(start >= 0 && end > start);
  const profile = {formulas:{adhkarMorning:"دعاء محفوظ\nبنصه", adhkarEvening:textBundle.adhkarEvening}, personalFormulas:[]};
  const context = vm.createContext({profile, morning:textBundle.adhkarMorning, evening:textBundle.adhkarEvening, crypto:webcrypto});
  vm.runInContext(app.slice(start, end) + `
    const pending = migratePersonalFormulas(profile, "", "");
    const migrated = migratePersonalFormulas(profile, morning, evening);
    const repeated = migratePersonalFormulas(profile, morning, evening);
    result = JSON.stringify({pending, migrated, repeated});`, context);
  assert.deepEqual(JSON.parse(context.result), {pending:false, migrated:true, repeated:false});
  assert.deepEqual(profile.formulas, {});
  assert.equal(profile.personalFormulas.length, 1);
  assert.equal(profile.personalFormulas[0].place, "morning");
  assert.equal(profile.personalFormulas[0].text, "دعاء محفوظ\nبنصه");
});

test("calendar reports compare matching portions and clamp short months", () => {
  const dates = appSection("dkParse", "    function reportRangeLabel");
  const context = vm.createContext({dayKey:d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-")});
  vm.runInContext(dates, context);
  const range = (...args) => JSON.parse(JSON.stringify(context.reportDateRange(...args)));
  assert.deepEqual(range("weekly","2026-12-08"), {start:"2026-12-05", end:"2026-12-08"});
  assert.deepEqual(range("weekly","2026-12-08",1), {start:"2026-11-28", end:"2026-12-01"});
  assert.deepEqual(range("monthly","2026-03-31",1), {start:"2026-02-01", end:"2026-02-28"});
  assert.deepEqual(range("yearly","2024-02-29",1), {start:"2023-01-01", end:"2023-02-28"});
});

test("dhikr totals include confirmed zero and exclude legacy placeholder zeros", () => {
  const functions = appSection("recordedDhikr", "    function renderDhikrStats");
  const context = vm.createContext({});
  vm.runInContext(functions, context);
  const log = {
    "2026-12-01":{istighfar:10},
    "2026-12-02":{istighfar:0},
    "2026-12-03":{istighfar:0, tracked:{istighfar:true}},
    "2026-12-04":{istighfar:6}
  };
  const totals = context.dhikrPeriodTotals(log, "istighfar", {start:"2026-12-01",end:"2026-12-03"});
  assert.deepEqual({...totals}, {total:10, days:2, avg:5});
});

test("legacy account migration preserves saved PINs and unlocked accounts without changing their records", async () => {
  const legacyPin = "synthetic-migration-fixture";
  const layout = "data__u_";
  const seededUsers = {users:[
    {id:"uabcdefgh", name:"Legacy with PIN", password:legacyPin},
    {id:"uijklmnop", name:"Legacy without PIN", password:""},
    {id:"modern", name:"Already migrated", lock:null}
  ],lastUserId:"uabcdefgh",sessionUserId:"uijklmnop"};
  const store = new Map([
    ["users",JSON.stringify(seededUsers)],
    [layout+"uabcdefgh",'{"points":17}'],
    [layout+"uijklmnop",'{"points":22}'],
    [layout+"modern",'{"points":45}']
  ]);
  const context = vm.createContext({
    USERS_KEY:"users", STORAGE_KEY:"data", PREVIEW_USERS_KEY:"preview-users", PREVIEW_STORAGE_KEY:"preview-data",
    DEFAULT_PASS:legacyPin, usersIndex:null, usersIndexRaw:null, storageOK:true, crypto:webcrypto, TextEncoder,
    localStorage:{
      getItem:key=>store.get(key) ?? null,
      setItem:(key,value)=>store.set(key,value)
    }
  });
  vm.runInContext(appSection("userStorageKey", "    async function createUserRec"),context);
  await context.loadUsersIndex();
  const saved = JSON.parse(store.get("users"));
  assert.equal(saved.sessionUserId,"uijklmnop");
  assert.equal(saved.lastUserId,"uabcdefgh");
  assert.equal(store.get(layout+"uabcdefgh"),'{"points":17}');
  assert.equal(store.get(layout+"uijklmnop"),'{"points":22}');
  assert.equal(store.get(layout+"modern"),'{"points":45}');
  assert(saved.users.every(rec => !Object.hasOwn(rec,"password")));
  assert.equal(await context.matchesLock(saved.users[0],legacyPin),true);
  assert.equal(await context.matchesLock(saved.users[0],""),false);
  assert.equal(await context.matchesLock(saved.users[0],"different-test-pin"),false);
  assert.equal(await context.matchesLock(saved.users[1],""),true);
  assert.equal(await context.matchesLock(saved.users[2],""),true);
  await context.loadUsersIndex();
  assert.deepEqual(JSON.parse(store.get("users")),saved);
});

test("past profiles retain fixed hours unless they explicitly chose Fajr", () => {
  const src = appSection("savedDayStartMode", "    function dayStartInfo");
  const mode = vm.runInNewContext(src + "; savedDayStartMode;");
  assert.equal(mode({dayStart:4}), "fixed");
  assert.equal(mode({dayStart:7}), "fixed");
  assert.equal(mode({}), "fixed");
  assert.equal(mode({dayStart:4, dayStartMode:"fajr"}), "fajr");
  assert.equal(mode({dayStart:4, dayStartMode:"fixed"}), "fixed");
});

test("group report counts explicit choices and exposes ambiguous archived entries", () => {
  const src = appSection("recordedPrayerMode", "    function renderReports");
  const view = {};
  const ctx = vm.createContext({
    state:{finishedDays:[{key:"2026-12-06",entries:[
      {key:"p_fajr_fard",value:1,mode:"جماعة",modeRecorded:true},
      {key:"p_dhuhr_fard",value:1,mode:"فردية",modeRecorded:true}
    ]}]},
    dkAddDays:(day,i) => i ? "2026-12-07" : day,
    progressParts:(_,entries) => entries.push({key:"p_fajr_fard",value:1,mode:"جماعة",modeExplicit:true},{key:"p_asr_fard",value:1,mode:null,modeExplicit:false}),
    fmt:String,
    $:()=>view,
  });
  vm.runInContext(src + '; renderPrayerCommitmentReport("2026-12-06","2026-12-07",2);',ctx);
  assert.match(view.innerHTML, /المسجّل 1 من 2/);
  assert.match(view.innerHTML, /نسبة البند 50٪/);
  assert.match(view.innerHTML, /فروض مكتملة من غير طريقة أداء مؤكدة: 2/);
});

test("reader has a retry path and completion is guarded while text is absent", async () => {
  const source = appSection("setWardReaderReady", "    function setWardStatus")
    + appSection("submitReaderStatus", '    $("#wardReaderPartial")');
  const elements = new Map();
  const $ = key => {
    if(!elements.has(key)) elements.set(key, {open:true,close(){this.open=false;}});
    return elements.get(key);
  };
  const completed = [];
  let resolveText;
  const ctx = vm.createContext({
    $, wardOpenKey:"morning",wardReaderReady:false,wardReaderRequest:0,
    DEFAULT_WIRD_MORNING:"",DEFAULT_WIRD_EVENING:"",
    state:{formulas:{},wardReader:{}},esc:String,
    loadWirdTexts:()=>new Promise(resolve => {resolveText=resolve;}),
    renderWardReaderSize(){},positionWardReader(){},rememberWardPosition(){},toast(){},
    setWardStatus:(key,status)=>completed.push([key,status]),
    wardDialog:$("#wardReader")
  });
  vm.runInContext(source,ctx);
  let load = ctx.loadWardReaderText();
  ctx.submitReaderStatus("done");
  assert.equal($("#wardReaderDone").disabled,true);
  assert.deepEqual(completed,[]);
  resolveText(false);
  await load;
  assert.equal($("#wardReaderRetry").hidden,false);
  assert.match($("#wardReaderStatus").textContent,/مش متاح/);
  load = ctx.loadWardReaderText();
  ctx.DEFAULT_WIRD_MORNING = "نص الورد";
  resolveText(true);
  await load;
  assert.equal($("#wardReaderDone").disabled,false);
  ctx.submitReaderStatus("done");
  assert.deepEqual(completed,[["morning","done"]]);
});

function backupHarness(share){
  const handlers = {};
  const profile = {userId:"first",gam:{lastBackup:"2026-12-01"}};
  const downloads = [], saves = [];
  const context = vm.createContext({
    state:profile, storageCorrupt:false, lastStoredRaw:null,
    todayKey:()=>"2026-12-08", refreshProfilePeriods(){},
    snapshot:()=>({gam:context.state.gam}),
    saveData:()=>saves.push({...context.state.gam}),
    renderBackupStatus(){}, evalBadges(){}, toast(){},
    $:selector=>({addEventListener:(_,handler)=>{handlers[selector]=handler;}}),
    navigator:{canShare:()=>true,share}, File, Blob,
    URL:{createObjectURL:blob=>blob,revokeObjectURL(){}},
    document:{body:{appendChild(){}},createElement:()=>({
      click(){ downloads.push({file:this.download,blob:this.href}); }, remove(){}
    })},
    setTimeout(){}
  });
  vm.runInContext(appSection("downloadSnapshot", '    $("#importFile")'), context);
  return {context, profile, handlers, downloads, saves};
}

test("cancelled backup sharing preserves the date and does not award a backup", async () => {
  const {handlers, profile, downloads, saves} = backupHarness(async () => {
    throw new DOMException("Cancelled", "AbortError");
  });
  await handlers["#shareBackupBtn"]();
  assert.equal(profile.gam.lastBackup,"2026-12-01");
  assert.equal(profile.gam.backedUp,undefined);
  assert.equal(saves.length,0);
  assert.equal(downloads.length,0);
});

test("backup sharing records the date only after the share promise resolves", async () => {
  let complete;
  const {handlers, profile, downloads, saves} = backupHarness(() => new Promise(resolve => {complete = resolve;}));
  const sharing = handlers["#shareBackupBtn"]();
  assert.equal(profile.gam.lastBackup,"2026-12-01");
  complete();
  await sharing;
  assert.equal(saves[0].lastBackup,"2026-12-08");
  assert.equal(saves[0].backedUp,true);
  assert.equal(downloads.length,0);
});

test("backup downloads update the date and contain the dated snapshot", async () => {
  const direct = backupHarness();
  await direct.handlers["#exportBtn"]();
  const fallback = backupHarness(async () => { throw new Error("Share unavailable"); });
  await fallback.handlers["#shareBackupBtn"]();
  for(const {downloads,saves} of [direct,fallback]){
    assert.equal(downloads[0].file,"alwird-khalili-backup-2026-12-08.json");
    assert.equal(JSON.parse(await downloads[0].blob.text()).gam.lastBackup,"2026-12-08");
    assert.equal(saves[0].lastBackup,"2026-12-08");
  }
});

test("a pending share cannot mark a different active account as backed up", async () => {
  let complete;
  const {context, handlers, saves} = backupHarness(() => new Promise(resolve => {complete = resolve;}));
  const sharing = handlers["#shareBackupBtn"]();
  context.state = {userId:"second",gam:{}};
  complete();
  await sharing;
  assert.equal(context.state.gam.lastBackup,undefined);
  assert.equal(saves.length,0);
});

function workerHarness(fetcher, clients = {}){
  const handlers = {};
  const stores = new Map();
  const key = value => typeof value === "string" ? value : value.url;
  async function open(name){
    if(!stores.has(name)) stores.set(name,new Map());
    const files=stores.get(name);
    return {
      match:async request => files.get(key(request))?.clone(),
      put:async (request,response) => files.set(key(request),response.clone()),
      addAll:async paths => {
        for(const path of paths) files.set(new URL(path,scope).href, new Response("static"));
      }
    };
  }
  const caches = {
    open, keys:async () => [...stores.keys()], delete:async name => stores.delete(name),
    async match(request,{cacheName}={}){
      for(const name of (cacheName ? stores.has(cacheName) ? [cacheName] : [] : stores.keys())){
        const response = await (await open(name)).match(request);
        if(response) return response;
      }
    }
  };
  let activated = false;
  const ctx=vm.createContext({
    URL,Response,fetch:fetcher,caches,location:{origin:new URL(scope).origin},crypto:webcrypto,
    self:{
      registration:{scope},clients:{claim:async()=>{}, ...clients},skipWaiting:async()=>{activated=true;},
      addEventListener(name,handler){ handlers[name]=handler; }
    }
  });
  vm.runInContext(worker,ctx);
  return {
    caches, activated:()=>activated, current:vm.runInContext("CACHE",ctx),
    dispatch(name,request,options = {}){
      let pending,response;
      handlers[name]({request,...options,waitUntil(p){pending=p;},respondWith(p){response=p;}});
      return {pending,response};
    }
  };
}

test("cached navigation opens without waiting for the network or changing the cached release", async () => {
  let networkCalls = 0;
  const harness = workerHarness(() => {networkCalls++; throw Error("unexpected network call");});
  await (await harness.caches.open(harness.current)).put(scope+"index.html",new Response("working shell"));
  const event = harness.dispatch("fetch",{method:"GET",url:scope,mode:"navigate"});
  assert.equal(await (await event.response).text(),"working shell");
  assert.equal(networkCalls,0);
});

function notificationHarness(messages, notifications = [], storageSucceeds = true){
  const handlers = new Map(), values = new Map(), events = [];
  const $ = key => {
    if(!values.has(key)){
      const classes = new Set();
      values.set(key, {
        addEventListener:(name,fn)=>handlers.set(key+name,fn), setAttribute(){},
        classList:{contains:name=>classes.has(name),toggle(name,on){on ? classes.add(name) : classes.delete(name);}}
      });
    }
    return values.get(key);
  };
  function Notification(){}
  Notification.permission = "granted";
  const ctx = vm.createContext({
    $, fmt:String, esc:String, window:{Notification}, Notification,
    document:{visibilityState:"visible",addEventListener(){}},
    state:{user:{},userId:"active",notifs:messages,notifSettings:{channel:"browser",cats:{}}},
    usersIndex:{users:[{id:"active"},{id:"other"}]},
    navigator:{serviceWorker:{getRegistration:async()=>({
      active:{},getNotifications:async()=>notifications,
      showNotification:async(title,options)=>events.push(["system",title,options])
    })}},
    saveData:()=>{events.push(["save",messages[0]?.systemId]);return storageSucceeds;}, saveDataSoon(){}
  });
  const first = app.indexOf("    async function showBrowserNotification(");
  const last = app.indexOf("    /* ---------- login",first);
  vm.runInContext(app.slice(first,last)+appSection("setNotifPopupOpen", "    /* ---------- محرك المكافآت المركزي"),ctx);
  return {ctx,$,events,handlers};
}

test("a system alert is persisted with its own id before the phone gets it", async () => {
  const messages = [];
  const {ctx,events} = notificationHarness(messages);
  ctx.addNotif("عنوان","وصف","test");
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(events[0][0],"save");
  assert.ok(messages[0].systemId);
  assert.equal(events[1][2].data.id,messages[0].systemId);
  assert.equal(events[1][2].data.userId,"active");
  const blocked = notificationHarness([],[],false);
  blocked.ctx.addNotif("عنوان","وصف","test");
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(blocked.events.some(row=>row[0]==="system"),false);
});

test("opening the app shows a pending phone alert and clears it without touching another account", async () => {
  const closed = [];
  const messages = [{systemId:"one",title:"عنوان التنبيه",body:"نص التنبيه",read:false}];
  const {ctx,$} = notificationHarness(messages,[
    {data:{userId:"active",id:"one"},close:()=>closed.push("one")},
    {data:{userId:"active",id:"old"},close:()=>closed.push("old")},
    {data:{userId:"other",id:"foreign"},close:()=>closed.push("foreign")}
  ]);
  await ctx.syncSystemNotifications(true);
  assert.equal($("#notifPop").classList.contains("open"),true);
  assert.match($("#notifList").innerHTML,/عنوان التنبيه/);
  assert.equal($("#bellBadge").textContent,"0");
  assert.equal(messages[0].read,true);
  assert.deepEqual(closed,["one","old"]);
});

test("a previous-version alert stays visible in history after clearing it from the phone", async () => {
  let closed = 0;
  const messages = [{title:"تنبيه قديم",body:"المحتوى",read:false}];
  const {ctx,$} = notificationHarness(messages,[{title:messages[0].title,body:messages[0].body,close:()=>closed++}]);
  await ctx.syncSystemNotifications(true);
  assert.equal(messages[0].read,true);
  assert.match($("#notifList").innerHTML,/تنبيه قديم/);
  assert.equal(closed,1);
});

test("tapping a phone alert opens or focuses the app inbox", async () => {
  const actions = [];
  const data = {userId:"active",id:"notice"};
  let windows = [{url:scope,focus:async()=>actions.push("focus"),postMessage:msg=>actions.push([msg.type,msg.id])}];
  const harness = workerHarness(null, {matchAll:async()=>windows,openWindow:async url=>actions.push(url)});
  const notification = {data,close:()=>actions.push("close")};
  await harness.dispatch("notificationclick",null,{notification}).pending;
  assert.deepEqual(actions,["close","focus",["ALWIRD_OPEN_NOTIFICATIONS","notice"]]);
  windows = [];
  await harness.dispatch("notificationclick",null,{notification}).pending;
  assert.equal(actions.at(-1),scope);
});

test("worker refuses a mismatched release and keeps existing offline content", async () => {
  let sentText = {...textBundle,release:"old"};
  const harness = workerHarness(async url => {
    if(url.endsWith("/index.html")) return new Response(html,{headers:{"content-type":"text/html"}});
    if(url.includes("app.js?v=")) return new Response(app);
    if(url.includes("wird-texts.json?v=")) return new Response(JSON.stringify(sentText));
    assert.fail("Unexpected URL: " + url);
  });
  const old = await harness.caches.open("alwird-v43");
  await old.put(scope+"index.html",new Response("old shell",{headers:{"content-type":"text/html"}}));
  const quran = fs.readFileSync(__dirname + "/quran-simple.txt");
  await old.put(scope+"quran-simple.txt",new Response(quran));
  await old.put(scope+"images/library-1.jpg",new Response("saved image"));
  await old.put(scope+"app.js",new Response("old working script"));
  await assert.rejects(harness.dispatch("install").pending,/release mismatch/);
  assert.equal(harness.activated(),false);
  assert.equal(await harness.caches.match(scope+"index.html",{cacheName:harness.current}),undefined);
  sentText = textBundle;
  await harness.dispatch("install").pending;
  await harness.dispatch("activate").pending;
  assert.equal(harness.activated(),true);
  const current = await harness.caches.open(harness.current);
  assert.equal(await (await current.match(scope+"index.html")).text(),html);
  assert.equal(await (await current.match(scope+"app.js?v="+version)).text(),app);
  assert.equal(await (await current.match(scope+"wird-texts.json?v="+version)).json().then(data=>data.release),version);
  assert.deepEqual(Buffer.from(await (await current.match(scope+"quran-simple.txt")).arrayBuffer()),quran);
  assert.equal(await (await current.match(scope+"images/library-1.jpg")).text(),"saved image");
  const requestOld = harness.dispatch("fetch",{method:"GET",url:scope+"app.js",mode:"same-origin"});
  assert.equal(await (await requestOld.response).text(),"old working script");
});
