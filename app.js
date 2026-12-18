    "use strict";
const APP_RELEASE = "2026.12.18.50";
    const $ = s => document.querySelector(s);
    const $$ = s => Array.from(document.querySelectorAll(s));
    const fmt = n => Number(n).toLocaleString("ar-EG");
    const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
    const lazyModules = {};
    function loadLazyModule(name){
      return lazyModules[name] ||= import("./modules/" + name + "?v=" + APP_RELEASE);
    }

    const LIBRARY = [
      {src:"images/library-1.webp", label:"فضيلة الشيخ صالح أبو خليل"},
      {src:"images/sheikh-portrait.webp", label:"بورتريه فضيلة الشيخ صالح"},
      {src:"images/sheikh-mosque.jpg", label:"فضيلة الشيخ صالح في المسجد"},
      {src:"images/sheikh-dua.jpg", label:"فضيلة الشيخ صالح في الدعاء"},
      {src:"images/sheikh-blue.webp", label:"فضيلة الشيخ صالح — عباءة زرقاء"},
      {src:"images/about-hadra.webp", label:"حلقة الحضرة والذكر"},
      {src:"images/hadra-art.jpg", label:"حضرة أهل الله"},
      {src:"images/library-2.webp", label:"صحن مسجد في الفجر"},
      {src:"images/library-3.webp", label:"مصحف ومسبحة"},
      {src:"images/library-4.webp", label:"فانوس ومسجد في الليل"},
      {src:"images/library-5.webp", label:"مسجد وواحة وقت الغروب"}
    ];
    const WEBP_IMAGE_MIGRATION = {
      "images/library-1.jpg": "images/library-1.webp",
      "images/sheikh-portrait.jpg": "images/sheikh-portrait.webp",
      "images/sheikh-blue.jpg": "images/sheikh-blue.webp",
      "images/about-hadra.jpg": "images/about-hadra.webp"
    };
    function imageAltForSrc(src, fallback = "فضيلة الشيخ صالح أبو خليل"){
      const normalized = WEBP_IMAGE_MIGRATION[src] || src;
      const found = LIBRARY.find(item => item.src === normalized);
      if(found) return found.label;
      if(String(src || "").startsWith("data:image/")) return "صورة مخصصة من جهازك";
      return fallback;
    }
    /* بصمات صور المكتبة الخمسة لما كانت مدمجة في الكود القديم (طول النص وأول ٦٤ حرف).
       بتستخدم مرة واحدة بس عشان ترحيل الحسابات القديمة من الصورة المخزنة لمسار الملف. */
    const OLD_LIBRARY_PATHS = {
      "36892:/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAUDBAgICAgICAgICAgICAgICAgICAcI": "images/library-1.jpg",
      "59656:UklGRryuAABXRUJQVlA4ILCuAADwcQOdASogAxUCPrFMoEynJCMrJ9O8YWAWCWNt": "images/library-2.webp",
      "89656:UklGRqAGAQBXRUJQVlA4IJQGAQAQPwSdASogAxUCPrFInEqnJCKkrBh9EOAWCWNo": "images/library-3.webp",
      "48064:UklGRsaMAABXRUJQVlA4ILqMAACQ0wKdASogAxUCPrFQoU2nJC4vJrRKoeAWCWVu": "images/library-4.webp",
      "83800:UklGRnr1AABXRUJQVlA4IG71AACwMASdASogAxUCPrFKnkqnJCKkrNS9YOAWCU1p": "images/library-5.webp"
    };
    const NIGHT_NAMES = ["لا إله إلا الله","الله","هو","حي","واحد","عزيز","ودود","حق","قهار","قيوم","وهاب","مهيمن","باسط"];
    const NIGHT_MEANINGS = {"لا إله إلا الله": "لا معبود بحق إلا الله", "الله": "علم على الذات العلية", "هو": "حاضر لا يغيب", "حي": "دائم الحياة", "واحد": "لا ثاني له", "عزيز": "لا نظير له", "ودود": "كثير الود لعباده", "حق": "ثابت لا يتغير", "قهار": "يقهر ولا يُقهر", "قيوم": "قائم بأسباب مخلوقاته", "وهاب": "كثير العطاء", "مهيمن": "مطلع على أفعال مخلوقاته", "باسط": "يبسط الرزق لمن يشاء من عباده"};
    const NAME_TARGET = 100000;
    const PRAYERS = [
      {id:"fajr", name:"الفجر", time:"من الفجر", sunnah:[["قبلية",2]]},
      {id:"dhuhr", name:"الظهر", time:"وقت الظهر", sunnah:[["قبلية",4],["بعدية",2]]},
      {id:"asr", name:"العصر", time:"وقت العصر", sunnah:[["قبلية",2]]},
      {id:"maghrib", name:"المغرب", time:"وقت المغرب", sunnah:[["بعدية",2]]},
      {id:"isha", name:"العشاء", time:"وقت العشاء", sunnah:[["بعدية",2]]}
    ];
    const NAWAFIL = [["duha","صلاة الضحى"],["witr","صلاة الوتر"],["qiyam","قيام الليل"]];
    const OLD_DEFAULT_KHATAM = "أستغفر الله (ثلاثًا)، اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام.\nلا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، اللهم لا مانع لما أعطيت ولا معطي لما منعت، ولا ينفع ذا الجد منك الجد.\nآية الكرسي، وسورة الإخلاص والفلق والناس.\nسبحان الله (٣٣)، والحمد لله (٣٣)، والله أكبر (٣٣)، وتمام المائة: لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.";
    const OLD_DEFAULT_KHATAM_V2 = "اللهم صلِّ وسلم وبارك على سيدنا محمد عدد حروف القرآن حرفًا حرفًا، وعدد كل حرف ألفَ ألفٍ، عدد صفوف الملائكة صفًّا صفًّا، وعدد كل صف ألفَ ألفٍ، عدد الرمال ذرةً ذرةً، وعدد كل ذرة ألفَ ألفِ مرة، عدد ما أحاط به علمك وجرى به قلمك في برك وبحرك وسائر خلقك، عدد ما أحاط به علمك القديم من الواجب والجائز والمستحيل، وصلى الله على سيدنا محمد وعلى آله وصحبه مثل ذلك.";
    let DEFAULT_KHATAM = "";
    const DEFAULT_ISTIGHFAR = "أستغفر الله العظيم وهو التواب الرحيم";
    const OLD_DEFAULT_SALAT_V2 = "اللهم صلِّ وسلم وبارك على سيدنا ومولانا محمد وعلى آله وصحبه عدد ما في علم الله صلاة دائمة بدوام ملك الله";
    const DEFAULT_SALAT = "اللَّهُمَّ صَلِّى وَسَلِّم وَبَــــارِك عَلَى سَيِّدِنَا  محَُمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ عَدَدَ مَا في عِلْمِ  اللهِ صَلاةً دَائِمَةً بِدَوَامِ مُلكِ الله";
    let DEFAULT_FAWATIH = "";
    function textFingerprint(s){
      const str = String(s || "");
      let h = 2166136261 >>> 0;
      for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      return str.length + ":" + h.toString(16);
    }
    const OLD_WIRD_MORNING_FPS = new Set(["302:9605ef21","13578:54791bfe","13590:6c4f9ab1","13644:da1748a4","13849:db8dfee6","13850:36d61acc","13587:6a5288ae","12994:2c7eaa57"]);
    const OLD_WIRD_EVENING_FPS = new Set(["302:9605ef21","10442:33de1c7d","10445:2bc8df0d","10494:6c157d26","10703:c886709d","10709:fce67f12","10490:7a1e74a7","13267:8888b415"]);
    let DEFAULT_WIRD_MORNING = "";
    let DEFAULT_WIRD_EVENING = "";
    let DEFAULT_ADHKAR_MORNING = "";
    let DEFAULT_ADHKAR_EVENING = "";
    function normalizeWirdText(kind, text){
      let value = String(text || "");
      if(kind === "morning"){
        value = value.replace(/ال\s*\*\s*بِسْمِ اللهِّ الرَّحمَْنِ الرَّحِيمِ\s*\r?\n\s*أحسب الناس/g, "بِسْمِ اللهِّ الرَّحمَْنِ الرَّحِيمِ\nالم * أحسب الناس");
        value = value.replace(/(^|\r?\n)ين(?=الَّلهُمَّ)/g, "$1");
        value = value.replace(/(^|\r?\n)للهم(?=\s)/g, "$1اللهم");
        value = value.replace(/ول(?=\s+يسعني غير عفوك)/g, "ولم");
        value = value.replace("ولَْ يسَعْنِى", "ولَمْ يسَعْنِى");
        value = value.replace(/فإن ل(?=\s+يكن لذنبي عذر)/g, "فإن لم");
        value = value.replace("فَإِنْ لَْ يَكُنْ لِذَنْبيِ", "فَإِنْ لَمْ يَكُنْ لِذَنْبيِ");
        value = value.replace(/والكون\s+(?:ال|إلى)\s+محض\s+ودك/g, "والركون إلى محض ودك");
        value = value.replace("إِلَ محَْضِ", "إِلَى محَْضِ");
        value = value.replace(/الشربه?\s+الت\s+اعددتها/g, "الشربة التي أعددتها");
        value = value.replace(/الشربة الت[يى] اعددتها/g, "الشربة التي أعددتها");
        value = value.replace("الَِّت أَعْدَدتَها", "الَّتِي أَعْدَدتَها");
        value = value.replace(/وتلصني/g, "وتخلصني");
      } else if(kind === "evening"){
        value = value.replace(/([^\r\n])\r?\n[ \t]*إلَ بَابِ الكَرِيم[ \t]*(?=\r?\n)/, "$1\r\n\r\nإلى بَابِ الكَرِيم");
        value = value.replace("إل بابِ الكريمِ أشـــدُّ رَحْلِي", "إلى بابِ الكريمِ أشـــدُّ رَحْلِي");
        value = value.replace("أَغِثْنِى يَا مُغِيثَ الـلاَّهِفَــــاتِ إِلَيْكَ يَدِي فَخُذْهَا حَيثُ تَرْضَى", "أَغِثْنِى يَا مُغِيثَ الـلاَّهِفَــــاتِ\r\nإِلَيْكَ يَدِي فَخُذْهَا حَيثُ تَرْضَى");
        value = value.replace("وَسَامحِْنِ وَسَانِدْ يَا كَرِيمُ", "وَسَامِحْنِي وَسَانِدْ يَا كَرِيمُ");
        value = value.replace(/وسامحن(?=\s+وساند)/g, "وسامحني");
        value = value.replace(/وسامحنى(?=\s+وساند)/g, "وسامحني");
        value = value.replace(/(وسامحني\s+وساند\s+)ياكريم/g, "$1يا كريم");
        value = value.replace(/فَاسَْعُونِ/g, "فَاسْمَعُونِ");
        value = value.replace(/وَافْتََوا/g, "وَافْتَرَوْا");
        value = value.replace(/أَلَْ يَرَوْا/g, "أَلَمْ يَرَوْا");
        value = value.replace(/وَاسْتُْنِي/g, "وَاسْتُرْنِي");
        value = value.replace(/السَّمِيعُ\s*\{/g, "السَّمِيعُ");
        value = value.replace(/حُجَِّت(?=\s)/g, "حُجَّتِي");
        value = value.replace(/تَْحمِــــلُنِ بِهِ إِلَ عِليِّين/g, "تَحْمِلُنِي بِهِ إِلَى عِلِّيِّين");
      }
      return value;
    }
    const WIRD_FORMULA_VERSION = 5;
    const CORRECTED_DEFAULT_WIRD_MORNING = DEFAULT_WIRD_MORNING;
    const CORRECTED_DEFAULT_WIRD_EVENING = DEFAULT_WIRD_EVENING;
    const DEFAULT_WIRD = CORRECTED_DEFAULT_WIRD_MORNING;
    let wirdTextsLoaded = false, wirdTextsPromise = null;
    function applyLoadedWirdTexts(data){
      if(!data || typeof data !== "object") return;
      if(typeof data.morning === "string") DEFAULT_WIRD_MORNING = data.morning;
      if(typeof data.evening === "string") DEFAULT_WIRD_EVENING = data.evening;
      if(typeof data.fawatih === "string") DEFAULT_FAWATIH = data.fawatih;
      if(typeof data.khatam === "string") DEFAULT_KHATAM = data.khatam;
      if(typeof data.adhkarMorning === "string") DEFAULT_ADHKAR_MORNING = data.adhkarMorning;
      if(typeof data.adhkarEvening === "string") DEFAULT_ADHKAR_EVENING = data.adhkarEvening;
      if(state && state.formulas){
        if(DEFAULT_WIRD_MORNING) state.formulas.morning = DEFAULT_WIRD_MORNING;
        if(DEFAULT_WIRD_EVENING) state.formulas.evening = DEFAULT_WIRD_EVENING;
        if(DEFAULT_KHATAM) state.formulas.khatam = DEFAULT_KHATAM;
      }
      wirdTextsLoaded = true;
      if(document.getElementById("fMorning")) $("#fMorning").textContent = DEFAULT_WIRD_MORNING;
      if(document.getElementById("fEvening")) $("#fEvening").textContent = DEFAULT_WIRD_EVENING;
      if(document.getElementById("fKhatam")) $("#fKhatam").textContent = DEFAULT_KHATAM;
      if(state.user && migratePersonalFormulas(state, DEFAULT_ADHKAR_MORNING, DEFAULT_ADHKAR_EVENING)){
        saveData();
        renderAdhkar();
        renderCustom();
        renderPersonalFormulaSettings();
      }
    }
    async function loadWirdTexts(){
      if(wirdTextsLoaded) return true;
      if(!wirdTextsPromise){
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        wirdTextsPromise = fetch("./wird-texts.json?v=" + APP_RELEASE, {signal:controller.signal}).then(r => {
          if(!r.ok) throw new Error("wird-texts " + r.status);
          return r.json();
        }).then(data => {
          const keys = ["morning","evening","fawatih","khatam","adhkarMorning","adhkarEvening"];
          if(data?.release !== APP_RELEASE || keys.some(key => typeof data[key] !== "string" || !data[key].trim())){
            throw new Error("Incomplete or mismatched Wird texts");
          }
          applyLoadedWirdTexts(data);
          return true;
        }).catch(() => { wirdTextsPromise = null; return false; })
          .finally(() => clearTimeout(timeout));
      }
      return wirdTextsPromise;
    }

    let state = {
      user:null,
      userId:null,
      points:0,
      images:{banner:LIBRARY[0].src, login:LIBRARY[0].src, khatam:LIBRARY[0].src, fawatih:"images/sheikh-dua.jpg", adhkarMorning:"images/sheikh-mosque.jpg", adhkarEvening:"images/sheikh-blue.jpg"},
      formulas:{morning:CORRECTED_DEFAULT_WIRD_MORNING, evening:CORRECTED_DEFAULT_WIRD_EVENING, khatam:DEFAULT_KHATAM, istighfar:DEFAULT_ISTIGHFAR, salat:DEFAULT_SALAT},
      personalFormulas:[],
      wirdFormulaVersion:WIRD_FORMULA_VERSION,
      agenda:[{title:"مراجعة ورد الأسبوع", date:"", time:"20:00", note:""}],
      occasions:{hidden:[], mawlids:[]},
      prayers:{}, nawafil:{}, wird:{morning:false, evening:false, fawatihMorning:false, fawatihEvening:false},
      adhkar:{morning:false, evening:false},
      ramadan:{tarawih:false, tahajjud:false},
      counters:[
        {id:"istighfar", name:"الاستغفار", formula:"أستغفر الله", window:"من العصر إلى المغرب", min:100, target:100, count:0, time:"16:00"},
        {id:"salat", name:"الصلاة على النبي ﷺ", formula:"اللهم صلِّ على سيدنا محمد", window:"من الصبح إلى العصر", min:100, target:100, count:0, time:"10:00"}
      ],
      night:{nameIdx:0, nameCounts:{}, today:0, min:2000, target:2000, nightLog:{}},
      quran:{unit:"ayah", readMode:"ayah", read:0, readTarget:5, mem:0, memTarget:5, rev:0, revTarget:5, totalKhatmas:0},
      custom:[], weeklyDone:{}, monthlyDone:{}, itemsOff:{},
      notifs:[], notifSettings:{channel:"none", reminders:false, cats:{prayers:true, dhikr:true, deeds:true, agenda:true}},
      finishedDays:[], dhikrLog:{}, moodLog:{}, reportFocus:null, sections:{quran:true, weekly:true, monthly:true, mood:true}, gam:null,
      wardHistory:{}, wardPrefs:{focus:"none", readerSize:"normal"}, wardReader:{},
      prayerPrefs:{city:"zagazig", lat:30.5877, lng:31.5020, method:"egypt", madhab:"shafii", hijriAdjust:0, offsets:{fajr:0,dhuhr:0,asr:0,maghrib:0,isha:0}},
      dayStart:4, dayStartMode:"fajr"
    };
    state.gam = gamDefaults();
    NIGHT_NAMES.forEach(n => state.night.nameCounts[n] = 0);
    PRAYERS.forEach(p => state.prayers[p.id] = {done:false, mode:"جماعة", ontime:"في وقتها", sunnahDone:{}, khatam:false});
    NAWAFIL.forEach(([id]) => state.nawafil[id] = false);

    const WEEKLY_DEFAULTS = [
      {id:"kahf", name:"سورة الكهف", note:"يوم الجمعة"},
      {id:"silah", name:"صلة الرحم", note:"اتصال أو زيارة"},
      {id:"sadaqaW", name:"صدقة الأسبوع", note:"ولو بالقليل"},
      {id:"hadra", name:"الحضرة الخليلية", note:"هل تم حضورها؟"}
    ];
    const MONTHLY_DEFAULTS = [
      {id:"khatma", name:"ختمة قراءة القرآن", note:"إتمام ختمة هذا الشهر", type:"count", target:30, unit:"جزء"},
      {id:"ayam", name:"صيام الأيام البيض", note:"١٣ و١٤ و١٥ من الشهر الهجري"},
      {id:"sadaqaM", name:"صدقة الشهر", note:"ولو بالقليل"},
      {id:"ahl", name:"زيارة آل البيت", note:"هل تمت الزيارة؟"},
      {id:"nafha", name:"تقديم نفحة", note:"تُقدَّم مرة في الشهر"},
      {id:"khatmaGroup", name:"ختمة جماعية", note:"ختمة مع الأهل أو الأصحاب"}
    ];
    WEEKLY_DEFAULTS.forEach(d => state.weeklyDone[d.id] = false);
    state.monthlyDone = {khatma:0, ayam:false, sadaqaM:false, ahl:false, nafha:false, khatmaGroup:false};
    const profileDefaults = JSON.stringify(state);

    /* ---------- حفظ البيانات على الموبايل (تخزين محلي دائم على الجهاز) ---------- */
    const STORAGE_KEY = "alwird_khalili_phone_v1";
    /* ---------- حسابات متعددة على نفس الهاتف ----------
       فهرس الحسابات محفوظ في USERS_KEY: [{id, name, lock}] لكل حساب،
       وبيانات كل حساب محفوظة في مفتاح خاص بيه (userStorageKey) عشان حسابات
       نفس الهاتف تفضل منفصلة داخل التطبيق. */
    const USERS_KEY = "alwird_khalili_users_v2";
    const PREVIEW_USERS_KEY = "alwird_preview_khalili_users_v2";
    const PREVIEW_STORAGE_KEY = "alwird_preview_khalili_phone_v1";
    let usersIndex = {users:[], lastUserId:null, sessionUserId:null};
    let usersIndexRaw = null;
    function userStorageKey(id){ return STORAGE_KEY + "__u_" + id; }
    function currentStorageKey(){ return state.userId ? userStorageKey(state.userId) : STORAGE_KEY; }
    function saveUsersIndex(){
      if(!storageOK) return false;
      try{
        if(localStorage.getItem(USERS_KEY) !== usersIndexRaw) return false;
        const next = JSON.stringify(usersIndex);
        localStorage.setItem(USERS_KEY, next);
        usersIndexRaw = next;
        return true;
      }catch(e){ return false; }
    }
    function findUserByName(name){
      const n = String(name || "").trim();
      return usersIndex.users.find(u => u.name === n) || null;
    }
    function currentUserRec(){ return usersIndex.users.find(u => u.id === state.userId) || null; }
    function hex(bytes){
      return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
    }
    async function deriveLock(pin, salt){
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey("raw", encoder.encode(pin), "PBKDF2", false, ["deriveBits"]);
      const bytes = await crypto.subtle.deriveBits({
        name:"PBKDF2", salt, iterations:600000, hash:"SHA-256"
      }, key, 256);
      return hex(new Uint8Array(bytes));
    }
    async function makeLock(pin){
      if(!pin) return null;
      const salt = crypto.getRandomValues(new Uint8Array(16));
      return {salt:hex(salt), hash:await deriveLock(pin, salt)};
    }
    async function matchesLock(rec, pin){
      if(!rec.lock) return pin === "";
      if(!pin || !/^[a-f0-9]{32}$/.test(rec.lock.salt || "")) return false;
      const salt = Uint8Array.from(rec.lock.salt.match(/../g), b => parseInt(b, 16));
      return await deriveLock(pin, salt) === rec.lock.hash;
    }
    function localIndex(raw){
      if(!raw) return {users:[], lastUserId:null, sessionUserId:null};
      const parsed = JSON.parse(raw);
      if(!Array.isArray(parsed?.users)) throw new Error("Invalid account list");
      return {...parsed, users:parsed.users.filter(u =>
        typeof u?.id === "string" && /^[a-z0-9_-]+$/i.test(u.id) && typeof u.name === "string" && u.name.trim()
      )};
    }
    async function loadUsersIndex(){
      if(!storageOK) return;
      usersIndexRaw = localStorage.getItem(USERS_KEY);
      usersIndex = localIndex(usersIndexRaw);
      const previous = JSON.stringify(usersIndex);
      if(!usersIndex.users.length){
        const old = localStorage.getItem(STORAGE_KEY);
        if(old){
          const data = JSON.parse(old);
          if(!validateSnapshot(data)) throw new Error("Invalid legacy profile");
          const id = "legacy";
          const name = String(data.user?.name || "علاء");
          if(localStorage.getItem(userStorageKey(id)) === null) localStorage.setItem(userStorageKey(id), old);
          usersIndex = {users:[{id, name, lock:null}], lastUserId:id, sessionUserId:data.user?.name ? id : null};
        }
      }
      let previewRaw = null;
      let preview = null;
      if(!usersIndex.previewImported){
        previewRaw = localStorage.getItem(PREVIEW_USERS_KEY);
        preview = localIndex(previewRaw);
        const previousPreview = localStorage.getItem(PREVIEW_STORAGE_KEY);
        const imported = new Map();
        for(const rec of preview.users){
          const raw = localStorage.getItem(PREVIEW_STORAGE_KEY + "__u_" + rec.id);
          const matching = usersIndex.users.find(u => u.id === rec.id && u.name === rec.name);
          if(matching && raw === localStorage.getItem(userStorageKey(matching.id))){
            imported.set(rec.id, matching.id);
            continue;
          }
          const id = "preview-" + rec.id;
          const baseName = findUserByName(rec.name) ? rec.name + " (من التجربة)" : rec.name;
          let name = baseName;
          let suffix = 2;
          while(findUserByName(name)) name = baseName + " " + suffix++;
          if(raw !== null && localStorage.getItem(userStorageKey(id)) === null) localStorage.setItem(userStorageKey(id), raw);
          if(!usersIndex.users.some(u => u.id === id)) usersIndex.users.push({...rec, id, name});
          imported.set(rec.id, id);
        }
        if(!preview.users.length && previousPreview){
          const data = JSON.parse(previousPreview);
          if(validateSnapshot(data)){
            const id = "preview-legacy";
            const original = String(data.user?.name || "الحساب السابق");
            let name = original;
            let suffix = 2;
            while(findUserByName(name)) name = original + " (من التجربة " + suffix++ + ")";
            if(localStorage.getItem(userStorageKey(id)) === null) localStorage.setItem(userStorageKey(id), previousPreview);
            usersIndex.users.push({id, name, lock:null});
            imported.set(id, id);
          }
        }
        usersIndex.lastUserId ||= imported.get(preview.lastUserId) || usersIndex.users[0]?.id || null;
        if(!usersIndexRaw && !usersIndex.sessionUserId) usersIndex.sessionUserId = imported.get(preview.sessionUserId) || null;
        usersIndex.previewImported = true;
      }
      await Promise.all(usersIndex.users.map(async rec => {
        if(typeof rec.password !== "string") return;
        rec.lock = await makeLock(rec.password);
        delete rec.password;
      }));
      if(JSON.stringify(usersIndex) !== previous && !saveUsersIndex()) throw new Error("Account migration conflict");
      if(previewRaw && preview && localStorage.getItem(PREVIEW_USERS_KEY) === previewRaw){
        // Profiles remain available under both keys. Remove duplicated plaintext credentials.
        for(const rec of preview.users) delete rec.password;
        try{ localStorage.setItem(PREVIEW_USERS_KEY, JSON.stringify(preview)); }catch(e){}
      }
    }
    async function createUserRec(name, pass){
      const n = String(name || "").trim();
      if(!n) return {error:"اكتب اسم الحساب أولًا."};
      const p = String(pass == null ? "" : pass);
      if(p && p.length < 4) return {error:"اكتب ٤ أحرف أو أرقام على الأقل، أو سيب الرمز فاضي."};
      if(findUserByName(n)) return {error:"فيه حساب بالاسم ده على الجهاز. اختار اسم تاني أو ادخل بحسابك."};
      let lock;
      try{ lock = await makeLock(p); }
      catch(e){ return {error:"تعذّر إعداد رمز القفل. افتح التطبيق من رابط HTTPS."}; }
      if(findUserByName(n)) return {error:"فيه حساب بالاسم ده على الجهاز."};
      const rec = {id:"u" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), name:n, lock};
      const previousId = usersIndex.lastUserId;
      usersIndex.users.push(rec);
      usersIndex.lastUserId = rec.id;
      if(!saveUsersIndex()){
        usersIndex.users.pop();
        usersIndex.lastUserId = previousId;
        return {error:"تعذّر حفظ الحساب. حدّث الصفحة وتأكد من مساحة التخزين."};
      }
      return {rec};
    }
    function dayKey(d){ d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    /* يوم الورد بيبدأ ٤ الفجر مش ١٢ بالليل: اللي بيسجله بعد نص الليل لحد ٤ الفجر
       بيتحسب على نفس اليوم، فمش لازم يخلص قبل ١٢. الساعة دي هي الافتراضية،
       وبيغيّرها من الإعدادات ← «بداية يومي». */
    const DAY_START_HOUR = 4;
    const HOUR_TXT = {0:"١٢ بالليل", 1:"١ الفجر", 2:"٢ الفجر", 3:"٣ الفجر", 4:"٤ الفجر", 5:"٥ الفجر", 6:"٦ الصبح", 7:"٧ الصبح", 8:"٨ الصبح", 9:"٩ الصبح", 10:"١٠ الصبح", 11:"١١ الصبح", 12:"١٢ الضهر"};
    function dayStartHour(){
      const h = Number(state && state.dayStart);
      return (isFinite(h) && h >= 0 && h <= 12) ? Math.floor(h) : DAY_START_HOUR;
    }
    function dayStartMode(){
      return state && state.dayStartMode === "fixed" ? "fixed" : "fajr";
    }
    function savedDayStartMode(saved){
      // Profiles saved before the mode existed used a fixed hour, including the default 04:00.
      return saved.dayStartMode === "fajr" ? "fajr" : "fixed";
    }
    function dayStartInfo(calDate, pp = state && state.prayerPrefs){
      if(dayStartMode() === "fixed" || !pp || typeof calcPrayerTimes !== "function"){
        return {minutes:dayStartHour() * 60, fallback:false, fixed:true};
      }
      const lat = Number(pp.lat), lng = Number(pp.lng);
      if(!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 66.5){
        return {minutes:DAY_START_HOUR * 60, fallback:true, fixed:false};
      }
      const tz = typeof cityTimezoneOffsetHours === "function" ? cityTimezoneOffsetHours(calDate, pp) : -calDate.getTimezoneOffset() / 60;
      const times = calcPrayerTimes(calDate, lat, lng, tz, pp.method || "egypt", pp.madhab || "shafii", pp.offsets || {});
      if(Number.isFinite(times?.fajr) && times.fajr >= 0 && times.fajr < 720){
        return {minutes:times.fajr, fallback:false, fixed:false};
      }
      return {minutes:DAY_START_HOUR * 60, fallback:true, fixed:false};
    }
    function dayStartMinutes(calDate = new Date(), pp = state && state.prayerPrefs){
      return dayStartInfo(calDate, pp).minutes;
    }
    function todayKey(now = new Date()){
      const parts = typeof cityWallParts === "function" ? cityWallParts(now, state && state.prayerPrefs) : null;
      const y = parts ? parts.year : now.getFullYear();
      const m = parts ? parts.month : now.getMonth() + 1;
      const d = parts ? parts.day : now.getDate();
      const hh = parts ? parts.hour : now.getHours();
      const mm = parts ? parts.minute : now.getMinutes();
      const day = new Date(y, m - 1, d);
      if(hh * 60 + mm < dayStartMinutes(day)) day.setDate(day.getDate() - 1);
      return dayKey(day);
    }
    function nightKey(now = new Date()){
      const parts = typeof cityWallParts === "function" ? cityWallParts(now, state && state.prayerPrefs) : null;
      const y = parts ? parts.year : now.getFullYear();
      const m = parts ? parts.month : now.getMonth() + 1;
      const d = parts ? parts.day : now.getDate();
      const hh = parts ? parts.hour : now.getHours();
      const mm = parts ? parts.minute : now.getMinutes();
      const cal = new Date(y, m - 1, d);
      const startM = dayStartMinutes(cal);
      if(hh * 60 + mm < startM) cal.setDate(cal.getDate() - 1);
      return dayKey(cal);
    }
    /* سطر صغير في الإعدادات بيوضّح يومه الحالي وامتى بيخلص */
    function renderDayStartLine(){
      const el = document.getElementById("dayStartNow");
      if(!el) return;
      const mode = dayStartMode();
      const modeSel = document.getElementById("dayStartMode");
      if(modeSel) modeSel.value = mode;
      const fixedWrap = document.getElementById("dayStartFixedWrap");
      if(fixedWrap) fixedWrap.classList.toggle("hidden", mode !== "fixed");
      const sel = document.getElementById("dayStartHour");
      if(sel) sel.value = String(dayStartHour());
      const tk = todayKey();
      let dayTxt = tk;
      try{ dayTxt = dkParse(tk).toLocaleDateString("ar-EG", {weekday:"long", day:"numeric", month:"long"}); }catch(e){}
      const hijri = typeof getHijriInfo === "function" ? getHijriInfo(dkParse(tk)) : {text:""};
      const dateButton = $("#activeDayLabel");
      let sunnahTag = "";
      try{
        const dObj = dkParse(tk);
        const dow = dObj.getDay();
        const adj = Number(state.prayerPrefs?.hijriAdjust) || 0;
        const adjD = new Date(dObj.getFullYear(), dObj.getMonth(), dObj.getDate() + adj);
        const hDay = parseInt(new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day:"numeric"}).format(adjD), 10) || 0;
        const isWhite = hDay === 13 || hDay === 14 || hDay === 15;
        const isMonThu = dow === 1 || dow === 4;
        if(isWhite && isMonThu) sunnahTag = " · الأيام البيض وسُنة";
        else if(isWhite) sunnahTag = " · الأيام البيض";
        else if(isMonThu) sunnahTag = " · صيام سُنة";
        if(dateButton){
          dateButton.style.borderColor = sunnahTag ? "var(--gold)" : "";
          dateButton.style.background = sunnahTag ? "var(--gold-soft)" : "";
        }
      }catch(e){}
      dateButton.textContent = "يوم التسجيل: " + dayTxt + (hijri.text ? " · " + hijri.text : "") + sunnahTag;
      dateButton.title = dateButton.textContent;
      if(mode === "fixed"){
        el.textContent = "دلوقتي: يومك الحالي " + dayTxt + "، وبيخلص الساعة " + (HOUR_TXT[dayStartHour()] || "٤ الفجر") + ".";
      } else {
        const nextDate = dkParse(dkAddDays(tk, 1));
        const info = dayStartInfo(nextDate);
        const cityObj = typeof cityById === "function" ? cityById(state.prayerPrefs?.city) : null;
        const cityTxt = cityObj ? cityObj.name : "موقعك";
        const timeTxt = typeof formatMinutes12 === "function" ? formatMinutes12(info.minutes) : "٤:٠٠ ص";
        el.textContent = "دلوقتي: يومك الحالي " + dayTxt + "، وبيخلص " +
          (info.fallback ? "احتياطيًا الساعة ٤:٠٠ ص (لتعذّر حساب الفجر في خط العرض)" : "عند أذان الفجر القادم (" + timeTxt + ")") +
          " — حسب " + cityTxt + ".";
      }
    }
    function migrateActiveDayKey(oldKey, newKey){
      if(!oldKey || !newKey || newKey === oldKey) return false;
      state.finishedDays = state.finishedDays || [];
      const moved = state.finishedDays.filter(d => d && d.key === oldKey);
      state.finishedDays = state.finishedDays.filter(d => !(d && d.key === oldKey));
      let pct = 0;
      try{ pct = progressParts().pct; }catch(e){}
      moved.forEach(d => { pct = Math.max(pct, Number(d.pct) || 0); });
      const ex = state.finishedDays.find(d => d && d.key === newKey);
      if(ex) ex.pct = Math.max(Number(ex.pct) || 0, pct);
      else state.finishedDays.push({date:new Date().toLocaleDateString("ar-EG"), key:newKey, pct});
      dedupeFinishedDays();
      rekeyGamificationDay(oldKey, newKey);
      rekeyProfileDay(oldKey, newKey);
      return true;
    }
    /* تغيير بداية اليوم: لو التغيير نقل «دلوقتي» ليوم تاني، بننقل تسجيل اليوم
       معاه — ما بنفتحش يوم جديد فاضي وما بنضيّعش اللي عمله. */
    function setDayStart(h){
      const next = (isFinite(h) && h >= 0 && h <= 12) ? Math.floor(h) : DAY_START_HOUR;
      const oldKey = todayKey();
      state.dayStart = next;
      const newKey = todayKey();
      const movedTxt = migrateActiveDayKey(oldKey, newKey) ? " — وتسجيل اليوم اتنقل معاه" : "";
      setLoadedPeriods(newKey);
      try{ renderDayStartLine(); renderAll(); }catch(e){}
      saveData();
      toast("بداية اليوم بقت " + (HOUR_TXT[next] || "٤ الفجر") + movedTxt);
    }
    function setDayStartMode(mode){
      const nextMode = mode === "fixed" ? "fixed" : "fajr";
      const oldKey = todayKey();
      state.dayStartMode = nextMode;
      const newKey = todayKey();
      const movedTxt = migrateActiveDayKey(oldKey, newKey) ? " — وتسجيل اليوم اتنقل معاه" : "";
      setLoadedPeriods(newKey);
      try{ renderDayStartLine(); renderAll(); }catch(e){}
      saveData();
      toast((nextMode === "fajr" ? "تم تفعيل حدّ اليوم من الفجر إلى الفجر" : "تم تفعيل الساعة الثابتة لبداية اليوم") + movedTxt);
    }
    function monthKey(day = todayKey()){ return (typeof day === "string" ? day : dayKey(day)).slice(0, 7); }
    function weekKey(day = todayKey()){
      const date = typeof day === "string" ? dkParse(day) : new Date(day.getFullYear(), day.getMonth(), day.getDate());
      date.setDate(date.getDate() - (date.getDay() + 6) % 7);
      return dayKey(date);
    }
    let storageOK = true;
    try{ localStorage.setItem(STORAGE_KEY + "__t", "1"); localStorage.removeItem(STORAGE_KEY + "__t"); }catch(e){ storageOK = false; }
    let lastSaveAt = null, saveTimer = null, quotaWarned = false;
    let lastStoredRaw = null, lastSavedSignature = null, storageConflict = false, storageCorrupt = false, storageWriteFailed = false;
    function setSaveStatus(){
      const warning = storageConflict ? "⚠ البيانات اتغيرت في نافذة تانية. نزّل نسخة من تغييراتك لو محتاجها، وحدّث الصفحة قبل ما تكمل."
        : storageCorrupt ? "⚠ فيه مشكلة في قراءة الحفظ القديم. نزّل الملف المحفوظ من الإعدادات قبل تغييره، أو استرجع نسخة سليمة."
        : !storageOK || storageWriteFailed ? "⚠ الحفظ غير متاح حاليًا. نزّل نسخة احتياطية من الإعدادات لو محتاج تحفظ تغييراتك."
        : "";
      const txt = lastSaveAt ? "💾 <b>محفوظ على موبايلك</b> — آخر حفظ " + lastSaveAt
        : "💾 الحفظ على الموبايل مفعّل — كل تسجيل يتحفظ تلقائيا";
      const compact = lastSaveAt ? "💾 محفوظ على الموبايل" : "💾 الحفظ التلقائي مفعّل";
      const header = $("#saveStatus"), settings = $("#saveStatus2");
      if(header) header.innerHTML = warning || '<span class="save-status-short">' + compact + '</span><span class="save-status-full">' + txt + '</span>';
      if(settings) settings.innerHTML = warning || txt;
    }
    function snapshot(){
      return { v:3, savedAt:Date.now(), meta:{day:state._loadedDay || todayKey(), week:state._loadedWeek || weekKey(), month:state._loadedMonth || monthKey()},
        user:state.user, points:state.points, images:state.images, formulas:state.formulas, wirdFormulaVersion:state.wirdFormulaVersion,
        personalFormulas:state.personalFormulas,
        agenda:state.agenda, occasions:state.occasions, prayers:state.prayers, nawafil:state.nawafil, wird:state.wird, adhkar:state.adhkar,
        counters:state.counters, night:state.night, quran:state.quran, custom:state.custom,
        weeklyDone:state.weeklyDone, monthlyDone:state.monthlyDone, itemsOff:state.itemsOff,
        notifs:state.notifs.slice(0, 30), notifSettings:state.notifSettings, sections:state.sections, finishedDays:state.finishedDays, dhikrLog:state.dhikrLog, moodLog:state.moodLog, reportFocus:state.reportFocus, gam:state.gam,
        dayStart:dayStartHour(), dayStartMode:dayStartMode(), wardHistory:state.wardHistory, wardTrackingStart:state.wardTrackingStart, wardPrefs:state.wardPrefs, wardReader:state.wardReader, prayerPrefs:state.prayerPrefs };
    }
    function snapshotSignature(s){ return JSON.stringify({...s, savedAt:0}); }
    function profileHasCurrentStorage(){
      if(!state.userId || !storageOK) return false;
      try{
        if(localStorage.getItem(currentStorageKey()) !== lastStoredRaw){
          storageConflict = true;
          setSaveStatus();
          return false;
        }
        return true;
      }catch(e){
        storageOK = false;
        setSaveStatus();
        return false;
      }
    }
    function saveData(options){
      const restoring = options?.restore === true;
      if(saveTimer !== null){ clearTimeout(saveTimer); saveTimer = null; }
      if(!state.user || !state.userId || !storageOK || (storageCorrupt && !restoring)){ setSaveStatus(); return false; }
      if(!profileHasCurrentStorage()) return false;
      const rolled = rollProfilePeriods();
      if(rolled) renderAll();
      logDhikr();
      const s = snapshot();
      const sig = snapshotSignature(s);
      if(sig === lastSavedSignature && !restoring) return true;
      function commit(next){
        const raw = JSON.stringify(next);
        localStorage.setItem(currentStorageKey(), raw);
        lastStoredRaw = raw;
      }
      try{
        commit(s);
      }catch(e){
        if(restoring) return false;
        if(options?.keepImages){
          storageWriteFailed = true;
          setSaveStatus();
          return false;
        }
        try{
          const images = {...s.images};
          ["banner", "login", "khatam"].forEach(k => {
            if(String(images[k]).startsWith("data:") && !LIBRARY.some(img => img.src === images[k])) images[k] = LIBRARY[0].src;
          });
          commit({...s, images});
          if(!quotaWarned){ quotaWarned = true; toast("مساحة حفظ الموبايل امتلأت — اتحفظت بياناتك، لكن الصور المرفوعة الكبيرة اتشالت من النسخة المحفوظة"); }
        }catch(e2){ storageWriteFailed = true; setSaveStatus(); return false; }
      }
      lastSavedSignature = sig;
      storageCorrupt = false;
      storageConflict = false;
      storageWriteFailed = false;
      lastSaveAt = new Date().toLocaleTimeString("ar-EG", {hour:"numeric", minute:"2-digit"});
      setSaveStatus();
      return true;
    }
    function saveDataSoon(){ if(saveTimer !== null) clearTimeout(saveTimer); saveTimer = setTimeout(saveData, 700); }
    function cancelPendingSave(){ if(saveTimer !== null) clearTimeout(saveTimer); saveTimer = null; }
    function flushSave(){ if(saveTimer !== null) saveData(); }
    window.addEventListener("pagehide", flushSave);
    window.addEventListener("storage", e => {
      if(state.userId && (e.key === currentStorageKey() || e.key === null)) profileHasCurrentStorage();
    });
    function resetDaily(){
      PRAYERS.forEach(p => { const old = state.prayers[p.id] || {}; state.prayers[p.id] = {done:false, mode:old.mode || "جماعة", ontime:"في وقتها", sunnahDone:{}, khatam:false}; });
      NAWAFIL.forEach(([id]) => state.nawafil[id] = false);
      state.wird = {morning:false, evening:false, fawatihMorning:false, fawatihEvening:false};
      state.adhkar = {morning:false, evening:false};
      state.ramadan = {tarawih:false, tahajjud:false};
      state.counters.forEach(c => c.count = 0);
      state.night.today = 0;
      state.quran.surahStatus = "";
      state.quran.surahVerses = 0;
      state.quran.surahProgress = {};
      state.quran.read = 0; state.quran.mem = 0; state.quran.rev = 0;
      state.custom.forEach(d => { if(d.period === "daily"){ d.done = false; d.count = 0; } });
    }
    function resetWeekly(){
      WEEKLY_DEFAULTS.forEach(d => state.weeklyDone[d.id] = false);
      if(state.gam) state.gam.weeklyAt = {};
      state.custom.forEach(d => { if(d.period === "weekly"){ d.done = false; d.count = 0; } });
    }
    function resetMonthly(){
      state.monthlyDone = {khatma:0, ayam:false, sadaqaM:false, ahl:false, nafha:false, khatmaGroup:false};
      state.custom.forEach(d => { if(d.period === "monthly"){ d.done = false; d.count = 0; } });
    }
    function periodsFor(day = todayKey()){
      const calendarDay = dkParse(day);
      return {day, week:weekKey(calendarDay), month:day.slice(0, 7)};
    }
    function setLoadedPeriods(day, meta){
      const periods = periodsFor(day);
      state._loadedDay = periods.day;
      state._loadedWeek = meta?.week || periods.week;
      state._loadedMonth = meta?.month || periods.month;
    }
    function rollProfilePeriods(){
      const periods = periodsFor();
      const prevDay = state._loadedDay;
      const dayChanged = !!prevDay && prevDay !== periods.day;
      const weekChanged = !!state._loadedWeek && state._loadedWeek !== periods.week;
      const monthChanged = !!state._loadedMonth && state._loadedMonth !== periods.month;
      if(dayChanged){
        const entries = [];
        const {pct} = progressParts(null, entries);
        logDhikr(prevDay);
        if(typeof syncWardHistory === "function") syncWardHistory(prevDay);
        autoRecordDay(pct, entries, prevDay);
        if(prevDay < periods.day){
          if(state.gam?.ozr?.active && dataDate(state.gam.ozr.startDay) && prevDay >= state.gam.ozr.startDay){
            state.gam.ozrDays = state.gam.ozrDays || {};
            state.gam.protectedDays = state.gam.protectedDays || {};
            state.gam.ozrDays[prevDay] = true;
            state.gam.protectedDays[prevDay] = true;
          }
          gamRollover(prevDay, periods.day);
        }
        resetDaily();
      }
      if(weekChanged) resetWeekly();
      if(monthChanged) resetMonthly();
      setLoadedPeriods(periods.day);
      return dayChanged || weekChanged || monthChanged;
    }
    function rekeyProfileDay(oldKey, newKey){
      logDhikr(oldKey);
      const current = state.dhikrLog[oldKey];
      const existing = state.dhikrLog[newKey] || {};
      state.night.today = Math.max(current.night, Number(existing.night) || 0);
      state.counters.forEach(c => { c.count = Math.max(current[c.id], Number(existing[c.id]) || 0); });
      delete state.dhikrLog[oldKey];
      logDhikr(newKey);
      if(typeof syncWardHistory === "function") syncWardHistory(oldKey);
      const history = state.wardHistory || (state.wardHistory = {});
      if(history[oldKey]){
        const moved = history[oldKey], target = history[newKey] || {};
        Object.keys(moved).forEach(id => {
          if(!target[id] || moved[id] === "done") target[id] = moved[id];
        });
        history[newKey] = target;
        delete history[oldKey];
      }
    }
    function dataRecord(value){ return !!value && typeof value === "object" && !Array.isArray(value); }
    function dataDate(value){ return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && dayKey(dkParse(value)) === value; }
    function safeSnapshotTree(value, depth = 0){
      if(depth > 16) return false;
      if(typeof value === "number") return Number.isFinite(value);
      if(!value || typeof value !== "object") return true;
      return Object.keys(value).every(key =>
        key !== "__proto__" && key !== "prototype" && key !== "constructor" && safeSnapshotTree(value[key], depth + 1));
    }
    function validateSnapshot(s){
      if(!dataRecord(s) || !safeSnapshotTree(s) ||
        (s.v != null && ![1, 2, 3].includes(s.v)) ||
        !dataRecord(s.user) || typeof s.user.name !== "string" || !s.user.name.trim()) return false;
      if(!s.prayers && !s.wird && !s.counters && !s.quran && s.points == null) return false;
      const records = ["images", "formulas", "notifSettings", "sections", "itemsOff", "prayers", "nawafil",
        "wird", "adhkar", "night", "quran", "weeklyDone", "monthlyDone", "dhikrLog", "moodLog", "gam", "meta", "wardHistory", "wardPrefs", "wardReader", "prayerPrefs"];
      if(records.some(k => s[k] != null && !dataRecord(s[k]))) return false;
      if(s.personalFormulas != null && (!Array.isArray(s.personalFormulas) ||
        s.personalFormulas.some(f => !dataRecord(f) || typeof f.id !== "string" || !/^[\w-]+$/.test(f.id) ||
          typeof f.name !== "string" || !f.name.trim() || typeof f.text !== "string" || !f.text.trim() ||
          !Object.hasOwn(PERSONAL_FORMULA_PLACES, f.place)) ||
        new Set(s.personalFormulas.map(f => f.id)).size !== s.personalFormulas.length)) return false;
      if(s.occasions != null && !validOccasionSettings(s.occasions)) return false;
      if(s.dayStartMode != null && !["fajr", "fixed"].includes(s.dayStartMode)) return false;
      if(["agenda", "counters", "custom", "notifs", "finishedDays"].some(k =>
        s[k] != null && (!Array.isArray(s[k]) || !s[k].every(dataRecord)))) return false;
      if(s.meta && ((s.meta.day && !dataDate(s.meta.day)) || (s.meta.week && !dataDate(s.meta.week)) ||
        (s.meta.month && (typeof s.meta.month !== "string" || !dataDate(s.meta.month + "-01"))))) return false;
      if(s.finishedDays?.some(d => !dataDate(d.key) && !(s.v !== 3 && !d.key && typeof d.date === "string"))) return false;
      if(s.points != null && (typeof s.points !== "number" || s.points < 0)) return false;
      if(s.notifSettings?.cats !== undefined && !dataRecord(s.notifSettings.cats)) return false;
      if(s.night?.nameCounts !== undefined && !dataRecord(s.night.nameCounts)) return false;
      if(s.night?.nightLog !== undefined && !dataRecord(s.night.nightLog)) return false;
      if(s.prayers && Object.values(s.prayers).some(p => !dataRecord(p) ||
        (p.sunnahDone !== undefined && !dataRecord(p.sunnahDone)) ||
        (p.mode != null && !["جماعة", "فردية"].includes(p.mode)) ||
        (p.ontime != null && !["في وقتها", "قضاء"].includes(p.ontime)))) return false;
      if(s.custom?.some(d => typeof d.id !== "string" || !/^[\w-]+$/.test(d.id) || typeof d.name !== "string" ||
        !["daily", "weekly", "monthly"].includes(d.period) || !["check", "count"].includes(d.type))) return false;
      if(s.counters?.some(c => typeof c.id !== "string" ||
        ["name", "window"].some(k => c[k] != null && (typeof c[k] !== "string" || /[<>]/.test(c[k]))) ||
        ["min", "target", "count"].some(k => c[k] != null && (typeof c[k] !== "number" || c[k] < 0)))) return false;
      if(s.gam){
        const maps = ["badges", "ledger", "chal", "nextTarget", "lastTarget", "hits", "lastEvent",
          "explicitDays", "protectedDays", "confirmedDays", "nightMiles", "weeklyAt", "jabrDays", "ozrDays"];
        if(maps.some(k => s.gam[k] !== undefined && !dataRecord(s.gam[k]))) return false;
        if(s.gam.ozr !== undefined){
          if(!dataRecord(s.gam.ozr)) return false;
          if(s.gam.ozr.startDay && !dataDate(s.gam.ozr.startDay)) return false;
          if(s.gam.ozr.promptedDay && !dataDate(s.gam.ozr.promptedDay)) return false;
        }
        if(s.gam.jabrStreakMile != null && (typeof s.gam.jabrStreakMile !== "number" || s.gam.jabrStreakMile < 0)) return false;
        if(s.gam.badges && !Object.values(s.gam.badges).every(dataDate)) return false;
        if(s.gam.quests !== undefined && (!dataRecord(s.gam.quests) ||
          (s.gam.quests.ids !== undefined && (!Array.isArray(s.gam.quests.ids) ||
            !s.gam.quests.ids.every(id => typeof id === "string"))) ||
          (s.gam.quests.done !== undefined && !dataRecord(s.gam.quests.done)))) return false;
      }
      return true;
    }
    const PROFILE_WARD_IDS = ["morning", "evening", "quran"];
    const MOOD_STATES = [
      {id:"sakina", short:"سكينة", label:"سكينة وإقبال", color:"#2d8a5e", msg:"اللهم ثبّت هذا الإقبال وزدنا منه."},
      {id:"gratitude", short:"حمد", label:"حمد وانشراح", color:"#c79a2b", msg:"لئن شكرتم لأزيدنكم — أدام الله عليك نعمته."},
      {id:"steady", short:"عادي", label:"هدوء عادي", color:"#8c9a92", msg:"الثبات في الأيام العادية هو أصل المداومة."},
      {id:"tired", short:"تعب", label:"تعب أو انشغال", color:"#6c8aa6", msg:"في أيام التعب، أيسر الذكر يكفي — قليلٌ دائم خيرٌ من كثيرٍ منقطع."},
      {id:"heavy", short:"فتور", label:"ضيق أو فتور", color:"#8d7399", msg:"مرّ على القلوب أوقات ثقل — لا لوم عليك، يكفيك اليوم ما تيسّر ولو القليل."}
    ];
    const MOOD_MAP = Object.fromEntries(MOOD_STATES.map(m => [m.id, m]));
    function cleanMoodLog(value){
      const out = {};
      Object.keys(value || {}).forEach(day => {
        if(!dataDate(day) || !dataRecord(value[day])) return;
        const mood = String(value[day].mood || "");
        if(!MOOD_MAP[mood]) return;
        const note = typeof value[day].note === "string" ? value[day].note.trim().slice(0, 120) : "";
        const ts = typeof value[day].ts === "number" && Number.isFinite(value[day].ts) ? value[day].ts : Date.now();
        out[day] = note ? {mood, note, ts} : {mood, ts};
      });
      return out;
    }
    function cleanWardHistory(value){
      const history = {};
      Object.keys(value || {}).forEach(day => {
        if(!dataDate(day) || !dataRecord(value[day])) return;
        const record = {};
        PROFILE_WARD_IDS.forEach(id => {
          const status = value[day][id];
          if(status === "partial" || status === "done") record[id] = status;
        });
        if(Object.keys(record).length) history[day] = record;
      });
      return history;
    }
    function loadWardState(s){
      const p = s.wardPrefs || {}, r = s.wardReader || {};
      const position = value => typeof value === "number" ? Math.max(0, Math.min(1, value)) : 0;
      state.wardHistory = cleanWardHistory(s.wardHistory);
      const firstRecorded = Object.keys(state.wardHistory).sort()[0];
      state.wardTrackingStart = [s.wardTrackingStart, firstRecorded, todayKey()]
        .filter(day => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) && day <= todayKey())
        .sort()[0];
      state.wardPrefs = {
        focus:["morning","evening"].includes(p.focus) ? p.focus : "none",
        readerSize:p.readerSize === "large" ? "large" : "normal"
      };
      state.wardReader = {morning:position(r.morning), evening:position(r.evening)};
    }
    function applySnapshot(s){
      if(!validateSnapshot(s)) return false;
      const before = state;
      state = JSON.parse(profileDefaults);
      state.userId = before.userId;
      try{
        applySnapshotData(s);
        return true;
      }catch(e){
        state = before;
        return false;
      }
    }
    function applySnapshotData(s){
      const hadRewardLedger = !!(s.gam && s.gam.ledger && typeof s.gam.ledger === "object" && !Array.isArray(s.gam.ledger));
      state.dhikrLog = (s.dhikrLog && typeof s.dhikrLog === "object" && !Array.isArray(s.dhikrLog)) ? s.dhikrLog : {};
      state.moodLog = cleanMoodLog(s.moodLog);
      state.reportFocus = cleanReportFocus(s.reportFocus);
      state.gam = Object.assign(gamDefaults(), (s.gam && typeof s.gam === "object" && !Array.isArray(s.gam)) ? s.gam : {});
      state.gam.badges = (state.gam.badges && typeof state.gam.badges === "object") ? state.gam.badges : {};
      if(s.user && s.user.name) state.user = {name:String(s.user.name), id:state.userId || s.user.id || null};
      if(typeof s.points === "number") state.points = s.points;
      rememberHighestLevel(state);
      ["images", "formulas", "notifSettings", "sections", "itemsOff"].forEach(k => { if(s[k] && typeof s[k] === "object") Object.assign(state[k], s[k]); });
      state.personalFormulas = s.personalFormulas || [];
      if(s.occasions) state.occasions = s.occasions;
      if(state.sections.mood === undefined) state.sections.mood = true;
        /* التذكيرات اختيارية: النسخ القديمة اللي كانت مختارة تنبيهات المتصفح بتفضل شغالة،
           وغيرها بيبدأ مقفول */
        if(!s.notifSettings || s.notifSettings.reminders === undefined) state.notifSettings.reminders = state.notifSettings.channel === "browser";
      /* بداية اليوم لازم تترجع قبل ما نقارن يوم الحفظ باليوم الحالي */
      if(s.dayStart != null && isFinite(Number(s.dayStart))) state.dayStart = Math.min(12, Math.max(0, Math.floor(Number(s.dayStart))));
      state.dayStartMode = savedDayStartMode(s);
      state.gam.jabrDays = dataRecord(state.gam.jabrDays) ? state.gam.jabrDays : {};
      state.gam.ozrDays = dataRecord(state.gam.ozrDays) ? state.gam.ozrDays : {};
      state.gam.grace = Math.min(2, Math.max(0, Number(state.gam.grace) || 0));
      if(state.gam.jabrStreakMile == null) state.gam.jabrStreakMile = Math.floor(Math.max(0, Number(state.gam.lastGrace) || 0) / 2);
      const rawOzr = dataRecord(state.gam.ozr) ? state.gam.ozr : {};
      state.gam.ozr = {
        active: !!rawOzr.active,
        startDay: dataDate(rawOzr.startDay) ? rawOzr.startDay : "",
        promptedDay: dataDate(rawOzr.promptedDay) ? rawOzr.promptedDay : "",
        hideCalendar: !!rawOzr.hideCalendar
      };
      /* نقل الصيغ القديمة الافتراضية إلى الصيغ الجديدة */
      if(state.formulas.khatam === OLD_DEFAULT_KHATAM || state.formulas.khatam === OLD_DEFAULT_KHATAM_V2) state.formulas.khatam = DEFAULT_KHATAM;
      if(OLD_WIRD_MORNING_FPS.has(textFingerprint(state.formulas.morning))) state.formulas.morning = CORRECTED_DEFAULT_WIRD_MORNING;
      if(OLD_WIRD_EVENING_FPS.has(textFingerprint(state.formulas.evening))) state.formulas.evening = CORRECTED_DEFAULT_WIRD_EVENING;
      const savedWirdFormulaVersion = Math.max(0, Math.floor(Number(s.wirdFormulaVersion) || 0));
      if(DEFAULT_WIRD_MORNING) state.formulas.morning = DEFAULT_WIRD_MORNING;
      if(DEFAULT_WIRD_EVENING) state.formulas.evening = DEFAULT_WIRD_EVENING;
      state.formulas.istighfar = DEFAULT_ISTIGHFAR;
      state.formulas.salat = DEFAULT_SALAT;
      if(DEFAULT_KHATAM) state.formulas.khatam = DEFAULT_KHATAM;
      state.wirdFormulaVersion = Math.max(savedWirdFormulaVersion, WIRD_FORMULA_VERSION);
      /* The bundled portrait replaces older external images. Preserve choices
         made from the current library and images uploaded on the device. */
      ["banner", "login", "khatam", "fawatih", "adhkarMorning", "adhkarEvening"].forEach(k => {
        if(/^https?:\/\//i.test(String(state.images[k] || ""))) state.images[k] = k === "fawatih" ? "images/sheikh-dua.jpg" : k === "adhkarMorning" ? "images/sheikh-mosque.jpg" : k === "adhkarEvening" ? "images/sheikh-blue.jpg" : LIBRARY[0].src;
      });
      /* ترحيل: اختيارات المكتبة القديمة اتخزت كصورة كاملة جوه بيانات الحساب.
         نحوّلها لمسار الملف. الصور اللي المستخدم رفعها من جهازه بتفضل زي ما هي. */
      ["banner", "login", "khatam", "fawatih", "adhkarMorning", "adhkarEvening"].forEach(k => {
        const v = String(state.images[k] || "");
        const at = v.indexOf("base64,");
        if(!v.startsWith("data:image/") || at < 0) return;
        const b64 = v.slice(at + 7);
        const hit = OLD_LIBRARY_PATHS[b64.length + ":" + b64.slice(0, 64)];
        if(hit) state.images[k] = hit;
      });
      ["banner","login","khatam","fawatih","adhkarMorning","adhkarEvening"].forEach(key => {
        if(WEBP_IMAGE_MIGRATION[state.images[key]]) state.images[key] = WEBP_IMAGE_MIGRATION[state.images[key]];
        if(!validProfileImage(state.images[key])) state.images[key] = key === "fawatih" ? "images/sheikh-dua.jpg" : key === "adhkarMorning" ? "images/sheikh-mosque.jpg" : key === "adhkarEvening" ? "images/sheikh-blue.webp" : LIBRARY[0].src;
      });
      if(Array.isArray(s.agenda)) state.agenda = s.agenda;
      if(s.prayers) PRAYERS.forEach(p => { if(s.prayers[p.id]) state.prayers[p.id] = Object.assign(state.prayers[p.id], s.prayers[p.id]); });
      if(s.nawafil) Object.assign(state.nawafil, s.nawafil);
      if(s.wird) Object.assign(state.wird, s.wird);
      if(s.adhkar && typeof s.adhkar === "object") Object.assign(state.adhkar, s.adhkar);
      if(Array.isArray(s.counters)) s.counters.forEach(sc => { const c = state.counters.find(x => x.id === sc.id); if(c) Object.assign(c, sc); });
      state.counters.forEach(c => { if(c.id === "istighfar") c.formula = DEFAULT_ISTIGHFAR; if(c.id === "salat"){ c.formula = DEFAULT_SALAT; c.window = "من الصبح إلى العصر"; } });
      if(s.night && typeof s.night === "object"){ Object.assign(state.night, s.night); if(!state.night.nameCounts) state.night.nameCounts = {}; if(!dataRecord(state.night.nightLog)) state.night.nightLog = {}; NIGHT_NAMES.forEach(n => { if(typeof state.night.nameCounts[n] !== "number") state.night.nameCounts[n] = 0; }); if(typeof state.night.nameIdx !== "number" || state.night.nameIdx < 0 || state.night.nameIdx > 12) state.night.nameIdx = 0; }
      if(s.quran) {
        Object.assign(state.quran, s.quran);
        state.quran.unit = s.quran.unit === "ayah" ? "ayah" : "page";
      }
      state.quran.totalKhatmas = Math.max(state.gam?.badges?.khatma ? 1 : 0, Math.floor(Number(state.quran.totalKhatmas) || 0));
      if(s.prayerPrefs && typeof s.prayerPrefs === "object") state.prayerPrefs = Object.assign({city:"zagazig", lat:30.5877, lng:31.5020, method:"egypt", madhab:"shafii", hijriAdjust:0, offsets:{fajr:0,dhuhr:0,asr:0,maghrib:0,isha:0}}, s.prayerPrefs);
      if(Array.isArray(s.custom)) state.custom = s.custom.filter(d => d && d.id && d.name);
      if(s.weeklyDone) Object.assign(state.weeklyDone, s.weeklyDone);
      if(s.monthlyDone) Object.assign(state.monthlyDone, s.monthlyDone);
      if(Array.isArray(s.notifs)) state.notifs = s.notifs;
      if(Array.isArray(s.finishedDays)){
        state.finishedDays = s.finishedDays;
        dedupeFinishedDays();
      }
      const m = s.meta || {};
      loadWardState(s);
      const savedAt = Number(s.savedAt);
      const savedDay = savedAt > 0 && Number.isFinite(savedAt) ? todayKey(new Date(savedAt)) : todayKey();
      setLoadedPeriods(m.day || savedDay, m);
      const previousQuranDay = state._loadedDay;
      state._rolledOnLoad = rollProfilePeriods();
      migrateQuranUnit(state.quran, previousQuranDay, state._rolledOnLoad);
      migrateQuranSurahProgress(state.quran);
      /* ترحيل النسخ القديمة: النسخة اللي قبل سجل المكافآت بتتعلّم مرة واحدة
         عشان مفيش نقاط بأثر رجعي ولا نقاط مكررة بعد التحديث */
      if(!hadRewardLedger) seedRewardLedger();
    }
    /* يوم واحد = سجل واحد: لو نفس اليوم اتسجل أكتر من مرة (زي ما كان بيحصل
       لما تدوس «تسجيل نتيجة اليوم» كذا مرة) بنحتفظ بسجل واحد بأعلى نسبة */
    function dedupeFinishedDays(){
      const seen = {};
      (state.finishedDays || []).forEach(d => {
        if(!d || !d.key) return;
        const cur = seen[d.key];
        if(!cur) {
          const result = {date:d.date || d.key,key:d.key,pct:Number(d.pct)||0};
          if(Array.isArray(d.entries) && d.entries.every(e => e && typeof e.label === "string" && Number.isFinite(e.value) && e.value >= 0 && Number.isFinite(e.target) && e.target > 0)) result.entries = d.entries;
          if(d.weightMode === "equal" || d.weightMode === "fard50") result.weightMode = d.weightMode;
          if(d.pctUnverified === true) result.pctUnverified = true;
          seen[d.key] = result;
        }
        else if((Number(d.pct) || 0) > cur.pct){
          cur.pct = Number(d.pct);
          delete cur.weightMode;
        }
      });
      state.finishedDays = Object.keys(seen).sort().map(k => seen[k]);
      return state.finishedDays;
    }
    function loadDataFor(userId, savedRaw){
      if(!storageOK || !userId) return false;
      try{
        const raw = savedRaw === undefined ? localStorage.getItem(userStorageKey(userId)) : savedRaw;
        if(!raw) return false;
        return applySnapshot(JSON.parse(raw));
      }catch(e){ return false; }
    }
    function loadData(){ return loadDataFor(state.userId); }
    /* حالة فارغة تمامًا لحساب جديد: كل العدادات والتسجيلات من الصفر */
    function resetStateForNewUser(){
      const {user, userId} = state;
      state = JSON.parse(profileDefaults);
      state.user = user;
      state.userId = userId;
      if(DEFAULT_WIRD_MORNING) state.formulas.morning = DEFAULT_WIRD_MORNING;
      if(DEFAULT_WIRD_EVENING) state.formulas.evening = DEFAULT_WIRD_EVENING;
      if(DEFAULT_KHATAM) state.formulas.khatam = DEFAULT_KHATAM;
      loadWardState({});
      setLoadedPeriods(todayKey());
    }

    function toast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"), 2600); }
    async function showBrowserNotification(entry, userId){
      const {title,body,systemId:id} = entry;
      const options = {body,tag:"alwird-" + id,data:{id,userId}};
      try{
        const registration = await navigator.serviceWorker?.getRegistration();
        if(entry.read === true) return;
        if(registration?.active){
          await registration.showNotification(title, options);
          if(entry.read === true) void syncSystemNotifications(false);
          return;
        }
      }catch(e){}
      if(entry.read === true) return;
      try{
        const notification = new Notification(title, options);
        notification.onclick = () => {
          notification.close();
          if(state.userId === userId) openNotificationInbox();
        };
      }catch(e){}
    }
    function queueNotif(title, body, now = new Date()){
      const read = document.visibilityState === "visible" && $("#notifPop").classList.contains("open");
      const entry = {title, body, time:now.toLocaleTimeString("ar-EG",{hour:"numeric",minute:"2-digit"}), read};
      state.notifs.unshift(entry);
      return entry;
    }
    function addNotif(title, body, cat){
      const entry = queueNotif(title, body);
      renderNotifs();
      const s = state.notifSettings;
      if(state.userId && !entry.read && s.channel === "browser" && s.cats[cat] !== false && "Notification" in window && Notification.permission === "granted"){
        entry.systemId = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
        if(saveData()) void showBrowserNotification(entry, state.userId);
      }else{
        saveDataSoon();
      }
    }
    function renderNotifs(){
      const list = $("#notifList");
      list.innerHTML = state.notifs.length ? state.notifs.map(n =>
        `<div class="notif-item"><b>${esc(n.title)}</b><div>${esc(n.body)}</div><div class="hint">${esc(n.time)}</div></div>`).join("")
        : '<p class="hint">مفيش إشعارات لسه.</p>';
      const unread = state.notifs.reduce((count, notification) => count + (notification.read === true ? 0 : 1), 0);
      const badge = $("#bellBadge");
      badge.textContent = fmt(unread);
      badge.classList.toggle("hidden", unread === 0);
      $("#bellBtn").setAttribute("aria-label", unread ? "الإشعارات غير المقروءة: " + fmt(unread) : "الإشعارات");
    }

    async function syncSystemNotifications(reveal){
      if(!state.user || document.visibilityState !== "visible") return;
      const userId = state.userId;
      if(reveal && state.notifs.some(n => n.systemId && n.read !== true)) openNotificationInbox();
      try{
        const registration = await navigator.serviceWorker?.getRegistration();
        const notifications = await registration?.getNotifications?.() || [];
        if(state.userId !== userId || document.visibilityState !== "visible") return;
        const owned = [];
        for(const notification of notifications){
          const data = notification.data;
          if(data?.userId){
            if(data.userId === userId) owned.push([notification, state.notifs.find(n => n.systemId === data.id)]);
          }else if(!notification.tag){
            const entry = state.notifs.find(n => !n.systemId && n.title === notification.title && n.body === notification.body);
            if(entry || usersIndex.users.length === 1) owned.push([notification,entry]);
          }
        }
        if(reveal && owned.some(([,entry]) => entry && entry.read !== true)) openNotificationInbox();
        for(const [notification,entry] of owned){
          if(!entry || entry.read === true) notification.close();
        }
      }catch(e){}
    }

    /* ---------- login (حسابات متعددة على نفس الهاتف) ---------- */
    function applyLoginBg(){ $("#loginScreen").style.backgroundImage = `url("${state.images.login}")`; }
    function renderSavedUsers(){
      const box = $("#savedUsersBox"), list = $("#savedUsersList");
      if(!box || !list) return;
      if(!usersIndex.users.length){ box.classList.add("hidden"); list.innerHTML = ""; return; }
      box.classList.remove("hidden");
      const selected = $("#loginName").value.trim();
      list.innerHTML = "";
      usersIndex.users.forEach(u => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "user-chip" + (u.name === selected ? " sel" : "");
        b.textContent = u.name;
        b.addEventListener("click", () => {
          $("#loginName").value = u.name;
          $("#loginErr").textContent = "";
          renderSavedUsers();
          $("#loginPass").focus();
        });
        list.appendChild(b);
      });
    }
    $("#loginName").addEventListener("input", renderSavedUsers);
    function enterUser(rec, silent){
      setNotifPopupOpen(false);
      if(state.user && state.userId && state.userId !== rec.id) saveData();
      cancelPendingSave();
      state.userId = rec.id;
      state.user = {name:rec.name, id:rec.id};
      lastSavedSignature = null;
      lastSaveAt = null;
      storageConflict = false;
      storageWriteFailed = false;
      lastStoredRaw = null;
      try{ lastStoredRaw = localStorage.getItem(userStorageKey(rec.id)); }
      catch(e){ storageOK = false; }
      const loaded = loadDataFor(rec.id, lastStoredRaw);
      storageCorrupt = lastStoredRaw !== null && !loaded;
      if(!loaded) resetStateForNewUser();
      state.userId = rec.id;
      state.user = {name:rec.name, id:rec.id};
      usersIndex.lastUserId = rec.id;
      usersIndex.sessionUserId = rec.id;
      saveUsersIndex();
      $("#loginScreen").classList.add("hidden");
      $("#app").classList.remove("hidden");
      startNavigation();
      $("#uiName").textContent = rec.name;
      $("#avatarInit").textContent = rec.name.charAt(0);
      resetPersonalFormulaForm();
      resetMawlidForm();
      const migratedFormulas = migratePersonalFormulas(state, DEFAULT_ADHKAR_MORNING, DEFAULT_ADHKAR_EVENING);
      applyImages(); renderAll(); renderNotifs();
      if(hasLegacyPersonalFormulas()) void loadWirdTexts();
      if(loaded){
        cancelPendingSave();
        logDhikr();
        if(!state._rolledOnLoad && !migratedFormulas) lastSavedSignature = snapshotSignature(snapshot());
      }
      void syncSystemNotifications(true);
      if(!silent) addNotif("أهلا بك في الورد الخليلي", "يوم مبارك — ابدأ سجّل صلواتك وأورادك.", "deeds");
      saveData();
      checkWardReminder();
      checkReminders(new Date(), true);
      checkBackupReminder();
      maybeOpenDailyWelcomeModal();
    }
    let pinAttempts = 0, pinLockUntil = 0;
    $("#loginForm").addEventListener("submit", async e => {
      e.preventDefault();
      const nowMs = Date.now();
      if(nowMs < pinLockUntil){
        const waitSec = Math.ceil((pinLockUntil - nowMs) / 1000);
        $("#loginErr").textContent = "تمهل " + fmt(waitSec) + " ثانية قبل المحاولة مرة أخرى.";
        return;
      }
      const btn = $("#loginForm").querySelector('button[type="submit"]');
      if(btn && btn.disabled) return;
      const name = $("#loginName").value.trim();
      if(!name){ $("#loginErr").textContent = "اكتب اسمك أولًا."; return; }
      const pass = $("#loginPass").value;
      const prevTxt = btn ? btn.textContent : "";
      if(btn){ btn.disabled = true; btn.textContent = "جارٍ التحقق…"; }
      try{
        if(!usersIndex.users.length){
          /* أول حساب على الهاتف يُنشأ بالاسم ورمز القفل المدخلين. */
          const r = await createUserRec(name, pass);
          if(r.error){ $("#loginErr").textContent = r.error; return; }
          $("#loginErr").textContent = "";
          enterUser(r.rec);
          toast("حسابك اتعمل على الموبايل ده ✓");
          return;
        }
        const rec = findUserByName(name);
        if(!rec){ $("#loginErr").textContent = "الحساب ده مش موجود على الموبايل ده. اختار حسابك من القائمة أو اعمل حساب جديد من الزر اللي تحت."; return; }
        try{
          if(!(await matchesLock(rec, pass))){
            pinAttempts++;
            if(pinAttempts >= 3){
              const delaySec = Math.min(300, 5 * Math.pow(2, pinAttempts - 3));
              pinLockUntil = Date.now() + delaySec * 1000;
              $("#loginErr").textContent = "رمز القفل غير صحيح — انتظر " + fmt(delaySec) + " ثانية.";
            } else {
              $("#loginErr").textContent = "رمز القفل غير صحيح لهذا الحساب.";
            }
            return;
          }
        }catch(e){ $("#loginErr").textContent = "تعذّر التحقق من الرمز. افتح التطبيق من رابط HTTPS."; return; }
        pinAttempts = 0; pinLockUntil = 0;
        $("#loginErr").textContent = "";
        enterUser(rec);
      }finally{
        if(btn){ btn.disabled = false; btn.textContent = prevTxt; }
      }
    });
    $("#showCreateBtn").addEventListener("click", () => {
      const box = $("#createAccountBox");
      box.classList.toggle("hidden");
      if(!box.classList.contains("hidden")) $("#newUserName").focus();
    });
    $("#createAccountBtn").addEventListener("click", async () => {
      const btn = $("#createAccountBtn");
      if(btn.disabled) return;
      const prevTxt = btn.textContent;
      btn.disabled = true; btn.textContent = "جارٍ الإنشاء…";
      try{
        const r = await createUserRec($("#newUserName").value, $("#newUserPass").value);
        if(r.error){ $("#createErr").textContent = r.error; return; }
        $("#createErr").textContent = "";
        enterUser(r.rec);
        openFirstSetup();
      }finally{
        btn.disabled = false; btn.textContent = prevTxt;
      }
    });
    function logoutToLogin(prefillName){
      navSession = null;
      setNotifPopupOpen(false);
      saveData();
      cancelPendingSave();
      state.user = null; state.userId = null;
      storageConflict = false;
      storageCorrupt = false;
      usersIndex.sessionUserId = null;
      saveUsersIndex();
      $("#app").classList.add("hidden");
      $("#loginScreen").classList.remove("hidden");
      if(prefillName) $("#loginName").value = prefillName;
      $("#loginPass").value = "";
      $("#loginErr").textContent = "";
      applyLoginBg();
      renderSavedUsers();
    }
    $("#logoutBtn").addEventListener("click", () => logoutToLogin(state.user ? state.user.name : ""));

    /* ---------- tabs (shallow mobile-friendly back stack) ---------- */
    let navSession = null, navIndex = 0, navTrail = [], returningTo = null;
    function navigationView(){
      const page = $("section.page.active");
      const overlay = $("dialog[open]") || $("#tasbihOverlay.open");
      return {page:page ? page.id : "page-daily", overlay:overlay ? overlay.id : undefined};
    }
    function startNavigation(){
      navSession = String(Date.now()) + Math.random();
      if(!$("#page-daily.active")) gotoTab("daily");
      navIndex = 0;
      returningTo = null;
      navTrail = [{page:"page-daily", overlay:undefined}];
      history.replaceState({navSession, navIndex}, "");
    }
    function recordNavigation(){
      if(!navSession) return;
      const view = navigationView(), old = navTrail[navIndex];
      const same = other => other && view.page === other.page && view.overlay === other.overlay;
      if(same(old)) return;
      if(returningTo !== null) return;
      // Returning to root daily tab with no overlay collapses the stack back to index 0
      if(!view.overlay && view.page === "page-daily" && navIndex > 0){
        returningTo = 0;
        history.go(-navIndex);
        return;
      }
      // Closing an overlay or leaving page-about returns cleanly to the previous entry
      if((old.overlay && old.overlay !== view.overlay) || old.page === "page-about"){
        let index = navIndex - 1;
        while(index >= 0 && navTrail[index].overlay === old.overlay && old.overlay) index--;
        if(same(navTrail[index])){
          returningTo = index;
          history.go(index - navIndex);
          return;
        }
        if(old.overlay && !view.overlay){
          navTrail[navIndex] = view;
          history.replaceState({navSession, navIndex}, "");
          return;
        }
      }
      // Switching between non-daily tabs replaces the single tab layer instead of piling up Back presses
      if(!old.overlay && !view.overlay && old.page !== "page-daily" && view.page !== "page-daily" && view.page !== "page-about" && navIndex === 1){
        navTrail[navIndex] = view;
        history.replaceState({navSession, navIndex}, "");
        return;
      }
      navTrail.splice(++navIndex, Infinity, view);
      history.pushState({navSession, navIndex}, "");
    }
    const navigationObserver = new MutationObserver(recordNavigation);
    for(const node of $$("section.page, dialog, #tasbihOverlay")){
      navigationObserver.observe(node,{attributes:true,attributeFilter:["class","open"]});
    }
    window.addEventListener("popstate", event => {
      if(!navSession || event.state?.navSession !== navSession) return;
      navIndex = event.state.navIndex;
      const view = navTrail[navIndex];
      if(!view) return;
      if(returningTo === navIndex){
        returningTo = null;
        recordNavigation();
        return;
      }
      returningTo = null;
      for(const dialog of $$("dialog[open]")){
        if(dialog.id === view.overlay) continue;
        if(dialog === wardDialog) rememberWardPosition(true);
        if(dialog === quranDialog) rememberQuranPosition();
        if(dialog.id === "dailyWelcomeModal"){ markTodayMessageRead(); gamiUpdateBar(); }
        dialog.close();
      }
      if($("#tasbihOverlay.open") && view.overlay !== "tasbihOverlay") closeTasbih();
      if(navigationView().page !== view.page){
        if(view.page === "page-about") $("#openAboutPage").click();
        else gotoTab(view.page.slice(5));
      }
      navTrail[navIndex] = navigationView();
    });
    $$("#tabsBar button").forEach(b => {
      b.addEventListener("click", () => gotoTab(b.dataset.tab));
      const mod = b.dataset.tab === "reports" ? "media-export.js" : b.dataset.tab === "agenda" ? "agenda-view.js" : "";
      if(mod){
        const warm = () => { loadLazyModule(mod).catch(() => {}); };
        b.addEventListener("pointerenter", warm, {once:true});
        b.addEventListener("focusin", warm, {once:true});
      }
    });
    function gotoTab(tab, reportTabId = "reportTabHistory"){
      const b = $(`#tabsBar button[data-tab="${tab}"]`);
      if(!b) return;
      $$("#tabsBar button").forEach(x => x.classList.toggle("active", x === b));
      $$("section.page").forEach(p => p.classList.toggle("active", p.id === "page-" + b.dataset.tab));
      ensureTab(tab, reportTabId);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
      const appEl = $("#app");
      if(appEl && appEl.scrollIntoView) appEl.scrollIntoView({block:"start"});
    }
    function bindSectionTabs(selector, onActivate){
      const tabs = $$(selector + " [role=tab]");
      function activate(current){
        for(const tab of tabs){
          const selected = tab === current;
          tab.tabIndex = selected ? 0 : -1;
          tab.setAttribute("aria-selected", String(selected));
          document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
        }
        onActivate?.(current);
      }
      tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activate(tab));
        tab.addEventListener("keydown", event => {
          const last = tabs.length - 1;
          const offset = {ArrowLeft:1,ArrowRight:-1}[event.key];
          if(offset === undefined && event.key !== "Home" && event.key !== "End") return;
          const next = tabs[event.key === "Home" ? 0 : event.key === "End" ? last : (index + offset + tabs.length) % tabs.length];
          event.preventDefault();
          activate(next);
          next.focus();
        });
      });
      return activate;
    }
    bindSectionTabs("#agendaTabs");
    const selectReportTab = bindSectionTabs("#reportTabs", () => {
      if($("#page-reports").classList.contains("active")) renderReports();
    });
    const selectSettingsTab = bindSectionTabs("#settingsTabs", tab => {
      if(tab.id === "settingsTabDaily" && hasLegacyPersonalFormulas()) void loadWirdTexts();
    });
    function openSettingsSection(tabId){
      gotoTab("settings");
      selectSettingsTab(document.getElementById(tabId));
    }

    /* ---------- bell ---------- */
    function setNotifPopupOpen(open){
      $("#notifPop").classList.toggle("open", open);
      $("#bellBtn").setAttribute("aria-expanded", String(open));
    }
    function openNotificationInbox(){
      setNotifPopupOpen(true);
      const unread = state.notifs.filter(notification => notification.read !== true);
      unread.forEach(notification => { notification.read = true; });
      renderNotifs();
      if(unread.length) saveData();
    }
    $("#bellBtn").addEventListener("click", () => {
      if($("#notifPop").classList.contains("open")){
        setNotifPopupOpen(false);
        return;
      }
      openNotificationInbox();
      void syncSystemNotifications(false);
    });
    $("#notifClose").addEventListener("click", () => setNotifPopupOpen(false));
    document.addEventListener("click", e => {
      if(!e.target.closest("#notifPop") && !e.target.closest("#bellBtn")) setNotifPopupOpen(false);
    });

    /* ---------- محرك المكافآت المركزي ----------
       كل نقاط التطبيق بتمر من هنا. كل مكافأة مربوطة بمعرّف العمل وفترة استحقاقه
       (يوم / أسبوع / شهر) وبتُمنح أول مرة بس في الفترة. يعني: «تم» ← «لم يتم» ← «تم»
       تاني = نقاط مرة واحدة، وتحديث الصفحة أو استرجاع نسخة احتياطية مش بيمنح نقاط جديدة. */
    const REWARD_LEDGER_VERSION = 2;
    function rewardPeriodKey(period, day = todayKey()){
      if(period === "week") return weekKey(day);
      if(period === "month") return monthKey(day);
      return day;
    }
    function rewardLedger(){
      const g = state.gam || (state.gam = gamDefaults());
      if(!g.ledger || typeof g.ledger !== "object" || Array.isArray(g.ledger)) g.ledger = {};
      if(g.ledgerVersion !== REWARD_LEDGER_VERSION){
        /* مكافأة المهمة المرتبطة بعمل أسبوعي كانت بتحفظ بمفتاح اليوم. */
        ["q:kahf", "q:sadaqa"].forEach(id => {
          const day = g.ledger[id];
          if(typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)) g.ledger[id] = weekKey(day);
        });
        g.ledgerVersion = REWARD_LEDGER_VERSION;
      }
      return g.ledger;
    }
    function rekeyGamificationDay(oldDay, newDay){
      const g = state.gam;
      if(!g) return;
      const led = rewardLedger();
      const totals = rewardDayTotals();
      if(g.rewardOverflow?.day === oldDay) g.rewardOverflow.day = newDay;
      if(Object.hasOwn(totals, oldDay)){
        totals[newDay] = (totals[newDay] || 0) + totals[oldDay];
        delete totals[oldDay];
      }
      const weekly = /^wk:|^q:(kahf|sadaqa)$/;
      Object.keys(led).forEach(id => {
        const period = weekly.test(id) ? "week" : id.startsWith("mo:") ? "month" :
          id.startsWith("d:") ? rewardPeriodForDeed(state.custom.find(d => "d:" + d.id === id)) : "day";
        const oldPeriod = rewardPeriodKey(period, oldDay);
        const newPeriod = rewardPeriodKey(period, newDay);
        if(led[id] === oldPeriod) led[id] = newPeriod;
        const grant = g.rewardAmounts?.[id];
        if(grant?.period === oldPeriod && (grant.day === oldDay || (!grant.day && period === "day"))){
          grant.period = newPeriod;
          if(grant.day === oldDay) grant.day = newDay;
        }
      });
      ["explicitDays", "confirmedDays", "protectedDays", "jabrDays", "ozrDays"].forEach(key => {
        if(g[key] && g[key][oldDay]){ g[key][newDay] = g[key][oldDay]; delete g[key][oldDay]; }
      });
      if(g.ozr && g.ozr.startDay === oldDay) g.ozr.startDay = newDay;
      if(g.ozr && g.ozr.promptedDay === oldDay) g.ozr.promptedDay = newDay;
      [g.hits, g.weeklyAt].forEach(values => {
        Object.keys(values || {}).forEach(id => { if(values[id] === oldDay) values[id] = newDay; });
      });
      if(g.quests && g.quests.day === oldDay){
        g.quests.day = newDay;
        Object.keys(g.quests.done || {}).forEach(id => {
          if(g.quests.done[id] === oldDay) g.quests.done[id] = newDay;
        });
      }
      ["msgSeen", "questsSeen"].forEach(key => { if(g[key] === oldDay) g[key] = newDay; });
      (Array.isArray(g.rewardLog) ? g.rewardLog : []).forEach(entry => {
        if(rewardLogDay(entry) === oldDay) entry.day = newDay;
      });
    }
    function rewardDayTotals(){
      const g = state.gam;
      if(!g.rewardDayTotals || typeof g.rewardDayTotals !== "object" || Array.isArray(g.rewardDayTotals)){
        g.rewardDayTotals = {};
        for(const entry of Array.isArray(g.rewardLog) ? g.rewardLog : []){
          const day = rewardLogDay(entry);
          if(day) g.rewardDayTotals[day] = (g.rewardDayTotals[day] || 0) + (Number(entry.p) || 0);
        }
      }
      return g.rewardDayTotals;
    }
    function rewardLogPush(itemId, pts, label, periodKey, day){
      const g = state.gam;
      if(!g) return;
      const totals = rewardDayTotals();
      if(day && day >= dkAddDays(todayKey(), -31)) totals[day] = (totals[day] || 0) + pts;
      for(const date of Object.keys(totals)){
        if(date < dkAddDays(todayKey(), -31)) delete totals[date];
      }
      if(!Array.isArray(g.rewardLog)) g.rewardLog = [];
      g.rewardLog.unshift({t:Date.now(), k:itemId, p:Number(pts) || 0, l:String(label || ""), d:periodKey, day});
      const removed = g.rewardLog.splice(80);
      const today = todayKey();
      for(const entry of removed){
        if(rewardLogDay(entry) !== today) continue;
        const old = g.rewardOverflow;
        const rows = old?.day === today && Array.isArray(old.rows) ? old.rows.slice() : [];
        const index = rows.findIndex(row => row.l === entry.l);
        if(index < 0) rows.push({l:entry.l, p:entry.p});
        else rows[index] = {l:entry.l, p:rows[index].p + entry.p};
        g.rewardOverflow = {day:today, rows};
      }
    }
    function rewardLogDay(entry){
      if(!entry || entry.day === null) return "";
      return entry.day || (Number(entry.t) ? todayKey(new Date(entry.t)) : "");
    }
    function rewardPointsToday(){
      return state.gam ? Math.max(0, Number(rewardDayTotals()[todayKey()]) || 0) : 0;
    }
    function hasReward(itemId, period){ return rewardLedger()[itemId] === rewardPeriodKey(period); }
    /* المكافأة المركزية: بترجع true لو النقاط اتمنحت دلوقتي، وfalse لو العمل خد
       مكافأته خلاص في الفترة دي */
    function awardOnce(itemId, period, pts, label, silent){
      if(!state.user || !itemId) return false;
      const day = todayKey();
      const pk = rewardPeriodKey(period, day);
      const led = rewardLedger();
      if(led[itemId] === pk) return false;
      led[itemId] = pk;
      (state.gam.rewardAmounts ||= {})[itemId] = {period:pk, points:pts, day};
      state.points = (Number(state.points) || 0) + (Number(pts) || 0);
      rememberHighestLevel(state);
      rewardLogPush(itemId, pts, label, pk, day);
      const up = $("#uiPoints");
      if(up) up.textContent = fmt(state.points);
      saveDataSoon();
      try{ renderGamification(); }catch(e){}
      /* النقاط بقت أقل والتنبيهات أخف: مفيش توست لكل عمل — التفاصيل في سجل المكافآت */
      if(!silent && Number(pts) >= 20) toast(String(label || "مكافأة") + " — +" + fmt(pts) + " نقطة");
      return true;
    }
    function syncCompletionReward(complete, id, period, points, label, silent){
      if(complete) return awardOnce(id, period, points, label, silent);
      if(!hasReward(id, period)) return false;
      const periodId = rewardPeriodKey(period);
      const amounts = state.gam.rewardAmounts || {};
      const logged = (state.gam.rewardLog || []).find(e => e.k === id && e.d === periodId);
      const grant = amounts[id]?.period === periodId ? amounts[id] : null;
      const paid = Math.max(0, Number(grant?.points ?? logged?.p) || 0);
      if(!paid) return false;
      const grantDay = dataDate(grant?.day) ? grant.day : logged?.p > 0 && dataDate(logged.day) ? logged.day : "";
      delete rewardLedger()[id];
      delete amounts[id];
      const refund = Math.min(state.points, paid);
      if(refund){
        state.points -= refund;
        rewardLogPush(id, -refund, "تصحيح " + label, periodId, grantDay || null);
        $("#uiPoints").textContent = fmt(state.points);
      }
      saveDataSoon();
      return true;
    }
    function rewardPeriodForDeed(d){
      if(d && d.period === "weekly") return "week";
      if(d && d.period === "monthly") return "month";
      return "day";
    }
    /* ترحيل آمن: أي عمل متسجل بالفعل في الفترة الحالية بيتعلّم «مستحق» عشان
       التحديث ما يمنحش نقاط بأثر رجعي ولا يعيد منحها لما تبدّل الحالة */
    function seedRewardLedger(){
      if(!state.gam) state.gam = gamDefaults();
      const led = rewardLedger();
      const tk = todayKey(), wk = weekKey(), mo = monthKey();
      PRAYERS.forEach(p => {
        const st = state.prayers[p.id] || {};
        if(st.done) led["p:" + p.id] = tk;
        Object.keys(st.sunnahDone || {}).forEach(i => { if(st.sunnahDone[i]) led["s:" + p.id + ":" + i] = tk; });
        if(st.khatam) led["k:" + p.id] = tk;
      });
      NAWAFIL.forEach(([id]) => { if(state.nawafil[id]) led["n:" + id] = tk; });
      if(state.wird.morning) led["w:morning"] = tk;
      if(state.wird.evening) led["w:evening"] = tk;
      if(state.wird.fawatihMorning) led["f:fawatihMorning"] = tk;
      if(state.wird.fawatihEvening) led["f:fawatihEvening"] = tk;
      state.counters.forEach(c => { if(Number(c.count) >= Number(c.target)) led["c:" + c.id] = tk; });
      if(Number(state.night.today) >= Number(state.night.target)) led["night"] = tk;
      state.custom.forEach(d => {
        const pk = d.period === "weekly" ? wk : d.period === "monthly" ? mo : tk;
        if(d.type === "check" && d.done) led["d:" + d.id] = pk;
      });
      WEEKLY_DEFAULTS.forEach(d => { if(state.weeklyDone[d.id]) led["wk:" + d.id] = wk; });
      MONTHLY_DEFAULTS.forEach(d => { if(state.monthlyDone[d.id]) led["mo:" + d.id] = mo; });
      const qd = (state.gam.quests && state.gam.quests.done) || {};
      Object.keys(qd).forEach(id => {
        if(qd[id] === tk) led["q:" + id] = (id === "kahf" || id === "sadaqa") ? wk : tk;
      });
    }
    /* بونص الزيادة: +١ نقطة عن كل هدف كامل زيادة فوق الهدف، حد أقصى ٣ نقاط في اليوم لكل ذكر.
       كل درجة (cb1..cb3) بتتمنح مرة واحدة في اليوم عن طريق نفس سجل المكافآت، فالتصفير
       وإعادة العد ما بيكرروش النقاط، والنسبة اليومية تفضل ١٠٠٪ كحد أقصى. */
    const BONUS_MAX_TIERS = 3;
    function bonusBase(target, min){ return Math.max(1, Number(target) || 0, Number(min) || 0); }
    function bonusTiersEarned(count, target, min){
      const base = bonusBase(target, min);
      return Math.max(0, Math.min(BONUS_MAX_TIERS, Math.floor((Number(count) || 0) / base) - 1));
    }
    function bonusTiersPaid(id){
      let n = 0;
      for(let k = 1; k <= BONUS_MAX_TIERS; k++) if(hasReward("cb" + k + ":" + id, "day")) n = k;
      return n;
    }
    function checkOverTargetBonus(id, name, count, target, min){
      if(!state.user) return 0;
      const earned = bonusTiersEarned(count, target, min);
      let granted = 0;
      for(let k = 1; k <= earned; k++){
        if(awardOnce("cb" + k + ":" + id, "day", 1, "بونص زيادة " + name, true)) granted++;
      }
      if(granted) toast("بونص زيادة على " + name + " — +" + fmt(granted) + " نقطة 🎁");
      return granted;
    }
    function overTargetBadge(id, count, target, min){
      const base = bonusBase(target, min);
      const extra = Math.max(0, (Number(count) || 0) - (Number(target) || 0));
      if(!extra) return "";
      const paid = bonusTiersPaid(id);
      return '<span class="over-badge">+' + fmt(extra) + ' زيادة' + (paid ? ' · بونص +' + fmt(paid) : '') + '</span>';
    }
    /* هدف العداد: مكافأة واحدة في اليوم لكل عداد، مهما زاد العدد أو اتغيّر
       الهدف أو اتصفّر ورجع */
    function counterCheck(c){
      if(!c) return;
      if(Number(c.count) < Number(c.target)) return;
      const g = state.gam || (state.gam = gamDefaults());
      if(g.hits && g.hits[c.id] === todayKey()) return; /* اتحقق النهاردة قبل كده */
      const granted = awardOnce("c:" + c.id, "day", 5, "هدف " + c.name + " لليوم", true);
      onCounterTargetHit(c);
      toast("وصلت هدف " + c.name + (granted ? " — +٥ نقاط" : "") + " ✨ هدف بكرة: " + fmt((g.nextTarget || {})[c.id] || c.target));
    }
    /* هدف الذكر الليلي: مرة واحدة في اليوم مهما اتغيّر الهدف */
    function nightCheck(){
      const n = state.night;
      if(!n) return;
      if(Number(n.today) < Number(n.target)) return;
      awardOnce("night", "day", 5, "هدف الذكر الليلي");
    }
    function renderPrayers({deferProgress = false} = {}){
      const ozr = typeof isOzrActive === "function" && isOzrActive();
      const ozrNote = $("#prayerOzrNote"), wrap = $("#prayerMatrixWrap"), npb = $("#nextPrayerBanner");
      if(ozrNote) ozrNote.classList.toggle("hidden", !ozr);
      if(wrap) wrap.classList.toggle("hidden", ozr);
      if(npb) npb.classList.toggle("hidden", ozr);
      if(ozr){ if(!deferProgress) updateProgress(); return; }
      const list = $("#prayerBody");
      const focusKey = document.activeElement?.dataset.prayerControl;
      list.innerHTML = "";
      const todayTimes = getTodayPrayerTimes();
      PRAYERS.forEach(p => {
        if(actOff("p_" + p.id)) return;
        const st = state.prayers[p.id];
        const calcTimeTxt = formatMinutes12(todayTimes[p.id]) || p.time;
        const row = document.createElement("tr");
        row.className = "prayer-row";
        row.classList.toggle("is-complete", !!st.done);
        const modeSet = st.modeSet === true;
        const timeSet = st.done || st.timeSet === true;
        const modeLabel = st.mode === "جماعة" ? "جماعة" : "فردي";
        const timeLabel = st.ontime === "في وقتها" ? "وقتها" : "قضاء";
        const sunnah = (type, short) => {
          const i = p.sunnah.findIndex(([label]) => label === type);
          if(i < 0) return '<span class="prayer-empty" aria-hidden="true">—</span>';
          const count = fmt(p.sunnah[i][1]);
          return `<button type="button" class="sunnah-chip" data-sunnah="${p.id}:${i}" data-prayer-control="s:${p.id}:${i}" aria-label="سنة ${p.name} ${type}، ${count} ركعات" aria-pressed="${!!st.sunnahDone[i]}">${short} ${count}</button>`;
        };
        row.innerHTML = `
          <th scope="row">${p.name}<small>${calcTimeTxt}</small></th>
          <td><button type="button" class="donebtn" data-pdone="${p.id}" data-prayer-control="p:${p.id}" aria-label="تسجيل فرض ${p.name}" aria-pressed="${!!st.done}">${st.done ? "✓ تم" : "سجّل"}</button></td>
          <td><button type="button" class="tgl${modeSet ? "" : " is-unset"}" data-pmode="${p.id}" data-prayer-control="mode:${p.id}" aria-label="أداء ${p.name}: ${modeSet ? modeLabel : "حدّد طريقة الأداء"}" aria-pressed="${!!modeSet && st.mode === "جماعة"}">${modeSet ? modeLabel : "حدّد"}</button></td>
          <td><button type="button" class="tgl${timeSet ? "" : " is-unset"}" data-ptime="${p.id}" data-prayer-control="time:${p.id}" aria-label="وقت ${p.name}: ${timeSet ? timeLabel : "حدّد وقت الأداء"}" aria-pressed="${!!timeSet && st.ontime === "في وقتها"}">${timeSet ? timeLabel : "حدّد"}</button></td>
          <td>${sunnah("قبلية", "ق")}</td>
          <td>${sunnah("بعدية", "ب")}</td>
          <td><button type="button" class="khatam-badge" data-khatam="${p.id}" data-prayer-control="khatam:${p.id}" aria-label="تسجيل ختام ${p.name}" aria-pressed="${!!st.khatam}"><span aria-hidden="true">${st.khatam ? "✓" : ""}</span></button></td>
        `;
        list.appendChild(row);
      });
      const nawafil = $("#nawafilRow");
      nawafil.innerHTML = NAWAFIL.filter(([id]) => actOn("n_" + id)).map(([id, name]) =>
        `<button class="sunnah-chip ${state.nawafil[id] ? "done" : ""}" data-nawafil="${id}" data-prayer-control="n:${id}" aria-pressed="${!!state.nawafil[id]}">${name}${state.nawafil[id] ? " ✓" : ""}</button>`).join("");
      if(focusKey) [...list.querySelectorAll("[data-prayer-control]"), ...nawafil.children]
        .find(button => button.dataset.prayerControl === focusKey)?.focus({preventScroll:true});
      renderNextPrayerBanner();
      if(!deferProgress) updateProgress();
    }
    document.addEventListener("click", e => {
      const t = e.target.closest("[data-pdone],[data-pmode],[data-ptime],[data-sunnah],[data-khatam],[data-nawafil]");
      if(!t) return;
      if(t.dataset.pdone){
        const pid = t.dataset.pdone, st = state.prayers[pid];
        st.done = !st.done;
        if(st.done && !st.timeSet){
          const now = new Date();
          const wall = typeof cityWallParts === "function" ? cityWallParts(now, state.prayerPrefs) : null;
          const tm = getTodayPrayerTimes(now), nowM = wall ? (wall.hour * 60 + wall.minute) : (now.getHours() * 60 + now.getMinutes());
          const endMap = {fajr:tm.sunrise, dhuhr:tm.asr, asr:tm.maghrib, maghrib:tm.isha, isha:1440};
          const endM = endMap[pid];
          const startM = typeof dayStartMinutes === "function" ? dayStartMinutes(now) : dayStartHour() * 60;
          if(Number.isFinite(endM) && nowM > endM && nowM >= startM) st.ontime = "قضاء";
          else st.ontime = "في وقتها";
          st.timeSet = true;
        }
        const pr = PRAYERS.find(x => x.id === pid);
        syncCompletionReward(st.done, "p:" + pid, "day", 5, "فرض " + (pr ? pr.name : ""));
      }
      if(t.dataset.pmode){
        const st = state.prayers[t.dataset.pmode];
        st.mode = st.modeSet === true && st.mode === "جماعة" ? "فردية" : "جماعة";
        st.modeSet = true;
      }
      if(t.dataset.ptime){
        const st = state.prayers[t.dataset.ptime];
        if(st.done || st.timeSet) st.ontime = st.ontime === "في وقتها" ? "قضاء" : "في وقتها";
        st.timeSet = true;
      }
      if(t.dataset.sunnah){ const [id, i] = t.dataset.sunnah.split(":"); const st = state.prayers[id]; st.sunnahDone[i] = !st.sunnahDone[i]; const pr = PRAYERS.find(x => x.id === id); syncCompletionReward(st.sunnahDone[i], "s:" + id + ":" + i, "day", 1, "سنة " + (pr ? pr.name : "") + ((pr && pr.sunnah[i] && pr.sunnah[i][0]) ? " " + pr.sunnah[i][0] : ""), true); }
      if(t.dataset.khatam){
        const id = t.dataset.khatam;
        const prayer = PRAYERS.find(p => p.id === id);
        const entry = state.prayers[id];
        entry.khatam = !entry.khatam;
        syncCompletionReward(entry.khatam, "k:" + id, "day", 1, "ختم صلاة " + prayer.name, true);
      }
      if(t.dataset.nawafil){
        const id = t.dataset.nawafil;
        recordQuestProgress("n_" + id, () => { state.nawafil[id] = !state.nawafil[id]; });
        syncCompletionReward(state.nawafil[id], "n:" + id, "day", 2, (NAWAFIL.find(x => x[0] === id) || [id, id])[1], true);
      }
      renderPrayers();
    });
    const formulaDialogRequests = new WeakMap();
    function renderFormulaDialog(dialog, view, getText, completionButton){
      if(dialog.open) return;
      const request = {};
      formulaDialogRequests.set(dialog, request);
      const showText = async () => {
        if(completionButton) completionButton.disabled = true;
        view.textContent = "جارٍ تحميل النص…";
        if(!String(getText() || "").trim()) await loadWirdTexts();
        if(!dialog.open || formulaDialogRequests.get(dialog) !== request) return;
        const text = String(getText() || "").trim();
        if(text){
          if(view.id === "khatamTextView"){
            const paragraph = document.createElement("p");
            paragraph.textContent = text.replace(/\u0640/g, "").replace(/\s+/g, " ").trim();
            view.replaceChildren(paragraph);
          } else {
            view.innerHTML = formulaHTML(text);
          }
          view.scrollTop = 0;
          if(completionButton) completionButton.disabled = false;
          return;
        }
        const notice = document.createElement("p");
        notice.setAttribute("role", "status");
        notice.textContent = "النص مش متاح دلوقتي. اتأكد من الاتصال وحاول تاني.";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "btn ghost small";
        retry.textContent = "حاول تاني";
        retry.addEventListener("click", showText, {once:true});
        view.replaceChildren(notice, retry);
      };
      dialog.showModal();
      void showText();
    }
    const selectKhatamTab = bindSectionTabs("#khatamTabs");
    $("#openKhatamFormula").addEventListener("click", () => {
      selectKhatamTab($("#khatamTabFormula"));
      const img = $("#khatamImgView");
      img.decoding = "async";
      img.src = state.images.khatam;
      img.alt = imageAltForSrc(state.images.khatam);
      renderFormulaDialog($("#khatamModal"), $("#khatamTextView"), () => DEFAULT_KHATAM || state.formulas.khatam || "");
    });
    $("#khatamClose").addEventListener("click", () => $("#khatamModal").close());
    $("#openFawatihFormula").addEventListener("click", () => {
      const img = $("#fawatihImgView");
      if(img){
        const src = state.images.fawatih || "images/sheikh-dua.jpg";
        img.decoding = "async";
        img.src = src;
        img.alt = imageAltForSrc(src);
      }
      renderFormulaDialog($("#fawatihModal"), $("#fawatihTextView"), () => DEFAULT_FAWATIH);
    });
    $("#fawatihClose").addEventListener("click", () => $("#fawatihModal").close());

    /* ---------- محرك مواقيت الصلاة والتاريخ الهجري المحلي (بدون إنترنت) ---------- */
    const PRAYER_CITIES = [
      {id:"zagazig", name:"الزقازيق (الشرقية)", lat:30.5877, lng:31.5020, tz:"Africa/Cairo", stdTz:2},
      {id:"cairo", name:"القاهرة", lat:30.0444, lng:31.2357, tz:"Africa/Cairo", stdTz:2},
      {id:"alex", name:"الإسكندرية", lat:31.2001, lng:29.9187, tz:"Africa/Cairo", stdTz:2},
      {id:"mansoura", name:"المنصورة", lat:31.0409, lng:31.3785, tz:"Africa/Cairo", stdTz:2},
      {id:"asyut", name:"أسيوط", lat:27.1809, lng:31.1837, tz:"Africa/Cairo", stdTz:2},
      {id:"makkah", name:"مكة المكرمة", lat:21.4225, lng:39.8262, tz:"Asia/Riyadh", stdTz:3},
      {id:"madinah", name:"المدينة المنورة", lat:24.4672, lng:39.6111, tz:"Asia/Riyadh", stdTz:3},
      {id:"riyadh", name:"الرياض", lat:24.7136, lng:46.6753, tz:"Asia/Riyadh", stdTz:3},
      {id:"jeddah", name:"جدة", lat:21.4858, lng:39.1925, tz:"Asia/Riyadh", stdTz:3},
      {id:"dubai", name:"دبي", lat:25.2048, lng:55.2708, tz:"Asia/Dubai", stdTz:4},
      {id:"amman", name:"عمّان", lat:31.9539, lng:35.9106, tz:"Asia/Amman", stdTz:3},
      {id:"kuwait", name:"الكويت", lat:29.3759, lng:47.9774, tz:"Asia/Kuwait", stdTz:3},
      {id:"doha", name:"الدوحة", lat:25.2854, lng:51.5310, tz:"Asia/Qatar", stdTz:3},
      {id:"rabat", name:"الرباط", lat:34.0209, lng:-6.8416, tz:"Africa/Casablanca", stdTz:1},
      {id:"london", name:"لندن", lat:51.5072, lng:-0.1276, tz:"Europe/London", stdTz:0},
      {id:"newyork", name:"نيويورك", lat:40.7128, lng:-74.0060, tz:"America/New_York", stdTz:-5},
      {id:"custom", name:"موقع مخصص (إحداثيات محلية)", lat:30.5877, lng:31.5020, tz:null, stdTz:null}
    ];
    function cityById(id){ return PRAYER_CITIES.find(c => c.id === id) || null; }
    const cityClockFormatters = new Map();
    function cityWallParts(date, pp = state && state.prayerPrefs){
      const d = date instanceof Date ? date : new Date();
      const city = pp && pp.city !== "custom" ? cityById(pp.city) : null;
      if(city && city.tz){
        try{
          let formatter = cityClockFormatters.get(city.tz);
          if(!formatter){
            formatter = new Intl.DateTimeFormat("en-US", {
              timeZone:city.tz, year:"numeric", month:"2-digit", day:"2-digit",
              hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23"
            });
            cityClockFormatters.set(city.tz, formatter);
          }
          const parts = formatter.formatToParts(d);
          const get = t => Number(parts.find(p => p.type === t)?.value);
          return {year:get("year"), month:get("month"), day:get("day"), hour:get("hour") % 24, minute:get("minute"), second:get("second")};
        }catch(e){}
      }
      return {year:d.getFullYear(), month:d.getMonth() + 1, day:d.getDate(), hour:d.getHours(), minute:d.getMinutes(), second:d.getSeconds()};
    }
    function cityTimezoneOffsetHours(date, pp = state && state.prayerPrefs, wall = null){
      const d = date instanceof Date ? date : new Date();
      const city = pp && pp.city !== "custom" ? cityById(pp.city) : null;
      if(city && city.tz){
        try{
          const p = wall || cityWallParts(d, pp);
          const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
          const base = Math.floor(d.getTime() / 1000) * 1000;
          return Math.round((asUTC - base) / 60000) / 60;
        }catch(e){}
        if(Number.isFinite(city.stdTz)) return city.stdTz;
      }
      return -d.getTimezoneOffset() / 60;
    }
    const PRAYER_METHODS = {
      egypt:   {fajr:19.5, isha:17.5},
      makkah:  {fajr:18.5, ishaMin:90},
      mwl:     {fajr:18.0, isha:17.0},
      isna:    {fajr:15.0, isha:15.0},
      karachi: {fajr:18.0, isha:18.0}
    };
    function calcPrayerTimes(date, lat, lng, tzHours, method = "egypt", madhab = "shafii", offsets = {}){
      const d2r = Math.PI / 180, r2d = 180 / Math.PI;
      const y = date.getFullYear(), m = date.getMonth() + 1, day = date.getDate();
      const a = Math.floor((14 - m) / 12), yr = y + 4800 - a, mo = m + 12 * a - 3;
      const jd = day + Math.floor((153 * mo + 2) / 5) + 365 * yr + Math.floor(yr / 4) - Math.floor(yr / 100) + Math.floor(yr / 400) - 32045 - 0.5 - lng / 360;
      const D = jd - 2451545.0;
      const g = (357.529 + 0.98560028 * D) % 360;
      const q = (280.459 + 0.98564736 * D) % 360;
      const L = (q + 1.915 * Math.sin(g * d2r) + 0.020 * Math.sin(2 * g * d2r)) % 360;
      const e = 23.439 - 0.00000036 * D;
      const RA = Math.atan2(Math.cos(e * d2r) * Math.sin(L * d2r), Math.cos(L * d2r)) * r2d / 15;
      const decl = Math.asin(Math.sin(e * d2r) * Math.sin(L * d2r)) * r2d;
      const norm24 = v => ((v % 24) + 24) % 24;
      const eqt = q / 15 - norm24(RA);
      const dhuhr = 12 + tzHours - lng / 15 - eqt;
      function sunAngleTime(angle, ccw){
        const cosH = (-Math.sin(angle * d2r) - Math.sin(lat * d2r) * Math.sin(decl * d2r)) / (Math.cos(lat * d2r) * Math.cos(decl * d2r));
        if(cosH < -1 || cosH > 1) return NaN;
        const h = Math.acos(cosH) * r2d / 15;
        return dhuhr + (ccw ? -h : h);
      }
      const pm = PRAYER_METHODS[method] || PRAYER_METHODS.egypt;
      let fajr = sunAngleTime(pm.fajr, true);
      const sunrise = sunAngleTime(0.833, true);
      const maghrib = sunAngleTime(0.833, false);
      const factor = madhab === "hanafi" ? 2 : 1;
      const asrAlt = Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * d2r))) * r2d;
      const asr = sunAngleTime(-asrAlt, false);
      let isha = pm.ishaMin ? (Number.isFinite(maghrib) ? maghrib + pm.ishaMin / 60 : NaN) : sunAngleTime(pm.isha, false);
      if((!Number.isFinite(fajr) || !Number.isFinite(isha)) && Number.isFinite(sunrise) && Number.isFinite(maghrib)){
        const night = ((sunrise - maghrib) % 24 + 24) % 24;
        if(!Number.isFinite(fajr)) fajr = sunrise - night / 7;
        if(!Number.isFinite(isha)) isha = maghrib + night / 7;
      }
      const toMin = (h, off) => Number.isFinite(h) ? Math.round(norm24(h) * 60 + (Number(off) || 0)) : null;
      return {
        fajr: toMin(fajr, offsets.fajr),
        sunrise: toMin(sunrise, 0),
        dhuhr: toMin(dhuhr, offsets.dhuhr),
        asr: toMin(asr, offsets.asr),
        maghrib: toMin(maghrib, offsets.maghrib),
        isha: toMin(isha, offsets.isha)
      };
    }
    function formatMinutes12(mins){
      if(!Number.isFinite(mins)) return "";
      const m = ((mins % 1440) + 1440) % 1440;
      const h24 = Math.floor(m / 60), mm = m % 60;
      return new Date(2000, 0, 1, h24, mm).toLocaleTimeString("ar-EG", {hour:"numeric", minute:"2-digit"});
    }
    function getTodayPrayerTimes(now = new Date()){
      const pp = state.prayerPrefs || {lat:30.5877, lng:31.5020, method:"egypt", madhab:"shafii", offsets:{}};
      const wall = cityWallParts(now, pp);
      const cityDate = new Date(wall.year, wall.month - 1, wall.day);
      const tz = cityTimezoneOffsetHours(now, pp, wall);
      return calcPrayerTimes(cityDate, Number(pp.lat) || 30.5877, Number(pp.lng) || 31.5020, tz, pp.method, pp.madhab, pp.offsets);
    }
    function getHijriInfo(date = new Date()){
      const adj = Number(state.prayerPrefs?.hijriAdjust) || 0;
      const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + adj);
      try{
        const text = new Intl.DateTimeFormat("ar-EG-u-ca-islamic-umalqura", {day:"numeric", month:"long", year:"numeric"}).format(d);
        const dayPart = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day:"numeric"}).format(d);
        const dayNum = parseInt(dayPart, 10) || 0;
        return {text, dayNum, isWhiteDay: dayNum >= 13 && dayNum <= 15};
      }catch(e){ return {text:"", dayNum:0, isWhiteDay:false}; }
    }
    function populatePrayerCitySelect(){
      const sel = $("#ptCity");
      if(!sel) return;
      sel.innerHTML = PRAYER_CITIES.map(c => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join("");
    }
    function renderPrayerTimeSettings(){
      populatePrayerCitySelect();
      const pp = state.prayerPrefs || (state.prayerPrefs = {city:"zagazig", lat:30.5877, lng:31.5020, method:"egypt", madhab:"shafii", hijriAdjust:0, offsets:{}});
      if($("#ptCity")) $("#ptCity").value = PRAYER_CITIES.some(c => c.id === pp.city) ? pp.city : "custom";
      if($("#ptMethod")) $("#ptMethod").value = pp.method || "egypt";
      if($("#ptMadhab")) $("#ptMadhab").value = pp.madhab || "shafii";
      if($("#ptHijriAdjust")) $("#ptHijriAdjust").value = String(Number(pp.hijriAdjust) || 0);
      const times = getTodayPrayerTimes();
      const hijri = getHijriInfo(dkParse(todayKey()));
      const line = $("#ptStatusLine");
      if(line){
        line.textContent = "مواقيت اليوم: الفجر " + formatMinutes12(times.fajr) + " · الظهر " + formatMinutes12(times.dhuhr) +
          " · العصر " + formatMinutes12(times.asr) + " · المغرب " + formatMinutes12(times.maghrib) + " · العشاء " + formatMinutes12(times.isha) +
          (hijri.text ? " — " + hijri.text : "");
      }
    }
    function openFirstSetup(){
      const form = $("#firstSetupForm"), city = $("#firstSetupCity");
      form.reset();
      city.innerHTML = PRAYER_CITIES.filter(c => c.id !== "custom").map(c =>
        `<option value="${c.id}">${esc(c.name)}</option>`
      ).join("");
      city.value = state.prayerPrefs.city;
      $("#firstSetupStart").value = dayStartMode();
      $("#firstSetupHour").value = state.dayStart;
      $("#firstSetupHourField").hidden = dayStartMode() !== "fixed";
      $("#firstSetup").showModal();
    }
    $("#firstSetupStart").addEventListener("change",e => {
      $("#firstSetupHourField").hidden = e.currentTarget.value !== "fixed";
    });
    $("#firstSetupSkip").addEventListener("click",() => $("#firstSetup").close());
    $("#firstSetupForm").addEventListener("submit",e => {
      e.preventDefault();
      const city = PRAYER_CITIES.find(c => c.id === $("#firstSetupCity").value && c.id !== "custom");
      if(!city) return;
      const oldDay = todayKey();
      Object.assign(state.prayerPrefs,{city:city.id,lat:city.lat,lng:city.lng});
      state.dayStartMode = $("#firstSetupStart").value === "fixed" ? "fixed" : "fajr";
      state.dayStart = Math.min(12,Math.max(0,Number($("#firstSetupHour").value)));
      e.currentTarget.querySelectorAll('input[type="checkbox"]').forEach(input => {
        input.value.split(" ").forEach(id => {
          if(input.checked) delete state.itemsOff[id];
          else state.itemsOff[id] = true;
        });
      });
      const day = todayKey();
      if(oldDay !== day){ migrateActiveDayKey(oldDay,day); setLoadedPeriods(day); }
      $("#firstSetup").close();
      renderAll();
      saveData();
    });
    function renderNextPrayerBanner(){
      const el = $("#nextPrayerBanner");
      if(!el) return;
      const now = new Date(), wall = cityWallParts(now, state.prayerPrefs), curMin = wall.hour * 60 + wall.minute;
      const t = getTodayPrayerTimes(now);
      const order = [["fajr","الفجر"],["dhuhr","الظهر"],["asr","العصر"],["maghrib","المغرب"],["isha","العشاء"]];
      let next = order.find(([id]) => Number.isFinite(t[id]) && t[id] > curMin);
      let diff = 0;
      if(next) diff = t[next[0]] - curMin;
      else { next = order[0]; diff = (1440 - curMin) + (t.fajr || 240); }
      const hrs = Math.floor(diff / 60), mins = diff % 60;
      const leftTxt = (hrs ? fmt(hrs) + " س " : "") + fmt(mins) + " د";
      const hijri = getHijriInfo(dkParse(todayKey(now)));
      el.textContent = "الصلاة القادمة: " + next[1] + " (" + formatMinutes12(t[next[0]]) + " · بعد " + leftTxt + ")" +
        (hijri.isWhiteDay ? " · 🌕 من الأيام البيض" : "");
    }
    ["ptCity","ptMethod","ptMadhab","ptHijriAdjust"].forEach(id => {
      const el = $("#" + id);
      if(!el) return;
      el.addEventListener("change", () => {
        const oldKey = todayKey();
        const pp = state.prayerPrefs || (state.prayerPrefs = {city:"zagazig", lat:30.5877, lng:31.5020, method:"egypt", madhab:"shafii", hijriAdjust:0, offsets:{}});
        if(id === "ptCity"){
          const found = PRAYER_CITIES.find(c => c.id === el.value);
          pp.city = el.value;
          if(found && found.id !== "custom"){ pp.lat = found.lat; pp.lng = found.lng; }
        } else if(id === "ptMethod") pp.method = el.value;
        else if(id === "ptMadhab") pp.madhab = el.value;
        else if(id === "ptHijriAdjust") pp.hijriAdjust = Math.max(-2, Math.min(2, Number(el.value) || 0));
        const newKey = todayKey();
        if(newKey !== oldKey){ migrateActiveDayKey(oldKey, newKey); setLoadedPeriods(newKey); }
        renderPrayerTimeSettings();
        renderPrayers();
        renderDayStartLine();
        if(typeof renderNowStepCard === "function") renderNowStepCard();
        saveData();
        toast("تم تحديث إعدادات المواقيت والتاريخ الهجري ✓");
      });
    });
    const ptLocate = $("#ptLocateBtn");
    if(ptLocate) ptLocate.addEventListener("click", () => {
      if(!navigator.geolocation){ toast("المتصفح لا يدعم تحديد الموقع"); return; }
      ptLocate.disabled = true;
      navigator.geolocation.getCurrentPosition(pos => {
        const pp = state.prayerPrefs || (state.prayerPrefs = {city:"custom", lat:30.5877, lng:31.5020, method:"egypt", madhab:"shafii", hijriAdjust:0, offsets:{}});
        pp.city = "custom";
        pp.lat = Math.round(pos.coords.latitude * 10000) / 10000;
        pp.lng = Math.round(pos.coords.longitude * 10000) / 10000;
        renderPrayerTimeSettings();
        renderPrayers();
        renderDayStartLine();
        if(typeof renderNowStepCard === "function") renderNowStepCard();
        saveData();
        toast("تم حفظ إحداثيات موقعك محليًا على الجهاز ✓");
        ptLocate.disabled = false;
      }, () => {
        toast("ما قدرناش نحدد موقعك. اختار أقرب مدينة من القائمة");
        ptLocate.disabled = false;
      }, {timeout:8000});
    });

    /* ---------- wird ---------- */
    /* صيغة الورد بتتعرض بشكل صفحة كتاب: كل سطر فقرة، والسطور القصيرة (الأذكار
       المتكررة) في وسط الصفحة — من غير أي تغيير في نص الصيغة نفسها */
    function formulaHTML(text){
      const lines = String(text == null ? "" : text).split(/\r?\n/).map(x => x.trim()).filter(x => x.length);
      if(!lines.length) return "";
      /* السطور اللي فيها تطويل (ــــ) أو مسافات زيادة أو سطر قصير = سطر عرض،
         بيتعرض في وسط الصفحة زي ما هو. باقي السطور بتتجمّع في فقرة منسّقة.
         النص نفسه ما بيتغيرش ولا حرف. */
      const out = [];
      let buf = [];
      const flush = () => { if(buf.length){ out.push('<p>' + esc(buf.join(" ")) + '</p>'); buf = []; } };
      lines.forEach(l => {
        const tatweel = /\u0640{2,}/.test(l), wideGap = /  +/.test(l), note = /^[\(\uff08]/.test(l);
        const shortAlone = l.length <= 30 && !buf.length;
        if(tatweel || wideGap || note || shortAlone){
          flush();
          const isHead = tatweel && l.length <= 34;
          out.push('<p class="' + (note ? "fn" : isHead ? "fh" : "fq") + '">' + esc(l) + '</p>');
        } else {
          buf.push(l);
        }
      });
      flush();
      return out.join("");
    }
    const WARD_TITLES = {morning:"الورد الصباحي", evening:"الورد المسائي", quran:"ورد قراءة القرآن"};
    const WARD_KEYS = ["morning", "evening", "quran"];

    function wardDayStatus(day, kind){
      const entry = state.wardHistory[day] || {};
      if(!kind){
        if(entry.morning === "done" && entry.evening === "done") return "done";
        return entry.morning || entry.evening ? "partial" : "";
      }
      const values = [entry[kind]];
      if(values.includes("done")) return "done";
      if(values.includes("partial")) return "partial";
      return "";
    }

    function syncWardHistory(day = todayKey()){
      const old = state.wardHistory[day] || {};
      const entry = {};
      ["morning", "evening"].forEach(key => {
        if(state.wird[key]) entry[key] = "done";
        else if(old[key] === "partial") entry[key] = "partial";
      });
      const quranStatus = quranDailyStatus();
      if(quranStatus) entry.quran = quranStatus;
      if(Object.keys(entry).length) state.wardHistory[day] = entry;
      else delete state.wardHistory[day];
    }

    function wardWindow(kind, offset = 0, end = todayKey()){
      let done = 0, partial = 0;
      for(let i = 0; i < 7; i++){
        const status = wardDayStatus(dkAddDays(end, -(i + offset * 7)), kind);
        if(status === "done") done++;
        if(status === "partial") partial++;
      }
      return {done, partial};
    }
    function wardObservedDays(){
      const today = todayKey(), first = state.wardTrackingStart || today;
      return Array.from({length:7}, (_, i) => dkAddDays(today, -i)).filter(day => day >= first).length;
    }

    function wardEnabled(key){
      return key === "quran" ? secOn("quran") && actOn("q_read") : actOn("w_" + key);
    }

    function renderWardFocus(){
      if(!state.user) return;
      const day = todayKey();
      const keys = ["morning","evening"].filter(wardEnabled);
      const completed = keys.filter(key => wardDayStatus(day, key) === "done");
      let message = "";
      if(keys.length === 2 && completed.length === 2) message = "اكتمل ورد اليوم ✓";
      else if(completed.length){
        message = completed[0] === "morning" ? "الصباحي اتسجّل ✓" : "المسائي اتسجّل ✓";
        if(keys.length === 2) message += completed[0] === "morning" ? " · باقي المسائي" : " · باقي الصباحي";
      }
      const focus = state.wardPrefs.focus;
      if(completed.includes(focus)){
        const remaining = message.includes(" · ") ? message.slice(message.indexOf(" · ")) : "";
        message = (focus === "morning" ? "الصباحي" : "المسائي") + " اتسجّل ✓ · " +
          fmt(wardWindow(focus).done) + " من " + fmt(wardObservedDays()) + " أيام متابعة" + remaining;
      }
      $("#dailyWirdState").textContent = message;
      $("#wirdCard").classList.toggle("hidden", !keys.length);
    }
    function showDayReview(day){
      const dialog = $("#dayReview");
      const today = todayKey();
      const date = $("#reviewDate");
      if(!dataDate(day) || day > today) day = today;
      date.max = today;
      date.value = day;
      const current = day === today;
      const stored = state.finishedDays.find(entry => entry.key === day);
      const items = [];
      const stats = current ? progressParts(items) : null;
      const pct = current ? stats.pct : stored?.pct;
      const stInfo = typeof dayStatusInfo === "function" ? dayStatusInfo(day, pct) : null;
      const stSuffix = stInfo && stInfo.badgeLabel ? " · " + stInfo.badgeLabel : "";
      $("#dayReviewTitle").textContent = dkParse(day).toLocaleDateString("ar-EG",{weekday:"long",month:"long",day:"numeric"});
      $("#reviewSummary").textContent = (pct == null ? "مفيش نسبة إنجاز محفوظة لليوم ده." : "نسبة الإنجاز: " + fmt(pct) + "٪") + stSuffix;
      if(current){
        $("#reviewSummary").textContent += " · " + fmt(Math.round(stats.done*100)/100) + " من " + fmt(stats.total) + " عناصر";
        if(!items.length) items.push("لسه مفيش أعمال مسجّلة.");
      }else if(stored?.entries){
        if(stored.pctUnverified) $("#reviewSummary").textContent += " · النسبة القديمة محفوظة لأن طريقة حسابها وقت التسجيل غير معروفة.";
        stored.entries.filter(e => e.value > 0).forEach(e => items.push(e.label +
          (e.quranGoals ? " · " + (e.readingCorrection ? "تم التصحيح يدويًا" : quranGoalText(e.quranGoals)) :
            e.counted ? " · " + fmt(e.value) + " من " + fmt(e.target) + (quranEntryUnit(e) ? " " + quranEntryUnit(e) : "") : "")));
        if(!items.length) items.push("مفيش أعمال مسجّلة.");
      }else{
        if(stored) $("#reviewSummary").textContent += " · نسبة محفوظة قبل بدء سجل التفاصيل";
        const record = state.wardHistory[day] || {};
        WARD_KEYS.forEach(key => {
          if(record[key]) items.push(WARD_TITLES[key] + (record[key] === "done" ? " · مكتمل" : " · قراءة جزئية"));
        });
        if(!items.length) items.push("مفيش تفاصيل ورد محفوظة.");
      }
      DHIKR_SERIES.forEach(([id,label]) => {
        const count = recordedDhikr(state.dhikrLog[day],id);
        if(count !== null) items.push(label + " · " + fmt(count));
      });
      $("#reviewItems").replaceChildren(...items.map(item => {
        const li=document.createElement("li"); li.textContent=item; return li;
      }));
      $("#editYesterday").hidden = day !== dkAddDays(today,-1);
      if(!dialog.open) dialog.showModal();
    }
    function renderPointsReview(){
      const today = todayKey(), total = rewardPointsToday();
      const gam = state.gam || {}, sums = new Map();
      function add(entry){
        if(!entry || !Number.isFinite(entry.p)) return;
        const label = String(entry.l || "مكافأة");
        sums.set(label, (sums.get(label) || 0) + entry.p);
      }
      for(const entry of gam.rewardLog || []) if(rewardLogDay(entry) === today) add(entry);
      if(gam.rewardOverflow?.day === today && Array.isArray(gam.rewardOverflow.rows)) gam.rewardOverflow.rows.forEach(add);
      const known = Array.from(sums.values()).reduce((sum, points) => sum + points, 0);
      if(total !== known) sums.set("حركات سابقة لم تُحفظ تفاصيلها", total - known);
      $("#pointsSummary").textContent = "صافي نقاط اليوم: " + fmt(total);
      const list = $("#pointsItems");
      list.replaceChildren();
      for(const [label, points] of sums){
        const item = document.createElement("li");
        item.textContent = label + " · " + (points > 0 ? "+" : "") + fmt(points);
        list.appendChild(item);
      }
      if(!sums.size) $("#pointsSummary").textContent += " · لسه مفيش مكافآت مسجّلة النهارده.";
    }
    function openTodayPoints(){
      renderPointsReview();
      $("#pointsReview").showModal();
    }
    $("#dayPoints").onclick = openTodayPoints;
    $("#reportTodayPoints").onclick = openTodayPoints;
    $("#activeDayLabel").onclick = $("#gtbPct").onclick = () => showDayReview(todayKey());
    $("#openYesterday").onclick = () => showDayReview(dkAddDays(todayKey(),-1));
    $("#reviewDate").onchange = e => showDayReview(e.target.value);
    $("#backToday").onclick = () => $("#dayReview").close();
    $("#editYesterday").onclick = () => {
      $("#dayReview").close();
      gotoTab("reports", "reportTabHistory");
      $("#reportWeekDetails").open = true;
      renderWardYesterday();
      $("#yesterday-morning").focus();
    };
    $("#openYesterdayFromReports")?.addEventListener("click", () => {
      const details = $("#reportWeekDetails");
      details.open = !details.open;
      if(details.open){
        renderWardYesterday();
        $("#yesterday-morning")?.focus();
      }
    });
    function archivedQuranReading(entry){ return entry.key === "quran" || entry.key === "q_read"; }
    function correctedArchivePercent(archived, nextEntries){
      const mode = archived.weightMode;
      if(mode === "equal" || mode === "fard50") return {pct:archivedEntryPercent(nextEntries, mode), weightMode:mode};
      const unverified = {pct:archived.pct,pctUnverified:true};
      if(!archived.pctUnverified){
        const equalMatches = archivedEntryPercent(archived.entries, "equal") === archived.pct;
        const fardMatches = archivedEntryPercent(archived.entries, "fard50") === archived.pct;
        if(equalMatches !== fardMatches){
          const inferredMode = fardMatches ? "fard50" : "equal";
          return {pct:archivedEntryPercent(nextEntries, inferredMode), weightMode:inferredMode};
        }
        if(equalMatches && fardMatches){
          const equal = archivedEntryPercent(nextEntries, "equal");
          if(equal === archivedEntryPercent(nextEntries, "fard50")) return {pct:equal};
        }
      }
      return unverified;
    }
    function renderWardYesterday(){
      const form = $("#wardYesterdayForm");
      const day = dkAddDays(todayKey(), -1);
      form.dataset.day = day;
      $("#wardYesterdayDate").textContent = dkParse(day).toLocaleDateString("ar-EG", {
        weekday:"long", day:"numeric", month:"long", year:"numeric"
      });
      const entry = state.wardHistory[day] || {};
      $("#wardYesterdayFields").innerHTML = WARD_KEYS.map(key => `
        <div class="field"><label for="yesterday-${key}">${WARD_TITLES[key]}</label>
          <select id="yesterday-${key}" name="${key}">
            <option value="" ${!entry[key] ? "selected" : ""}>بلا تسجيل</option>
            <option value="partial" ${entry[key] === "partial" ? "selected" : ""}>جزء من الورد</option>
            <option value="done" ${entry[key] === "done" ? "selected" : ""}>ورد مكتمل</option>
          </select>
        </div>`).join("");
      const q = state.finishedDays.find(d => d.key === day)?.entries?.find(archivedQuranReading);
      if(q && !q.quranGoals){
        const field = document.createElement("label");
        field.textContent = "عدد " + (quranEntryUnit(q) === "آية" ? "الآيات" : "الصفحات") + " المقروءة من " + fmt(q.target);
        const input = document.createElement("input");
        input.id = "yesterdayPages"; input.type = "number"; input.min = "1"; input.value = String(q.value || "");
        field.appendChild(input); $("#wardYesterdayFields").appendChild(field);
        const select = $("#yesterday-quran");
        const toggle = () => { field.hidden = select.value !== "partial"; };
        select.addEventListener("change",toggle); toggle();
        if(q.target <= 1) select.querySelector('[value="partial"]').disabled = true;
      }
    }
    $("#wardYesterdayForm").addEventListener("submit", event => {
      event.preventDefault();
      if(!state.user) return;
      const day = dkAddDays(todayKey(), -1);
      const form = event.currentTarget;
      if(form.dataset.day !== day){
        renderWardYesterday();
        toast("يوم التسجيل اتغيّر. راجع تاريخ امبارح وحاول تاني.");
        return;
      }
      const previous = state.wardHistory[day];
      const previousStart = state.wardTrackingStart;
      const archiveIndex = state.finishedDays.findIndex(d => d.key === day);
      const archived = state.finishedDays[archiveIndex];
      const oldEntries = archived?.entries;
      const oldPoints = state.points;
      const oldLevelBest = state.gam.levelBest;
      const oldLog = [...(state.gam.rewardLog || [])];
      const credits = state.gam.wardCredits || (state.gam.wardCredits = {});
      const oldCredits = {...credits};
      const oldTotals = {...rewardDayTotals()};
      const oldOverflow = state.gam.rewardOverflow;
      const record = {};
      WARD_KEYS.forEach(key => {
        const value = form.elements.namedItem(key).value;
        if(value === "partial" || value === "done") record[key] = value;
      });
      if(oldEntries){
        const q = oldEntries.find(archivedQuranReading);
        let pages = q?.value || 0;
        if(q && !q.quranGoals && record.quran === "partial"){
          const input = $("#yesterdayPages");
          pages = Number(input.value);
          if(!Number.isInteger(pages) || pages < 1 || pages >= q.target){
            toast("اكتب عدد " + (quranEntryUnit(q) === "آية" ? "الآيات" : "الصفحات") + " المقروءة أقل من الهدف.");
            input.focus();
            return;
          }
        }
        const entries = oldEntries.map(e => {
          const key = archivedQuranReading(e) ? "quran" : e.key === "w_morning" ? "morning" : e.key === "w_evening" ? "evening" : e.key;
          if(!WARD_KEYS.includes(key)) return e;
          if(key === "quran" && e.quranGoals){
            if(previous?.quran === record.quran) return e;
            const value = record.quran === "done" ? e.target : record.quran === "partial" && e.value < e.target ? e.value : 0;
            return {...e,value,readingCorrection:true};
          }
          if(previous?.[key] === record[key] && (key === "quran" ? record.quran !== "partial" || e.value === pages : !record[key])) return e;
          const value = record[key] === "done" ? (key === "quran" ? Math.max(e.value,e.target) : 1)
            : key === "quran" && record.quran === "partial" ? pages : 0;
          return e.value === value ? e : {...e,value};
        });
        if(entries.some((entry,index) => entry !== oldEntries[index])){
          const corrected = correctedArchivePercent(archived, entries);
          const next = {...archived, entries, ...corrected};
          if(!corrected.pctUnverified) delete next.pctUnverified;
          state.finishedDays[archiveIndex] = next;
        }
      }
      for(const key of ["morning","evening"]){
        if(previous?.[key] === record[key]) continue;
        const id = "w:" + key, stamp = day + "/" + key;
        const logged = oldLog.filter(e => e.k === id && rewardLogDay(e) === day);
        const grant = state.gam.rewardAmounts?.[id];
        const paid = (grant?.period === day && grant.points > 0) ||
          logged.reduce((n,e) => n + Number(e.p || 0),0) > 0;
        const wasPaid = credits[stamp] ?? (paid ? true :
          rewardLedger()[id] === day || previous?.[key] === "done" ? "legacy" : false);
        if(wasPaid === "legacy"){ credits[stamp] = "legacy"; continue; }
        const shouldPay = record[key] === "done";
        credits[stamp] = shouldPay;
        if(shouldPay === wasPaid) continue;
        const delta = shouldPay ? 5 : -Math.min(5,state.points);
        state.points += delta;
        if(delta > 0) rememberHighestLevel(state);
        rewardLogPush(id,delta,"تصحيح " + WARD_TITLES[key],day,day);
      }
      if(Object.keys(record).length){
        state.wardHistory[day] = record;
        if(!previousStart || day < previousStart) state.wardTrackingStart = day;
      }else{
        delete state.wardHistory[day];
      }
      if(!saveData()){
        if(previous) state.wardHistory[day] = previous;
        else delete state.wardHistory[day];
        state.wardTrackingStart = previousStart;
        if(oldEntries) state.finishedDays[archiveIndex] = archived;
        state.points = oldPoints;
        state.gam.levelBest = oldLevelBest;
        state.gam.rewardLog = oldLog;
        state.gam.rewardDayTotals = oldTotals;
        state.gam.rewardOverflow = oldOverflow;
        state.gam.wardCredits = oldCredits;
        toast("ما قدرناش نحفظ التصحيح. راجع حالة الحفظ وحاول تاني.");
        return;
      }
      $("#uiPoints").textContent = fmt(state.points);
      renderWardFocus();
      renderGamification();
      renderReports();
      toast("اتحفظ تصحيح ورد امبارح");
    });

    let wardOpenKey = null;
    let wardReturnFocus = null;
    let wardRestoring = false;
    let wardReaderReady = false;
    let wardReaderRequest = 0;
    function rememberWardPosition(force){
      if(!wardOpenKey || !wardReaderReady || (wardRestoring && force !== true)) return;
      const view = $("#wardReaderText");
      const max = view.scrollHeight - view.clientHeight;
      if(max > 0){
        state.wardReader[wardOpenKey] = Math.min(1, Math.max(0, view.scrollTop / max));
        saveDataSoon();
      }
    }

    function positionWardReader(progress){
      const view = $("#wardReaderText");
      wardRestoring = true;
      view.scrollTop = progress * Math.max(0, view.scrollHeight - view.clientHeight);
      requestAnimationFrame(() => { wardRestoring = false; });
    }

    function renderWardReaderSize(){
      const large = state.wardPrefs.readerSize === "large";
      $("#wardReaderText").classList.toggle("ward-large", large);
      $("#wardReaderSize").setAttribute("aria-pressed", String(large));
      $("#wardReaderSize").textContent = large ? "خط عادي" : "خط أكبر";
    }

    function setWardReaderReady(ready){
      wardReaderReady = ready;
      ["#wardReaderPartial","#wardReaderDone","#wardReaderSize"].forEach(selector => { $(selector).disabled = !ready; });
    }
    async function loadWardReaderText(){
      const key = wardOpenKey;
      if(!key || !$("#wardReader").open) return;
      const request = ++wardReaderRequest;
      const status = $("#wardReaderStatus");
      const retry = $("#wardReaderRetry");
      const view = $("#wardReaderText");
      const getText = () => String((key === "morning" ? DEFAULT_WIRD_MORNING : DEFAULT_WIRD_EVENING) || state.formulas[key] || "").trim();
      setWardReaderReady(false);
      view.hidden = true;
      retry.hidden = true;
      status.textContent = "جارٍ تحميل نص الورد…";
      if(!getText()) await loadWirdTexts();
      if(request !== wardReaderRequest || !$("#wardReader").open) return;
      const wardText = getText();
      if(!wardText){
        status.textContent = "نص الورد مش متاح دلوقتي. اتأكد من الاتصال وحاول تاني.";
        retry.hidden = false;
        return;
      }
      // Decorative elongation is display-only; keep runs that carry vowel marks.
      const displayWardText = wardText.replace(/ـ+(\p{M})?/gu, (run, mark) => mark ? run : "");
      const paragraphs = displayWardText.split(/\r?\n[ \t]*\r?\n+/);
      view.innerHTML = paragraphs.map(paragraph => `<p>${esc(paragraph.trim()).replace(/\r?\n/g, "<br>")}</p>`).join("");
      status.textContent = "";
      view.hidden = false;
      renderWardReaderSize();
      positionWardReader(Number(state.wardReader[key]) || 0);
      setWardReaderReady(true);
    }
    function openWardReader(key, trigger){
      if(!WARD_KEYS.includes(key) || !wardEnabled(key)) return;
      if(key === "quran"){
        const heading = $("#quranCard h2");
        heading.tabIndex = -1;
        heading.focus({preventScroll:true});
        $("#quranCard").scrollIntoView({block:"start"});
        return;
      }
      const dialog = $("#wardReader");
      if(dialog.open) return;
      wardOpenKey = key;
      wardReturnFocus = trigger;
      const undo = $("#wardUndo");
      undo.textContent = "إلغاء تسجيل " + WARD_TITLES[key] + " اليوم";
      undo.classList.toggle("hidden", !wardDayStatus(todayKey(), key));
      $("#wardReaderTitle").textContent = WARD_TITLES[key];
      dialog.showModal();
      void loadWardReaderText();
    }

    function setWardStatus(key, status){
      if(!state.user || (key !== "morning" && key !== "evening") || !wardEnabled(key)) return;
      const day = todayKey();
      const recorded = { ...state.wardHistory[day] };
      if(status) recorded[key] = status;
      else delete recorded[key];
      state.wardHistory[day] = recorded;
      recordQuestProgress("w_" + key, () => {
        state.wird[key] = status === "done";
        syncWardHistory(day);
      });
      const reward = "w:" + key;
      syncCompletionReward(status === "done", reward, "day", 5, WARD_TITLES[key]);
      const credits = state.gam.wardCredits || (state.gam.wardCredits = {});
      const id = day + "/" + key;
      const grant = state.gam.rewardAmounts?.[reward];
      const last = (state.gam.rewardLog || []).find(entry => entry.k === reward && entry.d === day);
      credits[id] = (grant?.period === day && grant.points > 0) || last?.p > 0 ? true :
        hasReward(reward, "day") ? "legacy" : false;
      renderWird();
      updateProgress();
    }


    $("#wardUndo").addEventListener("click", () => {
      if(!wardOpenKey || !wardDayStatus(todayKey(), wardOpenKey)) return;
      setWardStatus(wardOpenKey, "");
      $("#wardReader").close();
      toast("اتلغى تسجيل الورد النهارده");
    });
    $("#wardReaderText").addEventListener("scroll", rememberWardPosition, {passive:true});
    const wardDialog = $("#wardReader");
    wardDialog.addEventListener("cancel", rememberWardPosition);
    wardDialog.addEventListener("close", () => {
      wardReaderRequest++;
      setWardReaderReady(false);
      wardOpenKey = null;
      renderWardFocus();
      const target = wardReturnFocus?.isConnected ? wardReturnFocus : document.querySelector("#wirdCard [data-ward-read]");
      target?.focus({preventScroll:true});
      wardReturnFocus = null;
    });
    $("#wardReaderClose").addEventListener("click", () => {
      rememberWardPosition(true);
      wardDialog.close();
    });
    $("#wardReaderSize").addEventListener("click", () => {
      if(!wardReaderReady) return;
      rememberWardPosition(true);
      state.wardPrefs.readerSize = state.wardPrefs.readerSize === "large" ? "normal" : "large";
      renderWardReaderSize();
      positionWardReader(Number(state.wardReader[wardOpenKey]) || 0);
      saveDataSoon();
    });
    function submitReaderStatus(status){
      if(!wardOpenKey || !wardReaderReady) return;
      rememberWardPosition(true);
      if(status === "done") state.wardReader[wardOpenKey] = 0;
      setWardStatus(wardOpenKey, status);
      wardDialog.close();
      toast(status === "done" ? "اتسجّل الورد كاملًا. تقبّل الله." : "اتسجّل اللي قرأته. تقدر تكمل بعدين.");
    }
    $("#wardReaderPartial").addEventListener("click", () => submitReaderStatus("partial"));
    $("#wardReaderDone").addEventListener("click", () => submitReaderStatus("done"));
    $("#wardReaderRetry").addEventListener("click", loadWardReaderText);

    function renderWird(){
      const mk = (key, title, windowTxt, fwKey) => `
        <div class="deed-line">
          <button class="sunnah-chip ${state.wird[fwKey] ? "done" : ""}" data-fawatih="${fwKey}" title="الفواتح — دوس لما تخلصها">فواتح${state.wird[fwKey] ? " ✓" : ""}</button>
          <div style="flex:1 1 auto;min-width:0"><span class="dname">${title}</span><span class="dmeta">${windowTxt}${wardDayStatus(todayKey(), key) === "partial" ? " · قراءة جزئية" : ""}</span></div>
          <button class="donebtn ${state.wird[key] ? "done" : ""}" data-wird="${key}" aria-pressed="${!!state.wird[key]}">${state.wird[key] ? "تم ✓" : "تم"}</button>
          <button class="btn ghost small" data-ward-read="${key}" aria-label="قراءة ${title}">${wardDayStatus(todayKey(),key) === "partial" ? "كمّل" : "اقرأ"}</button>
        </div>`;
      $("#wirdMorning").innerHTML = mk("morning", "الورد الصباحي", "من الفجر إلى المغرب", "fawatihMorning");
      $("#wirdEvening").innerHTML = mk("evening", "الورد المسائي", "من المغرب إلى الفجر", "fawatihEvening");
      const wm = $("#wirdMorning"), we = $("#wirdEvening");
      if(wm) wm.classList.toggle("hidden", actOff("w_morning"));
      if(we) we.classList.toggle("hidden", actOff("w_evening"));
    }
    const PERSONAL_FORMULA_PLACES = {
      morning:"تحت أذكار الصباح",
      evening:"تحت أذكار المساء",
      custom:"في أعمال اليوم المضافة"
    };
    function hasLegacyPersonalFormulas(){
      return ["adhkarMorning", "adhkarEvening"].some(key => Object.hasOwn(state.formulas, key));
    }
    function newPersonalFormulaId(){
      if(typeof crypto.randomUUID === "function") return crypto.randomUUID();
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      bytes[6] = (bytes[6] & 15) | 64;
      bytes[8] = (bytes[8] & 63) | 128;
      const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
      return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
    }
    function migratePersonalFormulas(profile, morningDefault, eveningDefault){
      if(!morningDefault || !eveningDefault) return false;
      let changed = false;
      for(const [key, place, name, defaultText] of [
        ["adhkarMorning", "morning", "صيغة الصباح السابقة", morningDefault],
        ["adhkarEvening", "evening", "صيغة المساء السابقة", eveningDefault]
      ]){
        if(!Object.hasOwn(profile.formulas, key)) continue;
        const saved = profile.formulas[key];
        const text = typeof saved === "string" ? saved.trim() : "";
        if(text && text.replace(/\r\n/g, "\n") !== defaultText.trim().replace(/\r\n/g, "\n")){
          profile.personalFormulas.push({id:newPersonalFormulaId(), name, text, place});
        }
        delete profile.formulas[key];
        changed = true;
      }
      return changed;
    }
    let adhkarOpenKey = null;
    function renderAdhkar(){
      const card = $("#adhkarCard");
      if(!card) return;
      const a = state.adhkar || (state.adhkar = {morning:false, evening:false});
      const mk = (key, title, win) => `
        <div class="deed-line">
          <div style="flex:1 1 auto;min-width:0"><span class="dname">${title}</span><span class="dmeta">${win}</span></div>
          <button class="donebtn ${a[key] ? "done" : ""}" data-adhkar-done="${key}" aria-pressed="${!!a[key]}">${a[key] ? "تم ✓" : "تم"}</button>
          <button class="btn ghost small" data-adhkar-read="${key}" aria-label="قراءة ${title}">اقرأ</button>
        </div>`;
      if($("#adhkarMorning")) $("#adhkarMorning").innerHTML = mk("morning", "أذكار الصباح", "من الفجر إلى الظهر");
      if($("#adhkarEvening")) $("#adhkarEvening").innerHTML = mk("evening", "أذكار المساء", "من العصر إلى الليل");
      $("#adhkarMorning")?.classList.toggle("hidden", actOff("a_morning"));
      $("#adhkarEvening")?.classList.toggle("hidden", actOff("a_evening"));
      const morning = renderPersonalFormulaRows("morning");
      const evening = renderPersonalFormulaRows("evening");
      $("#personalFormulasMorning").innerHTML = morning;
      $("#personalFormulasEvening").innerHTML = evening;
      card.classList.toggle("hidden", actOff("a_morning") && actOff("a_evening") && !morning && !evening);
    }
    function openAdhkarModal(key){
      adhkarOpenKey = key;
      const isM = key === "morning";
      $("#adhkarModalTitle").textContent = isM ? "أذكار الصباح" : "أذكار المساء";
      const aImg = $("#adhkarImgView");
      const aSrc = isM ? (state.images.adhkarMorning || "images/sheikh-mosque.jpg") : (state.images.adhkarEvening || "images/sheikh-blue.webp");
      aImg.decoding = "async";
      aImg.src = aSrc;
      aImg.alt = imageAltForSrc(aSrc);
      const getText = () => isM ? DEFAULT_ADHKAR_MORNING : DEFAULT_ADHKAR_EVENING;
      renderFormulaDialog($("#adhkarModal"), $("#adhkarTextView"), getText, $("#adhkarDoneBtn"));
    }
    $("#adhkarClose")?.addEventListener("click", () => $("#adhkarModal").close());
    $("#adhkarDoneBtn")?.addEventListener("click", () => {
      if($("#adhkarDoneBtn").disabled) return;
      if(adhkarOpenKey){
        state.adhkar = state.adhkar || {morning:false, evening:false};
        state.adhkar[adhkarOpenKey] = true;
        syncCompletionReward(true, "a:" + adhkarOpenKey, "day", 5, adhkarOpenKey === "morning" ? "أذكار الصباح" : "أذكار المساء", true);
        renderAdhkar(); updateProgress();
      }
      $("#adhkarModal").close();
    });
    document.addEventListener("click", e => {
      const ad = e.target.closest("[data-adhkar-done]");
      if(ad){
        const k = ad.dataset.adhkarDone;
        state.adhkar = state.adhkar || {morning:false, evening:false};
        state.adhkar[k] = !state.adhkar[k];
        syncCompletionReward(state.adhkar[k], "a:" + k, "day", 5, k === "morning" ? "أذكار الصباح" : "أذكار المساء", true);
        renderAdhkar(); updateProgress();
      }
      const ar = e.target.closest("[data-adhkar-read]");
      if(ar) void openAdhkarModal(ar.dataset.adhkarRead);
    });
    document.addEventListener("click", e => {
      const w = e.target.closest("[data-wird]");
      if(w){ const k = w.dataset.wird; setWardStatus(k, state.wird[k] ? "" : "done"); }
      const wardRead = e.target.closest("[data-ward-read]");
      if(wardRead) openWardReader(wardRead.dataset.wardRead, wardRead);
      const fw = e.target.closest("[data-fawatih]");
      if(fw){ const k2 = fw.dataset.fawatih; state.wird[k2] = !state.wird[k2]; syncCompletionReward(state.wird[k2], "f:" + k2, "day", 1, k2 === "fawatihMorning" ? "فواتح الورد الصباحي" : "فواتح الورد المسائي", true); renderWird(); updateProgress(); }
      const f = e.target.closest("[data-formula]");
      if(f){ const box = $("#formula-" + f.dataset.formula); box.classList.toggle("hidden"); f.textContent = box.classList.contains("hidden") ? "الصيغة" : "إخفاء"; }
    });

    /* ---------- counters & tasbih ---------- */
    let tasbihCtx = null;
    function renderCounters(){
      const openF = new Set([...document.querySelectorAll("#counterDeeds .formula:not(.hidden)")].map(x => x.id));
      const displayOrder = {salat:0, istighfar:1};
      const counters = state.counters.filter(c => actOn("c_" + c.id)).sort((a,b) =>
        (displayOrder[a.id] ?? 2) - (displayOrder[b.id] ?? 2));
      $("#counterDeeds").innerHTML = counters.map(c => `
        <div class="deed">
          <div class="deed-main">
            <div class="who"><span class="dname">${c.name}</span><span class="dmeta">${c.window} · حد أدنى ${fmt(c.min)}</span></div>
            <span class="countnum">${fmt(c.count)}/${fmt(c.target)}</span>
          </div>
          ${overTargetBadge(c.id, c.count, c.target, c.min)}
          <div class="deed-ctrls">
            <span class="ctrllab">هدفك:</span>
            <input type="number" class="mini-input" min="${c.min}" value="${c.target}" data-target-for="${c.id}" aria-label="المستهدف الشخصي لـ${c.name} — لا يقل عن ${fmt(c.min)}" title="هدفك الشخصي (لا يقل عن ${fmt(c.min)})" />
            <button class="btn ghost small" data-add="${c.id}:10">+١٠</button>
            <button class="btn ghost small" data-add="${c.id}:100">+١٠٠</button>
            <button class="btn ghost small" data-reset-counter="${c.id}" title="تصفير" aria-label="تصفير ${c.name}">↺</button>
            <button class="btn ghost small" data-formula="${c.id}">${openF.has("formula-" + c.id) ? "إخفاء" : "الصيغة"}</button>
            <button class="tasbih-btn" data-tasbih-counter="${c.id}" title="فتح المسبحة" aria-label="مسبحة ${c.name}">📿</button>
          </div>
          <div class="progress"><i style="width:${Math.min(100, c.count / c.target * 100)}%"></i></div>
          ${chalHintHTML(c)}
          <div class="formula ${openF.has("formula-" + c.id) ? "" : "hidden"}" id="formula-${c.id}"></div>
        </div>`).join("");
      state.counters.forEach(c => { const b = $("#formula-" + c.id); if(b) b.innerHTML = formulaHTML(state.formulas[c.id] || ""); });
      renderNight();
    }
    const NIGHT_STAGES = [[1,"البداية"],[3,"العزم"],[5,"المداومة"],[7,"المسير"],[9,"القرب"],[12,"التمام"],[13,"الختم"]];
    function nightStageInfo(n = state.night){
      const counts = n?.nameCounts || {};
      const completed = NIGHT_NAMES.filter(nm => (Number(counts[nm]) || 0) >= NAME_TARGET).length;
      let stageName = "";
      NIGHT_STAGES.forEach(([min, name]) => { if(completed >= min) stageName = name; });
      const label = completed > 0 ? fmt(completed) + " من ١٣" + (stageName ? " · " + stageName : "") : "٠ من ١٣";
      return {completed, stageName, label};
    }
    function renderNight(){
      const n = state.night, cur = NIGHT_NAMES[n.nameIdx];
      const totalCycle = Object.values(n.nameCounts).reduce((a, b) => a + b, 0);
      const stage = nightStageInfo(n);
      const card = $("#nightDhikrCard");
      if(actOff("night")){ card.innerHTML = ""; card.classList.add("hidden"); return; }
      const namesOpen = card.dataset.account === state.userId && $("#namesList")?.classList.contains("hidden") === false;
      card.dataset.account = state.userId;
      card.classList.remove("hidden");
      const cyclesTxt = (Number(n.cycles) || 0) > 0 ? ` · ${fmt(n.cycles)} دورات مكتملة` : "";
      card.innerHTML = `
        <div class="deed-main">
          <div class="who"><span class="dname">🌙 الذكر الليلي</span><span class="dmeta">مغرب→فجر · ${stage.label}${cyclesTxt} · دورة ${fmt(totalCycle)}/${fmt(NAME_TARGET * 13)}</span></div>
          <span class="night-name-box"><span class="amiri">${cur}</span><span class="nmeaning">${NIGHT_MEANINGS[cur] || ""}</span></span>
          <span class="countnum">${fmt(n.today)}/${fmt(n.target)}</span>
        </div>
        ${overTargetBadge("night", n.today, n.target, n.min)}
        <div class="deed-ctrls night-target-row">
          <span class="ctrllab">هدف اليوم:</span>
          <input type="number" id="nightTarget" class="mini-input" min="${n.min}" value="${n.target}" aria-label="مستهدفك الشخصي لليوم — لا يقل عن ${fmt(n.min)}" title="هدف اليوم (لا يقل عن ${fmt(n.min)})" />
          <button class="btn ghost small" data-night-add="10">+١٠</button>
          <button class="btn ghost small" data-night-add="100">+١٠٠</button>
          <span class="night-tools">
            <button class="btn ghost small" id="toggleNamesBtn" aria-controls="nightNamesPanel" aria-expanded="${namesOpen}" title="عرض كل الأسماء الـ١٣">الأسماء ${namesOpen ? "▴" : "▾"}</button>
            <button class="tasbih-btn" data-tasbih-night="1" title="فتح المسبحة" aria-label="مسبحة الذكر الليلي">📿</button>
          </span>
        </div>
        <div class="progress"><i style="width:${Math.min(100, n.today / n.target * 100)}%"></i></div>
        ${nightMilesHTML()}
        <div id="nightNamesPanel" ${namesOpen ? "" : "hidden"}>
          <p class="hint night-names-hint">الاسم باللسان والمعنى في القلب</p>
          <div class="names-list${namesOpen ? "" : " hidden"}" id="namesList">
            ${NIGHT_NAMES.map((nm, i) => `<button class="name-item ${i === n.nameIdx ? "current" : ""}" data-goto-name="${i}"><span class="n">${nm}</span><span class="nm-item">${NIGHT_MEANINGS[nm] || ""}</span>${fmt(n.nameCounts[nm])} / ${fmt(NAME_TARGET)}</button>`).join("")}
          </div>
        </div>
        <div class="night-card-footer">
          <button class="btn ghost small night-yesterday" id="logLastNightBtn" aria-controls="lastNightBox" aria-expanded="false" title="تسجيل ذكر ليلة أمس">سجّل ليلة أمس</button>
        </div>
        <div class="hidden" id="lastNightBox" style="margin-top:.45rem;padding:.45rem .55rem;border:1px dashed var(--line);border-radius:10px;background:var(--surface)">
          <div class="rowflex">
            <label for="lastNightInput" class="hint" style="margin:0">ذكر ليلة أمس (${esc(dkAddDays(nightKey(), -1))}):</label>
            <input type="number" id="lastNightInput" class="mini-input" min="1" placeholder="العدد" style="width:90px" />
            <button type="button" class="btn small" id="saveLastNightBtn">حفظ لليلة أمس</button>
          </div>
        </div>`;
      const tb = $("#toggleNamesBtn");
      tb.addEventListener("click", () => {
        const panel = $("#nightNamesPanel"), expanded = panel.hidden;
        panel.hidden = !expanded;
        $("#namesList").classList.toggle("hidden", !expanded);
        tb.setAttribute("aria-expanded", String(expanded));
        tb.textContent = expanded ? "الأسماء ▴" : "الأسماء ▾";
      });
      const lnb = $("#logLastNightBtn");
      lnb.addEventListener("click", () => {
        const collapsed = $("#lastNightBox").classList.toggle("hidden");
        lnb.setAttribute("aria-expanded", String(!collapsed));
        if(!collapsed) $("#lastNightInput").focus();
      });
      const sln = $("#saveLastNightBtn");
      if(sln) sln.addEventListener("click", () => {
        const val = Math.floor(Number($("#lastNightInput")?.value) || 0);
        if(val <= 0){ toast("اكتب عددًا صحيحًا"); return; }
        const prevNight = dkAddDays(nightKey(), -1);
        addNightCount(val, prevNight);
        renderNight(); updateProgress(); saveData();
        toast("تم تسجيل " + fmt(val) + " لليلة أمس ✓");
      });
      $("#nightTarget").addEventListener("change", e => { n.target = Math.max(n.min, Number(e.target.value) || n.min); e.target.value = n.target; updateProgress(); });
      $$("#namesList [data-goto-name]").forEach(b => b.addEventListener("click", () => { n.nameIdx = Number(b.dataset.gotoName); renderNight(); updateTasbihLabels(); saveData(); }));
    }
    /* add an actual counted amount to the night dhikr at once — same effect as
       that many tasbih taps: today's count and the current name's total both
       rise, and a name that reaches 100,000 hands over to the next name */
    function addNightCount(amount, targetNight){
      const curNight = typeof nightKey === "function" ? nightKey() : "";
      if(!targetNight) targetNight = curNight;
      const n = state.night;
      const isCurNight = targetNight === curNight;
      const wasBelow = isCurNight && n.today < n.target;
      const amt = Math.max(0, Math.floor(Number(amount) || 0));
      const applyAdd = () => {
        let remaining = amt, guard = 0;
        while(remaining > 0 && guard++ < 40){
          const cur = NIGHT_NAMES[n.nameIdx];
          const room = NAME_TARGET - (n.nameCounts[cur] || 0);
          if(room <= 0){
            if(NIGHT_NAMES.every(nm => (n.nameCounts[nm] || 0) >= NAME_TARGET)){
              n.cycles = (Number(n.cycles) || 0) + 1;
              NIGHT_NAMES.forEach(nm => { n.nameCounts[nm] = 0; });
              n.nameIdx = 0;
              toast(`اكتملت الدورة ${fmt(n.cycles)} من أسماء الله — بدأت دورة جديدة ✨`);
              continue;
            }
            n.nameIdx = (n.nameIdx + 1) % NIGHT_NAMES.length;
            continue;
          }
          const add = Math.min(room, remaining);
          n.nameCounts[cur] += add;
          if(isCurNight) n.today += add;
          remaining -= add;
          if(n.nameCounts[cur] >= NAME_TARGET){
            if(NIGHT_NAMES.every(nm => (n.nameCounts[nm] || 0) >= NAME_TARGET)){
              n.cycles = (Number(n.cycles) || 0) + 1;
              NIGHT_NAMES.forEach(nm => { n.nameCounts[nm] = 0; });
              n.nameIdx = 0;
              toast(`اكتملت الدورة ${fmt(n.cycles)} من أسماء الله — بدأت دورة جديدة ✨`);
            } else {
              n.nameIdx = (n.nameIdx + 1) % NIGHT_NAMES.length;
              toast(`اكتمل اسم «${cur}» — انتقلت إلى «${NIGHT_NAMES[n.nameIdx]}»`);
            }
          }
        }
        n.nightLog = n.nightLog || {};
        n.nightLog[targetNight] = (Number(n.nightLog[targetNight]) || 0) + amt;
        if(!isCurNight && typeof state.dhikrLog === "object" && state.dhikrLog){
          const dl = state.dhikrLog[targetNight] || (state.dhikrLog[targetNight] = {});
          dl.night = (Number(dl.night) || 0) + amt;
        }
      };
      if(isCurNight) recordQuestProgress("night", applyAdd);
      else applyAdd();
      if(wasBelow) nightCheck();
      if(isCurNight) checkOverTargetBonus("night", "الذكر الليلي", n.today, n.target, n.min);
      try{ if(typeof evalBadges === "function") evalBadges(false); }catch(e){}
    }
    function addCounterCount(c, amount){
      if(!c) return;
      const wasBelow = c.count < c.target;
      recordQuestProgress("c_" + c.id, () => { c.count += amount; });
      if(wasBelow) counterCheck(c);
      checkOverTargetBonus(c.id, c.name, c.count, c.target, c.min);
    }
    document.addEventListener("click", e => {
      const add = e.target.closest("[data-add]");
      if(add){ const [id, v] = add.dataset.add.split(":"); addCounterCount(state.counters.find(x => x.id === id), Number(v)); renderCounters(); updateProgress(); }
      const na = e.target.closest("[data-night-add]");
      if(na){ addNightCount(Number(na.dataset.nightAdd)); renderNight(); updateProgress(); }
      const rs = e.target.closest("[data-reset-counter]");
      if(rs){ const c = state.counters.find(x => x.id === rs.dataset.resetCounter); c.count = 0; renderCounters(); updateProgress(); }
      const tc = e.target.closest("[data-tasbih-counter]");
      if(tc){ openTasbih({kind:"counter", id:tc.dataset.tasbihCounter}); }
      const tn = e.target.closest("[data-tasbih-night]");
      if(tn){ openTasbih({kind:"night"}); }
    });
    document.addEventListener("change", e => {
      const inp = e.target.closest("[data-target-for]");
      if(inp){
        const c = state.counters.find(x => x.id === inp.dataset.targetFor);
        c.target = Math.max(c.min, Number(inp.value) || c.min);
        inp.value = c.target;
        const g = state.gam || (state.gam = gamDefaults());
        (g.chal ||= {})[c.id] = counterStepFromTarget(c);
        (g.lastTarget ||= {})[c.id] = c.target;
        (g.lastEvent ||= {})[c.id] = "";
        if(g.nextTarget) delete g.nextTarget[c.id];
        updateProgress();
      }
    });

    function openTasbih(ctx){
      tasbihCtx = ctx;
      $("#tasbihOverlay").classList.add("open");
      document.body.style.overflow = "hidden";
      updateTasbihLabels();
    }
    function closeTasbih(){
      $("#tasbihOverlay").classList.remove("open");
      document.body.style.overflow = "";
      tasbihCtx = null; renderCounters(); renderCustom(); updateProgress(); saveData();
    }
    function updateTasbihLabels(){
      if(!tasbihCtx) return;
      if(tasbihCtx.kind === "counter"){
        const c = state.counters.find(x => x.id === tasbihCtx.id);
        $("#tasbihDeed").textContent = c.name;
        $("#tasbihName").textContent = state.formulas[c.id] || c.formula;
        $("#tasbihMeaning").textContent = "";
        if($("#tasbihHeartHint")) $("#tasbihHeartHint").textContent = "";
        $("#tasbihCount").textContent = fmt(c.count);
        $("#tasbihTarget").textContent = `الهدف: ${fmt(c.target)} — أنجزت ${fmt(c.count)}`;
      } else if(tasbihCtx.kind === "custom"){
        const d = state.custom.find(x => x.id === tasbihCtx.id); if(!d) return;
        $("#tasbihDeed").textContent = d.name;
        $("#tasbihName").textContent = d.name;
        $("#tasbihMeaning").textContent = "";
        if($("#tasbihHeartHint")) $("#tasbihHeartHint").textContent = "";
        $("#tasbihCount").textContent = fmt(d.count);
        $("#tasbihTarget").textContent = `الهدف: ${fmt(d.target)} — أنجزت ${fmt(d.count)}`;
      } else {
        const n = state.night, cur = NIGHT_NAMES[n.nameIdx];
        $("#tasbihDeed").textContent = `الذكر الليلي — الاسم ${fmt(n.nameIdx + 1)} من ١٣`;
        $("#tasbihName").textContent = cur;
        $("#tasbihMeaning").textContent = NIGHT_MEANINGS[cur] || "";
        if($("#tasbihHeartHint")) $("#tasbihHeartHint").textContent = "الاسم باللسان والمعنى في القلب";
        $("#tasbihCount").textContent = fmt(n.nameCounts[cur]);
        $("#tasbihTarget").textContent = `هدف الاسم: ${fmt(NAME_TARGET)} — عدد اليوم: ${fmt(n.today)} من ${fmt(n.target)}`;
      }
    }
    $("#tasbihCircle").addEventListener("click", () => {
      if(!tasbihCtx) return;
      if(tasbihCtx.kind === "counter"){
        const c = state.counters.find(x => x.id === tasbihCtx.id);
        addCounterCount(c, 1);
      } else if(tasbihCtx.kind === "custom"){
        const d = state.custom.find(x => x.id === tasbihCtx.id);
        if(d){ d.count++; syncCompletionReward(d.count >= d.target, "d:" + d.id, rewardPeriodForDeed(d), 2, d.name, true); }
      } else {
        addNightCount(1);
      }
      if(navigator.vibrate && state.gam?.haptics !== false) navigator.vibrate(8);
      updateTasbihLabels();
      saveDataSoon();
    });
    $("#tasbihMinus").addEventListener("click", () => {
      if(!tasbihCtx) return;
      if(tasbihCtx.kind === "counter"){
        const c = state.counters.find(x => x.id === tasbihCtx.id);
        if(c && c.count > 0){
          c.count--;
          if(c.count < c.target) syncCompletionReward(false, "c:" + c.id, "day", 5, "هدف " + c.name + " لليوم", true);
        }
      } else if(tasbihCtx.kind === "custom"){
        const d = state.custom.find(x => x.id === tasbihCtx.id);
        if(d && d.count > 0){
          d.count--;
          if(d.count < d.target) syncCompletionReward(false, "d:" + d.id, rewardPeriodForDeed(d), 2, d.name, true);
        }
      } else {
        const n = state.night, cur = NIGHT_NAMES[n.nameIdx];
        if(n.today > 0){
          n.today--;
          if((n.nameCounts[cur] || 0) > 0) n.nameCounts[cur]--;
          if(n.today < n.target) syncCompletionReward(false, "night", "day", 5, "هدف الذكر الليلي", true);
        }
      }
      updateTasbihLabels();
      saveDataSoon();
    });
    $("#tasbihClose").addEventListener("click", closeTasbih);

    /* ---------- Quran (no tasbih) ---------- */
    const SURAH_NAMES = ("الفاتحة|البقرة|آل عمران|النساء|المائدة|الأنعام|الأعراف|الأنفال|التوبة|يونس|هود|يوسف|الرعد|إبراهيم|الحجر|النحل|الإسراء|الكهف|مريم|طه|الأنبياء|الحج|المؤمنون|النور|الفرقان|الشعراء|النمل|القصص|العنكبوت|الروم|لقمان|السجدة|الأحزاب|سبأ|فاطر|يس|الصافات|ص|الزمر|غافر|فصلت|الشورى|الزخرف|الدخان|الجاثية|الأحقاف|محمد|الفتح|الحجرات|ق|الذاريات|الطور|النجم|القمر|الرحمن|الواقعة|الحديد|المجادلة|الحشر|الممتحنة|الصف|الجمعة|المنافقون|التغابن|الطلاق|التحريم|الملك|القلم|الحاقة|المعارج|نوح|الجن|المزمل|المدثر|القيامة|الإنسان|المرسلات|النبأ|النازعات|عبس|التكوير|الانفطار|المطففين|الانشقاق|البروج|الطارق|الأعلى|الغاشية|الفجر|البلد|الشمس|الليل|الضحى|الشرح|التين|العلق|القدر|البينة|الزلزلة|العاديات|القارعة|التكاثر|العصر|الهمزة|الفيل|قريش|الماعون|الكوثر|الكافرون|النصر|المسد|الإخلاص|الفلق|الناس").split("|");
    let quranData, quranReaderMode, openSurah = 0, quranReaderRequest = 0, quranReaderProfile, quranShortcutSurah;
    const quranDialog = $("#quranReader");
    const quranText = $("#quranText");

    function loadQuran(){
      quranData ||= loadLazyModule("quran-loader.js")
        .then(mod => mod.loadQuranText("./quran-simple.txt"))
        .catch(error => { quranData = null; throw error; });
      return quranData;
    }
    function surahOptions(query = ""){
      const normalize = name => name.replace(/[أإآ]/g,"ا").replace(/\p{M}/gu,"");
      return SURAH_NAMES.map((name,index) => normalize(name).includes(normalize(query.trim())) ?
        '<option value="' + (index + 1) + '">' + fmt(index + 1) + " · " + name + "</option>" : "").join("");
    }
    function renderDailySurahsUI(){
      const box = $("#dailySurahsList");
      if(!box) return;
      const list = dailySurahs();
      box.innerHTML = list.map(n => `<button type="button" class="user-chip" data-del-daily-surah="${n}" title="إزالة">${esc(SURAH_NAMES[n - 1])} ✕</button>`).join("");
    }
    function renderQuranWardSettings(){
      const {mode,ayahTarget} = quranReadingProgress(state.quran);
      $$('input[name="quranReadMode"]').forEach(input => { input.checked = input.value === mode; });
      $("#quranAyahTargetSettings").hidden = mode === "surah";
      $("#quranSurahSettings").hidden = mode === "ayah";
      $("#quranDailyTarget").value = ayahTarget;
      $("#quranReadModeHelp").textContent = {
        ayah:"تابع عدد الآيات اللي قرأتها النهارده.",
        surah:"الورد يكتمل لما تسجّل قراءة كل السور المختارة.",
        both:"الورد يكتمل لما تحقق هدف الآيات وتقرأ كل السور المختارة. تسجيل السورة يضيف آياتها مرة واحدة."
      }[mode];
      renderDailySurahsUI();
    }
    function quranWholeNumber(value, fallback = 0){
      const n = Math.trunc(Number(value));
      return Number.isSafeInteger(n) && n > 0 ? n : fallback;
    }
    function dailySurahs(q = state.quran){
      if(Array.isArray(q.dailySurahs)) return [...new Set(q.dailySurahs.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 114))];
      const single = Number(q.dailySurah);
      return Number.isInteger(single) && single >= 1 && single <= 114 ? [single] : [];
    }
    function quranSurahResult(q, number){
      const status = q.surahProgress?.[number]?.status;
      return status === "done" || status === "partial" ? status : "";
    }
    function setQuranSurahResult(q, number, status, verses){
      const records = q.surahProgress ||= {};
      if(status === "done" || status === "partial") records[number] = {status,verses:status === "done" ? quranWholeNumber(verses) : 0};
      else delete records[number];
    }
    function migrateQuranSurahProgress(q){
      if(!q.surahProgress || typeof q.surahProgress !== "object" || Array.isArray(q.surahProgress)){
        q.surahProgress = {};
        const [surah] = dailySurahs(q);
        if(surah) setQuranSurahResult(q, surah, q.surahStatus, q.surahVerses);
        else if(q.surahStatus === "done") q.read = quranWholeNumber(q.read) + quranWholeNumber(q.surahVerses);
      }
      delete q.surahStatus;
      delete q.surahVerses;
    }
    function migrateQuranUnit(q, day, rolled){
      if(q.unit !== "page") return;
      if(!rolled && (q.read || q.rev || q.surahStatus)){
        q.previousPages = {day, read:quranWholeNumber(q.read), readTarget:quranWholeNumber(q.readTarget,5),
          rev:quranWholeNumber(q.rev), revTarget:quranWholeNumber(q.revTarget,5), surahStatus:q.surahStatus};
      }
      // No exact conversion exists without knowing the verses actually read.
      q.read = 0; q.rev = 0; q.surahStatus = ""; q.surahVerses = 0; q.unit = "ayah";
      for(const key of ["read","mem","rev"]) q[key + "Target"] = quranWholeNumber(q[key + "Target"], 5);
    }
    function quranReadAmount(q){
      if(q.unit !== "ayah") return q.surahStatus === "done" ? Math.max(q.read, q.readTarget) : Number(q.read) || 0;
      const recorded = q.surahProgress ? Object.values(q.surahProgress).reduce((sum,entry) =>
        sum + (entry?.status === "done" ? quranWholeNumber(entry.verses) : 0),0) :
        q.surahStatus === "done" ? quranWholeNumber(q.surahVerses) : 0;
      return quranWholeNumber(q.read) + recorded;
    }
    function quranReadingProgress(q){
      const mode = ["surah","both"].includes(q.readMode) ? q.readMode : "ayah";
      const ayahDone = quranReadAmount(q), ayahTarget = quranWholeNumber(q.readTarget, 1);
      const selected = dailySurahs(q);
      const surahDone = selected.filter(number => quranSurahResult(q, number) === "done").length;
      const surahTarget = selected.length;
      const ayahFraction = Math.min(1, ayahDone / ayahTarget);
      const surahFraction = surahDone / Math.max(1, surahTarget);
      const fraction = mode === "both" ? (ayahFraction + surahFraction) / 2 : mode === "surah" ? surahFraction : ayahFraction;
      const hasPartialSurah = mode === "ayah" ? Object.values(q.surahProgress || {}).some(entry => entry?.status === "partial") || q.surahStatus === "partial" :
        selected.some(number => quranSurahResult(q, number) === "partial");
      return {mode,ayahDone,ayahTarget,surahDone,surahTarget,fraction,status:fraction >= 1 ? "done" : fraction > 0 || hasPartialSurah ? "partial" : ""};
    }
    function quranGoalText(goal){
      const verses = fmt(goal.ayahDone) + " من " + fmt(goal.ayahTarget) + " آيات";
      const surahs = goal.surahTarget ? fmt(goal.surahDone) + " من " + fmt(goal.surahTarget) + " سورة" : "لسه ما اخترتش سور";
      return goal.mode === "both" ? surahs + " · " + verses : goal.mode === "surah" ? surahs : verses;
    }
    function quranEntryUnit(entry){
      if(!entry?.counted) return "";
      if(entry.unit === "ayah" || entry.key === "q_mem" || entry.label === "الحفظ") return "آية";
      return ["q_read","q_rev","quran"].includes(entry.key) || ["قراءة القرآن","المراجعة"].includes(entry.label) ? "صفحة" : "";
    }
    function quranDailyStatus(){
      return quranReadingProgress(state.quran).status;
    }
    function openQuranWardSettings(){
      openSettingsSection("settingsTabDaily");
      $("#quranWardSettings").scrollIntoView({block:"start"});
      $('input[name="quranReadMode"]:checked')?.focus({preventScroll:true});
    }
    function rememberQuranPosition(){
      if(!openSurah || state !== quranReaderProfile) return;
      const top = quranText.getBoundingClientRect().top;
      let low = 0, high = quranText.children.length;
      while(low < high){
        const middle = (low + high) >> 1;
        if(quranText.children[middle].getBoundingClientRect().bottom <= top + 6) low = middle + 1;
        else high = middle;
      }
      const verse = quranText.children[low];
      if(!verse) return;
      state.quran.lastSurah = openSurah;
      (state.quran.positions ||= {})[openSurah] = Number(verse.dataset.ayah);
      saveDataSoon();
    }
    async function showSurah(number){
      rememberQuranPosition();
      openSurah = 0;
      const request = ++quranReaderRequest;
      $$("#quranSurahTabs [data-quran-tab]").forEach(b => {
        const selected = Number(b.dataset.quranTab) === number;
        b.classList.toggle("sel", selected);
        b.setAttribute("aria-pressed", String(selected));
      });
      quranText.textContent = number ? "جارٍ فتح السورة…" : "مفيش سورة مطابقة للبحث.";
      $("#quranActions").classList.add("hidden");
      if(!Number.isInteger(number) || number < 1 || number > 114) return;
      try{
        const surahs = await loadQuran();
        if(request !== quranReaderRequest || !quranDialog.open || state !== quranReaderProfile) return;
        const fragment = document.createDocumentFragment();
        surahs[number - 1].forEach((text, index) => {
          const verse = document.createElement("div");
          verse.dataset.ayah = index + 1;
          verse.append(text + " ");
          const label = document.createElement("span");
          label.className = "hint";
          label.textContent = "﴿" + fmt(index + 1) + "﴾";
          verse.append(label);
          fragment.append(verse);
        });
        quranText.replaceChildren(fragment);
        openSurah = number;
        state.quran.lastSurah = number;
        const position = Number(state.quran.positions?.[number]) || 1;
        const verse = quranText.children[position - 1];
        const scrollToVerse = () => {
          if(!verse || openSurah !== number) return;
          quranText.scrollTop = Math.max(0, verse.getBoundingClientRect().top - quranText.getBoundingClientRect().top + quranText.scrollTop);
        };
        quranText.scrollTop = 0;
        if(verse){
          scrollToVerse();
          requestAnimationFrame(scrollToVerse);
        }
        saveDataSoon();
        const daily = quranReaderMode && wardEnabled("quran");
        const status = quranSurahResult(state.quran, number);
        $("#quranActions").classList.toggle("hidden", !daily);
        $("#quranPartial").classList.toggle("hidden", status === "done");
        $("#quranDone").classList.toggle("hidden", status === "done");
        $("#quranUndo").classList.toggle("hidden", !status);
        if(daily){
          const mode = quranReadingProgress(state.quran).mode;
          $("#quranDone").textContent = mode === "ayah" ? "سجّل آيات السورة كاملة" : "سجّل السورة كمكتملة";
          $("#quranReaderTitle").textContent = SURAH_NAMES[number - 1];
        }
      }catch(error){
        if(request === quranReaderRequest) quranText.textContent = "تعذّر فتح النص. اتصل بالإنترنت وأعد فتح السورة.";
      }
    }
    function renderQuranReaderSize(){
      const large = state.wardPrefs.readerSize === "large";
      quranText.classList.toggle("ward-large", large);
      const btn = $("#quranReaderSize");
      if(btn){
        btn.setAttribute("aria-pressed", String(large));
        btn.textContent = large ? "خط عادي" : "خط أكبر";
      }
    }
    $("#quranReaderSize").addEventListener("click", () => {
      rememberQuranPosition();
      state.wardPrefs.readerSize = state.wardPrefs.readerSize === "large" ? "normal" : "large";
      renderQuranReaderSize();
      saveDataSoon();
    });
    function openQuranReader(daily, shortcutSurah){
      if(!state.user || quranDialog.open) return;
      const list = dailySurahs();
      const restricted = daily && quranReadingProgress(state.quran).mode !== "ayah";
      if(restricted && !list.length){ openQuranWardSettings(); return; }
      quranReaderProfile = state;
      quranReaderMode = daily;
      quranShortcutSurah = daily && list.includes(shortcutSurah) ? shortcutSurah : null;
      const pending = daily && list.find(n => quranSurahResult(state.quran,n) !== "done");
      const savedLast = Number(state.quran.lastSurah);
      const validLast = Number.isInteger(savedLast) && savedLast >= 1 && savedLast <= 114 ? savedLast : 0;
      const first = quranShortcutSurah || (restricted ? (pending || list[0] || 1) : (validLast || pending || list[0] || 1));
      $("#surahSearch").value = "";
      $("#surahSelect").innerHTML = surahOptions();
      $("#surahSelect").value = first;
      $("#quranReaderTitle").textContent = quranReaderMode ? "ورد القرآن اليومي" : "قراءة القرآن";
      $("#surahSearch").closest(".field").hidden = restricted;
      $("#surahSelect").closest(".field").hidden = restricted;
      const tabs = $("#quranSurahTabs");
      if(tabs){
        tabs.classList.toggle("hidden", !quranReaderMode || list.length < 2);
        tabs.innerHTML = quranReaderMode && list.length > 1 ? list.map(n => {
          const status = quranSurahResult(state.quran, n);
          const label = status === "done" ? " · تمت ✓" : status === "partial" ? " · قراءة جزئية" : "";
          return `<button type="button" class="user-chip ${n === first ? "sel" : ""}" aria-pressed="${n === first}" data-quran-tab="${n}">${esc(SURAH_NAMES[n - 1] + label)}</button>`;
        }).join("") : "";
      }
      renderQuranReaderSize();
      quranDialog.showModal();
      void showSurah(first);
    }
    function recordSurah(status){
      if(!quranReaderMode || !openSurah || state !== quranReaderProfile || !quranDialog.open || !wardEnabled("quran")) return;
      const {mode} = quranReadingProgress(state.quran);
      if(mode !== "ayah" && !dailySurahs().includes(openSurah)) return;
      if(refreshProfilePeriods()) return;
      rememberQuranPosition();
      const verses = quranText.children.length;
      recordQuestProgress("q_read", () => setQuranSurahResult(state.quran, openSurah, status, verses));
      quranDialog.close();
      renderQuran();
      updateProgress();
      saveData();
      toast(status === "done" ? "اتسجّلت السورة: " + fmt(verses) + " آية" : status === "partial" ? "اتسجّلت قراءة جزئية للسورة" : "اتلغى تسجيل قراءة السورة");
    }
    $("#dailySurah").innerHTML = '<option value="0">اختار سورة</option>' + surahOptions();
    function saveQuranWardSettings(){ renderQuranWardSettings(); renderQuran(); updateProgress(); saveData(); }
    $$('input[name="quranReadMode"]').forEach(input => input.addEventListener("change", () => {
      state.quran.readMode = input.value;
      saveQuranWardSettings();
    }));
    $("#quranDailyTarget").addEventListener("change", event => {
      state.quran.readTarget = quranWholeNumber(event.target.value, 1);
      saveQuranWardSettings();
    });
    $("#addDailySurahBtn")?.addEventListener("click", () => {
      const selected = Number($("#dailySurah").value);
      if(!selected){ $("#dailySurah").focus(); return; }
      const cur = dailySurahs();
      if(!cur.includes(selected)) cur.push(selected);
      state.quran.dailySurahs = cur;
      state.quran.dailySurah = cur[0] || 0;
      $("#dailySurah").value = "0";
      saveQuranWardSettings();
    });
    document.addEventListener("click", e => {
      const del = e.target.closest("[data-del-daily-surah]");
      if(del){
        const id = Number(del.dataset.delDailySurah);
        const next = dailySurahs().filter(x => x !== id);
        state.quran.dailySurahs = next;
        state.quran.dailySurah = next[0] || 0;
        saveQuranWardSettings();
      }
      const shortcut = e.target.closest("[data-open-daily-surah]");
      if(shortcut) openQuranReader(true, Number(shortcut.dataset.openDailySurah));
      const qt = e.target.closest("[data-quran-tab]");
      if(qt){
        const n = Number(qt.dataset.quranTab);
        $("#surahSelect").value = n;
        void showSurah(n);
      }
    });
    $("#quranDailyOpen").addEventListener("click", () => openQuranReader(true));
    $("#quranOpenSettings").addEventListener("click", openQuranWardSettings);
    $("#quranBrowse").addEventListener("click", () => openQuranReader(false));
    $("#surahSearch").addEventListener("input", event => {
      $("#surahSelect").innerHTML = surahOptions(event.target.value);
      void showSurah(Number($("#surahSelect").value));
    });
    $("#surahSelect").addEventListener("change", event => void showSurah(Number(event.target.value)));
    $("#quranClose").addEventListener("click", () => { rememberQuranPosition(); quranDialog.close(); });
    quranDialog.addEventListener("cancel", rememberQuranPosition);
    quranText.addEventListener("scroll", () => { if(quranDialog.open) rememberQuranPosition(); }, {passive:true});
    $("#quranPartial").addEventListener("click", () => recordSurah("partial"));
    $("#quranDone").addEventListener("click", () => recordSurah("done"));
    $("#quranUndo").addEventListener("click", () => recordSurah(""));
    quranDialog.addEventListener("close", () => {
      openSurah = 0;
      quranReaderRequest++;
      if(quranShortcutSurah && state === quranReaderProfile){
        $(`#quranDailySurahs [data-open-daily-surah="${quranShortcutSurah}"]`)?.focus({preventScroll:true});
      }
      quranShortcutSurah = null;
    });
    function renderQuran(){
      const ozr = typeof isOzrActive === "function" && isOzrActive();
      const ozrNote = $("#quranOzrNote"), wrap = $("#quranBodyWrap");
      const readingOn = actOn("q_read");
      $("#quranOpenSettings").classList.toggle("hidden", ozr || !readingOn);
      $("#quranBrowse").classList.toggle("hidden", ozr);
      if(ozrNote) ozrNote.classList.toggle("hidden", !ozr);
      if(wrap) wrap.classList.toggle("hidden", ozr);
      if(ozr) return;
      const q = state.quran;
      const goal = quranReadingProgress(q);
      const selected = dailySurahs();
      const next = selected.find(number => quranSurahResult(q, number) !== "done");
      const previous = q.previousPages;
      $("#quranPreviousPages").hidden = !previous;
      $("#quranPreviousPages").textContent = previous
        ? "قبل التحويل (" + previous.day + "): القراءة " + fmt(previous.read) + "/" + fmt(previous.readTarget) +
          " صفحة، المراجعة " + fmt(previous.rev) + "/" + fmt(previous.revTarget) + " صفحة" +
          (previous.surahStatus === "done" ? " · السورة كانت مكتملة" : previous.surahStatus === "partial" ? " · قراءة جزئية من السورة" : "") +
          ". التسجيل ده محفوظ، ومش بيتحسب كآيات."
        : "";
      $("#quranReadingRow").classList.toggle("hidden", !readingOn);
      $("#quranDailyOpen").textContent = goal.mode === "ayah" ? "اقرأ ورد القرآن" : next ?
        (quranSurahResult(q,next) === "partial" ? "كمّل سورة " : "اقرأ سورة ") + SURAH_NAMES[next - 1] :
        selected.length ? "راجع السور المختارة" : "اختار سور ورد القرآن";
      $("#quranDailyStatus").textContent = quranGoalText(goal) + (goal.status === "done" ? " · مكتمل ✓" : "");
      const shortcuts = $("#quranDailySurahs");
      shortcuts.hidden = !readingOn || goal.mode === "ayah" || !selected.length;
      shortcuts.innerHTML = shortcuts.hidden ? "" : selected.map(n => {
        const name = SURAH_NAMES[n - 1];
        const status = quranSurahResult(q, n);
        const detail = status === "done" ? " · تمت" : status === "partial" ? " · قراءة جزئية" : "";
        const indicator = status === "done" ? " ✓" : status === "partial" ? " · جزئي" : "";
        return `<button type="button" class="user-chip" data-open-daily-surah="${n}" data-status="${status}" aria-label="${esc("افتح سورة " + name + detail)}">${esc(name + indicator)}</button>`;
      }).join("");
      const row = (key, label, unit, val, target) => `
        <div class="deed">
          <div class="deed-main">
            <div class="who"><span class="dname">${label}</span><span class="dmeta">الهدف بـ${unit}</span></div>
            <span class="countnum">${fmt(val)}/${fmt(target)}</span>
          </div>
          <div class="deed-ctrls">
            <span class="ctrllab">الهدف:</span>
            <input type="number" class="mini-input" min="1" step="1" value="${target}" data-qtarget="${key}" aria-label="هدف ${label} بـ${unit}" title="الهدف بـ${unit}" />
            <button class="btn ghost small" data-qadd="${key}:1">+١</button>
            <button class="btn ghost small" data-qadd="${key}:5">+٥</button>
            <button class="btn ghost small" data-qreset="${key}" title="${key === "read" ? "تصفير الآيات اليدوية" : "تصفير"}" aria-label="${key === "read" ? "تصفير الآيات اليدوية" : "تصفير " + label}">↺</button>
          </div>
          <div class="progress"><i style="width:${Math.min(100, val / target * 100)}%"></i></div>
        </div>`;
      $("#quranBox").innerHTML =
        (readingOn && goal.mode !== "surah" ? row("read", "📖 آيات ورد القراءة", "آية", goal.ayahDone, goal.ayahTarget) : "") +
        (actOn("q_mem") ? row("mem", "🧠 الحفظ الجديد", "آية", q.mem, q.memTarget) : "") +
        (actOn("q_rev") ? row("rev", "🔁 المراجعة", "آية", q.rev, q.revTarget) : "");
    }
    document.addEventListener("click", e => {
      const a = e.target.closest("[data-qadd]");
      if(a){
        const [k, v] = a.dataset.qadd.split(":");
        recordQuestProgress("q_" + k, () => { state.quran[k] += Number(v); });
        renderQuran(); updateProgress();
      }
      const r = e.target.closest("[data-qreset]");
      if(r){
        const key = r.dataset.qreset;
        state.quran[key] = 0;
        renderQuran(); updateProgress();
      }
    });
    document.addEventListener("change", e => {
      const t = e.target.closest("[data-qtarget]");
      if(t){ state.quran[t.dataset.qtarget + "Target"] = quranWholeNumber(t.value, 1); renderQuran(); updateProgress(); }
    });

    /* ---------- custom deeds ---------- */
    function renderPersonalFormulaRows(place){
      return state.personalFormulas.filter(f => f.place === place).map(f => `
        <div class="deed"><div class="deed-line personal-formula-row">
          <span class="dname">${esc(f.name)}</span>
          <button type="button" class="btn ghost small" data-personal-formula-read="${esc(f.id)}" aria-label="قراءة ${esc(f.name)}">اقرأ</button>
        </div></div>`).join("");
    }
    function deedCard(d){
      const body = d.type === "check"
        ? `<button class="donebtn ${d.done ? "done" : ""}" data-custom-done="${d.id}">${d.done ? "تم ✓" : "تم"}</button>`
        : `<span class="countnum">${fmt(d.count)}/${fmt(d.target)}</span>
           <button class="btn ghost small" data-custom-add="${d.id}:-1" aria-label="تراجع بمقدار واحد">−١</button>
           <button class="btn ghost small" data-custom-add="${d.id}:1">+١</button>
           <button class="btn ghost small" data-custom-add="${d.id}:10">+١٠</button>
           <button class="tasbih-btn" data-tasbih-custom="${d.id}" title="فتح المسبحة" aria-label="مسبحة ${esc(d.name)}">📿</button>`;
      return `<div class="deed"><div class="deed-line">
        <div style="flex:1 1 auto;min-width:0"><span class="dname">${esc(d.name)}</span><span class="dmeta">${d.kind === "habit" ? "عادة" : d.kind === "task" ? "مهمة" : "عمل"}${d.time ? " · ⏰ " + esc(d.time) : ""}</span></div>
        ${body}
        <button class="iconbtn" data-custom-del="${d.id}" aria-label="حذف العمل">🗑</button>
      </div><div class="progress"><i style="width:${d.type === "check" ? (d.done ? 100 : 0) : Math.min(100, d.count / d.target * 100)}%"></i></div></div>`;
    }
    function renderCustom(){
      const daily = state.custom.filter(d => d.period === "daily");
      $("#dailyCustom").innerHTML = daily.map(deedCard).join("");
      const formulas = renderPersonalFormulaRows("custom");
      $("#personalFormulasCustom").innerHTML = formulas;
      const hasContent = daily.length > 0 || !!formulas;
      $("#dailyCustomBody").style.display = hasContent ? "" : "none";
      $("#dailyCustomCard").classList.toggle("slim", !hasContent);
      renderWeekly(); renderMonthly();
    }
    document.addEventListener("click", e => {
      const dn = e.target.closest("[data-custom-done]");
      if(dn){ const d = state.custom.find(x => x.id === dn.dataset.customDone); d.done = !d.done; syncCompletionReward(d.done, "d:" + d.id, rewardPeriodForDeed(d), 2, d.name, true); renderCustom(); updateProgress(); }
      const ad = e.target.closest("[data-custom-add]");
      if(ad){ const [id, v] = ad.dataset.customAdd.split(":"); const d = state.custom.find(x => x.id === id); if(d){ d.count = Math.max(0, (Number(d.count) || 0) + Number(v)); syncCompletionReward(d.count >= d.target, "d:" + d.id, rewardPeriodForDeed(d), 2, d.name, true); } renderCustom(); updateProgress(); }
      const del = e.target.closest("[data-custom-del]");
      if(del){ state.custom = state.custom.filter(x => x.id !== del.dataset.customDel); renderCustom(); updateProgress(); }
      const tc = e.target.closest("[data-tasbih-custom]");
      if(tc){ openTasbih({kind:"custom", id:tc.dataset.tasbihCustom}); }
    });
    $("#addDeedForm").addEventListener("submit", e => {
      e.preventDefault();
      const d = {id:"c" + Date.now(), name:$("#ndName").value.trim(), time:$("#ndTime").value,
        period:$("#ndPeriod").value, type:$("#ndType").value, target:Math.max(1, Number($("#ndTarget").value) || 1),
        kind:$("#ndKind").value, count:0, done:false};
      if(!d.name) return;
      state.custom.push(d); e.target.reset(); $("#ndTarget").value = 100;
      renderCustom(); updateProgress(); toast("تمت إضافة العمل «" + d.name + "»");
      if(d.period !== "daily") gotoTab(d.period);
    });

    /* ---------- weekly / monthly ---------- */
    function renderWeekly(){
      const items = WEEKLY_DEFAULTS.filter(d => actOn(d.id)).map(d => ({...d, type:"check", done:state.weeklyDone[d.id]}))
        .concat(state.custom.filter(d => d.period === "weekly"));
      $("#weeklyList").innerHTML = items.map(d => WEEKLY_DEFAULTS.some(x => x.id === d.id)
        ? `<div class="deed"><div class="deed-line"><div style="flex:1 1 auto;min-width:0"><span class="dname">${esc(d.name)}</span><span class="dmeta">${d.note || ""}</span></div>
           <button class="donebtn ${state.weeklyDone[d.id] ? "done" : ""}" data-week-done="${d.id}">${state.weeklyDone[d.id] ? "تم ✓" : "تم"}</button></div></div>`
        : deedCard(d)).join("");
      const doneCount = items.filter(d => d.type === "check" ? (d.done || state.weeklyDone[d.id]) : d.count >= d.target).length;
      const pct = items.length ? Math.round(doneCount / items.length * 100) : 0;
      const start = weekKey();
      $("#weekWorkDates").textContent = "الاثنين إلى الأحد · " + reportRangeLabel({start,end:dkAddDays(start,6)});
      $("#weekWorkCount").textContent = "الأعمال المكتملة · " + fmt(doneCount) + " من " + fmt(items.length);
      $("#weekPct").textContent = pct + "%"; $("#weekBar").style.width = pct + "%";
    }
    function renderMonthly(){
      const m = state.monthlyDone;
      let html = MONTHLY_DEFAULTS.filter(d => actOn(d.id)).map(d => {
        if(d.type === "count") return `<div class="deed"><div class="deed-main"><div class="who"><span class="dname">${esc(d.name)}</span><span class="dmeta">${d.note}${d.id === "khatma" ? " · إجمالي الختمات: " + fmt(Number(state.quran?.totalKhatmas) || 0) : ""}</span></div>
          <span class="countnum">${fmt(m[d.id])}/${fmt(d.target)} ${d.unit}</span></div>
          <div class="deed-ctrls"><button class="btn ghost small" data-month-add="${d.id}:-1" aria-label="تراجع جزء">−١</button><button class="btn ghost small" data-month-add="${d.id}:1">+١</button><button class="btn ghost small" data-month-add="${d.id}:5">+٥</button>${d.id === "khatma" ? '<button class="btn gold small" data-khatma-add="1" title="إضافة ختمة مكتملة يدوياً">+١ ختمة</button>' : ""}</div>
          <div class="progress"><i style="width:${Math.min(100, m[d.id] / d.target * 100)}%"></i></div></div>`;
        return `<div class="deed"><div class="deed-line"><div style="flex:1 1 auto;min-width:0"><span class="dname">${esc(d.name)}</span><span class="dmeta">${d.note}</span></div>
          <button class="donebtn ${m[d.id] ? "done" : ""}" data-month-done="${d.id}">${m[d.id] ? "تم ✓" : "تم"}</button></div></div>`;
      }).join("");
      html += state.custom.filter(d => d.period === "monthly").map(deedCard).join("");
      $("#monthlyList").innerHTML = html;
      const visMonthly = MONTHLY_DEFAULTS.filter(d => actOn(d.id));
      const checks = visMonthly.map(d => d.type === "count" ? (Number(m[d.id]) || 0) >= d.target : !!m[d.id]).filter(Boolean).length;
      const customs = state.custom.filter(d => d.period === "monthly");
      const cDone = customs.filter(d => d.type === "check" ? d.done : d.count >= d.target).length;
      const total = visMonthly.length + customs.length, done = checks + cDone;
      const pct = total ? Math.round(done / total * 100) : 0;
      $("#monthWorkCount").textContent = "الأعمال المكتملة · " + fmt(done) + " من " + fmt(total);
      $("#monthPct").textContent = pct + "%"; $("#monthBar").style.width = pct + "%";
    }
    document.addEventListener("click", e => {
      const w = e.target.closest("[data-week-done]");
      if(w){
        const wid = w.dataset.weekDone;
        recordQuestProgress(wid, () => {
          state.weeklyDone[wid] = !state.weeklyDone[wid];
          if(state.weeklyDone[wid] && !hasReward("wk:" + wid, "week")){
            const g = state.gam;
            (g.weeklyAt ||= {})[wid] = todayKey();
          }
        });
        {
          const wd = WEEKLY_DEFAULTS.find(x => x.id === wid);
          syncCompletionReward(state.weeklyDone[wid], "wk:" + wid, "week", 5, "عمل أسبوعي: " + (wd ? wd.name : wid));
        }
        renderWeekly(); renderGamification(); saveData();
      }
      const md = e.target.closest("[data-month-done]");
      if(md){ const mid = md.dataset.monthDone; state.monthlyDone[mid] = !state.monthlyDone[mid]; { const mdd = MONTHLY_DEFAULTS.find(x => x.id === mid); syncCompletionReward(state.monthlyDone[mid], "mo:" + mid, "month", 5, "عمل شهري: " + (mdd ? mdd.name : mid)); } renderMonthly(); saveData(); }
      const ma = e.target.closest("[data-month-add]");
      if(ma){
        const [id, v] = ma.dataset.monthAdd.split(":");
        const mdd = MONTHLY_DEFAULTS.find(x => x.id === id);
        const cap = mdd?.target || 30;
        state.monthlyDone[id] = Math.max(0, Math.min(cap, (Number(state.monthlyDone[id]) || 0) + Number(v)));
        if(id === "khatma" && state.monthlyDone[id] >= cap && state.gam?.khatmaMonthCounted !== monthKey()){
          state.gam.khatmaMonthCounted = monthKey();
          recordKhatma();
        }
        syncCompletionReward(state.monthlyDone[id] >= cap, "mo:" + id, "month", 5, "عمل شهري: " + (mdd ? mdd.name : id));
        renderMonthly(); renderGamification(); saveData();
      }
      const ka = e.target.closest("[data-khatma-add]");
      if(ka){
        recordKhatma();
        renderMonthly(); renderGamification(); saveData();
        toast("تقبّل الله! إجمالي الختمات: " + fmt(state.quran.totalKhatmas));
      }
    });
    function recordKhatma(){
      const year = todayKey().slice(0,4);
      state.quran.totalKhatmas = (Number(state.quran.totalKhatmas) || 0) + 1;
      if(!dataRecord(state.quran.khatmasByYear)) state.quran.khatmasByYear = {};
      const archive = state.quran.khatmasByYear;
      archive[year] = (Number(archive[year]) || 0) + 1;
    }


    /* Local guidance only: no rewards, network calls or inferred prayer times. */
    function motivationModel(now = new Date()){
      const day = todayKey(now), hour = now.getHours();
      const ozr = !!(state.gam && state.gam.ozr && state.gam.ozr.active);
      const stats = progressParts();
      const candidates = [];
      const evening = hour >= 16 || hour < 4;
      const add = (id, label, action, partial = false) => candidates.push({id,label,action,partial});
      for(const key of ["morning","evening"]){
        if(!wardEnabled(key) || state.wird[key]) continue;
        if((key === "evening") !== evening) continue;
        add(key, WARD_TITLES[key], "ward", wardDayStatus(day,key) === "partial");
      }
      if(!ozr && wardEnabled("quran") && quranDailyStatus() !== "done"){
        add("quran","ورد القرآن","quran",quranDailyStatus() === "partial");
      }
      state.counters.forEach(c => {
        if(actOn("c_"+c.id) && Number(c.count) < Math.max(1,Number(c.target)||1)){
          add("counter:"+c.id,c.name,"counter",Number(c.count)>0);
        }
      });
      if(actOn("night") && (hour >= 20 || hour < 4) &&
          Number(state.night.today) < Math.max(1,Number(state.night.target)||1)){
        add("night","الذكر الليلي","night",Number(state.night.today)>0);
      }
      state.custom.filter(d => d.period === "daily").forEach(d => {
        const complete = d.type === "check" ? d.done : Number(d.count) >= Math.max(1,Number(d.target)||1);
        if(!complete) add("custom:"+d.id,d.name,"custom",d.type !== "check" && Number(d.count)>0);
      });
      const focus = state.wardPrefs?.focus;
      candidates.sort((a,b) => Number(b.partial)-Number(a.partial) ||
        Number(b.id === focus)-Number(a.id === focus));
      const yesterday = dkAddDays(day,-1);
      const history = (state.finishedDays || []).filter(d => d.key < day && Number(d.pct)>0).map(d=>d.key);
      Object.keys(state.wardHistory || {}).forEach(key => {
        if(key < day && Object.values(state.wardHistory[key] || {}).some(v => v === "done" || v === "partial")) history.push(key);
      });
      const last = history.sort().at(-1);
      const returning = last && last < yesterday;
      const complete = stats.total > 0 && stats.done >= stats.total;
      let message = complete ? "أتممت أعمالك المفعّلة والمسجّلة اليوم، تقبّل الله منك." :
        state.gam?.paused ? "خد وقتك، واختار خطوة تناسب طاقتك لو حابب." :
        stats.done === 0 ? (returning ? "أهلًا برجوعك، ابدأ النهارده باللي تقدر عليه." : "ابدأ بخطوة بسيطة، على قد وقتك.") :
        "بدأت بالفعل، كمّل بخطوة على قد وقتك.";
      if(!stats.total) message = "اختار الأعمال اللي تناسب يومك، وابدأ بخطوة بسيطة.";
      return {day, candidates:complete ? [] : candidates, message, complete, empty:!stats.total};
    }

    let motivationContext = "", motivationChoice = "";
    function renderMotivationCard(next = false){
      if(!state.user) return;
      const model = motivationModel();
      const context = state.userId + "/" + model.day;
      if(context !== motivationContext){ motivationContext = context; motivationChoice = ""; }
      const options = model.candidates;
      let index = options.findIndex(item => item.id === motivationChoice);
      if(index < 0) index = 0;
      else if(next) index = (index + 1) % options.length;
      const item = options[index];
      motivationChoice = item?.id || "";
      const text = item?.partial ? "تقدر تكمّل من آخر تسجيل ليك، خطوة خطوة." : model.message;
      $("#motivationMessage").textContent = text;
      $("#motivationStep").textContent = item ? (item.partial ? "استكمل: " : "خطوة مقترحة: ") + item.label :
        model.empty ? "فعّل أعمالك من الإعدادات." :
        model.complete ? "خد لحظة تراجع يومك بهدوء." : "راجع تسجيلاتك، واختار العمل المناسب لوقتك.";
      $("#motivationAction").textContent = item ? (item.partial ? "أكمل" : "ابدأ") + " · " + item.label :
        model.empty ? "اختيار أعمالي" : "مراجعة اليوم";
      $("#motivationNext").hidden = options.length < 2;
    }
    $("#motivationNext").addEventListener("click", () => renderMotivationCard(true));
    $("#motivationAction").addEventListener("click", () => {
      const model = motivationModel();
      const item = model.candidates.find(candidate => candidate.id === motivationChoice);
      gamiCloseSheet();
      if(!item){
        renderMotivationCard();
        if(model.empty) openSettingsSection("settingsTabTracking");
        else showDayReview(model.day);
        return;
      }
      if(item.action === "ward"){ openWardReader(item.id,$("#btnMsg")); return; }
      if(item.action === "quran"){ openQuranReader(true); return; }
      gotoTab("daily");
      let target;
      if(item.action === "counter"){
        target = Array.from(document.querySelectorAll("[data-tasbih-counter]"))
          .find(el => el.dataset.tasbihCounter === item.id.slice(8));
      }else if(item.action === "night"){
        target = $("[data-tasbih-night]");
      }else if(item.action === "custom"){
        target = Array.from(document.querySelectorAll("[data-custom-done], [data-custom-add]"))
          .find(el => el.dataset.customDone === item.id.slice(7) ||
            el.dataset.customAdd === item.id.slice(7)+":1");
      }
      if(target){
        target.scrollIntoView({block:"center",behavior:"instant"});
        target.focus({preventScroll:true});
      }else showDayReview(model.day);
    });

    function nowStepModel(now = new Date()){
      const wall = typeof cityWallParts === "function" ? cityWallParts(now, state.prayerPrefs) : {hour:now.getHours(), minute:now.getMinutes()};
      const curMin = wall.hour * 60 + wall.minute;
      const times = typeof getTodayPrayerTimes === "function" ? getTodayPrayerTimes(now) : {};
      const fajr = Number.isFinite(times.fajr) ? times.fajr : 240;
      const dhuhr = Number.isFinite(times.dhuhr) ? times.dhuhr : 720;
      const asr = Number.isFinite(times.asr) ? times.asr : 930;
      const maghrib = Number.isFinite(times.maghrib) ? times.maghrib : 1080;
      const ozr = typeof isOzrActive === "function" && isOzrActive();
      const stats = progressParts();
      const leftTxt = mins => {
        const m = Math.max(0, Math.round(mins));
        const h = Math.floor(m / 60), r = m % 60;
        return (h ? fmt(h) + " س " : "") + fmt(r) + " د";
      };
      const pctToSave = Math.max(0, 50 - stats.pct);
      const streakLine = stats.total === 0 ? "فعّل أعمالك من الإعدادات." :
        stats.pct >= 100 ? "أتممت يومك (١٠٠٪) — تقبّل الله منك." :
        stats.pct >= 50 ? "سلسلتك محفوظة اليوم (" + fmt(stats.pct) + "٪) — أكمل لـ ١٠٠٪." :
        "بقي " + fmt(pctToSave) + "٪ للوصول لـ ٥٠٪ وحفظ سلسلتك اليوم.";
      const actions = [];
      let windowLabel = "", headline = "", sub = streakLine;
      const inNight = curMin >= maghrib || curMin < fajr;
      const inAfternoon = !inNight && curMin >= asr;
      if(inNight){
        windowLabel = "المغرب ← الفجر";
        const n = state.night || {nameIdx:0, nameCounts:{}, today:0, target:2000};
        const curName = NIGHT_NAMES[n.nameIdx] || NIGHT_NAMES[0];
        const nc = Number((n.nameCounts || {})[curName]) || 0;
        const stage = nc >= 100000 ? "رجل كامل" : nc >= 50000 ? "نصف رجل" : nc >= 25000 ? "ربع رجل" : "في الطريق إلى ربع رجل";
        const untilFajr = curMin >= maghrib ? (1440 - curMin) + fajr : fajr - curMin;
        if(actOn("w_evening") && !state.wird.evening){
          headline = "الورد المسائي والذكر الليلي";
          actions.push({label:"اقرأ الورد المسائي", kind:"ward", id:"evening"});
        } else if(actOn("night")){
          headline = "الذكر الليلي · اسم «" + curName + "»";
        } else {
          headline = "أذكار الليل والختام";
        }
        if(actOn("night")){
          sub = "الاسم الحالي: «" + curName + "» (" + stage + ") · الليلة " + fmt(n.today) + " من " + fmt(n.target) + " · بقي " + leftTxt(untilFajr) + " على الفجر.";
          actions.push({label:"افتح مسبحة الليل", kind:"night"});
        } else {
          sub = streakLine + " · بقي " + leftTxt(untilFajr) + " على الفجر.";
        }
      } else if(inAfternoon){
        windowLabel = "العصر ← المغرب";
        const untilMaghrib = maghrib - curMin;
        const needMorning = actOn("w_morning") && !state.wird.morning;
        const needQuran = !ozr && secOn("quran") && actOn("q_read") && quranDailyStatus() !== "done";
        const pendingCounter = state.counters.find(c => actOn("c_" + c.id) && Number(c.count) < Number(c.target));
        if(needMorning){
          headline = "ورد الصباح ما زال متاحًا قبل الغروب";
          actions.push({label:"اقرأ الورد الصباحي", kind:"ward", id:"morning"});
        } else if(needQuran){
          headline = "ورد القرآن قبل المغرب";
          actions.push({label:"افتح ورد القرآن", kind:"quran"});
        } else if(pendingCounter){
          headline = "استكمل " + pendingCounter.name + " قبل الغروب";
          actions.push({label:"افتح مسبحة " + pendingCounter.name, kind:"counter", id:pendingCounter.id});
        } else {
          headline = stats.pct >= 100 ? "أتممت ورد النهار بحمد الله" : "المتبقي من ورد النهار";
        }
        sub = "بقي " + leftTxt(untilMaghrib) + " على المغرب — " + streakLine;
      } else {
        windowLabel = curMin < dhuhr ? "الفجر ← الظهر" : "الظهر ← العصر";
        const untilDhuhr = curMin < dhuhr ? dhuhr - curMin : 0;
        const untilMaghrib = maghrib - curMin;
        const fajrDone = !!(state.prayers?.fajr?.done);
        if(!ozr && actOn("p_fajr") && !fajrDone && curMin < dhuhr){
          headline = "ابدأ بصلاة الفجر والورد الصباحي";
          actions.push({label:"سجّل صلاة الفجر", kind:"prayer", id:"fajr"});
        } else if(actOn("w_morning") && !state.wird.morning){
          headline = "ورد الصباح متاح الآن";
        } else if(!ozr && secOn("quran") && actOn("q_read") && quranDailyStatus() !== "done"){
          headline = "ورد القرآن اليومي";
          actions.push({label:"اقرأ ورد القرآن", kind:"quran"});
        } else {
          headline = stats.pct >= 50 ? "بداية طيبة — واصل يومك" : "ابدأ خطوتك لحفظ السلسلة";
        }
        if(actOn("w_morning") && !state.wird.morning) actions.push({label:"اقرأ الورد الصباحي", kind:"ward", id:"morning"});
        const timeHint = untilDhuhr > 0 ? "بقي " + leftTxt(untilDhuhr) + " على الظهر" : "بقي " + leftTxt(untilMaghrib) + " على المغرب";
        sub = timeHint + (actOn("w_morning") && !state.wird.morning ? " — ورد الصباح متاح" : "") + " · " + streakLine;
      }
      if(!actions.length && stats.pct < 100){
        const pendingCounter = state.counters.find(c => actOn("c_" + c.id) && Number(c.count) < Number(c.target));
        if(pendingCounter) actions.push({label:"مسبحة " + pendingCounter.name, kind:"counter", id:pendingCounter.id});
      }
      return {period:inNight ? "night" : inAfternoon ? "afternoon" : "morning", windowLabel, headline, sub, actions:actions.slice(0, 2)};
    }
    let nowStepContext = "";
    function setNowStepExpanded(expanded){
      $("#nowStepDetails").hidden = !expanded;
      $("#nowStepToggle").setAttribute("aria-expanded", String(expanded));
    }
    function renderNowStepAction(button, action){
      button.hidden = !action;
      if(!action) return;
      button.textContent = action.label;
      button.dataset.nowKind = action.kind;
      button.dataset.nowId = action.id || "";
    }
    function renderNowStepCard(now = new Date()){
      const card = $("#nowStepCard");
      if(!card || !state.user) return;
      const day = todayKey(now);
      const context = state.userId + "/" + day;
      if(nowStepContext !== context){
        nowStepContext = context;
        setNowStepExpanded(false);
      }
      const unread = state.gam?.msgSeen !== day;
      $("#todayMessageIntro").hidden = !unread;
      $("#nowStepPanel").hidden = unread;
      if(unread){
        renderDailyQuote(progressParts().pct, $("#todayMessageQuote"), $("#todayMessageSource"), null, day);
        return;
      }
      const m = nowStepModel(now);
      $("#nowStepWindow").textContent = m.windowLabel;
      $("#nowStepHeadline").textContent = m.headline;
      $("#nowStepSub").textContent = m.sub;
      renderNowStepAction($("#nowStepPrimary"), m.actions[0]);
      renderNowStepAction($("#nowStepSecondary"), m.actions[1]);
    }
    function markTodayMessageRead(){
      if(!state.user || !state.gam) return;
      const day = todayKey();
      if(state.gam.msgSeen !== day){
        state.gam.msgSeen = day;
        saveData();
      }
      renderNowStepCard();
    }
    $("#todayMessageContinue").addEventListener("click", () => {
      markTodayMessageRead();
      gamiUpdateBar();
      $("#nowStepToggle").focus({preventScroll:true});
    });
    function maybeOpenDailyWelcomeModal(){
      const modal = $("#dailyWelcomeModal");
      if(!modal || modal.open || !state.user || !state.gam) return;
      if($("dialog[open]")) return;
      const day = todayKey();
      if(state.gam.msgSeen === day) return;
      renderDailyQuote(progressParts().pct, $("#welcomeQuoteText"), $("#welcomeQuoteSrc"), null, day);
      try{ modal.showModal(); }catch(e){}
    }
    function closeDailyWelcomeModal(openReports = false){
      const modal = $("#dailyWelcomeModal");
      markTodayMessageRead();
      gamiUpdateBar();
      if(modal && modal.open) modal.close();
      if(openReports) gotoTab("reports", "reportTabHistory");
    }
    $("#welcomeStartBtn")?.addEventListener("click", () => closeDailyWelcomeModal(false));
    $("#dailyWelcomeClose")?.addEventListener("click", () => closeDailyWelcomeModal(false));
    $("#welcomeOpenReportsBtn")?.addEventListener("click", () => closeDailyWelcomeModal(true));
    $("#dailyWelcomeModal")?.addEventListener("cancel", () => {
      markTodayMessageRead();
      gamiUpdateBar();
    });
    $("#nowStepToggle").addEventListener("click", () => setNowStepExpanded($("#nowStepDetails").hidden));
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-now-kind]");
      if(!b) return;
      const kind = b.dataset.nowKind, id = b.dataset.nowId;
      if(kind === "ward"){ openWardReader(id, b); return; }
      if(kind === "quran"){
        openQuranReader(true);
        return;
      }
      if(kind === "night"){ openTasbih({kind:"night"}); return; }
      if(kind === "counter"){ openTasbih({kind:"counter", id}); return; }
      if(kind === "prayer"){
        const btn = document.querySelector('[data-pdone="' + id + '"]');
        if(btn){ btn.scrollIntoView({block:"center", behavior:"instant"}); btn.focus({preventScroll:true}); }
      }
    });



    /* ---------- progress & personal reports ---------- */
    function resultPercent(done,total){
      return !total ? 0 : done >= total ? 100 : Math.min(99,Math.round(done/total*100));
    }
    function workValueFraction(value,target){
      return target === undefined ? Number(!!value) : Math.min(1,Math.max(0,Number(value)||0)/Math.max(1,Number(target)||1));
    }
    function progressPercent(done,total,fardDone,fardTotal,otherDone,otherTotal,weightMode){
      return weightMode === "fard50" && fardTotal > 0 && otherTotal > 0
        ? resultPercent(0.5 * (fardDone / fardTotal) + 0.5 * (otherDone / otherTotal), 1)
        : resultPercent(done, total);
    }
    function archivedEntryPercent(entries,weightMode){
      let done = 0, fardTotal = 0, fardDone = 0, otherTotal = 0, otherDone = 0;
      for(const entry of entries){
        const fraction = workValueFraction(entry.value,entry.target);
        done += fraction;
        if(/^p_(fajr|dhuhr|asr|maghrib|isha)_fard$/.test(entry.key)){ fardTotal++; fardDone += fraction; }
        else { otherTotal++; otherDone += fraction; }
      }
      return progressPercent(done,entries.length,fardDone,fardTotal,otherDone,otherTotal,weightMode);
    }
    function progressParts(items, entries){
      let total = 0, done = 0, fardTotal = 0, fardDone = 0, otherTotal = 0, otherDone = 0;
      const ozrActive = !!(state.gam && state.gam.ozr && state.gam.ozr.active);
      function add(label, value, target, key, isFard, unit, metadata){
        const fraction = workValueFraction(value,target);
        if(entries) entries.push({label,value:Number(value)||0,target:Number(target)||1,counted:target !== undefined,key:key || "",...(unit ? {unit} : {}),...(metadata || {})});
        total++;
        done += fraction;
        if(isFard){ fardTotal++; fardDone += fraction; }
        else { otherTotal++; otherDone += fraction; }
        if(items && fraction) items.push(label + (metadata?.quranGoals ? " · " + quranGoalText(metadata.quranGoals) :
          target === undefined ? "" : " · " + fmt(value) + " من " + fmt(target) + (unit ? " " + (unit === "ayah" ? "آية" : "صفحة") : "")));
      }
      if(!ozrActive){
        PRAYERS.forEach(p => {
          if(actOff("p_" + p.id)) return;
          const st = state.prayers[p.id];
          add("فرض " + p.name,st.done,undefined,"p_" + p.id + "_fard",true,undefined,
            {mode:st.modeSet === true ? st.mode : null, modeExplicit:st.modeSet === true});
          p.sunnah.forEach(([label],i) => add("سنة " + p.name + " " + label,st.sunnahDone[i],undefined,"p_" + p.id + "_sunnah_" + i));
          add("ختام " + p.name,st.khatam,undefined,"p_" + p.id + "_khatam");
        });
        NAWAFIL.forEach(([id,name]) => { if(actOn("n_"+id)) add(name,state.nawafil[id],undefined,"n_"+id); });
      }
      ["morning","evening"].forEach(key => { if(actOn("w_"+key)) add(WARD_TITLES[key],state.wird[key],undefined,"w_"+key); });
      if(state.adhkar){
        if(actOn("a_morning")) add("أذكار الصباح", state.adhkar.morning, undefined, "a_morning");
        if(actOn("a_evening")) add("أذكار المساء", state.adhkar.evening, undefined, "a_evening");
      }
      state.counters.forEach(c => { if(actOn("c_"+c.id)) add(c.name,c.count,c.target,"c_"+c.id); });
      if(actOn("night")) add("الذكر الليلي",state.night.today,state.night.target,"night");
      if(!ozrActive && secOn("quran")){
        const q = state.quran;
        if(actOn("q_read")){
          const goal = quranReadingProgress(q);
          if(goal.mode === "ayah" || q.unit === "page") add("قراءة القرآن",goal.ayahDone,q.readTarget,"q_read",false,q.unit === "ayah" ? "ayah" : "page");
          else add("قراءة القرآن",goal.fraction,1,"q_read",false,undefined,{quranGoals:goal});
        }
        for(const [key,label] of [["mem","الحفظ"],["rev","المراجعة"]]){
          if(actOn("q_"+key)) add(label,q[key],q[key+"Target"],"q_"+key,false,key === "mem" || q.unit === "ayah" ? "ayah" : "page");
        }
      }
      state.custom.filter(d => d.period === "daily").forEach(d => {
        if(d.type === "check") add(d.name,d.done,undefined,"custom_"+d.id);
        else add(d.name,d.count,d.target,"custom_"+d.id);
      });
      const pct = progressPercent(done,total,fardDone,fardTotal,otherDone,otherTotal,state.gam?.weightMode);
      return {total,done,pct};
    }
    function matrixPctCalc(){
      if(state.gam && state.gam.ozr && state.gam.ozr.active) return 0;
      let total = 0, done = 0;
      PRAYERS.forEach(p => { if(actOff("p_" + p.id)) return; const st = state.prayers[p.id]; total += 1 + p.sunnah.length + 1; if(st.done) done++; p.sunnah.forEach((_, i) => { if(st.sunnahDone[i]) done++; }); if(st.khatam) done++; });
      NAWAFIL.forEach(([id]) => { if(actOff("n_" + id)) return; total++; if(state.nawafil[id]) done++; });
      return total ? Math.round(done / total * 100) : 0;
    }
    function autoRecordDay(pct, entries, key = todayKey(), date){
      state.finishedDays = state.finishedDays || [];
      const ex = state.finishedDays.find(d => d && d.key === key);
      if(!ex && !date && pct <= 0 && !entries?.some(entry => entry.value > 0) && !wardDayStatus(key) && !wardDayStatus(key,"quran")) return;
      const weightMode = state.gam?.weightMode === "fard50" ? "fard50" : "equal";
      const record = {date:date || ex?.date || key,key,pct,entries,weightMode};
      if(ex){
        Object.assign(ex,record);
        delete ex.pctUnverified;
      }
      else state.finishedDays.push(record);
    }
    function updateProgress(){
      if(!state.user) return;
      syncWardHistory();
      const entryDetails = [];
      const {pct, done, total} = progressParts(null, entryDetails);
      try{ autoRecordDay(pct, entryDetails); }catch(e){}
      $("#matrixPct").textContent = isOzrActive() ? "راحة" : fmt(matrixPctCalc()) + "٪";
      applySections(); gamiUpdateBar();
      renderWardFocus();
      try{ renderNowStepCard(); }catch(e){}
      $("#daySummary").textContent = `أنجزت ${fmt(Math.round(done * 10) / 10)} من ${fmt(total)} عنصرًا اليوم — نقاطك الحالية: ${fmt(state.points)} نقطة.`;
      const rp = $("#page-reports");
      if(rp && rp.classList.contains("active")){ renderReports(); }
      try{ renderGamification(); }catch(e){}
      saveDataSoon();
    }
    $("#finishDayBtn").addEventListener("click", () => {
      const entries = [];
      const {pct} = progressParts(null, entries);
      state.gam = state.gam || gamDefaults();
      const key = todayKey();
      const today = dkParse(key).toLocaleDateString("ar-EG");
      const alreadyConfirmed = !!(state.gam.confirmedDays || {})[key];
      state.gam.explicitDays[key] = true;
      state.gam.confirmedDays = state.gam.confirmedDays || {};
      state.gam.confirmedDays[key] = true;
      dedupeFinishedDays();
      autoRecordDay(pct, entries, key, today);
      if(alreadyConfirmed){
        toast("تم تحديث نتيجة اليوم: " + pct + "%");
      } else {
        addNotif("تم تسجيل نتيجة اليوم", `إنجازك اليوم: ${pct}% — تقبّل الله منك.`, "deeds");
        toast("تم تسجيل نتيجة اليوم: " + pct + "%");
      }
      renderReports(); saveData();
    });
    function reportWorkChoices(){
      const choices = [];
      PRAYERS.forEach(p => {
        if(actOff("p_"+p.id)) return;
        const children=[{key:"p_"+p.id+"_fard",label:"فرض "+p.name},...p.sunnah.map(([label],i)=>({key:"p_"+p.id+"_sunnah_"+i,label:"سنة "+p.name+" "+label})),{key:"p_"+p.id+"_khatam",label:"ختام "+p.name}];
        choices.push({key:"prayer_"+p.id,label:"صلاة "+p.name,children});
        choices.push({key:"p_"+p.id+"_fard",label:"فرض "+p.name});
        p.sunnah.forEach(([label],i) => choices.push({key:"p_"+p.id+"_sunnah_"+i,label:"سنة "+p.name+" "+label}));
        choices.push({key:"p_"+p.id+"_khatam",label:"ختام "+p.name});
      });
      NAWAFIL.forEach(([id,label]) => { if(actOn("n_"+id)) choices.push({key:"n_"+id,label}); });
      ["morning","evening"].forEach(key => { if(actOn("w_"+key) && wardEnabled(key)) choices.push({key:"w_"+key,label:WARD_TITLES[key],wardKey:key}); });
      if(actOn("a_morning")) choices.push({key:"a_morning",label:"أذكار الصباح"});
      if(actOn("a_evening")) choices.push({key:"a_evening",label:"أذكار المساء"});
      state.counters.forEach(c => { if(actOn("c_"+c.id)) choices.push({key:"c_"+c.id,label:c.name}); });
      if(actOn("night")) choices.push({key:"night",label:"الذكر الليلي"});
      if(secOn("quran") || wardEnabled("quran")) ["read","mem","rev"].forEach(key => {
        if(actOn("q_"+key) || (key === "read" && wardEnabled("quran"))) choices.push({key:"q_"+key,label:{read:"ورد قراءة القرآن",mem:"الحفظ",rev:"المراجعة"}[key],wardKey:key === "read" ? "quran" : undefined});
      });
      state.custom.filter(d => d.period === "daily").forEach(d => choices.push({key:"custom_"+d.id,label:d.name}));
      return choices;
    }
    function fillReportWorkSelect(preferred){
      const choices = reportWorkChoices();
      const select = $("#singleWorkSelect"), selected = preferred || select.value;
      select.innerHTML = choices.length ? choices.map(work => `<option value="${esc(work.key)}">${esc(work.label)}</option>`).join("") : '<option value="">مفيش أعمال مفعّلة</option>';
      if(choices.some(work => work.key === selected)) select.value = selected;
    }
    function reportWorkForKey(key){ return reportWorkChoices().find(work => work.key === key) || null; }
    function reportWorkDay(day, work, records, today = todayKey()){
      if(!work || day > today) return null;
      const archived = day === today ? null : records ? records[day] : (state.finishedDays || []).find(entry => entry && entry.key === day);
      let entries = archived && Array.isArray(archived.entries) ? archived.entries : null;
      if(day === today){
        const currentRecord = (state.finishedDays || []).find(entry => entry && entry.key === day);
        if(!currentRecord && !(work.wardKey && wardDayStatus(day,work.wardKey))) return null;
        entries = [];
        progressParts(null, entries);
      }
      if(work.children){
        const components=work.children.map(child=>{
          const entry=entries && entries.find(item=>item && (item.key===child.key || item.label===child.label));
          if(!entry) return null;
          const fraction=entry.counted?Math.max(0,Math.min(1,(Number(entry.value)||0)/Math.max(1,Number(entry.target)||1))):(entry.value?1:0);
          return {label:child.label,status:fraction>=1?"done":fraction>0?"partial":"missed",fraction};
        });
        if(components.some(component=>!component)) return null;
        const fraction=components.reduce((sum,component)=>sum+component.fraction,0)/components.length;
        return {status:components.every(component=>component.status==="done")?"done":components.every(component=>component.status==="missed")?"missed":"partial",fraction,value:components.filter(component=>component.status==="done").length,target:components.length,counted:true,components};
      }
      const saved = entries && entries.find(entry => entry && (entry.key === work.key || entry.label === work.label || (work.wardKey === "quran" && (entry.key === "quran" || entry.label === "قراءة القرآن"))));
      const historyStatus = work.wardKey ? wardDayStatus(day, work.wardKey) : "";
      if(saved?.quranGoals){
        const fraction = Math.max(0,Math.min(1,saved.value / saved.target));
        return {status:historyStatus || (fraction >= 1 ? "done" : fraction > 0 ? "partial" : "missed"),
          fraction:saved.readingCorrection && historyStatus === "partial" && fraction === 0 ? null : fraction,
          goals:saved.readingCorrection ? null : saved.quranGoals};
      }
      const unit = saved?.unit || (saved?.key === "q_mem" ? "ayah" : ["q_read","q_rev","quran"].includes(saved?.key) ? "page" : "");
      if(historyStatus === "done") return saved && saved.counted ? {status:"done",fraction:1,value:Number(saved.value)||0,target:Number(saved.target)||1,counted:true,unit} : {status:"done",fraction:1,value:1,target:1};
      if(historyStatus === "partial") return {status:"partial",fraction:saved && saved.counted ? Math.max(.01,Math.min(.99,(Number(saved.value)||0)/(Number(saved.target)||1))) : null,value:saved?.value,target:saved?.target,counted:!!saved?.counted,unit};
      if(!saved) return null;
      const fraction = saved.counted ? Math.max(0,Math.min(1,(Number(saved.value)||0)/Math.max(1,Number(saved.target)||1))) : (saved.value ? 1 : 0);
      return {status:fraction >= 1 ? "done" : fraction > 0 ? "partial" : "missed",fraction,value:Number(saved.value)||0,target:Number(saved.target)||1,counted:!!saved.counted,unit};
    }
    const REPORT_STATUS_LABELS = {done:"مكتمل",partial:"جزئي",missed:"ما اتسجّلش",unknown:"مفيش بيانات"};
    function reportRangeDays(from,to){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || from > to || to > todayKey()) return null;
      const length = dkDaysBetween(from,to)+1;
      if(length > 366) return {error:"اختار فترة أقصاها ٣٦٦ يوم عشان نعرض كل تفاصيل الأيام."};
      return Array.from({length},(_,i)=>dkAddDays(from,i));
    }
    function reportStateRow(day,work){
      const result = reportWorkDay(day,work), status = result ? result.status : "unknown";
      const date = dkParse(day).toLocaleDateString("ar-EG",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
      let value = "—", bar = "";
      if(result){
        value = result.goals ? quranGoalText(result.goals) : result.counted ? `${fmt(result.value)} من ${fmt(result.target)}${result.unit ? " " + (result.unit === "ayah" ? "آية" : "صفحة") : ""}` : (status === "done" ? "تم تسجيله" : status === "missed" ? "ما اتسجلش" : "قراءة جزئية");
        if(result.fraction != null) bar = `<div class="progress" aria-label="${fmt(Math.round(result.fraction*100))}٪"><i style="width:${Math.round(result.fraction*100)}%"></i></div>`;
      }
      const components=result?.components ? `<details><summary>تفاصيل الصلاة</summary><ul>${result.components.map(item=>`<li>${esc(item.label)} · ${REPORT_STATUS_LABELS[item.status]}</li>`).join("")}</ul></details>` : "";
      return `<div class="report-daily-row"><span>${date}</span><span>${value}${bar ? "<br>"+bar : ""}${components}</span><b class="report-status" data-status="${status}">${REPORT_STATUS_LABELS[status]}</b><button type="button" class="btn ghost small" data-report-day="${day}" aria-label="تفاصيل يوم ${date}">تفاصيل</button></div>`;
    }
    function reportSummaryCounts(days,work,records){
      const counts={done:0,partial:0,missed:0,unknown:0}, today = todayKey();
      days.forEach(day=>{const result=reportWorkDay(day,work,records,today);const status=result?result.status:"unknown";counts[status]++;});
      const known=days.length-counts.unknown;
      return {...counts,known,rate:known?Math.round(counts.done*100/known):null};
    }
    function renderSingleWorkReport(){
      const today=todayKey(),fromInput=$("#singleReportFrom"),toInput=$("#singleReportTo");
      if(!toInput.value) toInput.value=today;
      if(!fromInput.value) fromInput.value=dkAddDays(toInput.value,-6);
      fromInput.max=today;toInput.max=today;
      const work=reportWorkForKey($("#singleWorkSelect").value),days=reportRangeDays(fromInput.value,toInput.value),summary=$("#singleReportSummary"),rows=$("#singleReportDays");
      if(!work){summary.innerHTML="";rows.innerHTML='<p class="hint">فعّل عملًا من الإعدادات عشان يظهر تقريره.</p>';return;}
      if(!days){summary.innerHTML="";rows.innerHTML='<p class="hint">راجع تاريخ البداية والنهاية.</p>';return;}
      if(days.error){summary.innerHTML="";rows.innerHTML=`<p class="hint">${days.error}</p>`;return;}
      const counts=reportSummaryCounts(days,work);
      summary.innerHTML=[["أيام مكتملة",counts.done],["أيام جزئية",counts.partial],["أيام لم يُسجَّل فيها",counts.missed],["بلا بيانات",counts.unknown]].map(([label,value])=>`<div class="wk"><span class="wkl">${label}</span><span class="wkv">${fmt(value)}</span></div>`).join("");
      rows.innerHTML=$("#singleWorkDaysDetails").open ? days.map(day=>reportStateRow(day,work)).join("") : "";
    }
    function renderCompareWorkReport(){
      const today=todayKey(),ids=["compareFromA","compareToA","compareFromB","compareToB"],inputs=ids.map(id=>$("#"+id));
      const defaults=[[dkAddDays(today,-13),dkAddDays(today,-7)],[dkAddDays(today,-6),today]];
      inputs.forEach((input,index)=>{if(!input.value)input.value=defaults[Math.floor(index/2)][index%2];input.max=today;});
      const work=reportWorkForKey($("#singleWorkSelect").value),container=$("#compareReportResult");
      if(!work){container.innerHTML='<p class="hint">فعّل عملًا من الإعدادات عشان يظهر تقريره.</p>';return;}
      const ranges=[[inputs[0].value,inputs[1].value],[inputs[2].value,inputs[3].value]],days=ranges.map(([from,to])=>reportRangeDays(from,to));
      if(days.some(range=>!range)){container.innerHTML='<p class="hint">راجع تواريخ الفترتين، واختار أيامًا لحد النهارده.</p>';return;}
      if(days.some(range=>range.error)){container.innerHTML='<p class="hint">كل فترة لازم تكون ٣٦٦ يوم أو أقل.</p>';return;}
      const lengths=days.map(range=>range.length);
      if(lengths[0]!==lengths[1]){container.innerHTML=`<p class="hint">لازم الفترتين يبقوا نفس الطول. الأولى ${fmt(lengths[0])} يوم، والتانية ${fmt(lengths[1])} يوم.</p>`;return;}
      const counts=days.map(range=>reportSummaryCounts(range,work));
      if(counts.some(item=>item.known/lengths[0]<.5)){container.innerHTML='<p class="hint">المقارنة محتاجة سجل واضح لنص أيام كل فترة على الأقل. الأيام اللي مفيش عنها بيانات بتفضل منفصلة عن عدم التسجيل.</p>';return;}
      const labels=ranges.map(([from,to])=>`${dkParse(from).toLocaleDateString("ar-EG",{day:"numeric",month:"short",year:"numeric"})} – ${dkParse(to).toLocaleDateString("ar-EG",{day:"numeric",month:"short",year:"numeric"})}`);
      const periodCards=counts.map((item,index)=>`<div class="report-compare-period"><h4>${index===0?"الفترة الأولى":"الفترة الثانية"}</h4><p class="hint">${labels[index]}</p><div>اكتمال بين الأيام اللي لها سجل: <b>${item.rate==null?"—":fmt(item.rate)+"٪"}</b></div><div class="progress" style="margin:.35rem 0"><i style="width:${item.rate||0}%"></i></div><div class="hint">مكتمل ${fmt(item.done)} · جزئي ${fmt(item.partial)} · لم يُسجَّل ${fmt(item.missed)} · بلا بيانات ${fmt(item.unknown)}</div></div>`).join("");
      const delta=counts[1].rate-counts[0].rate,deltaText=delta===0?"النسبة متساوية":`${delta>0?"زيادة":"انخفاض"} ${fmt(Math.abs(delta))} نقطة مئوية`;
      container.innerHTML=`<div class="report-compare-grid">${periodCards}</div><p class="hint">${esc(work.label)}: ${deltaText}. النسبة مبنية على الأيام اللي لها سجل واضح فقط، وعدد نقاط المكافأة مش داخل في الحساب.</p><details><summary>تفاصيل الأيام لكل فترة</summary><h4>الفترة الأولى</h4>${days[0].map(day=>reportStateRow(day,work)).join("")}<h4>الفترة الثانية</h4>${days[1].map(day=>reportStateRow(day,work)).join("")}</details>`;
    }
    function recordedPrayerMode(entry){
      if(entry.modeExplicit === true && ["جماعة","فردية"].includes(entry.mode)) return entry.mode;
      // Older reports treated the default as a choice. Only individual mode proves a choice there.
      if(entry.modeExplicit === undefined && entry.modeRecorded === true && entry.mode === "فردية") return entry.mode;
      return null;
    }
    function renderPrayerCommitmentReport(startKey, today, span){
      const totals = {fard:{done:0,total:0}, group:{done:0,total:0,unknown:0}, sunnah:{done:0,total:0}, khatam:{done:0,total:0}, nawafil:{done:0,total:0}};
      let savedDays = 0;
      for(let offset=0; offset<span; offset++){
        const day = dkAddDays(startKey, offset);
        if(day > today) break;
        let entries = null;
        if(day === today){ entries=[]; progressParts(null, entries); }
        else {
          const record = (state.finishedDays || []).find(item => item && item.key === day);
          if(record && Array.isArray(record.entries)) entries = record.entries;
        }
        if(!Array.isArray(entries) || !entries.some(entry => /^(p_|n_)/.test(entry?.key))) continue;
        savedDays++;
        entries.forEach(entry => {
          const key = String(entry.key || "");
          const done = Number(entry.value) > 0;
          if(/^p_.*_fard$/.test(key)){
            totals.fard.total++;
            if(!done) return;
            totals.fard.done++;
            const mode = recordedPrayerMode(entry);
            if(mode){
              totals.group.total++;
              if(mode === "جماعة") totals.group.done++;
            }else{
              totals.group.unknown++;
            }
          }else if(/_sunnah_\d+$/.test(key)){
            totals.sunnah.total++; if(done) totals.sunnah.done++;
          }else if(/_khatam$/.test(key)){
            totals.khatam.total++; if(done) totals.khatam.done++;
          }else if(/^n_/.test(key)){
            totals.nawafil.total++; if(done) totals.nawafil.done++;
          }
        });
      }
      function formatCommitment({done,total}){
        if(!total) return '<span class="wkv">مفيش بيانات مسجّلة</span>';
        const rate = fmt(Math.round(done * 100 / total)) + "٪";
        return '<span class="wkv">المسجّل ' + fmt(done) + " من " + fmt(total) + '</span>' +
          '<span class="wkl">نسبة البند ' + rate + '</span>';
      }
      const cards = [
        ["الفروض المسجّلة", totals.fard],
        ["الصلاة في جماعة", totals.group],
        ["السنن", totals.sunnah],
        ["ختام الصلاة", totals.khatam],
        ["النوافل", totals.nawafil]
      ];
      $("#prayerCommitmentReport").innerHTML =
        '<p class="hint">كل نسبة هنا تخص البند نفسه في الفترة المختارة. نسب التقرير منفصلة عن نسبة الإنجاز اليومية والنقاط. نسبة الجماعة بتتحسب من الفروض اللي سجّلتها وحددت طريقة أدائها.</p>' +
        '<div class="week-grid">' + cards.map(([label,value]) => '<div class="wk"><span class="wkl">' + label + '</span>' + formatCommitment(value) + '</div>').join("") + '</div>' +
        '<p class="hint" style="margin:.5rem 0 0">أيام بها تفاصيل محفوظة: ' + fmt(savedDays) + '.</p>' +
        (totals.group.unknown ? '<p class="hint">فروض مكتملة من غير طريقة أداء مؤكدة: ' + fmt(totals.group.unknown) + '.</p>' : "");
    }
    function treeDayVisual(dayKey, pct, entries, ozr){
      if(ozr) return {prayers:5, wird:false, quran:false, actual:false};
      const wDone = wardDayStatus(dayKey, "morning") === "done" || wardDayStatus(dayKey, "evening") === "done";
      const qDone = wardDayStatus(dayKey, "quran") === "done";
      if(Array.isArray(entries) && entries.length){
        const fards = entries.filter(e => /^p_.*_fard$/.test(String(e?.key || "")));
        const prayers = fards.length ? Math.min(5, fards.filter(e => Number(e.value) > 0).length) : Math.min(5, Math.round((pct / 100) * 5));
        const wirds = entries.filter(e => e?.key === "w_morning" || e?.key === "w_evening");
        const wird = wirds.length ? (wirds.some(e => Number(e.value) > 0) || wDone) : (wDone || pct >= 50);
        const qEntry = entries.find(e => e?.key === "q_read" || e?.key === "quran");
        const quran = qEntry ? (Number(qEntry.value) >= Math.max(1, Number(qEntry.target) || 1) || (!!qEntry.quranGoals && Number(qEntry.value) > 0) || qDone) : (qDone || pct >= 80);
        return {prayers, wird, quran, actual:true};
      }
      return {
        prayers: Math.min(5, Math.round((pct / 100) * 5)),
        wird: wDone || pct >= 50,
        quran: qDone || pct >= 80,
        actual: false
      };
    }
    function computeRolling30Consistency(today = todayKey()){
      const map = {};
      (state.finishedDays || []).forEach(d => { if(d && d.key) map[d.key] = Math.max(Number(map[d.key]) || 0, Number(d.pct) || 0); });
      let pctToday = 0;
      try{ pctToday = Number(progressParts().pct) || 0; }catch(e){}
      let consistent = 0, recorded = 0;
      for(let i = 0; i < 30; i++){
        const k = dkAddDays(today, -i);
        const ozr = isOzrDay(k, today);
        const jabr = isJabrDay(k);
        if(gamDayCounted(k, map, pctToday) || ozr || jabr) consistent++;
        if(Object.hasOwn(map, k) || (k === today && pctToday > 0) || ozr || jabr) recorded++;
      }
      return {consistent, total:30, pct:Math.round(consistent * 100 / 30), recorded};
    }
    function computeWeeklyDiagnosis(today = todayKey()){
      const records = {};
      (state.finishedDays || []).forEach(d => {
        if(!d || !d.key || d.key > today) return;
        if(!records[d.key] || (Array.isArray(d.entries) && d.entries.length)) records[d.key] = d;
      });
      const liveEntries = [];
      let livePct = 0;
      try{ livePct = Number(progressParts(null, liveEntries).pct) || 0; }catch(e){}
      const hasLiveToday = livePct > 0 || liveEntries.some(e => Number(e.value) > 0) || !!wardDayStatus(today) || !!wardDayStatus(today, "quran") || !!records[today];
      const entriesFor = day => day === today ? (hasLiveToday ? liveEntries : null) : (Array.isArray(records[day]?.entries) && records[day].entries.length ? records[day].entries : null);
      const pillarsDef = [];
      if(PRAYERS.some(p => !actOff("p_" + p.id))){
        pillarsDef.push({
          id:"fard", label:"الفروض الخمسة",
          tip:"ركّز الأسبوع ده على تثبيت الفروض الخمسة في وقتها قبل أي أعمال إضافية.",
          dayFraction: day => {
            if(isOzrDay(day, today)) return null;
            const ent = entriesFor(day);
            if(!ent) return null;
            const fards = ent.filter(e => /^p_.*_fard$/.test(String(e?.key || "")));
            if(!fards.length) return null;
            return fards.filter(e => Number(e.value) > 0).length / fards.length;
          }
        });
      }
      if(actOn("w_morning") || actOn("w_evening")){
        pillarsDef.push({
          id:"wird", label:"الورد",
          tip:"خصّص وقتًا ثابتًا قصيرًا للورد الصباحي أو المسائي حتى لو بدأت بجزء منه.",
          dayFraction: day => {
            const ent = entriesFor(day);
            const activeKeys = ["morning","evening"].filter(k => actOn("w_" + k));
            if(!activeKeys.length) return null;
            let known = 0, sum = 0;
            activeKeys.forEach(k => {
              const st = wardDayStatus(day, k);
              const item = ent && ent.find(e => e?.key === "w_" + k);
              if(st === "done"){ known++; sum += 1; }
              else if(st === "partial"){ known++; sum += 0.5; }
              else if(item){ known++; sum += Number(item.value) > 0 ? 1 : 0; }
            });
            return known ? (sum / known) : null;
          }
        });
      }
      if(secOn("quran") && actOn("q_read")){
        const readMode = state.quran?.readMode;
        pillarsDef.push({
          id:"quran", label:"القرآن",
          tip:({
            ayah:"خفّف هدف القراءة لعدد آيات تقدر تثبت عليه كل يوم الأسبوع ده.",
            surah:"اختار سور تقدر تثبت على قراءتها كل يوم الأسبوع ده.",
            both:"اختار عدد آيات وسور تقدر تثبت على قراءتهم كل يوم الأسبوع ده."
          })[readMode === "surah" || readMode === "both" ? readMode : "ayah"],
          dayFraction: day => {
            if(isOzrDay(day, today)) return null;
            const res = reportWorkDay(day, {key:"q_read", label:"قراءة القرآن", wardKey:"quran"}, records, today);
            if(!res) return null;
            if(res.fraction != null) return Math.max(0, Math.min(1, res.fraction));
            return res.status === "done" ? 1 : res.status === "partial" ? 0.5 : 0;
          }
        });
      }
      if(actOn("a_morning") || actOn("a_evening")){
        pillarsDef.push({
          id:"adhkar", label:"أذكار الصباح والمساء",
          tip:"اربط أذكار الصباح بعد الفجر والمساء بعد العصر أو المغرب — ده أكتر ركن هيرفع التزامك الأسبوع ده.",
          dayFraction: day => {
            const ent = entriesFor(day);
            if(!ent) return null;
            const keys = ["a_morning","a_evening"].filter(k => actOn(k));
            const items = keys.map(k => ent.find(e => e?.key === k)).filter(Boolean);
            if(!items.length) return null;
            return items.filter(e => Number(e.value) > 0).length / items.length;
          }
        });
      }
      function windowStats(pillar, startOffset, length){
        let known = 0, sum = 0;
        for(let i = 0; i < length; i++){
          const f = pillar.dayFraction(dkAddDays(today, startOffset + i));
          if(f != null){ known++; sum += f; }
        }
        return {known, rate: known ? Math.round(sum * 100 / known) : null};
      }
      const pillars = pillarsDef.map(p => {
        const w30 = windowStats(p, -29, 30);
        const w7 = windowStats(p, -6, 7);
        const prev7 = windowStats(p, -13, 7);
        return {...p, w30, w7, prev7};
      });
      const known30 = pillars.filter(p => p.w30.known > 0);
      const core30Pct = known30.length ? Math.round(known30.reduce((s, p) => s + p.w30.rate, 0) / known30.length) : null;
      const known30Days = known30.length ? Math.max(...known30.map(p => p.w30.known)) : 0;
      const comparable = pillars.filter(p => p.w7.known >= 3 && p.prev7.known >= 3);
      const last7Avg = comparable.length ? Math.round(comparable.reduce((s, p) => s + p.w7.rate, 0) / comparable.length) : null;
      const prev7Avg = comparable.length ? Math.round(comparable.reduce((s, p) => s + p.prev7.rate, 0) / comparable.length) : null;
      const trendDelta = (last7Avg != null && prev7Avg != null) ? (last7Avg - prev7Avg) : null;
      const pool7 = pillars.filter(p => p.w7.known >= 2 && p.w7.rate < 100);
      const pool30 = pillars.filter(p => p.w30.known >= 3 && p.w30.rate < 100);
      const bottleneckPool = pool7.length ? pool7.map(p => ({...p, rate:p.w7.rate, known:p.w7.known, scope:"آخر ٧ أيام"})) : pool30.map(p => ({...p, rate:p.w30.rate, known:p.w30.known, scope:"آخر ٣٠ يومًا"}));
      bottleneckPool.sort((a, b) => a.rate - b.rate);
      const bottleneck = bottleneckPool[0] || null;
      return {pillars, core30Pct, known30Days, last7Avg, prev7Avg, trendDelta, bottleneck, consistency: computeRolling30Consistency(today)};
    }
    function renderWeeklyDiagnosis(today = todayKey()){
      const body = $("#weeklyDiagnosisBody"), badge = $("#diagConsistencyBadge");
      if(!body) return;
      const diag = computeWeeklyDiagnosis(today);
      const c = diag.consistency;
      if(badge) badge.textContent = `ثبات ٣٠ يومًا: ${fmt(c.consistent)} من ${fmt(c.total)} (${fmt(c.pct)}٪)`;
      if(diag.known30Days < 1 && c.recorded < 1){
        body.innerHTML = '<p class="hint" style="margin:.45rem 0 0">سجّل يومك الأول عشان يظهر ميزان آخر ٣٠ يومًا واتجاه الأسبوع ونقطة التركيز.</p>';
        return;
      }
      const coreTxt = diag.core30Pct == null ? "—" : fmt(diag.core30Pct) + "٪";
      const coreSub = diag.known30Days ? `من ${fmt(diag.known30Days)} يوم بسجل واضح` : "بلا بيانات كافية بعد";
      let trendTxt = "—", trendSub = "يظهر عند توفر ٣ أيام مسجّلة في كل أسبوع";
      if(diag.trendDelta != null){
        trendTxt = diag.trendDelta > 0 ? `↑ +${fmt(diag.trendDelta)}٪` : diag.trendDelta < 0 ? `↓ ${fmt(Math.abs(diag.trendDelta))}٪` : "= ثابت";
        trendSub = `آخر ٧ أيام ${fmt(diag.last7Avg)}٪ مقابل ${fmt(diag.prev7Avg)}٪`;
      }
      const pillarHtml = diag.pillars.map(p => `<div class="diag-pillar"><span>${esc(p.label)}</span><b>${p.w30.rate == null ? "—" : fmt(p.w30.rate) + "٪"}</b></div>`).join("");
      let focusHtml = "";
      if(diag.bottleneck){
        focusHtml = `<div class="diag-bottleneck"><b>🎯 نقطة التركيز الأسبوع ده: ${esc(diag.bottleneck.label)} (${fmt(diag.bottleneck.rate)}٪ في ${diag.bottleneck.scope})</b><span>${esc(diag.bottleneck.tip)}</span></div>`;
      } else if(diag.known30Days >= 2){
        focusHtml = `<div class="diag-bottleneck"><b>🌿 الأركان الأساسية مكتملة في الأيام المسجّلة</b><span>ثبّت على نفس الوتيرة الهادئة، وربنا يبارك في مداومتك.</span></div>`;
      }
      body.innerHTML =
        `<div class="diag-grid">` +
          `<div class="diag-box"><span class="diag-lbl">ميزان آخر ٣٠ يومًا (الأساسيات)</span><span class="diag-val">${coreTxt}</span><span class="diag-sub">${coreSub}</span></div>` +
          `<div class="diag-box"><span class="diag-lbl">اتجاه الأسبوع</span><span class="diag-val">${trendTxt}</span><span class="diag-sub">${trendSub}</span></div>` +
        `</div>` +
        `<div class="diag-pillars">${pillarHtml}</div>` +
        focusHtml +
        `<p class="hint" style="margin:.5rem 0 0">الميزان يُحسب من نسبة إتمام الأركان الأربعة الأساسية فقط (الفروض، الورد، القرآن، الأذكار) على الأيام التي لها سجل — منفصل عن النقاط التراكمية والذكر العددي.</p>`;
    }
    function renderMonthlyTree(){
      const wrap = $("#monthlyTreeWrap");
      if(!wrap) return;
      const today = todayKey(), month = $("#treeMonth"), currentMonth = today.slice(0, 7);
      month.max = currentMonth;
      if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month.value) || month.value > currentMonth) month.value = currentMonth;
      const ym = month.value;
      const [yr, mo] = ym.split("-").map(Number);
      const daysInMonth = (yr && mo) ? new Date(yr, mo, 0).getDate() : 30;
      const byDay = {}, entriesByDay = {};
      (state.finishedDays || []).forEach(d => {
        if(d && !d.pctUnverified && d.key <= today && d.key.startsWith(ym)){
          byDay[d.key] = Math.max(Number(byDay[d.key]) || 0, Number(d.pct) || 0);
          if(Array.isArray(d.entries) && d.entries.length) entriesByDay[d.key] = d.entries;
        }
      });
      try{
        const liveEntries = [];
        const livePct = Number(progressParts(null, liveEntries).pct) || 0;
        if(ym === currentMonth && (livePct > 0 || liveEntries.some(e => Number(e.value) > 0))){
          byDay[today] = Math.max(Number(byDay[today]) || 0, livePct);
          entriesByDay[today] = liveEntries;
        }
      }catch(e){}
      const hideOzr = !!(state.gam && state.gam.ozr && state.gam.ozr.hideCalendar);
      const coords = [
        [252,338],[288,322],[326,304],[352,276],[312,268],[274,284],[344,236],
        [256,216],[296,198],[334,174],[354,138],[310,132],[274,154],[244,104],
        [164,216],[124,198],[86,174],[66,138],[110,132],[146,154],[176,104],
        [168,338],[132,322],[94,304],[68,276],[108,268],[146,284],[76,236],
        [194,86],[226,86],[210,134]
      ].slice(0, daysInMonth);
      const leafSpots = [{x:-4,y:-4,a:-66},{x:4,y:-11,a:66},{x:-4,y:-18,a:-56},{x:4,y:-25,a:56},{x:0,y:-32,a:0}];
      const recordedKeys = Object.keys(byDay).sort();
      const firstRecordedDay = recordedKeys[0] || null;
      let totalScore = 0, activeDays = 0;
      const clusters = coords.map(([cx, cy], idx) => {
        const k = ym + "-" + String(idx + 1).padStart(2, "0");
        const pct = byDay[k] || 0;
        const ozr = !hideOzr && typeof isOzrDay === "function" && isOzrDay(k);
        const vis = treeDayVisual(k, pct, entriesByDay[k], ozr);
        const prayers = vis.prayers, wird = vis.wird, quran = vis.quran;
        const pastMissed = !ozr && k < today && !!firstRecordedDay && k >= firstRecordedDay;
        if(Object.hasOwn(byDay,k)){ totalScore += pct; activeDays++; }
        const leaves = leafSpots.map((sp, p) => {
          const on = ozr || p < prayers;
          const fill = ozr ? "#7cc6d6" : on ? "#359457" : (pastMissed ? "#e8cf86" : "#fffdf8");
          const stroke = ozr ? "#3b7685" : on ? "#19522e" : (pastMissed ? "#a68532" : "#c7bea9");
          return `<path class="${on ? "tree-leaf" : ""}" style="--leaf-delay:${idx % 8 * 35}ms" d="M0,0 C-4.5,-4 -4.5,-10 0,-13.5 C4.5,-10 4.5,-4 0,0 Z" transform="translate(${sp.x},${sp.y}) rotate(${sp.a})" fill="${fill}" stroke="${stroke}" stroke-width="0.9"/>`;
        }).join("");
        const fruitFill = wird ? "#f0a92b" : (pastMissed ? "#d9c8a6" : "#fffdf8");
        const fruitStroke = wird ? "#8c5108" : (pastMissed ? "#998157" : "#c7bea9");
        const fruit = `<circle cx="-6.5" cy="4.5" r="4.2" fill="${fruitFill}" stroke="${fruitStroke}" stroke-width="0.9"/>`;
        const petalFill = quran ? "#d45d79" : (pastMissed ? "#e3d3d7" : "#fffdf8");
        const petalStroke = quran ? "#7d233a" : (pastMissed ? "#9c8188" : "#c7bea9");
        const centerFill = quran ? "#ffd966" : (pastMissed ? "#d4c5b2" : "#e2d9c8");
        const flower = `<g transform="translate(8,5.5)">${[0,72,144,216,288].map(r => `<ellipse cx="0" cy="-3.2" rx="2" ry="3.2" transform="rotate(${r})" fill="${petalFill}" stroke="${petalStroke}" stroke-width="0.7"/>`).join("")}<circle cx="0" cy="0" r="1.6" fill="${centerFill}"/></g>`;
        const control = k <= today ? `class="tree-branch" data-tree-day="${k}" role="button" tabindex="0" aria-label="${reportRangeLabel({start:k,end:k})}"` : "";
        return `<g ${control} transform="translate(${cx},${cy}) scale(1.1)"><rect x="-12" y="-36" width="24" height="49" fill="transparent"/><path d="M0,12 Q-2,-8 0,-34" stroke="#6e4524" stroke-width="1.6" fill="none" stroke-linecap="round"/>${leaves}${fruit}${flower}</g>`;
      }).join("");
      const avgPct = activeDays ? Math.round(totalScore / activeDays) : 0;
      const kpiBox = $("#treePeriodKpis");
      if(kpiBox){
        try{
          const liveNowPct = Number(progressParts().pct) || 0;
          const fin = state.finishedDays || [];
          const wtd = reportProgressModel("weekly", today, fin, liveNowPct).summary.average;
          const mtd = reportProgressModel("monthly", today, fin, liveNowPct).summary.average;
          const ytd = reportProgressModel("yearly", today, fin, liveNowPct).summary.average;
          const pctLabel = v => v == null ? "—" : fmt(v) + "٪";
          kpiBox.innerHTML =
            `<div class="tree-kpi"><span class="tk-lbl">الأسبوع حتى اليوم</span><span class="tk-val">${pctLabel(wtd)}</span></div>` +
            `<div class="tree-kpi main"><span class="tk-lbl">الشهر حتى اليوم</span><span class="tk-val">${pctLabel(mtd)}</span></div>` +
            `<div class="tree-kpi"><span class="tk-lbl">السنة حتى اليوم</span><span class="tk-val">${pctLabel(ytd)}</span></div>`;
        }catch(e){}
      }
      const light = Math.min(1,avgPct / 100);
      const haloR = (22 + light * 36).toFixed(1), haloOp = (light * .68).toFixed(2);
      let ptsAvg = 0, ptsTotal = 0, ptsRec = 0;
      try{
        const end = ym === currentMonth ? today : ym + "-" + String(daysInMonth).padStart(2,"0");
        const pm = pointsReportModel(end, "monthly", state.gam ? rewardDayTotals() : {}, today);
        ptsAvg = pm.average || 0; ptsTotal = pm.total || 0; ptsRec = pm.recorded || 0;
      }catch(e){}
      const dhLog = state.dhikrLog || {};
      const range = {start:ym + "-01", end:ym === currentMonth ? today : ym + "-" + daysInMonth};
      const counts = DHIKR_SERIES.map(([id,label]) => ({id,label,...dhikrPeriodTotals(dhLog, id, range)}));
      const [avgIst, avgSal, avgNight] = counts.map(({avg}) => avg === null ? "—" : fmt(Math.round(avg)));
      const ptsAvgTxt = ptsRec ? fmt(Math.round(ptsAvg * 10) / 10) : "—";
      const ptsTotTxt = ptsRec ? fmt(ptsTotal) : "—";
      wrap.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 560" width="100%" style="display:block" aria-label="شجرة الورد الشهرية">
        <defs><linearGradient id="wtSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4e94d4"/><stop offset="70%" stop-color="#9ad0f5"/><stop offset="100%" stop-color="#e3f4fc"/></linearGradient>
        <linearGradient id="wtMdw" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6dbb47"/><stop offset="100%" stop-color="#2e7d32"/></linearGradient></defs>
        <rect x="0" y="0" width="420" height="460" fill="url(#wtSky)"/>
        <g transform="translate(345,62)"><circle cx="0" cy="0" r="${haloR}" fill="#ffe58f" opacity="${haloOp}"/><circle cx="0" cy="0" r="20" fill="#ffd24c" opacity="${(0.12 + light * 0.88).toFixed(3)}"/></g>
        <ellipse cx="95" cy="78" rx="44" ry="14" fill="#fff" opacity="0.55"/><ellipse cx="290" cy="110" rx="38" ry="11" fill="#fff" opacity="0.4"/>
        <rect x="0" y="455" width="420" height="105" fill="url(#wtMdw)"/>
        <path d="M196,472 Q204,415 202,350 L218,350 Q216,415 224,472 Z" fill="#8b6239" opacity="0.45"/>
        <image href="images/wird-tree-bg.webp" x="0" y="0" width="420" height="490" preserveAspectRatio="xMidYMid slice" style="mix-blend-mode:multiply"/>
        <g>
          <rect x="266" y="382" width="140" height="90" rx="11" fill="#f7f0df" stroke="#cbbba0" stroke-width="1.3" opacity="0.93"/>
          <text x="336" y="401" text-anchor="middle" font-size="10.5" fill="#4a2e16" font-weight="800">متوسط النقاط / يوم</text>
          <text x="336" y="427" direction="ltr" text-anchor="middle" font-size="18" fill="#0b4f3a" font-weight="900">${ptsAvgTxt}</text>
          <g font-size="9.5" fill="#5f6f66" text-anchor="start">
            <text x="396" y="446" direction="rtl">إجمالي الشهر:</text>
            <text x="276" y="446" direction="ltr" data-tree-value="points-total">${ptsTotTxt}</text>
            <text x="396" y="462" direction="rtl">متوسط الإنجاز:</text>
            <text x="276" y="462" direction="ltr" data-tree-value="progress-average">${activeDays ? fmt(avgPct) + "٪" : "—"}</text>
          </g>
        </g>
        <g>
          <rect x="14" y="382" width="144" height="90" rx="11" fill="#f7f0df" stroke="#cbbba0" stroke-width="1.3" opacity="0.93"/>
          <text x="86" y="401" text-anchor="middle" font-size="10.5" fill="#4a2e16" font-weight="800">متوسط الذكر / يوم</text>
          <g font-size="9.8" fill="#20302a" font-weight="700" text-anchor="start">
            <text x="148" y="422" direction="rtl">الاستغفار:</text>
            <text x="24" y="422" direction="ltr" data-tree-value="istighfar">${avgIst}</text>
            <text x="148" y="441" direction="rtl">الصلاة ﷺ:</text>
            <text x="24" y="441" direction="ltr" data-tree-value="salat">${avgSal}</text>
            <text x="148" y="460" direction="rtl">الذكر الليلي:</text>
            <text x="24" y="460" direction="ltr" data-tree-value="night">${avgNight}</text>
          </g>
        </g>
        <rect x="24" y="485" width="372" height="58" rx="12" fill="#efe7d4" stroke="#cbbba0" stroke-width="1.5" opacity="0.92"/>
        <text x="210" y="509" text-anchor="middle" font-size="13" fill="#4a2e16" font-weight="800">بُستان الورد الشهري</text>
        <text x="210" y="528" text-anchor="middle" font-size="10.5" fill="#69766b">كل غصن يوم · الرموز تتلوّن حسب نسبة الإنجاز</text>
        ${clusters}
      </svg>`;
      if($("#treeMonthDetails")?.open) renderDashboardDays(range, byDay, today);
    }
    function renderDashboardDays(range, recorded, today){
      const bars = [], cells = [];
      const startColumn = (dkParse(range.start).getDay() + 1) % 7 + 1;
      for(let day = range.start; day <= range.end; day = dkAddDays(day,1)){
        const value = recorded[day], known = Number.isFinite(value);
        const label = reportRangeLabel({start:day,end:day}) + " · " + (known ? fmt(value) + "٪" : "بلا تسجيل");
        bars.push(`<li class="${known ? "" : "missing"}" style="height:${known ? value : 0}%" aria-label="${label}" title="${label}"></li>`);
        const protectedDay = !state.gam?.ozr?.hideCalendar && isStreakProtected(day);
        const level = protectedDay ? "protected" : !known ? "missing" : value >= 100 ? 3 : value >= 50 ? 2 : value > 0 ? 1 : 0;
        const position = day === range.start ? ` style="grid-column:${startColumn}"` : "";
        cells.push(`<button type="button"${position} data-report-day="${day}" data-level="${level}" aria-label="${label}${protectedDay ? " · يوم محمي" : ""}">${fmt(Number(day.slice(-2)))}</button>`);
      }
      $("#dashboardTrend").innerHTML = `<ul class="daily-series" aria-label="نسبة الإنجاز من ٠ إلى ١٠٠٪ من أول الشهر">${bars.join("")}</ul><p class="hint">${reportRangeLabel(range)} · كل عمود يوم، والشرطة المتقطعة يوم بلا تسجيل.</p>`;
      $("#dashboardStreak").textContent = range.end === today ? "السلسلة الحالية · " + fmt(computeStreak()) + " أيام" : "";
      const weekdays = ["سبت","أحد","اثنين","ثلاثاء","أربعاء","خميس","جمعة"];
      $("#dashboardHeat").innerHTML = `<div class="month-heat">${weekdays.map(name => "<small>"+name+"</small>").join("")}${cells.join("")}</div><p class="hint">الأخضر الأغمق إنجاز أعلى، والإطار المنقّط صفر مسجّل، والذهبي يوم محمي. اضغط على اليوم لتفاصيله.</p>`;
    }
    function moodReportModel(today, moodLog, finishedDays, livePct){
      const byDay = {};
      (finishedDays || []).forEach(d => { if(d && !d.pctUnverified && d.key) byDay[d.key] = Math.max(Number(byDay[d.key]) || 0, Number(d.pct) || 0); });
      if(typeof livePct === "number" && livePct > 0) byDay[today] = Math.max(Number(byDay[today]) || 0, livePct);
      const log = moodLog || {};
      const strip = Array.from({length:14}, (_, i) => {
        const day = dkAddDays(today, i - 13);
        const rec = log[day];
        const info = rec && MOOD_MAP[rec.mood] ? MOOD_MAP[rec.mood] : null;
        return {day, mood:info ? info.id : null, label:info ? info.label : "بلا تسجيل", color:info ? info.color : "", pct:byDay[day] != null ? byDay[day] : null, note:rec?.note || ""};
      });
      return strip;
    }
    function renderMoodDaily(){
      const wrap = $("#moodDailyWrap"), chips = $("#moodChips"), msg = $("#moodMsg"), noteRow = $("#moodNoteRow"), noteInput = $("#moodNoteInput");
      if(!wrap || !chips) return;
      wrap.classList.toggle("hidden", !secOn("mood"));
      if(!secOn("mood")) return;
      const day = todayKey();
      const rec = (state.moodLog && state.moodLog[day]) || null;
      const active = rec && MOOD_MAP[rec.mood] ? MOOD_MAP[rec.mood] : null;
      if(!chips.children.length){
        chips.innerHTML = MOOD_STATES.map(m =>
          `<button type="button" class="mood-chip" data-mood-pick="${m.id}" aria-label="${m.label}"><span class="mdot" style="background:${m.color}" aria-hidden="true"></span><span class="mood-chip-label">${m.short}</span></button>`
        ).join("");
      }
      for(const chip of chips.children) chip.setAttribute("aria-pressed", String(active?.id === chip.dataset.moodPick));
      if(msg){
        msg.textContent = active ? active.msg : "";
        msg.classList.toggle("hidden", !active);
      }
      if(noteRow){
        noteRow.classList.toggle("hidden", !active);
        if(!active) noteRow.open = false;
      }
      $("#clearTodayMood")?.classList.toggle("hidden", !active);
      if(noteInput && document.activeElement !== noteInput) noteInput.value = active ? (rec.note || "") : "";
    }
    function renderMoodReport(){
      const card = $("#moodReportCard"), body = $("#moodReportBody");
      if(!card || !body) return;
      card.classList.toggle("hidden", !secOn("mood"));
      if(!secOn("mood")) return;
      const today = todayKey();
      let livePct = 0;
      try{ livePct = Number(progressParts().pct) || 0; }catch(e){}
      const strip = moodReportModel(today, state.moodLog, state.finishedDays, livePct);
      const anyStrip = strip.some(d => d.mood);
      if(!anyStrip){
        body.innerHTML = '<p class="hint" style="margin:0">لسه مفيش تسجيل لحال القلب في آخر ١٤ يوم. تقدر تضيف تسجيل من صفحة «يومي».</p>';
        return;
      }
      const selectedDay = body.querySelector('[data-mood-day][aria-pressed="true"]')?.dataset.moodDay;
      const stripHTML = '<div class="mood-strip" role="group" aria-label="حال القلب خلال آخر ١٤ يومًا">' + strip.map(d => {
        const dayNum = fmt(Number(d.day.slice(-2)));
        const summary = d.day + " · " + d.label + (d.pct != null ? " · إنجاز " + fmt(d.pct) + "٪" : "") + (d.note ? " · " + d.note : "");
        return `<button type="button" class="mood-day-dot" data-mood-day="${d.day}" data-mood-summary="${esc(summary)}" aria-label="يوم ${dayNum} · ${esc(d.label)}" aria-pressed="false"><i style="${d.color ? "background:" + d.color + ";border-color:" + d.color : ""}" aria-hidden="true"></i><span>${dayNum}</span></button>`;
      }).join("") + '</div><p class="hint" id="moodDaySummary" aria-live="polite"></p>';
      body.innerHTML = stripHTML;
      if(selectedDay){
        const selected = Array.from(body.querySelectorAll("[data-mood-day]")).find(day => day.dataset.moodDay === selectedDay);
        if(selected) showMoodDay(selected);
      }
    }
    function showMoodDay(button){
      for(const day of $("#moodReportBody").querySelectorAll("[data-mood-day]")){
        day.setAttribute("aria-pressed", String(day === button));
      }
      $("#moodDaySummary").textContent = button.dataset.moodSummary;
    }
    function renderDetailedWorks(){
      if(!$("#singleWorkDetails").open) return;
      fillReportWorkSelect();
      renderSingleWorkReport();
      if($("#compareWorkDetails").open) renderCompareWorkReport();
    }
    function cleanReportFocus(value){
      if(!value || typeof value.key !== "string" || !/^[\w-]{1,120}$/.test(value.key) ||
        !Number.isInteger(value.days) || value.days < 1 || value.days > 7) return null;
      return {key:value.key, days:value.days};
    }
    function openReportWork(key, start, end){
      $("#singleWorkDetails").open = true;
      $("#singleReportFrom").value = start;
      $("#singleReportTo").value = end;
      fillReportWorkSelect(key);
      selectReportTab($("#reportTabDetails"));
      $("#singleWorkSelect").focus();
    }
    function reportFocusWorkChoices(){
      return reportWorkChoices().filter(work => !work.children);
    }
    function renderReportFollowUp(period, start, today){
      const box = $("#reportFollowUp"), result = $("#reportFollowUpResult");
      const editor = $("#reportGoalEditor"), weekly = period === "weekly";
      box.hidden = true;
      if(!weekly && period !== "monthly") return;
      const focus = weekly ? state.reportFocus : null;
      const length = dkDaysBetween(start,today) + (focus ? 1 : 0);
      if(!weekly && length < 3) return;
      const choices = reportFocusWorkChoices();
      const work = focus ? choices.find(item => item.key === focus.key) : null;
      const days = Array.from({length}, (_, i) => dkAddDays(start,i))
        .filter(day => !isOzrDay(day,today) && !isJabrDay(day));
      let detail = work;
      const required = Math.max(3, Math.ceil(days.length / 2));
      const records = work || (!focus && days.length >= required) ?
        Object.fromEntries(state.finishedDays.filter(record => record?.key >= start && record.key <= today).map(record => [record.key, record])) : {};
      if(focus && work){
        const counts = reportSummaryCounts(days,work,records);
        const remaining = Math.max(0, focus.days - counts.done);
        result.innerHTML = `<p><strong>هدف الأسبوع · ${esc(work.label)}</strong></p>
          <p>الأيام المكتملة ${fmt(counts.done)} · الهدف ${fmt(focus.days)} · ${remaining === 0 ? "الهدف تحقق" : "المتبقي " + fmt(remaining)}</p>
          <p class="hint">أيام المتابعة اللي فيها بيانات · ${fmt(counts.known)} من ${fmt(days.length)} حتى اليوم.</p>`;
      }else if(focus){
        result.innerHTML = '<p class="hint">العمل المثبّت مش متاح حاليًا. تقدر تختار عملًا تاني أو تلغي التثبيت.</p>';
      }else{
        detail = days.length < required ? null : choices
          .map(work => ({...work, ...reportSummaryCounts(days,work,records)}))
          .filter(work => work.known >= required && work.known > work.done)
          .sort((a,b) => a.rate - b.rate || b.known - a.known)[0];
        result.innerHTML = detail ? `<p><strong>عمل مقترح للمتابعة</strong></p><p>${esc(detail.label)} · اكتمل في ${fmt(detail.done)} من ${fmt(detail.known)} أيام فيها بيانات.</p>` : "";
      }
      if(detail){
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn ghost small";
        button.id = "openFollowUpWork";
        button.textContent = "شوف تفاصيل العمل";
        button.onclick = () => openReportWork(detail.key,start,focus ? today : dkAddDays(today,-1));
        result.appendChild(button);
      }
      editor.hidden = !weekly || (!choices.length && !focus);
      box.hidden = !detail && !focus && editor.hidden;
      if(editor.hidden) return;
      const form = $("#reportGoalForm");
      const sameProfile = form.dataset.profile === state.userId;
      const workSelect = $("#reportGoalWork"), daysSelect = $("#reportGoalDays");
      const draft = sameProfile && editor.open;
      const selected = draft ? workSelect.value : focus?.key || detail?.key;
      if(!sameProfile) editor.open = false;
      form.dataset.profile = state.userId;
      $("#reportGoalEditorLabel").textContent = focus ? "تعديل هدف الأسبوع" : "اختار هدف الأسبوع";
      $("#clearReportGoal").hidden = !focus;
      workSelect.innerHTML = '<option value="">اختار عملًا يوميًا</option>' + choices.map(item =>
        `<option value="${esc(item.key)}">${esc(item.label)}</option>`).join("");
      workSelect.value = choices.some(item => item.key === selected) ? selected : "";
      if(!draft) daysSelect.value = focus?.days ?? 3;
    }
    function saveReportFocus(focus){
      const previous = state.reportFocus;
      state.reportFocus = focus;
      if(!saveData({keepImages:true})){
        state.reportFocus = previous;
        toast("تعذّر حفظ هدف المتابعة.");
        return;
      }
      $("#reportGoalEditor").open = false;
      renderReports();
      $("#reportGoalEditorLabel").focus();
    }
    function reportProgressModel(period, today, records, live){
      const range = reportDateRange(period, today);
      const byDay = Object.create(null);
      const plans = Object.create(null), weights = Object.create(null);
      for(const record of records){
        if(!record || record.pctUnverified || !dataDate(record.key) || record.key > today || record.pct == null || record.pct === "") continue;
        const pct = Number(record.pct);
        if(!Number.isFinite(pct)) continue;
        byDay[record.key] = Math.max(byDay[record.key] || 0, Math.min(100, Math.max(0, pct)));
        if(record.weightMode) weights[record.key] = record.weightMode;
        if(record.entries?.length && record.entries.every(entry => entry?.key)){
          plans[record.key] = JSON.stringify(record.entries.map(entry => [entry.key, entry.target]).sort((a,b) => a[0].localeCompare(b[0])));
        }
      }
      if(live > 0 || Object.hasOwn(byDay,today)) byDay[today] = live;
      const stats = (start,end) => {
        const recorded = Object.fromEntries(Object.entries(byDay).filter(([key]) => key >= start && key <= end));
        const values = Object.values(recorded);
        const count = values.length;
        return {start,end,recorded,count,average:count ? Math.round(values.reduce((sum,value)=>sum+value,0)/count) : null,
          best:count ? Math.max(...values) : null};
      };
      const summary = stats(range.start,today);
      if(period === "daily") return {byDay,summary,comparison:null};
      const previous = reportDateRange(period,today,1);
      // Compare equally long windows and leave today's unfinished progress out.
      const days = Math.min(dkDaysBetween(range.start,today),dkDaysBetween(previous.start,previous.end)+1);
      if(days < 1) return {byDay,summary,comparison:{days:0,delta:null}};
      const current = stats(range.start,dkAddDays(range.start,days-1));
      const prior = stats(previous.start,dkAddDays(previous.start,days-1));
      const required = Math.max(2,Math.ceil(days/2));
      const comparedDays = [...Object.keys(current.recorded), ...Object.keys(prior.recorded)];
      const changed = [plans,weights].some(values => new Set(comparedDays.map(key => values[key]).filter(Boolean)).size > 1);
      const delta = !changed && current.count >= required && prior.count >= required ? current.average - prior.average : null;
      return {byDay,summary,comparison:{days,current,prior,delta,changed}};
    }
    function reportProgressHTML(model, period){
      const {summary,comparison} = model;
      const pct = value => value === null ? "—" : fmt(value) + "٪";
      const count = dkDaysBetween(summary.start,summary.end) + 1;
      const main = `<p class="hint report-overview-dates">${period === "weekly" ? "السبت إلى الجمعة · " : ""}${reportRangeLabel(summary)}</p>
        <dl class="report-overview-stats">
          <div><dt>متوسط الإنجاز</dt><dd>${pct(summary.average)}</dd></div>
          <div><dt>أيام مسجّلة</dt><dd>${fmt(summary.count)} <small>من ${fmt(count)}</small></dd></div>
          <div><dt>أعلى يوم</dt><dd>${pct(summary.best)}</dd></div>
        </dl>`;
      if(!comparison) return main + (summary.count ? "" : '<p class="hint">لسه مفيش إنجاز مسجّل النهارده.</p>');
      if(!comparison.days) return main + '<p class="hint">المقارنة بتظهر بعد انتهاء أول يوم من الفترة.</p>';
      const {days,current,prior,delta,changed} = comparison;
      const row = (label,window) => `<div class="report-overview-row">
        <div class="rowflex report-overview-row-head"><strong>${label}</strong><b>${pct(window.average)}</b></div>
        <div class="progress" aria-hidden="true"><i style="width:${window.average ?? 0}%"></i></div>
        <p class="hint">${reportRangeLabel(window)} · ${fmt(window.count)} من ${fmt(days)} أيام مسجّلة</p>
      </div>`;
      const insight = changed ? "الأعمال أو طريقة الحساب اتغيّرت بين الأيام المسجّلة." :
        delta === null ? "المقارنة بتحتاج تسجيل يومين على الأقل ونصف أيام كل فترة." :
        delta === 0 ? "متوسط الإنجاز متساوٍ" : (delta > 0 ? "ارتفاع" : "انخفاض") + " " + fmt(Math.abs(delta)) + " نقطة مئوية";
      return main + `<section class="report-overview-comparison" aria-labelledby="reportComparisonTitle">
        <h3 id="reportComparisonTitle">${insight}</h3>
        ${row("الفترة الحالية",current)}${row("الفترة السابقة",prior)}
        <p class="hint report-comparison-note">فترتان بنفس عدد الأيام، قبل النهارده. المتوسط من الأيام المسجّلة.</p>
      </section>`;
    }
    function renderReportDayLog(recorded,startKey,today){
      const g = state.gam || {};
      const hideOzr = !!g.ozr?.hideCalendar;
      const jabrSet = new Set(Object.keys(g.jabrDays || {}).filter(k => k >= startKey && k <= today));
      const ozrSet = hideOzr ? new Set() : new Set(Object.keys(g.ozrDays || {}).filter(k => k >= startKey && k <= today));
      if(!hideOzr && isOzrActive() && today >= startKey) ozrSet.add(today);
      const all = Array.from(new Set([...Object.keys(recorded), ...jabrSet, ...ozrSet])).sort().reverse();
      const shown = all.slice(0, 30);
      if(!shown.length){ $("#reportDayLog").textContent = "لسه مفيش أيام مسجّلة في الفترة دي."; return; }
      const rows = shown.map(k => {
        const dt = new Date(dkParse(k)).toLocaleDateString("ar-EG", {weekday:"long", day:"numeric", month:"long"});
        const v = recorded[k] || 0;
        const info = dayStatusInfo(k, v, today);
        const badge = info.badgeLabel ? `<span class="day-badge" data-state="${info.status}">${info.badgeLabel}</span>` : "";
        const pctTxt = recorded[k] != null ? fmt(v) + "٪" : (info.status === "jabr" ? "جبر" : info.status === "ozr" ? "عذر" : "—");
        return '<div class="daylog"><button type="button" class="btn ghost small dl-d" data-report-day="' + k + '">' + dt + '</button>' + badge + '<span class="dl-b"><i style="width:' + v + '%"></i></span><span class="dl-p">' + pctTxt + '</span></div>';
      }).join("");
      const note = all.length > shown.length ? '<p class="hint" style="margin:.5rem 0 0">بيظهر آخر ٣٠ يوم مسجّل — وفيه ' + fmt(all.length - shown.length) + ' يوم أقدم في الفترة دي.</p>' : "";
      $("#reportDayLog").innerHTML = rows + note;
    }
    function renderReports(){
      if(!state.user) return;
      const period = $("#reportPeriod").value || "weekly";
      const today = todayKey();
      if(!$("#reportPanelHistory").hidden){
        renderWeeklyDiagnosis(today);
        renderMonthlyTree();
        if($("#reportWeekDetails").open && $("#wardYesterdayForm").dataset.day !== dkAddDays(today,-1)) renderWardYesterday();
        const model = reportProgressModel(period,today,state.finishedDays || [],progressParts().pct);
        $("#reportBars").innerHTML = reportProgressHTML(model,period);
        if(period === "weekly" || period === "monthly") renderReportFollowUp(period,model.summary.start,today);
        else $("#reportFollowUp").hidden = true;
        const weeks = $("#reportWeekAverages");
        weeks.hidden = period !== "monthly";
        if(!weeks.hidden && weeks.open) renderMonthlyTrend(model.summary);
        return;
      }
      if($("#pointsReportCard").open) renderPointsReport();
      if($("#reportPrayerDetails").open){
        const {start} = reportDateRange(period,today);
        renderPrayerCommitmentReport(start,today,dkDaysBetween(start,today)+1);
      }
      if($("#reportDhikrDetails").open) renderDhikrStats();
      if($("#reportLogDetails").open){
        const model = reportProgressModel(period,today,state.finishedDays || [],progressParts().pct);
        renderReportDayLog(model.summary.recorded,model.summary.start,today);
      }
      renderMoodReport();
      renderDetailedWorks();
      if($("#reportYearCalendar").open) renderYearHeatmap();
      if($("#annualReviewCard").open) renderAnnualReview();
    }
    function pointsReportModel(today, period, totals, liveDay = today){
      const first = period === "weekly" ? dkAddDays(today, -((dkParse(today).getDay() + 1) % 7)) : today.slice(0,7) + "-01";
      const days = Array.from({length:dkDaysBetween(first,today) + 1}, (_,i) => {
        const day = dkAddDays(first,i);
        const raw = Object.hasOwn(totals,day) ? totals[day] : undefined;
        return {day,points:Number.isFinite(raw) ? Math.max(0,raw) : day === liveDay ? 0 : null};
      });
      const recorded = days.filter(row => row.points !== null);
      const total = recorded.reduce((sum,row) => sum + row.points,0);
      return {days,todayPoints:days.at(-1).points,total,recorded:recorded.length,average:recorded.length ? total / recorded.length : 0};
    }
    function renderPointsReport(){
      const today = todayKey();
      const period = $("#pointsReportPeriod").value;
      const {days,todayPoints,total,average,recorded} = pointsReportModel(today,period,state.gam ? rewardDayTotals() : {});
      const shortDate = day => dkParse(day).toLocaleDateString("ar-EG",{day:"numeric",month:"short"});
      $("#pointsReportDates").textContent = days.length === 1 ? shortDate(today) : shortDate(days[0].day) + " — " + shortDate(today);
      $("#pointsReportToday").textContent = fmt(todayPoints);
      $("#pointsReportTotal").textContent = fmt(total);
      $("#pointsReportAverage").textContent = fmt(Math.round(average * 10) / 10);
      $("#pointsReportCoverage").textContent = "المتوسط محسوب على " + fmt(recorded) + " من أصل " + fmt(days.length) +
        " يوم لحد النهارده. الشرطة معناها إن مفيش سجل نقاط لليوم.";
      const top = Math.ceil(Math.max(1,...days.map(row => row.points || 0)) / 5) * 5;
      $("#pointsChartMax").textContent = fmt(top);
      const plot = $("#reportPointsPlot");
      plot.style.setProperty("--points-days",days.length);
      plot.setAttribute("aria-label", "تطوّر صافي النقاط خلال " + (period === "weekly" ? "الأسبوع" : "الشهر") + ". القيم موجودة في جدول النقاط بالأسفل.");
      plot.innerHTML = days.map(({day,points},index) => {
        const showDay = days.length <= 7 || index === 0 || index === days.length - 1 || ((index + 1) % 5 === 0 && days.length - index > 3);
        const kind = points === null ? "unknown" : points === 0 ? "zero" : day === today ? "today" : "recorded";
        const label = shortDate(day) + " · " + (points === null ? "بلا سجل" : fmt(points) + " نقطة");
        return `<div class="points-plot-day" title="${esc(label)}"><div class="points-plot-track"><i data-kind="${kind}" style="--points-height:${(points || 0) / top * 100}%"></i></div>` +
          `<span class="points-plot-tick">${showDay ? fmt(Number(day.slice(-2))) : ""}</span></div>`;
      }).join("");
      $("#pointsReportRows").innerHTML = [...days].reverse().map(({day,points}) =>
        `<tr><th scope="row">${day === today ? "اليوم · " : ""}${esc(shortDate(day))}</th><td>${points === null ? "—" : fmt(points)}</td></tr>`).join("");
    }
    $("#pointsReportPeriod").addEventListener("change",renderPointsReport);
    function renderYearHeatmap(){
      const box = $("#yearHeatmap");
      if(!box || !state.user) return;
      const today = todayKey();
      const byDay = {};
      (state.finishedDays || []).forEach(d => { if(d && !d.pctUnverified && d.key) byDay[d.key] = Math.max(Number(byDay[d.key]) || 0, Number(d.pct) || 0); });
      const cells = [];
      for(let i = 364; i >= 0; i--){
        const k = dkAddDays(today, -i);
        const pct = byDay[k];
        const info = dayStatusInfo(k, pct != null ? pct : 0,today);
        let lv = 0;
        if(info.status === "complete") lv = 3;
        else if(info.status === "saved") lv = 2;
        else if(info.status === "jabr" || info.status === "ozr") lv = 4;
        else if(pct != null && pct > 0) lv = 1;
        cells.push(`<span class="hm-cell" data-lv="${lv}" title="${esc(k)}${info.badgeLabel ? " · " + esc(info.badgeLabel) : ""}"></span>`);
      }
      box.innerHTML = `<div class="hm-scroll"><div class="hm-grid">${cells.join("")}</div></div><p class="hint" style="margin:.4rem 0 0">بلا تسجيل · بداية · محفوظ · كامل · جبر/عذر</p>`;
    }
    $("#treeMonth").addEventListener("change", renderMonthlyTree);
    $("#monthlyTreeWrap").addEventListener("click", e => {
      const branch = e.target.closest("[data-tree-day]");
      if(branch) showDayReview(branch.dataset.treeDay);
    });
    $("#monthlyTreeWrap").addEventListener("keydown", e => {
      const branch = e.target.closest("[data-tree-day]");
      if(!branch || (e.key !== "Enter" && e.key !== " ")) return;
      e.preventDefault();
      showDayReview(branch.dataset.treeDay);
    });
    $("#saveTreeImage").addEventListener("click", async e => {
      const button = e.currentTarget, source = $("#monthlyTreeWrap svg");
      if(!source) return;
      const month = $("#treeMonth").value;
      button.disabled = true;
      try{
        const {exportTreePng} = await loadLazyModule("media-export.js");
        const png = await exportTreePng(source);
        downloadBlob(png, "alwird-tree-" + month + ".png");
      }catch(e){
        toast("تعذّر حفظ صورة الشجرة. جرّب تاني بعد تحميلها.");
      }finally{
        button.disabled = false;
      }
    });
    $("#reportPeriod").addEventListener("change", renderReports);
    $("#reportGoalForm").addEventListener("submit", event => {
      event.preventDefault();
      const focus = cleanReportFocus({key:$("#reportGoalWork").value, days:Number($("#reportGoalDays").value)});
      if(focus && reportFocusWorkChoices().some(item => item.key === focus.key)) saveReportFocus(focus);
    });
    $("#clearReportGoal").addEventListener("click", () => saveReportFocus(null));
    for(const id of ["treeMonthDetails","reportLogDetails","reportWeekDetails","reportPrayerDetails","reportYearCalendar","pointsReportCard","reportDhikrDetails","singleWorkDetails","singleWorkDaysDetails","compareWorkDetails","reportWeekAverages"]){
      $("#" + id).addEventListener("toggle", event => {
        if(event.currentTarget.open && $("#page-reports").classList.contains("active")) renderReports();
      });
    }
    ["singleWorkSelect","singleReportFrom","singleReportTo","compareFromA","compareToA","compareFromB","compareToB"].forEach(id => $("#"+id).addEventListener("change", renderReports));
    document.addEventListener("click", event => {
      const button=event.target.closest("[data-report-day]");
      if(button) showDayReview(button.dataset.reportDay);
    });
    $("#openCalculationGuide").addEventListener("click", () => $("#calculationGuideModal").showModal());
    $("#calculationGuideClose").addEventListener("click", () => $("#calculationGuideModal").close());
    $("#openAboutPage").addEventListener("click", () => {
      document.querySelectorAll("section.page").forEach(page=>page.classList.toggle("active",page.id==="page-about"));
      document.documentElement.scrollTop=0;document.body.scrollTop=0;window.scrollTo(0,0);
    });
    $("#aboutBack").addEventListener("click", () => openSettingsSection("settingsTabData"));

    /* ---------- إحصائيات الذكر العددي: يومي / شهري / سنوي ----------
       بيتسجل لكل يوم عدد الاستغفار والصلاة على النبي والذكر الليلي في state.dhikrLog
       (مفتاح اليوم → الأعداد). التسجيل بيبدأ من أول يوم اتفتح فيه التطبيق بهذا الإصدار. */
    const DHIKR_SERIES = [["istighfar", "الاستغفار"], ["salat", "الصلاة على النبي ﷺ"], ["night", "الذكر الليلي (أسماء الله)"]];
    function logDhikr(day){
      if(!state.dhikrLog || typeof state.dhikrLog !== "object") state.dhikrLog = {};
      day = day || state._loadedDay || todayKey();
      const e = {night: Number(state.night.today) || 0};
      state.counters.forEach(c => { e[c.id] = Number(c.count) || 0; });
      const prior = state.dhikrLog[day];
      const tracked = {...prior?.tracked};
      for(const [id] of DHIKR_SERIES){
        if(prior?.[id] > 0 || e[id] > 0) tracked[id] = true;
      }
      if(Object.keys(tracked).length) e.tracked = tracked;
      state.dhikrLog[day] = e;
    }
    function dkParse(k){ const p = k.split("-"); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
    function dkDaysBetween(a, b){ return Math.round((dkParse(b) - dkParse(a)) / 86400000); }
    function dkSum(prefix, id){
      let t = 0; const L = state.dhikrLog || {};
      Object.keys(L).forEach(k => { if(k.indexOf(prefix) === 0) t += Number(L[k][id]) || 0; });
      return t;
    }
    function dkDay(k, id){ const e = (state.dhikrLog || {})[k]; return e ? (Number(e[id]) || 0) : 0; }
    function dkAddDays(k, n){ const d = dkParse(k); d.setDate(d.getDate() + n); return dayKey(d); }
    function reportDateRange(period, end, offset = 0){
      const day = dkParse(end);
      if(period === "daily"){
        const start = dkAddDays(end, -offset);
        return {start, end:start};
      }
      if(period === "weekly"){
        const weekStart = dkAddDays(end, -((day.getDay() + 1) % 7));
        return {start:dkAddDays(weekStart, -offset * 7), end:dkAddDays(end, -offset * 7)};
      }
      const year = day.getFullYear(), month = day.getMonth();
      const start = period === "yearly" ? new Date(year - offset, 0, 1) : new Date(year, month - offset, 1);
      const endMonth = period === "yearly" ? new Date(year - offset, month + 1, 0) : new Date(year, month - offset + 1, 0);
      const last = new Date(endMonth.getFullYear(), endMonth.getMonth(), Math.min(day.getDate(), endMonth.getDate()));
      return {start:dayKey(start), end:dayKey(last)};
    }
    function reportRangeLabel({start, end}){
      const format = k => dkParse(k).toLocaleDateString("ar-EG", {day:"numeric", month:"short", year:"numeric"});
      return start === end ? format(start) : format(start) + " – " + format(end);
    }
    function monthlyTrendModel(summary, completeMonth = false){
      const rows = [];
      const last = completeMonth ? summary.end : dkAddDays(summary.end,-1);
      for(let start = summary.start; start <= last;){
        const weekEnd = dkAddDays(reportDateRange("weekly", start).start,6);
        const end = weekEnd < last ? weekEnd : last;
        const days = dkDaysBetween(start,end) + 1;
        let count = 0, sum = 0;
        for(let day = start; day <= end; day = dkAddDays(day,1)){
          const value = summary.recorded[day];
          if(!Number.isFinite(value)) continue;
          count++;
          sum += value;
        }
        rows.push({start,end,days,count,average:count ? Math.round(sum/count) : null});
        start = dkAddDays(end,1);
      }
      return rows;
    }
    function renderMonthlyTrend(summary, body = $("#monthlyTrendBody"), completeMonth = false){
      const rows = monthlyTrendModel(summary, completeMonth);
      if(!rows.length){
        body.innerHTML = '<p class="hint">تطوّر الشهر بيظهر بعد انتهاء أول يوم منه.</p>';
        return;
      }
      body.innerHTML = '<p class="hint">متوسط الإنجاز في الأيام المكتملة اللي اتسجّلت. كل صف يجمع أيام الأسبوع من السبت للجمعة داخل الشهر.</p>' +
        '<ul class="monthly-trend-list" role="list">' + rows.map(row => {
          const value = row.average === null ? "مفيش بيانات" : fmt(row.average) + "٪";
          const bar = row.average === null ? "" : '<div class="progress" aria-hidden="true"><i style="width:' + row.average + '%"></i></div>';
          return `<li class="monthly-trend-row">
            <div class="rowflex"><span>${reportRangeLabel(row)}</span><strong>${value}</strong></div>
            ${bar}<p class="hint">${fmt(row.count)} من ${fmt(row.days)} أيام مسجّلة</p>
          </li>`;
        }).join("") + '</ul>';
    }
    function renderAnnualReview(){
      if(!state.user || !$("#annualReviewCard").open) return;
      const today = todayKey(), range = reportDateRange("yearly",today);
      const year = today.slice(0,4);
      const days = Object.fromEntries(state.finishedDays.filter(d => !d.pctUnverified && d.key >= range.start && d.key <= today).map(d => [d.key,d.pct]));
      const live = progressParts().pct;
      if(live > 0) days[today] = live;
      const months = {}, moods = {};
      let run = 0, longest = 0;
      for(let day = range.start; day <= today; day = dkAddDays(day,1)){
        const month = day.slice(0,7);
        if(Object.hasOwn(days,day)) (months[month] ||= []).push(days[day]);
        if(gamDayCounted(day,days,live)) longest = Math.max(longest,++run);
        else if(!isStreakProtected(day,state.gam)) run = 0;
        const mood = state.moodLog[day]?.mood;
        if(secOn("mood") && MOOD_MAP[mood]) moods[mood] = (moods[mood] || 0) + 1;
      }
      const rank = Object.entries(months).map(([month,values]) =>
        ({month, average:values.reduce((a,b)=>a+b,0)/values.length, days:values.length})
      ).sort((a,b)=>b.average-a.average || b.days-a.days);
      const best = rank[0], mood = Object.entries(moods).sort((a,b)=>b[1]-a[1])[0];
      const dhikr = DHIKR_SERIES.reduce((sum,[id])=>sum+dhikrPeriodTotals(state.dhikrLog,id,range).total,0);
      const rows = [
        ["إجمالي الذكر",fmt(dhikr)],
        ["الختمات المؤرخة",fmt(Number(state.quran.khatmasByYear?.[year]) || 0)],
        ["أطول سلسلة",fmt(longest) + " يوم"],
        ["أعلى شهر في متوسط الإنجاز",best ? dkParse(best.month + "-01").toLocaleDateString("ar-EG",{month:"long"}) + " · " +
          fmt(Math.round(best.average)) + "٪ من " + fmt(best.days) + " أيام مسجّلة" : "—"]
      ];
      if(mood) rows.push(["أكثر حال قلب مسجّل",MOOD_MAP[mood[0]].label]);
      $("#annualReview").innerHTML = `<p class="hint">${reportRangeLabel(range)}</p><div class="week-grid">${rows.map(([label,value])=>
        `<div class="wk"><span class="wkl">${label}</span><span class="wkv">${value}</span></div>`
      ).join("")}</div><p class="hint">الختمات القديمة محفوظة في إجمالي الختمات. التقرير السنوي يحسب الختمات اللي لها تاريخ.</p>`;
    }
    $("#annualReviewCard").addEventListener("toggle",renderAnnualReview);
    function recordedDhikr(entry, id){
      const n = entry?.[id];
      return Number.isFinite(n) && (n > 0 || entry.tracked?.[id] === true) ? Math.max(0, n) : null;
    }
    function dhikrPeriodTotals(log, id, range){
      let total = 0, days = 0;
      for(const [key, entry] of Object.entries(log)){
        if(key < range.start || key > range.end) continue;
        const value = recordedDhikr(entry, id);
        if(value === null) continue;
        total += value;
        days++;
      }
      return {total, days, avg:days ? total / days : null};
    }
    function renderDhikrStats(){
      const box = $("#dhikrStats");
      if(!box || !state.user) return;
      const period = $("#dhikrPeriod").value, field = $("#dhikrMonth"), today = todayKey();
      const month = today.slice(0,7);
      field.max = month;
      const selected = /^\d{4}-\d{2}$/.test(field.value) && field.value <= month ? field.value : month;
      if(field.value !== selected) field.value = selected;
      $("#dhikrMonthField").hidden = period !== "monthly";
      const monthEnd = selected === month ? today : dkAddDays(dayKey(new Date(dkParse(selected + "-01").getFullYear(), dkParse(selected + "-01").getMonth() + 1, 1)), -1);
      const end = period === "monthly" ? monthEnd : today;
      const range = reportDateRange(period, end);
      const previous = reportDateRange(period, end, 1);
      const matched = {...range, end:dkAddDays(range.start, Math.min(dkDaysBetween(range.start, range.end), dkDaysBetween(previous.start, previous.end)))};
      const log = state.dhikrLog || {};
      const number = n => n == null ? "—" : fmt(Math.round(n * 10) / 10);
      const titles = {daily:"اليوم حتى الآن",weekly:"الأسبوع حتى الآن",monthly:"الشهر المختار",yearly:"السنة حتى الآن"};
      const fullDay = k => dkParse(k).toLocaleDateString("ar-EG", {weekday:"short", day:"numeric", month:"short"});
      box.innerHTML = `<p class="hint">${titles[period]} · ${reportRangeLabel(range)}</p>` +
        (period === "monthly" ? `<button type="button" class="btn ghost small" data-open-tree="${selected}">افتح شجرة الشهر</button>` : "") +
        DHIKR_SERIES.map(([id, label]) => {
          const stats = dhikrPeriodTotals(log, id, range);
          const prior = dhikrPeriodTotals(log, id, previous);
          const current = dhikrPeriodTotals(log, id, matched);
          const target = id === "night" ? state.night.target : state.counters.find(c => c.id === id)?.target;
          let detail = "";
          if(period === "daily"){
            detail = `<span class="hint">${target > 0 ? "الهدف " + fmt(target) : ""}</span>`;
          }else if(period === "yearly"){
            const year = dkParse(end).getFullYear();
            detail = `<details><summary>الشهور</summary>${Array.from({length:dkParse(end).getMonth()+1}, (_,i) => {
              const start = dayKey(new Date(year,i,1)), last = dayKey(new Date(year,i+1,0));
              const m = dhikrPeriodTotals(log,id,{start,end:last < end ? last : end});
              return `<div class="rowflex"><button type="button" class="btn ghost small" data-dhikr-month="${start.slice(0,7)}">${dkParse(start).toLocaleDateString("ar-EG",{month:"long"})}</button><b>${number(m.days ? m.total : null)}</b></div>`;
            }).join("")}</details>`;
          }else{
            detail = `<details><summary>الأيام</summary>${Array.from({length:dkDaysBetween(range.start,range.end)+1},(_,i)=>{
              const day=dkAddDays(range.start,i);
              return `<div class="rowflex"><span>${fullDay(day)}</span><b>${number(recordedDhikr(log[day],id))}</b></div>`;
            }).join("")}</details>`;
          }
          const comparison = period !== "daily" && prior.days && current.days
            ? `<p class="hint">الفترة المقابلة: ${number(current.total)} من ${fmt(current.days)} أيام مسجّلة · سابقًا ${number(prior.total)} من ${fmt(prior.days)} أيام (${reportRangeLabel(previous)})</p>`
            : "";
          return `<div class="deed" tabindex="-1" id="details-${id}"><b>${label}</b><div class="rowflex"><b>${number(stats.days ? stats.total : null)}</b>${period !== "daily" ? `<span class="hint">متوسط ${number(stats.avg)} في اليوم · ${fmt(stats.days)} أيام مسجّلة</span>` : ""}</div>${comparison}${detail}</div>`;
        }).join("") + '<p class="hint">الشرطة تعني إن العدد غير معروف. بعض الأصفار القديمة كانت تُكتب تلقائيًا، فبتظهر كبيانات غير مؤكدة.</p>';
    }
    $("#dhikrPeriod").addEventListener("change", renderDhikrStats);
    $("#dhikrMonth").addEventListener("change", renderDhikrStats);
    $("#dhikrStats").addEventListener("click", e => {
      const tree = e.target.closest("[data-open-tree]");
      if(tree){
        $("#treeMonth").value = tree.dataset.openTree;
        selectReportTab($("#reportTabHistory"));
        $("#treeMonth").focus();
        return;
      }
      const button = e.target.closest("[data-dhikr-month]");
      if(!button) return;
      $("#dhikrMonth").value = button.dataset.dhikrMonth;
      $("#dhikrPeriod").value = "monthly";
      renderDhikrStats();
    });

    /* ---------- religious occasions ---------- */
    const HIJRI_OCCASION_MONTHS = ["المحرّم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة",
      "رجب","شعبان","رمضان","شوّال","ذو القعدة","ذو الحجة"];
    const RELIGIOUS_OCCASIONS = [
      {id:"hijri-year", name:"رأس السنة الهجرية", month:1, day:1},
      {id:"ashura", name:"يوم عاشوراء", month:1, day:10},
      {id:"mawlid-nabawi", name:"المولد النبوي الشريف", month:3, day:12},
      {id:"isra", name:"ليلة الإسراء والمعراج", month:7, day:27, night:true},
      {id:"nisf-shaban", name:"ليلة النصف من شعبان", month:8, day:15, night:true},
      {id:"laylat-qadr", name:"ليلة القدر (الليالي الوترية)", month:9, days:[21,23,25,27,29], night:true}
    ];
    const MAWLID_DIRECTORY = [
      {name:"مولد السيدة زينب (رئيسة الدواوين)", duration:7, calendar:"hijri", month:7},
      {name:"مولد سيدنا الإمام الحسين (ولي النعم)", duration:7, calendar:"hijri", month:4},
      {name:"مولد سيدي أحمد البدوي", duration:7, calendar:"gregorian"},
      {name:"مولد سيدي علي نور الدين البيومي", duration:7, calendar:"hijri"},
      {name:"مولد السيدة نفيسة (نفيسة العلوم)", duration:7, calendar:"hijri"},
      {name:"مولد السجاد الإمام علي زين العابدين (طبيب المبتلى والمساكين)", duration:7, calendar:"hijri"},
      {name:"مولد السيدة فاطمة النبوية", duration:7, calendar:"hijri"},
      {name:"مولد السيدة عائشة", duration:7, calendar:"hijri"},
      {name:"مولد السيدة سكينة", duration:7, calendar:"hijri"},
      {name:"مولد سيدي أبو خليل", duration:7, calendar:"hijri"},
      {name:"عيد ميلاد فضيلة الشيخ صالح أبو خليل (أطال الله عمره)", duration:1, calendar:"gregorian"},
      {name:"مولد ستنا نور الصباح", duration:7, calendar:"hijri"}
    ];
    let occasionCalendar;
    function validMawlid(item){
      if(!item || typeof item !== "object" || typeof item.id !== "string" || !/^[\w-]+$/.test(item.id) ||
        typeof item.name !== "string" || !item.name.trim() || item.name.length > 120 || typeof item.show !== "boolean") return false;
      if(item.duration !== undefined && (!Number.isInteger(item.duration) || item.duration < 1 || item.duration > 14)) return false;
      if(item.calendar === "gregorian") return dataDate(item.date);
      return item.calendar === "hijri" && Number.isInteger(item.month) && item.month >= 1 && item.month <= 12 &&
        Number.isInteger(item.day) && item.day >= 1 && item.day <= 30;
    }
    function validOccasionSettings(settings){
      return dataRecord(settings) && Array.isArray(settings.hidden) && settings.hidden.every(id => typeof id === "string") &&
        Array.isArray(settings.mawlids) && settings.mawlids.every(validMawlid) &&
        new Set(settings.mawlids.map(item => item.id)).size === settings.mawlids.length;
    }
    function readOccasionHijriDay(date, adjustment){
      try{
        occasionCalendar ||= new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {month:"numeric", day:"numeric"});
        const adjusted = new Date(date.getFullYear(), date.getMonth(), date.getDate() + adjustment, 12);
        const parts = occasionCalendar.formatToParts(adjusted);
        return {month:Number(parts.find(part => part.type === "month")?.value),
          day:Number(parts.find(part => part.type === "day")?.value)};
      }catch(e){ return {}; }
    }
    function occasionNotices(date, minutes, adjustment, times, settings){
      const afterMaghrib = minutes >= (times.maghrib ?? 1080);
      const beforeFajr = minutes < (times.fajr ?? 240);
      const hijri = readOccasionHijriDay(date, adjustment);
      const night = afterMaghrib ? readOccasionHijriDay(date, adjustment + 1) : beforeFajr ? hijri : {};
      const matches = (item, day) => Array.isArray(item.days) ?
        (item.month === day.month && item.days.includes(day.day)) :
        (item.month === day.month && item.day === day.day);
      const selected = RELIGIOUS_OCCASIONS.filter(item => !settings.hidden.includes(item.id) &&
        matches(item, item.night ? night : hijri));
      const today = dayKey(date);
      const activeMawlids = [];
      for(const item of settings.mawlids){
        if(!item.show) continue;
        const dur = Math.max(1, Number(item.duration) || 1);
        let dayNum = 0;
        if(item.calendar === "gregorian"){
          const [sy, sm, sd] = String(item.date || "").split("-").map(Number);
          const [ty, tm, td] = today.split("-").map(Number);
          const diff = Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(sy, sm - 1, sd)) / 86400000);
          if(diff >= 0 && diff < dur) dayNum = diff + 1;
        } else {
          for(let back = 0; back < dur; back++){
            const h = back === 0 ? hijri : readOccasionHijriDay(new Date(date.getFullYear(), date.getMonth(), date.getDate() - back, 12), adjustment);
            if(h.month === item.month && h.day === item.day){ dayNum = back + 1; break; }
          }
        }
        if(dayNum > 0){
          const suffix = dur > 1 ? (dayNum === dur ? " · الليلة الكبيرة" : ` · اليوم ${fmt(dayNum)} من ${fmt(dur)}`) : "";
          activeMawlids.push({...item, name:item.name + suffix});
        }
      }
      return selected.concat(activeMawlids);
    }
    function renderOccasionBanner(now = new Date(), info = getRamadanInfo(now)){
      const banner = $("#ramadanBanner"), list = $("#occasionBannerNotices");
      const times = getTodayPrayerTimes(now);
      const season = info.isRamadan ?
        {t:"🌙 رمضان مبارك · اليوم " + fmt(info.day) + " من ٣٠", s:info.isLastTen ? "العشر الأواخر" : (info.preview ? "معاينة" : "")} :
        resolveSeasonBanner(now, undefined, times);
      $("#seasonBannerCopy").hidden = !season;
      const title = $("#ramadanBannerText"), sub = $("#ramadanBannerSub");
      if(title.textContent !== (season?.t || "")) title.textContent = season?.t || "";
      if(sub.textContent !== (season?.s || "")) sub.textContent = season?.s || "";
      const wall = cityWallParts(now);
      const date = new Date(wall.year, wall.month - 1, wall.day, 12);
      const minutes = wall.hour * 60 + wall.minute;
      const adjustment = Number(state.prayerPrefs?.hijriAdjust) || 0;
      const notices = occasionNotices(date, minutes, adjustment, times, state.occasions);
      const names = notices.map(item => item.name);
      if(list.children.length !== names.length || names.some((name, i) => list.children[i].textContent !== name)){
        list.replaceChildren(...names.map(name => {
          const line = document.createElement("li");
          line.textContent = name;
          return line;
        }));
      }
      list.hidden = !names.length;
      banner.classList.toggle("hidden", list.hidden && $("#seasonBannerCopy").hidden);
    }
    function renderOccasionSettings(){
      const settings = state.occasions;
      $("#religiousOccasions").querySelectorAll("input").forEach(input => {
        input.checked = !settings.hidden.includes(input.value);
      });
      $("#mawlidList").innerHTML = settings.mawlids.length ? settings.mawlids.map(item => {
        const dur = Math.max(1, Number(item.duration) || 1);
        const durTxt = dur > 1 ? ` · مدة ${fmt(dur)} أيام` : "";
        const date = item.calendar === "hijri" ?
          fmt(item.day) + " " + HIJRI_OCCASION_MONTHS[item.month - 1] + " · كل سنة هجرية" + durTxt :
          dkParse(item.date).toLocaleDateString("ar-EG", {calendar:"gregory", day:"numeric", month:"long", year:"numeric"}) + durTxt;
        return `<div class="list-item mawlid-item">
          <div><span class="dname">${esc(item.name)}</span><span class="dmeta">${esc(date)}${item.show ? " · هيظهر في البانر" : ""}</span></div>
          <div class="rowflex">
            <button class="btn ghost small" type="button" data-mawlid-edit="${item.id}" aria-label="تعديل ${esc(item.name)}">تعديل</button>
            <button class="btn ghost small" type="button" data-mawlid-remove="${item.id}" aria-label="حذف ${esc(item.name)}">حذف</button>
          </div></div>`;
      }).join("") : '<p class="hint">لسه ما سجّلتش موالد.</p>';
    }
    function saveOccasionSettings(settings){
      const previous = state.occasions;
      state.occasions = settings;
      if(!saveData()){
        state.occasions = previous;
        renderOccasionSettings();
        toast("ما قدرناش نحفظ التغيير.");
        return false;
      }
      renderOccasionSettings();
      renderOccasionBanner();
      return true;
    }
    function showMawlidDateFields(){
      const hijri = $("#mawlidCalendar").value === "hijri";
      $("#mawlidGregorianField").hidden = hijri;
      $("#mawlidDate").disabled = hijri;
      $("#mawlidHijriFields").hidden = !hijri;
      $("#mawlidMonth").disabled = !hijri;
      $("#mawlidDay").disabled = !hijri;
    }
    function resetMawlidForm(){
      const form = $("#mawlidForm");
      form.reset();
      delete form.dataset.editId;
      $("#mawlidSubmit").textContent = "إضافة المولد";
      $("#mawlidCancel").hidden = true;
      showMawlidDateFields();
    }
    $("#religiousOccasions").innerHTML = RELIGIOUS_OCCASIONS.map(item => {
      const when = Array.isArray(item.days) ? item.days.map(fmt).join("، ") + " " + HIJRI_OCCASION_MONTHS[item.month - 1] : fmt(item.day) + " " + HIJRI_OCCASION_MONTHS[item.month - 1];
      return `<label class="occasion-choice">
        <input type="checkbox" value="${item.id}" checked />
        <span>${item.name} <small class="hint">${when}</small></span>
      </label>`;
    }).join("");
    if($("#mawlidPresetChips")){
      $("#mawlidPresetChips").innerHTML = MAWLID_DIRECTORY.map((m, idx) =>
        `<button type="button" class="user-chip" data-mawlid-preset="${idx}">${esc(m.name)}</button>`).join("");
      $("#mawlidPresetChips").addEventListener("click", e => {
        const btn = e.target.closest("[data-mawlid-preset]");
        if(!btn) return;
        const preset = MAWLID_DIRECTORY[Number(btn.dataset.mawlidPreset)];
        if(!preset) return;
        resetMawlidForm();
        $("#mawlidName").value = preset.name;
        $("#mawlidCalendar").value = preset.calendar || "hijri";
        if($("#mawlidDuration")) $("#mawlidDuration").value = String(preset.duration || 7);
        showMawlidDateFields();
        if(preset.calendar === "hijri" && preset.month) $("#mawlidMonth").value = String(preset.month);
        (preset.calendar === "hijri" ? $("#mawlidDay") : $("#mawlidDate")).focus();
      });
    }
    $("#mawlidMonth").innerHTML = HIJRI_OCCASION_MONTHS.map((month, i) =>
      `<option value="${i + 1}">${month}</option>`).join("");
    $("#religiousOccasions").addEventListener("change", () => {
      if(!state.user) return;
      const hidden = Array.from($("#religiousOccasions").querySelectorAll("input:not(:checked)"), input => input.value);
      saveOccasionSettings({...state.occasions, hidden});
    });
    $("#mawlidCalendar").addEventListener("change", showMawlidDateFields);
    $("#mawlidCancel").addEventListener("click", () => { resetMawlidForm(); $("#mawlidName").focus(); });
    $("#mawlidForm").addEventListener("submit", event => {
      event.preventDefault();
      if(!state.user) return;
      const form = event.currentTarget, editId = form.dataset.editId;
      const calendar = $("#mawlidCalendar").value;
      const duration = Math.max(1, Number($("#mawlidDuration")?.value) || 1);
      const item = {
        id:editId || agendaId(), name:$("#mawlidName").value.trim(), calendar, show:$("#mawlidShow").checked,
        ...(duration > 1 ? {duration} : {}),
        ...(calendar === "hijri" ? {month:Number($("#mawlidMonth").value), day:Number($("#mawlidDay").value)} :
          {date:$("#mawlidDate").value})
      };
      if(!validMawlid(item)){ toast("اكتب اسم المولد واختار تاريخ صحيح."); return; }
      const previous = state.occasions.mawlids;
      const mawlids = editId ? previous.map(entry => entry.id === editId ? item : entry) : [...previous, item];
      if(saveOccasionSettings({...state.occasions, mawlids})){
        resetMawlidForm();
        $("#mawlidName").focus();
        toast(editId ? "اتحفظ تعديل المولد" : "اتسجّل المولد");
      }
    });
    $("#mawlidList").addEventListener("click", event => {
      const button = event.target.closest("[data-mawlid-edit],[data-mawlid-remove]");
      if(!button || !state.user) return;
      const item = state.occasions.mawlids.find(entry => entry.id === (button.dataset.mawlidEdit || button.dataset.mawlidRemove));
      if(!item) return;
      const form = $("#mawlidForm");
      if(button.dataset.mawlidRemove){
        if(window.confirm("تحذف مولد «" + item.name + "» من أجندتك؟") &&
          saveOccasionSettings({...state.occasions, mawlids:state.occasions.mawlids.filter(entry => entry.id !== item.id)})){
          if(form.dataset.editId === item.id) resetMawlidForm();
          $("#mawlidName").focus();
        }
        return;
      }
      resetMawlidForm();
      form.dataset.editId = item.id;
      $("#mawlidName").value = item.name;
      $("#mawlidCalendar").value = item.calendar;
      if($("#mawlidDuration")) $("#mawlidDuration").value = String(item.duration || 1);
      $("#mawlidDate").value = item.date || "";
      $("#mawlidMonth").value = item.month || 1;
      $("#mawlidDay").value = item.day || "";
      $("#mawlidShow").checked = item.show;
      $("#mawlidSubmit").textContent = "حفظ التعديل";
      $("#mawlidCancel").hidden = false;
      showMawlidDateFields();
      $("#mawlidName").focus();
    });

    /* ---------- personal agenda ---------- */
    let agendaUndo = null;
    function agendaId(){ return "a" + Date.now().toString(36) + Math.random().toString(36).slice(2); }
    function renderAgenda(){
      renderOccasionSettings();
      if(agendaUndo && (agendaUndo.list !== state.agenda || agendaUndo.userId !== state.userId)) agendaUndo = null;
      $("#agendaUndoRow").hidden = !agendaUndo;
      const box = $("#agendaList");
      if(!state.agenda.length){ box.innerHTML = '<p class="hint">أجندتك لسه فاضية.</p>'; return; }
      const snap = state.agenda.slice();
      loadLazyModule("agenda-view.js").then(({buildAgendaListHTML}) => {
        if($("#agendaList")) $("#agendaList").innerHTML = buildAgendaListHTML(state.agenda, esc);
      }).catch(() => {
        box.innerHTML = snap.map((a, i) =>
          `<div class="list-item"><span style="font-size:1rem;flex:none">📌</span><div style="flex:1 1 auto;min-width:0"><span class="dname">${esc(a.title)}</span><span class="dmeta">${esc(a.date || "بدون تاريخ")} ${esc(a.time || "")}${a.note ? " — " + esc(a.note) : ""}</span></div>` +
          `<button class="iconbtn" type="button" data-agenda-del="${i}" aria-label="حذف موعد ${esc(a.title)}">🗑</button></div>`).join("");
      });
    }
    $("#agendaForm").addEventListener("submit", e => {
      e.preventDefault();
      const title = $("#agTitle").value.trim();
      if(!title){ $("#agTitle").focus(); return; }
      state.agenda.push({id:agendaId(), title, date:$("#agDate").value, time:$("#agTime").value, note:$("#agNote").value.trim()});
      e.target.reset(); renderAgenda(); addNotif("عنصر جديد في أجندتك", "تمت إضافة عنصر إلى أجندتك الشخصية.", "agenda"); saveData();
    });
    document.addEventListener("click", e => {
      const d = e.target.closest("[data-agenda-del]");
      if(!d) return;
      const index = Number(d.dataset.agendaDel);
      const item = state.agenda[index];
      if(!item) return;
      state.agenda.splice(index, 1);
      if(!saveData()){
        state.agenda.splice(index, 0, item);
        toast("ما قدرناش نحفظ الحذف.");
        return;
      }
      agendaUndo = {item,index,list:state.agenda,userId:state.userId};
      renderAgenda();
      $("#agendaUndo").focus();
    });
    $("#agendaUndo").addEventListener("click", () => {
      if(!agendaUndo || agendaUndo.list !== state.agenda || agendaUndo.userId !== state.userId) return;
      const {item,index} = agendaUndo;
      state.agenda.splice(index, 0, item);
      if(!saveData()){
        state.agenda.splice(index, 1);
        toast("ما قدرناش نرجّع الموعد.");
        return;
      }
      agendaUndo = null;
      renderAgenda();
      $("#agTitle").focus();
      toast("اترجّع الموعد");
    });

    /* ---------- الحسابات على هذا الهاتف (الإعدادات) ---------- */
    function renderAccounts(){
      const box = $("#accountsList");
      if(!box) return;
      box.innerHTML = usersIndex.users.map(u => {
        const cur = u.id === state.userId;
        return `<div class="acct-row">
          <span class="avatar">${esc(u.name.charAt(0))}</span>
          <span class="aname">${esc(u.name)}${cur ? ' <span class="cur">— حسابك الحالي</span>' : ""}</span>
          ${cur ? "" : `<button class="btn ghost small" type="button" data-acct-switch="${u.id}">تبديل لهذا الحساب</button>`}
          <button class="btn ghost small" type="button" data-acct-del="${u.id}" style="color:var(--danger);border-color:var(--danger)">حذف</button>
        </div>`;
      }).join("") || '<p class="hint">مفيش حسابات لسه.</p>';
    }
    document.addEventListener("click", e => {
      const sw = e.target.closest("[data-acct-switch]");
      if(sw){
        const rec = usersIndex.users.find(u => u.id === sw.dataset.acctSwitch);
        if(rec) logoutToLogin(rec.name);
        return;
      }
      const del = e.target.closest("[data-acct-del]");
      if(del){
        if(del.dataset.armed !== "1"){
          del.dataset.armed = "1";
          del.textContent = "متأكد؟ دوس تاني لحذف الحساب وبياناته";
          setTimeout(() => { if(del.isConnected){ del.dataset.armed = ""; del.textContent = "حذف"; } }, 5000);
          return;
        }
        const rec = usersIndex.users.find(u => u.id === del.dataset.acctDel);
        if(!rec) return;
        const wasCurrent = rec.id === state.userId;
        if(wasCurrent && !profileHasCurrentStorage()) return;
        const before = {...usersIndex};
        usersIndex.users = usersIndex.users.filter(u => u.id !== rec.id);
        if(usersIndex.lastUserId === rec.id) usersIndex.lastUserId = usersIndex.users.length ? usersIndex.users[0].id : null;
        if(wasCurrent){ usersIndex.sessionUserId = null; }
        if(!saveUsersIndex()){
          usersIndex = before;
          toast("ما قدرناش نحذف الحساب. حدّث الصفحة لو مفتوحة في نافذة تانية.");
          return;
        }
        try{ localStorage.removeItem(userStorageKey(rec.id)); }
        catch(err){
          usersIndex = before;
          saveUsersIndex();
          toast("ما قدرناش نحذف البيانات من مساحة التخزين.");
          return;
        }
        toast("اتمسح حساب «" + rec.name + "» وبياناته من الموبايل ده");
        if(wasCurrent){ state.user = null; state.userId = null; logoutToLogin(""); }
        else { renderAccounts(); renderSavedUsers(); }
      }
    });
    $("#changePassForm").addEventListener("submit", async e => {
      e.preventDefault();
      const rec = currentUserRec();
      const err = $("#cpErr");
      if(!rec){ err.textContent = "لا يوجد حساب حالي."; return; }
      try{
        if(!(await matchesLock(rec, $("#cpCurrent").value))){ err.textContent = "رمز القفل الحالي غير صحيح."; return; }
      }catch(e){ err.textContent = "تعذّر التحقق من رمز القفل."; return; }
      const np = $("#cpNew").value, cf = $("#cpConfirm").value;
      if(np && np.length < 4){ err.textContent = "رمز القفل الجديد لازم تكون ٤ أحرف أو أرقام على الأقل."; return; }
      if(np !== cf){ err.textContent = "تأكيد رمز القفل الجديد مش مطابق لها."; return; }
      const previous = rec.lock;
      try{ rec.lock = await makeLock(np); }
      catch(e){ err.textContent = "تعذّر إعداد الرمز. افتح التطبيق من رابط HTTPS."; return; }
      if(!saveUsersIndex()){
        rec.lock = previous;
        err.textContent = "ما قدرناش نحفظ رمز القفل. حدّث الصفحة لو مفتوحة في نافذة تانية.";
        return;
      }
      e.target.reset();
      err.textContent = "";
      toast("تم تغيير رمز قفلك ✓ — من دلوقتي ادخل برمز القفل الجديد");
    });
    $("#addAccountForm").addEventListener("submit", async e => {
      e.preventDefault();
      const r = await createUserRec($("#aaName").value, $("#aaPass").value);
      if(r.error){ $("#aaErr").textContent = r.error; return; }
      $("#aaErr").textContent = "";
      e.target.reset();
      enterUser(r.rec);
      toast("تم إنشاء الحساب الجديد «" + r.rec.name + "» والتبديل إليه ✓");
    });

    /* ---------- notification settings ---------- */
    function renderNotifSettings(){
      const cats = [["dhikr","الأذكار والأوراد"],["deeds","الأعمال المضافة والعادات"],["agenda","أجندتي الشخصية"],["seasons","المواسم وليلة الجمعة وغُرّة الشهر"]];
      $("#notifCats").innerHTML = cats.map(([k, label]) =>
        `<div class="switch-row"><label><input type="checkbox" data-notif-cat="${k}" ${state.notifSettings.cats[k] !== false ? "checked" : ""} /> ${label}</label></div>`).join("");
      $$('input[name="notifChannel"]').forEach(r => r.checked = r.value === state.notifSettings.channel);
      const nr = $("#notifReminders");
      if(nr) nr.checked = !!state.notifSettings.reminders;
      const ward = state.notifSettings.wardReminder;
      $("#wardReminderEnabled").checked = ward?.enabled === true;
      $("#wardReminderKind").value = WARD_KEYS.includes(ward?.kind) ? ward.kind : "morning";
      $("#wardReminderTime").value = validReminderTime(ward?.time) ? ward.time : "08:00";
    }
    document.addEventListener("change", e => {
      if(e.target.id === "dayStartMode"){ setDayStartMode(e.target.value); return; }
      if(e.target.id === "dayStartHour"){ setDayStart(Number(e.target.value)); return; }
      if(e.target.id === "notifReminders"){
        state.notifSettings.reminders = !!e.target.checked;
        toast(e.target.checked ? "التذكيرات شغالة طول ما التطبيق مفتوح" : "التذكيرات المجدولة مقفولة");
        saveData();
        return;
      }
      if(e.target.name === "notifChannel"){
        state.notifSettings.channel = e.target.value;
        if(e.target.value === "browser" && "Notification" in window && Notification.permission === "default"){
          Notification.requestPermission()?.catch(() => {});
        }
        toast("تم حفظ طريقة التنبيه"); saveData();
      }
      const c = e.target.closest("[data-notif-cat]");
      if(c){ state.notifSettings.cats[c.dataset.notifCat] = c.checked; saveData(); }
    });
    $("#testNotifBtn").addEventListener("click", () => addNotif("تنبيه تجريبي", "ده تنبيه تجريبي حسب طريقة التنبيه اللي اخترتها.", "test"));

    function validReminderTime(time){
      return /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time);
    }
    $("#wardReminderForm").addEventListener("submit", event => {
      event.preventDefault();
      if(!state.user) return;
      const time = $("#wardReminderTime").value;
      const kind = $("#wardReminderKind").value;
      if(!validReminderTime(time) || !WARD_KEYS.includes(kind)) return;
      const previous = state.notifSettings.wardReminder;
      state.notifSettings.wardReminder = {enabled:$("#wardReminderEnabled").checked, kind, time, sentDay:previous?.sentDay || ""};
      if(!saveData()){
        state.notifSettings.wardReminder = previous;
        toast("ما قدرناش نحفظ التذكير.");
        return;
      }
      toast("اتحفظ تذكير الورد");
      checkWardReminder();
    });
    function checkWardReminder(now = new Date()){
      if(!state.user || document.visibilityState !== "visible") return;
      const day = todayKey(now);
      const r = state.notifSettings.wardReminder;
      if(state._loadedDay !== day || r?.enabled !== true || r.sentDay === day || !validReminderTime(r.time)
        || !WARD_KEYS.includes(r.kind) || !wardEnabled(r.kind) || wardDayStatus(day, r.kind) === "done") return;
      if(r.kind === "quran" && isOzrActive(day)) return;
      const [hour, minute] = r.time.split(":").map(Number);
      const due = dkParse(day);
      if(hour * 60 + minute < dayStartMinutes(due)) due.setDate(due.getDate() + 1);
      due.setHours(hour, minute, 0, 0);
      if(now < due) return;
      const title = "تذكير " + WARD_TITLES[r.kind];
      const previousDay = r.sentDay;
      r.sentDay = day;
      queueNotif(title, "افتح تبويب يومي عشان تبدأ وردك.", now);
      if(!saveData()){
        r.sentDay = previousDay;
        state.notifs.shift();
        return;
      }
      renderNotifs();
      toast(title);
    }
    const REMINDER_WINDOW_MS = 5 * 60 * 1000;
    function checkReminders(now = new Date(), catchUp = false){
      const settings = state.notifSettings;
      if(!state.user || !settings?.reminders || state._loadedDay !== todayKey()) return;
      if(document.visibilityState !== "visible") return;
      const current = now.getTime();
      const day = todayKey(now);
      const pending = [];
      const sent = settings.reminderSent || (settings.reminderSent = {});
      Object.keys(sent).forEach(key => {
        if(!Number.isFinite(sent[key]) || sent[key] < current - 7 * 86400000) delete sent[key];
      });
      let delivered = false;
      const check = (id, time, title, body, cat, agendaDate) => {
        if(settings.cats?.[cat] === false || !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time)) return;
        const baseDay = cat === "agenda" ? agendaDate :
          (Number(time.slice(0,2)) * 60 + Number(time.slice(3,5)) < dayStartMinutes(dkParse(day)) ? dkAddDays(day,1) : day);
        const dueDate = new Date(baseDay + "T" + time + ":00");
        const due = dueDate.getTime();
        if(todayKey(new Date(due)) !== day || due > current || sent[id] === due) return;
        if(catchUp){
          pending.push({id, due, title});
          return;
        }
        if(current - due >= REMINDER_WINDOW_MS) return;
        sent[id] = due;
        delivered = true;
        addNotif(title, body, cat);
      };
      state.counters.filter(c => actOn("c_" + c.id) && c.count < c.target).forEach(c =>
        check("counter:" + c.id, c.time, "تذكير: " + c.name, `ده وقت ${c.name} — هدفك النهارده ${fmt(c.target)}.`, "dhikr"));
      state.custom.filter(d => d.time && (d.type === "count" ? d.count < d.target : !d.done)
        && (d.period !== "weekly" || secOn("weekly")) && (d.period !== "monthly" || secOn("monthly"))).forEach(d =>
        check("deed:" + d.id, d.time, "تذكير: " + d.name, "ده وقت العمل اللي سجّلته في جدولك.", "deeds"));
      state.agenda.filter(a => a && a.time && todayKey(new Date(a.date + "T" + a.time + ":00")) === day).forEach(a => {
        if(!a.id) a.id = agendaId();
        check("agenda:" + a.id, a.time, "موعد في أجندتك: " + a.title, a.note || "ده وقت الموعد اللي سجّلته في أجندتك.", "agenda", a.date);
      });
      if(pending.length){
        for(const entry of pending) sent[entry.id] = entry.due;
        const title = "أعمال مستحقة لسه ما اتسجّلتش";
        const body = pending.map(entry => entry.title.replace(/^تذكير: /,"")).join(" · ");
        addNotif(title, body, "summary");
        toast(title + " · " + body);
      }
      if(settings.cats?.seasons !== false){
        const seasonSent = checkSeasonalReminders(now, day, sent);
        if(seasonSent) delivered = true;
      }
      if(delivered || pending.length) saveData();
    }
    function checkSeasonalReminders(now, day, sent){
      let fired = false;
      const times = getTodayPrayerTimes(now);
      const wall = cityWallParts(now);
      const cityDate = new Date(wall.year, wall.month - 1, wall.day, 12);
      const dow = cityDate.getDay();
      const afterMaghrib = wall.hour * 60 + wall.minute >= (times?.maghrib ?? 1080);
      const season = resolveSeasonBanner(now, undefined, times);
      if(season && season.t && season.t.includes("غُرّة وهلال شهر") && !sent["crescent:" + day]){
        sent["crescent:" + day] = now.getTime();
        addNotif(season.t, "اللهم أهله علينا باليُمن والإيمان والسلامة والإسلام.", "seasons");
        fired = true;
      }
      if(dow === 4 && afterMaghrib && !sent["friday-night:" + day]){
        sent["friday-night:" + day] = now.getTime();
        addNotif("🌿 ليلة الجمعة المباركة", "أكثروا من الصلاة على النبي ﷺ في هذه الليلة المباركة.", "seasons");
        fired = true;
      } else if(dow === 5 && !afterMaghrib && !sent["friday-day:" + day]){
        sent["friday-day:" + day] = now.getTime();
        addNotif("🌿 يوم الجمعة المبارك", "أكثروا من الصلاة على النبي ﷺ ولا تنسَ سورة الكهف.", "seasons");
        fired = true;
      }
      return fired;
    }
    setInterval(() => { checkWardReminder(); checkReminders(); }, 30000);
    window.addEventListener("focus", () => {
      void syncSystemNotifications(true);
      refreshProfilePeriods(); checkWardReminder(); checkReminders(new Date(), true);
    });
    document.addEventListener("visibilitychange", () => {
      if(document.visibilityState === "visible"){
        void syncSystemNotifications(true);
        refreshProfilePeriods();
        checkWardReminder();
        checkReminders(new Date(), true);
        checkBackupReminder();
      }
    });

    /* ---------- settings: images (bundled library + device upload only) ---------- */
    const IMG_SLOTS = [["banner","صورة البانر"],["login","خلفية شاشة الدخول"],["khatam","صورة ختام الصلاة"],["fawatih","صورة الفواتح"],["adhkarMorning","صورة أذكار الصباح"],["adhkarEvening","صورة أذكار المساء"]];
    const imageSlot = $("#imageSlot");
    imageSlot.innerHTML = IMG_SLOTS.map(([key,label]) => `<option value="${key}">${label}</option>`).join("");
    imageSlot.addEventListener("change", renderImageSettings);
    function validProfileImage(value){
      if(typeof value !== "string") return false;
      if(LIBRARY.some(image => image.src === value)) return true;
      const match = /^data:image\/(png|jpe?g|gif|webp|bmp|avif|x-icon|vnd\.microsoft\.icon);base64,([a-z0-9+/]+={0,2})$/i.exec(value);
      if(!match || match[2].length % 4) return false;
      const head = atob(match[2].slice(0, 24));
      switch(match[1].toLowerCase()){
        case "png": return head.startsWith("\x89PNG\r\n\x1a\n");
        case "jpg":
        case "jpeg": return head.startsWith("\xff\xd8\xff");
        case "gif": return /^GIF8[79]a/.test(head);
        case "webp": return head.startsWith("RIFF") && head.slice(8,12) === "WEBP";
        case "bmp": return head.startsWith("BM");
        case "avif": return head.slice(4,8) === "ftyp" && /^(avif|avis)$/.test(head.slice(8,12));
        default: return head.startsWith("\0\0\x01\0");
      }
    }
    function applyImages(){
      const b = $("#bannerImg");
      if(b){
        b.decoding = "async";
        b.src = state.images.banner;
        b.alt = imageAltForSrc(state.images.banner);
      }
      applyLoginBg();
    }
    async function shrinkImageFile(file, maxBytes){
      const mod = await loadLazyModule("media-export.js");
      return mod.shrinkImageFile(file, maxBytes);
    }
    function renderImageSettings(){
      const [key,label] = IMG_SLOTS.find(([id]) => id === imageSlot.value) || IMG_SLOTS[0];
      $("#imageSlotView").innerHTML = `
        <div class="imgset">
          <img class="preview" src="${esc(state.images[key])}" width="160" height="112" alt="${esc(imageAltForSrc(state.images[key], label))}" loading="lazy" decoding="async" />
          <div class="rowflex" style="margin-top:.6rem">
            <span class="upload-wrap btn"><span>📷 رفع صورة من جهازي</span><input type="file" accept="image/*" data-upload="${key}" aria-label="رفع ${label}" /></span>
          </div>
          <h3 style="margin:.6rem 0 0">مكتبة الصور</h3>
          <div class="lib-grid">
            ${LIBRARY.map(l => {
              const selected = state.images[key] === l.src;
              return `<button type="button" class="${selected ? "sel" : ""}" aria-pressed="${selected}" data-lib="${key}:${l.src}" title="${l.label}"><img src="${l.thumb || l.src}" width="80" height="64" loading="lazy" decoding="async" alt="${l.label}" /></button>`;
            }).join("")}
          </div>
        </div>`;
    }
    document.addEventListener("change", async e => {
      const up = e.target.closest("[data-upload]");
      const file = up?.files?.[0];
      if(!file) return;
      const slot = up.dataset.upload;
      const profile = state;
      const maxBytes = (slot === "banner" || slot === "login" ? 66 : 43) * 1024;
      let image;
      try{
        image = await shrinkImageFile(file, maxBytes);
      }catch(e){
        if(profile === state && up.isConnected && up.files[0] === file){
          up.value = "";
          toast("الصورة دي غير مدعومة");
        }
        return;
      }
      if(profile !== state || !up.isConnected || up.files[0] !== file) return;
      up.value = "";
      if(!validProfileImage(image)){
        toast("الصورة ما وصلتش للحجم المناسب. جرّب صورة تانية.");
        return;
      }
      const previous = state.images[slot];
      state.images[slot] = image;
      if(!saveData({keepImages:true})){
        state.images[slot] = previous;
        toast("تعذّر حفظ الصورة");
        return;
      }
      applyImages();
      renderImageSettings();
      toast("تم تعيين الصورة");
    });
    document.addEventListener("click", e => {
      const lib = e.target.closest("[data-lib]");
      if(!lib) return;
      const selection = lib.dataset.lib;
      const [key, src] = selection.split(/:(.+)/).filter(Boolean);
      state.images[key] = src;
      applyImages();
      renderImageSettings();
      $$("#imageSlotView [data-lib]").find(button => button.dataset.lib === selection)?.focus({preventScroll:true});
      toast("تم تعيين الصورة من المكتبة");
      saveData();
    });

    $("#wardFocusChoice").addEventListener("change", event => {
      state.wardPrefs.focus = event.target.value;
      renderWardFocus();
      saveData();
    });
    function renderPersonalFormulaSettings(){
      $("#personalFormulaList").innerHTML = state.personalFormulas.map(f => `
        <div class="deed"><div class="deed-line personal-formula-row">
          <div class="personal-formula-name">
            <span class="dname">${esc(f.name)}</span><span class="dmeta">${PERSONAL_FORMULA_PLACES[f.place]}</span>
          </div>
          <button type="button" class="btn ghost small" data-personal-formula-edit="${esc(f.id)}" aria-label="تعديل ${esc(f.name)}">تعديل</button>
          <button type="button" class="btn ghost small" data-personal-formula-delete="${esc(f.id)}" aria-label="حذف ${esc(f.name)}">حذف</button>
        </div></div>`).join("");
    }
    function resetPersonalFormulaForm(){
      const form = $("#personalFormulaForm");
      form.reset();
      delete form.dataset.editing;
      $("#personalFormulaSave").textContent = "إضافة صيغة";
      $("#personalFormulaCancel").hidden = true;
    }
    function savePersonalFormulas(next, message){
      const previous = state.personalFormulas;
      state.personalFormulas = next;
      const saved = saveData();
      if(!saved) state.personalFormulas = previous;
      renderAdhkar();
      renderCustom();
      renderPersonalFormulaSettings();
      toast(saved ? message : "تعذّر حفظ صيَغك الخاصة");
      return saved;
    }
    $("#personalFormulaForm").addEventListener("submit", e => {
      e.preventDefault();
      const name = $("#personalFormulaName").value.trim();
      const text = $("#personalFormulaText").value.trim();
      const place = $("#personalFormulaPlace").value;
      if(!name || !text || !Object.hasOwn(PERSONAL_FORMULA_PLACES, place)){
        toast("اكتب اسم الصيغة ونصها واختار مكان ظهورها");
        return;
      }
      const editing = e.currentTarget.dataset.editing;
      const next = editing
        ? state.personalFormulas.map(f => f.id === editing ? {id:f.id, name, text, place} : f)
        : [...state.personalFormulas, {id:newPersonalFormulaId(), name, text, place}];
      if(savePersonalFormulas(next, "تم حفظ الصيغة")) resetPersonalFormulaForm();
    });
    $("#personalFormulaCancel").addEventListener("click", () => {
      resetPersonalFormulaForm();
      $("#personalFormulaName").focus();
    });
    $("#personalFormulaClose").addEventListener("click", () => $("#personalFormulaModal").close());
    document.addEventListener("click", e => {
      const button = e.target.closest("[data-personal-formula-read],[data-personal-formula-edit],[data-personal-formula-delete]");
      if(!button) return;
      const {personalFormulaRead:read, personalFormulaEdit:edit, personalFormulaDelete:remove} = button.dataset;
      const formula = state.personalFormulas.find(f => f.id === (read || edit || remove));
      if(!formula) return;
      if(read){
        $("#personalFormulaTitle").textContent = formula.name;
        $("#personalFormulaView").textContent = formula.text;
        $("#personalFormulaModal").showModal();
        $("#personalFormulaView").scrollTop = 0;
      }else if(edit){
        $("#personalFormulaForm").dataset.editing = formula.id;
        $("#personalFormulaName").value = formula.name;
        $("#personalFormulaText").value = formula.text;
        $("#personalFormulaPlace").value = formula.place;
        $("#personalFormulaSave").textContent = "حفظ التعديل";
        $("#personalFormulaCancel").hidden = false;
        $("#personalFormulaName").focus();
      }else if(window.confirm("تحذف صيغة «" + formula.name + "»؟")){
        if(savePersonalFormulas(state.personalFormulas.filter(f => f.id !== formula.id), "تم حذف الصيغة") &&
          $("#personalFormulaForm").dataset.editing === formula.id) resetPersonalFormulaForm();
      }
    });
    function renderSettings(){
      renderBackupStatus();
      $("#moodSettingsLegend").innerHTML = MOOD_STATES.map(m => `<dt>${m.short}</dt><dd>${m.label}</dd>`).join("");
      try{ renderPrayerTimeSettings(); }catch(e){}
      $("#wardFocusChoice").value = state.wardPrefs.focus;
      $("#dailySurah").value = "0";
      renderQuranWardSettings();
      renderImageSettings();
      try{ renderItemSwitches(); }catch(e){}
      renderPersonalFormulaSettings();
    }

    /* ---------- تثبيت التطبيق على الشاشة الرئيسية ---------- */
    function isStandalone(){ return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true; }
    /* Chrome/Android only fires beforeinstallprompt in a real browser tab —
       we keep the event so the button can trigger the genuine install dialog
       instead of doing nothing. In-app browsers (WhatsApp, Muse, Facebook…)
       and iOS Safari never fire it, so there the button opens manual steps. */
    let deferredInstallPrompt = null;
    window.addEventListener("beforeinstallprompt", e => {
      e.preventDefault();
      deferredInstallPrompt = e;
      refreshInstallUI();
    });
    function refreshInstallUI(){
      const installed = isStandalone();
      $$("[data-installed-msg]").forEach(el => el.classList.toggle("hidden", !installed));
      $$("[data-install-btn]").forEach(el => el.classList.toggle("hidden", installed));
    }
    window.addEventListener("appinstalled", () => { deferredInstallPrompt = null; refreshInstallUI(); toast("تم تثبيت التطبيق على موبايلك ✓"); });
    function installContext(){
      const ua = navigator.userAgent || "";
      const inApp = /WhatsApp|FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok/i.test(ua) || (/Android/i.test(ua) && /;\s?wv\)/.test(ua));
      const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      return { inApp, isIOS };
    }
    function installStepsHTML(){
      const ctx = installContext();
      let html = "";
      if(ctx.inApp){
        html += "<p style=\"margin:0 0 .4rem\"><b>⚠ انت فاتح التطبيق من متصفح داخلي (واتساب أو غيره)، والتثبيت مش بيشتغل من هنا.</b></p>"
          + "<ol><li>دوس قائمة <b>⋮</b> اللي فوق واختار <b>«الفتح في المتصفح»</b>، عشان اللينك يفتح في متصفح جهازك نفسه (كروم على أندرويد، أو سفاري على آيفون).</li>"
          + "<li>بعد ما يفتح في المتصفح، دوس زرار <b>«تثبيت التطبيق على الشاشة الرئيسية»</b> تاني، أو كمّل بخطوات التثبيت اللي تحت.</li></ol>";
      }
      if(ctx.isIOS){
        html += "<b>التثبيت من سفاري (آيفون):</b><ol>"
          + "<li>دوس زرار <b>المشاركة</b> (المربع اللي طالع منه سهم لفوق) تحت في سفاري.</li>"
          + "<li>انزل في القائمة واختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li>"
          + "<li>دوس <b>«إضافة»</b> — هتلاقي أيقونة «الورد الخليلي» على شاشتك الرئيسية وتفتح منها على طول.</li></ol>";
      } else {
        html += "<b>التثبيت من كروم (أندرويد):</b><ol>"
          + "<li>دوس قائمة <b>⋮</b> اللي فوق في كروم.</li>"
          + "<li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li>"
          + "<li>دوس <b>«تثبيت»</b> — هتلاقي أيقونة «الورد الخليلي» على شاشتك الرئيسية وتفتح منها على طول.</li></ol>";
      }
      return html;
    }
    document.addEventListener("click", async e => {
      const b = e.target.closest("[data-install-btn]");
      if(!b) return;
      const holder = b.closest(".card, .login-install") || document;
      const box = holder.querySelector("[data-install-steps]");
      const showSteps = () => {
        if(!box) return;
        box.innerHTML = installStepsHTML();
        box.classList.remove("hidden");
        try{ box.scrollIntoView({behavior:"smooth", block:"nearest"}); }catch(err){}
      };
      if(isStandalone()){ refreshInstallUI(); return; }
      if(deferredInstallPrompt){
        try{
          /* the beforeinstallprompt event's own install-dialog method,
             invoked through a bound reference (not the window dialog API) */
          const showInstallDialog = deferredInstallPrompt.prompt.bind(deferredInstallPrompt);
          showInstallDialog();
          const choice = await deferredInstallPrompt.userChoice;
          deferredInstallPrompt = null;
          if(choice && choice.outcome === "accepted"){ toast("جارٍ تثبيت التطبيق على موبايلك ✓"); return; }
        }catch(err){ deferredInstallPrompt = null; }
        showSteps();
        return;
      }
      showSteps();
    });

    /* ---------- نسخة احتياطية: مشاركة وتنزيل واسترجاع ومسح ---------- */
    function backupIntervalSetting(){
      const g = state.gam || {};
      if(typeof g.backupIntervalDays === "number" && [0, 7, 14, 30].includes(g.backupIntervalDays)) return g.backupIntervalDays;
      if(g.backupMonthly === true) return 30;
      if(g.backupMonthly === false) return 0;
      return 7;
    }
    function recordedDaysSinceBackup(){
      const last = state.gam?.lastBackup;
      const days = new Set();
      (state.finishedDays || []).forEach(d => { if(d?.key && Number(d.pct) > 0 && (!dataDate(last) || d.key > last)) days.add(d.key); });
      Object.keys(state.wardHistory || {}).forEach(k => { if(dataDate(k) && (!dataDate(last) || k > last)) days.add(k); });
      return days.size;
    }
    function renderPersistStatus(){
      const el = $("#storagePersistStatus");
      if(!el) return;
      if(!navigator.storage || !navigator.storage.persisted){ el.textContent = ""; return; }
      navigator.storage.persisted().then(ok => {
        el.innerHTML = ok
          ? "🔒 حماية التخزين الدائم على المتصفح: <b>مفعّلة</b>"
          : '🔓 حماية التخزين الدائم: غير مؤكدة — <button type="button" class="btn ghost small" id="reqPersistBtn" style="min-height:1.9rem;padding:.1rem .5rem">اطلب الحماية</button>';
        const btn = $("#reqPersistBtn");
        if(btn) btn.addEventListener("click", () => {
          navigator.storage.persist?.().then(granted => {
            toast(granted ? "تم تفعيل حماية التخزين الدائم ✓" : "المتصفح ما فعّلش التخزين الدائم. احفظ نسخة احتياطية من بياناتك.");
            renderPersistStatus();
          }).catch(() => {});
        });
      }).catch(() => {});
    }
    function renderBackupStatus(){
      const g = state.gam || {};
      const lastBackup = g.lastBackup;
      const status = $("#backupStatus");
      const sel = $("#backupIntervalDays");
      const interval = backupIntervalSetting();
      if(sel) sel.value = String(interval);
      const newDays = recordedDaysSinceBackup();
      if(dataDate(lastBackup)){
        const age = Math.max(0, dkDaysBetween(lastBackup, todayKey()));
        const ageTxt = age === 0 ? "اليوم" : age === 1 ? "منذ يوم" : "منذ " + fmt(age) + " أيام";
        const label = g.lastBackupMethod === "download" ? "آخر تنزيل بدأ" : "آخر نسخة";
        status.textContent = label + ": " + dkParse(lastBackup).toLocaleDateString("ar-EG") + " (" + ageTxt + ")" +
          (newDays ? " · " + fmt(newDays) + " أيام مسجّلة بعدها" : "") + ".";
      } else {
        status.textContent = newDays ? "لسه ما عملتش نسخة احتياطية · عندك " + fmt(newDays) + " أيام مسجّلة." : "لسه مفيش تاريخ نسخة محفوظ.";
      }
      if(interval > 0 && backupDue()) status.textContent += " ⚠ جه وقت حفظ نسخة احتياطية.";
      const size = $("#profileStorageSize");
      if(size && state.userId){
        const bytes = new TextEncoder().encode(lastStoredRaw || JSON.stringify(snapshot())).length;
        const scale = bytes >= 1024 * 1024 ? 1024 * 1024 : 1024;
        size.textContent = "حجم بيانات الحساب المحفوظة: " + fmt(Math.round(bytes / scale * 10) / 10) +
          (scale === 1024 ? " كيلوبايت" : " ميجابايت") + " تقريبًا.";
      }
      renderPersistStatus();
    }
    function backupDue(day = todayKey()){
      const interval = backupIntervalSetting();
      if(interval <= 0) return false;
      if(recordedDaysSinceBackup() >= 5) return true;
      const start = state.gam.lastBackup || state.gam.backupStarted;
      return dataDate(start) && dkAddDays(start, interval) <= day;
    }
    function checkBackupReminder(){
      const g = state.gam;
      const interval = backupIntervalSetting();
      if(!state.user || interval <= 0) return;
      g.backupStarted ||= todayKey();
      if(!backupDue()) return;
      const day = todayKey();
      const cool = Math.min(interval, 7);
      if(dataDate(g.backupReminded) && dkAddDays(g.backupReminded, cool) > day) return;
      g.backupReminded = day;
      addNotif("تذكير بالنسخة الاحتياطية", "شارك أو نزّل نسخة احتياطية من الإعدادات عشان تحفظ تسجيلاتك.", "backup");
      toast("💾 جه وقت حفظ نسخة احتياطية من بياناتك");
      saveDataSoon();
    }
    $("#backupIntervalDays").addEventListener("change", event => {
      const val = Number(event.target.value);
      state.gam.backupIntervalDays = [0, 7, 14, 30].includes(val) ? val : 7;
      state.gam.backupMonthly = state.gam.backupIntervalDays === 30;
      state.gam.backupStarted ||= todayKey();
      renderBackupStatus();
      saveData();
    });
    function downloadSnapshot(data, filename){
      downloadBlob(new Blob([data], {type:"application/json"}),filename);
    }
    function downloadBlob(blob, filename){
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
    function prepareBackupPayload(){
      if(storageCorrupt && lastStoredRaw !== null){
        return {data:lastStoredRaw, filename:"alwird-unreadable-" + todayKey() + ".json", corrupt:true};
      }
      refreshProfilePeriods();
      const day = todayKey();
      const backup = snapshot();
      backup.gam = {...backup.gam, backedUp:true, lastBackup:day, lastBackupMethod:undefined};
      return {data:JSON.stringify(backup), filename:"alwird-khalili-backup-" + day + ".json", day, profile:state};
    }
    function recordBackup(payload, method){
      if(payload.corrupt || payload.profile !== state) return;
      const g = state.gam || (state.gam = gamDefaults());
      if(g.lastBackup > payload.day) return;
      g.backedUp = true;
      g.lastBackup = payload.day;
      g.lastBackupMethod = method;
      renderBackupStatus();
      try{ evalBadges(false); }catch(e){}
      saveData();
    }
    function downloadPreparedBackup(payload, message){
      try{
        downloadSnapshot(payload.data, payload.filename);
      }catch(err){
        toast("ما قدرناش نبدأ تنزيل النسخة الاحتياطية");
        return;
      }
      recordBackup(payload, "download");
      toast(payload.corrupt ? "بدأ تنزيل ملف الحفظ القديم زي ما هو" : message);
    }
    $("#exportBtn").addEventListener("click", () => {
      downloadPreparedBackup(prepareBackupPayload(), "بدأ تنزيل النسخة الاحتياطية ✓");
    });
    $("#shareBackupBtn").addEventListener("click", async () => {
      const payload = prepareBackupPayload();
      const {data, filename} = payload;
      let shared = false;
      try{
        const file = new File([data], filename, {type:"application/json"});
        if(navigator.canShare && navigator.canShare({files:[file]}) && navigator.share){
          await navigator.share({files:[file], title:"نسخة احتياطية — الورد الخليلي", text:"نسخة احتياطية من بيانات تطبيق الورد (" + todayKey() + ")"});
          shared = true;
        }
      }catch(err){
        if(err && err.name === "AbortError") return;
      }
      if(shared){
        recordBackup(payload, "share");
        toast(payload.corrupt ? "تمت مشاركة ملف الحفظ القديم زي ما هو" : "تمت مشاركة النسخة الاحتياطية ✓");
        return;
      }
      downloadPreparedBackup(payload, "بدأ تنزيل النسخة الاحتياطية (المشاركة المباشرة ما اشتغلتش)");
    });
    $("#importFile").addEventListener("change", e => {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if(!f) return;
      if(f.size > 12 * 1024 * 1024){ toast("حجم ملف النسخة الاحتياطية أكبر من ١٢ ميجابايت"); return; }
      const profileId = state.userId;
      const r = new FileReader();
      r.onerror = () => toast("ما قدرناش نقرأ ملف النسخة الاحتياطية");
      r.onload = () => {
        if(!profileId || state.userId !== profileId) return;
        let s;
        try{
          s = JSON.parse(String(r.result));
        }catch(err){ toast("الملف ده مش نسخة احتياطية صالحة"); return; }
        if(!validateSnapshot(s)){ toast("الملف ده مش نسخة احتياطية صالحة"); return; }
        if(!profileHasCurrentStorage()) return;
        if(!window.confirm("الاسترجاع هيستبدل بيانات حسابك الحالي، وهيتنزّل ملف بنسخة من بياناتك قبل الاسترجاع. تكمل؟")) return;
        const before = state;
        const recovery = storageCorrupt && lastStoredRaw !== null ? lastStoredRaw : JSON.stringify(snapshot());
        if(!applySnapshot(s)){ toast("الملف ده مش نسخة احتياطية صالحة"); return; }
        state.user = before.user;
        state.userId = profileId;
        migratePersonalFormulas(state, DEFAULT_ADHKAR_MORNING, DEFAULT_ADHKAR_EVENING);
        if(!saveData({restore:true})){
          state = before;
          toast("ما قدرناش نحفظ النسخة المسترجعة. بياناتك الحالية لسه موجودة.");
          return;
        }
        downloadSnapshot(recovery, "alwird-before-restore-" + todayKey() + ".json");
        resetPersonalFormulaForm();
        resetMawlidForm();
        applyImages(); renderAll(); renderNotifs();
        renderPersonalFormulaSettings();
        if(hasLegacyPersonalFormulas()) void loadWirdTexts();
        toast("تم استرجاع النسخة الاحتياطية ✓");
      };
      r.readAsText(f);
    });
    let wipeArmed = false, wipeTimer = null;
    $("#wipeBtn").addEventListener("click", () => {
      const b = $("#wipeBtn");
      if(!wipeArmed){
        wipeArmed = true; b.textContent = "متأكد؟ دوس تاني للمسح النهائي";
        wipeTimer = setTimeout(() => { wipeArmed = false; b.textContent = "مسح كل بيانات حسابي الحالي"; }, 5000);
        return;
      }
      clearTimeout(wipeTimer);
      wipeArmed = false;
      b.textContent = "مسح كل بيانات حسابي الحالي";
      if(!profileHasCurrentStorage()) return;
      cancelPendingSave();
      try{ localStorage.removeItem(currentStorageKey()); }
      catch(err){ toast("ما قدرناش نمسح البيانات من مساحة التخزين."); return; }
      state.user = null;
      state.userId = null;
      usersIndex.sessionUserId = null;
      saveUsersIndex();
      window.location.reload();
    });

    /* ---------- حفظ تلقائي مستمر + بداية يوم جديد ---------- */
    function refreshProfilePeriods(){
      if(!state.user) return false;
      if(!rollProfilePeriods()){ renderMotivationCard(); return false; }
      ["#wardReader", "#khatamModal", "#quranReader", "#pointsReview"].forEach(id => {
        const dialog = $(id);
        if(dialog.open) dialog.close();
      });
      renderAll();
      saveData();
      return true;
    }
    document.addEventListener("visibilitychange", () => {
      if(document.visibilityState === "hidden") flushSave();
      else if(!refreshProfilePeriods() && state.user) renderOccasionBanner();
    });
    window.addEventListener("pageshow", refreshProfilePeriods);
    ["click", "change", "submit"].forEach(type => document.addEventListener(type, e => {
      if(!e.target.closest?.("#app, #tasbihOverlay, #gamiSheetWrap, #wardReader, #khatamModal") || !refreshProfilePeriods()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      toast("بدأ يوم جديد ولسه تسجيلاتك السابقة محفوظة. سجّل العمل مرة تانية في يومك الجديد.");
    }, true));
    setInterval(() => {
      if(!refreshProfilePeriods() && state.user && document.visibilityState === "visible") renderOccasionBanner();
    }, 15000);


    /* ================= التشجيع: مستويات وسلسلة وشارات ورسالة اليوم =================
       كل حاجة هنا بتتخزن في state.gam جوه حساب المستخدم نفسه، فبتيجي مع النسخة
       الاحتياطية وبتفضل مع الحساب على الموبايل. */
    const LEVELS = [
      {name:"بداية", min:0, e:"🌱"},
      {name:"مواصلة", min:100, e:"🚶"},
      {name:"ثبات", min:300, e:"⛰️"},
      {name:"استقامة", min:700, e:"🌿"},
      {name:"إتقان", min:1500, e:"✨"},
      {name:"سكينة", min:3000, e:"🕊️"},
      {name:"طمأنينة", min:6000, e:"🌸"},
      {name:"ورد دائم", min:12000, e:"🌳"},
      {name:"يقين", min:18000, e:"☀️"},
      {name:"خشوع", min:25000, e:"🤲"},
      {name:"إحسان", min:35000, e:"💎"},
      {name:"سلام", min:50000, e:"🕊️"},
      {name:"رضوان", min:75000, e:"🌟"},
      {name:"أُنس", min:100000, e:"🤍"}
    ];
    const THEMES = [
      {id:"emerald", name:"الزمردي (الافتراضي)", req:() => true},
      {id:"andalus", name:"الرقّ الأندلسي (١٬٥٠٠ نقطة)", req:g => (Number(state.points) || 0) >= 1500},
      {id:"haram", name:"أبيض الحرم (٤٠ يومًا)", req:g => Math.max(Number(g?.streakBest) || 0, computeStreak()) >= 40},
      {id:"layl", name:"ليل السكينة الذهبي (ختم الأسماء)", req:g => !!(g?.badges?.["g2-names-1"] || (Number(state.night?.cycles) || 0) >= 1)},
      {id:"rawdah", name:"روضة المدينة (٣٦٥ يومًا)", req:g => Math.max(Number(g?.streakBest) || 0, computeStreak()) >= 365}
    ];
    function applyTheme(){
      const g = state.gam || {};
      const ram = typeof getRamadanInfo === "function" ? getRamadanInfo() : {isRamadan:false};
      if(ram.isRamadan || g.ramadanPreview){
        document.documentElement.setAttribute("data-theme", "ramadan");
        return;
      }
      const id = g.theme || "emerald";
      const ok = THEMES.some(t => t.id === id && t.req(g));
      const active = ok ? id : "emerald";
      if(active === "emerald") document.documentElement.removeAttribute("data-theme");
      else document.documentElement.setAttribute("data-theme", active);
    }
    function renderThemeSelect(){
      const sel = $("#themeSelect");
      if(!sel) return;
      const g = state.gam || {};
      sel.innerHTML = THEMES.map(t => {
        const open = t.req(g);
        return `<option value="${t.id}" ${open ? "" : "disabled"}>${esc(t.name)}${open ? "" : " 🔒"}</option>`;
      }).join("");
      sel.value = THEMES.some(t => t.id === (g.theme || "emerald") && t.req(g)) ? (g.theme || "emerald") : "emerald";
    }
    const BADGES = [
      {id:"first_step", emoji:"🌱", name:"أول خطوة", desc:"أول عمل تسجله في التطبيق"},
      {id:"full_day", emoji:"🌙", name:"يوم كامل", desc:"أول يوم يوصل ١٠٠٪"},
      {id:"streak3", emoji:"✨", name:"٣ أيام موصولة", desc:"٣ أيام متتابعة"},
      {id:"streak7", emoji:"🔥", name:"أسبوع موصول", desc:"٧ أيام متتابعة"},
      {id:"streak30", emoji:"🏅", name:"شهر موصول", desc:"٣٠ يوم متتابع"},
      {id:"streak365", emoji:"👑", name:"حول كامل", desc:"٣٦٥ يوم متتابع"},
      {id:"streak100", emoji:"💯", name:"مية يوم", desc:"١٠٠ يوم متتابع"},
      {id:"khatma", emoji:"📖", name:"ختمة", desc:"إتمام ختمة قرآن كاملة (٣٠ جزء)"},
      {id:"dhikr1000", emoji:"📿", name:"ألف ذكر في يوم", desc:"١٠٠٠ استغفار وصلاة على النبي في يوم واحد"},
      {id:"kahf", emoji:"🕌", name:"الكهف", desc:"تسجيل سورة الكهف في الأسبوع"},
      {id:"backup", emoji:"💾", name:"نسخة احتياطية", desc:"نزّلت نسخة من بياناتك"},
      {id:"g2-night-quarter", emoji:"🌙", name:"ربع رجل", desc:"٢٥ ألف ذكر ليلي في ليلة واحدة"},
      {id:"g2-night-half", emoji:"🌗", name:"نصف رجل", desc:"٥٠ ألف ذكر ليلي في ليلة واحدة"},
      {id:"g2-night-full", emoji:"🌕", name:"رجل كامل", desc:"١٠٠ ألف ذكر ليلي في ليلة واحدة"},
      {id:"g2-night-luzum", emoji:"🕯️", name:"لزوم", desc:"١٠ ليالٍ مؤهلة (٢٥ ألف فأكثر)"},
      {id:"g2-night-dawam", emoji:"🌟", name:"دوام", desc:"٣٠ ليلة مؤهلة (٢٥ ألف فأكثر)"},
      {id:"g2-names-1", emoji:"📿", name:"ختم الأسماء", desc:"إتمام دورة كاملة للأسماء الـ ١٣"},
      {id:"g2-names-5", emoji:"👑", name:"خمس دورات", desc:"إتمام ٥ دورات للأسماء الـ ١٣"},
      {id:"g2-khatmas-5", emoji:"📖", name:"خمس ختمات قرآن", desc:"إتمام ٥ ختمات قرآن"},
      {id:"g2-himma-3", emoji:"⚡", name:"همّة", desc:"٣× هدف اليوم في الصلاة على النبي أو الاستغفار"},
      {id:"g2-himma-10", emoji:"🔥", name:"عزيمة", desc:"١٠× هدف اليوم في الصلاة على النبي أو الاستغفار"},
      {id:"g2-himma-30", emoji:"🏔️", name:"جَلَد", desc:"٣٠× هدف اليوم في الصلاة على النبي أو الاستغفار"},
      {id:"g2-ramadan", emoji:"🌙", name:"مُحيي ليالي رمضان", desc:"إحياء ليالي شهر رمضان بالتراويح أو التهجد"}
    ];
    /* الرسائل: قرآن بنص مصحف موثّق، وأحاديث من الصحيحين والترمذي بمصدرها،
       وحِكَم عامة من غير نسبة لحد. الرسالة بتتغير كل يوم وبتتغير مع نسبة إنجازك. */
    const QUOTES = [
      {b:"start", k:"quran", t:"فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ", s:"البقرة ١٥٢", c:"تذكره فيذكرك — الذكر معاوضة كريمة من الله."},
      {b:"start", k:"quran", t:"وَأَنْ لَيْسَ لِلْإِنْسَانِ إِلَّا مَا سَعَىٰ", s:"النجم ٣٩", c:"ما سعيته لن يضيع؛ لكل إنسان ما عمل."},
      {b:"start", k:"quran", t:"فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۞ إِنَّ مَعَ الْعُسْرِ يُسْرًا", s:"الشرح ٥–٦", c:"العُسر لا يبقى وحده؛ معه يُسر، ويُكرَّر مرتين توكيدًا."},
      {b:"start", k:"quran", t:"وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ وَإِنَّهَا لَكَبِيرَةٌ إِلَّا عَلَى الْخَاشِعِينَ", s:"البقرة ٤٥", c:"الصبر والصلاة عدّة المؤمن عند الضيق."},
      {b:"start", k:"quran", t:"يَا أَيُّهَا الَّذِينَ آمَنُوا اذْكُرُوا اللَّهَ ذِكْرًا كَثِيرًا", s:"الأحزاب ٤١", c:"الذكر الكثير أمرٌ من الله، لا زيادة في الخير."},
      {b:"start", k:"hadith", t:"سَدِّدُوا وَقَارِبُوا، وَاعْلَمُوا أَنْ لَنْ يُدْخِلَ أَحَدَكُمْ عَمَلُهُ الْجَنَّةَ، وَأَنَّ أَحَبَّ الْأَعْمَالِ أَدْوَمُهَا إِلَى اللَّهِ، وَإِنْ قَلَّ", s:"البخاري ٦٤٦٤", c:"القليل الدائم أحبُّ إلى الله من الكثير المنقطع — سدِّد وقارِب."},
      {b:"start", k:"hadith", t:"مَنْ صَلَّى الْبَرْدَيْنِ دَخَلَ الْجَنَّةَ", s:"البخاري ٥٧٤", c:"البردان: الفجر والعصر؛ من حافظ عليهما كان على خير عظيم."},
      {b:"start", k:"hadith", t:"الصَّلَاةُ عَلَى وَقْتِهَا", s:"البخاري ٥٢٧ — جوابُه ﷺ لمن سأله: أيُّ العمل أحبُّ إلى الله؟", c:"أحبُّ العمل إلى الله: الصلاة في وقتها — ابدأ بها يومك."},
      {b:"start", k:"hikma", t:"مش مطلوب منك يوم كامل من أول مرة — مطلوب منك تبدأ.", s:"حكمة", c:"البداية أهم من الكمال."},
      {b:"start", k:"hikma", t:"ابدأ بالصلاة اللي جاية، مش باللي فاتت.", s:"حكمة", c:"الماضي لا يُستدرك بالتأسف، بل بالصلاة القادمة."},
      {b:"mid", k:"quran", t:"وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ اللَّهَ لَمَعَ الْمُحْسِنِينَ", s:"العنكبوت ٦٩", c:"المجاهدة طريق الهداية؛ والله مع المحسنين."},
      {b:"mid", k:"quran", t:"حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ", s:"البقرة ٢٣٨", c:"حافظ على الصلوات كلها، ولا تنسَ الوسطى."},
      {b:"mid", k:"quran", t:"أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", s:"الرعد ٢٨", c:"القلوب لا تسكن إلا بذكر الله."},
      {b:"mid", k:"quran", t:"وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنْتُمُ الْأَعْلَوْنَ إِنْ كُنْتُمْ مُؤْمِنِينَ", s:"آل عمران ١٣٩", c:"لا تهن؛ فإن الإيمان يرفع صاحبه."},
      {b:"mid", k:"hadith", t:"مَثَلُ الَّذِي يَذْكُرُ رَبَّهُ وَالَّذِي لَا يَذْكُرُ رَبَّهُ مَثَلُ الْحَيِّ وَالْمَيِّتِ", s:"البخاري ٦٤٠٧", c:"الذكر حياة القلب، وتركه موته."},
      {b:"mid", k:"hadith", t:"أَقْرَبُ مَا يَكُونُ الْعَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ، فَأَكْثِرُوا الدُّعَاءَ", s:"مسلم ٤٨٢", c:"أقرب ما تكون إلى الله ساجدًا؛ فأكثر الدعاء."},
      {b:"mid", k:"hadith", t:"وَمَا يَزَالُ عَبْدِي يَتَقَرَّبُ إِلَيَّ بِالنَّوَافِلِ حَتَّى أُحِبَّهُ", s:"البخاري ٦٥٠٢ — حديث قدسي", c:"النوافل طريق القرب؛ من أكثرها أحبه الله."},
      {b:"mid", k:"hikma", t:"اللي فاضل أقل من اللي فات — كمّل النص التاني.", s:"حكمة", c:"الباقي أقل من الماضي؛ لا تتوقف عند النصف."},
      {b:"mid", k:"hikma", t:"الورد مش امتحان؛ اللي يوصل ٧٠٪ أحسن من اللي يستنى بكرة.", s:"حكمة", c:"الورد ليس امتحانًا؛ القليل المنتظم خير من الكثير المؤجل."},
      {b:"close", k:"quran", t:"قَدْ أَفْلَحَ مَنْ تَزَكَّىٰ ۞ وَذَكَرَ اسْمَ رَبِّهِ فَصَلَّىٰ", s:"الأعلى ١٤–١٥", c:"الفلاح لمن زكّى نفسه وذكر ربه فصلى."},
      {b:"close", k:"quran", t:"يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ", s:"البقرة ١٥٣", c:"الاستعانة بالصبر والصلاة؛ والله مع الصابرين."},
      {b:"close", k:"quran", t:"وَمَنْ يَتَّقِ اللَّهَ يَجْعَلْ لَهُ مَخْرَجًا", s:"الطلاق ٢", c:"من اتقى الله جعل له مخرجًا من كل ضيق."},
      {b:"close", k:"quran", t:"لَئِنْ شَكَرْتُمْ لَأَزِيدَنَّكُمْ", s:"إبراهيم ٧", c:"الشكر يفتح باب الزيادة."},
      {b:"close", k:"hadith", t:"كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ", s:"البخاري ٦٤٠٦", c:"كلمتان خفيفتان على اللسان، ثقيلتان في الميزان."},
      {b:"close", k:"hadith", t:"مَنْ قَالَ سُبْحَانَ اللَّهِ وَبِحَمْدِهِ فِي يَوْمٍ مِائَةَ مَرَّةٍ حُطَّتْ خَطَايَاهُ، وَإِنْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ", s:"البخاري ٦٤٠٥", c:"مائة تسبيحة في اليوم تمحو الذنوب ولو كزبد البحر."},
      {b:"close", k:"hadith", t:"اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ", s:"مسلم ٨٠٤", c:"القرآن يشفع لأصحابه يوم القيامة."},
      {b:"close", k:"hikma", t:"قربت تخلص — اللي فاضل مش هيتعبك زي اللي فات.", s:"حكمة", c:"قرب النهاية يستحق صبرًا مثل البداية."},
      {b:"close", k:"hikma", t:"خلي آخر الورد أحلى من أوله.", s:"حكمة", c:"اختم وردك كما بدأته: بنية صادقة."},
      {b:"done", k:"quran", t:"وَأَنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُؤْمِنِينَ", s:"آل عمران ١٧١", c:"الله لا يضيع أجر المؤمنين."},
      {b:"done", k:"quran", t:"قَدْ أَفْلَحَ الْمُؤْمِنُونَ", s:"المؤمنون ١", c:"قد أفلح المؤمنون — أول صفاتهم الخشوع في الصلاة."},
      {b:"done", k:"quran", t:"وَلَذِكْرُ اللَّهِ أَكْبَرُ", s:"العنكبوت ٤٥", c:"ذكر الله أكبر من كل شيء."},
      {b:"done", k:"hadith", t:"خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", s:"البخاري ٥٠٢٧", c:"خير الناس من تعلم القرآن وعلمه."},
      {b:"done", k:"hadith", t:"مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا", s:"الترمذي ٢٩١٠ — حسن", c:"حديث حسن — كل حرف حسنة، والحسنة بعشر أمثالها."},
      {b:"done", k:"hadith", t:"مَنْ صَلَّى الصُّبْحَ فَهُوَ فِي ذِمَّةِ اللَّهِ", s:"مسلم ٦٥٧", c:"من صلى الصبح في ذمة الله — فاطمئن."},
      {b:"done", k:"hadith", t:"لَا تَحْقِرَنَّ مِنَ الْمَعْرُوفِ شَيْئًا، وَلَوْ أَنْ تَلْقَى أَخَاكَ بِوَجْهٍ طَلْقٍ", s:"مسلم ٢٦٢٦", c:"لا تحقر معروفًا؛ حتى الوجه الطلق صدقة."},
      {b:"done", k:"hikma", t:"يوم كامل — سجّله وارتاح. بكرة هدف أعلى شوية.", s:"حكمة", c:"سجّل يومك وارتح؛ الغد بداية جديدة."},
      {b:"done", k:"hikma", t:"اللي عملته النهاردة مش هيضيع.", s:"حكمة", c:"عملك اليوم محفوظ لك."}
    ];
    const CHAL_MAX = 500;

    /* ---------- مهمات اليوم: ٣ مهمات صغيرة من أعمالك المسجلة ---------- */
    const QUESTS = [
      {id:"istighfar100", e:"📿", t:"١٠٠ استغفار", xp:5, ok:s => { const c = s.counters.find(x => x.id === "istighfar"); return !!c && c.count >= 100; }},
      {id:"salat100", e:"🤲", t:"١٠٠ صلاة على النبي ﷺ", xp:5, ok:s => { const c = s.counters.find(x => x.id === "salat"); return !!c && c.count >= 100; }},
      {id:"quran1", e:"📖", t:"آية من القرآن", xp:5, ok:s => quranReadAmount(s.quran) >= 1},
      {id:"witr", e:"🌙", t:"الوتر قبل النوم", xp:5, ok:s => !!s.nawafil.witr},
      {id:"morning", e:"🌅", t:"أذكار الصباح", xp:5, ok:s => !!s.wird.morning},
      {id:"evening", e:"🌇", t:"أذكار المساء", xp:5, ok:s => !!s.wird.evening},
      {id:"duha", e:"☀️", t:"صلاة الضحى", xp:5, ok:s => !!s.nawafil.duha},
      {id:"qiyam", e:"🌌", t:"قيام الليل", xp:5, ok:s => !!s.nawafil.qiyam},
      {id:"nightTarget", e:"🌙", t:"هدف الذكر الليلي", xp:5, ok:s => (Number(s.night.today) || 0) >= (Number(s.night.target) || 1)},
      {id:"kahf", e:"🕌", t:"سورة الكهف", xp:5, ok:s => !!s.weeklyDone.kahf},
      {id:"sadaqa", e:"🤲", t:"صدقة الأسبوع", xp:5, ok:s => !!s.weeklyDone.sadaqaW}
    ];
    function ensureQuests(){
      const g = state.gam;
      if(!g) return;
      const today = todayKey();
      const old = g.quests;
      const sameDay = old && old.day === today && Array.isArray(old.ids);
      const done = sameDay ? old.done || {} : {};
      const ids = sameDay ? old.ids.filter(id => {
        const q = QUESTS.find(candidate => candidate.id === id);
        return q && (done[id] || questAvailable(q, today));
      }) : [];
      if(sameDay && ids.length === 3 && old.ids.length === ids.length) return;
      const pool = QUESTS.filter(q => {
        if(ids.includes(q.id) || !questAvailable(q, today) || q.ok(state)) return false;
        const weeklyId = questWeeklyId(q);
        return !weeklyId || !hasReward("wk:" + weeklyId, "week");
      });
      const seed = Number(today.replace(/-/g, "")) || 1;
      for(let i = 0; ids.length < 3 && i < pool.length; i++){
        ids.push(pool[(seed + Math.floor(seed / 7) + i) % pool.length].id);
      }
      if(sameDay && old.ids.length === ids.length && old.ids.every((id, i) => id === ids[i])) return;
      g.quests = {day:today, ids, done};
      saveDataSoon();
    }
    function questAvailable(q, day = todayKey()){
      if(!q || !questOk(q)) return false;
      if(isOzrActive(day) && ["quran1", "witr", "duha", "qiyam"].includes(q.id)) return false;
      const section = questSection(q);
      return (!section || secOn(section)) && (q.id !== "kahf" || dkParse(day).getDay() === 5);
    }
    /* منح المهمة يحصل مع تسجيل جديد يحقق شرطها. فتح الصفحة أو تغيير الإعدادات
       ممكن يغيّر اقتراحات النهارده لكنه مش تسجيل جديد. */
    function recordQuestProgress(itemId, change){
      ensureQuests();
      const g = state.gam;
      const quests = g && g.quests;
      const done = quests && (quests.done || (quests.done = {}));
      const q = quests && QUESTS.find(candidate =>
        questItem(candidate) === itemId && quests.ids.includes(candidate.id) &&
        !done[candidate.id] && questAvailable(candidate));
      const wasComplete = q && q.ok(state);
      change();
      if(!q || wasComplete || !q.ok(state)) return;
      const weeklyId = questWeeklyId(q);
      if(weeklyId && (!g.weeklyAt || g.weeklyAt[weeklyId] !== todayKey())) return;
      done[q.id] = todayKey();
      if(awardOnce("q:" + q.id, weeklyId ? "week" : "day", q.xp, "مهمة اليوم: " + q.t, true)){
        toast("مهمة اليوم ✓ " + q.t + " — +" + fmt(q.xp) + " نقطة");
      }
      saveDataSoon();
    }
    /* ---------- شريط اليوم + الشيتات: مهمات / رسالة / زيادة ---------- */
    let gamiSheetKind = null, gamiSheetReturnFocus = null;
    const GAMI_SHEET_TITLES = {msg:"📜 رسالة اليوم", quests:"🎯 مهمات اليوم", extra:"➕ زيادة", level:"🏆 مستواك ونقاطك", streak:"🔥 السلسلة وحالات اليوم", achievements:"🏆 إنجازاتي والشارات"};
    function gamiVisibleQuests(){
      const g = state.gam || {};
      const ids = (g.quests && g.quests.ids) || [];
      return ids.filter(id => questAvailable(QUESTS.find(q => q.id === id)));
    }
    /* ---------- تشغيل/إيقاف كل عمل لوحده ---------- */
    function actOff(id){ return !!((state.itemsOff || {})[id]); }
    function actOn(id){ return !actOff(id); }
    function actGroups(){
      const quranItems = [{id:"q_read", name:"ورد القراءة اليومي"},{id:"q_mem", name:"الحفظ الجديد"},{id:"q_rev", name:"المراجعة"}];
      const counterItems = (state.counters || []).map(c => ({id:"c_" + c.id, name:c.name}));
      return [
        {title:"🕌 الصلاة والنوافل", items: PRAYERS.map(p => ({id:"p_" + p.id, name:"فرض " + p.name + " وسننه"})).concat(NAWAFIL.map(([id, name]) => ({id:"n_" + id, name})))},
        {title:"📿 الورد والأذكار", items:[{id:"w_morning", name:"الورد الصباحي"},{id:"w_evening", name:"الورد المسائي"},{id:"a_morning", name:"أذكار الصباح"},{id:"a_evening", name:"أذكار المساء"}].concat(counterItems).concat([{id:"night", name:"🌙 الذكر الليلي"}])},
        {title:"📖 القرآن", items: quranItems},
        {title:"🗓️ الأعمال الأسبوعية", items: WEEKLY_DEFAULTS.map(d => ({id:d.id, name:d.name}))},
        {title:"🌙 الأعمال الشهرية", items: MONTHLY_DEFAULTS.map(d => ({id:d.id, name:d.name}))}
      ];
    }
    function questItem(q){
      if(!q) return "";
      const m = {istighfar100:"c_istighfar", salat100:"c_salat", quran1:"q_read",
        witr:"n_witr", morning:"w_morning", evening:"w_evening", duha:"n_duha", qiyam:"n_qiyam",
        nightTarget:"night", kahf:"kahf", sadaqa:"sadaqaW"};
      return m[q.id] || "";
    }
    function questOk(q){ const it = questItem(q); return !it || actOn(it); }
    /* المهمات اللي جاية من عمل أسبوعي: لازم إنجاز جديد جوه الأسبوع */
    function questWeeklyId(q){
      if(!q) return "";
      if(q.id === "kahf") return "kahf";
      if(q.id === "sadaqa") return "sadaqaW";
      return "";
    }
    function renderItemSwitches(){
      const box = $("#itemsOffList");
      if(!box) return;
      box.innerHTML = actGroups().map(g =>
        '<h3 style="margin:.9rem 0 .1rem;font-size:.95rem">' + g.title + '</h3>' +
        g.items.map(it => '<div class="switch-row"><label><input type="checkbox" data-act="' + it.id + '" ' + (actOn(it.id) ? "checked" : "") + ' /> ' + esc(it.name) + '</label></div>').join("")
      ).join("");
    }
    function applyActChange(){
      try{ renderPrayers(); renderWird(); renderCounters(); renderQuran(); renderWeekly(); renderMonthly(); }catch(e){}
      try{ renderGamification(); }catch(e){}
      updateProgress();
      saveData();
    }
    function gamiUpdateBar(){
      if(!state || !state.user) return;
      let pct = 0;
      try{ pct = progressParts().pct; }catch(e){}
      const pEl = $("#gtbPct"), bEl = $("#gtbBar");
      const points = fmt(rewardPointsToday());
      $("#dayPointsValue").textContent = points + " ن";
      $("#dayPoints").setAttribute("aria-label", "تفاصيل نقاط اليوم: " + points);
      if($("#pointsReview").open) renderPointsReview();
      if(pEl) pEl.textContent = fmt(pct) + "%";
      if(bEl) bEl.style.width = pct + "%";
      $("#gtbTrack")?.setAttribute("aria-valuenow", String(pct));
      try{
        const li = levelInfo(state.points, state.gam?.levelBest);
        const lv = $("#gtbLevel");
        if(lv){
          const nearNext = li.next && li.pct >= 90;
          lv.querySelector(".gtb-level-icon").textContent = li.cur.e || "🌱";
          lv.querySelector(".gtb-lbl").textContent = li.cur.name + (nearNext ? " · قربت من التالي" : "");
          lv.setAttribute("aria-label", "مستواك الحالي: " + li.cur.name + " (" + fmt(state.points) + " نقطة)" + (nearNext ? " — قربت من المستوى التالي" : "") + " — دوس للشرح");
        }
        const sk = $("#gtbStreak");
        if(sk){
          const g0 = state.gam || {};
          const now = computeStreak();
          const best = Math.max(Number(g0.streakBest) || 0, now);
          const ozr = isOzrActive();
          const hideOzr = !!g0.ozr?.hideCalendar;
          if(ozr){
            sk.innerHTML = (hideOzr ? "🌿" : "🌸") + (now > 0 ? " " + fmt(now) : "");
            sk.title = hideOzr ? "السلسلة محفوظة" : "فترة راحة — السلسلة محفوظة";
            sk.setAttribute("aria-label", "حالة السلسلة الحالية — دوس للشرح");
          } else if(g0.paused){
            sk.innerHTML = "⏸"; sk.title = "السلسلة موقوفة مؤقتًا";
            sk.setAttribute("aria-label", "السلسلة موقوفة مؤقتًا — دوس للشرح");
          } else if(now > 0){
            sk.innerHTML = "🔥 " + fmt(now) + '<span class="gtb-u"> يوم</span>';
            sk.title = fmt(now) + " يوم متتابع" + (best > now ? " · أطول سلسلة " + fmt(best) : "");
            sk.setAttribute("aria-label", "سلسلتك " + fmt(now) + " يوم — دوس للشرح");
          } else if(best > 0){
            sk.innerHTML = "🌱 " + fmt(best) + '<span class="gtb-u"> أطول</span>';
            sk.title = "أطول سلسلة " + fmt(best) + " يوم — النهاردة بداية";
            sk.setAttribute("aria-label", "أطول سلسلة " + fmt(best) + " يوم — دوس للشرح");
          } else {
            sk.textContent = "🔥"; sk.title = "بداية السلسلة";
            sk.setAttribute("aria-label", "بداية السلسلة — دوس للشرح");
          }
        }
      }catch(e){}
      const g = state.gam || {};
      const ids = gamiVisibleQuests();
      const allDone = ids.length > 0 && ids.every(id => g.quests.done && g.quests.done[id]);
      const dq = $("#dotQuests");
      if(dq) dq.classList.toggle("hidden", !ids.length || allDone);
      const qBtn = $("#btnQuests");
      if(qBtn){
        const qLabel = ids.length ? (allDone ? "مهمات اليوم: أتممتها جميعًا" : "مهمات اليوم (" + fmt(ids.filter(id => !g.quests.done?.[id]).length) + " متبقية من ٣)") : "مهمات اليوم";
        qBtn.setAttribute("aria-label", qLabel);
        qBtn.title = qLabel;
      }
      const dm = $("#dotMsg");
      const unread = g.msgSeen !== todayKey();
      if(dm) dm.classList.toggle("hidden", !unread);
      const messageButton = $("#btnMsg");
      const label = unread ? "رسالة اليوم الجديدة، دوس عشان تقراها" : "رسالة اليوم";
      messageButton.setAttribute("aria-label", label);
      messageButton.title = label;
    }
    function gamiExtraHTML(){
      const li = levelInfo(state.points, state.gam?.levelBest);
      const g = state.gam || {};
      let h = '<div class="rowflex" style="justify-content:space-between;align-items:baseline"><b>' + (li.cur.e || "") + " " + li.cur.name + '</b><span class="hint">' + fmt(state.points) + ' نقطة</span></div>';
      h += '<div class="progress" style="margin-top:.45rem"><i style="width:' + li.pct + '%"></i></div>';
      h += '<p class="hint" style="margin:.35rem 0 0">' + (li.next ? "فاضل " + fmt(li.remaining) + " نقطة للمستوى «" + li.next.name + "»" : "وصلت أعلى مستوى — بارك الله فيك.") + '</p>';
      const todayIds = (g.quests && g.quests.ids) || [];
      const extra = QUESTS.filter(q => !todayIds.includes(q.id) && questAvailable(q));
      h += '<h3 style="margin:1.1rem 0 .3rem">مهمات إضافية</h3>';
      h += '<p class="hint" style="margin:0 0 .5rem">اختيارية، من غير نقط — زيادة خير في يومك.</p>';
      h += extra.map(q => {
        let ok = false;
        try{ ok = !!q.ok(state); }catch(e){}
        return '<div class="quest ' + (ok ? "done" : "") + '"><span class="qmark">' + (ok ? "✓" : "○") + '</span><span class="qt">' + (q.e ? q.e + " " : "") + q.t + '</span></div>';
      }).join("");
      h += '<h3 style="margin:1.1rem 0 .3rem">🧾 سجل المكافآت</h3>';
      h += '<p class="hint" style="margin:0 0 .45rem">كل عمل بيمنح نقاطه أول مرة بس في فترته: الصلاة والأوراد والعدادات كل يوم، الأعمال الأسبوعية مرة في الأسبوع، والشهرية مرة في الشهر. تكرار الدوس أو تحديث الصفحة مش بيمنح نقاط جديدة.</p>';
      const rlog = Array.isArray(state.gam.rewardLog) ? state.gam.rewardLog.slice(0, 10) : [];
      h += rlog.length
        ? rlog.map(e => {
            let when = "";
            try{ when = new Date(Number(e.t) || 0).toLocaleTimeString("ar-EG", {hour:"numeric", minute:"2-digit"}); }catch(err){}
            return '<div class="quest"><span class="qt">' + esc(e.l || "") + (when ? ' <span class="hint" style="font-size:.7rem">' + when + '</span>' : '') + '</span><span class="qxp">' + (Number(e.p) > 0 ? "+" : "") + fmt(Number(e.p) || 0) + '</span></div>';
          }).join("")
        : '<p class="hint">لسه مفيش مكافآت مسجّلة النهاردة.</p>';
      h += '<details style="margin-top:.75rem"><summary style="cursor:pointer;font-weight:700;color:var(--green2)">🌟 قائمة المستويات (' + fmt(LEVELS.length) + ')</summary><div style="display:grid;gap:.35rem;margin-top:.5rem">' +
        LEVELS.map((l, idx) => {
          const isCur = idx === li.idx;
          const reached = state.points >= l.min || idx <= (Number(g.levelBest) || 0);
          return '<div class="quest ' + (reached ? "done" : "") + '" style="' + (isCur ? "border-color:var(--gold);background:var(--gold-soft)" : "") + '"><span class="qmark">' + (l.e || "○") + '</span><span class="qt">' + l.name + (isCur ? " (حالي)" : "") + '</span><span class="qxp">' + fmt(l.min) + '</span></div>';
        }).join("") +
        '<p class="hint" style="margin:.35rem 0 0">بعد ١٠٠٬٠٠٠ نقطة: نجمة ⭐ كل ٢٥٬٠٠٠ نقطة.</p></div></details>';
      h += '<h3 style="margin:1.1rem 0 .5rem">سجل الإنجازات</h3>';
      h += '<p id="badgeTapDesc" class="hint" style="margin:0 0 .45rem">دوس على أي شارة عشان تشوف شرحها.</p>';
      h += '<div class="badge-grid">' + BADGES.map(b => {
        const got = g.badges && g.badges[b.id];
        const when = got ? ' · <span dir="ltr">' + got.slice(8, 10).replace(/^0/, "") + "/" + got.slice(5, 7).replace(/^0/, "") + '</span>' : "";
        return '<button type="button" class="badge-item ' + (got ? "" : "locked") + '" title="' + esc(b.desc) + '" onclick="const d=document.getElementById(\'badgeTapDesc\');if(d)d.textContent=\'' + esc(b.emoji + ' ' + b.name + ': ' + b.desc) + '\'"><span class="be">' + b.emoji + '</span><span class="bn">' + b.name + when + '</span></button>';
      }).join("") + '</div>';
      const milestones = BADGES.filter(b => g.badges && g.badges[b.id]).map(b => ({ name: b.name, emoji: b.emoji, date: g.badges[b.id] })).sort((a, b) => String(b.date).localeCompare(String(a.date)));
      h += '<h3 style="margin:1.1rem 0 .4rem">✨ محطات النور</h3>';
      h += milestones.length
        ? '<div style="display:grid;gap:.35rem">' + milestones.map(m => '<div class="quest done"><span class="qmark">' + m.emoji + '</span><span class="qt">' + m.name + '</span><span class="qxp" dir="ltr">' + esc(m.date) + '</span></div>').join("") + '</div>'
        : '<p class="hint">ستُسجّل هنا محطاتك الكبرى تلقائياً عند تحقيقها.</p>';
      return h;
    }
    function gamiSheetHideHead(card, hide){
      if(!card) return;
      const first = card.firstElementChild;
      if(!first) return;
      const h = first.matches("h2,b") ? first : first.querySelector("h2,b");
      if(h) h.style.display = hide ? "none" : "";
    }
    function gamiLevelSheetHTML(){
      const li = levelInfo(state.points, state.gam?.levelBest);
      return '<div class="rowflex" style="justify-content:space-between;align-items:baseline"><b>' + (li.cur.e || "") + ' ' + li.cur.name + '</b><span class="hint">' + fmt(state.points) + ' نقطة</span></div>' +
        '<div class="progress" style="margin-top:.45rem"><i style="width:' + li.pct + '%"></i></div>' +
        '<p class="hint" style="margin:.45rem 0 0">' + (li.next ? "متبقي " + fmt(li.remaining) + " نقطة للوصول لمستوى «" + li.next.name + "»." : "وصلت إلى أعلى مستوى حاليًا.") + '</p>' +
        '<p class="hint" style="margin:.5rem 0 0">المستوى يعتمد على نقاطك التراكمية ولا ينزل أبدًا، وتُمنح النقاط مرة واحدة عند أول إكمال لكل عمل في فترته.</p>';
    }
    function gamiStreakSheetHTML(){
      const g = state.gam || {};
      const streak = computeStreak();
      const best = Math.max(Number(g.streakBest) || 0, streak);
      const jabr = Math.min(2, Math.max(0, Number(g.grace) || 0));
      const pct = (() => { try{ return progressParts().pct; }catch(e){ return 0; } })();
      const status = dayStatusInfo(todayKey(), pct);
      const modeTxt = g.weightMode === "fard50" ? "٥٠٪ للفروض + ٥٠٪ لباقي الأعمال" : "وزن متساوٍ لكل الأعمال";
      const statusTxt = status.badgeLabel || (pct > 0 ? "قيد الإنجاز (" + fmt(pct) + "٪)" : "لم يبدأ بعد");
      return '<div class="week-grid">' +
        '<div class="wk"><span class="wkl">السلسلة الحالية</span><span class="wkv">' + fmt(streak) + ' يوم</span></div>' +
        '<div class="wk"><span class="wkl">أطول سلسلة</span><span class="wkv">' + fmt(best) + ' يوم</span></div>' +
        '<div class="wk"><span class="wkl">حالة اليوم</span><span class="wkv">' + esc(statusTxt) + '</span></div>' +
        '<div class="wk"><span class="wkl">رصيد الجبر</span><span class="wkv">' + fmt(jabr) + ' من ٢</span></div>' +
        '</div>' +
        '<p class="hint" style="margin:.6rem 0 0"><b>شرط حفظ اليوم:</b> بلوغ ٥٠٪ فأكثر (<b>محفوظ</b>) أو ١٠٠٪ (<b>كامل</b>) بالطريقة المختارة: ' + modeTxt + '.</p>' +
        '<p class="hint" style="margin:.35rem 0 0"><b>يوم الجبر:</b> يُمنح يوم لكل ١٤ يوم التزام متتالي (بحد أقصى ٢)، ويغطي يومًا واحدًا فائتًا تلقائيًا فقط، ولا يغطي يومين متتاليين ولا يزيد شارات الأيام.</p>' +
        '<p class="hint" style="margin:.35rem 0 0"><b>أطول سلسلة:</b> تظل محفوظة دائمًا حتى لو انقطعت السلسلة الحالية.</p>';
    }
    function gamiOpenSheet(kind){
      const wrap = $("#gamiSheetWrap"), body = $("#gamiSheetBody"), t = $("#gamiSheetTitle");
      if(!wrap || !body || !t) return;
      if(wrap.classList.contains("hidden")) gamiSheetReturnFocus = document.activeElement;
      body.innerHTML = "";
      t.textContent = GAMI_SHEET_TITLES[kind] || "";
      gamiSheetKind = kind;
      if(kind === "msg"){
        renderMotivationCard();
        const c = document.querySelector(".quote-card");
        if(c){ body.appendChild(c); c.classList.remove("hidden"); gamiSheetHideHead(c, true); }
        markTodayMessageRead();
      } else if(kind === "quests"){
        const c = $("#gamiQuestsCard");
        if(c){ body.appendChild(c); c.classList.remove("hidden"); gamiSheetHideHead(c, true); }
        if(state.gam){ state.gam.questsSeen = todayKey(); saveDataSoon(); }
      } else if(kind === "level" || kind === "streak"){
        const d = document.createElement("div");
        d.className = "card";
        d.innerHTML = kind === "level" ? gamiLevelSheetHTML() : gamiStreakSheetHTML();
        body.appendChild(d);
      } else {
        const d = document.createElement("div");
        d.className = "card";
        d.innerHTML = gamiExtraHTML();
        body.appendChild(d);
      }
      wrap.classList.remove("hidden");
      $("#gamiSheetClose").focus();
      gamiUpdateBar();
    }
    function gamiCloseSheet(){
      const wrap = $("#gamiSheetWrap");
      const wasOpen = wrap && !wrap.classList.contains("hidden");
      if(wrap) wrap.classList.add("hidden");
      if(wasOpen){
        const back = gamiSheetReturnFocus;
        (back && back.isConnected && back.getClientRects().length ? back : $("#btnMsg")).focus({preventScroll:true});
      }
      const stash = $("#gamiStash");
      [".quote-card", "#gamiQuestsCard"].forEach(sel => { const el = document.querySelector(sel); if(el){ gamiSheetHideHead(el, false); if(stash) stash.appendChild(el); } });
      gamiSheetKind = null;
    }
    (function bindGamiLayout(){
      const hdr = document.querySelector(".topbar");
      const setH = () => { if(hdr) document.documentElement.style.setProperty("--hdr", Math.round(hdr.getBoundingClientRect().height) + "px"); };
      setH();
      window.addEventListener("resize", setH);
      if(hdr && window.ResizeObserver){ try{ new ResizeObserver(setH).observe(hdr); }catch(e){} }
      window.addEventListener("load", setH);
      const stash = $("#gamiStash");
      ["#gamiTopCard", ".quote-card", "#gamiQuestsCard"].forEach(sel => { const el = document.querySelector(sel); if(el && stash) stash.appendChild(el); });
      const on = (id, fn) => { const el = $("#" + id); if(el) el.addEventListener("click", fn); };
      on("gtbLevel", () => gamiOpenSheet("achievements"));
      on("openAchievementsBtn", () => gamiOpenSheet("achievements"));
      on("gtbStreak", () => gamiOpenSheet("streak"));
      on("btnMsg", () => gamiOpenSheet("msg"));
      on("btnQuests", () => gamiOpenSheet("quests"));
      on("btnExtra", () => gamiOpenSheet("extra"));
      on("gamiSheetClose", gamiCloseSheet);
      const wrap = $("#gamiSheetWrap");
      if(wrap) wrap.addEventListener("click", e => { if(e.target === wrap) gamiCloseSheet(); });
      document.addEventListener("keydown", e => {
        if(wrap.classList.contains("hidden")) return;
        if(e.key === "Escape"){ e.preventDefault(); gamiCloseSheet(); }
        if(e.key === "Tab"){
          const stops = Array.from(wrap.querySelectorAll("button, a[href], input, select, textarea, [tabindex]"))
            .filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
          const first = stops[0], last = stops.at(-1);
          if(e.shiftKey && (document.activeElement === first || !wrap.contains(document.activeElement))){
            e.preventDefault(); last?.focus();
          }else if(!e.shiftKey && (document.activeElement === last || !wrap.contains(document.activeElement))){
            e.preventDefault(); first?.focus();
          }
        }
      });
    })();
    function questSection(q){
      if(!q) return null;
      if(q.id === "quran1") return "quran";
      if(q.id === "kahf" || q.id === "sadaqa") return "weekly";
      return null;
    }
    function secOn(k){
      const sec = state.sections || (state.sections = {quran:true, weekly:true, monthly:true});
      return sec[k] !== false;
    }
    function applySections(){
      const q = $("#quranCard"), w = $("#weeklyCard"), m = $("#monthlyCard");
      if(q) q.classList.toggle("hidden", !secOn("quran"));
      if(w) w.classList.toggle("hidden", !secOn("weekly"));
      if(m) m.classList.toggle("hidden", !secOn("monthly"));
      const wo = $("#weeklyOffHint"), mo = $("#monthlyOffHint");
      if(wo) wo.classList.toggle("hidden", secOn("weekly"));
      if(mo) mo.classList.toggle("hidden", secOn("monthly"));
      const cq = $("#secQuran"), cw = $("#secWeekly"), cm = $("#secMonthly"), cmd = $("#secMood");
      if(cq) cq.checked = secOn("quran");
      if(cw) cw.checked = secOn("weekly");
      if(cm) cm.checked = secOn("monthly");
      if(cmd) cmd.checked = secOn("mood");
      const md = $("#moodDailyWrap"), mr = $("#moodReportCard");
      if(md) md.classList.toggle("hidden", !secOn("mood"));
      if(mr) mr.classList.toggle("hidden", !secOn("mood"));
    }
    document.addEventListener("change", e => {
      const a = e.target.closest ? e.target.closest("[data-act]") : null;
      if(!a) return;
      state.itemsOff = state.itemsOff || {};
      if(a.checked){ delete state.itemsOff[a.dataset.act]; } else { state.itemsOff[a.dataset.act] = true; }
      applyActChange();
    });
    function renderQuests(){
      const g = state.gam;
      const box = $("#gamiQuests");
      if(!g || !box || !g.quests) return;
      const cnt = $("#gamiQuestCount");
      const visibleIds = gamiVisibleQuests();
      const visibleDone = visibleIds.filter(id => g.quests.done && g.quests.done[id]).length;
      if(cnt) cnt.textContent = fmt(visibleDone) + " من " + fmt(visibleIds.length);
      box.innerHTML = visibleIds.length ? visibleIds.map(id => {
        const x = QUESTS.find(y => y.id === id);
        if(!x) return "";
        const done = !!(g.quests.done && g.quests.done[id]);
        return '<div class="quest ' + (done ? "done" : "") + '">' +
          '<span class="qmark">' + (done ? "✓" : "○") + '</span>' +
          '<span class="qt">' + (x.e ? x.e + " " : "") + x.t + '</span>' +
          '<span class="qxp">+' + fmt(x.xp) + '</span></div>';
      }).join("") : '<p class="hint">مفيش مهمات متاحة النهارده.</p>';
    }
    /* ---------- ملخص الأسبوع: هادي، من غير درجات ولا مقارنات ---------- */
    /* رسالة رجوع بعد فجوة: ودّية، بتشجع على الورد الجاي، ومن غير أي لوم */
    function returnLine(){
      const g = state.gam || {};
      const map = {};
      (state.finishedDays || []).forEach(d => { if(d && d.key) map[d.key] = Math.max(Number(map[d.key]) || 0, Number(d.pct) || 0); });
      const today = todayKey();
      for(let i = 1; i <= 60; i++){
        const k = dkAddDays(today, -i);
        const counted = (Number(map[k]) || 0) >= 50 || isStreakProtected(k, g) || !!(g.explicitDays && g.explicitDays[k]);
        if(counted){
          if(i >= 3) return "وحشتنا 🌿 آخر يوم فيه ورد كان قبل " + fmt(i - 1) + " يوم — الورد الجاي مستنيك، ومش لازم تعوّض اللي فات.";
          return "";
        }
      }
      return "";
    }
    /* أي ورد مكتمل يُحسب يومًا واحدًا مهما اتسجّل من ورد في اليوم نفسه. */
    function weekCountedDays(){
      return wardWindow(null).done;
    }

    /* ---------- تقدّم الاسم الحالي في الذكر الليلي ---------- */
    function nightMilesHTML(){
      const n = state.night, cur = NIGHT_NAMES[n.nameIdx];
      const c = Number(n.nameCounts[cur]) || 0;
      const bar = Math.min(100, c / NAME_TARGET * 100);
      const stage = nightStageInfo(n);
      return '<div class="hint night-name-progress"><span class="night-name-position">الاسم ' + fmt(n.nameIdx + 1) + ' من ١٣</span>' +
        '<span class="night-name-stage">🌙 ' + stage.label + ' — ' + fmt(c) + ' من ' + fmt(NAME_TARGET) + ' لاسم «' + cur + '»</span></div>' +
        '<div class="progress" style="margin-top:.3rem"><i style="width:' + bar + '%"></i></div>';
    }
    function checkNightMilestones(silent){
      const g = state.gam;
      if(!g) return;
      g.nightMiles = g.nightMiles || {};
      const order = {quarter:1, half:2, full:3};
      let newly = null;
      NIGHT_NAMES.forEach(nm => {
        const c = Number(state.night.nameCounts[nm]) || 0;
        const lvl = c >= 100000 ? "full" : c >= 50000 ? "half" : c >= 25000 ? "quarter" : "";
        const was = g.nightMiles[nm] || "";
        if(lvl && (order[lvl] || 0) > (order[was] || 0)){ g.nightMiles[nm] = lvl; newly = {nm:nm, lvl:lvl, c:c}; }
      });
      if(!newly) return;
      saveDataSoon();
      if(silent) return;
      const label = newly.lvl === "full" ? "رجل كامل" : newly.lvl === "half" ? "نصف رجل" : "ربع رجل";
      gamiCelebrate("🌙", "الذكر الليلي: " + label, "اسم «" + newly.nm + "» وصل " + fmt(newly.c) + " — تقبّل الله.");
    }
    (function bindGamiToggles(){
      const pz = $("#gamiPause");
      if(pz) pz.addEventListener("change", () => {
        state.gam = state.gam || gamDefaults();
        state.gam.paused = !!pz.checked;
        saveDataSoon();
        renderGamification();
        toast(pz.checked ? "السلسلة موقوفة مؤقتًا — ترجع تكمل من مكانك" : "السلسلة رجعت شغالة");
      });
      [["secQuran","quran"],["secWeekly","weekly"],["secMonthly","monthly"],["secMood","mood"]].forEach(([id,key]) => {
        const el = $("#" + id);
        if(!el) return;
        el.addEventListener("change", () => {
          state.sections = state.sections || {quran:true, weekly:true, monthly:true, mood:true};
          state.sections[key] = !!el.checked;
          saveDataSoon();
          applySections();
          renderQuests(); renderWeekly(); renderMonthly(); try{ renderMoodDaily(); renderMoodReport(); }catch(e){} updateProgress();
          toast(el.checked ? "القسم رجع ظاهر" : "القسم اتقفل — بياناته محفوظة");
        });
      });
      const clearMoodBtn = $("#clearMoodLogBtn");
      if(clearMoodBtn) clearMoodBtn.addEventListener("click", () => {
        if(!state.user) return;
        if(!confirm("مسح سجل حال القلب فقط؟ باقي تسجيلات الورد والصلوات مش هتتأثر.")) return;
        state.moodLog = {};
        saveData();
        renderMoodDaily();
        renderMoodReport();
        toast("تم مسح سجل حال القلب");
      });
      document.addEventListener("click", e => {
        const mp = e.target.closest ? e.target.closest("[data-mood-pick]") : null;
        if(!mp || !state.user) return;
        const mood = mp.dataset.moodPick;
        if(!MOOD_MAP[mood]) return;
        const day = todayKey();
        state.moodLog = state.moodLog || {};
        if(state.moodLog[day]?.mood === mood) return;
        const prevNote = state.moodLog[day]?.note || "";
        state.moodLog[day] = prevNote ? {mood, note:prevNote, ts:Date.now()} : {mood, ts:Date.now()};
        saveDataSoon();
        renderMoodDaily();
        try{ renderMoodReport(); }catch(err){}
      });
      $("#moodReportBody").addEventListener("click", event => {
        const button = event.target.closest("[data-mood-day]");
        if(button) showMoodDay(button);
      });
      $("#clearTodayMood").addEventListener("click", () => {
        const day = todayKey();
        const record = state.moodLog?.[day];
        if(!state.user || !record || !confirm("تمسح اختيار حال القلب وملاحظة النهارده؟")) return;
        delete state.moodLog[day];
        if(!saveData()){
          state.moodLog[day] = record;
          toast("ما قدرناش نمسح تسجيل النهارده.");
          return;
        }
        renderMoodDaily();
        renderMoodReport();
        $("#moodChips button")?.focus();
      });
      const moodNoteEl = $("#moodNoteInput");
      if(moodNoteEl) moodNoteEl.addEventListener("input", () => {
        if(!state.user) return;
        const day = todayKey();
        if(!state.moodLog || !state.moodLog[day]) return;
        const txt = moodNoteEl.value.trim().slice(0, 120);
        if(txt) state.moodLog[day].note = txt;
        else delete state.moodLog[day].note;
        state.moodLog[day].ts = Date.now();
        saveDataSoon();
      });
      const fx = $("#gamiFx");
      if(fx) fx.addEventListener("change", () => {
        const g = state.gam || (state.gam = gamDefaults());
        if(g.fxLevel == null) g.fxLevel = g.fx !== false;
        g.fx = !!fx.checked;
        saveDataSoon();
      });
      const fxLevel = $("#gamiFxLevel");
      if(fxLevel) fxLevel.addEventListener("change", () => {
        const g = state.gam || (state.gam = gamDefaults());
        g.fxLevel = !!fxLevel.checked;
        saveDataSoon();
      });
      const hap = $("#gamiHaptics");
      if(hap) hap.addEventListener("change", () => {
        const g = state.gam || (state.gam = gamDefaults());
        g.haptics = !!hap.checked;
        saveDataSoon();
      });
      const thm = $("#themeSelect");
      if(thm) thm.addEventListener("change", () => {
        const g = state.gam || (state.gam = gamDefaults());
        g.theme = thm.value || "emerald";
        applyTheme();
        saveDataSoon();
      });
      const rPrev = $("#ramadanPreview");
      if(rPrev) rPrev.addEventListener("change", () => {
        const g = state.gam || (state.gam = gamDefaults());
        g.ramadanPreview = !!rPrev.checked;
        applyTheme();
        renderRamadan();
        saveDataSoon();
      });
      const ozrToggle = $("#ozrToggleBtn");
      if(ozrToggle) ozrToggle.addEventListener("click", () => {
        if(isOzrActive()){ endOzr(); return; }
        const inp = $("#ozrStartInput");
        const startDay = inp && inp.value ? inp.value : todayKey();
        if(!startOzr(startDay)) toast("راجعي تاريخ بداية العذر (اليوم أو خلال آخر ١٤ يومًا)");
      });
      const ozrHide = $("#ozrHideCal");
      if(ozrHide) ozrHide.addEventListener("change", () => {
        const g = state.gam || (state.gam = gamDefaults());
        g.ozr = g.ozr || {active:false, startDay:"", promptedDay:"", hideCalendar:false};
        g.ozr.hideCalendar = !!ozrHide.checked;
        saveDataSoon();
        renderGamification();
        if($("#page-reports")?.classList.contains("active")) renderReports();
      });
      const ozrEndPrompt = $("#ozrEndPromptBtn");
      if(ozrEndPrompt) ozrEndPrompt.addEventListener("click", endOzr);
      const ozrContPrompt = $("#ozrContinuePromptBtn");
      if(ozrContPrompt) ozrContPrompt.addEventListener("click", () => {
        const g = state.gam || (state.gam = gamDefaults());
        g.ozr = g.ozr || {active:false, startDay:"", promptedDay:"", hideCalendar:false};
        g.ozr.promptedDay = todayKey();
        saveDataSoon();
        renderGamification();
      });
      const wm = $("#weightModeSelect");
      if(wm) wm.addEventListener("change", () => {
        const g = state.gam || (state.gam = gamDefaults());
        g.weightMode = wm.value === "fard50" ? "fard50" : "equal";
        updateProgress();
        saveData();
        toast(g.weightMode === "fard50" ? "تم تفعيل أولوية الفروض (٥٠٪)" : "تم تفعيل الوزن المتساوي لكل الأعمال");
      });
    })();


    function gamDefaults(){
      return {badges:{}, lastLevel:0, streakBest:0, chal:{}, nextTarget:{}, lastTarget:{}, hits:{}, lastEvent:{},
        explicitDays:{}, protectedDays:{}, jabrDays:{}, ozrDays:{}, confirmedDays:{}, grace:0, lastGrace:0, jabrStreakMile:0, paused:false, nightMiles:{},
        ozr:{active:false, startDay:"", promptedDay:"", hideCalendar:false},
        quests:{day:"", ids:[], done:{}}, backedUp:false, fx:true, fxLevel:null,
        ledger:{}, ledgerVersion:2, rewardLog:[], weeklyAt:{}};
    }
    function isOzrActive(day = todayKey()){
      const o = state && state.gam && state.gam.ozr;
      if(!o || !o.active) return false;
      return !o.startDay || day >= o.startDay;
    }
    function isOzrDay(key, today = null){
      const g = state && state.gam;
      if(!g) return false;
      if(g.ozrDays && g.ozrDays[key]) return true;
      return key === (today ?? todayKey()) && isOzrActive(key);
    }
    function isJabrDay(key){
      return !!(state && state.gam && state.gam.jabrDays && state.gam.jabrDays[key]);
    }
    function isStreakProtected(key, g = state && state.gam){
      if(!g) return false;
      return !!(g.ozrDays && g.ozrDays[key]) || (key === todayKey() && !!(g.ozr && g.ozr.active && (!g.ozr.startDay || key >= g.ozr.startDay))) ||
        !!(g.jabrDays && g.jabrDays[key]) || !!(g.protectedDays && g.protectedDays[key]);
    }
    function ozrDaysElapsed(day = todayKey()){
      const o = state && state.gam && state.gam.ozr;
      if(!o || !o.active || !dataDate(o.startDay) || day < o.startDay) return 0;
      return dkDaysBetween(o.startDay, day) + 1;
    }
    function dayStatusInfo(key, pctValue, today = null){
      const g = (state && state.gam) || {};
      let pct = pctValue;
      if(pct == null){
        if(key === (today ?? todayKey())){
          try{ pct = progressParts().pct; }catch(e){ pct = 0; }
        } else {
          const found = (state.finishedDays || []).find(d => d && d.key === key);
          pct = found ? Number(found.pct) || 0 : 0;
        }
      }
      pct = Number(pct) || 0;
      const ozr = isOzrDay(key,today);
      const jabr = isJabrDay(key);
      const hideOzr = !!(g.ozr && g.ozr.hideCalendar);
      if(ozr){
        if(hideOzr){
          if(pct >= 100) return {status:"complete", badgeLabel:"الذكر كامل"};
          if(pct >= 50) return {status:"saved", badgeLabel:"محفوظ"};
          return {status:"hidden", badgeLabel:""};
        }
        if(pct >= 100) return {status:"ozr", badgeLabel:"عذر · الذكر كامل"};
        if(pct > 0) return {status:"ozr", badgeLabel:"عذر · ذكر ناقص"};
        return {status:"ozr", badgeLabel:"عذر"};
      }
      if(pct >= 100) return {status:"complete", badgeLabel:"كامل"};
      if(pct >= 50 || (pct > 0 && g.explicitDays && g.explicitDays[key])) return {status:"saved", badgeLabel:"محفوظ"};
      if(jabr) return {status:"jabr", badgeLabel:"جبر"};
      if(g.protectedDays && g.protectedDays[key]) return {status:"paused", badgeLabel:"إيقاف مؤقت"};
      return {status:"missed", badgeLabel:pct > 0 ? "مفقود" : ""};
    }
    function startOzr(startDay = todayKey()){
      const g = state.gam || (state.gam = gamDefaults());
      const today = todayKey();
      const minDay = dkAddDays(today, -14);
      if(!dataDate(startDay) || startDay > today || startDay < minDay) return false;
      const prevHide = !!(g.ozr && g.ozr.hideCalendar);
      g.ozr = {active:true, startDay, promptedDay:"", hideCalendar:prevHide};
      g.ozrDays = g.ozrDays || {};
      g.protectedDays = g.protectedDays || {};
      g.jabrDays = g.jabrDays || {};
      let d = startDay, guard = 0;
      while(d <= today && guard++ < 30){
        if(g.jabrDays[d]){
          delete g.jabrDays[d];
          g.grace = Math.min(2, (Number(g.grace) || 0) + 1);
        }
        g.ozrDays[d] = true;
        g.protectedDays[d] = true;
        d = dkAddDays(d, 1);
      }
      renderPrayers(); renderQuran(); renderGamification();
      saveData();
      toast("فترة الراحة بدأت. الصلاة والقرآن متوقفين مؤقتًا، والأذكار شغّالة");
      return true;
    }
    function endOzr(){
      const g = state.gam || (state.gam = gamDefaults());
      g.ozr = {...(g.ozr || {}), active:false, promptedDay:""};
      renderPrayers(); renderQuran(); renderGamification();
      saveData();
      toast("عادت الصلاة والقرآن لجدولك اليومي تلقائيًا");
    }
    function renderOzrSettings(){
      const g = state.gam || {};
      const active = isOzrActive();
      const today = todayKey();
      const startWrap = $("#ozrStartWrap"), inp = $("#ozrStartInput"), btn = $("#ozrToggleBtn"), hide = $("#ozrHideCal"), line = $("#ozrStatusLine");
      if(startWrap) startWrap.classList.toggle("hidden", active);
      if(inp){
        inp.min = dkAddDays(today, -14);
        inp.max = today;
        if(!inp.value || inp.value > today) inp.value = today;
      }
      if(btn){
        btn.textContent = active ? "إنهاء العذر عند الطهر" : "بدء العذر";
        btn.classList.toggle("gold", active);
      }
      if(hide) hide.checked = !!(g.ozr && g.ozr.hideCalendar);
      if(line){
        if(active){
          const days = ozrDaysElapsed(today);
          let startTxt = g.ozr.startDay;
          try{ startTxt = dkParse(g.ozr.startDay).toLocaleDateString("ar-EG", {day:"numeric", month:"long"}); }catch(e){}
          line.textContent = "مفعّل من " + startTxt + " (اليوم " + fmt(days) + ") — هدف اليوم مضبوط على الأذكار فقط، والسلسلة وختمات القرآن محفوظة.";
        } else {
          line.textContent = "غير مفعّل حاليًا.";
        }
      }
    }
    function levelInfo(points, levelBest = 0){
      const p = Number(points) || 0;
      let idx = 0;
      LEVELS.forEach((l, i) => { if(p >= l.min) idx = i; });
      const remembered = Math.min(LEVELS.length - 1, Math.floor(Number(levelBest) || 0));
      idx = Math.max(idx, remembered);
      const cur = LEVELS[idx], next = LEVELS[idx + 1] || null;
      const stars = p > 100000 ? Math.floor((p - 100000) / 25000) : 0;
      const starText = stars > 0 ? " " + "⭐".repeat(Math.min(5, stars)) + (stars > 5 ? "×" + fmt(stars) : "") : "";
      const nextStarAt = 100000 + (stars + 1) * 25000;
      const pct = next
        ? Math.min(100, Math.max(0, Math.round((p - cur.min) / Math.max(1, next.min - cur.min) * 100)))
        : Math.min(100, Math.max(0, Math.round(((p - (100000 + stars * 25000)) / 25000) * 100)));
      return {idx, cur, next, stars, starText, pct, remaining: next ? Math.max(0, next.min - p) : Math.max(0, nextStarAt - p)};
    }
    function rememberHighestLevel(profile){
      profile.gam.levelBest = levelInfo(profile.points, profile.gam.levelBest).idx;
    }
    function gamBand(pct){ return pct >= 100 ? "done" : pct >= 70 ? "close" : pct >= 30 ? "mid" : "start"; }
    function quoteOfDay(pct, day = todayKey()){
      const band = gamBand(Number(pct) || 0);
      const pool = QUOTES.filter(x => x.b === band);
      const list = pool.length ? pool : QUOTES;
      const n = Number(day.replace(/-/g, "")) || 1;
      return list[n % list.length];
    }
    function renderDailyQuote(pct, text, source, comment, day){
      const quote = quoteOfDay(pct, day);
      if(text) text.textContent = quote.k === "quran" ? "﴿" + quote.t + "﴾" : (quote.k === "hadith" ? "«" + quote.t + "»" : quote.t);
      if(source) source.textContent = quote.k === "hikma" ? "حكمة" : quote.s;
      if(comment) comment.textContent = quote.c || "";
    }
    function gamDayCounted(key, map, pctToday){
      const g = state.gam || {};
      const isToday = key === todayKey();
      if(isToday && g.paused) return false;
      if(isOzrDay(key) || isJabrDay(key)) return false;
      const pct = Number(isToday ? pctToday : map[key]) || 0;
      return pct >= 50 || (pct > 0 && !!(g.explicitDays && g.explicitDays[key]));
    }
    function computeStreak(){
      const map = {};
      (state.finishedDays || []).forEach(d => { if(d && d.key) map[d.key] = Math.max(Number(map[d.key]) || 0, Number(d.pct) || 0); });
      let pctToday = 0;
      try{ pctToday = progressParts().pct; }catch(e){}
      const g = state.gam || {};
      let cursor = todayKey();
      if(!gamDayCounted(cursor, map, pctToday) && !isStreakProtected(cursor, g)) cursor = dkAddDays(cursor, -1);
      let streak = 0, guard = 0;
      while(guard++ < 4000){
        if(gamDayCounted(cursor, map, pctToday)) streak++;
        else if(!isStreakProtected(cursor, g)) break;
        cursor = dkAddDays(cursor, -1);
      }
      return streak;
    }
    function evalBadges(silent){
      const g = state.gam;
      if(!g) return [];
      const today = todayKey();
      try{ logDhikr(); }catch(e){}
      const log = (state.dhikrLog || {})[today] || {};
      const dhikrToday = (Number(log.istighfar) || 0) + (Number(log.salat) || 0);
      let pct = 0;
      try{ pct = progressParts().pct; }catch(e){}
      const streak = computeStreak();
      const nightLog = state.night?.nightLog || {};
      const nightVals = Object.values(nightLog).map(v => Number(v) || 0);
      const maxNight = Math.max(Number(state.night?.today) || 0, ...nightVals);
      const qualifiedNights = nightVals.filter(v => v >= 25000).length;
      const cycles = Number(state.night?.cycles) || 0;
      const totalKhatmas = Number(state.quran?.totalKhatmas) || 0;
      const himmaMax = (state.counters || []).reduce((mx, c) => {
        const base = Math.max(100, Number(c.target) || 100);
        return Math.max(mx, (Number(c.count) || 0) / base);
      }, 0);
      const checks = {
        first_step: (Number(state.points) || 0) > 0,
        full_day: pct >= 100,
        streak3: streak >= 3,
        streak7: streak >= 7,
        streak30: streak >= 30,
        streak365: streak >= 365,
        streak100: streak >= 100,
        khatma: (Number(state.monthlyDone && state.monthlyDone.khatma) || 0) >= 30,
        dhikr1000: dhikrToday >= 1000,
        kahf: !!(state.weeklyDone && state.weeklyDone.kahf),
        backup: !!g.backedUp,
        "g2-night-quarter": maxNight >= 25000,
        "g2-night-half": maxNight >= 50000,
        "g2-night-full": maxNight >= 100000,
        "g2-night-luzum": qualifiedNights >= 10,
        "g2-night-dawam": qualifiedNights >= 30,
        "g2-names-1": cycles >= 1,
        "g2-names-5": cycles >= 5,
        "g2-khatmas-5": totalKhatmas >= 5,
        "g2-himma-3": himmaMax >= 3,
        "g2-himma-10": himmaMax >= 10,
        "g2-himma-30": himmaMax >= 30,
        "g2-ramadan": !!(state.ramadan && (state.ramadan.tarawih || state.ramadan.tahajjud))
      };
      const got = [];
      BADGES.forEach(b => {
        if(checks[b.id] && !g.badges[b.id]){ g.badges[b.id] = today; got.push(b); }
      });
      if(got.length){
        saveDataSoon();
        if(!silent) got.forEach(b => gamiCelebrate(b.emoji, "شارة جديدة: " + b.name, b.desc));
      }
      return got;
    }
    let gamiQueue = [], gamiCelebrating = false, gamiTimer = null, gamiFirstRender = true;
    let gamiPreviousFocus = null, gamiLevelTimer = null;
    function levelNoticeEnabled(g){ return g.fxLevel == null ? g.fx !== false : g.fxLevel !== false; }
    function gamiAnnounceLevel(level){
      if(!levelNoticeEnabled(state.gam)) return;
      const notice = $("#gamiLevelNotice");
      if(!notice) return;
      notice.textContent = "🏆 وصلت لمستوى «" + level.name + "»";
      notice.classList.add("show");
      clearTimeout(gamiLevelTimer);
      gamiLevelTimer = setTimeout(() => { notice.classList.remove("show"); notice.textContent = ""; }, 3200);
    }
    function gamiCelebrate(emoji, title, body){
      if(state.gam && state.gam.fx === false) return;
      gamiQueue.push({emoji, title, body});
      if(!gamiCelebrating){ gamiPreviousFocus = document.activeElement; gamiShowNext(); }
    }
    function gamiShowNext(){
      const box = $("#gamiCelebrate");
      if(!box) return;
      const item = gamiQueue.shift();
      if(!item){
        gamiCelebrating = false;
        box.classList.remove("open");
        if(gamiPreviousFocus && gamiPreviousFocus.isConnected) gamiPreviousFocus.focus();
        gamiPreviousFocus = null;
        return;
      }
      gamiCelebrating = true;
      $("#gamiCelEmoji").textContent = item.emoji;
      $("#gamiCelTitle").textContent = item.title;
      $("#gamiCelBody").textContent = item.body || "";
      box.classList.add("open");
      const close = $("#gamiCelClose");
      if(close && close.focus) close.focus();
      clearTimeout(gamiTimer);
      gamiTimer = setTimeout(gamiShowNext, 4200);
    }
    function gamiCloseCurrent(){ clearTimeout(gamiTimer); gamiShowNext(); }
    let gamiBusy = false;
    function renderGamification(){
      if(!state.user || gamiBusy) return;
      gamiBusy = true;
      try{
        const g = state.gam || (state.gam = gamDefaults());
        ensureQuests();
        const li = levelInfo(state.points, state.gam?.levelBest);
        const streak = computeStreak();
        if(streak > (Number(g.streakBest) || 0)) g.streakBest = streak;
        const mile = Math.floor(streak / 14);
        if(streak < 14){
          g.jabrStreakMile = 0;
        } else if(mile > (Number(g.jabrStreakMile) || 0)){
          g.jabrStreakMile = mile;
          if((Number(g.grace) || 0) < 2){
            g.grace = (Number(g.grace) || 0) + 1;
            if(!gamiFirstRender) toast("كسبت يوم جبر 🕊️ — يغطي يومًا واحدًا فائتًا تلقائيًا");
          }
        }
        const lvTop = $("#uiLevel");
        if(lvTop) lvTop.textContent = (li.cur.e ? li.cur.e + " " : "") + li.cur.name;
        const chip = $("#gamiLevelChip");
        if(chip) chip.innerHTML = (li.cur.e || "🏆") + " <b>" + li.cur.name + "</b> · " + fmt(state.points) + " نقطة";
        const st = $("#gamiStreakChip");
        if(st){
          const best = Math.max(Number(g.streakBest) || 0, streak);
          let stTxt;
          if(isOzrActive()) stTxt = (g.ozr?.hideCalendar ? "🌿 السلسلة محفوظة" : "🌸 فترة راحة — السلسلة محفوظة") + (streak > 0 ? " (" + fmt(streak) + ")" : "");
          else if(g.paused) stTxt = "⏸ السلسلة موقوفة مؤقتًا";
          else if(streak > 0) stTxt = "🔥 <b>" + fmt(streak) + "</b> يوم متتابع" + (best > streak ? " · أطول سلسلة " + fmt(best) : "");
          else if(best > 0) stTxt = "🌱 أطول سلسلة: <b>" + fmt(best) + "</b> يوم — النهاردة بداية";
          else stTxt = "🌱 بداية";
          st.innerHTML = stTxt + ((Number(g.grace) || 0) ? " · 🕊️ " + fmt(g.grace) + " جبر" : "");
        }
        const cc = $("#gamiConsistencyChip");
        if(cc){
          const c30 = computeRolling30Consistency();
          cc.innerHTML = "📅 ثبات ٣٠ يومًا: <b>" + fmt(c30.consistent) + "/" + fmt(c30.total) + "</b> (" + fmt(c30.pct) + "٪)";
        }
        const bar = $("#gamiLevelBar");
        if(bar) bar.style.width = li.pct + "%";
        const hint = $("#gamiLevelHint");
        if(hint) hint.textContent = li.next ? "فاضل " + fmt(li.remaining) + " نقطة للمستوى «" + li.next.name + "» (شارة تقدير)" : "وصلت أعلى مستوى — ربنا يبارك في وردك.";
        const wl = $("#gamiWeekLine");
        if(wl){
          const wc = weekCountedDays();
          const tp = rewardPointsToday();
          wl.innerHTML = "سجل الورد: <b>" + fmt(wc) + "</b> أيام فيها ورد مكتمل" + (tp ? " · مكافآت النهاردة " + fmt(tp) + " نقطة" : "");
        }
        const rl = $("#gamiReturnLine");
        if(rl) rl.textContent = returnLine();
        const dl = $("#gamiDayLine");
        if(dl){
          const line = wardDayStatus(todayKey()) ? "" : returnLine();
          dl.textContent = line;
          dl.classList.toggle("hidden", !line);
        }
        let pct = 0;
        try{ pct = progressParts().pct; }catch(e){}
        const dp = $("#gamiDayPct"), db = $("#gamiDayBar"), dh = $("#gamiDayHint");
        if(dp) dp.textContent = fmt(pct) + "٪";
        if(db) db.style.width = pct + "%";
        if(dh){
          let done = 0, total = 0;
          try{ const pp = progressParts(); done = pp.done; total = pp.total; }catch(e){}
          dh.textContent = "أنجزت " + fmt(Math.round(done * 10) / 10) + " من " + fmt(total) + " عنصرًا" +
            (pct >= 100 ? " — يوم كامل، تقبّل الله." : (pct >= 50 ? " — اليوم محسوب في السلسلة." : " — عند ٥٠٪ يتحسب اليوم في السلسلة."));
        }
        renderMotivationCard();
        renderDailyQuote(pct, $("#gamiQuoteText"), $("#gamiQuoteSrc"), $("#gamiQuoteComment"));
        renderQuests();
        gamiUpdateBar();
        const lv = $("#gamiLevels");
        if(lv) lv.innerHTML = LEVELS.map((l, i) =>
          '<div class="lvl ' + (i === li.idx ? "current" : (i < li.idx ? "passed" : "")) + '">' +
          '<span class="ln">' + (i < li.idx ? "✓ " : "") + (l.e ? l.e + " " : "") + l.name + '</span>' +
          '<span class="lp">' + fmt(l.min) + ' نقطة</span></div>').join("");
        const bg = $("#gamiBadges");
        if(bg) bg.innerHTML = BADGES.map(b => {
          const got = g.badges[b.id];
          const when = got ? ' · <span dir="ltr">' + got.slice(8, 10).replace(/^0/, "") + "/" + got.slice(5, 7).replace(/^0/, "") + '</span>' : "";
          return '<div class="badge-item ' + (got ? "" : "locked") + '" title="' + b.desc + '">' +
            '<span class="be">' + b.emoji + '</span><span class="bn">' + b.name + '</span>' +
            '<span class="bd">' + (got ? "تم" + when : b.desc) + '</span></div>';
        }).join("");
        const prevLevel = Number(g.lastLevel) || 0;
        if(!gamiFirstRender && li.idx > prevLevel) gamiAnnounceLevel(li.cur);
        g.lastLevel = li.idx;
        checkNightMilestones(gamiFirstRender);
        evalBadges(gamiFirstRender);
        const gl = $("#gamiGraceLine");
        if(gl) gl.textContent = "أيام الجبر المتاحة: " + fmt(Math.min(2, Number(g.grace) || 0)) + " من ٢ — تكسب يوم جبر كل ١٤ يوم التزام متتالي (يغطي يومًا واحدًا فائتًا فقط).";
        const ozrBanner = $("#ozrPromptBanner");
        if(ozrBanner){
          const today = todayKey();
          const showPrompt = isOzrActive(today) && ozrDaysElapsed(today) >= 8 && g.ozr?.promptedDay !== today;
          ozrBanner.classList.toggle("hidden", !showPrompt);
        }
        try{ renderOzrSettings(); }catch(e){}
        const hap = $("#gamiHaptics");
        if(hap) hap.checked = g.haptics !== false;
        try{ applyTheme(); renderThemeSelect(); }catch(e){}
        const rPrev = $("#ramadanPreview");
        if(rPrev) rPrev.checked = !!g.ramadanPreview;
        try{ renderRamadan(); }catch(e){}
        const pz = $("#gamiPause");
        if(pz) pz.checked = !!g.paused;
        const fx = $("#gamiFx");
        if(fx) fx.checked = g.fx !== false;
        const fxLevel = $("#gamiFxLevel");
        if(fxLevel) fxLevel.checked = levelNoticeEnabled(g);
        const wm = $("#weightModeSelect"), wmh = $("#weightModeHint");
        if(wm) wm.value = g.weightMode === "fard50" ? "fard50" : "equal";
        if(wmh) wmh.textContent = g.weightMode === "fard50"
          ? "الفروض الخمسة تمثل ٥٠٪ من نسبة اليوم، وبإتمامها وحدها يُحتسب اليوم في السلسلة."
          : "كل عنصر مفعّل له نفس الوزن في نسبة الإنجاز اليومية.";
        gamiFirstRender = false;
      } finally { gamiBusy = false; }
    }
    /* ---------- تحدي الأذكار المتزايد: الهدف بيزيد ١٠٪ كل يوم توصله ---------- */
    function chalStepSize(c){ return Math.max(10, Math.round(((Number(c.min) || 100) * 0.1) / 10) * 10); }
    function chalTargetFor(c, step){
      const base = Number(c.min) || 100;
      return Math.min(CHAL_MAX, base + Math.max(0, Number(step) || 0) * chalStepSize(c));
    }
    function counterStepFromTarget(c){
      const base = Number(c.min) || 100;
      return Math.max(0, Math.round((Math.max(base, Number(c.target) || base) - base) / chalStepSize(c)));
    }
    function chalHintHTML(c){
      const g = state.gam;
      if(!g || !g.chal) return "";
      const step = Number(g.chal[c.id]) || 0;
      if(!step) return "";
      const ev = (g.lastEvent || {})[c.id];
      const txt = ev === "down"
        ? "⚡ الهدف نزل خطوة بعد يوم ناقص — ترجع تكسبها بسهولة"
        : "⚡ تحدي متزايد: هدف النهاردة " + fmt(c.target) + " بعد ما وصلت هدف اليوم اللي فات";
      return '<div class="chal-hint">' + txt + '</div>';
    }
    function onCounterTargetHit(c){
      const g = state.gam;
      if(!g || !c) return;
      const today = todayKey();
      g.hits = g.hits || {};
      if(g.hits[c.id] === today) return;
      g.hits[c.id] = today;
      g.chal = g.chal || {};
      g.nextTarget = g.nextTarget || {};
      g.lastEvent = g.lastEvent || {};
      const step = Math.min(999, (Number(g.chal[c.id]) || 0) + 1);
      g.chal[c.id] = step;
      g.nextTarget[c.id] = chalTargetFor(c, step);
      g.lastEvent[c.id] = "up";
      saveDataSoon();
    }
    function gamRollover(prevDay, currentDay = todayKey()){
      const g = state.gam;
      if(!g) return;
      g.chal = g.chal || {}; g.nextTarget = g.nextTarget || {}; g.lastTarget = g.lastTarget || {};
      g.lastEvent = g.lastEvent || {}; g.hits = g.hits || {}; g.protectedDays = g.protectedDays || {};
      g.jabrDays = g.jabrDays || {}; g.ozrDays = g.ozrDays || {};
      const log = (state.dhikrLog || {})[prevDay] || {};
      /* يوم الجبر أو العذر أو الوقفة يصل الأيام المسجلة، من غير ما يزوّد عددها.
         ويوم الجبر يغطي يومًا واحدًا فائتًا فقط ولا يغطي يومين متتاليين أبدًا. */
      const pctByDay = {};
      (state.finishedDays || []).forEach(d => {
        if(d && d.key) pctByDay[d.key] = Math.max(Number(pctByDay[d.key]) || 0, Number(d.pct) || 0);
      });
      let day = prevDay;
      let guard = 0;
      while(day < currentDay && guard++ < 4000){
        if(g.ozr?.active && (!g.ozr.startDay || day >= g.ozr.startDay)){
          g.ozrDays[day] = true;
          g.protectedDays[day] = true;
        } else if(!gamDayCounted(day, pctByDay, 0) && !isStreakProtected(day, g)){
          const before = dkAddDays(day, -1);
          if(g.paused) g.protectedDays[day] = true;
          else if((Number(g.grace) || 0) > 0 && !g.jabrDays[before] && (gamDayCounted(before, pctByDay, 0) || (g.ozrDays && g.ozrDays[before]) || (g.protectedDays && g.protectedDays[before] && !g.jabrDays[before]))){
            g.grace = Math.max(0, (Number(g.grace) || 0) - 1);
            g.jabrDays[day] = true;
            g.protectedDays[day] = true;
          }
        }
        day = dkAddDays(day, 1);
      }
      state.counters.forEach(c => {
        const prevTarget = Number(g.lastTarget[c.id]) || Number(c.target) || (Number(c.min) || 100);
        const prevCount = Number(log[c.id]) || 0;
        const step = Number(g.chal[c.id]) || 0;
        if(g.nextTarget[c.id]){
          c.target = g.nextTarget[c.id];
          delete g.nextTarget[c.id];
          g.lastEvent[c.id] = "up";
        } else if(step > 0 && prevCount < prevTarget){
          const ns = Math.max(0, step - 1);
          g.chal[c.id] = ns;
          c.target = chalTargetFor(c, ns);
          g.lastEvent[c.id] = "down";
        }
        g.lastTarget[c.id] = c.target;
        if(g.hits[c.id] && g.hits[c.id] !== currentDay) delete g.hits[c.id];
      });
    }
    (function bindGami(){
      const box = $("#gamiCelebrate"), btn = $("#gamiCelClose");
      if(btn) btn.addEventListener("click", gamiCloseCurrent);
      if(box) box.addEventListener("click", e => { if(e.target === box) gamiCloseCurrent(); });
      document.addEventListener("keydown", e => {
        if(!gamiCelebrating) return;
        if(e.key === "Escape"){ e.preventDefault(); gamiCloseCurrent(); }
        if(e.key === "Tab"){ e.preventDefault(); if(btn) btn.focus(); }
      });
    })();

    let lazyTabs = {};
    /* الصفحات اللي مش ظاهرة (الإعدادات، الأجندة) بتترسم أول مرة تتفتح بس —
       ده بيقصّر وقت الفتح الأول على الموبايل */
    function ensureTab(tab, reportTabId){
      if(tab === "settings" && !lazyTabs.settings){ lazyTabs.settings = true; try{ renderSettings(); renderAccounts(); renderNotifSettings(); }catch(e){} }
      if(tab === "agenda" && !lazyTabs.agenda){ lazyTabs.agenda = true; try{ renderAgenda(); }catch(e){} }
      if(tab === "reports"){ try{ selectReportTab(document.getElementById(reportTabId)); renderWardYesterday(); }catch(e){} }
    }
    function getRamadanInfo(date = new Date()){
      if(state.gam?.ramadanPreview) return {isRamadan:true, day:12, isLastTen:false, preview:true};
      const adj = Number(state.prayerPrefs?.hijriAdjust) || 0;
      const wall = cityWallParts(date);
      const {month, day} = readOccasionHijriDay(new Date(wall.year, wall.month - 1, wall.day, 12), adj);
      return {isRamadan:month === 9, day:day || 0, isLastTen:month === 9 && day >= 21, preview:false};
    }
    function resolveSeasonBanner(d = new Date(), adj = Number(state.prayerPrefs?.hijriAdjust) || 0, pt = null){
      try{
        const wall = cityWallParts(d);
        const cityDate = new Date(wall.year, wall.month - 1, wall.day, 12);
        const adjD = new Date(wall.year, wall.month - 1, wall.day + adj, 12);
        const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {month:"numeric", day:"numeric"}).formatToParts(adjD);
        const m = parseInt(parts.find(p => p.type === "month")?.value, 10) || 0;
        const day = parseInt(parts.find(p => p.type === "day")?.value, 10) || 0;
        const mName = new Intl.DateTimeFormat("ar-EG-u-ca-islamic-umalqura", {month:"long"}).format(adjD);
        const isSacredMonth = (m === 1 || m === 7 || m === 11 || m === 12);
        let season = null;
        if(m === 10 && day >= 1 && day <= 3) season = {t:"🎉 عيد فطر مبارك · تقبل الله منا ومنكم", s:"أيام فرح وبهجة — كل عام وأنتم بخير"};
        else if(m === 12 && day >= 10 && day <= 13) season = {t:"🎉 عيد أضحى مبارك · تقبل الله منا ومنكم", s:"أيام عيد وتكبير — كل عام وأنتم بخير"};
        else if(m === 12 && day >= 1 && day <= 9) season = {t:"✨ العشر الأوائل من ذي الحجة · اليوم " + fmt(day), s: day === 9 ? "يوم عرفة — صيامه يكفّر سنتين" : "خير أيام الدنيا — أكثروا من التكبير والذكر"};
        else if(day === 1 && m !== 1) season = {t:"🌙 غُرّة وهلال شهر " + mName, s:"اللهم أهله علينا باليُمن والإيمان والسلامة والإسلام"};
        const dow = cityDate.getDay();
        if(dow === 4 || dow === 5){
          const times = pt || getTodayPrayerTimes(d);
          const afterMaghrib = wall.hour * 60 + wall.minute >= (times?.maghrib ?? 1080);
          if((dow === 4 && afterMaghrib) || (dow === 5 && !afterMaghrib)){
            const friTitle = dow === 4 ? "🌿 ليلة الجمعة المباركة" : "🌿 يوم الجمعة المبارك";
            const friSub = "أكثروا من الصلاة على النبي ﷺ";
            if(!season){
              season = {t:friTitle, s:friSub};
            } else {
              season = {t:season.t + " · " + friTitle, s:season.s + " · " + friSub};
            }
          }
        }
        if(isSacredMonth){
          if(!season){
            season = {t:"🌿 من الأشهر الحُرُم (" + mName + ")", s:"فاجتهد في الطاعة واجتنب الظلم"};
          } else {
            season = {t:season.t, s:season.s + " · من الأشهر الحُرُم (" + mName + ")"};
          }
        }
        return season;
      }catch(e){ return null; }
    }
    function renderRamadan(){
      const now = new Date();
      const info = getRamadanInfo(now);
      $("#ramadanCard").classList.toggle("hidden", !info.isRamadan);
      renderOccasionBanner(now, info);
      if(!info.isRamadan) return;
      const r = state.ramadan || (state.ramadan = {tarawih:false, tahajjud:false});
      const items = [["tarawih", "صلاة التراويح", "بعد صلاة العشاء"]];
      if(info.isLastTen || info.preview) items.push(["tahajjud", "صلاة التهجد (العشر الأواخر)", "قيام الثلث الأخير من الليل"]);
      if($("#ramadanDeeds")) $("#ramadanDeeds").innerHTML = items.map(([k, title, sub]) => `
        <div class="deed"><div class="deed-line">
          <div style="flex:1 1 auto;min-width:0"><span class="dname">${title}</span><span class="dmeta">${sub}</span></div>
          <button class="donebtn ${r[k] ? "done" : ""}" data-ramadan-done="${k}" aria-pressed="${!!r[k]}">${r[k] ? "تم ✓" : "تم"}</button>
        </div></div>`).join("");
    }
    document.addEventListener("click", e => {
      const rd = e.target.closest("[data-ramadan-done]");
      if(rd){
        const k = rd.dataset.ramadanDone;
        state.ramadan = state.ramadan || {tarawih:false, tahajjud:false};
        state.ramadan[k] = !state.ramadan[k];
        renderRamadan();
        try{ evalBadges(false); }catch(err){}
        saveData();
      }
    });
    function renderAll(){
      lazyTabs = {};
      $("#uiPoints").textContent = fmt(state.points);
      renderPrayers({deferProgress:true}); renderWird(); try{ renderAdhkar(); }catch(e){} renderCounters(); renderQuran(); renderCustom();
      if($("#page-agenda").classList.contains("active")) renderAgenda();
      try{ renderMoodDaily(); }catch(e){}
      if(state.user) renderWardYesterday();
      try{ renderDayStartLine(); }catch(e){}
      updateProgress();
    }
    /* ---------- بدء التطبيق: استرجاع حسابات الموبايل والدخول التلقائي ---------- */
    async function startApp(){
    const login = $("#loginScreen");
    login.inert = true;
    try{ await loadUsersIndex(); }
    catch(e){
      $("#loginErr").textContent = "تعذّر تجهيز الحسابات المحفوظة. حدّث الصفحة من رابط التطبيق وتأكد من مساحة التخزين.";
      $("#loginForm").querySelector('button[type="submit"]').disabled = true;
      $("#showCreateBtn").disabled = true;
      return;
    }finally{
      login.inert = false;
    }
    setSaveStatus();
    refreshInstallUI();
    const sessionRec = usersIndex.users.find(u => u.id === usersIndex.sessionUserId) || null;
    const lastRec = usersIndex.users.find(u => u.id === usersIndex.lastUserId) || null;
    if(lastRec) $("#loginName").value = lastRec.name;
    if(sessionRec){
      enterUser(sessionRec, true);
    } else {
      if(lastRec){
        /* تحميل بيانات آخر حساب في الذاكرة عشان خلفية الدخول تبقى بصوره المحفوظة،
           من غير دخول فعلي — وبعدها نرجع الحالة لوضع «مش داخل» */
        loadDataFor(lastRec.id);
        state.user = null; state.userId = null;
      }
      applyLoginBg();
      renderSavedUsers();
    }

    /* ---------- Service worker: offline after first visit ---------- */
    }
    void startApp();
    if("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")){
      navigator.serviceWorker.addEventListener("message", event => {
        const notice = event.data;
        if(notice?.type !== "ALWIRD_OPEN_NOTIFICATIONS" || !state.user || document.visibilityState !== "visible") return;
        if(notice.userId === state.userId && state.notifs.some(n => n.systemId === notice.id)) openNotificationInbox();
        void syncSystemNotifications(true);
      });
      const hadController = !!navigator.serviceWorker.controller;
      let swReloadNotified = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if(!hadController || swReloadNotified) return;
        swReloadNotified = true;
        toast("يوجد تحديث جديد للتطبيق — أعد تحميل الصفحة");
      });
      navigator.serviceWorker.register("sw.js", {updateViaCache:"none"}).then(registration => {
        let updateInFlight = false;
        const updateWhenOnline = () => {
          if(!navigator.onLine || updateInFlight) return;
          updateInFlight = true;
          registration.update().catch(() => {}).finally(() => { updateInFlight = false; });
        };
        let optionalCachingScheduled = false;
        const canCacheOptionalAssets = () => {
          const connection = navigator.connection;
          return navigator.onLine !== false && !connection?.saveData &&
            connection?.effectiveType !== "slow-2g" && connection?.effectiveType !== "2g";
        };
        const scheduleOptionalCaching = () => {
          if(optionalCachingScheduled || !canCacheOptionalAssets()) return;
          optionalCachingScheduled = true;
          const cacheWhenReady = () => navigator.serviceWorker.ready.then(reg => {
            if(canCacheOptionalAssets()) reg.active?.postMessage({type:"CACHE_BACKGROUND_ASSETS"});
          }).catch(() => {}).finally(() => { optionalCachingScheduled = false; });
          if(typeof window.requestIdleCallback === "function"){
            window.requestIdleCallback(cacheWhenReady, {timeout:15000});
          }else{
            window.setTimeout(cacheWhenReady, 10000);
          }
        };
        window.addEventListener("online", () => {
          updateWhenOnline();
          scheduleOptionalCaching();
        });
        scheduleOptionalCaching();
      }).catch(() => {});
    }
    /* طلب تثبيت التخزين: بيقلل احتمال إن النظام يمسح بيانات التطبيق لو ما اتفتحش فترة */
    if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
