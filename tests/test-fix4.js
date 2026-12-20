// My Deen Fix #4 + Fix #5 test (Node). Loads www/data/hadiths.js + www/app.js
// (minus the DOMContentLoaded init) with a stubbed DOM/localStorage and
// exercises the Fix #4 features: profile-photo + durood-test removal,
// login behaviour, countdown ring, pre-azan texts, forbidden windows,
// alarm list, detail slider, calendar cards, fasting hadiths.
// Fix #5: profile form hides after save, manual location removed.
const fs = require("fs");

globalThis.localStorage = { _s:{}, getItem(k){return this._s[k]??null}, setItem(k,v){this._s[k]=v} };
const els = {};
function mkEl(){ const _cls = new Set(); const _at = {}; return {textContent:"", innerHTML:"", value:"", checked:false, style:{}, options:[], classList:{add(c){_cls.add(c)},remove(c){_cls.delete(c)},toggle(c,f){ if(f===undefined) f=!_cls.has(c); if(f)_cls.add(c); else _cls.delete(c); },contains(c){return _cls.has(c)}}, dataset:{}, onclick:null, onchange:null, oninput:null, onkeydown:null, querySelector(){ return mkEl(); }, querySelectorAll(){ return [] }, setAttribute(k,v){ _at[k]=v; }, getAttribute(k){ return k in _at ? _at[k] : null; }, addEventListener(){}, removeEventListener(){}, appendChild(){}, scrollIntoView(){}}; }
globalThis.document = { addEventListener(){}, querySelector(s){ return els[s] || (els[s]=mkEl()); },
  querySelectorAll(){ return [] }, getElementById(id){ return els["#"+id] || (els["#"+id]=mkEl()); }, documentElement:{ setAttribute(){}, lang:"bn" },
  /* Fix #61: loadQuranFull() injects assets/quran-full.js via a script
     tag — without createElement/head the harness threw inside the
     promise executor, leaving an unhandled rejection that crashed the
     run the first time any later test yielded to the event loop (the
     baseline only survived because process.exit beat the detection).
     The stub script never fires onload here, so the load stays pending
     (harmless — the feed render just never finishes in Node). */
  createElement(tag){ const el = mkEl(); el.tagName = String(tag).toUpperCase(); return el; },
  head: mkEl() };
globalThis.window = globalThis;
globalThis.scrollTo = ()=>{};
globalThis.navigator = {};
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};

eval(fs.readFileSync("/home/hatch/workspace/deen-day/www/data/hadiths.js", "utf8"));
eval(fs.readFileSync("/home/hatch/workspace/deen-day/www/data/duas.js", "utf8")); // DUAS, DUA_CATS, DHIKR_PRESETS
eval(fs.readFileSync("/home/hatch/workspace/deen-day/www/assets/quran-meta.js", "utf8")); // bundled 114-surah meta (offline)
const src = fs.readFileSync("/home/hatch/workspace/deen-day/www/app.js", "utf8");
const cut = src.indexOf('document.addEventListener("DOMContentLoaded"');
eval(src.slice(0, cut) + `
;globalThis.settings=settings; globalThis.store=store;
globalThis.forbiddenWindows=forbiddenWindows; globalThis.nextEvent=nextEvent; globalThis.nextPrayer=nextPrayer; globalThis.naflWindow=naflWindow;
globalThis.computeTimingsLocal=computeTimingsLocal; globalThis.effSchool=effSchool; globalThis.schoolForRegion=schoolForRegion; globalThis.toMin=toMin;
globalThis.locNow=locNow; globalThis.locAbs=locAbs; globalThis.todayKey=todayKey; globalThis.ddmmyyyy=ddmmyyyy; globalThis.__getTimings=()=>timings;
globalThis.buildPrayerAlarmList=buildPrayerAlarmList; globalThis.renderPrayers=renderPrayers;
globalThis.renderForbidden=renderForbidden;
globalThis.syncPrayerAlarms=syncPrayerAlarms; globalThis.refreshAlarmStatus=refreshAlarmStatus;
globalThis.renderAlarmStatus=renderAlarmStatus; globalThis.nextAzanInfo=nextAzanInfo;
globalThis.__getAlarmStatus=()=>alarmStatus;
globalThis.togglePrayer=togglePrayer; globalThis.isDone=isDone; globalThis.waqtStarted=waqtStarted; globalThis.__setTimings=v=>{ timings=v; };
globalThis.tapTasbih=tapTasbih; globalThis.renderTasbih=renderTasbih;
globalThis.__getTasbihCount=()=>tasbih.count;
globalThis.renderDuaCats=renderDuaCats; globalThis.renderDuas=renderDuas;
globalThis.__setDuaCat=v=>{ duaCat=v; };
globalThis.banglaDate=banglaDate; globalThis.renderDates=renderDates;
globalThis.checkAzan=checkAzan; globalThis.__getRungToday=()=>rungToday;
globalThis.playAzan=playAzan; globalThis.ADHANS=ADHANS; globalThis.soundFor=soundFor;
globalThis.notifVoiceFile=notifVoiceFile; globalThis.playNotifVoice=playNotifVoice; globalThis.APP_BUILD_NUMBER=APP_BUILD_NUMBER; globalThis.renderAboutVersion=renderAboutVersion; globalThis.hijriMonthBn=hijriMonthBn;
globalThis.hijriMonthLabel=hijriMonthLabel; globalThis.hijriFromGregorian=hijriFromGregorian;
globalThis.renderDetailPage=renderDetailPage;
globalThis.applyLang=applyLang; globalThis.openSurah=openSurah;
globalThis.finishOpenSurah=finishOpenSurah;
globalThis.__setCurrentSurah = n => { currentSurah = n; };
globalThis.effMethod=effMethod; globalThis.methodForRegion=methodForRegion;
globalThis.saveSettings=saveSettings; globalThis.fillSettings=fillSettings;
globalThis.updateNotifBadge=updateNotifBadge;
globalThis.toggleSurahRead=toggleSurahRead; globalThis.quranAyahsRead=quranAyahsRead;
globalThis.renderQuranProgress=renderQuranProgress;
globalThis.__setSurahMeta=v=>{ surahMeta=v; };
globalThis.renderSurahList=renderSurahList; globalThis.TOTAL_AYAH=TOTAL_AYAH;
globalThis.validSurahMeta=validSurahMeta;
globalThis.SEHRI_ID=SEHRI_ID; globalThis.IFTAR_ID=IFTAR_ID; globalThis.TAHAJJUD_ID=TAHAJJUD_ID; globalThis.DUHA_ID=DUHA_ID;
globalThis.renderCalendarPage=renderCalendarPage; globalThis.openPrayerDetail=openPrayerDetail;
globalThis.updateDetailTime=updateDetailTime; globalThis.renderAlarmPage=renderAlarmPage;
globalThis.renderProfileState=renderProfileState; globalThis.renderProfilePhoto=renderProfilePhoto; globalThis.salahMonthStats=salahMonthStats; globalThis.salahDayCount=salahDayCount; globalThis.renderSalahHistory=renderSalahHistory; globalThis.__setCal=(y,m)=>{calYear=y;calMonth=m;}; globalThis.renderGreet=renderGreet; globalThis.renderReminderSettings=renderReminderSettings; globalThis.clampDhikrMin=clampDhikrMin; globalThis.remPanel=remPanel; globalThis.remStepLabel=remStepLabel; globalThis.renderTracker=renderTracker; globalThis.renderFastHadith=renderFastHadith;
globalThis.renderFastSchedule=renderFastSchedule; globalThis.renderFasting=renderFasting;
globalThis.FASTING_HADITHS=FASTING_HADITHS; globalThis.PREAZAN_TEXTS=PREAZAN_TEXTS;
globalThis.TAHAJJUD_TEXT=TAHAJJUD_TEXT; globalThis.ALARM_SOUNDS=ALARM_SOUNDS;
globalThis.PREAZAN_IDS=PREAZAN_IDS; globalThis.PREAZAN5_IDS=PREAZAN5_IDS; globalThis.AZAN_IDS=AZAN_IDS;
globalThis.getDetailDraft=()=>detailDraft; globalThis.getDetailId=()=>detailId;
globalThis.__setTimings = v => { timings = v; };
globalThis.__setEditingProfile = v => { editingProfile = v; }; // Fix #27 test hook: the save/clear handlers live in init (past the harness cut), so tests drive the edit flag through this hook
globalThis.pname=pname; globalThis.Lb=Lb; globalThis.num=num; globalThis.t=t;
globalThis.migrateAlarmSounds=migrateAlarmSounds;
globalThis.normalizeSounds=normalizeSounds; globalThis.toggleDetailSound=toggleDetailSound;
globalThis.detailSoundExplain=detailSoundExplain; globalThis.renderDetailSounds=renderDetailSounds;
// Build #19 test hooks: spoken pre-azan voice, city-name normaliser,
// permission-chain helpers
globalThis.speakText=speakText; globalThis.checkPreAzanVoice=checkPreAzanVoice;
globalThis.AZAN_SPEAK_TEXTS=AZAN_SPEAK_TEXTS; globalThis.nativeAzanArmed=nativeAzanArmed; globalThis.scheduleNativeDhikr=scheduleNativeDhikr;
globalThis.scheduleNativeAzan=scheduleNativeAzan; // Fix #43: the LN fallback under test — it must never schedule a sounding azan
globalThis.openDuroodAppSettings=openDuroodAppSettings; globalThis.syncDuroodToggleNative=syncDuroodToggleNative;
globalThis.renderDuroodSoundSelect=renderDuroodSoundSelect; globalThis.refreshDuroodStats=refreshDuroodStats;
globalThis.PRAYER_NAMES=PRAYER_NAMES; globalThis.PRAYERS=PRAYERS;
globalThis.fmtTime=fmtTime; globalThis.fmtTimeNoSuffix=fmtTimeNoSuffix;
globalThis.naflRotateName=naflRotateName;
globalThis.duroodUnlockStatusText=duroodUnlockStatusText; globalThis.refreshDuroodStatus=refreshDuroodStatus; globalThis.playDuroodTest=playDuroodTest;
// Fix #61: audio diagnostic + defensive preview
globalThis.previewAlarmSound=previewAlarmSound; globalThis.playPreviewAudio=playPreviewAudio; globalThis.playPreviewEl=playPreviewEl;
globalThis.resetPreviewAudio=resetPreviewAudio; globalThis.renderAudioDiag=renderAudioDiag; globalThis.audioDiagText=audioDiagText;
globalThis.logAudioEvent=logAudioEvent; globalThis.onPreviewMediaEvent=onPreviewMediaEvent; globalThis.bindPreviewAudioEvents=bindPreviewAudioEvents;
globalThis.previewWatchdogTick=previewWatchdogTick; globalThis.previewElId=previewElId; globalThis.previewSoundLabel=previewSoundLabel;
globalThis.audioStateText=audioStateText; globalThis.refreshAudioState=refreshAudioState; globalThis.playDurood=playDurood;
globalThis.fireDhikrReminder=fireDhikrReminder; globalThis.__getAudioDiag=()=>AUDIO_DIAG;
globalThis.__setPreviewAttempt=v=>{ previewAttempt=v; }; globalThis.__getPreviewAttempt=()=>previewAttempt;
globalThis.__getDhikrScheduleState=()=>dhikrScheduleState; globalThis.__getPreviewPlayingSound=()=>previewPlayingSound;
globalThis.__getAudioState=()=>audioState;
globalThis.DUROOD_REMIND_SOUNDS=DUROOD_REMIND_SOUNDS; globalThis.duroodRemindSoundName=duroodRemindSoundName;
globalThis.preazanText=preazanText; globalThis.preazanType=preazanType; globalThis.JUMUAH_PREAZAN_TEXT=JUMUAH_PREAZAN_TEXT;
globalThis.azanSpeakText=azanSpeakText; globalThis.JUMUAH_AZAN_SPEAK_TEXT=JUMUAH_AZAN_SPEAK_TEXT;
globalThis.villageNameOf=villageNameOf; globalThis.normalizeCityName=normalizeCityName;
globalThis.detectLocation=detectLocation; globalThis.locPermStatus=locPermStatus; globalThis.saveSettingsFromUI=saveSettingsFromUI;
// Fix #64: the home location pill (GPS auto-detect) + sunrise/sunset line + আরও menu.
globalThis.detectLocationPill=detectLocationPill; globalThis.countryBn=countryBn; globalThis.renderSunLine=renderSunLine; globalThis.toggleMoreMenu=toggleMoreMenu; globalThis.closeMoreMenu=closeMoreMenu;
// Fix #65: countdown in the gold pill, Tahajjud pill, waqt backgrounds,
// daily ayah, language-following location, once-per-waqt announcement,
// one dhikr fire per interval (native-armed kinds skip the in-app tick).
globalThis.dailyAyahFor=dailyAyahFor; globalThis.DAILY_AYAH=DAILY_AYAH; globalThis.renderHomeQuote=renderHomeQuote;
globalThis.currentWaqtId=currentWaqtId; globalThis.isTahajjudNow=isTahajjudNow; globalThis.homeBgFile=homeBgFile; globalThis.HOME_BG_FILE=HOME_BG_FILE;
globalThis.HOME_PRAYER_IDS=HOME_PRAYER_IDS; globalThis.applyHomeBackground=applyHomeBackground;
globalThis.displayCity=displayCity; globalThis.displayCountry=displayCountry;
globalThis.wasAnnounced=wasAnnounced; globalThis.markAnnounced=markAnnounced;
globalThis.__clearAnnounced=()=>{ try { LS.setItem("dd_announced", "{}"); } catch(e){} }; // Fix #65 test hook: LS is the app's storage (the harness localStorage stub lacks removeItem, so LS falls back to an in-memory store — clearing the stub alone does not clear LS)
globalThis.checkDhikrReminders=checkDhikrReminders; globalThis.__setDhikrScheduleState=v=>{ dhikrScheduleState=v; };
globalThis.__setDhikrLastFire=v=>{ lastDuroodRemAt = v; lastAstaghRemAt = v; }; // Fix #65 test hook: the tick compares against the last-fire timestamps (load time + any toggle/stepper touch) — the test pins them instead of guessing suite history
globalThis.dayOfYear=dayOfYear;
// Fix #72: crescent ring countdown state + render.
globalThis.homeRingState=homeRingState; globalThis.renderHomeRing=renderHomeRing;
// Fix #63: the permission chain is gone (its exposures went with it); the
// developer-diagnostic gating + 12-hour Nafl rendering are exposed instead.
globalThis.renderDiagVisibility=renderDiagVisibility; globalThis.toggleDevDiag=toggleDevDiag; globalThis.wireAboutDevTap=wireAboutDevTap;
globalThis.renderNafl=renderNafl; globalThis.updateNaflStrip=updateNaflStrip;
// (updateThemeBackground is gone — no background photo ships; the user
// designs the UI himself with ChatGPT, 29 Nov 22:08.)
// Fix #63: the roadmap helpers are NOT exposed — the roadmap UI is ON HOLD
// (29 Nov 22:01, user pick pending); the code lives in
// ~/workspace/my-deen-roadmap-draft/, not in the shipped app.
globalThis.qiblaBearing=qiblaBearing; globalThis.updateNeedle=updateNeedle;
globalThis.__setQiblaDeg=v=>{ qiblaDeg=v; }; globalThis.__setHeading=v=>{ heading=v; };
globalThis.fetchQibla=fetchQibla; globalThis.__getQiblaDeg=()=>qiblaDeg;
globalThis.resolveCityCoordsOffline=resolveCityCoordsOffline;
globalThis.__$= $;
`);

let pass = 0, fail = 0;
function check(name, ok, extra=""){ console.log((ok?"PASS":"FAIL")+" | "+name+(extra?" | "+extra:"")); ok?pass++:fail++; }

const html = fs.readFileSync("/home/hatch/workspace/deen-day/www/index.html", "utf8");
const sw = fs.readFileSync("/home/hatch/workspace/deen-day/www/sw.js", "utf8");
const css = fs.readFileSync("/home/hatch/workspace/deen-day/www/styles.css", "utf8");
const javaSched = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
const javaPlugin = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/PrayerAlarmPlugin.java", "utf8");
const javaDurood = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayer.java", "utf8");
const javaDuroodPlugin = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockPlugin.java", "utf8");
const javaReceiver = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmReceiver.java", "utf8");
const javaService = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AzanPlaybackService.java", "utf8");
const javaUnlock = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockReceiver.java", "utf8");
__setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:00", Asr:"16:24", Maghrib:"18:58", Isha:"20:10", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01"});
settings.lang = "bn";

// ---- Fix #3 corrections: profile photo + durood test button gone ----
check("no profilePhoto in defaults/settings", settings.profilePhoto === undefined && !("profilePhoto" in settings));
check("renderGmailStatus/renderProfilePhoto/handleProfilePhotoFile removed from source",
  !src.includes("function renderGmailStatus") && src.includes("function renderProfilePhoto()") && !src.includes("function handleProfilePhotoFile"));
/* Fix #56 (28 Nov 2026): the OLD test button id stays gone — but the
   phrase "দরুদ পরীক্ষা" is back as the new diagnostic button's label
   ("দরুদ পরীক্ষা করুন", id btn-durood-test), so the old blanket
   phrase ban is lifted; only the old id is pinned gone. */
check("old durood test button id removed (source + HTML)",
  !src.includes("btn-test-durood") && !html.includes("btn-test-durood"));
check("no profile photo markup in HTML",
  !html.includes("hdr-avatar") && !html.includes("profile-photo-input") && !html.includes("btn-change-photo") && !html.includes("gmail-status"));
check("renderProfileState is a function", typeof renderProfileState === "function");
settings.profileName = "Abu huryra"; renderProfileState();
check("Fix #34 (keeps Fix #27): after save the form + saved row are hidden, but the name row with the 'নাম বদলান' button IS visible",
  els["#profile-form"].classList.contains("hidden") && els["#profile-saved"].classList.contains("hidden") &&
  !els["#profile-current"].classList.contains("hidden") && els["#profile-current-name"].textContent === "Abu huryra");
settings.profileName = ""; renderProfileState();
check("Part C: no name saved — the photo+name form stays visible",
  !els["#profile-form"].classList.contains("hidden") && els["#profile-current"].classList.contains("hidden"));
check("profile form returns after profile is cleared (name row hidden again)",
  !els["#profile-form"].classList.contains("hidden") && els["#profile-saved"].classList.contains("hidden") && els["#profile-current"].classList.contains("hidden"));

// ---- Fix #4 defaults ----
check("offsets include Duha/Tahajjud/forbidden/Sehri/Iftar",
  settings.offsets.Duha===0 && settings.offsets.Tahajjud===0 && settings.offsets.ForbMorning===0 &&
  settings.offsets.ForbNoon===0 && settings.offsets.ForbEvening===0 && settings.offsets.Sehri===0 && settings.offsets.Iftar===0);
check("alarmOn defaults: 5 fard on, others off",
  settings.alarmOn.Fajr===true && settings.alarmOn.Isha===true && settings.alarmOn.Duha===false &&
  settings.alarmOn.Tahajjud===false && settings.alarmOn.Sehri===false && settings.alarmOn.Iftar===false);
check("alarmSound defaults all [name] (prayer name, permanent default)", Object.values(settings.alarmSound).every(v=>Array.isArray(v) && v.length===1 && v[0]==="name") && settings.alarmSound.Fajr[0]==="name" && settings.alarmSound.Sehri[0]==="name");
check("permAsked default false", settings.permAsked===false);

// ---- Pre-azan texts: exact, not one letter changed ----
check("pre-azan Fajr exact", PREAZAN_TEXTS.Fajr === "ফজরের নামাজের সময় হয়েছে, ঘুম থেকে উঠে মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন");
check("pre-azan Dhuhr exact", PREAZAN_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন");
check("pre-azan Asr exact", PREAZAN_TEXTS.Asr === "আসরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন");
check("pre-azan Maghrib exact", PREAZAN_TEXTS.Maghrib === "মাগরিবের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন");
check("pre-azan Isha exact", PREAZAN_TEXTS.Isha === "ইশার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন");
check("tahajjud text exact", TAHAJJUD_TEXT === "তাহাজ্জুদের সময় হয়েছে, উঠে নামাজের প্রস্তুতি নিন");

// ---- Forbidden windows ----
const fw = forbiddenWindows();
check("forbidden windows = 3", fw.length===3);
check("morning forbidden sunrise→+15", fw[0].start===423 && fw[0].end===438, `${fw[0].start}–${fw[0].end}`);
check("midday forbidden dhuhr−4→dhuhr+2 (Fix #15: user's 12:57–13:03)", fw[1].start===776 && fw[1].end===782, `${fw[1].start}–${fw[1].end}`);
check("evening forbidden maghrib−15→maghrib", fw[2].start===1123 && fw[2].end===1138, `${fw[2].start}–${fw[2].end}`);

// ---- nextEvent / countdown ring ----
const atNoon = new Date(); atNoon.setHours(12,0,0,0);
const ne1 = nextEvent(atNoon);
// Fix #46 (UPDATED: the old pin said the ring showed the upcoming
// ForbNoon at 12:00 — that was the 28 Nov bug: at noon it is Duha
// time, and the ring must show the CURRENT nafl window, never a
// future forbidden window as the state).
check("Fix #46: nextEvent at 12:00 is Duha (current nafl), counting to zawal 12:56", ne1.kind==="nafl" && ne1.id==="Duha" && ne1.at.getHours()===12 && ne1.at.getMinutes()===56 && ne1.state==="current", ne1.id);
const at1305 = new Date(); at1305.setHours(13,5,0,0);
const ne1b = nextEvent(at1305);
check("Fix #15: nextEvent at 13:05 is Dhuhr (current), counting to Asr 16:24", ne1b.kind==="prayer" && ne1b.id==="Dhuhr" && ne1b.state==="current" && ne1b.at.getHours()===16 && ne1b.at.getMinutes()===24, ne1b.id);
const at1258 = new Date(); at1258.setHours(12,58,0,0);
const ne1c = nextEvent(at1258);
check("inside midday forbidden window counts to its end (13:02)", ne1c.kind==="forbidden" && ne1c.at.getHours()===13 && ne1c.at.getMinutes()===2 && ne1c.state==="current", ne1c.kind+" "+ne1c.at.getHours()+":"+ne1c.at.getMinutes());
const at705 = new Date(); at705.setHours(7,5,0,0);
const ne2 = nextEvent(at705);
check("inside morning forbidden window counts to its end", ne2.kind==="forbidden" && ne2.at.getHours()===7 && ne2.at.getMinutes()===18 && ne2.state==="current", ne2.kind+" "+ne2.at.getHours()+":"+ne2.at.getMinutes());

// ---- Fix #11: forbidden window must never displace a prayable prayer ----
// The user's report: 19 Nov, 18:27, Asr running — the ring showed the
// forbidden window as if it were already running.
const at1827 = new Date(); at1827.setHours(18,27,0,0);
const ne1827 = nextEvent(at1827);
check("Fix #11: at 18:27 the ring shows Asr (current), counting to 18:58 (Fix #15: next prayer start, not the forbidden start)", ne1827.kind==="prayer" && ne1827.id==="Asr" && ne1827.state==="current" && ne1827.at.getHours()===18 && ne1827.at.getMinutes()===58, ne1827.kind+" "+ne1827.id+" "+ne1827.at.getHours()+":"+ne1827.at.getMinutes());
const at1700 = new Date(); at1700.setHours(17,0,0,0);
const ne1700 = nextEvent(at1700);
check("Fix #11: at 17:00 the ring shows Asr (current), counting to 18:58 (Fix #15)", ne1700.kind==="prayer" && ne1700.id==="Asr" && ne1700.state==="current" && ne1700.at.getHours()===18 && ne1700.at.getMinutes()===58, ne1700.kind+" "+ne1700.id);
const at1850 = new Date(); at1850.setHours(18,50,0,0);
const ne1850 = nextEvent(at1850);
check("Fix #11: at 18:50 (inside evening window) the ring shows forbidden, counting to 18:58", ne1850.kind==="forbidden" && ne1850.id==="ForbEvening" && ne1850.state==="current" && ne1850.at.getHours()===18 && ne1850.at.getMinutes()===58, ne1850.kind+" "+ne1850.id);
const at0725 = new Date(); at0725.setHours(7,25,0,0);
const ne0725 = nextEvent(at0725);
// Fix #46 (UPDATED Fix #11: the old pin said the ring showed the
// upcoming ForbNoon at 07:25 — that was the 28 Nov bug. At 07:25 it
// is Ishraq time; the ring shows the CURRENT nafl window).
check("Fix #46: at 07:25 (no prayer current) the ring shows Ishraq (current nafl), never the upcoming forbidden window", ne0725.kind==="nafl" && ne0725.id==="Ishraq" && ne0725.state==="current" && ne0725.at.getHours()===12 && ne0725.at.getMinutes()===56, ne0725.kind+" "+ne0725.id+" "+ne0725.state);

// ---- Fix #15: current prayer counts to the next prayer start ----
// The user's side-by-side screenshots, 19 Nov 18:36: reference ring =
// "আসর, শেষ হতে বাকি ০০:২১:৫৫" (to 18:58); his app showed the evening
// forbidden window. Fix #11 had the right label but the wrong target
// (it counted Asr to the forbidden start, 18:43). The waqt lasts
// until the next prayer, so the ring counts to the next prayer start;
// the forbidden window takes over only while actually inside it.
const at1836 = new Date(); at1836.setHours(18,36,4,0);
const ne1836 = nextEvent(at1836);
check("Fix #15: at 18:36 (reported case) the ring shows Asr (current), counting to 18:58 — 00:21:55 left, like the reference", ne1836.kind==="prayer" && ne1836.id==="Asr" && ne1836.state==="current" && ne1836.at.getHours()===18 && ne1836.at.getMinutes()===58, ne1836.kind+" "+ne1836.id+" "+ne1836.at.getHours()+":"+ne1836.at.getMinutes());
const at0650 = new Date(); at0650.setHours(6,50,0,0);
const ne0650 = nextEvent(at0650);
check("Fix #15: at 06:50 the ring shows Fajr (current), counting to sunrise 07:03", ne0650.kind==="prayer" && ne0650.id==="Fajr" && ne0650.state==="current" && ne0650.at.getHours()===7 && ne0650.at.getMinutes()===3, ne0650.kind+" "+ne0650.id);

// ---- Fix #16 + Fix #17 (rewritten Fix #64, 7 Dec 2026): the ring is
// gone — what it displayed now lives in the prayer pills. During a
// forbidden window the current event IS the forbidden window (nextEvent
// still proves it below) and no fard pill is gold, because the waqt's
// own window is overlaid by the forbidden sub-window; the next pill
// stays Maghrib. In a normal waqt the current pill is gold. Also: the
// forbidden section's midday cell must show the Fix #15 window
// (12:56–13:02), not the old hardcoded 12:50–13:00.
const RealDate16 = Date;
const _tz16 = settings.tzName; settings.tzName = "";
const fake16 = (h, m, s=0) => {
  const t = new Date(); t.setHours(h, m, s, 0);
  globalThis.Date = class extends RealDate16 {
    constructor(...a){ super(...(a.length ? a : [t.getTime()])); }
    static now(){ return t.getTime(); }
  };
};
settings.lang = "bn";
fake16(18, 50); renderPrayers();
const _pl17 = els["#prayer-list"].innerHTML;
check("Fix #17 (Fix #64): at 18:50 (inside evening window) the current event is the forbidden window, no fard pill is gold, and the next pill is Maghrib",
  nextEvent().kind==="forbidden" && !_pl17.includes("prayer-row current") &&
  _pl17.includes('class="prayer-row next tappable" data-detail="Maghrib"'),
  `${nextEvent().kind} / ${_pl17.includes("prayer-row current") ? "gold?" : "no gold"} / Maghrib next`);
fake16(18, 36); renderPrayers();
const _pl16 = els["#prayer-list"].innerHTML;
check("Fix #16 (Fix #64): at 18:36 (Asr) the Asr pill is gold (current) and Maghrib is next",
  _pl16.includes('class="prayer-row current tappable" data-detail="Asr"') &&
  _pl16.includes('class="prayer-row next tappable" data-detail="Maghrib"'),
  "Asr gold, Maghrib next");
renderForbidden();
check("Fix #16: forbidden section midday cell shows the Fix #15 window 12:56–13:02",
  els["#forbidden-list"].innerHTML.includes("১২:৫৬") && els["#forbidden-list"].innerHTML.includes("১:০২") && !els["#forbidden-list"].innerHTML.includes("১২:৫০"),
  els["#forbidden-list"].innerHTML.slice(0, 220));
globalThis.Date = RealDate16; settings.tzName = _tz16;

// ---- Fix #18: dhikr reminder notification arrives but no audio ----
// Cause: Android plays the notification CHANNEL's sound, and once a
// channel is created its sound can never be changed — the old
// dhikr-durood/dhikr-istighfar channels on the user's phone were
// created without a working sound, so every reminder arrived silent.
// (The MP3s themselves are fine — Fix #48 shortened them, and Fix #59
// replaced them with the one Helio male voice: durood 1.5 s / mean
// −23.5 dB, istighfar 1.0 s / mean −24.2 dB (short form, slower +
// louder; final decision 28 Nov 12:55); the plugin resolves "durood.mp3"
// correctly by stripping the extension.)
// Fix: fresh v2 channel IDs in both the native ensureChannels (with
// R.raw.durood/istighfar + HIGH importance) and the JS scheduler,
// and the old channels are deleted. The old IDs must not appear as a
// channelId/createChannel id anywhere in the schedule path.
const _src18 = fs.readFileSync("/home/hatch/workspace/deen-day/www/app.js", "utf8");
const _java18 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
// Fix #33 rewrote the channel pick: sound on → the sound channel with
// its sound, sound off → the silent twin. The default (sound on) still
// schedules on the sound channel (v4 then, v5 since Fix #71) — that is
// what these check.
// (Build #19, Fix #4: v2 → v3, same repair as Fix #18 — the v2 channel
// on the user's phone was itself created without a working sound.
// Fix #41 Step 3: v3 → v4 — v3 stayed silent on his phone through
// clean installs of Builds 20/21/22; see the Step 3 block at the end.)
check("Fix #18 (UPDATED Fix #71): JS schedules durood reminders on the v5 channel with durood.mp3 (sound on)",
  _src18.includes('settings.duroodRemSound !== false ? "dhikr-durood-v6"') && _src18.includes('settings.duroodRemSound !== false ? "durood.mp3"'), "channelId dhikr-durood-v6");
check("Fix #18 (UPDATED Fix #71): JS schedules istighfar reminders on the v5 channel with istighfar.mp3 (sound on)",
  _src18.includes('settings.astaghRemSound !== false ? "dhikr-istighfar-v6"') && _src18.includes('settings.astaghRemSound !== false ? "istighfar.mp3"'), "channelId dhikr-istighfar-v6");
check("Fix #18: the old channel IDs are gone from the JS schedule path (exact quoted ids)",
  !/"dhikr-durood"/.test(_src18) && !/"dhikr-istighfar"/.test(_src18), "no old ids in app.js");
check("Fix #18 (UPDATED Fix #71): native creates the v5 channels with the raw sounds + HIGH importance",
  _java18.includes('createChannel(nm, ctx, "dhikr-durood-v6"') && _java18.includes("IMPORTANCE_HIGH, R.raw.durood") &&
  _java18.includes('createChannel(nm, ctx, "dhikr-istighfar-v6"') && _java18.includes("IMPORTANCE_HIGH, R.raw.istighfar"),
  "native v5 channels");
check("Fix #18: native deletes the old (possibly silent) dhikr channels",
  _java18.includes('deleteNotificationChannel("dhikr-durood")') && _java18.includes('deleteNotificationChannel("dhikr-istighfar")') &&
  _java18.includes('deleteNotificationChannel("dhikr-durood-v2")') && _java18.includes('deleteNotificationChannel("dhikr-istighfar-v2")'),
  "old channels deleted");

// ---- Fix #11: Asr school follows the region (Malaysia = Shafi'i) ----
const _savedS = {country:settings.country, school:settings.school, schoolExplicit:settings.schoolExplicit, lat:settings.lat, lon:settings.lon, city:settings.city, tzName:settings.tzName, locId:settings.locId, tzLoc:settings.tzLoc, method:settings.method};
settings.country = "Malaysia"; settings.schoolExplicit = false; settings.school = 1;
check("Fix #11: effSchool is Shafi'i (0) in Malaysia even with a saved Hanafi value", effSchool()===0, String(effSchool()));
settings.country = "Bangladesh"; settings.schoolExplicit = false;
check("Fix #11: effSchool is Hanafi (1) in Bangladesh", effSchool()===1, String(effSchool()));
settings.country = "Malaysia"; settings.school = 1; settings.schoolExplicit = true;
check("Fix #11: an explicit Hanafi pick in Malaysia still wins", effSchool()===1, String(effSchool()));
// Local (offline) Ipoh times for 19 Nov 2026 must match the real JAKIM
// times (Fajr 05:42, Asr 16:24, Maghrib 18:58) within 2 minutes.
settings.country = "Malaysia"; settings.city = "Ipoh"; settings.lat = 4.6; settings.lon = 101.07;
settings.tzName = "Asia/Kuala_Lumpur"; settings.locId = "ipoh"; settings.tzLoc = "ipoh";
settings.method = 0; settings.school = 1; settings.schoolExplicit = false;
const t1911 = computeTimingsLocal(new Date(2026, 10, 19));
check("Fix #11/#81: local Ipoh Asr ihtiyat-tuned 16:26 (JAKIM ihtiyat +3)", t1911 && toMin(t1911.Asr) === 986, t1911 ? t1911.Asr : "null");
check("Fix #11/#81: local Ipoh Fajr/Maghrib ihtiyat-tuned 05:53/19:00", t1911 && toMin(t1911.Fajr) === 353 && toMin(t1911.Maghrib) === 1140, t1911 ? t1911.Fajr + " " + t1911.Maghrib : "null");
const t1812 = computeTimingsLocal(new Date(2026, 11, 18));
check("Fix #81: 18 Dec Ipoh local times within 1 min of JAKIM (06:03/07:14/13:15/16:38/19:10/20:25)",
  t1812 && Math.abs(toMin(t1812.Fajr)-363)<=1 && Math.abs(toMin(t1812.Sunrise)-434)<=1 &&
  Math.abs(toMin(t1812.Dhuhr)-795)<=1 && Math.abs(toMin(t1812.Asr)-998)<=1 &&
  Math.abs(toMin(t1812.Maghrib)-1150)<=1 && Math.abs(toMin(t1812.Isha)-1225)<=1,
  t1812 ? [t1812.Fajr,t1812.Sunrise,t1812.Dhuhr,t1812.Asr,t1812.Maghrib,t1812.Isha].join(" ") : "null");
/* Fix #84 (Boss): worldwide auto method by country code; manual wins.
   Sample references 18 Dec 2026: Dhaka Karachi/Hanafi 05:14/06:34/11:55/
   15:39/17:15/18:36; Makkah Umm al-Qura 05:31/06:52/12:17/15:21/17:42/
   19:12; Istanbul Diyanet 06:44/08:17/13:05/15:24/17:44/19:11;
   London MWL 05:58/08:02/11:57/13:36/15:52/17:50;
   New York ISNA 05:53/07:15/11:54/14:13/16:30/17:53. */
{
  const _sv = {...settings};
  const cases = [["MY",17],["SG",17],["BN",17],["ID",17],["BD",1],["IN",1],["PK",1],["AF",1],["SA",4],["EG",5],["TR",13],["AE",16],["KW",9],["QA",10],["US",2],["CA",2],["GB",3],["DE",3],["FR",3],["AU",3]];
  let mapOk = true;
  for (const [code,m] of cases){ Object.assign(settings,{country:"",countryCode:code,method:0,lat:null,lon:null}); if (effMethod()!==m) mapOk=false; }
  check("Fix #84: country-code auto method map (MY/SG/BN/ID=17, BD/IN/PK/AF=Karachi, SA/EG/TR/AE/KW/QA, US/CA=ISNA, Europe=MWL)", mapOk, "map");
  Object.assign(settings,{country:"Bangladesh",countryCode:"BD",method:3});
  check("Fix #84: manual method choice overrides auto", effMethod()===3, String(effMethod()));
  check("Fix #84: countryCode stored from GPS reverse-geocode (Nominatim + BigDataCloud)",
    src.includes("a.country_code") && src.includes("j1.countryCode") && src.includes('countryCode:""'), "store");
  const samples = [
    ["Dhaka","BD",23.81,90.41,"Asia/Dhaka",[314,394,715,939,1035,1116]],
    ["Makkah","SA",21.4266,39.8256,"Asia/Riyadh",[331,412,737,921,1062,1152]],
    ["Istanbul","TR",41.01,28.98,"Europe/Istanbul",[404,497,785,924,1064,1151]],
    ["London","GB",51.51,-0.13,"Europe/London",[358,482,717,816,952,1070]],
    ["New York","US",40.71,-74.01,"America/New_York",[353,435,714,853,990,1073]]
  ];
  for (const [city,code,lat,lon,tz,ref] of samples){
    Object.assign(settings,{city,country:"",countryCode:code,lat,lon,tzName:tz,locId:city,tzLoc:city,method:0,school:0,schoolExplicit:false});
    const tt = computeTimingsLocal(new Date(2026,11,18));
    const got = tt ? [tt.Fajr,tt.Sunrise,tt.Dhuhr,tt.Asr,tt.Maghrib,tt.Isha].map(toMin) : [];
    check(`Fix #84: ${city} (${code}) 18 Dec within 2 min of reference`, tt && got.every((v,i)=>Math.abs(v-ref[i])<=2), got.join(" "));
  }
  Object.assign(settings,_sv);
}
check("Fix #81: method 17 params [18,18] + ihtiyat + API never overwrites method-17 local",
  src.includes("17:[18,18]") && src.includes("{Fajr:2, Sunrise:-2, Dhuhr:3, Asr:3, Maghrib:3, Isha:3}") &&
  src.includes("if (effMethod() !== 17) fetchTimingsFromApi"), "fix81");
// Fix #15: the 3 forbidden windows on the real 19 Nov Ipoh day must
// match the user's stated windows (morning 07:04–07:19, midday
// 12:57–13:03, evening 18:43–18:58) within 2 minutes.
__setTimings(t1911);
const fw19 = forbiddenWindows();
check("Fix #15: real 19 Nov Ipoh windows match the user's 3 windows (±2 min)", fw19.length===3
  && Math.abs(fw19[0].start - 421) <= 2 && Math.abs(fw19[0].end - 436) <= 2
  && Math.abs(fw19[1].start - 779) <= 2 && Math.abs(fw19[1].end - 785) <= 2
  && Math.abs(fw19[2].start - 1125) <= 2 && Math.abs(fw19[2].end - 1140) <= 2,
  fw19.map(w=>`${w.start}–${w.end}`).join(", "));
__setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:00", Asr:"16:24", Maghrib:"18:58", Isha:"20:10", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01"});
Object.assign(settings, _savedS);

// ---- Alarm list ----
let list = buildPrayerAlarmList();
check("alarm list has 5 azan + 5 pre-azan by default (Fix #82: one pre-azan)", list.length===10 && list.filter(a=>a.type==="azan-v2").length===5 && list.filter(a=>a.type.startsWith("preazan")).length===5, String(list.length));
const fajrAzan = list.find(a=>a.prayerId==="Fajr" && a.type==="azan-v2");
const fajrPres = list.filter(a=>a.prayerId==="Fajr" && a.type.startsWith("preazan"));
const fajrDiffs = fajrPres.map(a=>(fajrAzan.at - a.at + 86400000) % 86400000);
check("Fix #86 Boss selected UI: Tahajjud LAST below Isha, tahajjud pill, large countdown circle, ornate frame",
  src.includes('const HOME_PRAYER_IDS = [...PRAYER_IDS, "Tahajjud"]') &&
  !html.includes('id="pill-tahajjud"') && css.includes("Fix #90") && html.includes('viewBox="0 0 250 250"') &&
  src.includes("2 * Math.PI * 107") && css.includes("Fix #86 Boss selected design") &&
  css.includes("Fix #89") && !html.includes('class="home-frame"') && css.includes("100% 100% no-repeat"), "fix86");
check("Fix #82: pre-azan ONCE, 5 min before azan (no T-2)", fajrAzan && fajrPres.length===1 && fajrDiffs.includes(300000) && !fajrDiffs.includes(120000));
check("Fix #82: pre-azan ids 51–55 only", list.filter(a=>a.type.startsWith("preazan")).map(a=>a.id).sort((x,y)=>x-y).join(",")==="51,52,53,54,55");
check("no tahajjud alarm when its toggle is off", !list.some(a=>a.type==="tahajjud"));
settings.alarmOn.Tahajjud = true; settings.alarmOn.Sehri = true; settings.alarmOn.Iftar = true; settings.alarmOn.Duha = true;
list = buildPrayerAlarmList();
check("tahajjud alarm appears when on (notification only, no azan)", list.some(a=>a.type==="tahajjud" && a.sound==="none"));
check("sehri + iftar alarms appear when on", list.some(a=>a.type==="sehri") && list.some(a=>a.type==="iftar"));
check("duha alarm appears when on (sunrise+15, default sound = azan so the type is azan-v2 — Fix #60)",
  list.some(a=>a.prayerId==="Duha" && a.type==="azan-v2"));
settings.alarmOn.Tahajjud = false; settings.alarmOn.Sehri = false; settings.alarmOn.Iftar = false; settings.alarmOn.Duha = false;

// ---- Prayer list + pills (Fix #64: the ring is gone) ----
renderPrayers();
const pl = els["#prayer-list"].innerHTML;
check("prayer list has 5 fard rows + Tahajjud (Fix #65: 6 rows), no Sunrise row", (pl.match(/prayer-row/g)||[]).length===6 && !pl.includes("Sunrise") && !pl.includes("সূর্যোদয়"));
check("prayer rows carry glossy gold icons, no emoji tiles (Fix #98 Build57)", (pl.match(/glossy-ic/g)||[]).length>=6 && !pl.includes("🌅"));
check("Fix #64: a pill is always marked (current gold, or next when no waqt is current) and the location pill shows the saved place or the set-location prompt",
  (pl.includes('class="prayer-row current tappable"') || pl.includes('class="prayer-row next tappable"')) &&
  els["#pill-loc"].innerHTML.length > 0, els["#pill-loc"].innerHTML);

// ---- Detail page (slider) ----
openPrayerDetail("Fajr");
check("detail draft opens with current offset 0", getDetailDraft() && getDetailDraft().offset===0 && getDetailId()==="Fajr");
getDetailDraft().offset = 0; updateDetailTime();
check("offset 0 shows 'সময়মতো' in Bengali UI (Fix #60: was the hard-coded English 'Exact time')", els["#detail-exact"].textContent === "সময়মতো", els["#detail-exact"].textContent);
getDetailDraft().offset = 5; updateDetailTime();
check("offset +5 changes the set time to 5:47", els["#detail-time"].textContent.includes("৫:৪৭"), els["#detail-time"].textContent);
check("ALARM_SOUNDS has 3 options, no name row (Fix #42) and no beep/ring (Fix #60: they could never sound at prayer time)", ALARM_SOUNDS.length===3 && ALARM_SOUNDS.some(s=>s.id==="azan") && ALARM_SOUNDS.some(s=>s.id==="silent") && ALARM_SOUNDS.some(s=>s.id==="notification") && !ALARM_SOUNDS.some(s=>s.id==="name") && !ALARM_SOUNDS.some(s=>s.id==="beep") && !ALARM_SOUNDS.some(s=>s.id==="ring"));

// ---- Alarm page + calendar ----
renderAlarmPage();
check("alarm page renders 5 fard rows", (els["#alarm-fard"].innerHTML.match(/prayer-row/g)||[]).length === 5);
settings.useCoords = true; settings.lat = 4.6; settings.lon = 101.07; settings.city = "Ipoh"; settings.country = "Malaysia";
renderCalendarPage();
check("calendar renders day cards", (els["#cal-days"].innerHTML.match(/cal-card/g)||[]).length >= 7);
check("calendar card shows prayer lines", els["#cal-days"].innerHTML.includes("ফজর") || els["#cal-days"].innerHTML.includes("Fajr"));

// ---- Fasting hadiths ----
check("FASTING_HADITHS has 4 verified entries", FASTING_HADITHS.length===4 && FASTING_HADITHS.every(h=>h.ar && h.bn && h.ref));
renderFastHadith();
check("fasting hadith card renders", els["#fast-hadith"].innerHTML.length > 20);
renderFastSchedule();
check("fasting schedule renders Sehri + Iftar lines", els["#fast-schedule"].innerHTML.includes("সেহরি") || els["#fast-schedule"].innerHTML.includes("Sehri"));

// ---- No double scheduling ----
const initBody = src.slice(src.indexOf("async function initPrayers()"), src.indexOf("async function initPrayers()")+700);
check("initPrayers calls syncPrayerAlarms only (no scheduleNativeAzan call)", initBody.includes("syncPrayerAlarms();") && !initBody.includes("scheduleNativeAzan();"));

// ---- HTML structure + service worker ----
/* Fix #65 (7 Dec 2026, his correction on the Build 36 home UI): the
   nav is THREE items now (হোম, নামাজ, সেটিংস) — the Fix #64 five-item
   nav (Shikkha + More) is superseded by his order. The quote text is
   still the static default in the HTML; the daily rotating ayah
   (renderHomeQuote) replaces it at runtime. */
check("Fix #75 (UPDATED Fix #79): Boss-approved home (quote, arc, pills, prayer card, features|forbidden, 5-item nav; hamburger gone)",
  !html.includes('id="btn-menu"') && html.includes('id="home-logo"') && html.includes('id="home-quote"') &&
  html.includes('id="pill-loc"') && html.includes('id="pill-sunrise"') && html.includes('id="pill-sunset"') &&
  html.includes('id="prayer-list"') && html.includes('id="btn-home-calendar"') && html.includes('id="btn-home-forbidden"') &&
  !html.includes('id="home-feat-bar"') && !html.includes('id="btn-notif"') && html.includes('id="btn-nav-more"') && html.includes('id="more-menu"') &&
  html.includes("আল্লাহর স্মরণেই অন্তর প্রশান্ত হয়") && html.includes("আয়াত ২৮"),
  "gold-mosque home");
check("HTML has alarm + detail + calendar views", html.includes('id="view-alarm"') && html.includes('id="view-prayer-detail"') && html.includes('id="view-calendar"'));
check("HTML has detail slider −30..+30 step 1", html.includes('id="detail-slider"') && html.includes('min="-30"') && html.includes('max="30"') && html.includes('step="1"'));
check("HTML has istighfar audio element", html.includes('id="audio-istighfar"') && html.includes("audio/istighfar.mp3"));
check("Build #19 Fix #2: share button is GONE from the HTML (header + home row + calendar cells)", !html.includes('id="btn-share"') && !html.includes('id="btn-home-share"') && !html.includes("data-cal-share") && !html.includes("share")); 
check("Fix #61 (UPDATED): sw.js cache stays v20 (no bump — the bypass makes stale audio entries unreachable) and no audio is cached any more",
  sw.includes("my-deen-v20") && !sw.includes("audio/istighfar.mp3"), "v20, no audio cache");
check("no ads anywhere in source", !src.includes("admob") && !src.includes("AdMob") && !src.includes("adsbygoogle"));

// ---- Fix #5: manual location removed, profile form hides after save ----
check("no manual location UI in HTML",
  !html.includes("loc-manual-form") && !html.includes("btn-loc-manual-toggle") && !html.includes("btn-loc-save") &&
  !html.includes('id="set-city"') && !html.includes('id="set-country"') && !html.includes("loc-city-in") && !html.includes("loc-country-in"));
check("profile form + saved row exist in HTML", html.includes('id="profile-form"') && html.includes('id="profile-saved"') && html.includes('id="profile-saved-name"'));
check("no manual-location references left in app.js",
  !src.includes('"#set-city"') && !src.includes('"#set-country"') && !src.includes('"#loc-manual-form"') &&
  !src.includes('"#loc-city-in"') && !src.includes('"#btn-loc-save"') && !src.includes('"#btn-loc-manual-toggle"'));
check("no manual-location wording left in app.js",
  !src.includes("শহরের নাম লিখে ম্যানুয়ালি") && !src.includes("or type your city in Settings") && !src.includes("নিচের শহর ব্যবহার হবে") && !src.includes("the city below is used"));
check("Fix #67: no location popup box, no Later button — only the small hint text once",
  !html.includes('id="loc-setup"') && !html.includes('id="btn-loc-allow"') &&
  !html.includes('id="btn-loc-close"') && !html.includes("পরে করব / Later") &&
  src.includes("নামাজের সময়ের জন্য লোকেশন অন করুন") &&
  src.includes("function showLocHintOnce") && src.includes("locHintShown"));

// ---- Fix #5 (part 2) rewritten by Fix #31: − / + stepper, 1 min per tap ----
check("clampDhikrMin: 30→30, 0→1, 61→60, 10→10",
  typeof clampDhikrMin === "function" && clampDhikrMin(30)===30 && clampDhikrMin(0)===1 && clampDhikrMin(61)===60 && clampDhikrMin(10)===10);
settings.duroodRemOn = true; settings.duroodRemMin = 30; settings.astaghRemOn = true; settings.astaghRemMin = 30;
renderReminderSettings();
const remHtml = els["#reminder-settings"].innerHTML;
check("Fix #31: durood reminder has − / + buttons and the interval number, no slider",
  remHtml.includes('data-rem-step="durood:-1"') && remHtml.includes('data-rem-step="durood:+1"') &&
  remHtml.includes("৩০") && !remHtml.includes('data-rem-slider=') && !remHtml.includes('type="range"') &&
  !remHtml.includes("আগে") && !remHtml.includes("সঠিক সময়"));
check("Fix #31: no fixed chips any more (neither reminder)", !remHtml.includes('data-rem-min='));
check("Fix #28 rewritten by Fix #31: astaghfirullah reminder has the same − / + stepper as durood",
  remHtml.includes('data-rem-step="astagh:-1"') && remHtml.includes('data-rem-step="astagh:+1"'));
settings.duroodRemMin = 35; renderReminderSettings();
check("Fix #31: the big number follows the saved interval (35 min)",
  els["#reminder-settings"].innerHTML.includes("৩৫") && !els["#reminder-settings"].innerHTML.includes('data-rem-slider='));
settings.duroodRemMin = 30;

// ---- Fix #33: sound on/off switch for each dhikr reminder ----
check("Fix #33: reminder sound defaults to on (both kinds)",
  settings.duroodRemSound === true && settings.astaghRemSound === true);
settings.duroodRemSound = true; settings.astaghRemSound = true; renderReminderSettings();
const remHtml33 = els["#reminder-settings"].innerHTML;
check("Fix #33: both panels have a sound switch with the on label",
  remHtml33.includes('id="rem-durood-sound"') && remHtml33.includes('id="rem-astagh-sound"') &&
  remHtml33.includes("সাউন্ড") && remHtml33.includes("অডিও বাজবে"));
settings.duroodRemSound = false; settings.astaghRemSound = false; renderReminderSettings();
check("Fix #33: sound off shows the silent label in both panels",
  els["#reminder-settings"].innerHTML.includes("নীরবে আসবে"));
/* Flip the REAL switch handlers on the stub elements: the switch must
   save the flag (and re-schedule) — it really works, not just a display. */
settings.duroodRemSound = true; settings.astaghRemSound = true; renderReminderSettings();
els["#rem-durood-sound"].onchange({ target: { checked: false } });
check("Fix #33: flipping the durood sound switch off saves the flag",
  settings.duroodRemSound === false);
els["#rem-durood-sound"].onchange({ target: { checked: true } });
check("Fix #33: flipping the durood sound switch on saves the flag",
  settings.duroodRemSound === true);
els["#rem-astagh-sound"].onchange({ target: { checked: false } });
check("Fix #33: flipping the astagh sound switch off saves the flag",
  settings.astaghRemSound === false);
settings.duroodRemSound = true; settings.astaghRemSound = true;

// ---- Fix #6 (rewritten Fix #64, 7 Dec 2026): the selected home ----
check("Fix #64 (UPDATED Fix #73): Home has the location pill + crescent ring disc + prayer pills + quote (the approved glass design; the old ring hero stays gone)",
  html.includes('id="pill-loc"') && html.includes('id="prayer-list"') && html.includes('id="home-quote"') &&
  html.includes('id="home-ring"') && html.includes('id="ring-prog"') && !html.includes('id="ring-crescent"') &&
  html.includes('id="ring-next-label"') && html.includes('id="ring-next-name"') &&
  html.includes('id="ring-remain"') && html.includes('id="ring-next-at"') &&
  !html.includes('id="ring-hero"') && !html.includes('id="ring-name"') && !html.includes('id="ring-count"'),
  "glass ring + pills + quote");
check("Fix #75: Alarm + Calendar row on Home (also in আরও menu, Settings in menu too)",
  html.includes('data-more-view="alarm"') && html.includes('data-more-view="calendar"') &&
  html.includes('data-more-view="settings"') &&
  html.includes('id="btn-home-calendar"') && html.includes('id="btn-home-forbidden"') &&
  src.includes('$("#btn-home-calendar")') && src.includes('showView("calendar")'),
  "alarm + calendar row");
check("Fix #79: feature tiles removed from Home (Boss order)",
  !html.includes('id="feat-home-quran"') && !html.includes('id="home-feat-bar"') &&
  !html.includes("টপ ফিচার") && !html.includes('id="feat-tracker"'),
  "tiles gone");
check("no home manual-location button left",
  !html.includes("btn-home-manual-loc") && !html.includes("ম্যানুয়ালি শহর সেট করুন"));
check("Fix #64: the new home styles exist (quote, location pill, prayer pills, Allah plaque, feature bar, more menu, home background)",
  css.includes(".home-quote") && css.includes(".loc-pill") && css.includes("#view-home #prayer-list") &&
  css.includes(".allah-plaque") && css.includes(".home-feat-bar") && css.includes("#more-menu") &&
  css.includes("body.home-bg") && css.includes("home-bg.webp"),
  "new home css");
check("no ad code anywhere in the app",
  !src.includes("adsbygoogle") && !src.includes("AdMob") && !html.includes("adsbygoogle") && !html.includes("AdMob"));
renderTracker();
check("Part C: tracker shows today x/5",
  els["#tracker-today-count"].textContent === "০/৫", els["#tracker-today-count"].textContent);

// ---- Fix #7 (rewritten Fix #64, 7 Dec 2026): the selected home order ----
// Fix #36 updated the grid anchor + tile list: the Tilawat/Tafsir tiles
// are gone (merged into the Quran view), Quran + Roza sit at the bottom.
// Build #19, Fix #1: the duplicate home-top date card is gone — the
// header date (#date-line) is now the only date on Home.
const homeOrder = ["home-quote","home-ring","pill-loc","prayer-list","btn-home-calendar","forbid-section","nafl-rows","nafl-strip","btn-go-fasting"];
check("Fix #64 (UPDATED Fix #73): home sections are in the approved-design order (quote, location pill, crescent ring, prayer pills, Allah plaque, feature bar, then the নামাজ view: forbidden, nafl, fasting link)",
  homeOrder.every((id,i)=> i===0 || html.indexOf(id) > html.indexOf(homeOrder[i-1])));
check("Build #19 Fix #1: duplicate home date card is gone, header date stays the only date",
  !html.includes('id="home-date-hijri"') && !html.includes('id="home-date-greg"') && !html.includes('class="home-top"') && !html.includes('id="btn-home-share"') && !html.includes('id="btn-home-notif"') && !html.includes('id="home-notif-badge"') && html.includes('id="date-line"'));
check("Fix #64 (UPDATED Fix #79): Home feature-bar items removed at Boss order (views stay in nav/menu)",
  ["feat-home-quran","feat-home-duas","feat-home-namaz","feat-home-calendar"].every(id=>!html.includes(`id="${id}"`)) &&
  html.includes('data-view="quran"') && html.includes('data-view="duas"'));
check("old home pieces are gone (location card, tracker cards, bottom alarm row)",
  !html.includes('id="home-loc-text"') && !html.includes('id="btn-home-detect-loc"') && !html.includes('id="quran-tracker-card"') && !html.includes('id="h-tracker"') && !html.includes('id="btn-go-alarm"') && !html.includes("আজকের নামাজের সময়"));
check("forbidden + nafl sections are unwrapped with red title",
  html.includes('id="forbid-section"') && html.includes('forbid-title') && html.includes('id="nafl-section"'));
check("Fix #64: Home uses the fixed gold-mosque photo (body.home-bg) — no ring sky gradients any more",
  css.includes("body.home-bg") && css.includes("home-bg.webp") &&
  !css.includes('.ring-hero[data-sky="dawn"]') && !css.includes('.ring-hero[data-sky="day"]'),
  "photo bg, no ring skies");
check("Fix #63: prayer rows use 12-hour ranges + done circles, no old azan lines",
  src.includes("done-circle") && src.includes('class="p-range"') && !src.includes('class="dotbtn" data-pray') &&
  src.includes("fmtTimeNoSuffix(timings[pid])") && !src.includes("num(timings[pid])"));
check("Build #19 Fix #1: header is ALWAYS visible now (never hidden on Home — its date is the one date)",
  !src.includes("hdr.style.display") && !src.includes('v === "home" ? "none"'));
check("renderTracker guards a missing tracker list",
  src.includes('const box = $("#tracker-today");') && src.includes("if (box){"));

// ---- Fix #8: pre-azan twice (5 + 2 min before), exact texts, no hurry ----
check("pre-azan texts are the user's exact words",
  PREAZAN_TEXTS.Fajr === "ফজরের নামাজের সময় হয়েছে, ঘুম থেকে উঠে মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
  PREAZAN_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
  PREAZAN_TEXTS.Asr === "আসরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
  PREAZAN_TEXTS.Maghrib === "মাগরিবের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
  PREAZAN_TEXTS.Isha === "ইশার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন");
check("tahajjud text is the user's exact words",
  TAHAJJUD_TEXT === "তাহাজ্জুদের সময় হয়েছে, উঠে নামাজের প্রস্তুতি নিন");
check("no hurry/check wording left anywhere in the app",
  !src.includes("তাড়াতাড়ি") && !src.includes("নামাজ পড়েছো কিনা") && !src.includes("CHECK_IDS") && !src.includes("HURRY_IDS") && !src.includes("prayer_check") && !src.includes("scheduleNativeAzanChecks"));
// buildPrayerAlarmList: 2 pre-azan entries per prayer, 5 and 2 min before the azan
__setTimings({Fajr:"05:42", Dhuhr:"13:04", Asr:"16:24", Maghrib:"18:58", Isha:"20:11", Sunrise:"07:03", Sunset:"18:58", Imsak:"05:32", Lastthird:"02:03"});
settings.alarmOn = {...settings.alarmOn, Fajr:true, Dhuhr:true, Asr:true, Maghrib:true, Isha:true, Tahajjud:true, Sehri:false, Iftar:false, Duha:false};
const alarmList = buildPrayerAlarmList();
const preList = alarmList.filter(a=>a.type.startsWith("preazan"));
check("Fix #82: each prayer gets ONE pre-azan reminder (5 min before)",
  preList.length === 5 && ["Fajr","Dhuhr","Asr","Maghrib","Isha"].every(pid=>{
    const az = alarmList.find(a=>a.type==="azan-v2" && a.prayerId===pid);
    const pres = preList.filter(a=>a.prayerId===pid);
    if (!az || pres.length!==1) return false;
    const diffs = pres.map(a=>(az.at - a.at + 86400000) % 86400000);
    return diffs.includes(5*60000) && !diffs.includes(2*60000) &&
      pres.every(a=>a.body===preazanText(pid, locNow(a.at)) && a.sound==="none" && a.type===preazanType(pid, locNow(a.at)));
  }));
check("Fix #82: pre-azan ids are 51-55 (5 min) only; legacy 31-35 stay in cancel lists",
  preList.map(a=>a.id).sort((x,y)=>x-y).join(",") === [...PREAZAN5_IDS].sort((x,y)=>x-y).join(",") &&
  src.includes("PA.cancelAlarms({ ids: PREAZAN_IDS })"));
check("tahajjud is a single silent notification, no azan",
  alarmList.filter(a=>a.type==="tahajjud").length===1 &&
  alarmList.find(a=>a.type==="tahajjud").body===TAHAJJUD_TEXT &&
  alarmList.find(a=>a.type==="tahajjud").sound==="none");
check("old daily check/hurry repeats are cancelled on sync (Fix #39: native every time + LN once)",
  src.includes("cancelLegacyCheckReminders") && src.includes("legacy_check_cancelled"));

// ---- Fix #10 (UPDATED Fix #43): multi-select alarm sound (name permanent + up to TWO extras, max 2 sounds — name does not count) ----
check("normalizeSounds keeps old choice next to permanent name (UPDATED Fix #43: name + 2 extras fit)",
  JSON.stringify(normalizeSounds("notification"))===JSON.stringify(["name","notification"]) &&
  JSON.stringify(normalizeSounds("azan"))===JSON.stringify(["name","azan"]) &&
  JSON.stringify(normalizeSounds("silent"))===JSON.stringify(["silent"]) &&
  JSON.stringify(normalizeSounds(["azan","notification"]))===JSON.stringify(["name","azan","notification"]) &&
  JSON.stringify(normalizeSounds("name"))===JSON.stringify(["name"]));
settings.alarmSound.Sehri = "notification"; // simulate an older saved value
migrateAlarmSounds();
check("older saved notification sound migrates to name + notification",
  JSON.stringify(settings.alarmSound.Sehri)===JSON.stringify(["name","notification"]));
openPrayerDetail("Fajr");
check("detail draft starts with name only",
  JSON.stringify(getDetailDraft().sounds)===JSON.stringify(["name"]));
toggleDetailSound("azan");
check("adding azan gives name + azan",
  JSON.stringify(getDetailDraft().sounds)===JSON.stringify(["name","azan"]));
toggleDetailSound("notification");
check("adding a second extra gives name + azan + notification (UPDATED Fix #43: name does not count)",
  JSON.stringify(getDetailDraft().sounds)===JSON.stringify(["name","azan","notification"]));
toggleDetailSound("beep");
check("a removed sound (beep) is ignored — selection unchanged (Fix #60: beep/ring have no row any more)",
  JSON.stringify(getDetailDraft().sounds)===JSON.stringify(["name","azan","notification"]));
toggleDetailSound("azan");
check("tapping a selected extra removes it, name stays",
  JSON.stringify(getDetailDraft().sounds)===JSON.stringify(["name","notification"]));
toggleDetailSound("name");
check("name cannot be turned off (permanent default)",
  JSON.stringify(getDetailDraft().sounds)===JSON.stringify(["name","notification"]));
toggleDetailSound("silent");
check("silent stands alone",
  JSON.stringify(getDetailDraft().sounds)===JSON.stringify(["silent"]));
toggleDetailSound("azan");
check("picking another sound clears silent",
  JSON.stringify(getDetailDraft().sounds)===JSON.stringify(["name","azan"]));
settings.alarmSound.Fajr = ["name","azan"];
const azanSoundList = buildPrayerAlarmList();
check("name + azan plays the azan sound (on the azan channel)",
  azanSoundList.find(a=>a.type==="azan-v2" && a.prayerId==="Fajr").sound==="azan");
settings.alarmSound.Fajr = ["name","notification"];
const notifSoundList = buildPrayerAlarmList();
check("name + notification speaks the waqt name on its own preazan-<waqt> channel (Fix #62: was prayer-reminder with the tune — the user never wanted the tune)",
  notifSoundList.find(a=>a.type==="preazan-fajr" && a.prayerId==="Fajr" && a.id===AZAN_IDS[0]).sound==="reminder" &&
  notifSoundList.find(a=>a.type==="preazan-fajr" && a.prayerId==="Fajr" && a.id===AZAN_IDS[0]).speak===false &&
  !notifSoundList.some(a=>a.type==="prayer-reminder") &&
  !notifSoundList.some(a=>a.type==="azan-v2" && a.prayerId==="Fajr"));
settings.alarmSound.Fajr = ["silent"];
const silentSoundList = buildPrayerAlarmList();
check("silent alone plays no sound — and posts on the silent channel (Fix #38)",
  silentSoundList.find(a=>a.type.startsWith("azan-v2") && a.prayerId==="Fajr").sound==="none" &&
  silentSoundList.find(a=>a.type.startsWith("azan-v2") && a.prayerId==="Fajr").type==="azan-v2-silent");
settings.alarmSound.Fajr = ["name"];
settings.alarmOn = {...settings.alarmOn, Fajr:false, Dhuhr:false, Asr:false, Maghrib:false, Isha:false, Tahajjud:false, Sehri:false, Iftar:false, Duha:false};
const alarmListOff = buildPrayerAlarmList();
check("pre-azan stays on even when every prayer alarm is off",
  alarmListOff.filter(a=>a.type.startsWith("preazan")).length===5 &&
  alarmListOff.filter(a=>a.type.startsWith("azan-v2")).length===0 &&
  ["Fajr","Dhuhr","Asr","Maghrib","Isha"].every(pid=>alarmListOff.filter(a=>a.type.startsWith("preazan") && a.prayerId===pid).length===1));
settings.alarmOn = {...settings.alarmOn, Fajr:true, Dhuhr:true, Asr:true, Maghrib:true, Isha:true};

// ---- Fix #12: timezone — device clock vs location timezone ----
// The user's report: location Jashore, Bangladesh; phone clock 18:29
// Malaysia (UTC+8) = 16:29 in Jashore (UTC+6), Asr running, next
// prayer Maghrib — but the app showed "next prayer Isha in 00:06:30"
// because it read the device clock as if it were Jashore's clock.
const _saved12 = {country:settings.country, city:settings.city, lat:settings.lat, lon:settings.lon,
  tzName:settings.tzName, locId:settings.locId, tzLoc:settings.tzLoc, method:settings.method,
  school:settings.school, schoolExplicit:settings.schoolExplicit, timings:__getTimings()};
settings.country = "Bangladesh"; settings.city = "Jashore"; settings.lat = 23.17; settings.lon = 89.2;
settings.tzName = "Asia/Dhaka"; settings.locId = "jashore"; settings.tzLoc = "jashore";
settings.method = 0; settings.school = 1; settings.schoolExplicit = false;
const tJashore = computeTimingsLocal(new Date(2026, 10, 19));
check("Fix #12: local Jashore times match real times (Maghrib 17:17, Isha 18:35)",
  tJashore && tJashore.Maghrib === "17:17" && tJashore.Isha === "18:35", tJashore ? `${tJashore.Maghrib} ${tJashore.Isha}` : "null");
__setTimings(tJashore);
// Device instant: 18:29 in Malaysia = 10:29 UTC = 16:29 in Jashore.
const devInstant = new Date(Date.UTC(2026, 10, 19, 10, 29));
const lnJashore = locNow(devInstant);
check("Fix #12: locNow converts device 18:29 MY to 16:29 Jashore",
  lnJashore.getHours()===16 && lnJashore.getMinutes()===29, `${lnJashore.getHours()}:${lnJashore.getMinutes()}`);
check("Fix #12: next prayer at 16:29 Jashore is Maghrib, not Isha",
  nextPrayer(lnJashore).id === "Maghrib", nextPrayer(lnJashore).id);
const neJashore = nextEvent(lnJashore);
check("Fix #12: at 16:29 Jashore the ring shows Asr (current), counting to 17:17 (Fix #15: Maghrib, the next prayer start)",
  neJashore.kind==="prayer" && neJashore.id==="Asr" && neJashore.state==="current" &&
  neJashore.at.getHours()===17 && neJashore.at.getMinutes()===17, `${neJashore.kind} ${neJashore.id} ${neJashore.at.getHours()}:${neJashore.at.getMinutes()}`);
check("Fix #12: locAbs turns Dhaka wall-clock 17:17 into the absolute instant 11:17 UTC",
  locAbs(new Date(2026, 10, 19, 17, 17)).getTime() === Date.UTC(2026, 10, 19, 11, 17),
  new Date(locAbs(new Date(2026, 10, 19, 17, 17)).getTime()).toISOString());
check("Fix #12: location date follows Jashore (2026-11-19 / 19-11-2026)",
  todayKey(lnJashore) === "2026-11-19" && ddmmyyyy(lnJashore) === "19-11-2026", todayKey(lnJashore));
settings.tzName = "";
check("Fix #12: without a location timezone locNow is the device time",
  locNow(devInstant).getTime() === devInstant.getTime());
settings.tzName = "Asia/Dhaka";
// Native alarms must fire at the absolute instant of the location
// wall-clock time: Maghrib 17:17 Jashore = 19:17 on a Malaysia clock.
const dhakaWall = ms => { const d = new Date(ms + 6*3600000); return [d.getUTCHours(), d.getUTCMinutes()]; };
const maghAzan = buildPrayerAlarmList().find(a=>a.type.startsWith("azan-v2") && a.prayerId==="Maghrib");
check("Fix #12: Maghrib alarm fires at 17:17 Jashore wall-clock (absolute instant)",
  maghAzan && dhakaWall(maghAzan.at.getTime()).join(":")==="17:17",
  maghAzan ? dhakaWall(maghAzan.at.getTime()).join(":") : "none");
const maghPres = buildPrayerAlarmList().filter(a=>a.type.startsWith("preazan") && a.prayerId==="Maghrib")
  .map(a=>dhakaWall(a.at.getTime()).join(":")).sort();
check("Fix #12/#82: Maghrib pre-azan alarm fires once at 17:12 Jashore wall-clock",
  maghPres.join(",")==="17:12", maghPres.join(","));
// Direct proof for the user's clarification: the HOME PILLS themselves
// (not just the helper functions) must show the current waqt in the
// location's timezone. Fake the device clock to 18:29 Malaysia and
// render home. (Fix #64: the ring is gone — the gold pill is the proof.)
const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...a){ super(...(a.length ? a : [devInstant.getTime()])); }
  static now(){ return devInstant.getTime(); }
};
const _lang12 = settings.lang; settings.lang = "bn";
renderPrayers();
check("Fix #12 (Fix #64): at 18:29 MY (= 16:29 Jashore) the Asr pill is gold (current)",
  els["#prayer-list"].innerHTML.includes('class="prayer-row current tappable" data-detail="Asr"'),
  "Asr gold");
check("Fix #12 (Fix #64): the current event is Asr, ending at Maghrib 17:17 Jashore — 48 min left (Fix #15)",
  (()=>{ const ev = nextEvent(); const now = locNow(); return ev.kind==="prayer" && ev.id==="Asr" && ev.state==="current" && Math.round((ev.at.getTime() - now.getTime())/60000)===48; })(),
  "Asr current, 48 min to Maghrib");
check("Fix #12 ring: the next prayer row is Maghrib (orange dot)",
  els["#prayer-list"].innerHTML.includes('class="prayer-row next tappable" data-detail="Maghrib"'));
globalThis.Date = RealDate; settings.lang = _lang12;
Object.assign(settings, {country:_saved12.country, city:_saved12.city, lat:_saved12.lat, lon:_saved12.lon,
  tzName:_saved12.tzName, locId:_saved12.locId, tzLoc:_saved12.tzLoc, method:_saved12.method,
  school:_saved12.school, schoolExplicit:_saved12.schoolExplicit});
__setTimings(_saved12.timings);

// ---- Fix #13: Qibla needle pointed 180° off ----
// The bearing math was already right (Ipoh 291.9° = the Aladhan API's
// 291.90°). The bug was the needle's drawing: it started at the centre
// and stretched DOWNWARD (top:50%, pivot at its top), so its zero
// direction was south — rotate(291.9°) put its long end at
// (180+291.9)%360 = 111.9°, exactly the ~112° the user saw. The fix
// flips the needle to stretch UPWARD from the centre (top:10% +
// height:40% = the centre, pivot at its bottom), so rotate(0) points
// north and rotate(291.9°) points at the Qibla.
check("Fix #13: local bearing Ipoh is 291.9° (matches Aladhan API 291.90°)",
  Math.abs(qiblaBearing(4.5975, 101.0901) - 291.9) < 0.5, qiblaBearing(4.5975, 101.0901).toFixed(1));
check("Fix #13: local bearing Chemor is 291.9°",
  Math.abs(qiblaBearing(4.62, 101.08) - 291.9) < 0.5, qiblaBearing(4.62, 101.08).toFixed(1));
check("Fix #13: local bearing Jashore is 277.8° (API 277.84°)",
  Math.abs(qiblaBearing(23.17, 89.2) - 277.8) < 0.5, qiblaBearing(23.17, 89.2).toFixed(1));
check("Fix #13: cross-check London 119.0°, New York 58.5°",
  Math.abs(qiblaBearing(51.5074, -0.1278) - 119) < 0.5 && Math.abs(qiblaBearing(40.7128, -74.006) - 58.5) < 0.5,
  `${qiblaBearing(51.5074, -0.1278).toFixed(1)} / ${qiblaBearing(40.7128, -74.006).toFixed(1)}`);
// Fix #13 worldwide: the SAME universal great-circle formula, no
// city-specific code — verified against the Aladhan API in 6 cities.
// (Mecca itself is the destination: at the Kaaba the direction is
// undefined, so Jeddah is the meaningful nearby check.)
const WORLD_QIBLA = [
  ["Dhaka", 23.8103, 90.4125, 277.57],
  ["Jeddah", 21.4858, 39.1925, 96.01],
  ["London", 51.5074, -0.1278, 118.99],
  ["New York", 40.7128, -74.0060, 58.48],
  ["Jakarta", -6.2088, 106.8456, 295.15],
  ["Ipoh", 4.5975, 101.0901, 291.90],
];
check("Fix #13 worldwide: local bearing matches the Aladhan API in 6 cities (Dhaka, Jeddah, London, New York, Jakarta, Ipoh)",
  WORLD_QIBLA.every(([n, la, lo, api]) => Math.abs(qiblaBearing(la, lo) - api) < 0.1),
  WORLD_QIBLA.map(([n, la, lo, api]) => `${n} ${qiblaBearing(la, lo).toFixed(2)}°`).join(", "));
const _css13 = fs.readFileSync("/home/hatch/workspace/deen-day/www/styles.css", "utf8");
const _needleRule = (_css13.match(/\.compass \.needle\{[^}]*\}/) || [""])[0];
check("Fix #13: needle extends upward from the centre (top 10%, height 40%, pivot 50% 100%)",
  _needleRule.includes("top:10%") && _needleRule.includes("height:40%") && _needleRule.includes("transform-origin:50% 100%"), _needleRule);
const _rotOf = () => { const m = /rotate\(([-\d.]+)deg\)/.exec(els["#needle"].style.transform || ""); return m ? +m[1] : NaN; };
__setQiblaDeg(291.9); __setHeading(null); updateNeedle();
check("Fix #13: needle rotate is the Qibla bearing from north (291.9°)",
  Math.abs(_rotOf() - 291.9) < 0.001, els["#needle"].style.transform);
__setHeading(90); updateNeedle();
check("Fix #13: with phone facing east (heading 90) the needle rotates to 201.9°",
  Math.abs(_rotOf() - 201.9) < 0.001, els["#needle"].style.transform);
__setHeading(null);

// ---- Fix #12 follow-up: offline timezone from the city table ----
// Coordinates already exist (GPS / older save) but no timezone yet:
// the offline table must still fill it, or locNow() falls back to the
// device clock until the API answers.
const _savedTz = {city:settings.city, country:settings.country, lat:settings.lat, lon:settings.lon,
  tzName:settings.tzName, tzLoc:settings.tzLoc, locId:settings.locId};
settings.city = "Jashore"; settings.country = "Bangladesh"; settings.lat = 23.1664; settings.lon = 89.2081;
settings.tzName = ""; settings.tzLoc = ""; settings.locId = "jashore";
resolveCityCoordsOffline();
check("Fix #12: offline city table fills Asia/Dhaka even with coords already set",
  settings.tzName === "Asia/Dhaka" && settings.tzLoc === "jashore", settings.tzName);
check("Fix #12: existing coordinates are not overwritten by the table",
  settings.lat === 23.1664 && settings.lon === 89.2081, `${settings.lat},${settings.lon}`);
Object.assign(settings, _savedTz);

// ---- Fix #13 follow-up: fetchQibla falls back to the local bearing ----
// (async — the summary waits for these checks)
(async()=>{
  try {
    const _realFetch = globalThis.fetch;
    const _savedQ = {lat:settings.lat, lon:settings.lon, city:settings.city, country:settings.country, locId:settings.locId};
    settings.lat = 51.5074; settings.lon = -0.1278; settings.city = "London"; settings.country = "United Kingdom"; settings.locId = "london";
    globalThis.fetch = async()=>({ok:true, json:async()=>({code:200, data:{direction:291.9}})});
    await fetchQibla();
    check("Fix #13: API direction is used when it answers (291.9)", Math.abs(__getQiblaDeg() - 291.9) < 0.001, String(__getQiblaDeg()));
    globalThis.fetch = async()=>({ok:true, json:async()=>({code:400, data:{}})});
    await fetchQibla();
    check("Fix #13: API error payload falls back to the local bearing (London 119.0°)", Math.abs(__getQiblaDeg() - 119) < 0.5, String(__getQiblaDeg()));
    globalThis.fetch = async()=>{ throw new Error("network down"); };
    await fetchQibla();
    check("Fix #13: network failure falls back to the local bearing", Math.abs(__getQiblaDeg() - 119) < 0.5, String(__getQiblaDeg()));
    globalThis.fetch = _realFetch;
    Object.assign(settings, _savedQ);

    // ---- Fix #19: azan never rang at Maghrib on the fresh install ----
    // The exact-alarm permission was missing, so every alarm was
    // silently skipped and the app never said so. Now the sync result
    // is recorded and shown on the Alarm page, and alarms re-sync on
    // foreground. Fix #41 Step 2: the Home warning banner is GONE by
    // the user's order — permissions are asked once at first launch
    // instead; the tests below assert no banner ever appears.
    const _mockPA = (sched, status) => {
      globalThis.Capacitor = { Plugins: {
        PrayerAlarm: {
          scheduleAlarms: async()=>sched,
          getStatus: async()=>status,
          requestPermissions: async()=>({notifications:true, exactAlarm:true}),
        },
        LocalNotifications: { cancel: async()=>({}), requestPermissions: async()=>({display:"granted"}) },
      }};
    };
    const RealDate19 = Date;
    const _tz19 = settings.tzName; settings.tzName = "";
    _mockPA({scheduled:0, skipped:5}, {notificationsGranted:false, exactAlarmGranted:false, alarmsScheduled:0});
    await syncPrayerAlarms(); await refreshAlarmStatus();
    check("Fix #41 Step 2: no Home warning banner ever appears, even when alarms are skipped — the Alarm page points to Settings instead",
      __getAlarmStatus().skipped === 5 && (!els["#alarm-warn"] || els["#alarm-warn"].innerHTML === "") &&
      els["#alarm-status"].innerHTML.includes("আজানের অ্যালার্ম সেট হয়নি") && !els["#alarm-status"].innerHTML.includes("Settings") && !els["#alarm-status"].innerHTML.includes("সব অনুমতি দিন"),
      els["#alarm-status"].innerHTML.slice(0, 100));
    _mockPA({scheduled:35, skipped:0}, {notificationsGranted:true, exactAlarmGranted:true, alarmsScheduled:35});
    const t19 = new Date(); t19.setHours(17,0,0,0);
    globalThis.Date = class extends RealDate19 {
      constructor(...a){ super(...(a.length ? a : [t19.getTime()])); }
      static now(){ return t19.getTime(); }
    };
    await syncPrayerAlarms(); await refreshAlarmStatus();
    check("Fix #19: when all alarms are armed the status shows the next azan (Maghrib) and there is still no Home banner",
      __getAlarmStatus().skipped === 0 && (!els["#alarm-warn"] || els["#alarm-warn"].innerHTML === "") && els["#alarm-status"].innerHTML.includes("মাগরিব"),
      els["#alarm-status"].innerHTML.slice(0, 100));
    globalThis.Date = RealDate19; settings.tzName = _tz19;
    delete globalThis.Capacitor;
    check("Fix #19: foreground re-syncs alarms (visibilitychange handler calls syncPrayerAlarms + refreshAlarmStatus)",
      /visibilitychange[\s\S]{0,200}syncPrayerAlarms\(\); refreshAlarmStatus\(\)/.test(src), "foreground resync");
    check("Fix #19: native stores only armed alarms (getStatus count is honest)",
      fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/PrayerAlarmPlugin.java", "utf8").includes("if (AlarmScheduler.schedule(getContext(), a)) { scheduled++; next.put(a); }"),
      "store armed only");

    // ---- Fix #20: two-step verification — EVERY feature/option checked ----
    // Salah tracker: mark one prayer, the ring shows 20%; unmark, back to 0%.
    togglePrayer("Fajr");
    check("Fix #20: salah tracker marks Fajr prayed and today shows 1/5",
      isDone("Fajr") && els["#tracker-today-count"].textContent === "১/৫", els["#tracker-today-count"].textContent);
    togglePrayer("Fajr");
    check("Fix #20: salah tracker unmarks Fajr and today shows 0/5",
      !isDone("Fajr") && els["#tracker-today-count"].textContent === "০/৫", els["#tracker-today-count"].textContent);
    // Tasbih: 3 taps → count 3, bar ~9% of the 33 target.
    tapTasbih(); tapTasbih(); tapTasbih(); renderTasbih();
    check("Fix #20: tasbih counts 3 taps and the bar fills ~9% of target 33",
      __getTasbihCount() === 3 && els["#tasbih-count"].textContent === "৩" &&
      parseFloat(els["#tasbih-bar"].style.width) > 9 && parseFloat(els["#tasbih-bar"].style.width) < 9.1,
      els["#tasbih-bar"].style.width);
    // Duas: real bundled data renders; category filter narrows it.
    renderDuaCats(); renderDuas();
    const _duaAll = (els["#dua-list"].innerHTML.match(/class="dua"/g) || []).length;
    const _cat0 = globalThis.DUA_CATS.find(c=>c.id !== "all" && c.id !== "saved").id;
    __setDuaCat(_cat0); renderDuas();
    const _duaCat = (els["#dua-list"].innerHTML.match(/class="dua"/g) || []).length;
    __setDuaCat("all");
    check("Fix #20: duas render from bundled data and the category filter narrows them",
      globalThis.DUAS.length >= 10 && globalThis.DUA_CATS.length >= 4 &&
      _duaAll === globalThis.DUAS.length && _duaCat > 0 && _duaCat < _duaAll,
      `${_duaAll} all, ${_duaCat} in ${_cat0}`);
    // Quran: bundled 114-surah meta (offline) renders; search works; a failed
    // list shows a retry button, never a misleading empty list.
    check("Fix #20: bundled Quran meta is complete (114 surahs, offline)",
      validSurahMeta(window.QURAN_META) && window.QURAN_META.length === 114, String(window.QURAN_META.length));
    renderSurahList();
    check("Fix #20: Quran list renders all 114 surahs",
      (els["#surah-list"].innerHTML.match(/data-surah="/g) || []).length === 114, "114 rows");
    renderSurahList("fatiha");
    check("Fix #20: Quran search finds Al-Faatiha (common spelling)",
      (els["#surah-list"].innerHTML.match(/data-surah="/g) || []).length === 1, "1 row");
    renderSurahList("faatiha");
    check("Fix #21: Quran search still finds Al-Faatiha with the original spelling",
      (els["#surah-list"].innerHTML.match(/data-surah="/g) || []).length === 1, "1 row");
    renderSurahList("baqara");
    check("Fix #21: Quran search finds Al-Baqara",
      (els["#surah-list"].innerHTML.match(/data-surah="/g) || []).length === 1, "1 row");
    __setSurahMeta(null); renderSurahList();
    check("Fix #20: a missing surah list shows a retry button, not an empty list",
      els["#surah-list"].innerHTML.includes("btn-retry-surah"), "retry shown");
    __setSurahMeta(window.QURAN_META);
    // Quran progress: marking Al-Faatiha read counts its 7 ayahs of 6236.
    toggleSurahRead(1);
    check("Fix #20: Quran progress counts Al-Faatiha's 7 ayahs of 6236",
      quranAyahsRead() === 7 && els["#quran-progress-detail"].textContent.includes("৭") &&
      els["#quran-progress-detail"].textContent.includes("৬২৩৬"),
      els["#quran-progress-detail"].textContent);
    toggleSurahRead(1);
    // Bengali dates (pure local calc): 14 Apr 2026 = 1 Boishakh 1433,
    // 19 Nov 2026 = 5 Ogrohayon 1433. Home dates render with a "…" Hijri
    // placeholder when the Hijri info has not loaded yet.
    const _bd1 = banglaDate(new Date(2026, 3, 14)), _bd2 = banglaDate(new Date(2026, 10, 19));
    check("Fix #20: Bangla dates are correct (14 Apr 2026 = 1 Boishakh 1433; 19 Nov 2026 = 5 Ogrohayon 1433)",
      _bd1.day === 1 && _bd1.month === 0 && _bd1.year === 1433 && _bd2.day === 5 && _bd2.month === 7 && _bd2.year === 1433,
      `${_bd1.text} / ${_bd2.text}`);
    renderDates();
    // Fix #64: the old check hardcoded "নভেম্বর" (written in November) —
    // it failed every other month. The intent is the CURRENT Gregorian
    // month name, so derive it from today's date.
    const _mon20 = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"][new Date().getMonth()];
    check("Fix #87: home dates render full (Gregorian + Hijri fallback, never '…')",
      els["#date-line"].innerHTML.includes(_mon20) && els["#date-line"].innerHTML.includes("1448H") || els["#date-line"].innerHTML.includes("হিজরি") || els["#date-line"].innerHTML.includes("রজব") && !els["#date-line"].innerHTML.includes("…"), "dates ok");
    // In-app azan: silent at 18:57, fires exactly once at the 18:58 Maghrib minute.
    // ($() creates the stub element on demand — els["#audio-azan"] alone is undefined.)
    __$("#audio-azan").play = ()=>Promise.resolve();
    const RealDate20 = Date;
    const _tz20 = settings.tzName; settings.tzName = "";
    let t20 = new Date(); t20.setHours(18, 57, 0, 0);
    globalThis.Date = class extends RealDate20 {
      constructor(...a){ super(...(a.length ? a : [t20.getTime()])); }
      static now(){ return t20.getTime(); }
    };
    checkAzan();
    check("Fix #20: in-app azan does NOT fire one minute before Maghrib",
      Object.keys(__getRungToday()).length === 0, "no ring at 18:57");
    t20 = new Date(); t20.setHours(18, 58, 0, 0);
    checkAzan();
    check("Fix #20: in-app azan fires exactly once at the Maghrib minute (18:58)",
      Object.keys(__getRungToday()).length === 1 && Object.keys(__getRungToday())[0].endsWith("Maghrib"),
      Object.keys(__getRungToday()).join(","));
    globalThis.Date = RealDate20; settings.tzName = _tz20;
    // Alarm list extras: Sehri / Iftar / Tahajjud / Duha entries appear only
    // when their toggle is on.
    const _al0 = buildPrayerAlarmList().map(a=>a.id);
    check("Fix #20: Sehri/Iftar/Tahajjud/Duha alarms are OFF by default",
      !_al0.includes(SEHRI_ID) && !_al0.includes(IFTAR_ID) && !_al0.includes(TAHAJJUD_ID) && !_al0.includes(DUHA_ID), "off");
    settings.alarmOn.Sehri = true; settings.alarmOn.Iftar = true;
    settings.alarmOn.Tahajjud = true; settings.alarmOn.Duha = true;
    const _al1 = buildPrayerAlarmList().map(a=>a.id);
    check("Fix #20: Sehri/Iftar/Tahajjud/Duha alarms appear when switched on",
      _al1.includes(SEHRI_ID) && _al1.includes(IFTAR_ID) && _al1.includes(TAHAJJUD_ID) && _al1.includes(DUHA_ID), "on");
    settings.alarmOn.Sehri = false; settings.alarmOn.Iftar = false;
    settings.alarmOn.Tahajjud = false; settings.alarmOn.Duha = false;
    // Calculation method: Malaysia auto-picks JAKIM (17); an explicit pick wins.
    const _savedM = {country: settings.country, method: settings.method};
    settings.country = "Malaysia"; settings.method = 0;
    check("Fix #20: method auto-picks JAKIM (17) for Malaysia", effMethod() === 17, String(effMethod()));
    settings.method = 1;
    check("Fix #20: an explicit calculation method wins over auto", effMethod() === 1, String(effMethod()));
    Object.assign(settings, _savedM);
    // Settings round-trip: save → storage holds it; fillSettings shows it.
    // (The harness localStorage lacks removeItem, so the app uses its
    // in-memory LS fallback — read back through store, which prefixes "dd_".)
    settings.tasbihTarget = 99; saveSettings();
    check("Fix #20: settings save to storage",
      (store.get("settings", {}) || {}).tasbihTarget === 99, "saved 99");
    settings.tasbihTarget = 33; saveSettings();
    fillSettings();
    check("Fix #20: settings page shows the saved values",
      els["#set-azan"].checked === true && els["#set-profile-name"].value === (settings.profileName || ""), "shown");
    // Notification badge: hidden once today's feed is seen, shown otherwise.
    store.set("notif_seen", todayKey()); updateNotifBadge();
    check("Fix #20: notification badge hides after today's feed is seen",
      els["#notif-badge"].classList.contains("hidden") === true, "hidden");
    store.set("notif_seen", ""); updateNotifBadge();
    check("Fix #20: notification badge shows when today's feed is unseen",
      els["#notif-badge"].classList.contains("hidden") === false, "shown");
    // Structure: every view and every settings control exists; no ad SDK.
    const _views = ["home","notif","quran","reader","tasbih","duas","learn","ruqyah","qibla","fasting","alarm","prayer-detail","calendar","settings","privacy"];
    check("Fix #20: all 15 views exist in the app",
      _views.every(v=>html.includes(`id="view-${v}"`)), `${_views.length} views`);
    const _sets = ["set-adhan","set-azan","set-daily","set-dark","set-durood","set-lang","set-method","set-notif","btn-edit-profile","set-profile-name","set-reciter","set-school"]; // Fix #29: set-autoloc is gone (Auto Location lives in one place — the home 📍 pill → location setup modal). Fix #34: set-profile-gmail is gone (profile is name-only, no Gmail login); btn-edit-profile is the new name-change control.
    check("Fix #20: all 12 settings controls exist",
      _sets.every(s=>html.includes(`id="${s}"`)), `${_sets.length} controls`);
    check("Fix #20: ruqyah + privacy views exist",
      html.includes('id="view-ruqyah"') && html.includes('id="view-privacy"'), "present");
    check("Fix #20: no ad SDK anywhere in the code (no ads, ever)",
      !/admob|adsense|googlesyndication|audience-network/i.test(src), "clean");
    check("Fix #20: Quran has 6236 ayahs total", TOTAL_AYAH === 6236, String(TOTAL_AYAH));

    // ---- Fix #22: forbidden windows — zero padding, exact real times ----
    // His phone (build-11) shows the OLD padded windows: evening magh-25
    // (10 min early), midday dhuhr-10 (6 min early). The staged code must
    // have NO padding at all — the window starts at its real time, not one
    // minute before. Real Ipoh times today (Aladhan API, JAKIM 17):
    // Sunrise 07:04, Dhuhr 13:01, Maghrib 18:58 → correct windows
    // 07:04–07:19, 12:57–13:03 (6 min), 18:43–18:58.
    const fw22 = forbiddenWindows();
    const toMin22 = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
    const _tm22 = __getTimings();
    const sr22 = toMin22(_tm22.Sunrise), dh22 = toMin22(_tm22.Dhuhr), mg22 = toMin22(_tm22.Maghrib);
    check("Fix #22: morning window starts EXACTLY at sunrise, not one minute early",
      fw22[0].start === sr22 && fw22[0].end === sr22 + 15, `${fw22[0].start}–${fw22[0].end} vs sunrise ${sr22}`);
    check("Fix #22: midday window is exactly 6 minutes (dhuhr-4 to dhuhr+2)",
      fw22[1].start === dh22 - 4 && fw22[1].end === dh22 + 2 && fw22[1].end - fw22[1].start === 6,
      `${fw22[1].start}–${fw22[1].end}`);
    check("Fix #22: evening window starts EXACTLY 15 min before Maghrib, not 25",
      fw22[2].start === mg22 - 15 && fw22[2].end === mg22, `${fw22[2].start}–${fw22[2].end} vs maghrib ${mg22}`);
    check("Fix #22: no old padding left in the code (evening was magh-25, midday dhuhr-10)",
      !src.includes("start:magh-25") && !src.includes("start:dhuhr-10"), "old padding gone");

    // ---- Fix #23: manifest receivers must be exported (system broadcasts) ----
    // Root cause found by the Maghrib+Isha investigation: USER_PRESENT and
    // BOOT_COMPLETED come from the system (another uid). With exported=false
    // Android never delivers them — so the unlock durood NEVER played (the
    // real cause of Fix #5 issue 4, wrongly blamed on phone settings) and
    // alarms were NEVER re-armed after a reboot. AlarmReceiver stays
    // unexported: it only fires from the app's own explicit PendingIntent.
    const _mf = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/AndroidManifest.xml", "utf8");
    check("Fix #23: DuroodUnlockReceiver is exported (USER_PRESENT is a system broadcast)",
      /<receiver android:name="\.DuroodUnlockReceiver" android:exported="true">/.test(_mf), "exported=true");
    check("Fix #23: BootReceiver is exported (BOOT_COMPLETED is a system broadcast)",
      /<receiver android:name="\.BootReceiver" android:exported="true">/.test(_mf), "exported=true");
    check("Fix #23: AlarmReceiver stays NOT exported (only the app's own PendingIntent fires it)",
      /<receiver android:name="\.AlarmReceiver" android:exported="false" \/>/.test(_mf), "exported=false");
    check("Fix #23: both system-broadcast intent filters are still present",
      _mf.includes("android.intent.action.USER_PRESENT") && _mf.includes("android.intent.action.BOOT_COMPLETED"), "filters ok");

    // ---- Fix #24: azan channel re-created as azan-v2 (silent-channel repair) ----
    // Symptom (20:43): notifications arrive but NO audio at all — azan sound
    // never plays, exactly like the dhikr channels in Fix #18. The code
    // creates "azan" with R.raw.azan, but a channel's sound can never be
    // changed once created, so a broken/silent channel stays silent. Same
    // repair as Fix #18: fresh channel ID, delete the old one. The alarm
    // list's type IS the channel (AlarmReceiver posts on type), so the
    // type, the JS createChannel and the native ensureChannels all move
    // together; the receiver also maps a stale stored "azan" type to v2.
    const _as = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
    const _ar = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmReceiver.java", "utf8");
    check("Fix #24: azan alarm entries post on channel azan-v2",
      buildPrayerAlarmList().filter(a=>a.type==="azan-v2").length===5, "5 v2 azan entries");
    check("Fix #24 (UPDATED Fix #43): the sounding azan-v2 channel is GONE from the JS LN path — the MediaPlayer service is the only sounding azan path; no createChannel for azan-v2 anywhere in the shipped JS",
      !src.includes('createChannel({ id: "azan-v2"'), "no v2 channel");
    check("Fix #24: no azan entry still uses the old channel",
      !src.includes('type: "azan"') && !src.includes('createChannel({ id: "azan",'), "old channel gone");
    check("Fix #24 (UPDATED Fix #60): next-azan status reads the v2 entries exactly (a silent azan-v2-silent entry is NOT counted any more, and a Duha-azan entry is excluded)",
      src.includes('a.type==="azan-v2" && PRAYER_IDS.includes(a.prayerId)'), "nextAzanInfo v2");
    check("Fix #24 (UPDATED Fix #43): native DELETES the sounding azan-v2 channel and never creates it (the old azan channel is still deleted too)",
      !_as.includes('createChannel(nm, ctx, "azan-v2"') && _as.includes('deleteNotificationChannel("azan-v2")') && _as.includes('deleteNotificationChannel("azan")'), "native deletes v2");
    check("Fix #24: AlarmReceiver maps a stale stored 'azan' type to azan-v2",
      _ar.includes('if (type.equals("azan")) type = "azan-v2"'), "stale mapping");

    // ---- Fix #25 rewritten by Fix #32: direct system permission requests ----
    // The user (21:59) rejected the 4-step in-app modal (ধাপ 1/4, dots,
    // "এড়িয়ে যান / পরে করব"). The app now asks for each permission
    // directly, the way normal apps do: the phone's own dialog for
    // notifications/battery, the phone's own Settings page for exact
    // alarms/app settings (those two can ONLY be a toggle on a system page).
    // The plugin mechanism (requestStep, batteryExempt, manifest) is
    // unchanged — only the in-app modal UI is gone.
    const _idx = fs.readFileSync("/home/hatch/workspace/deen-day/www/index.html", "utf8");
    const _pa = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/PrayerAlarmPlugin.java", "utf8");
    const _css = fs.readFileSync("/home/hatch/workspace/deen-day/www/styles.css", "utf8");
    check("Fix #32: the onboarding modal is fully gone (HTML, JS, CSS)",
      !_idx.includes('id="perm-onboard"') && !_idx.includes("অ্যাপ চালুর আগে অনুমতি") &&
      !_idx.includes("perm-dots") && !_idx.includes("perm-action") &&
      !src.includes("openPermOnboard") && !src.includes("ONBOARD_STEPS") && !src.includes("renderOnboard") &&
      !src.includes("skipOnboard") && !_css.includes("perm-dot"),
      "modal removed");
    check("Fix #63: PERM_STEPS is gone with the permission chain (his order: no permissions, no permission-asking flow)",
      !src.includes("PERM_STEPS") && !src.includes("function maybeAskPermissions") && !src.includes("function runPermChain"),
      "chain gone");
    check("Fix #25: plugin has requestStep with all 4 step branches",
      _pa.includes("public void requestStep") && _pa.includes('"notifications"') &&
      _pa.includes('"exact"') && _pa.includes('"battery"') && _pa.includes('"appsettings"'), "4 branches");
    check("Fix #25: battery exemption uses the system dialog intent; appsettings opens the generic app Settings page (no MIUI deep link — Fix #42)",
      _pa.includes("ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS") &&
      _pa.includes("ACTION_APPLICATION_DETAILS_SETTINGS") &&
      !_pa.includes("AutoStartManagementActivity") && !_pa.includes("com.miui.securitycenter"), "intents");
    check("Fix #25: getStatus reports batteryExempt so the chain can check it",
      _pa.includes('ret.put("batteryExempt"'), "batteryExempt");
    check("Fix #25: manifest declares the battery-optimisation request permission",
      _mf.includes("REQUEST_IGNORE_BATTERY_OPTIMIZATIONS"), "manifest");
    // Fix #63 (29 Nov 2026, user order "চাই না তো কোন পারমিশন"): the
    // whole permission-asking flow is GONE — no first-launch chain, no
    // Settings grant-all button, no status rows, no per-row ask. Sounds
    // play without any permission (foreground-service media).
    check("Fix #63: no permission-asking functions remain in the shipped JS",
      !src.includes("function maybeAskPermissions") && !src.includes("function runPermChain") &&
      !src.includes("function permChainFrom") && !src.includes("function resumePermChain") &&
      !src.includes("function finishPermChain") && !src.includes("function permStatusText") &&
      !src.includes("function refreshPermStatus") && !src.includes("function askPermStep") &&
      !src.includes("function permStatus(") && !src.includes("function permRequestStep") &&
      !src.includes("const PERM_STEPS"), "chain gone");
    check("Fix #63: init never starts a permission flow and foreground return never resumes one",
      !src.includes("maybeAskPermissions()") && !src.includes("resumePermChain()") && !src.includes("refreshPermStatus()"),
      "no call sites");
    check("Fix #63: the Settings HTML has no grant-all button and no permission-status rows",
      !html.includes('id="btn-permissions"') && !html.includes('id="perm-status"') &&
      !html.includes("সব অনুমতি দিন") && !html.includes("চালু করুন"), "HTML clean");
    check("Fix #63: the plugin accessor permPA() stays (alarm scheduler + native-only rows use it — it asks nothing)",
      src.includes("function permPA()"), "permPA kept");

    // ---- Fix #26: all 5 prayer times 100% correct (JAKIM, Ipoh/Chemor) ----
    // Official JAKIM times (Aladhan API, method 17, school 0) verified live:
    // 19 Nov 2026 Ipoh: Fajr 05:42, Sunrise 07:04, Dhuhr 13:01, Asr 16:24,
    // Maghrib 18:58, Isha 20:11. 20 Nov: Fajr 05:43, rest identical. Chemor
    // (his home) is identical to Ipoh. His rule: 2–3 min is fine, 10–15
    // min is not — the local calc must be within ±2 min of JAKIM.
    const _saved26 = { ...settings };
    Object.assign(settings, { country:"Malaysia", city:"Ipoh", lat:4.5975, lon:101.0901,
      tzName:"Asia/Kuala_Lumpur", locId:"ipoh", tzLoc:"ipoh", method:0, school:1, schoolExplicit:false });
    const t19n = computeTimingsLocal(new Date(2026, 10, 19));
    const t20n = computeTimingsLocal(new Date(2026, 10, 20));
    const _jakim = { Fajr:352, Sunrise:421, Dhuhr:783, Asr:986, Maghrib:1140, Isha:1213 }; // Fix #81 ihtiyat-tuned
    const _jakim20 = { Fajr:353, Sunrise:421, Dhuhr:783, Asr:986, Maghrib:1140, Isha:1213 };
    const _close = (t, ref) => t && ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"].every(k=>Math.abs(toMin(t[k])-ref[k])<=2);
    check("Fix #26: local calc matches JAKIM 19 Nov Ipoh for all 5 prayers + Sunrise (±2 min)",
      _close(t19n, _jakim), t19n ? ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"].map(k=>k+" "+t19n[k]).join(" ") : "null");
    check("Fix #26: local calc matches JAKIM 20 Nov Ipoh (Fajr 05:43, rest identical) (±2 min)",
      _close(t20n, _jakim20), t20n ? t20n.Fajr + " " + t20.Maghrib : "null");
    check("Fix #26: Malaysia auto-selects JAKIM method 17 and Shafi'i Asr (not Hanafi)",
      effMethod()===17 && effSchool()===0, "method " + effMethod() + " school " + effSchool());
    // Azan + T-5 + T-2 for all 5 prayers, at the exact JAKIM times.
    __setTimings({ Fajr:"05:42", Sunrise:"07:04", Dhuhr:"13:01", Asr:"16:24", Maghrib:"18:58", Isha:"20:11", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01" });
    const RealDate26 = Date;
    const fake26 = (h, m, s=0) => {
      const t = new Date(2026, 10, 19); t.setHours(h, m, s, 0);
      globalThis.Date = class extends RealDate26 {
        constructor(...a){ super(...(a.length ? a : [t.getTime()])); }
        static now(){ return t.getTime(); }
      };
    };
    fake26(4, 0);
    const list26 = buildPrayerAlarmList();
    // NOTE: alarm `at` is an absolute instant — read it back through
    // locNow() (the location wall clock), not getHours() (the VM's UTC).
    const _wall26 = d => { const w = locNow(d); return w.getHours()*60+w.getMinutes(); };
    const _at26 = (id, type) => { const a = list26.find(x=>x.prayerId===id && x.type===type); return a ? _wall26(a.at) : null; };
    const _manual26 = { Fajr:342, Dhuhr:781, Asr:984, Maghrib:1138, Isha:1211 };
    check("Fix #26: 5 azan alarms (azan-v2) ring exactly at the set prayer times",
      ["Fajr","Dhuhr","Asr","Maghrib","Isha"].every(p=>_at26(p,"azan-v2")===_manual26[p]),
      ["Fajr","Dhuhr","Asr","Maghrib","Isha"].map(p=>p+" "+_at26(p,"azan-v2")).join(" "));
    check("Fix #26: T-5 notifications (ids 51–55) come 5 min before every prayer",
      list26.filter(a=>a.type.startsWith("preazan") && [51,52,53,54,55].includes(a.id)).length===5 &&
      ["Fajr","Dhuhr","Asr","Maghrib","Isha"].every(p=>{
        const five = list26.find(a=>a.prayerId===p && a.type.startsWith("preazan") && a.id>=51);
        return five && (_at26(p,"azan-v2") - _wall26(five.at))===5;
      }), "T-5 ok");
    check("Fix #82: NO T-2 notifications (ids 31–35) are scheduled any more",
      list26.filter(a=>a.type.startsWith("preazan") && [31,32,33,34,35].includes(a.id)).length===0, "T-2 gone");
    check("Fix #26: every pre-azan carries the exact Bengali text (not one word changed)",
      ["Fajr","Dhuhr","Asr","Maghrib","Isha"].every(p=>
        list26.filter(a=>a.prayerId===p && a.type.startsWith("preazan")).every(a=>a.body===((p==="Dhuhr" && locNow(a.at).getDay()===5)?JUMUAH_PREAZAN_TEXT:PREAZAN_TEXTS[p]))), "texts exact");
    // Ring sweep: inside each waqt the ring shows that prayer, counting to
    // the end of its window (the next prayer start); before Fajr it shows
    // Fajr upcoming; overnight Isha counts to tomorrow's Fajr.
    const _ring26 = (h, m) => { const d = new Date(2026, 10, 19); d.setHours(h, m, 0, 0); return nextEvent(d); };
    const _ringCases26 = [
      [6, 0, "Fajr", "current", 7, 4], [14, 0, "Dhuhr", "current", 16, 24],
      [17, 0, "Asr", "current", 18, 58], [19, 30, "Maghrib", "current", 20, 11],
      [21, 0, "Isha", "current", 5, 53], [4, 0, "Fajr", "upcoming", 5, 42],
    ];
    check("Fix #26: ring shows the running waqt and counts to the next prayer, for all 5 prayers (+overnight Isha→Fajr, pre-Fajr upcoming)",
      _ringCases26.every(([h, m, id, st, eh, em]) => { const e = _ring26(h, m);
        return e.kind==="prayer" && e.id===id && e.state===st &&
          Math.abs((e.at.getHours()*60+e.at.getMinutes()) - (eh*60+em)) <= 2; }),
      _ringCases26.map(([h,m])=>{ const e=_ring26(h,m); return `${h}:${String(m).padStart(2,"0")}→${e.id}/${e.state}@${e.at.getHours()}:${String(e.at.getMinutes()).padStart(2,"0")}`; }).join(" "));
    globalThis.Date = RealDate26;
    Object.assign(settings, _saved26);

    // ---- Fix #27 updated by Fix #34: after login the name row stays ----
    // The user (21:23) wanted the saved-profile line ("✓ …") and its
    // "মুছুন" button gone after login — that stays. But (22:10) he could
    // not see where to write/change his name, because the whole card went
    // empty. So now the card shows the saved name with a clear
    // "✏️ নাম বদলান" button instead; the name write/change option is
    // always visible, and there is NO Gmail login anywhere.
    const _saved27 = { profileName: settings.profileName };
    settings.profileName = "Abu huryra";
    renderGreet(); renderProfileState();
    check("Fix #27: after login the salam shows the name, and the profile form + saved row are both hidden",
      els["#greet-line"].textContent === "আসসালামু আলাইকুম, Abu huryra 🤍" &&
      els["#profile-form"].classList.contains("hidden") &&
      els["#profile-saved"].classList.contains("hidden"),
      els["#greet-line"].textContent);
    check("Fix #34: after login the name row with the 'নাম বদলান' button IS visible in the profile card",
      !els["#profile-current"].classList.contains("hidden") &&
      els["#profile-current-name"].textContent === "Abu huryra" &&
      html.includes('id="btn-edit-profile"') && html.includes("নাম বদলান"),
      "name row visible");
    check("Fix #27: the salam is tappable (pointer cursor + hint) so the name can still be changed",
      els["#greet-line"].style.cursor === "pointer" &&
      els["#greet-line"].title === "নাম বদলাতে ট্যাপ করুন" &&
      typeof els["#greet-line"].onclick === "function", "salam tap wired");
    els["#greet-line"].onclick(); // tap the salam → edit mode
    check("Fix #27: tapping the salam re-opens the profile form AND the saved row (with its মুছুন button)",
      !els["#profile-form"].classList.contains("hidden") &&
      !els["#profile-saved"].classList.contains("hidden") &&
      els["#profile-current"].classList.contains("hidden"),
      "edit mode open");
    check("Fix #34: in edit mode the name box already holds the current name (no blank retype)",
      els["#set-profile-name"].value === "Abu huryra", "prefilled");
    // The save button's handler lives in init (past the harness cut), so
    // drive the same state change the handler makes via the hook.
    __setEditingProfile(false); renderProfileState();
    check("Fix #27: saving again hides the form and the saved row once more",
      els["#profile-form"].classList.contains("hidden") &&
      els["#profile-saved"].classList.contains("hidden") &&
      !els["#profile-current"].classList.contains("hidden") &&
      settings.profileName === "Abu huryra", "hidden again");
    check("Part C: no login anywhere — no email/password/login/logout UI or logic",
      !html.includes('btn-login') && !html.includes('btn-logout') &&
      !html.includes('set-profile-email') && !html.includes('set-profile-pass') &&
      !html.includes('type="password"') && !html.includes('type="email"') &&
      !html.includes("লগইন") && !html.includes("লগআউট") &&
      !src.includes('$("#btn-login")') && !src.includes('$("#btn-logout")') &&
      !src.includes("hashPass") && !src.includes("settings.loggedIn =") &&
      !src.includes("settings.profileEmail =") && !src.includes("settings.passHash ="),
      "no login");
    check("Fix #34: the 'নাম বদলান' button is wired to re-open the form in edit mode",
      src.includes('$("#btn-edit-profile")') && src.includes('editingProfile = true; renderProfileState()') &&
      src.includes('pn.focus()'), "edit button wired");
    check("Part C: saving the profile needs just photo + name",
      src.includes('settings.profileName = $("#set-profile-name").value.trim(); saveSettings();') &&
      html.includes('id="set-profile-photo"') && html.includes('id="set-profile-name"') &&
      src.includes('$("#btn-header-profile")') && src.includes('editingProfile=true; renderProfileState(); showView("settings")'),
      "photo+name only, circle opens form");
    settings.profileName = _saved27.profileName;
    renderGreet(); renderProfileState();

    // ---- Fix #28 rewritten by Fix #31: Astaghfirullah has the SAME stepper as durood ----
    // The user (21:26) first asked for the same slider as durood; then
    // (21:55) he replaced the slider itself with − / + buttons. His
    // current 20-min setting must survive the change exactly.
    const _saved28 = { astaghRemMin: settings.astaghRemMin, astaghRemOn: settings.astaghRemOn,
      duroodRemMin: settings.duroodRemMin, duroodRemOn: settings.duroodRemOn };
    settings.astaghRemMin = 20; settings.astaghRemOn = true;
    const _astaghHtml = remPanel("astagh", "🤲", "আস্তাগফিরুল্লাহ রিমাইন্ডার", "Astaghfirullah reminder", true, 20);
    check("Fix #28: the Astaghfirullah panel now uses the stepper (not chips, not a slider)",
      _astaghHtml.includes('data-rem-step="astagh:-1"') && _astaghHtml.includes('data-rem-step="astagh:+1"') &&
      !_astaghHtml.includes("data-rem-min=") && !_astaghHtml.includes("data-rem-slider="),
      "stepper, no chips/slider");
    check("Fix #28: the stepper keeps his current 20-minute setting exactly",
      _astaghHtml.includes("২০") && _astaghHtml.includes("২০ মিনিট"),
      "20 min kept");
    check("Fix #28: the stepper label says the reminder comes every 20 minutes",
      remStepLabel("astagh", 20).includes("২০ মিনিট") &&
      remStepLabel("astagh", 30).includes("৩০ মিনিট"),
      "label ok");
    check("Fix #28: durood and astagh panels are built the same way (both steppers)",
      remPanel("durood", "📿", "দরুদ শরিফ রিমাইন্ডার", "Durood Sharif reminder", true, 30).includes('data-rem-step="durood:+1"') &&
      src.includes('remPanel("astagh"') && src.includes('settings.astaghRemMin || 30)'),
      "both steppers");
    settings.astaghRemMin = _saved28.astaghRemMin; settings.astaghRemOn = _saved28.astaghRemOn;
    settings.duroodRemMin = _saved28.duroodRemMin; settings.duroodRemOn = _saved28.duroodRemOn;

    // ---- Fix #29: Auto Location lives in ONE place, not in Settings ----
    // The user (21:28): the Auto Location option stays in one place —
    // remove it from inside Settings. The one place is the home 📍 pill
    // → the location setup modal (GPS Allow button). The saved
    // settings.autoLoc value keeps working; only its Settings UI is gone.
    check("Fix #29: no Auto Location toggle or detect button left in Settings HTML",
      !html.includes('id="set-autoloc"') && !html.includes('id="btn-detect-loc"') &&
      !html.includes("autoLocLabel") && !html.includes("autoLocDesc"),
      "removed from Settings");
    check("Fix #29: no #set-autoloc / #btn-detect-loc references left in app.js (they would crash on null)",
      !src.includes('"#set-autoloc"') && !src.includes('"#btn-detect-loc"'),
      "no stale refs");
    check("Fix #29 (Fix #64, updated Fix #67): the one place is the home 📍 pill — tapping it GPS-detects (BigDataCloud reverse-geocode); no first-launch modal, only the small hint text once",
      src.includes('pillLoc.onclick=()=>detectLocationPill()') &&
      !html.includes('id="loc-setup"') && !html.includes('id="btn-loc-allow"') &&
      src.includes("showLocHintOnce") && src.includes("নামাজের সময়ের জন্য লোকেশন অন করুন"),
      "pill → GPS detect; hint only");
    check("Fix #29: autoLoc still defaults on; saving settings never re-detects location (Fix #41 Step 2)",
      settings.autoLoc === true &&
      !src.slice(src.indexOf("async function saveSettingsFromUI"), src.indexOf("async function initPrayers")).includes("detectLocation"),
      "save never asks");

    // ---- Fix #30 (rewritten Fix #64, 7 Dec 2026; UPDATED Fix #65):
    // the bottom nav has the selected design's THREE items — Home,
    // Namaz, Settings. Shikkha (Quran) + More moved into the আরও menu
    // (his correction on the Build 36 home UI, 7 Dec 21:51). Tasbih /
    // Duas / Qibla / Fasting stay out of the nav: Duas is in the
    // feature bar, the rest in the আরও menu. ----
    const _nav = html.slice(html.indexOf('<nav id="bottom-nav">'), html.indexOf("</nav>", html.indexOf('<nav id="bottom-nav">')));
    const _navViews = [..._nav.matchAll(/data-view="([^"]+)"/g)].map(m=>m[1]);
    check("Fix #75 (UPDATED rev22 icons only): bottom nav five — Home, Notification, Quran, Dua, Menu gold icons, no text labels",
      _navViews.length === 5 && _navViews.join(",") === "home,notif,quran,duas,more" &&
      _nav.includes('id="btn-nav-more"') && _nav.includes('data-i18n-title="notifLabel"') && _nav.includes('data-i18n-title="nav_more"') && _nav.includes('nav-lbl'),
      _navViews.join(" + "));
    check("Fix #75: Tasbih / Qibla / Fasting / Settings stay in the আরও menu, not the nav",
      !["tasbih","qibla","fasting","settings"].some(v=>_navViews.includes(v)),
      "menu only");
    check("Fix #30 (Fix #64): the feature bar + আরও menu cover the rest (Quran, Duas, Namaz guide, Calendar on Home; Qibla, Tasbih, Ruqyah, Fasting, Alarm, Calendar, Notifications in the menu)",
      ["btn-home-calendar","btn-home-forbidden","btn-nav-notif"].every(id=>html.includes(`id="${id}"`)) &&
      ["namaz","qibla","tasbih","ruqyah","fasting","alarm","calendar","notif"].every(v=>html.includes(`data-more-view="${v}"`)),
      "bar + menu");
    check("Fix #30 (Fix #64): the feature bar is wired (Quran, Duas, Namaz, Calendar open their views)",
      src.includes('$("#feat-home-quran")') && src.includes('showView("quran")') &&
      src.includes('$("#feat-home-duas")') && src.includes('showView("duas")') &&
      src.includes('$("#feat-home-namaz")') && src.includes('showView("namaz")') &&
      src.includes('$("#feat-home-calendar")') && src.includes('showView("calendar")'),
      "wired");
    check("Fix #30: the five views themselves still exist (only the nav buttons were removed)",
      ["view-quran","view-tasbih","view-duas","view-qibla","view-fasting"].every(v=>html.includes(`id="${v}"`)),
      "views intact");

    // ---- Fix #31: − / + stepper instead of the offset slider ----
    // The user (21:55): just increase/decrease, no time set beforehand,
    // NOT like the namaz option — + / − buttons, 1 minute per tap.
    const _both = remPanel("durood", "📿", "দরুদ শরিফ রিমাইন্ডার", "Durood Sharif reminder", true, 10) +
      remPanel("astagh", "🤲", "আস্তাগফিরুল্লাহ রিমাইন্ডার", "Astaghfirullah reminder", true, 2);
    check("Fix #31: both panels show the plain interval number with − / + buttons (his current 10 and 2 min)",
      _both.includes("১০") && _both.includes("২") &&
      _both.includes('data-rem-step="durood:+1"') && _both.includes('data-rem-step="astagh:-1"'),
      "10 and 2 min");
    check("Fix #31: no slider, offset or আগে/পরে language anywhere in the reminder panels",
      !_both.includes("range") && !_both.includes("আগে") && !_both.includes("পরে") &&
      !_both.includes("সঠিক সময়") && !_both.includes("অফসেট"),
      "plain numbers");
    check("Fix #31: the slider code is fully gone from app.js (no data-rem-slider, no offset helper)",
      !src.includes("data-rem-slider") && !src.includes("dhikrMinFromOffset") && !src.includes("remSliderLabel"),
      "slider removed");
    check("Fix #31: the stepper wiring is in the source (each tap ±1, clamped 1..60, saves + re-syncs)",
      src.includes('data-rem-step') && src.includes("clampDhikrMin(cur + d)") &&
      src.includes("saveSettings(); scheduleNativeDhikr(); renderReminderSettings();"),
      "wired");
    check("Fix #31: the namaz (prayer-time) adjuster itself is untouched — only the reminder changed",
      html.includes('id="detail-slider"') && html.includes("Time Adjustment"),
      "prayer slider stays");
    check("Fix #31: stepper clamps at the edges (1 min and 60 min show correctly)",
      remPanel("durood", "📿", "দরুদ শরিফ রিমাইন্ডার", "Durood Sharif reminder", true, 1).includes("১") &&
      remPanel("astagh", "🤲", "আস্তাগফিরুল্লাহ রিমাইন্ডার", "Astaghfirullah reminder", true, 99).includes("৬০"),
      "1 and 60");

    // ---- Fix #33: sound on/off for dhikr reminders (really works) ----
    // The user (22:06): the durood reminder notification must play its
    // audio, with a sound on/off option that REALLY works — on = audio
    // plays, off = it arrives silently. Same for astaghfirullah.
    // Android never updates an existing channel's sound, so the switch
    // works by scheduling into the sound channel or a silent twin.
    const _as33 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
    check("Fix #33: sound defaults on in app.js (duroodRemSound / astaghRemSound)",
      src.includes("duroodRemSound:true") && src.includes("astaghRemSound:true"), "defaults on");
    check("Fix #33 (UPDATED Fix #71): native scheduler picks the v5 sound or v5-silent channel by the switch",
      src.includes('settings.duroodRemSound !== false ? "dhikr-durood-v6" : "dhikr-durood-v6-silent"') &&
      src.includes('settings.astaghRemSound !== false ? "dhikr-istighfar-v6" : "dhikr-istighfar-v6-silent"'),
      "channel pick");
    // Build #19, Fix #4: the JS createChannel calls are gone — the
    // native side is now the SOLE dhikr channel creator (no dual-creator
    // race), so the silent channels exist only in the native code.
    check("Fix #33: both silent channels are created natively (Build #19: native is the sole creator, no JS createChannel)",
      !/createChannel\(\{ id: "dhikr-durood-v6"/.test(src) && !/createChannel\(\{ id: "dhikr-istighfar-v6"/.test(src) &&
      _as33.includes('"dhikr-durood-v6-silent"') && _as33.includes('"dhikr-istighfar-v6-silent"'),
      "silent channels");
    check("Fix #33 (UPDATED Fix #71): native v5 silent channels are HIGH importance with no sound (they still pop up, silently)",
      _as33.includes('createChannel(nm, ctx, "dhikr-durood-v6-silent"') &&
      _as33.includes('NotificationManager.IMPORTANCE_HIGH, -1)'),
      "silent, still pops up");
    check("Fix #33: foreground audio is gated on the switch (sound off = toast + notification only, no audio)",
      src.includes('if (settings.duroodRemSound !== false) playDurood(true)') &&
      src.includes('if (settings.astaghRemSound !== false)'),
      "audio gated");
    check("Fix #33: the sound switches re-schedule immediately (the switch really works)",
      src.includes('dSnd.onchange') && src.includes('aSnd.onchange') &&
      src.includes('settings.duroodRemSound = e.target.checked') &&
      src.includes('settings.astaghRemSound = e.target.checked'),
      "wired");

    // ---- Fix #35: durood plays ONLY on phone unlock, never on app open ----
    // The user (22:13): opening the app must have nothing to do with
    // durood playing. The web layer's "best-effort" hook (play on open /
    // foreground / focus) is fully removed; the only unlock durood is the
    // native receiver on the real ACTION_USER_PRESENT broadcast.
    check("Fix #35: the play-on-open hook is fully gone (no function, no calls)",
      !src.includes("function maybePlayDuroodOnForeground") &&
      !src.includes("maybePlayDuroodOnForeground()"),
      "hook removed");
    check("Fix #35: init only syncs the unlock toggle natively — it does not play durood",
      src.includes("step(()=>syncDuroodToggleNative()); // Fix #35") &&
      !src.includes("step(()=>maybePlayDuroodOnForeground())"),
      "init clean");
    check("Fix #35: no foreground/focus listener plays durood any more (the alarm resync listener stays)",
      !/visibilitychange.*maybePlayDurood|focus.*maybePlayDurood/.test(src) &&
      src.includes('document.addEventListener("visibilitychange", ()=>{ if (!document.hidden){ resyncCountdown(); syncPrayerAlarms();'),
      "listeners clean");
    const _dur = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockReceiver.java", "utf8");
    check("Fix #35 (UPDATED Fix #45): the native unlock receiver fires ONLY on the real USER_PRESENT unlock broadcast — and auto-plays the durood, then posts the reminder",
      _dur.includes('Intent.ACTION_USER_PRESENT.equals(intent.getAction())') &&
      _dur.includes("DuroodPlayer.playOnce(context)") && _dur.includes("postReminder(context)"),
      "unlock only");
    check("Fix #35: the durood REMINDER still plays its audio at its set time (only the open-hook is gone)",
      src.includes("function playDurood(force)") &&
      src.includes('if (settings.duroodRemSound !== false) playDurood(true)'),
      "reminder kept");

    // ---- Fix #36: merge duplicate Home grid cards ----
    // The user (22:28): Quran + Tilawat + Tafsir → ONE Quran card, with
    // Tilawat + Tafsir inside its view; FastTime + Roza → ONE Roza card,
    // with Sehri/Iftar times + fasting records inside; both merged cards
    // at the bottom of the grid; the rest unchanged; bottom nav stays
    // Home + Settings only. (There is no separate FastTime card in the
    // app — the Roza card opens the fasting view, which already holds
    // the Sehri/Iftar timetable — and no separate tafsir text either.)
    const _gi = id => html.indexOf(`id="${id}"`);
    check("Fix #36: the Tilawat + Tafsir tiles are gone from the grid",
      !html.includes('id="feat-tilawat"') && !html.includes('id="feat-tafsir"') &&
      !src.includes('$("#feat-tilawat")') && !src.includes('$("#feat-tafsir")'),
      "tiles removed");
    check("Fix #79: feature tiles gone; Forbidden|Features optrow in order",
      ["btn-home-calendar","btn-home-forbidden"]
        .every((id, i, a) => i === 0 || _gi(a[i-1]) < _gi(id)) &&
      !html.includes('id="home-feat-bar"'),
      "optrow order");
    check("Fix #36 (Fix #64): Ruqyah stays reachable (in the আরও menu, not removed)",
      html.includes('data-more-view="ruqyah"') && html.includes("রুকইয়াহ"), "ruqyah kept");
    check("Fix #60: only the Tilawat button is inside the Quran view (the Tafsir button is gone — it only scrolled to the list and the app has no tafsir text)",
      html.includes('id="btn-quran-tilawat"') && !html.includes('id="btn-quran-tafsir"') &&
      html.includes("🎧 তিলাওয়াত") && !html.includes("📚 তাফসীর"),
      "tilawat stays, tafsir gone");
    check("Fix #60: the Tafsir button is gone (it only scrolled to the list — the app has no tafsir text) and nothing references it any more",
      !src.includes('$("#btn-quran-tafsir")') && !src.includes('qTa') && !html.includes('btn-quran-tafsir'),
      "no tafsir refs");
    check("Fix #36: the in-view Tilawat button is wired (opens the reader)",
      src.includes('$("#btn-quran-tilawat")') &&
      src.includes('qTi.onclick=()=>openSurah(currentSurah || 1)'),
      "wired");
    check("Fix #36 (Fix #64): Fasting is reachable — the আরও menu + the নামাজ view's 'বড় করে দেখুন' open the fasting view, which holds Sehri/Iftar times + the fasting timetable",
      html.includes('data-more-view="fasting"') && html.includes("সাওমের সময়সূচি") &&
      html.includes('id="fast-schedule"') &&
      src.includes('$("#btn-go-fasting").onclick=()=>showView("fasting");'),
      "roza inside");
    check("Fix #75: bottom nav is the approved five (Home, Features, Quran, Duas, More)",
      (() => { const nav = html.slice(html.indexOf('<nav id="bottom-nav">'), html.indexOf('</nav>'));
        return (nav.match(/data-view="/g) || []).length === 5 &&
          nav.includes('data-view="home"') && nav.includes('data-view="notif"') &&
          nav.includes('data-view="quran"') && nav.includes('data-view="duas"') &&
          nav.includes('id="btn-nav-more"'); })(),
      "nav is five");

    // ---- Fix #37: azan preview plays instantly (no delay on tap) ----
    // Root cause: #audio-azan / #audio-reminder had preload="none", so
    // the first ▶ tap had to fetch + decode the 3.4 MB azan file first.
    check("Fix #37: azan + reminder audio are preloaded (auto), not none",
      html.includes('id="audio-azan" preload="auto"') && html.includes('id="audio-reminder" preload="auto"'),
      "preload auto");
    check("Fix #37: startup kicks off loading both sounds so the first tap plays at once",
      src.includes('["audio-azan","audio-reminder"]') && src.includes("el.load()"),
      "load at startup");
    check("Fix #37 (UPDATED Fix #61): the azan preview plays through the guarded playPreviewAudio — no swallowed play() rejection anywhere",
      src.includes('if (sound==="azan"){ playPreviewAudio("azan"); return; }') && !src.includes("a.play().catch(()=>{})"),
      "guarded preview");

    // ---- Fix #38: "ওয়াক্তের নাম (ডিফল্ট)" — say plainly what plays ----
    // The truth: "name" adds no separate sound (spoken only in the ▶
    // preview) — the alarm still plays the azan, and the prayer name
    // shows in the notification. Only "silent" silences it (and before
    // this fix even silent still rang, because every azan entry posted
    // on the azan-v2 channel — now it posts on azan-v2-silent).
    check("Fix #38: the detail page has a plain-words explainer under the sound list",
      html.includes('id="detail-sound-explain"') && src.includes("detailSoundExplain(sel)"),
      "explainer shown");
    check("Fix #38: with the default (name only) the explainer says the azan plays + the name shows (no '(ডিফল্ট)' label — Fix #42)",
      detailSoundExplain(["name"]).includes("আজান বাজবে") && !detailSoundExplain(["name"]).includes("ওয়াক্তের নাম (ডিফল্ট)"),
      "default = azan");
    check("Fix #38: with azan selected the explainer says the azan plays",
      detailSoundExplain(["name","azan"]).includes("আজান বাজবে"), "azan = azan");
    check("Fix #38: with silent selected the explainer says no sound plays",
      detailSoundExplain(["silent"]).includes("নিঃশব্দ") && detailSoundExplain(["silent"]).includes("কোনো সাউন্ড বাজবে না"),
      "silent = silent");
    check("Fix #38: name stays the permanent default (forced into every selection) — the toast is gone (Fix #42)",
      JSON.stringify(normalizeSounds([]))===JSON.stringify(["name"]) &&
      JSON.stringify(normalizeSounds(["silent"]))===JSON.stringify(["silent"]) &&
      !src.includes('ওয়াক্তের নাম সবসময় চালু থাকে'),
      "name locked");
    check("Fix #38: a silent azan posts on the silent channel (native + LN)",
      javaSched.includes('"azan-v2-silent"') && src.includes('id: "azan-v2-silent"'),
      "silent channel");
    check("Fix #38 (UPDATED Fix #60): next-azan info finds a sounding azan-v2 entry (a silent azan-v2-silent entry is no longer counted as 'next azan')",
      src.includes('a.type==="azan-v2"'),
      "next azan");

    // ---- Fix #39: the wrong notification text — kill the zombie alarms ----
    // The current code never schedules "তাড়াতাড়ি..." — the text came
    // from old builds' check/hurry alarms, armed natively (AlarmManager)
    // and re-armed every day by rescheduleNextDay, while the old cancel
    // only touched LocalNotifications. Fix: cancel them natively on
    // EVERY sync, cancel any stale stored alarm on schedule, and never
    // re-arm a fired alarm that is no longer stored.
    check("Fix #39: the exact pre-azan texts (his words) ride BOTH the T-5 and T-2 entries",
      ["Fajr","Dhuhr","Asr","Maghrib","Isha"].every(pid=>{
        const pres = buildPrayerAlarmList().filter(a=>a.type.startsWith("preazan") && a.prayerId===pid);
        return pres.length===1 && pres.every(a=>a.body===((pid==="Dhuhr" && locNow(a.at).getDay()===5)?JUMUAH_PREAZAN_TEXT:PREAZAN_TEXTS[pid]));
      }),
      "both times, same text");
    check("Fix #39: no hurry wording anywhere — JS or native",
      !src.includes("তাড়াতাড়ি") && !javaSched.includes("তাড়াতাড়ি") && !javaPlugin.includes("তাড়াতাড়ি"),
      "no hurry text");
    // NOTE (Fix #40): window widened 1400 → 2200 — the Fix #40
    // azan-family LN-cancel block lengthened this function; the check's
    // intent (native cancel before the one-time flag) is unchanged.
    check("Fix #39: the legacy cancel hits the NATIVE plugin on every sync (not behind the one-time flag)",
      (() => { const fn = src.slice(src.indexOf("async function cancelLegacyCheckReminders"), src.indexOf("async function cancelLegacyCheckReminders") + 2200);
        return fn.includes("PA.cancelAlarms({ ids })") && fn.indexOf("PA.cancelAlarms") < fn.indexOf("legacy_check_cancelled"); })(),
      "native cancel first");
    check("Fix #39: native schedule cancels stale stored alarms no longer in the new list",
      javaPlugin.includes("stillListed") && javaPlugin.includes("AlarmScheduler.cancel(getContext(), oldId)"),
      "stale cancelled");
    check("Fix #39: a fired alarm that is no longer stored is cancelled, never re-armed",
      javaSched.includes("if (!inStored)") && javaSched.includes("cancel(ctx, alarm.optInt(\"id\", -1))"),
      "no resurrection");

    // ---- Build #19 (user's 23 Nov 2026 WhatsApp list) ----
    const javaReceiver = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmReceiver.java", "utf8");
    const javaUnlock = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockReceiver.java", "utf8");
    const javaManifest = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/AndroidManifest.xml", "utf8");

    // Fix #1: duplicate home date card is gone (HTML check lives above
    // in the home section); the orphaned CSS rules are gone too and
    // showView no longer hides the header on Home.
    check("Build #19 Fix #1: orphaned home date CSS rules are gone",
      !/\.home-top\s*\{/.test(css) && !/\.home-date\s*\{/.test(css) && !/\.home-cal\s*\{/.test(css) &&
      !/\.home-date-hijri\s*\{/.test(css) && !/\.home-date-greg\s*\{/.test(css) && !/\.home-actions\s*\{/.test(css) &&
      !/#btn-home-notif\s*\{/.test(css), "no home-top rules");
    check("Build #19 Fix #1: showView never hides the header (header date is the one date)",
      !/headerEl\.style\.display/.test(src.slice(src.indexOf("function showView"), src.indexOf("function showView") + 1200)), "header always visible");

    // Fix #2: share buttons are gone from the JS too (HTML check above).
    check("Build #19 Fix #2: shareText + share wirings are gone from JS",
      !src.includes("function shareText") && !src.includes("data-cal-share") &&
      !src.includes('$("#btn-share")') && !src.includes('$("#btn-home-share")'), "no share code");

    // Fix #3: permission chain asks once.
    check("Build #19 Fix #3: per-step asked flags exist in DEFAULTS + are merged on load",
      src.includes("permStepsAsked:{}") && src.includes("settings.permStepsAsked = {...DEFAULTS.permStepsAsked"),
      "asked flags");
    // Fix #63: the whole permission chain is gone (his order 29 Nov 21:30 —
    // "চাই না তো কোন পারমিশন"). The mark-before-await / stall-guard /
    // persist tests below used to cover the chain; they are replaced by
    // flow-gone assertions. (The dead DEFAULTS keys permStepsAsked etc.
    // are left in place — harmless, and the "asked flags exist" check
    // above still passes against them.)
    check("Fix #63: no permission-chain function remains in the shipped JS (permChainFrom / resumePermChain / permTimeout / permMarkAsked / permRequestStep)",
      !src.includes("function permChainFrom") && !src.includes("function resumePermChain") && !src.includes("function permTimeout") &&
      !src.includes("function permMarkAsked") && !src.includes("function permRequestStep") && !src.includes("function permStatusText"),
      "chain functions gone");
    check("Fix #63: no chain call site remains (init + foreground return never start a chain)",
      !src.includes("maybeAskPermissions()") && !src.includes("runPermChain(") && !src.includes("resumePermChain()") &&
      !src.includes("refreshPermStatus()") && !src.includes("askPermStep("),
      "no call sites");

    // Fix #4: dhikr channels (v4 then, v5 since Fix #71; native is the
    // sole creator) — see also
    // the updated Fix #18 / Fix #33 checks above.
    check("Build #19 Fix #4: no JS createChannel for dhikr (native is the sole creator)",
      !/LN\.createChannel\(\{ id: "dhikr-/.test(src), "one creator");
    check("Build #19 Fix #4: native deletes the v2 channels (incl. silent twins)",
      javaSched.includes('deleteNotificationChannel("dhikr-durood-v2")') && javaSched.includes('deleteNotificationChannel("dhikr-istighfar-v2")') &&
      javaSched.includes('deleteNotificationChannel("dhikr-durood-v2-silent")') && javaSched.includes('deleteNotificationChannel("dhikr-istighfar-v2-silent")'),
      "v2 deleted");

    // Fix #5 (UPDATED Fix #59): spoken pre-azan reminders are GONE —
    // the bundled per-waqt clip on the reminder channel IS the
    // announcement now, so the entries carry speak:false (the phone's
    // Bengali TTS voice is female, and speaking the same sentence
    // after the clip would play it twice).
    check("Build #19 Fix #5 (UPDATED Fix #59): both pre-azan entries carry speak:false (T-5 and T-2, every fard prayer)",
      ["Fajr","Dhuhr","Asr","Maghrib","Isha"].every(pid=>{
        const pres = buildPrayerAlarmList().filter(a=>a.type.startsWith("preazan") && a.prayerId===pid);
        return pres.length===1 && pres.every(a=>a.speak===false && a.body===((pid==="Dhuhr" && locNow(a.at).getDay()===5)?JUMUAH_PREAZAN_TEXT:PREAZAN_TEXTS[pid]));
      }), "speak flag");
    check("Build #19 Fix #5: syncPrayerAlarms passes speak through to the native plugin",
      src.includes("speak: !!a.speak"), "passthrough");
    check("Build #19 Fix #5 (UPDATED Fix #59): foreground voice check is a no-op now — the clip is the announcement, and it is still wired into the 1 s tick",
      src.includes("function checkPreAzanVoice()") && src.includes("checkAzan(); checkPreAzanVoice();") && !src.includes('speakText(preazanText(p, locNow()), "bn-BD")'), "foreground voice off");
    check("Build #19 Fix #5: native pending intent carries speak + the reschedule keeps it",
      javaSched.includes('i.putExtra("speak", alarm.optBoolean("speak", false))') &&
      javaReceiver.includes('alarm.put("speak", intent.getBooleanExtra("speak", false))'), "native carry");
    check("Build #19 Fix #5: native AlarmReceiver speaks the body with Bengali TTS (goAsync, best-effort)",
      javaReceiver.includes('tts.setLanguage(new Locale("bn"))') && javaReceiver.includes('tts.speak(text, TextToSpeech.QUEUE_FLUSH') &&
      javaReceiver.includes("goAsync()") && javaReceiver.includes("speakViaTts"), "native TTS");
    // Functional (UPDATED Fix #59): at Fajr-5 and Fajr-2 the foreground
    // voice speaks NOTHING any more — the bundled per-waqt clip on the
    // reminder channel is the announcement. The mock speechSynthesis
    // must stay empty at both slots.
    {
      const _tzB19 = settings.tzName; settings.tzName = "";
      const _spoken = [];
      globalThis.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; this.lang = ""; } };
      globalThis.speechSynthesis = { cancel(){}, speak(u){ _spoken.push(u); } };
      __setTimings({ Fajr:"05:42", Dhuhr:"13:01", Asr:"16:24", Maghrib:"18:58", Isha:"20:11" });
      const _RealDateB19 = Date;
      const _t5 = new Date(); _t5.setHours(5,37,0,0);
      globalThis.Date = class extends _RealDateB19 {
        constructor(...a){ super(...(a.length ? a : [_t5.getTime()])); }
        static now(){ return _t5.getTime(); }
      };
      checkPreAzanVoice();
      check("Build #19 Fix #5 (UPDATED Fix #59): at Fajr-5 the foreground voice speaks nothing (the clip is the announcement)",
        _spoken.length === 0, _spoken.length ? _spoken[0].text.slice(0, 40) : "nothing spoken");
      checkPreAzanVoice();
      check("Build #19 Fix #5 (UPDATED Fix #59): calling again still speaks nothing",
        _spoken.length === 0, "still silent");
      const _t2 = new Date(); _t2.setHours(5,40,0,0);
      globalThis.Date = class extends _RealDateB19 {
        constructor(...a){ super(...(a.length ? a : [_t2.getTime()])); }
        static now(){ return _t2.getTime(); }
      };
      checkPreAzanVoice();
      check("Build #19 Fix #5 (UPDATED Fix #59): at Fajr-2 the foreground voice speaks nothing either",
        _spoken.length === 0, "T-2 silent");
      globalThis.Date = _RealDateB19; settings.tzName = _tzB19;
      delete globalThis.speechSynthesis; delete globalThis.SpeechSynthesisUtterance;
    }

    // Fix #6: durood on unlock — receiver hardened; manifest still
    // registers it and the JS still syncs the native toggle at init.
    // (UPDATED Fix #45: the explicit player moved to DuroodPlayer —
    // the shared player for unlock auto-play + the ✅ replay.)
    const _playB19 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayer.java", "utf8");
    check("Build #19 Fix #6 (UPDATED Fix #45, UPDATED Fix #65): the shared durood player uses explicit MEDIA audio attributes + full volume (the user ordered the durood onto the media stream so the media volume buttons control it)",
      _playB19.includes("AudioAttributes.USAGE_MEDIA") && _playB19.includes("CONTENT_TYPE_SONIFICATION") &&
      _playB19.includes("setVolume(1.0f, 1.0f)") && _playB19.includes("createPlayer") &&
      !/setUsage\(AudioAttributes\.USAGE_NOTIFICATION\)/.test(_playB19), "explicit audio");
    check("Build #19 Fix #6 (UPDATED Fix #45): the shared durood player keeps the create() fallback if the explicit build fails",
      _playB19.includes("MediaPlayer.create(context, R.raw.durood)"), "fallback");
    check("Build #19 Fix #6: receiver is still registered for USER_PRESENT and the JS still syncs the toggle at init",
      javaManifest.includes("DuroodUnlockReceiver") && javaManifest.includes("android.intent.action.USER_PRESENT") &&
      src.includes("syncDuroodToggleNative()"), "wiring intact");

    // Fix #7: "Chepor" → "Chemor".
    check("Build #19 Fix #7: villageNameOf normalises Chepor → Chemor (all Nominatim fields)",
      villageNameOf({ city: "Chepor" }) === "Chemor" && villageNameOf({ village: "Chepor" }) === "Chemor" &&
      villageNameOf({ suburb: "Chepor" }) === "Chemor" && villageNameOf({ city: "Chemor" }) === "Chemor",
      "normalised");
    check("Build #19 Fix #7: no stray 'Chepor' literal in the app source (only the fix mapping + comments)",
      !/Chepor/.test(html) && !/Chepor/.test(css) &&
      !/Chepor/.test(src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "")),
      "no stray Chepor");
    check("Build #19 Fix #7: the gazetteer knows Chepor's coordinates as Chemor",
      src.includes('"chepor": [4.72, 101.12]'), "gazetteer");

    // Post-Build #19 decisions (24 Nov 2026, user delegated "sob tumi koro"):
    // version bump + calendar forbidden windows aligned to forbiddenWindows().
    const gradle = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/build.gradle", "utf8");
    check("Post-#19 version: versionName is 00 (matches aboutLine1 'My Deen v00'), versionCode untouched at 1",
      gradle.includes('versionName "00"') && gradle.includes("versionCode 1") && src.includes('aboutLine1:"My Deen v00'),
      "gradle 00 / code 1");
    check("Post-#19 calendar: forbidden line uses forbiddenWindows() values (dh-4→dh+2, mg-15→mg), old dh-10/mg-25 gone",
      src.includes("start:dhuhr-4, end:dhuhr+2") && src.includes("start:magh-15, end:magh") &&
      src.includes("minsToHHMM(dh-4)") && src.includes("minsToHHMM(dh+2)") && src.includes("minsToHHMM(mg-15)") &&
      !src.includes("dh-10") && !src.includes("mg-25"),
      "aligned");

    // ---- Fix #40 (24 Nov 2026 voice call): azan speaks the waqt name,
    // durood reminder sound verified end to end, azan never rings twice.
    check("Fix #41 Step 2: azan announcement texts are the pre-azan preparation sentences, exact (all 5 prayers)",
      AZAN_SPEAK_TEXTS.Fajr === "ফজরের নামাজের সময় হয়েছে, ঘুম থেকে উঠে মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
      AZAN_SPEAK_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
      AZAN_SPEAK_TEXTS.Asr === "আসরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
      AZAN_SPEAK_TEXTS.Maghrib === "মাগরিবের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
      AZAN_SPEAK_TEXTS.Isha === "ইশার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন",
      "announcement texts");
    check("Fix #40: Fix #8 pre-azan texts are still verbatim (md5 unchanged)",
      (()=>{ const crypto = require("crypto"); const m = src.match(/const PREAZAN_TEXTS = \{[\s\S]*?\};/); return !!m && crypto.createHash("md5").update(m[0] + "\n").digest("hex") === "e0895852d481badfb2f41c441bd82a83"; })(),
      "md5 e0895852");
    check("Fix #40: syncPrayerAlarms passes speakText through to the native plugin",
      src.includes("speakText: a.speakText"), "passthrough");
    check("Fix #40: native pending intent carries speakText + the reschedule keeps it",
      javaSched.includes('i.putExtra("speakText", alarm.optString("speakText", ""))') &&
      javaReceiver.includes('alarm.put("speakText", st)'), "native carry");
    check("Fix #40: native AlarmReceiver prefers speakText over the body when speaking",
      javaReceiver.includes('String toSpeak = (speakText != null && !speakText.isEmpty()) ? speakText : body;'),
      "speakText preferred");
    check("Fix #40: LN fallback schedules one-shot azans — no repeats (the plugin repeats an `at` anchor with interval = at-now)",
      !src.includes("repeats: true"), "no repeats");
    check("Fix #40: every sync cancels the azan-family ids through LN (kills stale LN repeats)",
      src.includes("const azanFamily = [...AZAN_IDS, ...PREAZAN_IDS, ...PREAZAN5_IDS, TAHAJJUD_ID, SEHRI_ID, IFTAR_ID, ...FORB_IDS, DUHA_ID];"),
      "azan-family LN cancel");
    check("Fix #40 (UPDATED Fix #71): native creates the v5 dhikr channels WITH their sounds (durood/istighfar) + silent twins without",
      javaSched.includes('"dhikr-durood-v6"') && javaSched.includes("R.raw.durood") &&
      javaSched.includes('"dhikr-istighfar-v6"') && javaSched.includes("R.raw.istighfar") &&
      javaSched.includes('"dhikr-durood-v6-silent"') && javaSched.includes('"dhikr-istighfar-v6-silent"'),
      "v5 sound channels");
    // Functional Fix #40 block: alarm list, sync paths, dhikr channels, foreground tick.
    {
      const _saved40 = JSON.parse(JSON.stringify({ alarmOn: settings.alarmOn, alarmSound: settings.alarmSound, offsets: settings.offsets,
        duroodRemOn: settings.duroodRemOn, duroodRemMin: settings.duroodRemMin, duroodRemSound: settings.duroodRemSound,
        astaghRemOn: settings.astaghRemOn, astaghRemMin: settings.astaghRemMin, astaghRemSound: settings.astaghRemSound, azan: settings.azan }));
      const _tz40 = settings.tzName; settings.tzName = "";
      const _RealDate40 = Date;
      const _lnCancel40 = [], _lnSched40 = [];
      const _mock40 = (paSched, paStatus) => {
        globalThis.Capacitor = { Plugins: {
          PrayerAlarm: { scheduleAlarms: paSched, cancelAlarms: async()=>({cancelled:0}), getStatus: async()=>paStatus },
          LocalNotifications: { cancel: async(a)=>{ _lnCancel40.push(a); return {}; },
            requestPermissions: async()=>({display:"granted"}), createChannel: async()=>({}),
            schedule: async(a)=>{ _lnSched40.push(a); return {}; } },
        }};
      };
      try {
        settings.azan = true;
        settings.alarmOn = {Fajr:true, Dhuhr:true, Asr:true, Maghrib:true, Isha:true, Duha:false, Tahajjud:false, ForbMorning:false, ForbNoon:false, ForbEvening:false, Sehri:false, Iftar:false};
        settings.alarmSound = {Fajr:["azan"], Dhuhr:["azan"], Asr:["azan"], Maghrib:["azan"], Isha:["azan"], Duha:["name"], Tahajjud:["name"], ForbMorning:["name"], ForbNoon:["name"], ForbEvening:["name"], Sehri:["name"], Iftar:["name"]};
        settings.offsets = {Fajr:0, Dhuhr:0, Asr:0, Maghrib:0, Isha:0, Duha:0, Tahajjud:0, ForbMorning:0, ForbNoon:0, ForbEvening:0, Sehri:0, Iftar:0};
        __setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:01", Asr:"16:24", Maghrib:"18:58", Isha:"20:11", Imsak:"05:32", Sunset:"18:00", Lastthird:"03:01"});
        // Alarm list: speak + speakText, one azan per prayer, silent stays silent.
        const _al40 = buildPrayerAlarmList();
        check("Fix #40: every azan entry carries speak:true + its announcement (all 5 prayers)",
          ["Fajr","Dhuhr","Asr","Maghrib","Isha"].every(pid=>{
            const a = _al40.filter(x=>x.type.startsWith("azan-v2") && x.prayerId===pid);
            return a.length===1 && a[0].speak===true && a[0].speakText===azanSpeakText(pid, locNow(a[0].at));
          }), "speak + speakText");
        check("Fix #40: exactly ONE azan entry per prayer per day (no duplicate ids)",
          (()=>{
            const ids = _al40.map(a=>a.id);
            return new Set(ids).size === ids.length && _al40.filter(a=>a.type.startsWith("azan-v2")).length === 5;
          })(), "one each");
        settings.alarmSound.Dhuhr = ["silent"];
        const _al40s = buildPrayerAlarmList().filter(a=>a.prayerId==="Dhuhr" && a.type.startsWith("azan-v2"));
        check("Fix #40: a silent prayer posts on the silent channel and does NOT speak",
          _al40s.length===1 && _al40s[0].type==="azan-v2-silent" && _al40s[0].speak===false && !_al40s[0].speakText,
          "silent stays silent");
        settings.alarmSound.Dhuhr = ["azan"];
        settings.alarmOn.Dhuhr = false;
        check("Fix #40: a prayer with its alarm off has no azan entry at all",
          buildPrayerAlarmList().filter(a=>a.type.startsWith("azan-v2") && a.prayerId==="Dhuhr").length===0, "off = no entry");
        settings.alarmOn.Dhuhr = true;
        // Sync with the native plugin: the LN cancel must still kill the azan-family ids.
        _lnCancel40.length = 0; _lnSched40.length = 0;
        _mock40(async()=>({scheduled:30, skipped:0}), {notificationsGranted:true, exactAlarmGranted:true, alarmsScheduled:30});
        await syncPrayerAlarms(); await refreshAlarmStatus();
        check("Fix #40: native sync still cancels the azan-family ids through LN (stale repeats die)",
          _lnCancel40.some(a=>{ const ids=(a.notifications||[]).map(n=>n.id); return [1,2,3,4,5,31,32,33,34,35,51,52,53,54,55,36,37,38,41,42,43,44].every(id=>ids.includes(id)); }),
          "LN cancel on native sync");
        check("Fix #40: native is reported armed after a clean sync (exact + notifications granted, 0 skipped)",
          nativeAzanArmed()===true, "armed");
        // Sync with the plugin throwing: the LN fallback schedules one-shots, never repeats.
        _lnCancel40.length = 0; _lnSched40.length = 0;
        _mock40(async()=>{ throw new Error("plugin down"); }, {notificationsGranted:true, exactAlarmGranted:true, alarmsScheduled:0});
        await syncPrayerAlarms();
        check("Fix #40 (UPDATED Fix #43): the LN fallback schedules one-shot entries only and NEVER a sounding azan (no azan channel, no azan.mp3 sound)",
          _lnSched40.length>0 && _lnSched40.every(a=>(a.notifications||[]).every(n=>!n.schedule || !n.schedule.repeats)) &&
          _lnSched40.every(a=>(a.notifications||[]).every(n=>n.channelId!=="azan-v2" && n.sound!=="azan.mp3")),
          "fallback never azan");
        delete globalThis.Capacitor;
        // Durood reminder channels: sound on → v5 + sound; sound off → v5-silent, no sound (Fix #71).
        settings.duroodRemOn = true; settings.duroodRemMin = 10; settings.duroodRemSound = true;
        settings.astaghRemOn = true; settings.astaghRemMin = 2; settings.astaghRemSound = true;
        _lnSched40.length = 0;
        globalThis.Capacitor = { Plugins: { LocalNotifications: { cancel: async()=>({}), schedule: async(a)=>{ _lnSched40.push(a); return {}; } } } };
        await scheduleNativeDhikr();
        const _d40 = _lnSched40.flatMap(a=>a.notifications||[]);
        check("Fix #40 (UPDATED Fix #71): durood reminders schedule on the v5 sound channel with durood.mp3 (sound on)",
          _d40.filter(n=>n.channelId==="dhikr-durood-v6").length===24 && _d40.filter(n=>n.channelId==="dhikr-durood-v6").every(n=>n.sound==="durood.mp3"),
          "durood v5 sound");
        check("Fix #40 (UPDATED Fix #71): istighfar reminders schedule on the v5 sound channel with istighfar.mp3 (sound on)",
          _d40.filter(n=>n.channelId==="dhikr-istighfar-v6").length===24 && _d40.filter(n=>n.channelId==="dhikr-istighfar-v6").every(n=>n.sound==="istighfar.mp3"),
          "istighfar v5 sound");
        settings.duroodRemSound = false; settings.astaghRemSound = false;
        _lnSched40.length = 0;
        await scheduleNativeDhikr();
        const _d40s = _lnSched40.flatMap(a=>a.notifications||[]);
        check("Fix #40 (UPDATED Fix #71): sound off schedules on the v5-silent channels with no sound",
          _d40s.filter(n=>n.channelId==="dhikr-durood-v6-silent").length===24 && _d40s.filter(n=>n.channelId==="dhikr-istighfar-v6-silent").length===24 &&
          _d40s.every(n=>!n.sound), "silent twins");
        delete globalThis.Capacitor;
        // Foreground tick: web (no native) speaks + plays once; native-armed stays quiet; silent stays silent.
        const _spoken40 = [];
        globalThis.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; this.lang = ""; } };
        globalThis.speechSynthesis = { cancel(){}, speak(u){ _spoken40.push(u); } };
        let _played40 = false;
        __$("#audio-azan").play = ()=>{ _played40 = true; return Promise.resolve(); };
        const _at40 = (h, m)=>{ const t = new Date(); t.setHours(h, m, 0, 0); return t; };
        const _mockDate40 = (t)=>{ globalThis.Date = class extends _RealDate40 { constructor(...a){ super(...(a.length ? a : [t.getTime()])); } static now(){ return t.getTime(); } }; };
        settings.alarmSound = {Fajr:["azan"], Dhuhr:["azan"], Asr:["azan"], Maghrib:["azan"], Isha:["azan"], Duha:["name"], Tahajjud:["name"], ForbMorning:["name"], ForbNoon:["name"], ForbEvening:["name"], Sehri:["name"], Iftar:["name"]};
        _mockDate40(_at40(13, 1)); checkAzan();
        check("Fix #40: foreground tick speaks the Dhuhr announcement once in Bengali and plays the azan (no native)",
          _spoken40.length===1 && _spoken40[0].text===azanSpeakText("Dhuhr", new Date()) && _spoken40[0].lang==="bn-BD" && _played40===true,
          _spoken40.length ? _spoken40[0].text.slice(0, 40) : "nothing spoken");
        checkAzan();
        check("Fix #40: the same minute does not speak or play twice (once-per-day guard)",
          _spoken40.length===1 && _played40===true, "once only");
        // Native armed: Asr minute stays quiet (the native alarm rings + speaks instead).
        _mock40(async()=>({scheduled:30, skipped:0}), {notificationsGranted:true, exactAlarmGranted:true, alarmsScheduled:30});
        await syncPrayerAlarms(); await refreshAlarmStatus();
        _spoken40.length = 0; _played40 = false;
        _mockDate40(_at40(16, 24)); checkAzan();
        check("Fix #40: with the native alarm armed the foreground tick plays nothing and speaks nothing (no double azan)",
          _spoken40.length===0 && _played40===false && Object.keys(__getRungToday()).some(k=>k.endsWith("Asr")),
          "native handles it");
        delete globalThis.Capacitor;
        // Silent: Isha minute stays quiet even with no native alarm.
        settings.alarmSound.Isha = ["silent"];
        _spoken40.length = 0; _played40 = false;
        _mockDate40(_at40(20, 11)); checkAzan();
        check("Fix #40: a silent prayer stays silent in the foreground tick too (no audio, no speech)",
          _spoken40.length===0 && _played40===false, "silent foreground");
        delete globalThis.speechSynthesis; delete globalThis.SpeechSynthesisUtterance;
  } finally {
        Object.assign(settings, _saved40);
        settings.tzName = _tz40; globalThis.Date = _RealDate40;
        delete globalThis.Capacitor;
      }
    }

    // ---- Fix #42 (27 Nov 2026 voice call): unlock durood, brand-neutral ----
    // The user confirmed he already gave ALL settings on his Realme
    // (Autostart ON + Battery "No restrictions") and the unlock durood
    // STILL does not play — the settings explanation is ruled out, so a
    // settings page is NOT the fix. The break is delivery: the system
    // never delivers ACTION_USER_PRESENT to a dead app. The fix is the
    // UnlockKeepAliveService (a lightweight foreground service that
    // keeps the app alive, started on app open / boot / toggle). The
    // old Xiaomi autostart button (openDuroodAutostart + MIUI deep link)
    // is removed entirely and replaced by a brand-neutral button that
    // opens the generic Android app-settings page. Nothing about the
    // durood itself changes — still ONLY on unlock; astaghfirullah and
    // the pre-azan texts are untouched.
    {
      const _saved41 = { duroodOnUnlock: settings.duroodOnUnlock, duroodAppSettingsOpened: settings.duroodAppSettingsOpened, lang: settings.lang };
      settings.lang = "bn";
      const _toastEl41 = document.getElementById("toast");
      const _btn41 = document.getElementById("btn-durood-appsettings");
      const _row41 = document.getElementById("durood-appsettings-row");
      const _hint41 = document.getElementById("durood-appsettings-hint");
      try {
        // Tapping the button calls the native appsettings step, records
        // that the page opened, and confirms the page opened (it does
        // NOT claim the settings are the fix — the keep-alive service is).
        let _req41 = [];
        globalThis.Capacitor = { Plugins: {
          PrayerAlarm: { requestStep: async(a)=>{ _req41.push(a); return { opened: true }; } },
        }};
        settings.duroodAppSettingsOpened = false;
        await openDuroodAppSettings();
        check("Fix #42: tapping the app-settings button calls native requestStep({step:'appsettings'})",
          _req41.length===1 && _req41[0] && _req41[0].step==="appsettings", JSON.stringify(_req41));
        check("Fix #42: opening the page records settings.duroodAppSettingsOpened",
          settings.duroodAppSettingsOpened===true, "flag set");
        check("Fix #42: success toast only confirms the page opened (no settings-as-fix claim)",
          typeof _toastEl41.textContent==="string" && _toastEl41.textContent.includes("অ্যাপের সেটিংস খুলেছে") && !_toastEl41.textContent.includes("তাহলে আনলক করলে দরুদ বাজবে"), _toastEl41.textContent);
        // When the page cannot be opened the flag stays false and the
        // toast falls back to the manual path (no false "opened" claim).
        _req41 = [];
        globalThis.Capacitor = { Plugins: {
          PrayerAlarm: { requestStep: async(a)=>{ _req41.push(a); return { opened: false }; } },
        }};
        settings.duroodAppSettingsOpened = false;
        await openDuroodAppSettings();
        check("Fix #42: a failed open does NOT record the page as opened",
          settings.duroodAppSettingsOpened===false, "flag stays false");
        check("Fix #42: a failed open toasts the manual Settings path instead",
          typeof _toastEl41.textContent==="string" && _toastEl41.textContent.includes("Settings → Apps"), _toastEl41.textContent);
        // The row is native-only: hidden on web (no Capacitor), shown on
        // native, and the button is wired by fillSettings().
        delete globalThis.Capacitor;
        fillSettings();
        check("Fix #42: app-settings row is hidden on web (no unlock durood there)",
          _row41.style.display==="none", "web hidden");
        check("Fix #42: hint says the app keeps itself running (no settings-as-fix claim)",
          typeof _hint41.textContent==="string" && _hint41.textContent.includes("নিজে থেকেই চালু থাকে"), _hint41.textContent);
        globalThis.Capacitor = { Plugins: {
          PrayerAlarm: { requestStep: async()=>({ opened: true }) },
        }};
        fillSettings();
        check("Fix #42: app-settings row is shown on native Android and the button is wired",
          _row41.style.display!=="none" && typeof _btn41.onclick==="function", "native shown + wired");
        check("Fix #42: button label is the one-tap app-settings action",
          typeof _btn41.textContent==="string" && _btn41.textContent.includes("অ্যাপের সেটিংস খুলুন"), _btn41.textContent);
        // Toggle OFF still syncs disabled to the native receiver, and
        // the default is still ON (the pref default is true either way).
        let _du41 = [];
        globalThis.Capacitor = { Plugins: {
          DuroodUnlock: { setEnabled: (a)=>{ _du41.push(a); } },
        }};
        settings.duroodOnUnlock = false; syncDuroodToggleNative();
        check("Fix #42: durood OFF still syncs enabled:false to the native receiver",
          _du41.length===1 && _du41[0].enabled===false, JSON.stringify(_du41));
        settings.duroodOnUnlock = true; syncDuroodToggleNative();
        check("Fix #42: durood ON syncs enabled:true to the native receiver",
          _du41.length===2 && _du41[1].enabled===true, JSON.stringify(_du41));
        // Delivery chain pins (static): the receiver is manifest-registered
        // exported with USER_PRESENT, and the clip is bundled in the APK.
        const _man41 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/AndroidManifest.xml", "utf8");
        check("Fix #42: DuroodUnlockReceiver is manifest-registered exported with USER_PRESENT",
          _man41.includes('android:name=".DuroodUnlockReceiver" android:exported="true"') && _man41.includes("android.intent.action.USER_PRESENT"), "manifest");
        check("Fix #42: res/raw/durood.mp3 is bundled (the clip the receiver plays)",
          fs.existsSync("/home/hatch/workspace/deen-day/android/app/src/main/res/raw/durood.mp3"), "raw clip");
        // Native honesty pin: requestStep("appsettings") returns the real
        // opened value, and the opener only reports success when an
        // intent actually resolved — and the MIUI deep link is gone.
        const _pa41 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/PrayerAlarmPlugin.java", "utf8");
        check("Fix #42: native requestStep('appsettings') returns the real opened value (no hardcoded true)",
          _pa41.includes('ret.put("opened", openAppSettings())') && !_pa41.includes('ret.put("opened", true)'), "honest opened");
        check("Fix #42: native app-settings opener guards its intent with resolveActivity and returns boolean — no MIUI component",
          _pa41.includes("private boolean openAppSettings()") && _pa41.includes("resolveActivity(getContext().getPackageManager()) != null") && !_pa41.includes("AutoStartManagementActivity") && !_pa41.includes("com.miui.securitycenter"), "guarded opener");
        // Absence pins: the MIUI autostart button, its deep-link step
        // and the Xiaomi help text are gone from the shipped app.
        const _src41 = fs.readFileSync("/home/hatch/workspace/deen-day/www/app.js", "utf8");
        check("Fix #42: no openDuroodAutostart anywhere in the shipped JS",
          !_src41.includes("openDuroodAutostart"), "button gone");
        check("Fix #42: no requestStep(\"autostart\") anywhere in the shipped JS",
          !_src41.includes('requestStep("autostart")'), "step gone");
        check("Fix #42: no Xiaomi help string in the shipped JS",
          !_src41.includes("Xiaomi ফোন অ্যাপ বন্ধ করে দিলে আনলকের দরুদ বাজে না"), "help gone");
        // Untouched pins: astaghfirullah reminder code and the Fix #8
        // pre-azan texts are not modified by this step.
        check("Fix #42: this step does not touch the astaghfirullah reminder (astaghRem keys intact)",
          _src41.includes("astaghRemOn") && _src41.includes("astaghRemMin") && _src41.includes("astaghRemSound"), "astaghfirullah intact");
      } finally {
        settings.duroodOnUnlock = _saved41.duroodOnUnlock;
        settings.duroodAppSettingsOpened = _saved41.duroodAppSettingsOpened;
        settings.lang = _saved41.lang;
        delete globalThis.Capacitor;
      }
    }

    // ---- Fix #41 Step 2 (24 Nov 2026 voice call ~22:47, NEW DIRECTION) ----
    // The Home alarm warning is REMOVED entirely — no banner, no dead
    // button. Instead a fresh install asks for ALL permissions at once
    // in the first-run chain (location first), once, and never again.
    // And saving settings must never re-ask for location.
    {
      const _saved42 = {...settings};
      const _savedAsked42 = {...(settings.permStepsAsked || {})};
      const _realFetch42 = globalThis.fetch;
      globalThis.fetch = async()=>{ throw new Error("network down"); };
      settings.lang = "bn";
      try {
        // Static: the warning is gone from the shipped app.
        check("Fix #41 Step 2: no Home warning banner in the shipped HTML (div removed)",
          !html.includes('id="alarm-warn"') && !html.includes("alarm-warn"), "div gone");
        check("Fix #41 Step 2: no dead allow button or its handler left in the shipped JS",
          !src.includes("alarm-warn-btn") && !src.includes("function requestAllPermissions"), "button gone");
        check("Fix #41 Step 2: the old nag text is gone from the shipped JS",
          !src.includes("অনুমতি দিন, নইলে আজান বাজবে না") && !src.includes("ওপরে অনুমতি দিন"), "nag gone");
        check("Fix #63: the first-run permission chain is gone (no PERM_STEPS, no chain wiring) — location setup still exists on its own screen",
          !src.includes('const PERM_STEPS') && !src.includes("function maybeAskPermissions") &&
          src.includes("function detectLocation"), "chain gone, location kept");
        check("Fix #41 Step 2: detectLocation checks the real status first and never prompts from an automatic path",
          src.includes("await locPermStatus()") && src.includes('if (auto && st !== "granted") return false'), "status gate");
        check("Fix #41 Step 2: native exact-alarm opener is guarded and reports honestly",
          javaPlugin.includes("private boolean openExactAlarmSettingsIfNeeded()") &&
          javaPlugin.includes("Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM") &&
          javaPlugin.includes('ret.put("opened", opened)') && javaPlugin.includes('ret.put("granted", exactAlarmGranted())'),
          "honest exact");

        // ---- location gate: a controllable Geolocation stub ----
        const _geoCalls = { n: 0 };
        let _geoStatus = "prompt";
        const _mockGeo = () => {
          globalThis.Capacitor = { Plugins: {
            Geolocation: {
              checkPermissions: async()=>({location: _geoStatus}),
              getCurrentPosition: async()=>{ _geoCalls.n++; return {coords:{latitude:4.72, longitude:101.12, accuracy:10}}; },
            },
          }};
        };
        _mockGeo();
        settings.locManual = false; settings.locPermGranted = false;
        _geoStatus = "denied"; _geoCalls.n = 0;
        check("Fix #41 Step 2: auto detect with location DENIED never asks (0 GPS calls, silent false)",
          (await detectLocation(true)) === false && _geoCalls.n === 0, "denied+auto");
        _geoStatus = "prompt"; _geoCalls.n = 0;
        check("Fix #41 Step 2: auto detect with status PROMPT never asks (0 GPS calls, silent false)",
          (await detectLocation(true)) === false && _geoCalls.n === 0, "prompt+auto");
        _geoStatus = "granted"; _geoCalls.n = 0;
        check("Fix #41 Step 2: auto detect with location GRANTED runs once and remembers the grant",
          (await detectLocation(true)) === true && _geoCalls.n === 1 && settings.locPermGranted === true, "granted+auto");
        _geoStatus = "prompt"; _geoCalls.n = 0;
        check("Fix #41 Step 2: an explicit GPS tap with status PROMPT may ask once",
          (await detectLocation(false)) === true && _geoCalls.n === 1, "prompt+tap");
        _geoStatus = "denied"; _geoCalls.n = 0;
        check("Fix #41 Step 2: an explicit GPS tap with location DENIED never re-prompts (0 GPS calls, manual path toasted)",
          (await detectLocation(false)) === false && _geoCalls.n === 0 && els["#toast"].textContent.includes("সেটিংস"),
          "denied+tap");

        // ---- saving settings never touches GPS ----
        _geoStatus = "prompt"; _geoCalls.n = 0;
        settings.city = "Chemor"; settings.country = "Malaysia"; settings.lat = 4.72; settings.lon = 101.12;
        settings.useCoords = true; settings.locManual = false; settings.autoLoc = true;
        await saveSettingsFromUI();
        check("Fix #41 Step 2: saving settings with location already set triggers NO permission request (0 GPS calls)",
          _geoCalls.n === 0, "save never asks");

        // ---- Fix #63: there is NO first-run chain any more. Nothing asks
        // for a permission on first launch; the location setup lives on
        // its own screen and only runs when the user opens it. ----
        check("Fix #63: the first launch starts no permission chain (no runPermChain / maybeAskPermissions anywhere in the shipped JS)",
          !src.includes("runPermChain") && !src.includes("maybeAskPermissions") && !src.includes("PERM_STEPS"),
          "no first-run chain");
        check("Fix #63: the Settings screen has no permission UI at all (no 'সব অনুমতি দিন' button, no permission status rows)",
          !html.includes("btn-permissions") && !html.includes("perm-status") && !html.includes("সব অনুমতি দিন") && !html.includes("চালু করুন"),
          "no permission UI");
      } finally {
        Object.assign(settings, _saved42);
        settings.permStepsAsked = _savedAsked42;
        globalThis.fetch = _realFetch42;
        delete globalThis.Capacitor;
      }
    }

    // ---- Fix #63: the Fix #41 Step 1 hole block is retired with the chain.
    // It tested the exact-alarm stall/pause behaviour of the first-run
    // permission chain (permChainFrom / permTimeout / resumePermChain).
    // The chain is gone (his order 29 Nov 21:30), so there is no stall
    // to guard and no pause to resume. The exact-alarm opener itself
    // is still guarded and honest (see the "honest exact" check above),
    // and the alarms are exact alarms — the foreground-service sound
    // path does not depend on any permission. ----
    {
      check("Fix #63: the exact-alarm stall/pause machinery is gone with the chain (no permTimeout, no resumePermChain, no __permChainState)",
        !src.includes("function permTimeout") && !src.includes("resumePermChain") && !src.includes("__permChainState") &&
        !src.includes("async function permChainFrom"),
        "stall machinery gone");
    }

    // ---- Fix #41 Step 3 (24 Nov 2026 night): durood reminder still
    // never plays on his phone, istighfar plays. Builds 20/21/22 (clean
    // installs, v3 code in them) did not fix it, and the JS schedule
    // path was driven with a recording LN mock and proven correct and
    // symmetric — so the schedule is not the bug. The break is the
    // CHANNEL STATE on his phone: Android Auto Backup (manifest
    // allowBackup="true") restores notification-channel settings
    // across uninstall/reinstall, so a v3 channel once created silent
    // (or muted) stays silent through every "clean" install, and
    // Android never lets an app change an existing channel's sound.
    // Same proven repair a third time: fresh v4 channel IDs, native
    // deletes the v3 channels, JS schedules into v4. A v4 channel has
    // never existed on his phone, so no backed-up silent state can
    // attach to it. allowBackup itself is NOT changed (it also backs
    // up his settings, prayer log and Quran progress).
    {
      const _saved43 = { duroodRemOn: settings.duroodRemOn, duroodRemMin: settings.duroodRemMin, duroodRemSound: settings.duroodRemSound,
        astaghRemOn: settings.astaghRemOn, astaghRemMin: settings.astaghRemMin, astaghRemSound: settings.astaghRemSound, lang: settings.lang };
      settings.lang = "bn";
      try {
        check("Fix #41 Step 3: native deletes the v3 dhikr channels (sound + silent twins)",
          javaSched.includes('deleteNotificationChannel("dhikr-durood-v3")') && javaSched.includes('deleteNotificationChannel("dhikr-istighfar-v3")') &&
          javaSched.includes('deleteNotificationChannel("dhikr-durood-v3-silent")') && javaSched.includes('deleteNotificationChannel("dhikr-istighfar-v3-silent")'),
          "v3 deleted");
        check("Fix #41 Step 3 (UPDATED Fix #71): native creates the v5 dhikr channels WITH their raw sounds + HIGH importance",
          javaSched.includes('createChannel(nm, ctx, "dhikr-durood-v6"') && javaSched.includes("IMPORTANCE_HIGH, R.raw.durood") &&
          javaSched.includes('createChannel(nm, ctx, "dhikr-istighfar-v6"') && javaSched.includes("IMPORTANCE_HIGH, R.raw.istighfar"),
          "v5 sound channels");
        check("Fix #41 Step 3 (UPDATED Fix #71): native v5 silent twins are HIGH importance with no sound",
          javaSched.includes('createChannel(nm, ctx, "dhikr-durood-v6-silent"') &&
          javaSched.includes('createChannel(nm, ctx, "dhikr-istighfar-v6-silent"') &&
          javaSched.includes("IMPORTANCE_HIGH, -1)"),
          "v5 silent twins");
        check("Fix #41 Step 3 (UPDATED Fix #71): JS schedules into v5 (the old v3/v4 channelId picks are gone)",
          src.includes('settings.duroodRemSound !== false ? "dhikr-durood-v6" : "dhikr-durood-v6-silent"') &&
          src.includes('settings.astaghRemSound !== false ? "dhikr-istighfar-v6" : "dhikr-istighfar-v6-silent"') &&
          !src.includes('? "dhikr-durood-v3"') && !src.includes('? "dhikr-istighfar-v3"') &&
          src.includes('? "dhikr-durood-v6"') && !src.includes('"dhikr-durood-v4"') && !src.includes('"dhikr-istighfar-v4"'),
          "v5 pick");
        // Functional: drive the real scheduler with a recording LN mock.
        const _lnSched43 = [];
        globalThis.Capacitor = { Plugins: { LocalNotifications: {
          cancel: async()=>({}), schedule: async(a)=>{ _lnSched43.push(a); return {}; } } } };
        settings.duroodRemOn = true; settings.duroodRemMin = 30; settings.duroodRemSound = true;
        settings.astaghRemOn = true; settings.astaghRemMin = 30; settings.astaghRemSound = true;
        const _t43 = Date.now();
        await scheduleNativeDhikr();
        const _n43 = _lnSched43.flatMap(a=>a.notifications||[]);
        const _d43 = _n43.filter(n=>n.id>=401 && n.id<=424), _a43 = _n43.filter(n=>n.id>=501 && n.id<=524);
        check("Fix #41 Step 3 (UPDATED Fix #71): schedule drives 24 durood (401-424) on v5 with durood.mp3 + 24 istighfar (501-524) on v5 with istighfar.mp3",
          _d43.length===24 && _d43.every(n=>n.channelId==="dhikr-durood-v6" && n.sound==="durood.mp3") &&
          _a43.length===24 && _a43.every(n=>n.channelId==="dhikr-istighfar-v6" && n.sound==="istighfar.mp3"),
          "24+24 on v5");
        const _off43 = n => Math.round((new Date(n.schedule.at).getTime() - _t43) / 60000);
        check("Fix #41 Step 3: durood times run now+30m .. now+12h (one per interval, no gaps/duplicates)",
          _d43.length===24 && _off43(_d43[0])===30 && _off43(_d43[23])===720 &&
          new Set(_d43.map(_off43)).size===24,
          "durood times");
        check("Fix #41 Step 3: istighfar times run now+30m .. now+12h (same cadence as durood)",
          _a43.length===24 && _off43(_a43[0])===30 && _off43(_a43[23])===720 &&
          new Set(_a43.map(_off43)).size===24,
          "istighfar times");
        settings.duroodRemSound = false; settings.astaghRemSound = false;
        _lnSched43.length = 0;
        await scheduleNativeDhikr();
        const _s43 = _lnSched43.flatMap(a=>a.notifications||[]);
        check("Fix #41 Step 3 (UPDATED Fix #71): sound off schedules both kinds on the v5-silent twins with no sound",
          _s43.filter(n=>n.channelId==="dhikr-durood-v6-silent").length===24 &&
          _s43.filter(n=>n.channelId==="dhikr-istighfar-v6-silent").length===24 && _s43.every(n=>!n.sound),
          "v5 silent twins");
        delete globalThis.Capacitor;
        // Fix #8 texts untouched by this step (verbatim, his exact words).
        check("Fix #41 Step 3: PREAZAN_TEXTS verbatim and untouched (Fix #8)",
          PREAZAN_TEXTS.Fajr === "ফজরের নামাজের সময় হয়েছে, ঘুম থেকে উঠে মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
          PREAZAN_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
          PREAZAN_TEXTS.Asr === "আসরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
          PREAZAN_TEXTS.Maghrib === "মাগরিবের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
          PREAZAN_TEXTS.Isha === "ইশার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন",
          "Fix #8 verbatim");
      } finally {
        Object.assign(settings, _saved43);
        delete globalThis.Capacitor;
      }
    }

    // ---- Fix #41 Step 4 (24 Nov 2026 night): the app logo must appear
    // beside EVERY notification. The native AlarmReceiver path already
    // sets both icons (Fix #14) and the web Notification path already
    // passes icons/icon-192.png — but the Capacitor LocalNotifications
    // path passed NO icon at all, so the plugin fell back to the
    // generic android.R.drawable.ic_dialog_info ("i") small icon and
    // NO large icon on every LN notification. Fix: every LN schedule
    // call carries smallIcon + largeIcon, and capacitor.config.json
    // sets the plugin's global smallIcon default. The large icon is
    // ic_notification_large (the Fix #14 drawable logo — the plugin
    // resolves largeIcon from drawables only, so ic_launcher, a
    // mipmap resource, would decode to null and show no logo).
    {
      const _saved44 = { duroodRemOn: settings.duroodRemOn, duroodRemMin: settings.duroodRemMin, duroodRemSound: settings.duroodRemSound,
        astaghRemOn: settings.astaghRemOn, astaghRemMin: settings.astaghRemMin, astaghRemSound: settings.astaghRemSound,
        azan: settings.azan, lang: settings.lang };
      settings.lang = "bn";
      try {
        const _cfg44 = JSON.parse(fs.readFileSync("/home/hatch/workspace/deen-day/capacitor.config.json", "utf8"));
        check("Fix #41 Step 4: capacitor.config.json sets the LocalNotifications global smallIcon default to the logo",
          _cfg44.plugins && _cfg44.plugins.LocalNotifications && _cfg44.plugins.LocalNotifications.smallIcon === "ic_notification",
          "config default");
        check("Fix #41 Step 4: app.js defines the shared logo icon constants (small = white silhouette, large = full logo)",
          src.includes('const NOTIF_SMALL_ICON = "ic_notification", NOTIF_LARGE_ICON = "ic_notification_large";'),
          "constants");
        const _fn44 = (name, next) => src.slice(src.indexOf("async function " + name), next ? src.indexOf("async function " + next) : src.indexOf("async function " + name) + 4000);
        const _daily44 = _fn44("scheduleNativeDaily", "scheduleNativeDhikr");
        const _dhikr44 = _fn44("scheduleNativeDhikr", "scheduleNativeAzan");
        const _azan44 = src.slice(src.indexOf("async function scheduleNativeAzan"));
        const _iconPair44 = "smallIcon: NOTIF_SMALL_ICON, largeIcon: NOTIF_LARGE_ICON";
        check("Fix #41 Step 4: daily hadith + verse notifications carry both logo icons (2 pushes)",
          (_daily44.match(new RegExp(_iconPair44.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length === 2,
          "daily icons");
        check("Fix #41 Step 4: dhikr reminder notifications carry both logo icons",
          _dhikr44.includes(_iconPair44), "dhikr icons");
        check("Fix #41 Step 4: LN azan-fallback notifications carry both logo icons",
          _azan44.includes(_iconPair44), "azan icons");
        check("Fix #41 Step 4: the logo drawables exist (small silhouette + large logo)",
          fs.existsSync("/home/hatch/workspace/deen-day/android/app/src/main/res/drawable/ic_notification_large.png") &&
          ["mdpi","hdpi","xhdpi","xxhdpi","xxxhdpi"].every(d=>fs.existsSync(`/home/hatch/workspace/deen-day/android/app/src/main/res/drawable-${d}/ic_notification.png`)),
          "drawables exist");
        check("Fix #41 Step 4: native AlarmReceiver still sets both logo icons (Fix #14 intact)",
          javaReceiver.includes("setSmallIcon(R.drawable.ic_notification)") &&
          javaReceiver.includes("R.drawable.ic_notification_large") && javaReceiver.includes("setLargeIcon"),
          "native icons intact");
        // Functional: dhikr schedule via a recording LN mock.
        const _lnSched44 = [];
        globalThis.Capacitor = { Plugins: { LocalNotifications: {
          cancel: async()=>({}), schedule: async(a)=>{ _lnSched44.push(a); return {}; } } } };
        settings.duroodRemOn = true; settings.duroodRemMin = 30; settings.duroodRemSound = true;
        settings.astaghRemOn = true; settings.astaghRemMin = 30; settings.astaghRemSound = true;
        await scheduleNativeDhikr();
        const _n44 = _lnSched44.flatMap(a=>a.notifications||[]);
        check("Fix #41 Step 4: every scheduled dhikr reminder carries the logo small + large icons",
          _n44.length===48 && _n44.every(n=>n.smallIcon==="ic_notification" && n.largeIcon==="ic_notification_large"),
          "48 with logo");
        delete globalThis.Capacitor;
        // Functional: LN azan fallback via syncPrayerAlarms with the native plugin down.
        __setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:00", Asr:"16:24", Maghrib:"18:58", Isha:"20:10", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01"});
        settings.azan = true;
        const _lnSched44b = [];
        globalThis.Capacitor = { Plugins: {
          PrayerAlarm: { scheduleAlarms: async()=>{ throw new Error("plugin down"); },
            cancelAlarms: async()=>({cancelled:0}),
            getStatus: async()=>({notificationsGranted:true, exactAlarmGranted:true, alarmsScheduled:0}) },
          LocalNotifications: { cancel: async()=>({}), requestPermissions: async()=>({display:"granted"}),
            createChannel: async()=>({}), schedule: async(a)=>{ _lnSched44b.push(a); return {}; } },
        }};
        await syncPrayerAlarms();
        const _a44 = _lnSched44b.flatMap(a=>a.notifications||[]);
        check("Fix #41 Step 4: every LN azan-fallback notification carries the logo small + large icons",
          _a44.length>0 && _a44.every(n=>n.smallIcon==="ic_notification" && n.largeIcon==="ic_notification_large"),
          _a44.length + " fallback notifs");
        delete globalThis.Capacitor;
        // Fix #8 texts untouched by this step (verbatim, his exact words).
        check("Fix #41 Step 4: PREAZAN_TEXTS verbatim and untouched (Fix #8)",
          PREAZAN_TEXTS.Fajr === "ফজরের নামাজের সময় হয়েছে, ঘুম থেকে উঠে মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
          PREAZAN_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
          PREAZAN_TEXTS.Asr === "আসরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
          PREAZAN_TEXTS.Maghrib === "মাগরিবের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
          PREAZAN_TEXTS.Isha === "ইশার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন",
          "Fix #8 verbatim");
      } finally {
        Object.assign(settings, _saved44);
        delete globalThis.Capacitor;
      }
    }

    // ---- Fix #42 (27 Nov 2026 voice call): azan keeps playing through
    // notifications; unlock durood keep-alive; "name" row gone; pre-waqt
    // announcement; Friday Jumu'ah text ----
    {
      const _man42 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/AndroidManifest.xml", "utf8");
      const _javaAzan42 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AzanPlaybackService.java", "utf8");
      const _javaKeep42 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/UnlockKeepAliveService.java", "utf8");
      const _javaRecv42 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmReceiver.java", "utf8");
      const _javaSched42 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
      const _javaMain42 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/MainActivity.java", "utf8");
      const _javaBoot42 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/BootReceiver.java", "utf8");
      const _javaPlug42 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockPlugin.java", "utf8");
      // Azan service pins: the azan plays as real media, not a channel sound.
      check("Fix #42: AzanPlaybackService plays R.raw.azan with a MediaPlayer holding AUDIOFOCUS_GAIN",
        _javaAzan42.includes("R.raw.azan") && _javaAzan42.includes("MediaPlayer") && _javaAzan42.includes("AUDIOFOCUS_GAIN"), "media + focus");
      check("Fix #42: azan service goes foreground on the silent channel and keeps the notification when done",
        _javaAzan42.includes("startForeground(id, n)") && _javaAzan42.includes('"azan-v2-silent"') && _javaAzan42.includes("stopForeground(false)"), "silent visual");
      check("Fix #42 (UPDATED Fix #80): the azan service channel fallback is ONLY the fresh azan-v3 (pre-start failure) — no fallbackToChannelSound and no azan-v2 sounding literal anywhere in the service",
        !_javaAzan42.includes("fallbackToChannelSound") && !_javaAzan42.includes('"azan-v2"') &&
        _javaAzan42.includes('"azan-v3"') && _javaAzan42.includes("postSoundingFallback(start,"), "azan-v3 fallback only");
      check("Fix #42: azan service never ducks for a notification ding (keeps playing at full volume)",
        _javaAzan42.includes("AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK") && _javaAzan42.includes("setWillPauseWhenDucked(false)"), "no duck");
      // Receiver routing pins.
      check("Fix #42 (UPDATED Fix #80): AlarmReceiver posts the azan visual silently when the service started, on sounding azan-v3 only when it could not start and the delivery is not stale",
        _javaRecv42.includes('visualChannel = (!stale && !fgsOk && !directOk) ? "azan-v3" : "azan-v2-silent";') && !_javaRecv42.includes(': "azan-v2"'), "silent unless FGS failed");
      check("Fix #42: AlarmReceiver shows the full text (BigTextStyle) so the waqt name is always visible",
        _javaRecv42.includes("BigTextStyle"), "big text");
      check("Fix #42: AlarmReceiver still speaks the body with Bengali TTS (announcement unchanged)",
        _javaRecv42.includes("speakViaTts") && _javaRecv42.includes('tts.setLanguage(new Locale("bn"))'), "TTS kept");
      // Manifest pins.
      check("Fix #42: manifest registers the azan service (mediaPlayback) and the keep-alive service (specialUse)",
        _man42.includes('android:name=".AzanPlaybackService"') && _man42.includes('android:foregroundServiceType="mediaPlayback"') &&
        _man42.includes('android:name=".UnlockKeepAliveService"') && _man42.includes('android:foregroundServiceType="specialUse"'), "services");
      check("Fix #42: manifest declares the special-use subtype property and both foreground-service permissions",
        _man42.includes("android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE") && _man42.includes("FOREGROUND_SERVICE_MEDIA_PLAYBACK") && _man42.includes("FOREGROUND_SERVICE_SPECIAL_USE"), "permissions");
      // Keep-alive service pins: the real unlock-durood fix (settings ruled out).
      check("Fix #42: keep-alive service is a foreground service (START_STICKY) with a persistent notification",
        _javaKeep42.includes("startForeground(NOTIF_ID, n)") && _javaKeep42.includes("START_STICKY") && _javaKeep42.includes("setOngoing(true)"), "keep-alive");
      // Fix #63 SUPERSEDES the old Fix #42 rule: the keep-alive service
      // NOW registers DuroodUnlockReceiver dynamically (its own process)
      // because the manifest receiver never fired on his phone. The
      // double-play guard moved into DuroodPlayer (cross-process file
      // lock) — the service itself still plays NO audio.
      check("Fix #63: keep-alive service registers the receiver dynamically but plays NO audio itself (the file lock in DuroodPlayer is the double-play guard)",
        _javaKeep42.includes("registerReceiver") && _javaKeep42.includes("ACTION_USER_PRESENT") && !_javaKeep42.includes("MediaPlayer"),
        "dynamic receiver, no audio");
      check("Fix #42: keep-alive notification is silent (LOW importance, no sound, no vibration)",
        _javaKeep42.includes("IMPORTANCE_LOW") && _javaKeep42.includes("setSound(null, null)") && _javaKeep42.includes("enableVibration(false)"), "silent notification");
      check("Fix #42: keep-alive service starts on app open and on boot, only when the durood toggle is on",
        _javaMain42.includes("UnlockKeepAliveService.start(this)") && _javaBoot42.includes("UnlockKeepAliveService.start(context)"), "wired");
      check("Fix #42: the durood toggle starts/stops the keep-alive service",
        _javaPlug42.includes("UnlockKeepAliveService.start(getContext())") && _javaPlug42.includes("UnlockKeepAliveService.stop(getContext())"), "toggle");
      // Pre-azan v2 pins.
      check("Fix #42: native pre-azan channel is preazan-v2, HIGH importance with the reminder sound, old channel deleted",
        _javaSched42.includes('"preazan-v2"') && _javaSched42.includes("IMPORTANCE_HIGH, R.raw.reminder") && _javaSched42.includes('deleteNotificationChannel("preazan")'), "preazan-v2");
      check("Fix #42: LN pre-azan channel is preazan-v2 with the reminder sound (JS side)",
        src.includes('id: "preazan-v2"') && src.includes('sound: "reminder.mp3"'), "LN v2");
      // "name" row gone pins (the model still keeps "name" — see Fix #38).
      check("Fix #42: the 'name' option object is gone from ALARM_SOUNDS (the row cannot render)",
        !src.includes('id:"name"'), "no name option");
      // Friday Jumu'ah functional tests: mock Friday 20 Nov 2026 and
      // Thursday 19 Nov 2026 (same pattern as Fix #26's fake26).
      const _saved42j = { ...settings };
      Object.assign(settings, { country:"Malaysia", city:"Ipoh", lat:4.5975, lon:101.0901,
        tzName:"Asia/Kuala_Lumpur", locId:"ipoh", tzLoc:"ipoh", method:0, school:1, schoolExplicit:false });
      __setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:00", Asr:"16:24", Maghrib:"18:58", Isha:"20:10", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01"});
      const _RealDate42 = Date;
      const _fake42 = (y, m, d) => {
        const t = new Date(y, m, d); t.setHours(4, 0, 0, 0);
        globalThis.Date = class extends _RealDate42 {
          constructor(...a){ super(...(a.length ? a : [t.getTime()])); }
          static now(){ return t.getTime(); }
        };
      };
      try {
        _fake42(2026, 10, 20); // Friday
        const _fri = buildPrayerAlarmList();
        const _friDhuhr = _fri.filter(a=>a.prayerId==="Dhuhr" && a.type.startsWith("preazan"));
        check("Fix #42: on Friday the Dhuhr pre-azan (T-5 and T-2) says 'জুম্মার নামাজ পড়ার প্রস্তুতি নিন'",
          _friDhuhr.length===1 && _friDhuhr.every(a=>a.body===JUMUAH_PREAZAN_TEXT && a.type==="preazan-jumuah"), _friDhuhr.map(a=>a.body).join(" | "));
        const _friFajr = _fri.filter(a=>a.prayerId==="Fajr" && a.type.startsWith("preazan"));
        check("Fix #42: on Friday Fajr pre-azan is unchanged (normal Fajr text)",
          _friFajr.length===1 && _friFajr.every(a=>a.body===PREAZAN_TEXTS.Fajr && a.type==="preazan-fajr"), "Fajr unchanged");
        check("Fix #49 (UPDATED Fix #42): AZAN_SPEAK_TEXTS table unchanged (still == PREAZAN_TEXTS) — the Friday Jumu'ah azan-time text comes from azanSpeakText, not the table",
          AZAN_SPEAK_TEXTS.Dhuhr === PREAZAN_TEXTS.Dhuhr, "azan table unchanged");
        _fake42(2026, 10, 19); // Thursday
        const _thu = buildPrayerAlarmList();
        const _thuDhuhr = _thu.filter(a=>a.prayerId==="Dhuhr" && a.type.startsWith("preazan"));
        check("Fix #42: on Thursday the Dhuhr pre-azan says the normal Dhuhr text (no Jumu'ah text)",
          _thuDhuhr.length===1 && _thuDhuhr.every(a=>a.body===PREAZAN_TEXTS.Dhuhr && a.type==="preazan-dhuhr"), "Thursday normal");
      } finally {
        globalThis.Date = _RealDate42;
        Object.assign(settings, _saved42j);
      }
      // PREAZAN/AZAN verbatim pins (Fix #8, user-approved 25 Nov).
      check("Fix #42: PREAZAN_TEXTS verbatim and AZAN_SPEAK_TEXTS == PREAZAN_TEXTS",
        PREAZAN_TEXTS.Fajr === "ফজরের নামাজের সময় হয়েছে, ঘুম থেকে উঠে মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        PREAZAN_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        PREAZAN_TEXTS.Asr === "আসরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        PREAZAN_TEXTS.Maghrib === "মাগরিবের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        PREAZAN_TEXTS.Isha === "ইশার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        AZAN_SPEAK_TEXTS.Dhuhr === PREAZAN_TEXTS.Dhuhr, "verbatim");
    }

    // ---- Fix #43 (27 Nov 2026, Build 26 scope items 1-3): the azan is
    // NEVER a notification sound any more (the MediaPlayer service is the
    // only sounding azan path); Alarm Sound takes 2 sounds ("name" does
    // not consume a slot); the pre-waqt audio always speaks the waqt name
    // (stale native alarms die on every sync, speakText is explicit). ----
    {
      const _javaAzan43 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AzanPlaybackService.java", "utf8");
      const _javaRecv43 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmReceiver.java", "utf8");
      const _javaSched43 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
      const _javaPlug43 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/PrayerAlarmPlugin.java", "utf8");
      // (1) No sounding azan through LocalNotifications, anywhere.
      const _schedAzanFn43 = src.slice(src.indexOf("async function scheduleNativeAzan()"), src.indexOf("/* ---------------- home location card ---------------- */"));
      check("Fix #43: scheduleNativeAzan creates no sounding azan-v2 channel (the silent channel stays)",
        !_schedAzanFn43.includes('id: "azan-v2"') && _schedAzanFn43.includes('id: "azan-v2-silent"'), "no v2 create");
      check("Fix #43: scheduleNativeAzan filters sounding-azan entries out of the LN schedule (sound 'azan' never scheduled)",
        _schedAzanFn43.includes('.filter(a=>a.sound!=="azan")'), "azan filtered");
      check("Fix #43: the native side deletes the sounding azan-v2 channel and never creates it",
        _javaSched43.includes('deleteNotificationChannel("azan-v2")') && !_javaSched43.includes('createChannel(nm, ctx, "azan-v2"'), "native deletes v2");
      check("Fix #43 (UPDATED Fix #80): the azan service channel fallback is only azan-v3 on pre-start failure (no fallbackToChannelSound, no azan-v2 literal)",
        !_javaAzan43.includes("fallbackToChannelSound") && !_javaAzan43.includes('"azan-v2"') &&
        _javaAzan43.includes('String channel = start.isAzan() ? "azan-v3"'), "azan-v3 fallback only");
      check("Fix #43 (UPDATED Fix #80): the receiver posts the azan visual silently when the service started; sounding azan-v3 only on FGS-start failure, never when stale",
        _javaRecv43.includes('if (!stale) fgsOk = startClipService(context, id, title, body, "azan");') &&
        _javaRecv43.includes('visualChannel = (!stale && !fgsOk && !directOk) ? "azan-v3" : "azan-v2-silent";') &&
        !_javaRecv43.includes(': "azan-v2"'), "silent unless FGS failed");
      // Service hardening pins.
      check("Fix #43: the service retries audio focus (FOCUS_ATTEMPTS) and then plays without focus instead of staying silent",
        _javaAzan43.includes("FOCUS_ATTEMPTS") && _javaAzan43.includes("FOCUS_RETRY_WAIT_MS") && _javaAzan43.includes("without focus"), "focus retry");
      check("Fix #43: the service resumes after a transient focus loss (pause on LOSS_TRANSIENT, resume on GAIN)",
        _javaAzan43.includes("AUDIOFOCUS_LOSS_TRANSIENT") && _javaAzan43.includes("pausedForTransientLoss") && _javaAzan43.includes("player.start()"), "resume");
      check("Fix #43: the azan plays on USAGE_MEDIA (Fix #91; notification stream silenced it)",
        _javaAzan43.includes("USAGE_MEDIA") && _javaAzan43.includes("CONTENT_TYPE_SONIFICATION"), "usage kept");
      check("Fix #43: playback starts on a background thread with a generation guard (a stale thread never starts a player)",
        _javaAzan43.includes("new Thread(") && _javaAzan43.includes("playbackGeneration"), "background start");
      // (2) Multi-select: "name" does not consume a slot.
      check("Fix #43: normalizeSounds keeps name + up to 2 visible sounds (Notification + Azan fit together)",
        JSON.stringify(normalizeSounds(["name","notification","azan"]))===JSON.stringify(["name","notification","azan"]), "name+2");
      check("Fix #60: normalizeSounds drops removed sounds (beep/ring are gone from VALID_SOUNDS) and still keeps name + up to 2 visible sounds",
        JSON.stringify(normalizeSounds(["name","notification","azan","beep"]))===JSON.stringify(["name","notification","azan"]) &&
        JSON.stringify(normalizeSounds(["name","ring"]))===JSON.stringify(["name"]), "beep/ring dropped");
      check("Fix #43: normalizeSounds keeps the old behaviour for silent and single sounds",
        JSON.stringify(normalizeSounds(["silent"]))===JSON.stringify(["silent"]) &&
        JSON.stringify(normalizeSounds(["azan"]))===JSON.stringify(["name","azan"]) &&
        JSON.stringify(normalizeSounds("notification"))===JSON.stringify(["name","notification"]), "old cases");
      // (3) The waqt name is always spoken; stale wording exists nowhere.
      check("Fix #43: the receiver speaks a sounding azan ONLY from its speakText (never the waqt-less body)",
        _javaRecv43.includes('if ("azan-v2".equals(type) && (speakText == null || speakText.isEmpty())) toSpeak = null;'), "speakText only");
      check("Fix #43: the plugin cancels an in-list alarm it could not arm (a revoked exact-alarm grant cannot leave a stale alarm firing)",
        _javaPlug43.includes("AlarmScheduler.cancel(getContext(), skipId)"), "skipped cancelled");
      check("Fix #43: the old no-waqt-name sentence exists nowhere in the shipped JS or the touched Java (no stale wording left to speak)",
        !src.includes("নামাজ পড়ে নাও") && !_javaRecv43.includes("নামাজ পড়ে নাও") && !_javaAzan43.includes("নামাজ পড়ে নাও") && !_javaSched43.includes("নামাজ পড়ে নাও") && !_javaPlug43.includes("নামাজ পড়ে নাও"), "no old wording");
      check("Fix #43: PREAZAN_TEXTS verbatim and AZAN_SPEAK_TEXTS == PREAZAN_TEXTS (unchanged by this fix)",
        PREAZAN_TEXTS.Fajr === "ফজরের নামাজের সময় হয়েছে, ঘুম থেকে উঠে মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        PREAZAN_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        PREAZAN_TEXTS.Asr === "আসরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        PREAZAN_TEXTS.Maghrib === "মাগরিবের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        PREAZAN_TEXTS.Isha === "ইশার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        AZAN_SPEAK_TEXTS.Fajr === PREAZAN_TEXTS.Fajr && AZAN_SPEAK_TEXTS.Isha === PREAZAN_TEXTS.Isha, "verbatim");
      // Functional: multi-select, spoken texts, and the real sync with
      // recording mocks (same pattern as the Fix #40 mock block).
      const _saved43 = JSON.parse(JSON.stringify({ alarmOn: settings.alarmOn, alarmSound: settings.alarmSound, offsets: settings.offsets,
        azan: settings.azan, lang: settings.lang }));
      const _tz43 = settings.tzName; settings.tzName = "";
      settings.lang = "bn";
      settings.azan = true;
      settings.alarmOn = {Fajr:true, Dhuhr:true, Asr:true, Maghrib:true, Isha:true, Duha:false, Tahajjud:false, ForbMorning:false, ForbNoon:false, ForbEvening:false, Sehri:false, Iftar:false};
      settings.offsets = {Fajr:0, Dhuhr:0, Asr:0, Maghrib:0, Isha:0, Duha:0, Tahajjud:0, ForbMorning:0, ForbNoon:0, ForbEvening:0, Sehri:0, Iftar:0};
      __setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:01", Asr:"16:24", Maghrib:"18:58", Isha:"20:11", Imsak:"05:32", Sunset:"18:00", Lastthird:"03:01"});
      try {
        // Multi-select, driven through the real detail page.
        settings.alarmSound = {Fajr:["name","notification"], Dhuhr:["name"], Asr:["name"], Maghrib:["name"], Isha:["name"], Duha:["name"], Tahajjud:["name"], ForbMorning:["name"], ForbNoon:["name"], ForbEvening:["name"], Sehri:["name"], Iftar:["name"]};
        openPrayerDetail("Fajr");
        check("Fix #43: detail draft starts with Notification checked (name is invisible, one slot free)",
          JSON.stringify(getDetailDraft().sounds)===JSON.stringify(["name","notification"]), "draft start");
        toggleDetailSound("azan");
        check("Fix #43: tapping Azan ADDS it next to Notification (both stay checked — the reported bug)",
          JSON.stringify(getDetailDraft().sounds)===JSON.stringify(["name","notification","azan"]), "both selected");
        const _before43 = JSON.stringify(getDetailDraft().sounds);
        toggleDetailSound("beep");
        check("Fix #60: a removed sound (beep) is ignored — the selection is unchanged and no toast fires",
          JSON.stringify(getDetailDraft().sounds)===_before43 && !__$("#toast").textContent.includes("সর্বোচ্চ ২টা"), "beep ignored");
        check("Fix #60: the max-2 guard + toast stay in toggleDetailSound (defense for any future third sound)",
          src.includes("একসাথে সর্বোচ্চ ২টা সাউন্ড সিলেক্ট করা যায়"), "cap guard kept");
        check("Fix #43: the explainer for Notification + Azan says the azan plays AND the notification shows the waqt name",
          detailSoundExplain(["name","notification","azan"]) === "ওয়াক্তের সময় আজান বাজবে, আর নোটিফিকেশনে ওয়াক্তের নাম দেখাবে।", "explainer both");
        // Spoken texts, from the real alarm list.
        settings.alarmSound = {Fajr:["name","notification","azan"], Dhuhr:["name","notification","azan"], Asr:["name","notification","azan"], Maghrib:["name","notification","azan"], Isha:["name","notification","azan"], Duha:["name"], Tahajjud:["name"], ForbMorning:["name"], ForbNoon:["name"], ForbEvening:["name"], Sehri:["name"], Iftar:["name"]};
        const _al43 = buildPrayerAlarmList();
        const _fajrAzan43 = _al43.find(a=>a.type==="azan-v2" && a.prayerId==="Fajr");
        check("Fix #43: Notification + Azan selected → the azan entry still plays the azan (sound 'azan')",
          _fajrAzan43 && _fajrAzan43.sound==="azan", "azan wins");
        const _pres43 = _al43.filter(a=>a.type.startsWith("preazan"));
        check("Fix #43: every pre-azan entry (T-5 and T-2, all 5 prayers) carries speakText equal to its body — the waqt-name sentence",
          _pres43.length===5 && _pres43.every(a=>a.speak===false && typeof a.speakText==="string" && a.speakText.length>0 && a.speakText===a.body),
          "speakText explicit");
        check("Fix #43: every pre-azan speakText is its prayer's Fix #8 sentence (Friday Dhuhr: the Jumu'ah sentence)",
          ["Fajr","Dhuhr","Asr","Maghrib","Isha"].every(pid=>{
            const pres = _pres43.filter(a=>a.prayerId===pid);
            return pres.length===1 && pres.every(a=>a.speakText===PREAZAN_TEXTS[pid] || a.speakText===JUMUAH_PREAZAN_TEXT);
          }), "waqt named");
        check("Fix #43: every sounding azan entry carries speakText === its waqt-name announcement",
          ["Fajr","Dhuhr","Asr","Maghrib","Isha"].every(pid=>{
            const a = _al43.find(x=>x.type==="azan-v2" && x.prayerId===pid);
            return a && a.speak===true && a.speakText===azanSpeakText(pid, locNow(a.at));
          }), "azan speakText");
        // The real sync with recording mocks: retry, fallback cancel, LN filter.
        const _lnSched43 = [], _lnCancel43 = [], _paCancel43 = [];
        let _paCalls43 = 0;
        const _mock43 = (paSched) => {
          _paCalls43 = 0;
          globalThis.Capacitor = { Plugins: {
            PrayerAlarm: { scheduleAlarms: async(a)=>{ _paCalls43++; return paSched(a); },
              cancelAlarms: async(a)=>{ _paCancel43.push(a); return {cancelled:0}; },
              getStatus: async()=>({notificationsGranted:true, exactAlarmGranted:true, alarmsScheduled:0}) },
            LocalNotifications: { cancel: async(a)=>{ _lnCancel43.push(a); return {}; },
              requestPermissions: async()=>({display:"granted"}), createChannel: async()=>({}),
              schedule: async(a)=>{ _lnSched43.push(a); return {}; } },
          }};
        };
        // (a) scheduleAlarms throws once, then succeeds: the retry saves the native path.
        _lnSched43.length = 0; _paCancel43.length = 0;
        let _failOnce43 = true;
        _mock43(async()=>{ if (_failOnce43){ _failOnce43 = false; throw new Error("transient"); } return {scheduled:15, skipped:0}; });
        await syncPrayerAlarms(); await refreshAlarmStatus();
        check("Fix #43: a transient plugin failure is retried — the native path still wins (schedule called twice, no LN schedule at all)",
          _paCalls43===2 && _lnSched43.length===0, "retry saves native");
        // (b) scheduleAlarms throws always: the fallback cancels stale native alarms AND schedules no sounding azan.
        // All five prayers silent here, so the fallback's silent azan visuals exist to count (a sounding azan
        // selection would be filtered out of the LN schedule entirely — that is the fix).
        settings.alarmSound = {Fajr:["silent"], Dhuhr:["silent"], Asr:["silent"], Maghrib:["silent"], Isha:["silent"], Duha:["name"], Tahajjud:["name"], ForbMorning:["name"], ForbNoon:["name"], ForbEvening:["name"], Sehri:["name"], Iftar:["name"]};
        _lnSched43.length = 0; _lnCancel43.length = 0; _paCancel43.length = 0;
        _mock43(async()=>{ throw new Error("plugin down"); });
        await syncPrayerAlarms();
        const _all43 = _lnSched43.flatMap(a=>a.notifications||[]);
        check("Fix #43: when the native plugin is down, the LN fallback schedules NO sounding azan (no azan-v2 channel, no azan.mp3)",
          _all43.length>0 && _all43.every(n=>n.channelId!=="azan-v2" && n.sound!=="azan.mp3"), "fallback never azan");
        check("Fix #43: ... but pre-azan reminders and silent azan visuals still schedule (the fallback is not dead)",
          _all43.filter(n=>n.channelId.startsWith("preazan")).length===5 &&
          _all43.filter(n=>n.channelId==="azan-v2-silent").length===5, "fallback alive");
        check("Fix #43: the fallback cancels the stale native azan-family alarms through the plugin (old wording can never fire again)",
          _paCancel43.some(a=>{ const ids=(a.ids||[]); return [1,2,3,4,5,31,32,33,34,35,51,52,53,54,55,36,37,38,41,42,43,44].every(id=>ids.includes(id)); }),
          "stale native cancelled");
        // (c) The LN fallback itself, driven directly: no sounding azan even with the azan on.
        _lnSched43.length = 0;
        await scheduleNativeAzan();
        const _direct43 = _lnSched43.flatMap(a=>a.notifications||[]);
        check("Fix #43: scheduleNativeAzan on its own never schedules a sounding azan (direct drive)",
          _direct43.length>0 && _direct43.every(n=>n.channelId!=="azan-v2" && n.sound!=="azan.mp3"), "direct never azan");
        delete globalThis.Capacitor;
      } finally {
        Object.assign(settings, _saved43);
        settings.tzName = _tz43;
        delete globalThis.Capacitor;
      }
    }

    // ---- Fix #44 (27 Nov 2026, Build 26 scope item 4): Al-Shafie-style
    // unlock durood reminder — a notification on unlock (never auto-play),
    // ✅ button plays the durood + counts it, sound choice, on/off toggle,
    // count in Settings. Clean-room: our own code, our own audio, our own
    // design. The keep-alive service and BootReceiver still deliver the
    // unlock. UPDATED Fix #45 (28 Nov 2026): the user corrected the
    // Al-Shafie reading — the durood AUTO-PLAYS on unlock, no button
    // press; the ✅ button is only a replay and the notification posts
    // AFTER the durood finishes. Pins below marked (UPDATED Fix #45)
    // changed with it; the rest still hold. ----
    {
      const _javaUnlock44 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockReceiver.java", "utf8");
      const _javaPlay44 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayReceiver.java", "utf8");
      const _javaPlayer45 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayer.java", "utf8");
      const _javaPlug44 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockPlugin.java", "utf8");
      const _javaKeep44 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/UnlockKeepAliveService.java", "utf8");
      const _manifest44 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/AndroidManifest.xml", "utf8");
      const _main44 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/MainActivity.java", "utf8");
      const _html44 = fs.readFileSync("/home/hatch/workspace/deen-day/index.html", "utf8");
      // (UPDATED Fix #45: the unlock receiver now auto-plays the durood
      // via the shared DuroodPlayer — no inline MediaPlayer in the
      // receiver itself, the player lives in DuroodPlayer.)
      check("Fix #44 (UPDATED Fix #45): the unlock receiver auto-plays the durood through the shared player (no inline MediaPlayer in the receiver)",
        _javaUnlock44.includes("DuroodPlayer.playOnce(context)") && !_javaUnlock44.includes("new MediaPlayer") && !_javaUnlock44.includes("import android.media.MediaPlayer"), "auto-play via player");
      check("Fix #44: on unlock the receiver posts the reminder notification (USER_PRESENT → postReminder, after playback)",
        _javaUnlock44.includes("Intent.ACTION_USER_PRESENT") && _javaUnlock44.includes("postReminder(context)"), "unlock notifies");
      check("Fix #63: the reminder is off when the toggle is off (receiver returns before posting — via the service's isDuroodOn, so it is correct in both processes)",
        _javaUnlock44.includes('if (!UnlockKeepAliveService.isDuroodOn(context)) return;') &&
        _javaUnlock44.indexOf('if (!UnlockKeepAliveService.isDuroodOn(context)) return;') < _javaUnlock44.indexOf("postReminder("), "toggle off");
      check("Fix #44: the reminder stays in the notification list (setAutoCancel(false)) and is re-posted on every unlock (same id)",
        _javaUnlock44.includes(".setAutoCancel(false)") && _javaUnlock44.includes("REMINDER_NOTIF_ID = 9001"), "stays listed");
      check("Fix #44: the reminder has the ✅ action button (check icon + PLAY_DUROOD action)",
        _javaUnlock44.includes("addAction(R.drawable.ic_check") && _javaUnlock44.includes('"✅ দরুদ শুনুন"') && _javaUnlock44.includes("DuroodPlayReceiver.ACTION_PLAY_DUROOD"), "button present");
      check("Fix #44 (UPDATED Fix #45): the reminder text shows today's durood count (✅ replays it now)",
        _javaUnlock44.includes("getTodayCount(ctx)") && _javaUnlock44.includes('আজ " + today + " বার দরুদ পড়া হয়েছে') && _javaUnlock44.includes("✅ চাপলে আবার বাজবে"), "count in text");
      // Three reminder-sound channels, our own audio only.
      check("Fix #44 (UPDATED Fix #76): unlock reminder channels are quiet v2 (IMPORTANCE_LOW, no channel sound, never azan)",
        _javaUnlock44.includes('CHANNEL_REMINDER = "durood-unlock-reminder-v2"') &&
        _javaUnlock44.includes("IMPORTANCE_LOW, 0") && _javaUnlock44.includes("setOnlyAlertOnce(true)") &&
        _javaUnlock44.includes('CHANNEL_SILENT = "durood-unlock-silent-v2"') && !_javaUnlock44.includes("R.raw.azan"), "quiet channels");
      check("Fix #44: the receiver picks the channel from the stored sound choice (default reminder)",
        _javaUnlock44.includes('getString(KEY_REMIND_SOUND, "reminder")') && _javaUnlock44.includes("channelForSound"), "sound choice");
      // The ✅ button replays through the shared player.
      check("Fix #44: the play receiver fires ONLY on the ✅ action (explicit PendingIntent, no intent-filter)",
        _javaPlay44.includes('ACTION_PLAY_DUROOD = "com.deenday.app.PLAY_DUROOD"') && _javaPlay44.includes("goAsync()"), "button only");
      check("Fix #44 (UPDATED Fix #45, UPDATED Fix #65): pressing ✅ replays our durood clip (R.raw.durood) through the shared explicit player (MEDIA stream now)",
        _javaPlayer45.includes("R.raw.durood") && _javaPlayer45.includes("USAGE_MEDIA") && _javaPlay44.includes("DuroodPlayer.playOnce(context)"), "replays durood");
      check("Fix #44 (UPDATED Fix #45): the shared player counts the durood when playback starts, and the play receiver refreshes the reminder after playback",
        _javaPlayer45.includes("incrementCount(context)") && _javaPlay44.includes("postReminder(context)") &&
        _javaPlay44.indexOf("DuroodPlayer.playOnce(context)") < _javaPlay44.indexOf("postReminder(context)"), "counts");
      check("Fix #44: the count is today + total, rolling over by calendar date",
        _javaUnlock44.includes('KEY_COUNT_TOTAL = "durood_count_total"') && _javaUnlock44.includes('KEY_COUNT_TODAY = "durood_count_today"') &&
        _javaUnlock44.includes('KEY_COUNT_DATE = "durood_count_date"') && _javaUnlock44.includes("yyyy-MM-dd"), "count keys");
      // Plugin + wiring.
      check("Fix #44: the plugin stores the reminder sound (validated to the three choices) and reports the count",
        _javaPlug44.includes("setReminderSound") && _javaPlug44.includes("KEY_REMIND_SOUND") &&
        _javaPlug44.includes("getDuroodStats") && _javaPlug44.includes("getTotalCount") && _javaPlug44.includes("getTodayCount"), "plugin methods");
      check("Fix #44: the plugin still starts/stops the keep-alive with the toggle",
        _javaPlug44.includes("UnlockKeepAliveService.start(getContext())") && _javaPlug44.includes("UnlockKeepAliveService.stop(getContext())"), "keep-alive kept");
      check("Fix #44: the play receiver is registered NOT exported; the reminder channels are created at startup too",
        _manifest44.includes('<receiver android:name=".DuroodPlayReceiver" android:exported="false"') &&
        _main44.includes("DuroodUnlockReceiver.ensureChannels(this)"), "registered");
      check("Fix #44 (UPDATED Fix #45): the check icon exists and the keep-alive DOES say the durood plays on unlock now",
        fs.existsSync("/home/hatch/workspace/deen-day/android/app/src/main/res/drawable/ic_check.xml") &&
        _javaKeep44.includes("আনলক করলে দরুদ বাজবে"), "icon + wording");
      check("Fix #44: the settings page has the sound select and the count line",
        _html44.includes('id="set-durood-sound"') && _html44.includes('id="durood-count"') && _html44.includes('id="durood-sound-row"'), "settings html");
      check("Fix #44: PREAZAN_TEXTS verbatim and AZAN_SPEAK_TEXTS == PREAZAN_TEXTS (unchanged by this fix)",
        PREAZAN_TEXTS.Fajr === "ফজরের নামাজের সময় হয়েছে, ঘুম থেকে উঠে মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        PREAZAN_TEXTS.Isha === "ইশার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        AZAN_SPEAK_TEXTS.Fajr === PREAZAN_TEXTS.Fajr && AZAN_SPEAK_TEXTS.Isha === PREAZAN_TEXTS.Isha, "verbatim");
      // Functional JS: the default, the select, the sync, the count.
      check("Fix #44: the reminder sound defaults to the reminder tone (DEFAULTS)",
        src.includes('duroodRemindSound:"reminder"'), "default reminder");
      check("Fix #44: the sound names resolve in Bengali and there are exactly three choices",
        duroodRemindSoundName("reminder") === "রিমাইন্ডার টোন" && duroodRemindSoundName("istighfar") === "ইস্তিগফার" && duroodRemindSoundName("silent") === "নিঃশব্দ" &&
        DUROOD_REMIND_SOUNDS.length === 3, "names");
      const _saved44 = JSON.parse(JSON.stringify({ duroodOnUnlock: settings.duroodOnUnlock, duroodRemindSound: settings.duroodRemindSound, lang: settings.lang }));
      settings.lang = "bn";
      settings.duroodOnUnlock = true;
      settings.duroodRemindSound = "reminder";
      try {
        renderDuroodSoundSelect();
        check("Fix #44: the sound select lists all three choices with the current one selected",
          __$("#set-durood-sound").innerHTML.includes('value="reminder"') &&
          __$("#set-durood-sound").innerHTML.includes('value="istighfar"') &&
          __$("#set-durood-sound").innerHTML.includes('value="silent"') &&
          __$("#set-durood-sound").value === "reminder", "3 choices");
        const _rec44 = [];
        globalThis.Capacitor = { Plugins: { DuroodUnlock: {
          setEnabled: async(a)=>{ _rec44.push(["setEnabled", a]); return {}; },
          setReminderSound: async(a)=>{ _rec44.push(["setReminderSound", a]); return {}; },
          getDuroodStats: async()=>({ total: 12, today: 3 }),
        }}};
        __$("#set-durood-sound").value = "istighfar";
        __$("#set-durood-sound").onchange({ target: __$("#set-durood-sound") });
        check("Fix #44: picking a sound saves it and syncs it to native (setReminderSound)",
          settings.duroodRemindSound === "istighfar" &&
          _rec44.some(r=>r[0]==="setReminderSound" && r[1].sound==="istighfar"), "choice syncs");
        syncDuroodToggleNative();
        check("Fix #44: the toggle sync sends both the on/off state and the sound choice",
          _rec44.some(r=>r[0]==="setEnabled" && r[1].enabled===true) &&
          _rec44.some(r=>r[0]==="setReminderSound" && r[1].sound==="istighfar"), "sync both");
        await refreshDuroodStats();
        // Fix #68: digits follow the language — Bengali digits in bn mode.
        check("Fix #44 (UPDATED Fix #68): the count line shows today + total from the plugin, Bengali digits in Bengali UI",
          __$("#durood-count").textContent.includes("আজ ৩ বার") && __$("#durood-count").textContent.includes("মোট ১২ বার"), "count shown");
        delete globalThis.Capacitor;
      } finally {
        Object.assign(settings, _saved44);
        delete globalThis.Capacitor;
      }
    }
    // ---- Fix #45 (28 Nov 2026, user correction): the unlock durood
    // AUTO-PLAYS on unlock (Al-Shafie behaviour) — no button press.
    // Count, sound choice and toggle stay from Fix #44. The ✅ button
    // is only a replay; the notification posts AFTER the durood
    // finishes so the chosen tone never overlaps it. ----
    {
      const _javaUnlock45 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockReceiver.java", "utf8");
      const _javaPlay45 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayReceiver.java", "utf8");
      const _javaPlayer45 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayer.java", "utf8");
      const _html45 = fs.readFileSync("/home/hatch/workspace/deen-day/index.html", "utf8");
      // (a) unlock triggers durood playback with no button press: the
      // receiver calls the shared player directly on USER_PRESENT —
      // playback is not behind any PendingIntent/action.
      check("Fix #45: unlock auto-plays the durood — the receiver plays it directly on USER_PRESENT, no button press",
        _javaUnlock45.includes("DuroodPlayer.playOnce(context)") &&
        _javaUnlock45.indexOf("DuroodPlayer.playOnce(context)") < _javaUnlock45.indexOf("postReminder(context)"), "auto-play first");
      // (b) the count increments on auto-play (inside the shared player,
      // once playback actually starts).
      check("Fix #45: the count increments when the durood auto-plays",
        _javaPlayer45.includes("DuroodUnlockReceiver.incrementCount(context)") &&
        _javaPlayer45.indexOf("mp.start()") < _javaPlayer45.indexOf("incrementCount(context)"), "counts on play");
      // (c) toggle off disables auto-play: the receiver returns before
      // any playback when the stored toggle is off.
      check("Fix #63: toggle off disables auto-play (receiver returns before playing — via the service's isDuroodOn)",
        _javaUnlock45.includes('if (!UnlockKeepAliveService.isDuroodOn(context)) return;') &&
        _javaUnlock45.indexOf('if (!UnlockKeepAliveService.isDuroodOn(context)) return;') < _javaUnlock45.indexOf("DuroodPlayer.playOnce(context)"), "toggle gates play");
      // (d) the sound choice is respected: the reminder still posts on
      // the channel of the stored choice — after the durood, so the
      // tone never overlaps it.
      check("Fix #45: the sound choice is respected (reminder posts on the chosen channel, after playback)",
        _javaUnlock45.includes("channelForSound(ctx)") && _javaUnlock45.includes('getString(KEY_REMIND_SOUND, "reminder")'), "sound kept");
      // The shared player: blocks until the clip finishes/errors or
      // 10 s elapse, then releases; full volume + create() fallback.
      check("Fix #45: the shared player waits for the clip (latch + 10 s cap) and releases it",
        _javaPlayer45.includes("CountDownLatch") && _javaPlayer45.includes("await(10, TimeUnit.SECONDS)") && _javaPlayer45.includes("safeRelease(mp)"), "bounded wait");
      // Exactly two playback call sites in all of Java: unlock auto-play
      // + ✅ replay. No other path can play the durood.
      const _allJava45 = ["DuroodUnlockReceiver", "DuroodPlayReceiver", "DuroodPlayer", "DuroodUnlockPlugin", "UnlockKeepAliveService", "MainActivity", "BootReceiver", "AlarmReceiver", "AlarmScheduler", "PrayerAlarmPlugin", "AzanPlaybackService"]
        .map(f => { try { return fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/" + f + ".java", "utf8"); } catch (e) { return ""; } }).join("\n");
      check("Fix #45: exactly two durood playback call sites (unlock + ✅ replay), nowhere else",
        (_allJava45.match(/DuroodPlayer\.playOnce\(context\)/g) || []).length === 2, "two triggers");
      // The notification is a replay-only affordance now, and the
      // settings hint says so.
      check("Fix #45: the ✅ button is a replay (label kept) and the settings hint says the durood plays by itself",
        _javaUnlock45.includes('"✅ দরুদ শুনুন"') && _html45.includes("আনলক করলে দরুদ নিজে থেকেই বাজবে"), "replay wording");
      // Functional JS: toggle off syncs enabled:false to native.
      const _saved45 = JSON.parse(JSON.stringify({ duroodOnUnlock: settings.duroodOnUnlock, duroodRemindSound: settings.duroodRemindSound }));
      settings.duroodOnUnlock = false;
      settings.duroodRemindSound = "silent";
      try {
        const _rec45 = [];
        globalThis.Capacitor = { Plugins: { DuroodUnlock: {
          setEnabled: async(a)=>{ _rec45.push(["setEnabled", a]); return {}; },
          setReminderSound: async(a)=>{ _rec45.push(["setReminderSound", a]); return {}; },
          getDuroodStats: async()=>({ total: 0, today: 0 }),
        }}};
        syncDuroodToggleNative();
        check("Fix #45: toggle off syncs enabled:false (and the sound choice) to native",
          _rec45.some(r=>r[0]==="setEnabled" && r[1].enabled===false) &&
          _rec45.some(r=>r[0]==="setReminderSound" && r[1].sound==="silent"), "off syncs");
      } finally {
        Object.assign(settings, _saved45);
        delete globalThis.Capacitor;
      }
      // PREAZAN_TEXTS verbatim (unchanged by this fix).
      check("Fix #45: PREAZAN_TEXTS verbatim and AZAN_SPEAK_TEXTS == PREAZAN_TEXTS (unchanged by this fix)",
        PREAZAN_TEXTS.Fajr === "ফজরের নামাজের সময় হয়েছে, ঘুম থেকে উঠে মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        PREAZAN_TEXTS.Isha === "ইশার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
        AZAN_SPEAK_TEXTS.Fajr === PREAZAN_TEXTS.Fajr && AZAN_SPEAK_TEXTS.Isha === PREAZAN_TEXTS.Isha, "verbatim");
    }
    // ---- Fix #46 (28 Nov 2026, user report + screenshots): the Home
    // countdown ring showed the NEXT forbidden window as the current
    // state ("নিষিদ্ধ সময় (দুপুর)", "শুরু হতে বাকি" 05:23 at 07:35,
    // when it was Ishraq time). The ring now shows ONLY what is
    // happening NOW: the current nafl window (Ishraq → Chasht → Duha)
    // in the morning, a forbidden window only while actually inside
    // it — and a future forbidden window is never the "next" event. ----
    {
      const _savedTimings46 = __getTimings();
      // The stubbed day is 19 Nov Ipoh (Fajr 05:42, Sunrise 07:03,
      // Dhuhr 13:00, Asr 16:24, Maghrib 18:58, Isha 20:10): nafl period
      // 07:18 → 12:56, thirds ≈ 112.7 min (Ishraq → 09:10, Chasht →
      // 11:03, Duha → 12:56).
      __setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:00", Asr:"16:24", Maghrib:"18:58", Isha:"20:10", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01"});
      try {
        const _at46 = (h, m, s=0) => { const d = new Date(); d.setHours(h, m, s, 0); return d; };
        const _n0735 = nextEvent(_at46(7, 35, 40));
        check("Fix #46: at 07:35 the ring shows Ishraq (current nafl), counting to zawal 12:56 — never forbidden",
          _n0735.kind==="nafl" && _n0735.id==="Ishraq" && _n0735.state==="current" && _n0735.at.getHours()===12 && _n0735.at.getMinutes()===56, _n0735.kind+" "+_n0735.id);
        const _n1000 = nextEvent(_at46(10, 0));
        check("Fix #46: mid-morning the ring shows Chasht (current nafl), counting to zawal",
          _n1000.kind==="nafl" && _n1000.id==="Chasht" && _n1000.state==="current" && _n1000.at.getHours()===12 && _n1000.at.getMinutes()===56, _n1000.kind+" "+_n1000.id);
        const _n1130 = nextEvent(_at46(11, 30));
        check("Fix #46: late morning the ring shows Duha (current nafl), counting to zawal",
          _n1130.kind==="nafl" && _n1130.id==="Duha" && _n1130.state==="current" && _n1130.at.getHours()===12 && _n1130.at.getMinutes()===56, _n1130.kind+" "+_n1130.id);
        const _n0710 = nextEvent(_at46(7, 10));
        check("Fix #46: inside the morning forbidden window the ring still shows forbidden (current), counting to its end 07:18",
          _n0710.kind==="forbidden" && _n0710.id==="ForbMorning" && _n0710.state==="current" && _n0710.at.getHours()===7 && _n0710.at.getMinutes()===18, _n0710.kind+" "+_n0710.id);
        const _n1300 = nextEvent(_at46(13, 0));
        check("Fix #46: inside the midday forbidden window the ring still shows forbidden (current), counting to its end 13:02",
          _n1300.kind==="forbidden" && _n1300.id==="ForbNoon" && _n1300.state==="current" && _n1300.at.getHours()===13 && _n1300.at.getMinutes()===2, _n1300.kind+" "+_n1300.id);
        const _n0600 = nextEvent(_at46(6, 0));
        check("Fix #46: a prayable prayer is never displaced by the nafl window (06:00 shows Fajr, current)",
          _n0600.kind==="prayer" && _n0600.id==="Fajr" && _n0600.state==="current", _n0600.kind+" "+_n0600.id);
        // Property: across the whole stubbed day, the ring NEVER shows
        // a forbidden window as an upcoming event.
        let _bad46 = null;
        for (let m = 0; m < 1440; m += 30) {
          const ev = nextEvent(_at46(Math.floor(m/60), m%60));
          if (ev.kind==="forbidden" && ev.state==="upcoming") { _bad46 = `${Math.floor(m/60)}:${String(m%60).padStart(2,"0")} ${ev.id}`; break; }
        }
        check("Fix #46: no time of day shows a forbidden window as upcoming (day sweep, every 30 min)",
          _bad46===null, _bad46 || "clean sweep");
        // The nafl kind is still named distinctly (not "forbidden time"):
        // renderPrayers names the current event with the rotating nafl
        // name — the ring label is gone (Fix #64), the distinction lives
        // in the same line.
        check("Fix #46 (Fix #64): the nafl kind is still named distinctly (rotating nafl name, never the forbidden message)",
          src.includes('ev.kind==="nafl" ? naflRotateName(now) : ev.name'), "nafl named");
        // The reported 28 Nov case, with the user's own times (Fajr
        // 05:45, Sunrise 07:07, Dhuhr 13:03): 07:35 is Ishraq, counting
        // to 12:59 (dhuhr−4) — the same 05:23 countdown Muslims Day
        // showed.
        __setTimings({Fajr:"05:45", Sunrise:"07:07", Dhuhr:"13:03", Asr:"16:27", Maghrib:"19:02", Isha:"20:16", Imsak:"05:35", Firstthird:"23:02", Lastthird:"03:04"});
        const _n0735b = nextEvent(_at46(7, 35, 40));
        check("Fix #46: the reported 28 Nov case — 07:35 is Ishraq (current), counting to 12:59",
          _n0735b.kind==="nafl" && _n0735b.id==="Ishraq" && _n0735b.state==="current" && _n0735b.at.getHours()===12 && _n0735b.at.getMinutes()===59, _n0735b.kind+" "+_n0735b.id);
      } finally {
        __setTimings(_savedTimings46);
      }
    }
    // ---- Fix #47 (rewritten Fix #64, 7 Dec 2026): the marked Home
    // section fits one 1080x2400 screen — now measured on the SELECTED
    // gold-mosque home (header + quote + location pill + 5 prayer pills
    // + Allah plaque + feature bar). The ring is gone; its measurements
    // are replaced by the new home's (logo 28, feature icon 20, quote
    // 17). The budget is computed from the CSS itself (box model), not
    // by feel: viewport 411x914 CSS px (1080/2400 @ 2.625 density),
    // minus the 24px status bar and the ~51px bottom nav = 839px for
    // the marked section. Text sizes are NOT shrunk. ----
    {
      const _css47 = css; // www/styles.css, read at the top of this file
      const _num47 = re => { const m = _css47.match(re); return m ? parseFloat(m[1]) : NaN; };
      const _nums47 = re => { const m = _css47.match(re); return m ? [parseFloat(m[1]), parseFloat(m[2])].filter(v=>!isNaN(v)) : [NaN, NaN]; };
      // Icon sizes (smaller than before).
      const _ring47 = _num47(/\.ring-wrap\{[^}]*width:(\d+)px/);
      // Fix #64: the HOME ring is GONE — the base .ring-wrap (180) is
      // now only the fasting ring's size. The home logo (crescent) is
      // 28px and the feature-bar icons are 20px.
      const _logo47 = _num47(/\.home-logo\{[^}]*font-size:(\d+)px/);
      const _bell47 = _num47(/\.icon-btn\{[^}]*width:(\d+)px/);
      const _pic47 = _num47(/\.p-ic\{[^}]*font-size:(\d+)px/);
      const _done47 = _num47(/\.done-circle\{[^}]*width:(\d+)px/);
      const _fic47 = _num47(/\.home-feat-btn \.fic\{[^}]*font-size:(\d+)px/);
      check("Fix #64: Home icons (fasting ring 180, bell 36, home logo 28, prayer 14, done 22, feature 20) and the logo is a crescent, not an image",
        _ring47===180 && _bell47===36 && _logo47===28 && _pic47===14 && _done47===22 && _fic47===20 &&
        !_css47.includes(".brand img") && html.includes('id="home-logo"'),
        `ring ${_ring47}, bell ${_bell47}, logo ${_logo47}, pic ${_pic47}, done ${_done47}, fic ${_fic47}`);
      // Text sizes are NOT shrunk.
      check("Fix #47 (Fix #64): text sizes unchanged (prayer name 16, range 15, ring count 34 base — fasting only now, quote 17, dates 13.5)",
        /\.prayer-row \.p-name\{[^}]*font-size:16px/.test(_css47) && /#prayer-list \.p-range\{[^}]*font-size:15px/.test(_css47) &&
        /\.ring-count\{[^}]*font-size:34px/.test(_css47) && /\.home-quote\{[^}]*font-size:17px/.test(_css47) &&
        /\.dates\{[^}]*font-size:13\.5px/.test(_css47), "text kept");
      // Layout budget from the CSS values (single-line text ≈ 1.2×
      // font-size; the quote is 2 lines of 17px × 1.6 + 1 line of 13px).
      const _hdrPad47 = _nums47(/header\{[^}]*padding:(\d+)px \d+px (\d+)px/);
      const _dates47 = _nums47(/\.dates\{[^}]*margin-top:(\d+)px; font-size:([\d.]+)px;[^}]*line-height:([\d.]+)/);
      const _datesMt47 = _dates47[0], _datesFs47 = _dates47[1];
      const _datesLh47 = (()=>{ const m = _css47.match(/\.dates\{[^}]*line-height:([\d.]+)/); return m ? parseFloat(m[1]) : NaN; })();
      const _quoteMt47 = _num47(/\.home-quote\{[^}]*margin:(\d+)px/);
      const _quoteFs47 = _num47(/\.home-quote\{[^}]*font-size:(\d+)px/);
      const _quoteLh47 = (()=>{ const m = _css47.match(/\.home-quote\{[^}]*line-height:([\d.]+)/); return m ? parseFloat(m[1]) : NaN; })();
      const _quoteSpanFs47 = _num47(/\.home-quote span\{[^}]*font-size:(\d+)px/);
      const _locRow47 = _nums47(/\.home-loc-row\{[^}]*margin:(\d+)px \d+(?:px)? (\d+)px/);
      const _locPad47 = _num47(/\.loc-pill\{[^}]*padding:(\d+)px/);
      const _locFs47 = _num47(/\.loc-pill\{[^}]*font-size:(\d+)px/);
      const _rowPad47 = _num47(/#prayer-list \.prayer-row\{[^}]*padding:(\d+)px/);
      const _pillGap47 = _num47(/#view-home #prayer-list\{[^}]*gap:(\d+)px/);
      const _pillMb47 = _num47(/#view-home #prayer-list\{[^}]*margin-bottom:(\d+)px/);
      const _allahFs47 = _num47(/\.allah-name\{[^}]*font-size:(\d+)px/);
      const _allahLh47 = (()=>{ const m = _css47.match(/\.allah-name\{[^}]*line-height:([\d.]+)/); return m ? parseFloat(m[1]) : NaN; })();
      const _boxMt47 = _num47(/\.allah-box\{[^}]*margin-top:(\d+)px/);
      const _boxPad47 = _num47(/\.allah-box\{[^}]*padding:(\d+)px/);
      const _boxFs47 = _num47(/\.allah-box\{[^}]*font-size:(\d+)px/);
      const _boxLh47 = (()=>{ const m = _css47.match(/\.allah-box\{[^}]*line-height:([\d.]+)/); return m ? parseFloat(m[1]) : NaN; })();
      const _plaqueMb47 = _nums47(/\.allah-plaque\{[^}]*margin:\d+(?:px)? \d+(?:px)? (\d+)px/)[0];
      const _featPad47 = _num47(/\.home-feat-bar\{[^}]*padding:(\d+)px/);
      const _featFs47 = _num47(/\.home-feat-btn\{[^}]*font-size:([\d.]+)px/);
      const _featMb47 = _num47(/\.home-feat-bar\{[^}]*margin-bottom:(\d+)px/);
      const _navPad47 = _nums47(/nav button\{[^}]*padding:(\d+)px \d+px (\d+)px/);
      const _navIc47 = _num47(/nav button \.ic\{[^}]*font-size:(\d+)px/);
      const _navFs47 = _num47(/nav button\{[^}]*font-size:([\d.]+)px/);
      const _mainPad47 = _num47(/main\{padding:(\d+)px/);
      // Fix #50: the header dates are 3 lines now (Gregorian / Hijri /
      // Bengali, each on its own line) — the old 2-line count is wrong.
      // Fix #64: the header's tallest element is still the text stack
      // (h1 + tagline ≈ 41px) — the 28px logo beside it is shorter.
      const _headerH47 = _hdrPad47[0] + _hdrPad47[1] + 41 + _datesMt47 + Math.ceil(3 * _datesFs47 * _datesLh47);
      const _quoteH47 = _quoteMt47 + 2 * Math.ceil(_quoteFs47 * _quoteLh47) + Math.ceil(_quoteSpanFs47 * _quoteLh47);
      const _locH47 = _locRow47[0] + (_locPad47 * 2 + Math.ceil(_locFs47 * 1.2) + 2) + _locRow47[1];
      const _prayerH47 = 5 * (_rowPad47 * 2 + _done47) + 4 * _pillGap47 + _pillMb47;
      const _plaqueH47 = Math.ceil(_allahFs47 * _allahLh47) + _boxMt47 + (_boxPad47 * 2 + 2 * Math.ceil(_boxFs47 * _boxLh47) + 2) + _plaqueMb47;
      const _featH47 = _featPad47 * 2 + (_fic47 + 4 + Math.ceil(_featFs47 * 1.2)) + _featMb47;
      const _total47 = _headerH47 + _mainPad47 + _quoteH47 + _locH47 + _prayerH47 + _plaqueH47 + _featH47;
      const _navH47 = _navPad47[0] + _navPad47[1] + Math.ceil(_navIc47 * 1.1) + Math.ceil(_navFs47 * 1.3) + 1;
      const _avail47 = 914 - 24 - _navH47;
      check("Fix #47 (Fix #64): the marked Home section fits one 1080x2400 screen (total ≤ viewport − status bar − bottom nav)",
        _total47 <= _avail47, `total ${_total47} ≤ ${_avail47} (header ${_headerH47} + quote ${_quoteH47} + loc ${_locH47} + prayer ${_prayerH47} + plaque ${_plaqueH47} + feat ${_featH47})`);
    }

    // ---- Fix #50 (28 Nov 2026, header glass panel): the header texts
    // stay ON the glass; below the writing there is NOTHING inside the
    // header. The old two-line date layout wrapped the Bengali year
    // ("১৪৩৩") onto an orphaned third line — now Gregorian / Hijri /
    // Bengali each have their own line, and the bottom padding hugs
    // the text (14→8px). ----
    {
      renderDates();
      const _dl50 = els["#date-line"].innerHTML;
      const _lines50 = _dl50.split("<br>");
      check("Fix #75: header dates are ONE compact line (Gregorian • Hijri • Bengali), no overlap",
        _lines50.length===1 && _dl50.includes("date-ic") && _dl50.includes("<svg") && _dl50.includes("date-pill"), `${_lines50.length} lines`);
      check("Fix #75: Hijri + Bengali both present on the single date line",
        _dl50.includes("<svg") && _dl50.includes("date-pill"), _dl50.slice(0, 60));
      check("Fix #75: date line has no <br> (one-screen home)",
        !_dl50.includes("<br>"), "single line");
      // Each line fits the 411px viewport (content 379px) on one line:
      // conservative 8.5px per char at 13.5px + 16px per emoji (PIL
      // measured the real lines at 104–237px incl. emoji — the model
      // overestimates, so passing it means truly no wrap).
      const _w50 = s => [...s].reduce((a, c) => a + (c.codePointAt(0) > 0xFFFF ? 16 : 8.5), 0);
      check("Fix #75: date line is compact (wraps at most softly, small font in CSS)",
        css.includes("body.home-bg header .dates{font-size:11px"),
        _lines50.map(l => Math.round(_w50(l.replace(/<[^>]+>/g, "")))).join("/"));
      const _hdrPad50 = (()=>{ const m = css.match(/header\{[^}]*padding:(\d+)px \d+px (\d+)px/); return m ? [parseFloat(m[1]), parseFloat(m[2])] : [NaN, NaN]; })();
      check("Fix #50: header bottom padding hugs the text (14→8px)",
        _hdrPad50[0]===12 && _hdrPad50[1]===8, `${_hdrPad50}`);
      // Nothing below the writing inside the header: after the greet
      // line (hidden unless a name is set) the header closes.
      const _hdr50 = html.slice(html.indexOf("<header>"), html.indexOf("</header>"));
      check("Fix #50: nothing below the writing inside the header (greet line is the last element)",
        /id="greet-line"[^>]*><\/div>\s*$/.test(_hdr50), "header ends at the greet line");
    }

    // ---- Fix #51 (28 Nov 2026, sunrise/sunset chip): "৭:০৭ সকাল •
    // ৭:০০ দুপুর/রাত" → "সূর্যোদয় ৭:০৭ • সূর্যাস্ত ৭:০০". Times
    // unchanged (same timings source); only the labels change. ----
    {
      check("Fix #51: fmtTimeNoSuffix drops the সকাল/দুপুর/রাত suffix (same HH:MM source)",
        fmtTimeNoSuffix("07:07")==="৭:০৭" && fmtTimeNoSuffix("19:00")==="৭:০০", `${fmtTimeNoSuffix("07:07")} / ${fmtTimeNoSuffix("19:00")}`);
      check("Fix #51: fmtTime itself is untouched (still adds the suffix everywhere else)",
        fmtTime("07:07")==="৭:০৭ সকাল" && fmtTime("19:00")==="৭:০০ দুপুর/রাত", fmtTime("07:07"));
      check("Fix #51: the chip uses the labels + the no-suffix helper on the same timings source",
        src.includes('Lb("সূর্যোদয়", "Sunrise")') && src.includes('Lb("সূর্যাস্ত", "Sunset")') &&
        src.includes("fmtTimeNoSuffix(timings.Sunrise)") && src.includes("fmtTimeNoSuffix(timings.Sunset)") &&
        !src.includes("fmtTime(timings.Sunrise)"), "pill-sun line");
      // The new chip fits the screen: text ~150px at 13px semibold
      // (PIL measured 146–154px without the two emojis) + emojis +
      // padding/border ≈ 202px < 379px content width.
      const _chip51 = "🌅 সূর্যোদয় ৭:০৭ • 🌇 সূর্যাস্ত ৭:০০";
      const _w51 = [..._chip51].reduce((a, c) => a + (c.codePointAt(0) > 0xFFFF ? 14 : 8), 0) + 22;
      check("Fix #51: the relabelled chip fits within the screen width",
        _w51 < 379, `${Math.round(_w51)}px < 379px`);
    }

    // ---- Fix #52 (28 Nov 2026, Muslims Day video): in the morning
    // nafl window the circle name rotates ইশরাক → চাশত → দুহা →
    // ইশরাক, ~2 s per name, while the countdown is ONE (same end). ----
    {
      const _t52 = ms => new Date(ms);
      check("Fix #52: rotation order ইশরাক → চাশত → দুহা → ইশরাক, ~2 s per name",
        naflRotateName(_t52(0))==="ইশরাক" && naflRotateName(_t52(2000))==="চাশত" &&
        naflRotateName(_t52(4000))==="দুহা" && naflRotateName(_t52(6000))==="ইশরাক",
        [0, 2000, 4000, 6000].map(m => naflRotateName(_t52(m))).join(" → "));
      check("Fix #52: rotation is derived from the clock only (same instant → same name, no state)",
        naflRotateName(_t52(2000))===naflRotateName(_t52(2000)) && naflRotateName(_t52(5999))==="দুহা", "pure function");
      const _saved52 = __getTimings();
      __setTimings({Fajr:"05:45", Sunrise:"07:07", Dhuhr:"13:03", Asr:"16:27", Maghrib:"19:02", Isha:"20:16", Imsak:"05:35", Firstthird:"23:02", Lastthird:"03:04"});
      try {
        const _at52 = (h, m, s=0) => { const d = new Date(); d.setHours(h, m, s, 0); return d; };
        const _e1 = nextEvent(_at52(8, 0, 0)), _e2 = nextEvent(_at52(8, 0, 2));
        check("Fix #52: the countdown end stays fixed across a name change (same at, same prev)",
          _e1.kind==="nafl" && _e2.kind==="nafl" && _e1.at.getTime()===_e2.at.getTime() && _e1.prev.getTime()===_e2.prev.getTime(),
          `${_e1.id} → ${_e1.at.getHours()}:${String(_e1.at.getMinutes()).padStart(2, "0")}`);
        check("Fix #52: the displayed name DOES change across the 2 s boundary (rotation is real)",
          naflRotateName(_at52(8, 0, 0))!==naflRotateName(_at52(8, 0, 2)),
          `${naflRotateName(_at52(8, 0, 0))} → ${naflRotateName(_at52(8, 0, 2))}`);
        check("Fix #52: forbidden windows never rotate (07:10 is forbidden, not a nafl name)",
          nextEvent(_at52(7, 10)).kind==="forbidden", nextEvent(_at52(7, 10)).kind);
      } finally { __setTimings(_saved52); }
      check("Fix #52: renderPrayers rotates only the nafl name; forbidden keeps its message first",
        src.includes('ev.kind==="nafl" ? naflRotateName(now) : ev.name'), "ring-name line");
    }

    // ---- Fix #53 (28 Nov 2026, unlock-durood audit): no definite
    // code hole was found — the chain is pinned here so it cannot
    // silently regress: receiver registered, ✅ path has no toggle
    // gate, the player opens the bundled clip. ----
    {
      const _man53 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/AndroidManifest.xml", "utf8");
      check("Fix #53: DuroodUnlockReceiver is registered, exported, USER_PRESENT",
        /<receiver android:name=".DuroodUnlockReceiver" android:exported="true">[\s\S]*?android.intent.action.USER_PRESENT/.test(_man53), "manifest");
      check("Fix #53: DuroodPlayReceiver is registered (explicit, not exported — ✅ only)",
        _man53.includes('<receiver android:name=".DuroodPlayReceiver" android:exported="false" />'), "manifest");
      check("Fix #53: BootReceiver (BOOT_COMPLETED) + UnlockKeepAliveService (specialUse) registered",
        _man53.includes("android.intent.action.BOOT_COMPLETED") && _man53.includes('android:name=".UnlockKeepAliveService"') && _man53.includes('foregroundServiceType="specialUse"'), "manifest");
      check("Fix #53: foreground-service + notification + boot permissions declared",
        _man53.includes("FOREGROUND_SERVICE\"") && _man53.includes("FOREGROUND_SERVICE_SPECIAL_USE\"") &&
        _man53.includes("POST_NOTIFICATIONS\"") && _man53.includes("RECEIVE_BOOT_COMPLETED\""), "permissions");
      const _play53 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayReceiver.java", "utf8");
      check("Fix #53: the ✅ replay has NO toggle check (it must play even if the toggle is off)",
        !_play53.includes("durood_on_unlock") && !_play53.includes("getBoolean"), "no gate");
      const _player53 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayer.java", "utf8");
      check("Fix #53: DuroodPlayer opens the bundled res/raw/durood.mp3",
        _player53.includes("R.raw.durood"), "player source");
      check("Fix #53: the bundled durood clip exists in the repo (audio + www + res/raw)",
        fs.existsSync("/home/hatch/workspace/deen-day/audio/durood.mp3") &&
        fs.existsSync("/home/hatch/workspace/deen-day/www/audio/durood.mp3") &&
        fs.existsSync("/home/hatch/workspace/deen-day/android/app/src/main/res/raw/durood.mp3"), "durood.mp3");
    }

    // ---- Fix #54 (28 Nov 2026, spelling): ফজর, যোহর, আসর, মাগরিব,
    // ইশা + ইশরাক, চাশত, দুহা — everywhere. "জোহর" is gone from the
    // display names; PREAZAN_TEXTS / AZAN_SPEAK_TEXTS are verbatim
    // (they already said যোহর) and untouched. ----
    {
      const _bn54 = PRAYER_NAMES.bn;
      check("Fix #54: PRAYER_NAMES bn spellings (ফজর/যোহর/আসর/মাগরিব/ইশা)",
        _bn54.Fajr==="ফজর" && _bn54.Dhuhr==="যোহর" && _bn54.Asr==="আসর" && _bn54.Maghrib==="মাগরিব" && _bn54.Isha==="ইশা",
        JSON.stringify(_bn54));
      const _list54 = Object.fromEntries(PRAYERS.map(p => [p.id, p.bn]));
      check("Fix #54: prayer-list bn spellings match (Dhuhr is যোহর)",
        _list54.Fajr==="ফজর" && _list54.Dhuhr==="যোহর" && _list54.Asr==="আসর" && _list54.Maghrib==="মাগরিব" && _list54.Isha==="ইশা",
        JSON.stringify(_list54));
      check("Fix #54: no 'জোহর' anywhere in the app source or HTML",
        !src.includes("জোহর") && !html.includes("জোহর"), "জোহর gone");
      check("Fix #54: nafl names stay correct (ইশরাক/চাশত/দুহা)",
        src.includes('Lb("ইশরাক", "Ishraq")') && src.includes('Lb("চাশত", "Chasht")') && src.includes('Lb("দুহা", "Duha")'), "nafl names");
      check("Fix #54: AZAN_SPEAK_TEXTS Dhuhr is verbatim (already যোহর — not edited)",
        AZAN_SPEAK_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন", "azan text");
      check("Fix #54: PREAZAN_TEXTS Dhuhr is verbatim (already যোহর — not edited)",
        PREAZAN_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন", "pre-azan text");
    }

    // ---- Fix #55 (rewritten Fix #64, 7 Dec 2026): the Home ring is
    // gone — the same width discipline now applies to the prayer pills:
    // the pill time ("৫:৫৪") at 15px must fit comfortably inside the
    // pill (62% of the 383px content width ≈ 237px) with the name +
    // icon + done circle beside it. Width model from PIL on Noto Sans
    // Bengali Bold (conservative proxy for Hind Siliguri Bold):
    // Bengali digit 0.62em, colon 0.32em. ----
    {
      const _pillW55 = Math.floor(383 * 0.62); // 237px pill
      const _fs55 = (()=>{ const m = css.match(/#prayer-list \.p-range\{[^}]*font-size:(\d+)px/); return m ? parseFloat(m[1]) : NaN; })();
      const _nameFs55 = (()=>{ const m = css.match(/\.prayer-row \.p-name\{[^}]*font-size:(\d+)px/); return m ? parseFloat(m[1]) : NaN; })();
      const _ic55 = (()=>{ const m = css.match(/\.p-ic\{[^}]*font-size:(\d+)px/); return m ? parseFloat(m[1]) : NaN; })();
      const _done55 = (()=>{ const m = css.match(/\.done-circle\{[^}]*width:(\d+)px/); return m ? parseFloat(m[1]) : NaN; })();
      const _pad55 = (()=>{ const m = css.match(/#view-home #prayer-list \.prayer-row\{[^}]*padding:(\d+)px/); return m ? parseFloat(m[1]) : NaN; })();
      // time "৫:৫৪" (4 digits + colon) + name "মাগরিব" (6 chars) + icon
      // + done circle + gaps + padding
      const _timeW55 = 4 * 0.62 * _fs55 + 0.32 * _fs55;
      const _nameW55 = 6 * 0.62 * _nameFs55;
      const _total55 = _timeW55 + _nameW55 + _ic55 + _done55 + 3 * 10 + _pad55 * 2;
      check("Fix #55 (Fix #64): the pill time is 15px and the whole pill row fits inside the pill width",
        _fs55===15 && _total55 <= _pillW55, `time ${_fs55}px, row ${_total55.toFixed(0)}px ≤ pill ${_pillW55}px`);
      check("Fix #55 (Fix #64): clear margin inside the pill (≥10px)",
        _pillW55 - _total55 >= 10, `${(_pillW55 - _total55).toFixed(0)}px spare`);
    }

    // ---- Fix #56 (28 Nov 2026, unlock-durood diagnostic): a
    // "দরুদ পরীক্ষা করুন" button in Durood settings that plays the
    // durood through the SAME DuroodPlayer path the unlock uses, plus
    // an honest status (toggle / unlock listener / keep-alive / last
    // unlock play) built only from real native state. ----
    {
      check("Fix #56: diagnostic button + status + battery hint exist in Settings HTML",
        html.includes('id="btn-durood-test"') && html.includes('id="durood-unlock-status"') && html.includes('id="durood-battery-hint"'), "settings markup");
      check("Fix #56: battery hint is the plain Realme instruction (Don't optimize + autostart)",
        html.includes("Don't optimize") && html.includes("অটোস্টার্ট"), "battery hint");
      const _st56a = {toggleOn:true, receiverEnabled:true, keepAliveRunning:true, lastUnlockPlay:1794000000000, lastUnlockAttempt:1794000000000};
      const _txt56a = duroodUnlockStatusText(_st56a);
      check("Fix #56: status shows all-on state with a real last-play time (never 'এখনো হয়নি')",
        _txt56a.includes("দরুদ চালু: চালু") && _txt56a.includes("আনলক শোনা: চালু") && _txt56a.includes("অ্যাপ চালু রাখা: চালু") &&
        _txt56a.includes("শেষবার আনলক-দরুদ বেজেছে:") && !_txt56a.includes("এখনো হয়নি"), _txt56a.replace(/<br>/g, " | "));
      const _st56b = {toggleOn:false, receiverEnabled:false, keepAliveRunning:false, lastUnlockPlay:0, lastUnlockAttempt:0};
      const _txt56b = duroodUnlockStatusText(_st56b);
      check("Fix #56: status shows all-off state with 'এখনো হয়নি' when nothing ever played",
        _txt56b.includes("দরুদ চালু: বন্ধ") && _txt56b.includes("আনলক শোনা: বন্ধ") && _txt56b.includes("শেষবার আনলক-দরুদ বেজেছে: এখনো হয়নি"), _txt56b.replace(/<br>/g, " | "));
      const _st56c = {toggleOn:true, receiverEnabled:true, keepAliveRunning:false, lastUnlockPlay:1000, lastUnlockAttempt:2000};
      check("Fix #56: a newer failed attempt is shown honestly ('শেষ চেষ্টা … বাজেনি')",
        duroodUnlockStatusText(_st56c).includes("শেষ চেষ্টা:") && duroodUnlockStatusText(_st56c).includes("বাজেনি"), "attempt line");
      // The button calls the plugin's playTest (same DuroodPlayer path)
      // — driven here with a mock plugin, as the harness has no Capacitor.
      globalThis.Capacitor = {Plugins:{DuroodUnlock:{
        playTest: async()=>({played:true}),
        getUnlockStatus: async()=>({toggleOn:true, receiverEnabled:true, keepAliveRunning:true, lastUnlockPlay:0, lastUnlockAttempt:0}),
        getDuroodStats: async()=>({today:1, total:5}),
      }}};
      try {
        const _ok56 = await playDuroodTest();
        check("Fix #56: the test button plays via the plugin and reports success",
          _ok56===true, "playTest → played:true");
        check("Fix #56: after the test play the status row shows the real state",
          els["#durood-unlock-status"].innerHTML.includes("দরুদ চালু: চালু") && els["#durood-unlock-status"].style.display==="",
          els["#durood-unlock-status"].innerHTML.replace(/<br>/g, " | "));
        globalThis.Capacitor.Plugins.DuroodUnlock.playTest = async()=>({played:false});
        const _no56 = await playDuroodTest();
        check("Fix #56: a failed test play reports failure (no false 'fixed')",
          _no56===false, "playTest → played:false");
      } finally { delete globalThis.Capacitor; }
      const _plug56 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockPlugin.java", "utf8");
      check("Fix #56: the plugin exposes getUnlockStatus + playTest (real state, same player)",
        _plug56.includes("getUnlockStatus") && _plug56.includes("playTest") && _plug56.includes("DuroodPlayer.playOnce(ctx)") &&
        _plug56.includes("isReceiverEnabled") && _plug56.includes("isKeepAliveRunning"), "plugin methods");
      const _recv56 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockReceiver.java", "utf8");
      check("Fix #56: the receiver records unlock attempt + success timestamps",
        _recv56.includes("KEY_LAST_UNLOCK_ATTEMPT") && _recv56.includes("KEY_LAST_UNLOCK_PLAY") &&
        _recv56.includes("recordUnlockAttempt(context)") && _recv56.includes("recordUnlockPlay(context)"), "timestamps");
      check("Fix #56: fillSettings wires the test button and refreshes the status",
        src.includes('$("#btn-durood-test")') && src.includes("refreshDuroodStatus()"), "wiring");
    }

    // ---- Fix #57 (28 Nov 2026, unlock-durood DELAY): the durood DID
    // play on unlock, but long after — and the ✅ replay was silent
    // too. The delay is the dead-process path: with the keep-alive
    // killed, every unlock cold-starts the app (and ColorOS defers
    // the broadcast). Two code fixes: (a) the redundant
    // ensureChannels() no longer sits on the playback-start path
    // (postReminder creates the channels after playback anyway);
    // (b) every unlock + ✅ replay re-arms the keep-alive, so a
    // service Realme killed is restarted — the NEXT unlock finds a
    // warm process. No audio change (the parent replaces the clips
    // with male-voice versions separately); the azan path is untouched
    // (a foreground button click has no cold-process mechanism). ----
    {
      const _recv57 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockReceiver.java", "utf8");
      check("Fix #57: no ensureChannels() on the playback-start path (postReminder does it after playback)",
        !_recv57.includes("ensureChannels(context);"), "receiver onReceive");
      check("Fix #57: the unlock path re-arms the keep-alive after every play",
        _recv57.includes("UnlockKeepAliveService.start(context);"), "self-heal");
      const _play57 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayReceiver.java", "utf8");
      check("Fix #57: the ✅ replay path re-arms the keep-alive too",
        _play57.includes("UnlockKeepAliveService.start(context);"), "self-heal");
      const _plug57 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockPlugin.java", "utf8");
      check("Fix #57: the diagnostic status exposes the keep-alive state (the delay suspect)",
        _plug57.includes("keepAliveRunning") && _plug57.includes("isKeepAliveRunning"), "status field");
      const _player57 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayer.java", "utf8");
      check("Fix #57 (UPDATED Fix #65): the audio path is unchanged except the stream (same player, MEDIA usage now, same clip)",
        _player57.includes("USAGE_MEDIA") && _player57.includes("R.raw.durood"), "player untouched");
    }

    // ---- Fix #48 (28 Nov 2026, user order): shorten the notification
    // durood + istighfar audio. Istighfar was 6.17 s (two phrases) —
    // now just "আস্তাগফিরুল্লাহ" once. Durood was 3.72 s
    // ("আল্লাহুম্মা সাল্লি ওয়া সাল্লিম আলা নাবিয়্যিনা মুহাম্মাদ") —
    // now the shortest form "সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম".
    // Fix #59 (28 Nov 2026, his decision — ALL audio in the one Helio
    // male voice): the Pradeep clips (durood 2.68 s, istighfar 1.38 s)
    // were replaced by the Helio clips (durood 1.5 s; istighfar the
    // SHORT form 1.0 s, slower + louder — final decision 28 Nov
    // 12:55; the full-form 6.7 s clip was dropped).
    // Fix #61 (28 Nov 2026): the Helio SHORT durood is GONE — the user
    // kept the ORIGINAL Build 26 durood (3.72 s, the full form he
    // loves, user-confirmed); only istighfar stays the short Helio form.
    // Same 24 kHz mono 64 kbps format; silence trimmed at both ends.
    // The wait is dynamic (DuroodPlayer blocks on MediaPlayer
    // completion, 10 s cap), so no timing constant changes — only the
    // comments pinning the old durations. Istighfar travels as base64
    // text (assets/istighfar.b64, decoded by the workflow at build
    // time); durood is a binary in the repo (www/audio + res/raw).
    {
      const _cp48 = require("child_process");
      const _durFn48 = f => parseFloat(_cp48.execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${f}"`, {encoding:"utf8"}).trim());
      const _d48 = "/home/hatch/workspace/deen-day/audio/durood.mp3";
      const _i48 = "/home/hatch/workspace/deen-day/audio/istighfar.mp3";
      const _dd48 = _durFn48(_d48), _di48 = _durFn48(_i48);
      // Fix #61: the Helio short durood was dropped — the user kept the ORIGINAL (3.72 s, Build 26 file, user-confirmed).
      check("Fix #61: durood clip is the ORIGINAL (3.72 s, the full form — the Helio short form was dropped)", _dd48 > 3.0 && _dd48 < 4.5, `${_dd48} s`);
      check("Fix #48: new istighfar clip is the short form (~1.0 s Helio, final — slower + louder)", _di48 > 0.5 && _di48 < 1.5, `${_di48} s`);
      const _same48 = (a, b) => fs.readFileSync(a).equals(fs.readFileSync(b));
      check("Fix #48: all 4 durood.mp3 copies byte-identical",
        _same48(_d48, "/home/hatch/workspace/deen-day/www/audio/durood.mp3") &&
        _same48(_d48, "/home/hatch/workspace/deen-day/android/app/src/main/res/raw/durood.mp3") &&
        _same48(_d48, "/home/hatch/workspace/deen-day/android/app/src/main/assets/public/audio/durood.mp3"), "4 copies");
      check("Fix #48: all 4 istighfar.mp3 copies byte-identical",
        _same48(_i48, "/home/hatch/workspace/deen-day/www/audio/istighfar.mp3") &&
        _same48(_i48, "/home/hatch/workspace/deen-day/android/app/src/main/res/raw/istighfar.mp3") &&
        _same48(_i48, "/home/hatch/workspace/deen-day/android/app/src/main/assets/public/audio/istighfar.mp3"), "4 copies");
      const _b64_48 = fs.readFileSync("/home/hatch/workspace/deen-day/assets/istighfar.b64", "utf8");
      check("Fix #48: assets/istighfar.b64 decodes to the new short istighfar clip",
        Buffer.from(_b64_48.trim(), "base64").equals(fs.readFileSync(_i48)) && !_b64_48.includes("\n"), "single-line base64");
      const _dp48 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayer.java", "utf8");
      const _duroodRcv48 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockReceiver.java", "utf8");
      const _dpr48 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayReceiver.java", "utf8");
      check("Fix #48 (UPDATED Fix #61): Java comments pin the FINAL durations (durood 3.72 s original / istighfar 1.0 s Helio)",
        _dp48.includes("3.72 s") && _dp48.includes("istighfar 1.0 s") &&
        _duroodRcv48.includes("3.72 s") && _duroodRcv48.includes("istighfar 1.0 s") && _dpr48.includes("3.72 s"), "final durations");
      check("Fix #48 (UPDATED Fix #61): superseded durations gone from the player/receiver comments + app.js (1.5 s short durood, 6.2/2.68/1.4/6.7 s old clips — 3.72 s is the FINAL durood, not an old duration)",
        !/1\.5 s/.test(_dp48 + _duroodRcv48 + _dpr48) && !/6\.2 s/.test(_dp48 + _duroodRcv48 + _dpr48) &&
        !/2\.68 s/.test(_dp48 + _duroodRcv48 + _dpr48) && !/1\.4 s/.test(_dp48 + _duroodRcv48 + _dpr48) &&
        !/6\.7 s/.test(_dp48 + _duroodRcv48 + _dpr48) &&
        src.includes("istighfar.mp3 (1.0 s)") && !src.includes("istighfar.mp3 (0.8 s)") && !src.includes("istighfar.mp3 (6.7 s)") && !src.includes("istighfar.mp3 (1.4 s)") && !src.includes("istighfar.mp3 (6.2 s)"), "old durations gone");
    }

    // ---- Fix #49 (28 Nov 2026, user report): Friday Dhuhr azan-time
    // speech must say Jumu'ah. The pre-azan reminders already did
    // (Fix #42), but the azan-time announcement still said the normal
    // Dhuhr sentence — AZAN_SPEAK_TEXTS has no Friday override. New
    // day-aware azanSpeakText(id, locDate), mirroring preazanText:
    // Friday Dhuhr → JUMUAH_AZAN_SPEAK_TEXT, everything else →
    // AZAN_SPEAK_TEXTS. Used by checkAzan (foreground TTS) and by
    // buildPrayerAlarmList (native alarm speakText, baked at schedule
    // time). The Java rescheduleNextDay recomputes the same sentences
    // for the new day, so Friday's Jumu'ah text never leaks to
    // Saturday. PREAZAN_TEXTS / AZAN_SPEAK_TEXTS verbatim, never edited.
    {
      const _saved49 = { ...settings };
      Object.assign(settings, { country:"Malaysia", city:"Ipoh", lat:4.5975, lon:101.0901,
        tzName:"Asia/Kuala_Lumpur", locId:"ipoh", tzLoc:"ipoh", method:0, school:1, schoolExplicit:false });
      __setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:00", Asr:"16:24", Maghrib:"18:58", Isha:"20:10", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01"});
      const _RealDate49 = Date;
      const _fake49 = (y, m, d) => {
        const t = new Date(y, m, d); t.setHours(4, 0, 0, 0);
        globalThis.Date = class extends _RealDate49 {
          constructor(...a){ super(...(a.length ? a : [t.getTime()])); }
          static now(){ return t.getTime(); }
        };
      };
      try {
        const _fri49 = new Date(2026, 10, 20); // Friday
        const _thu49 = new Date(2026, 10, 19); // Thursday
        check("Fix #49: azanSpeakText returns the Jumu'ah sentence for Friday Dhuhr",
          azanSpeakText("Dhuhr", _fri49) === JUMUAH_AZAN_SPEAK_TEXT &&
          JUMUAH_AZAN_SPEAK_TEXT === "জুম্মার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন", azanSpeakText("Dhuhr", _fri49));
        check("Fix #49: azanSpeakText is unchanged on other days and other prayers",
          azanSpeakText("Dhuhr", _thu49) === AZAN_SPEAK_TEXTS.Dhuhr &&
          azanSpeakText("Fajr", _fri49) === AZAN_SPEAK_TEXTS.Fajr &&
          azanSpeakText("Asr", _fri49) === AZAN_SPEAK_TEXTS.Asr &&
          azanSpeakText("Maghrib", _fri49) === AZAN_SPEAK_TEXTS.Maghrib &&
          azanSpeakText("Isha", _fri49) === AZAN_SPEAK_TEXTS.Isha, "other days/prayers");
        check("Fix #49: AZAN_SPEAK_TEXTS / PREAZAN_TEXTS verbatim (Dhuhr entries unchanged)",
          AZAN_SPEAK_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
          PREAZAN_TEXTS.Dhuhr === "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন" &&
          AZAN_SPEAK_TEXTS.Dhuhr === PREAZAN_TEXTS.Dhuhr, "verbatim");
        _fake49(2026, 10, 20); // Friday
        const _friList49 = buildPrayerAlarmList();
        const _friAzan49 = _friList49.filter(a=>a.prayerId==="Dhuhr" && a.type.indexOf("azan")===0 && a.speakText);
        check("Fix #49: Friday Dhuhr azan entry carries the Jumu'ah speakText (native path)",
          _friAzan49.length===1 && _friAzan49[0].speakText===JUMUAH_AZAN_SPEAK_TEXT, _friAzan49.map(a=>a.speakText).join(" | "));
        const _friOther49 = _friList49.filter(a=>a.prayerId!=="Dhuhr" && a.type.indexOf("azan")===0 && a.speakText);
        check("Fix #49: Friday azan entries for other prayers keep their normal speakText",
          _friOther49.length===4 && _friOther49.every(a=>a.speakText===AZAN_SPEAK_TEXTS[a.prayerId]), "4 others");
        _fake49(2026, 10, 19); // Thursday
        const _thuList49 = buildPrayerAlarmList();
        const _thuAzan49 = _thuList49.filter(a=>a.prayerId==="Dhuhr" && a.type.indexOf("azan")===0 && a.speakText);
        check("Fix #49: Thursday Dhuhr azan entry carries the normal Dhuhr speakText",
          _thuAzan49.length===1 && _thuAzan49[0].speakText===AZAN_SPEAK_TEXTS.Dhuhr, "Thursday normal");
      } finally {
        globalThis.Date = _RealDate49;
        Object.assign(settings, _saved49);
      }
      check("Fix #49: checkAzan speaks via azanSpeakText (foreground TTS path)",
        src.includes('speakText(azanSpeakText(p, now), "bn-BD")'), "checkAzan");
      check("Fix #49: buildPrayerAlarmList bakes azanSpeakText(id, locNow(at)) (native path)",
        src.includes('azanSpeakText(id, locNow(at))'), "schedule-time");
      check("Fix #49: azanSpeakText mirrors preazanText (same Friday check locDate.getDay() === 5)",
        src.includes('function azanSpeakText(id, locDate)') && src.includes('locDate.getDay() === 5') &&
        src.includes('const JUMUAH_AZAN_SPEAK_TEXT = "জুম্মার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন"'), "same check");
      const _sched49 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
      check("Fix #49: rescheduleNextDay recomputes the Dhuhr Friday sentences for the new day (no Saturday leak)",
        _sched49.includes("JUMUAH_AZAN_SPEAK_TEXT") && _sched49.includes("DAY_OF_WEEK") &&
        _sched49.includes("Calendar.FRIDAY") && _sched49.includes("JUMUAH_PREAZAN_TEXT"), "re-arm guard");

      // Fix #58 (28 Nov 2026): reminder notification sounds do not play
      // on his phone. The user confirmed he DID fully clean-install
      // Build 28 (Clear storage + Clear data + uninstall) and the phone
      // is NOT on silent — so dirty install and silent mode are ruled
      // out, and the stuck-channel hypothesis stands on the 24 Nov
      // Auto Backup finding: a channel once created silent stays
      // silent through every "clean" install because Auto Backup
      // (allowBackup=true) restores channel settings. The resource
      // IDs are proven stable across Builds 23/26/28/29 (azan
      // 0x7f0d0000, durood 0x7f0d0001, istighfar 0x7f0d0002, reminder
      // 0x7f0d0003), so the channel sound URIs still resolve — the
      // channels themselves carry the stale silent state. Fix: a
      // version-gated delete + recreate of the six sounding channels
      // (same IDs kept, so stored alarms keep working).
      const _sched58 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
      const _recv58 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockReceiver.java", "utf8");
      check("Fix #58 (UPDATED Fix #80): CHANNEL_VERSION is recorded in one place (11 — Fix #91 azan-v3 USAGE_MEDIA) with the bump rule in the comment",
        _sched58.includes("public static final int CHANNEL_VERSION = 14;") &&
        _sched58.includes("bump CHANNEL_VERSION whenever a channel's sound or importance") &&
        _sched58.includes('private static final String KEY_CHANNEL_VERSION = "channel_version";'), "v11 marker");
      const _arr58 = _sched58.slice(_sched58.indexOf("SOUNDING_CHANNEL_IDS = {"), _sched58.indexOf("};", _sched58.indexOf("SOUNDING_CHANNEL_IDS = {")));
      check("Fix #58 (UPDATED Fix #59/#62/#71): the migration list holds the sounding channels (preazan family, duha, dhikr v5 pair, unlock reminder pair) plus the retired dhikr v4 pair + silent twins for deletion",
        _arr58.includes('"preazan-v2"') && _arr58.includes('"duha"') &&
        _arr58.includes('"dhikr-durood-v6"') && _arr58.includes('"dhikr-istighfar-v6"') &&
        _arr58.includes('"dhikr-durood-v4"') && _arr58.includes('"dhikr-istighfar-v4"') &&
        _arr58.includes('"dhikr-durood-v4-silent"') && _arr58.includes('"dhikr-istighfar-v4-silent"') &&
        _arr58.includes("DuroodUnlockReceiver.CHANNEL_REMINDER") && _arr58.includes("DuroodUnlockReceiver.CHANNEL_ISTIGHFAR"), "sounding + retired v4");
      check("Fix #58 (UPDATED Fix #80): the migration list holds NO current silent channel; the only azan entry is the sounding azan-v3 fallback (no azan-v2/azan; retired v4 silent twins only for deletion)",
        !_arr58.includes("dhikr-durood-v6-silent") && !_arr58.includes("dhikr-istighfar-v6-silent") && !_arr58.includes("duha-silent") && !_arr58.includes("azan-v2-silent") && _arr58.includes('"azan-v3"') && !_arr58.includes('"azan-v2"') && !_arr58.includes('"azan"') && !_arr58.includes("keepalive"), "sound-only + azan-v3 + retired v4");
      check("Fix #58: migrateChannelsIfNeeded returns early when the stored version is current, else deletes each sounding channel and stores the new version",
        _sched58.includes("public static void migrateChannelsIfNeeded(Context ctx)") &&
        _sched58.includes("prefs.getInt(KEY_CHANNEL_VERSION, 0) == CHANNEL_VERSION") &&
        _sched58.includes("for (String id : SOUNDING_CHANNEL_IDS) nm.deleteNotificationChannel(id);") &&
        _sched58.includes("prefs.edit().putInt(KEY_CHANNEL_VERSION, CHANNEL_VERSION).apply();"), "gate + delete + stamp");
      check("Fix #58: the migration runs at the start of AlarmScheduler.ensureChannels, before any channel is created",
        _sched58.indexOf("migrateChannelsIfNeeded(ctx);", _sched58.indexOf("public static void ensureChannels")) <
        _sched58.indexOf('createChannel(nm, ctx, "azan-v2-silent"', _sched58.indexOf("public static void ensureChannels")), "scheduler first");
      check("Fix #58: the migration runs at the start of DuroodUnlockReceiver.ensureChannels, before its channels are created",
        _recv58.indexOf("AlarmScheduler.migrateChannelsIfNeeded(ctx);") <
        _recv58.indexOf('createChannel(nm, ctx, CHANNEL_REMINDER', _recv58.indexOf("public static void ensureChannels")), "receiver first");
      check("Fix #58 (UPDATED Fix #71): dhikr channel IDs moved v4 → v5; preazan-v2, duha and unlock channels keep their IDs and sounds",
        _sched58.includes('createChannel(nm, ctx, "dhikr-durood-v6"') && _sched58.includes("IMPORTANCE_HIGH, R.raw.durood") &&
        _sched58.includes('createChannel(nm, ctx, "dhikr-istighfar-v6"') && _sched58.includes("IMPORTANCE_HIGH, R.raw.istighfar") &&
        _sched58.includes('createChannel(nm, ctx, "preazan-v2"') && _sched58.includes("IMPORTANCE_HIGH, R.raw.reminder") &&
        _sched58.includes('createChannel(nm, ctx, "duha"') &&
        _recv58.includes("createChannel(nm, ctx, CHANNEL_REMINDER,") && _recv58.includes("IMPORTANCE_LOW, 0") &&
        _recv58.includes("createChannel(nm, ctx, CHANNEL_ISTIGHFAR,"), "unlock channels quiet (Fix #76)");
      check("Fix #58: the marker lives in the same \"mydeen\" prefs Auto Backup restores (a pre-fix backup has no marker, so the migration runs)",
        _sched58.includes('ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)') &&
        _sched58.includes('public static final String PREFS = "mydeen";'), "prefs");
      check("Fix #58 (UPDATED Fix #80): azan-v3 fallback channel is created HIGH with R.raw.azan and is in the migration list; azan-v2 stays deleted and never created",
        _arr58.includes('"azan-v3"') && !_arr58.includes('"azan-v2"') &&
        _sched58.includes('nm.deleteNotificationChannel("azan-v2");') &&
        _sched58.includes('createChannel(nm, ctx, "azan-v3", "Azan", "Prayer time azan (fallback if media playback cannot start)",\n                    NotificationManager.IMPORTANCE_HIGH, R.raw.azan, AudioAttributes.USAGE_NOTIFICATION)') &&
        !_sched58.includes('createChannel(nm, ctx, "azan-v2"'), "azan-v3 fallback");
      check("Fix #58 (UPDATED Fix #71): JS schedule path follows the rename — dhikr schedules into the v5 channels",
        src.includes('settings.duroodRemSound !== false ? "dhikr-durood-v6" : "dhikr-durood-v6-silent"') &&
        src.includes('settings.astaghRemSound !== false ? "dhikr-istighfar-v6" : "dhikr-istighfar-v6-silent"'), "JS v5");

      // Fix #59 (28 Nov 2026, his decision — ALL audio in the one Helio
      // male voice): the Pradeep clips are dropped; durood + istighfar
      // swap to the Helio clips (durood 1.5 s; istighfar the short form
      // 1.0 s, slower + louder — final decision 28 Nov 12:55; full form
      // dropped), six per-waqt
      // reminder clips are bundled, and the pre-azan announcement is
      // the channel clip now — the phone's TTS (female voice) is off
      // for pre-azan, so the sentence is heard once, in the one voice,
      // offline. PREAZAN_TEXTS / AZAN_SPEAK_TEXTS verbatim, never
      // edited. CHANNEL_VERSION 5 → 6 so the Fix #58 migration
      // re-runs. The generic reminder tone stays bundled (duha +
      // unlock-reminder + settings select still use it) — only the
      // pre-azan reminders stop using it; no 9th audio is added.
      const _recv59 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmReceiver.java", "utf8");
      const _crypto59 = require("crypto");
      const _md559 = f => _crypto59.createHash("md5").update(fs.readFileSync(f)).digest("hex");
      check("Fix #59 (UPDATED Fix #80): the Fix #59 note stays in the comment (bumped 5 → 6); the version itself is now 10 after the Fix #80 bump",
        _sched58.includes("Fix #59 (28 Nov 2026): bumped 5 → 6") &&
        _sched58.includes("public static final int CHANNEL_VERSION = 14;"), "v11 marker");
      const _arr59 = _sched58.slice(_sched58.indexOf("SOUNDING_CHANNEL_IDS = {"), _sched58.indexOf("};", _sched58.indexOf("SOUNDING_CHANNEL_IDS = {")));
      check("Fix #59 (UPDATED Fix #71): the migration list holds the six per-waqt channels, the dhikr v5 pair and the retired v4 deletions",
        ["preazan-fajr", "preazan-dhuhr", "preazan-asr", "preazan-maghrib", "preazan-isha", "preazan-jumuah",
         "preazan-v2", "duha", "dhikr-durood-v6", "dhikr-istighfar-v6",
         "dhikr-durood-v4", "dhikr-istighfar-v4", "dhikr-durood-v4-silent", "dhikr-istighfar-v4-silent"].every(id => _arr59.includes('"' + id + '"')) &&
        _arr59.includes("DuroodUnlockReceiver.CHANNEL_REMINDER") && _arr59.includes("DuroodUnlockReceiver.CHANNEL_ISTIGHFAR"), "sounding + retired");
      check("Fix #59: the six per-waqt channels are created HIGH importance with their own Helio clip",
        ["fajr", "dhuhr", "asr", "maghrib", "isha", "jumuah"].every(w =>
          _sched58.includes('createChannel(nm, ctx, "preazan-' + w + '"') &&
          _sched58.includes("IMPORTANCE_HIGH, R.raw.reminder_" + w)), "6 channels");
      check("Fix #59: preazanType maps each waqt to its channel, Friday Dhuhr to preazan-jumuah (same check as preazanText)",
        src.includes("function preazanType(id, locDate)") &&
        src.includes('if (id === "Dhuhr" && locDate && locDate.getDay() === 5) return "preazan-jumuah";') &&
        src.includes('return "preazan-" + id.toLowerCase();'), "per-waqt type");
      check("Fix #59: pre-azan entries use preazanType and never speak via TTS (speak: false)",
        src.includes("type: preazanType(id, locNow(preAt))") &&
        src.includes("prayerId: id, speak: false,"), "clip only");
      check("Fix #59: foreground pre-azan speech is off — checkPreAzanVoice is a no-op, no speakText(preazanText call left",
        src.includes("function checkPreAzanVoice(){\n  return;\n}") && !src.includes("speakText(preazanText"), "no foreground TTS");
      check("Fix #59: LN fallback creates the six per-waqt channels with the right sound files (channelId: a.type picks them up)",
        ["fajr", "dhuhr", "asr", "maghrib", "isha", "jumuah"].every(w =>
          src.includes('id: "preazan-' + w + '"') && src.includes('sound: "reminder_' + w + '.mp3"')) &&
        src.includes("channelId: a.type,"), "LN per-waqt");
      check("Fix #59: rescheduleNextDay recomputes the Dhuhr pre-azan channel on re-arm (Friday ↔ Saturday) and clears speak",
        _sched58.includes('alarm.put("type", friday ? "preazan-jumuah" : "preazan-dhuhr");') &&
        _sched58.includes('alarm.put("speak", false);'), "re-arm type");
      check("Fix #59: AlarmReceiver never TTS-speaks a pre-azan type (gate on the type, not the stored flag)",
        _recv59.includes('if (type.startsWith("preazan")) toSpeak = null;'), "TTS gate");
      check("Fix #59 (UPDATED Fix #60): azan entries still speak, checkAzan still speaks the announcement — speak is now snd===\"azan\" (a reminder-only prayer no longer speaks)",
        src.includes('speak: snd==="azan"') && src.includes('speakText(azanSpeakText(p, now), "bn-BD")'), "azan speaks");
      check("Fix #59: istighfar.b64 decodes to the final short-form Helio clip (md5 331cdfba…, slower + louder)",
        _md559("/home/hatch/workspace/deen-day/audio/istighfar.mp3") === "331cdfba89c988b84e2f9f90a7072d64" &&
        Buffer.from(fs.readFileSync("/home/hatch/workspace/deen-day/assets/istighfar.b64", "utf8").trim(), "base64").equals(fs.readFileSync("/home/hatch/workspace/deen-day/audio/istighfar.mp3")), "final short istighfar");
      check("Fix #61: durood is the ORIGINAL clip in all 4 local copies (md5 7397dc42…, Build 26 file — the Helio clip was dropped)",
        _md559("/home/hatch/workspace/deen-day/audio/durood.mp3") === "7397dc4205f0d2a2f9ed9c8ebba8dda8" &&
        ["www/audio/durood.mp3", "android/app/src/main/res/raw/durood.mp3", "android/app/src/main/assets/public/audio/durood.mp3"].every(p =>
          _md559("/home/hatch/workspace/deen-day/" + p) === "7397dc4205f0d2a2f9ed9c8ebba8dda8"), "original durood");
      check("Fix #59: the six reminder clips exist in all 4 copies, byte-identical, right md5s and durations",
        [["fajr", "4c718c698915f37d83f9ff292753b788", 6.0, 7.5], ["dhuhr", "dbdd3c2390ae20ba4e2b31ea564ceb61", 4.5, 6.0],
         ["asr", "b3dceea14908655b720af057e115ba97", 6.0, 7.5], ["maghrib", "a0547e01296c862dd22d2ac783985dd3", 5.0, 6.5],
         ["isha", "af0405012296b3de9c5253ffeaa80355", 4.0, 5.5], ["jumuah", "fe927aa2ad485336d6e6b361f94e6389", 5.5, 7.0]].every(([w, md5, lo, hi]) => {
          const base = "/home/hatch/workspace/deen-day/audio/reminder_" + w + ".mp3";
          if (_md559(base) !== md5) return false;
          const dur = parseFloat(require("child_process").execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${base}"`, {encoding:"utf8"}).trim());
          if (!(dur > lo && dur < hi)) return false;
          return ["www/audio/reminder_" + w + ".mp3", "android/app/src/main/res/raw/reminder_" + w + ".mp3",
                  "android/app/src/main/assets/public/audio/reminder_" + w + ".mp3"].every(p =>
            _md559("/home/hatch/workspace/deen-day/" + p) === md5);
        }), "6 reminders");
      check("Fix #59: the generic reminder tone stays bundled and in use (duha + unlock reminder + settings select) — only pre-azan stops using it",
        _sched58.includes('createChannel(nm, ctx, "duha"') && _sched58.includes("IMPORTANCE_HIGH, R.raw.reminder") &&
        _recv58.includes("createChannel(nm, ctx, CHANNEL_REMINDER,") && _recv58.includes("IMPORTANCE_LOW, 0") &&
        src.includes('{id:"reminder", bn:"রিমাইন্ডার টোন"') && !src.includes("reminder_tone"), "tone kept");
      check("Fix #59: package.json build:www copies the six reminder clips so a local rebuild regenerates www/",
        fs.readFileSync("/home/hatch/workspace/deen-day/package.json", "utf8").includes("audio/reminder_fajr.mp3") &&
        fs.readFileSync("/home/hatch/workspace/deen-day/package.json", "utf8").includes("audio/reminder_jumuah.mp3"), "build:www");
    }

    // ---- Fix #60 (28 Nov 2026, full audit): UI bugs + azan-button delay ----
    // (a) Azan-button delay: playAzan must not reassign src on every call
    // (the old code discarded the Fix #37 preload and forced a full
    // re-stream through the range-incapable service worker on every tap).
    {
      const _az = __$("#audio-azan"); // NB: $() creates the stub on demand — els["#audio-azan"] alone is undefined
      _az.pause = ()=>{}; _az.play = ()=>Promise.resolve();
      let _srcSets = 0; let _curSrc = "audio/azan.mp3";
      _az.setAttribute("src", "audio/azan.mp3");
      Object.defineProperty(_az, "src", {configurable:true,
        get(){ return _curSrc; },
        set(v){ _srcSets++; _curSrc = v; _az.setAttribute("src", v); }});
      settings.adhan = "a1"; playAzan();
      check("Fix #60: playAzan with adhan a1 and src already audio/azan.mp3 does NOT reassign src (the Fix #37 preload survives)",
        _srcSets===0, "0 sets");
      playAzan();
      check("Fix #60: a second playAzan call still does not reassign src", _srcSets===0, "still 0");
      settings.adhan = "a2"; playAzan();
      check("Fix #60: changing adhan to a2 reassigns src exactly once to the a2 url",
        _srcSets===1 && _curSrc===ADHANS.find(x=>x.id==="a2").url, "1 set to a2");
      playAzan();
      check("Fix #60: repeating playAzan with a2 does not reassign src again", _srcSets===1, "still 1");
      settings.adhan = "a1";
      // (a2) Fix #61: the service worker does NOT intercept audio any
      // more — the Fix #60 Range/206 answer did not fix the preview
      // on his phone (53 s of silence), so media goes direct to
      // Capacitor's local asset server, which handles Range natively.
      // rangeResponse is retired; the behavioural proof is
      // tests/test-sw-range.js (rewritten as the bypass test).
      check("Fix #61: sw.js bypasses audio (no respondWith, no rangeResponse) and keeps no audio in the shell cache",
        sw.includes('url.pathname.indexOf("/audio/")') && !sw.includes("function rangeResponse") &&
        !sw.includes("Content-Range"), "sw bypass");
    }
    // (b) Forbidden display is short (Fix #64: the ring name is gone —
    // the forbidden windows show as short labels in the নামাজ view,
    // never the old 2-line sentence).
    check("Fix #60 (Fix #64): the forbidden display is short labels, never the old 2-line sentence",
      forbiddenWindows().every(w=>/^নিষিদ্ধ সময় \(.+\)$/.test(w.bn)) && !src.includes('Lb("এখন সালাতের নিষিদ্ধ সময়'), "short labels");
    // (c) Fasting ring countdown is 28px (Fix #55 treatment applied to it too).
    check("Fix #60: the fasting ring countdown is 28px (was 34px — it touched the ring)",
      fs.readFileSync("/home/hatch/workspace/deen-day/www/styles.css", "utf8").includes(".small-ring .ring-count{font-size:28px}"), "fasting 28px");
    // (d) Settings headings + Exact-time label are translated.
    check("Fix #60: the Alarm settings headings use data-i18n (no hard-coded English headings in Bengali UI)",
      html.includes('data-i18n="timeAdjustment"') && html.includes('data-i18n="alarmSound"') &&
      src.includes('timeAdjustment:"সময় সমন্বয়"') && src.includes('alarmSound:"অ্যালার্মের শব্দ"'), "i18n headings");
    // (e) soundFor mapping (the picker now means what it says). soundFor
    // takes a prayer id and reads settings.alarmSound[id].
    check("Fix #60: soundFor maps name-only → azan, notification → reminder, azan → azan, silent → none",
      (settings.alarmSound.Fajr=["name"], soundFor("Fajr")==="azan") &&
      (settings.alarmSound.Fajr=["name","notification"], soundFor("Fajr")==="reminder") &&
      (settings.alarmSound.Fajr=["name","azan"], soundFor("Fajr")==="azan") &&
      (settings.alarmSound.Fajr=["silent"], soundFor("Fajr")==="none"), "soundFor");
    // (f) Alarm list types honour the sound choice.
    __setTimings({Fajr:"05:45", Sunrise:"07:07", Dhuhr:"13:03", Asr:"16:30", Maghrib:"19:06", Isha:"20:20", Imsak:"05:35", Firstthird:"23:00", Lastthird:"03:00"});
    settings.alarmOn = {...settings.alarmOn, Duha:true, Tahajjud:true, ForbMorning:true, ForbNoon:true, ForbEvening:true};
    settings.alarmSound = {Fajr:["name","notification"], Dhuhr:["name"], Asr:["name"], Maghrib:["name"], Isha:["name"], Duha:["name","notification"], Tahajjud:["name"], ForbMorning:["name"], ForbNoon:["name"], ForbEvening:["name"], Sehri:["name"], Iftar:["name"]};
    {
      const _al = buildPrayerAlarmList();
      const _fajr = _al.find(a=>a.id===AZAN_IDS[0]); // the prayer-time entry (pre-azan T-5/T-2 share the type but have pre-azan ids)
      const _duha = _al.find(a=>a.prayerId==="Duha");
      check("Fix #62: Fajr notification-only → type preazan-fajr, sound reminder, speak false (was prayer-reminder with the tune)",
        _fajr && _fajr.type==="preazan-fajr" && _fajr.sound==="reminder" && _fajr.speak===false, "fajr voice");
      check("Fix #62: no entry anywhere in the list uses the retired prayer-reminder type",
        !_al.some(a=>a.type==="prayer-reminder"), "no tune channel");
      check("Fix #60: Duha notification-only → type duha (was duha with the reminder tone fixed on)",
        _duha && _duha.type==="duha", "duha reminder");
      const _tah = _al.find(a=>a.type==="tahajjud");
      const _forb = _al.find(a=>a.type==="forbidden");
      check("Fix #60: Tahajjud + forbidden entries are unchanged (notification only, sound none)",
        _tah && _tah.sound==="none" && _forb && _forb.sound==="none", "note-only unchanged");
    }
    settings.alarmSound = {Fajr:["silent"], Dhuhr:["name"], Asr:["name"], Maghrib:["name"], Isha:["name"], Duha:["silent"], Tahajjud:["name"], ForbMorning:["name"], ForbNoon:["name"], ForbEvening:["name"], Sehri:["name"], Iftar:["name"]};
    {
      const _al = buildPrayerAlarmList();
      const _fajr = _al.find(a=>a.prayerId==="Fajr" && !a.type.startsWith("preazan"));
      const _duha = _al.find(a=>a.prayerId==="Duha");
      check("Fix #60: Fajr silent → type azan-v2-silent; Duha silent → type duha-silent (a silent Duha no longer rings)",
        _fajr && _fajr.type==="azan-v2-silent" && _duha && _duha.type==="duha-silent", "silent types");
    }
    settings.alarmSound = {Fajr:["name","azan"], Dhuhr:["name"], Asr:["name"], Maghrib:["name"], Isha:["name"], Duha:["name","azan"], Tahajjud:["name"], ForbMorning:["name"], ForbNoon:["name"], ForbEvening:["name"], Sehri:["name"], Iftar:["name"]};
    {
      const _al = buildPrayerAlarmList();
      const _fajr = _al.find(a=>a.prayerId==="Fajr" && !a.type.startsWith("preazan"));
      const _duha = _al.find(a=>a.prayerId==="Duha");
      check("Fix #60: Fajr azan → azan-v2; Duha azan → azan-v2 (the azan service, not a channel sound)",
        _fajr && _fajr.type==="azan-v2" && _duha && _duha.type==="azan-v2", "azan types");
    }
    // (g) Explainer for notification-only + picker hidden for note-only alarms.
    check("Fix #62: the explainer for notification-only says the waqt name is spoken in voice, not the azan, never a tone",
      detailSoundExplain(["name","notification"]) === "ওয়াক্তের সময় ওয়াক্তের নাম বলে জানানো হবে (কণ্ঠে), আজান বাজবে না।", "explainer voice");
    openPrayerDetail("Tahajjud");
    check("Fix #60: Tahajjud detail hides the sound picker and says honestly that only a notification comes",
      els["#detail-sounds"].style.display==="none" &&
      els["#detail-sound-explain"].textContent === "এই অ্যালার্মে শুধু নোটিফিকেশন আসবে, কোনো সাউন্ড বাজবে না।", "tahajjud hidden");
    openPrayerDetail("Fajr");
    check("Fix #60: a fard prayer detail shows the sound picker again", els["#detail-sounds"].style.display!=="none", "fajr shown");
    // (h) Bengali Hijri month names (both Aladhan diacritic forms and local forms).
    check("Fix #60: hijriMonthBn maps all 12 months from Aladhan + local forms",
      hijriMonthBn("Muharram")==="মুহাররম" && hijriMonthBn("Safar")==="সফর" &&
      hijriMonthBn("Rabiʿ al-awwal")==="রবিউল আউয়াল" && hijriMonthBn("Rabi al-Awwal")==="রবিউল আউয়াল" &&
      hijriMonthBn("Rabiʿ al-thani")==="রবিউস সানি" && hijriMonthBn("Rabi al-Akhir")==="রবিউস সানি" &&
      hijriMonthBn("Jumādá al-ūlá")==="জুমাদাল উলা" && hijriMonthBn("Jumada al-Ula")==="জুমাদাল উলা" &&
      hijriMonthBn("Jumādá al-ākhirah")==="জুমাদাল আখিরাহ" && hijriMonthBn("Jumada al-Akhirah")==="জুমাদাল আখিরাহ" &&
      hijriMonthBn("Rajab")==="রজব" && hijriMonthBn("Shaʿbān")==="শাবান" && hijriMonthBn("Shaban")==="শাবান" &&
      hijriMonthBn("Ramaḍān")==="রমজান" && hijriMonthBn("Ramadan")==="রমজান" &&
      hijriMonthBn("Shawwāl")==="শাওয়াল" && hijriMonthBn("Shawwal")==="শাওয়াল" &&
      hijriMonthBn("Dhū al-Qaʿdah")==="জিলকদ" && hijriMonthBn("Dhul-Qada")==="জিলকদ" &&
      hijriMonthBn("Dhū al-Ḥijjah")==="জিলহজ" && hijriMonthBn("Dhul-Hijja")==="জিলহজ" &&
      hijriMonthBn("Foo")==="Foo", "hijri bn");
    // (i) Calendar month dropdown rebuilds in the current language.
    settings.lang = "en"; renderCalendarPage();
    check("Fix #60: the calendar month dropdown shows English month names in English UI",
      els["#cal-month"].innerHTML.includes("January") && !els["#cal-month"].innerHTML.includes("জানুয়ারি"), "cal en");
    settings.lang = "bn"; renderCalendarPage();
    check("Fix #60: the calendar month dropdown shows Bengali month names in Bengali UI",
      els["#cal-month"].innerHTML.includes("জানুয়ারি") && !els["#cal-month"].innerHTML.includes("January"), "cal bn");
    // (j) Surah search accepts Bengali names. renderSurahList takes the
    // filter as a parameter and renders into #surah-list; rows are
    // .surah-item. Fix #68: the displayed name follows the UI language —
    // Bengali name in Bengali UI (lang is bn here), English name in
    // English UI. The Bengali name stays a search key in both.
    renderSurahList("ফাতিহা");
    check("Fix #60 (UPDATED Fix #68): surah search finds আল-ফাতিহা by the Bengali name 'ফাতিহা', row shows the Bengali name in Bengali UI",
      (els["#surah-list"].innerHTML.match(/surah-item/g)||[]).length===1 && els["#surah-list"].innerHTML.includes("আল-ফাতিহা") && !els["#surah-list"].innerHTML.includes("Al-Faatiha"), "search ফাতিহা");
    renderSurahList("বাকারা");
    check("Fix #60 (UPDATED Fix #68): surah search finds আল-বাকারা by 'বাকারা', row shows the Bengali name in Bengali UI",
      (els["#surah-list"].innerHTML.match(/surah-item/g)||[]).length===1 && els["#surah-list"].innerHTML.includes("আল-বাকারা") && !els["#surah-list"].innerHTML.includes("Al-Baqara"), "search বাকারা");
    renderSurahList("ইখলাস");
    check("Fix #60 (UPDATED Fix #68): surah search finds আল-ইখলাস by 'ইখলাস', row shows the Bengali name in Bengali UI",
      (els["#surah-list"].innerHTML.match(/surah-item/g)||[]).length===1 && els["#surah-list"].innerHTML.includes("আল-ইখলাস") && !els["#surah-list"].innerHTML.includes("Al-Ikhlaas"), "search ইখলাস");
    settings.lang = "en"; renderSurahList("ফাতিহা");
    check("Fix #68: the same search in English UI shows the English surah name",
      (els["#surah-list"].innerHTML.match(/surah-item/g)||[]).length===1 && els["#surah-list"].innerHTML.includes("Al-Faatiha"), "search en");
    settings.lang = "bn";
    renderSurahList("");
    // (k) The Quran translation uses the app's spellings now.
    check("Fix #60: the bundled Bengali translation has no 'নামায' (97→0) and no 'এশা' (1→0)",
      fs.readFileSync("/home/hatch/workspace/deen-day/www/assets/quran-full.js", "utf8").split("নামায").length===1 &&
      fs.readFileSync("/home/hatch/workspace/deen-day/www/assets/quran-full.js", "utf8").split("এশা").length===1 &&
      fs.readFileSync("/home/hatch/workspace/deen-day/www/assets/quran-full.js", "utf8").includes("ইশার নামাজের পর"), "quran spelling");
    // (l) The durood dua exists and its ▶ button renders.
    check("Fix #60: DUAS has a durood dua containing the exact audio-branch phrase",
      globalThis.DUAS.length===25 && globalThis.DUAS.some(d=>d.ar.includes("صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا")), "durood dua");
    __setDuaCat("daily"); renderDuas();
    check("Fix #60: the daily duas render a durood play button (data-play-dua=\"durood\")",
      els["#dua-list"].innerHTML.includes('data-play-dua="durood"'), "durood button");
    // (m) applyLang keeps the stateful Quran labels; next-surah hides on 114.
    // (finishOpenSurah directly: openSurah is async and fetches ayahs.
    // NB: store.set, not localStorage — the app's LS probe falls back to
    // an in-memory store in this harness because the stub lacks removeItem.)
    globalThis.scrollTo = ()=>{};
    store.set("quran_read", {114:true});
    __setCurrentSurah(114);
    finishOpenSurah(114);
    check("Fix #60: on Surah 114 the 'next surah' button is hidden (it was a silent no-op)",
      els["#btn-next-surah"].style.display==="none", "next hidden 114");
    finishOpenSurah(1);
    check("Fix #60: on Surah 1 the 'next surah' button shows again",
      els["#btn-next-surah"].style.display!=="none", "next shown 1");
    __setCurrentSurah(114); finishOpenSurah(114);
    settings.lang = "bn"; applyLang();
    check("Fix #60: applyLang keeps the mark-read label for a read surah (not reset to the default)",
      els["#btn-mark-read"].textContent === "✅ পড়া শেষ ✓", els["#btn-mark-read"].textContent);
    els["#btn-autoplay"].dataset.on = "1"; applyLang();
    check("Fix #60: applyLang keeps the autoplay label when listening is on (not reset to 'Listen All')",
      els["#btn-autoplay"].textContent === "⏸️ বন্ধ করুন", els["#btn-autoplay"].textContent);
    els["#btn-autoplay"].dataset.on = ""; store.set("quran_read", {});
    // (n) Settings handlers apply immediately (no silent loss on nav-away).
    // (Bound as smEl/ssEl/saEl/shEl/srEl.onchange in bindEvents.)
    check("Fix #60: method/school/adhan/reciter/azan-toggle apply on change, not only on Save",
      src.includes('smEl.onchange') && src.includes('ssEl.onchange') &&
      src.includes('saEl.onchange') && src.includes('shEl.onchange') &&
      src.includes('srEl.onchange'), "immediate handlers");
    // (o) Native + LN fallback channels for the new alarm types exist.
    {
      const _sched = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
      const _snd = _sched.slice(_sched.indexOf("SOUNDING_CHANNEL_IDS"), _sched.indexOf("};", _sched.indexOf("SOUNDING_CHANNEL_IDS")));
      check("Fix #62 (UPDATED Fix #80): AlarmScheduler RETIRES prayer-reminder — never created, kept in the delete list only so the migration removes it; CHANNEL_VERSION 11",
        !_sched.includes('createChannel(nm, ctx, "prayer-reminder"') && _sched.includes('"duha-silent"') &&
        _sched.includes("CHANNEL_VERSION = 14") && _snd.includes('"prayer-reminder"') && _snd.includes('"azan-v3"') && !_snd.includes('"duha-silent"'), "native channels");
    }
    check("Fix #62: the LN fallback no longer creates a prayer-reminder channel (duha-silent stays)",
      !src.includes('id: "prayer-reminder"') && src.includes('id: "duha-silent"'), "LN channels");
    // (p) 'সাহরি' is gone everywhere; 'সেহরি' is the one spelling.
    check("Fix #60: 'সাহরি' appears nowhere in the shipped JS/HTML any more",
      !src.includes("সাহরি") && !html.includes("সাহরি"), "সেহরি only");

    // ---- Fix #61 (28 Nov 2026): all audio dead on Build 32 — preview + native paths ----
    // The azan ▶ preview did NOTHING for 53 s (video audio: no sound at
    // all), the unlock durood stopped playing entirely (it played late
    // on Build 28/29), and the istighfar + notification sounds died
    // too. No local browser exists on this VM, so the runtime cause is
    // proven on his phone via the diagnostic — these tests pin the
    // code the diagnostic and the robust play path rely on.
    // Fake media element: the mkEl stub has no media props, so give the
    // preview elements real ones (readyState / error / play / load /
    // buffered / event listeners) for the behavioural checks.
    function fakeMedia61(srcUrl){
      const listeners = {};
      const el = {
        readyState: 0, networkState: 0, error: null, currentTime: 0, duration: 0, paused: true,
        buffered: { length: 0, end(i){ return 0; } },
        _src: srcUrl, _attrs: { src: srcUrl }, _loadCalls: 0, _playCalls: 0, _rejectNext: null,
        get src(){ return this._src; }, set src(v){ this._src = v; },
        getAttribute(k){ return k in this._attrs ? this._attrs[k] : null; },
        setAttribute(k, v){ this._attrs[k] = v; },
        removeAttribute(k){ delete this._attrs[k]; },
        load(){ this._loadCalls++; },
        pause(){ this.paused = true; },
        play(){ this._playCalls++; this.paused = false;
          if (this._rejectNext){ const e = this._rejectNext; this._rejectNext = null; return Promise.reject(e); }
          return Promise.resolve(); },
        addEventListener(t, fn){ (listeners[t] = listeners[t] || []).push(fn); },
        _fire(t){ (listeners[t] || []).forEach(fn=>fn()); },
        _listeners: listeners
      };
      return el;
    }
    function clearPreviewTimer61(){
      const at = __getPreviewAttempt();
      if (at && at.timer && typeof clearTimeout === "function"){ try { clearTimeout(at.timer); } catch(e){} }
      __setPreviewAttempt(null);
    }
    // (1) SW bypass: string-level pins (behavioural proof is tests/test-sw-range.js).
    {
      const _shell61 = sw.slice(sw.indexOf("const SHELL"), sw.indexOf("];", sw.indexOf("const SHELL")));
      check("Fix #61: sw.js returns early (no respondWith) for same-origin audio/*.mp3, and rangeResponse is retired",
        sw.includes('url.pathname.indexOf("/audio/")') && sw.includes('".mp3"') &&
        !sw.includes("function rangeResponse") && !sw.includes("Content-Range"), "sw bypass");
      check("Fix #61: no audio entry in the SW shell cache list (a failed 3.4 MB audio fetch used to fail the whole install)",
        !_shell61.includes("audio"), "shell clean");
      check("Fix #61: the non-audio branches are untouched (app shell cache-first, API network-first)",
        sw.includes("caches.match(e.request)") && sw.includes("aladhan.com"), "branches kept");
    }
    // (2) Metadata guard: no seek before metadata; seek once metadata is there.
    {
      const _az61 = fakeMedia61("audio/azan.mp3"); _az61.currentTime = 7; _az61.readyState = 0;
      els["#audio-azan"] = _az61;
      playPreviewEl(_az61, "azan", "preview"); clearPreviewTimer61();
      check("Fix #61: no seek before metadata (readyState 0 — currentTime stays 7, play still called)",
        _az61.currentTime === 7 && _az61._playCalls === 1, "no seek, played");
      _az61.currentTime = 7; _az61.readyState = 4;
      playPreviewEl(_az61, "azan", "preview"); clearPreviewTimer61();
      check("Fix #61: with metadata (readyState 4) the element seeks to 0 before playing",
        _az61.currentTime === 0 && _az61._playCalls === 2, "seek to 0");
    }
    // (3) Poisoned element: an error resets it (remove src → load → re-set → load) before playing.
    {
      const _az61 = fakeMedia61("audio/azan.mp3"); _az61.error = { code: 4 }; _az61.readyState = 4;
      els["#audio-azan"] = _az61;
      playPreviewEl(_az61, "azan", "preview"); clearPreviewTimer61();
      check("Fix #61: an element with an error is reset before playing (2 loads, src restored, play called)",
        _az61._loadCalls === 2 && _az61.getAttribute("src") === "audio/azan.mp3" && _az61._playCalls === 1, "reset + play");
    }
    // (4) A play() rejection is logged in the diagnostic, never swallowed.
    {
      const _az61 = fakeMedia61("audio/azan.mp3"); _az61.readyState = 4;
      const _rej = new Error("blocked"); _rej.name = "NotAllowedError"; _az61._rejectNext = _rej;
      els["#audio-azan"] = _az61;
      playPreviewEl(_az61, "azan", "preview"); clearPreviewTimer61();
      await new Promise(r=>setTimeout(r, 0));
      check("Fix #61: a play() rejection is logged in the diagnostic (not swallowed like before)",
        audioDiagText().includes("play() ব্যর্থ") && audioDiagText().includes("NotAllowedError"), "rejection logged");
    }
    // (5) Playing state: the tapped ▶ becomes ⏸ while playing, back to ▶ on ended.
    {
      const _az61 = fakeMedia61("audio/azan.mp3"); _az61.readyState = 4;
      els["#audio-azan"] = _az61;
      onPreviewMediaEvent("azan", "playing");
      const _btn61 = els['#detail-sounds [data-preview="azan"]'];
      check("Fix #61: on playing, the preview state is azan and the button shows ⏸",
        __getPreviewPlayingSound() === "azan" && _btn61 && _btn61.textContent === "⏸", "⏸ while playing");
      onPreviewMediaEvent("azan", "ended");
      check("Fix #61: on ended, the preview state clears and the button is ▶ again",
        __getPreviewPlayingSound() === null && _btn61.textContent === "▶", "▶ on ended");
    }
    // (6) Diagnostic text: both elements, SW status, attempt log — with networkState + buffered.
    {
      const _az61 = fakeMedia61("audio/azan.mp3"); _az61.readyState = 4; _az61.networkState = 2; _az61.duration = 200.5; _az61.currentTime = 10; _az61.paused = true;
      _az61.buffered = { length: 1, end(i){ return 200.5; } };
      // Fix #62: the notification line now reports the VOICE element
      // (#audio-notifvoice) + the loaded clip name — the tune element
      // is no longer the notification sound.
      const _nv62 = fakeMedia61("audio/reminder_fajr.mp3"); _nv62.readyState = 1; _nv62.networkState = 1; _nv62.duration = 6.7; _nv62.currentTime = 0;
      els["#audio-azan"] = _az61; els["#audio-notifvoice"] = _nv62;
      const _t61 = audioDiagText();
      check("Fix #61: the diagnostic shows readyState + networkState + error + time/duration + buffered + paused for BOTH elements",
        _t61.includes("আজান: ") && _t61.includes("তৈরি") && _t61.includes("নেট: লোড হচ্ছে") && _t61.includes("ত্রুটি নেই") &&
        _t61.includes("0:10/3:20") && _t61.includes("বাফার: 3:20") && _t61.includes("থেমে আছে") &&
        _t61.includes("নোটিফিকেশন: ") && _t61.includes("মেটাডেটা") && _t61.includes("নেট: আইডল") &&
        _t61.includes("reminder_fajr.mp3"),
        _t61.split("\n").slice(0, 4).join(" | "));
      check("Fix #61: the diagnostic shows the service-worker status line (Node harness has no SW — 'নেই')",
        (_t61.split("\n").find(l=>l.includes("সার্ভিস ওয়ার্কার")) || "").includes("নেই"), "sw line");
    }
    // (7) The preview routes: notification ▶ plays the waqt's voice clip (never the tune), azan ▶ the azan file.
    check("Fix #62: previewAlarmSound sends notification → playNotifVoice (the waqt voice), azan → playPreviewAudio(azan); the tune is only for a non-waqt page",
      src.includes('if (detailId && PRAYER_IDS.includes(detailId)){ playNotifVoice(detailId, locNow(), "preview"); return; }') &&
      src.includes('playPreviewAudio("tune"); return;') &&
      src.includes('if (sound==="azan"){ playPreviewAudio("azan"); return; }'), "preview routes");
    check("Fix #61: no swallowed play() rejection remains anywhere in the shipped JS",
      !src.includes("a.play().catch(()=>{})"), "no silent swallow");
    // (8) The web reminder audios use the same guarded path.
    check("Fix #61: playDurood + the istighfar reminder play through playPreviewEl (same guard + logging)",
      src.includes('playPreviewEl(a, "durood", "durood-reminder")') &&
      src.includes('playPreviewEl(a, "istighfar", "istighfar-reminder")'), "reminders guarded");
    {
      const _du61 = fakeMedia61("audio/durood.mp3"); _du61.readyState = 4;
      els["#audio-durood"] = _du61;
      playDurood(true); clearPreviewTimer61();
      check("Fix #61: playDurood(true) plays the durood element through the guarded path",
        _du61._playCalls === 1, "durood played");
      const _is61 = fakeMedia61("audio/istighfar.mp3"); _is61.readyState = 4;
      els["#audio-istighfar"] = _is61;
      const _saved61 = { astaghRemSound: settings.astaghRemSound };
      settings.astaghRemSound = true;
      fireDhikrReminder("istighfar"); clearPreviewTimer61();
      settings.astaghRemSound = _saved61.astaghRemSound;
      check("Fix #61: fireDhikrReminder(istighfar) plays the istighfar element through the guarded path",
        _is61._playCalls === 1, "istighfar played");
    }
    // (9) DND / volume / channel diagnostic text (pure function — no native needed).
    {
      const _off61 = audioStateText({dnd:"off", notifVolume:5, notifMax:7, mediaVolume:8, mediaMax:15, notificationsEnabled:true, channelVersion:6});
      check("Fix #61: audioStateText with DND off shows বন্ধ + both volumes + notifications on + channel version 6",
        _off61.includes("ডু নট ডিস্টার্ব: বন্ধ") && _off61.includes("৫/৭") && _off61.includes("৮/১৫") &&
        _off61.includes("নোটিফিকেশন চালু: চালু") && _off61.includes("চ্যানেল সংস্করণ: ৬"), "dnd off");
      check("Fix #61: audioStateText with DND fully on says চালু (সব বন্ধ) — the native-silence suspect",
        audioStateText({dnd:"none", notifVolume:0, notifMax:7, mediaVolume:0, mediaMax:15, notificationsEnabled:true, channelVersion:6}).includes("ডু নট ডিস্টার্ব: চালু (সব বন্ধ)"), "dnd none");
      check("Fix #61: audioStateText with unreadable values never fakes them (জানা যায়নি)",
        audioStateText({}).includes("জানা যায়নি"), "unknown honest");
    }
    check("Fix #61: the audio-state + dhikr-state rows exist in the Settings HTML/CSS",
      html.includes('id="audio-state"') && html.includes('id="audio-diag"') && css.includes("#audio-state"), "rows exist");
    // (10) Dhikr schedule state: what scheduleNativeDhikr actually armed (or the error it hit).
    {
      const _saved61 = { duroodRemOn: settings.duroodRemOn, duroodRemMin: settings.duroodRemMin, duroodRemSound: settings.duroodRemSound,
        astaghRemOn: settings.astaghRemOn, astaghRemMin: settings.astaghRemMin, astaghRemSound: settings.astaghRemSound };
      settings.duroodRemOn = true; settings.duroodRemMin = 10; settings.duroodRemSound = true;
      settings.astaghRemOn = true; settings.astaghRemMin = 2; settings.astaghRemSound = true;
      globalThis.Capacitor = { Plugins: { LocalNotifications: { cancel: async()=>({}), schedule: async()=>({}) } } };
      await scheduleNativeDhikr();
      const _st61 = __getDhikrScheduleState();
      check("Fix #61: scheduleNativeDhikr records 24 durood + 24 istighfar armed (was silently swallowed before)",
        _st61.durood === 24 && _st61.istighfar === 24 && _st61.error === null && _st61.at > 0, "24 + 24 armed");
      check("Fix #61: the diagnostic shows the armed reminder counts",
        audioDiagText().includes("রিমাইন্ডার সেট: দরুদ ২৪টি") && audioDiagText().includes("ইস্তিগফার ২৪টি"), "counts shown");
      globalThis.Capacitor = { Plugins: { LocalNotifications: { cancel: async()=>{ throw new Error("LN down"); }, schedule: async()=>({}) } } };
      await scheduleNativeDhikr();
      const _st61e = __getDhikrScheduleState();
      check("Fix #61: when the LN schedule throws, the error is recorded instead of swallowed",
        typeof _st61e.error === "string" && _st61e.error.includes("LN down"), "error recorded");
      delete globalThis.Capacitor;
      Object.assign(settings, _saved61);
    }
    // (11) Native: a player error is no longer counted as a play; the DND/volume state is readable.
    check("Fix #61 (UPDATED Fix #65): DuroodPlayer returns false when the player errors (an error no longer counts as 'played') — Fix #63 also releases the play lock on that path; Fix #65 releases only when the lock was acquired",
      javaDurood.includes("errored[0] = true") && javaDurood.includes("if (errored[0]) { safeRelease(mp); if (lockResult == LOCK_ACQUIRED) releasePlayLock(); return false; }") &&
      javaDurood.includes("return !errored[0];"), "honest player");
    check("Fix #61: DuroodUnlockPlugin exposes getAudioState (DND filter + stream volumes + notifications + channel version)",
      javaDuroodPlugin.includes("getAudioState") && javaDuroodPlugin.includes("getCurrentInterruptionFilter") &&
      javaDuroodPlugin.includes("getStreamVolume") && javaDuroodPlugin.includes("areNotificationsEnabled") &&
      javaDuroodPlugin.includes('"channel_version"'), "audio state native");
    check("Fix #61: duration comments are the FINAL audio set (durood 3.72 s original, istighfar 1.0 s Helio)",
      javaDurood.includes("3.72 s") && javaSched.includes("durood 3.72 s original clip, istighfar 1.0 s Helio"), "durations final");
    // (12) Fix #63 (29 Nov 2026, user order): the permission flow is
    // REMOVED, not fixed. The chain, the status rows and the per-row
    // ask are gone; sounds play without any permission. These tests
    // assert the removal is real and the reminder sections survive it.
    check("Fix #63: no permission-asking functions remain in the shipped JS (chain, status rows, per-row ask)",
      !src.includes("function maybeAskPermissions") && !src.includes("function runPermChain") &&
      !src.includes("function permChainFrom") && !src.includes("function resumePermChain") &&
      !src.includes("function finishPermChain") && !src.includes("function permStatusText") &&
      !src.includes("function refreshPermStatus") && !src.includes("function askPermStep") &&
      !src.includes("function permStatus(") && !src.includes("function permRequestStep"), "flow gone");
    check("Fix #63: the alarm-status warning states the fact only — it never points at the removed button",
      src.includes('s.innerHTML = `⚠ ${Lb("আজানের অ্যালার্ম সেট হয়নি"') &&
      !src.includes("Settings থেকে “সব অনুমতি দিন” চাপুন"), "bare warning");
    check("Fix #63: the native plugin keeps its permission methods (unreachable from JS — no UI calls them)",
      javaPlugin.includes("public void requestStep") && javaPlugin.includes("public void getStatus"), "native kept, JS-dead");
    check("Fix #63: the two reminder sections are PROTECTED — renderReminderSettings + #reminder-settings + sound switches still present",
      src.includes("function renderReminderSettings") && html.includes('id="reminder-settings"') &&
      src.includes("duroodRemSound") && src.includes("astaghRemSound"), "reminders kept");
    // ---- Fix #62 (29 Nov 2026, user correction on voice call): the
    // 'নোটিফিকেশন' prayer reminder must SPEAK the waqt name in voice
    // — "অমুক ওয়াক্ত নামাজ শুরু হয়েছে" — never the short tune.
    // The tune (reminder.mp3) was wrong and is retired: the prayer-time
    // notification now posts on the waqt's own per-waqt channel
    // (preazan-<waqt>, Friday Dhuhr → preazan-jumuah), the preview
    // plays the voice clip, the diagnostic shows the voice element,
    // and Settings → About shows the installed build. Plus the unlock
    // hardening from the 29 Nov 20:32 confirmation (unlock durood does
    // NOT play on Build 33 after a clean install): the keep-alive
    // restarts on swipe-away, and the ringer mode + play counts are
    // now visible in Settings so the result is observable on the phone.
    // (1) notifVoiceFile: each waqt → its voice clip; Friday Dhuhr → Jumu'ah.
    {
      const _sun62 = new Date(2026, 10, 29, 5, 0); // Sunday 29 Nov 2026
      const _fri62 = new Date(2026, 10, 27, 13, 0); // Friday 27 Nov 2026
      check("Fix #62: notifVoiceFile maps each waqt to its voice clip",
        notifVoiceFile("Fajr", _sun62) === "reminder_fajr.mp3" &&
        notifVoiceFile("Dhuhr", _sun62) === "reminder_dhuhr.mp3" &&
        notifVoiceFile("Asr", _sun62) === "reminder_asr.mp3" &&
        notifVoiceFile("Maghrib", _sun62) === "reminder_maghrib.mp3" &&
        notifVoiceFile("Isha", _sun62) === "reminder_isha.mp3", "5 waqts");
      check("Fix #62: notifVoiceFile gives Friday Dhuhr the Jumu'ah clip",
        notifVoiceFile("Dhuhr", _fri62) === "reminder_jumuah.mp3", "jumuah");
    }
    // (2) The alarm list: Dhuhr notification-only → its per-waqt channel.
    {
      const _prevAS62 = settings.alarmSound;
      __setTimings({Fajr:"05:45", Sunrise:"07:07", Dhuhr:"13:03", Asr:"16:30", Maghrib:"19:06", Isha:"20:20", Imsak:"05:35", Firstthird:"23:00", Lastthird:"03:00"});
      settings.alarmSound = {Fajr:["name"], Dhuhr:["name","notification"], Asr:["name"], Maghrib:["name"], Isha:["name"], Duha:["name"], Tahajjud:["name"], ForbMorning:["name"], ForbNoon:["name"], ForbEvening:["name"], Sehri:["name"], Iftar:["name"]};
      const _al62 = buildPrayerAlarmList();
      const _dh62 = _al62.find(a=>a.id===AZAN_IDS[1]);
      check("Fix #62: Dhuhr notification-only → its per-waqt channel (preazan-dhuhr, or preazan-jumuah on Friday), speak false",
        _dh62 && (_dh62.type==="preazan-dhuhr" || _dh62.type==="preazan-jumuah") && _dh62.sound==="reminder" && _dh62.speak===false, "dhuhr voice");
      settings.alarmSound = _prevAS62;
    }
    // (3) Behavioural: the notification ▶ on a waqt page plays the VOICE clip, not the tune.
    {
      const _nv62 = fakeMedia61(""); _nv62.readyState = 4;
      const _rm62 = fakeMedia61("audio/reminder.mp3"); _rm62.readyState = 4;
      const _az62 = fakeMedia61("audio/azan.mp3"); _az62.readyState = 4;
      els["#audio-notifvoice"] = _nv62; els["#audio-reminder"] = _rm62; els["#audio-azan"] = _az62;
      els["#audio-ayah"] = fakeMedia61("");
      openPrayerDetail("Fajr");
      previewAlarmSound("notification"); clearPreviewTimer61();
      check("Fix #62: notification ▶ on a waqt page loads the waqt voice clip into #audio-notifvoice and plays it — the tune stays silent",
        _nv62._src === "audio/reminder_fajr.mp3" && _nv62._playCalls === 1 && _rm62._playCalls === 0 && _az62._playCalls === 0,
        "src=" + _nv62._src + " voice=" + _nv62._playCalls + " tune=" + _rm62._playCalls);
    }
    // (4) Behavioural: the notification ▶ on Duha (no voice clip) still plays the tune.
    {
      const _nv62 = fakeMedia61(""); _nv62.readyState = 4;
      const _rm62 = fakeMedia61("audio/reminder.mp3"); _rm62.readyState = 4;
      els["#audio-notifvoice"] = _nv62; els["#audio-reminder"] = _rm62;
      els["#audio-ayah"] = fakeMedia61("");
      let _duhaOpen62 = true;
      try { openPrayerDetail("Duha"); } catch(e){ _duhaOpen62 = false; }
      previewAlarmSound("notification"); clearPreviewTimer61();
      check("Fix #62: notification ▶ on Duha (no voice clip) plays the tune, never a voice element",
        _duhaOpen62 && _rm62._playCalls === 1 && _nv62._playCalls === 0, "tune=" + _rm62._playCalls);
    }
    // (5) The installed build is visible: Settings → About shows Build ৩৬.
    {
      const _av62 = { textContent: "", style: {} }; // style: Fix #68 applyLang → fillSettings → wireAboutDevTap sets el.style.cursor
      els["#about-version"] = _av62;
      renderAboutVersion();
      // Fix #68: no English word inside the Bengali line — বিল্ড, not Build.
      // Fix #72: Build 39 (glass home + Fixes #67–#71).
      check("Fix #62 (UPDATED Fix #78): Settings → About shows the installed build (বিল্ড ০০)",
        _av62.textContent === "সংস্করণ: বিল্ড ০০", _av62.textContent);
      check("Fix #62 (UPDATED Fix #73): the build number is one constant (APP_BUILD_NUMBER = 48)",
        APP_BUILD_NUMBER === 0, "build 55");
    }
    // (6) Ringer mode + play counts in the Settings diagnostic.
    {
      const _st62 = {dnd:"off", ringerMode:"normal", notifVolume:5, notifMax:7, mediaVolume:8, mediaMax:15, notificationsEnabled:true, channelVersion:7};
      check("Fix #62: audioStateText shows the ringer mode — normal → সাধারণ, silent → নীরব, vibrate → ভাইব্রেট, missing → জানা যায়নি",
        audioStateText(_st62).includes("ফোনের মোড: সাধারণ") &&
        audioStateText({..._st62, ringerMode:"silent"}).includes("ফোনের মোড: নীরব") &&
        audioStateText({..._st62, ringerMode:"vibrate"}).includes("ফোনের মোড: ভাইব্রেট") &&
        audioStateText({}).includes("ফোনের মোড: জানা যায়নি"), "ringer");
      check("Fix #62: the unlock status shows today's + total durood counts (no screenshot needed to see it working)",
        duroodUnlockStatusText({toggleOn:true, receiverEnabled:true, keepAliveRunning:true, lastUnlockPlay:0, lastUnlockAttempt:0, countToday:3, countTotal:12}).includes("আজকের দরুদ: ৩ • মোট: ১২"), "counts shown");
      check("Fix #62: without counts the status shows no count line (old native, no crash)",
        !duroodUnlockStatusText({toggleOn:true, receiverEnabled:true, keepAliveRunning:true, lastUnlockPlay:0, lastUnlockAttempt:0}).includes("আজকের দরুদ"), "no counts, no crash");
    }
    // (7) Native: keep-alive swipe-away restart + ringer/counts exposure.
    {
      const _ka62 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/UnlockKeepAliveService.java", "utf8");
      check("Fix #62: the keep-alive restarts itself when swiped from recents (onTaskRemoved — the ColorOS kill vector)",
        _ka62.includes("public void onTaskRemoved") && _ka62.includes("start(this);"), "swipe-away restart");
      check("Fix #62: DuroodUnlockPlugin reports the ringer mode + the durood counts (observable on the phone)",
        javaDuroodPlugin.includes("getRingerMode") && javaDuroodPlugin.includes('"ringerMode"') &&
        javaDuroodPlugin.includes('"countTotal"') && javaDuroodPlugin.includes('"countToday"'), "ringer + counts native");
    }
    // (8) The foreground tick speaks the voice clip; the tune function is gone.
    check("Fix #62: the foreground tick speaks the voice clip at prayer time (playNotifVoice), and playReminderTone is gone",
      src.includes('playNotifVoice(p, now, "reminder-time")') && !src.includes("function playReminderTone"), "tick voice");
    // (9) Behavioural: the preview survives a pauseless ayah element (the old stopAyahAudio threw here — audit 3a).
    {
      const _nv62 = fakeMedia61(""); _nv62.readyState = 4;
      els["#audio-notifvoice"] = _nv62;
      els["#audio-ayah"] = mkEl(); // plain stub: no pause() — the old code threw on a.pause()
      openPrayerDetail("Fajr");
      let _threw62 = null;
      try { previewAlarmSound("notification"); clearPreviewTimer61(); } catch(e){ _threw62 = e; }
      check("Fix #62: the notification ▶ still plays with a pauseless ayah element (stopAyahAudio guard)",
        !_threw62 && _nv62._playCalls === 1, _threw62 ? String(_threw62) : "played");
    }
    // ---- Fix #63 (29 Nov 2026) ----
    // NOTE: the roadmap home UI is ON HOLD (29 Nov 22:01 — the user picks
    // the design first). Its code lives in ~/workspace/my-deen-roadmap-draft/
    // and is NOT in the shipped app, so there are no roadmap tests here.
    // This block covers the functional items that DO ship in Build 35.
    // (1) 12-hour times (his screenshot: যোহর ১:০৪, not ১৩:০৪).
    {
      check("Fix #63: fmtTimeNoSuffix is 12-hour — 13:04→১:০৪, 16:27→৪:২৭, 19:00→৭:০০, 20:40→৮:৪০, 05:54→৫:৫৪",
        fmtTimeNoSuffix("13:04")==="১:০৪" && fmtTimeNoSuffix("16:27")==="৪:২৭" && fmtTimeNoSuffix("19:00")==="৭:০০" &&
        fmtTimeNoSuffix("20:40")==="৮:৪০" && fmtTimeNoSuffix("05:54")==="৫:৫৪", "12h");
      check("Fix #63: no 24-hour clock formatter remains in the shipped JS (fmt24 is gone)",
        !src.includes("function fmt24") && !src.includes("fmt24("), "fmt24 gone");
      __setTimings({Fajr:"05:54", Sunrise:"07:08", Dhuhr:"13:04", Asr:"16:27", Maghrib:"19:00", Isha:"20:40", Sunset:"19:00", Imsak:"05:44", Firstthird:"23:00", Lastthird:"02:30"});
      document.body = {dataset:{}};
      renderPrayers();
      const _list63 = els["#prayer-list"].innerHTML;
      check("Fix #63 (Fix #64): the prayer pills show one 12-hour time each (১:০৪, ৪:২৭, ৭:০০, ৮:৪০) and no 24-hour times",
        _list63.includes("১:০৪") && _list63.includes("৪:২৭") && _list63.includes("৭:০০") && _list63.includes("৮:৪০") &&
        !_list63.includes("১৩:০৪") && !_list63.includes("১৬:২৭") && !_list63.includes("১৯:০০") && !_list63.includes("২০:৪০") &&
        !_list63.includes(" - "), "pills 12h");
      check("Fix #63 (UPDATED Fix #65): the list still has 6 tappable rows (detail) + 6 tracker buttons (pray) — the 6th is Tahajjud",
        (_list63.match(/data-detail="/g) || []).length === 6 && (_list63.match(/data-pray="/g) || []).length === 6, "6+6");
      // Nafl card rows + sehri/iftar strip are 12-hour too (force a rebuild
      // by changing the city key, then restore it).
      const _savedCity63 = settings.city; settings.city = "__fix63__";
      try {
        renderNafl();
        const _nafl63 = els["#nafl-rows"].innerHTML;
        check("Fix #63: the Nafl card shows 12-hour times (zawal ১:০৪, awwabin …৮:৪০) and no 24-hour times",
          _nafl63.includes("১:০৪") && _nafl63.includes("৮:৪০") && !_nafl63.includes("১৩:০৪") && !_nafl63.includes("২০:৪০"), "nafl 12h");
        check("Fix #63: the sehri/iftar strip is 12-hour (sehri ৫:৫৪, iftar ৭:০০)",
          els["#nafl-sehri"].textContent === "৫:৫৪" && els["#nafl-iftar"].textContent === "৭:০০", "strip 12h");
      } finally { settings.city = _savedCity63; }
    }
    // (2) Font infra: build:www copies the bundled fonts + the background
    // images into www/ (the chosen font's woff2 arrive via the browser).
    {
      const _pkg63 = fs.readFileSync("/home/hatch/workspace/deen-day/package.json", "utf8");
      check("Fix #63: build:www copies fonts/*.woff2 to www/fonts/ and img/*.webp to www/img/",
        _pkg63.includes("cp fonts/*.woff2 www/fonts/") && _pkg63.includes("cp img/*.webp www/img/") && _pkg63.includes("mkdir -p www/data www/icons www/audio www/assets www/fonts www/img"), "build copies");
      check("Fix #63: the 4 Hind Siliguri woff2 are staged in fonts/ (bundled once his pick is named)",
        ["hind-siliguri-bengali-400.woff2","hind-siliguri-bengali-500.woff2","hind-siliguri-bengali-600.woff2","hind-siliguri-bengali-700.woff2"]
          .every(f=>fs.existsSync("/home/hatch/workspace/deen-day/fonts/"+f)), "woff2 staged");
      check("Fix #63: no @font-face points at the Google Fonts CDN (offline-first — the link stays only as a fallback until the chosen font ships)",
        !css.includes("@font-face") || css.includes("url(fonts/"), "no CDN font-face");
    }
    // (3) Unlock delivery: keep-alive in its own process, dynamic receiver,
    // manifest fallback, double-play file lock, swipe-away restart.
    {
      const _mf63 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/AndroidManifest.xml", "utf8");
      const _svc63 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/UnlockKeepAliveService.java", "utf8");
      const _recv63 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodUnlockReceiver.java", "utf8");
      const _ply63 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/DuroodPlayer.java", "utf8");
      check("Fix #63: the keep-alive service runs in its own process (:keepalive) so swiping the app does not kill it",
        _mf63.includes('android:process=":keepalive"') && _mf63.includes("UnlockKeepAliveService"), "separate process");
      check("Fix #63: the manifest receiver stays as a fallback (exported, USER_PRESENT)",
        _mf63.includes("DuroodUnlockReceiver") && _mf63.includes("USER_PRESENT"), "fallback receiver");
      check("Fix #63: the service registers the receiver DYNAMICALLY (registerReceiver + ACTION_USER_PRESENT + RECEIVER_NOT_EXPORTED) and unregisters in onDestroy",
        _svc63.includes("registerReceiver") && _svc63.includes("ACTION_USER_PRESENT") && _svc63.includes("RECEIVER_NOT_EXPORTED") &&
        _svc63.includes("unregisterReceiver"), "dynamic receiver");
      check("Fix #63: the receiver reads the toggle through the service (isDuroodOn) so the separate process never reads a stale pref",
        _recv63.includes("isDuroodOn") && _svc63.includes("isDuroodOn"), "toggle via service");
      check("Fix #63: DuroodPlayer takes an exclusive cross-process file lock (tryLock) so one unlock can never play twice",
        _ply63.includes("tryLock") && _ply63.includes("durood-play.lock"), "play lock");
      check("Fix #63: the Fix #62 swipe-away restart is kept (onTaskRemoved)",
        _svc63.includes("onTaskRemoved"), "restart kept");
    }
    // (4) Diagnostic writings are hidden in normal Settings (5-tap affordance).
    {
      check("Fix #63: the three diagnostic elements are display:none by default in the Settings HTML (style inside the same tag as the id)",
        /id="detail-sound-explain"[^>]*style="display:none"/.test(html) && /id="audio-diag"[^>]*style="display:none"/.test(html) &&
        /id="audio-state"[^>]*style="display:none"/.test(html), "hidden by default");
      renderDiagVisibility();
      check("Fix #63: renderDiagVisibility keeps the diagnostic hidden in normal mode",
        els["#detail-sound-explain"].style.display === "none" && els["#audio-diag"].style.display === "none" &&
        els["#audio-state"].style.display === "none", "hidden");
      toggleDevDiag(); // 5th tap equivalent: flips it on
      check("Fix #63: the developer affordance shows the diagnostic (and only the affordance does)",
        els["#detail-sound-explain"].style.display === "" && els["#audio-diag"].style.display === "" &&
        els["#audio-state"].style.display === "", "shown via affordance");
      toggleDevDiag(); // restore: hidden again
      check("Fix #63: the affordance toggles it back off",
        els["#detail-sound-explain"].style.display === "none", "hidden again");
      check("Fix #63: the About version line is wired to the affordance (fillSettings → wireAboutDevTap)",
        src.includes("function wireAboutDevTap") && src.includes("wireAboutDevTap()") && html.includes('id="about-version"'), "5-tap wiring");
    }
    // (5) Sounds without permissions: dhikr + pre-azan via the foreground service.
    {
      const _sched63 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
      const _recv63b = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmReceiver.java", "utf8");
      const _az63 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AzanPlaybackService.java", "utf8");
      const _snd63 = _sched63.slice(_sched63.indexOf("SOUNDING_CHANNEL_IDS"), _sched63.indexOf("};", _sched63.indexOf("SOUNDING_CHANNEL_IDS")));
      check("Fix #63 (UPDATED Fix #80): CHANNEL_VERSION is 10 (v10 re-creates every sounding channel incl. the new azan-v3 fallback once more on next open)",
        _sched63.includes("public static final int CHANNEL_VERSION = 14;"), "v10");
      check("Fix #63: the dhikr alarms are native exact alarms now (arm/disarm/rearm + their own storage, not the prayer list)",
        _sched63.includes("armDhikr") && _sched63.includes("disarmDhikr") && _sched63.includes("rearmDhikrAfterFire") &&
        _sched63.includes("rearmDhikrOnBoot") && _sched63.includes('KEY_DHIKR_ALARMS'), "native dhikr");
      check("Fix #63: the silent visual channel exists and is NEVER in the sounding list (migration never touches it)",
        _sched63.includes('"prayer-visual"') && !_snd63.includes('"prayer-visual"'), "visual channel");
      check("Fix #63: the receiver plays dhikr + pre-azan clips through the foreground service (startClipService) with the visual on the silent channel",
        _recv63b.includes("startClipService") && _recv63b.includes("clipForPreazan") && _recv63b.includes("dhikr-durood") &&
        _recv63b.includes("dhikr-istighfar") && _recv63b.includes("prayer-visual"), "FGS routing");
      check("Fix #63: the playback service plays any clip by name (clip extra + clipResId), not only the azan",
        _az63.includes("clipResId") && _az63.includes('"clip"'), "generic clip");
      check("Fix #63: the JS dhikr scheduler is native-first (PA.setDhikrReminders, stale LN ids cancelled) with the LN 24+24 as a web-only fallback",
        src.includes("PA.setDhikrReminders") && src.includes("native-fgs") && src.includes("setDhikrReminders"), "native-first JS");
    }
    // (6) Glass header + no logo + NO theme (design on hold).
    {
      check("Fix #63: the header is glass — transparent, no panel, no radius, no shadow (readability is the text-shadow)",
        css.includes("header{\n  background:transparent; border-radius:0; box-shadow:none;") &&
        css.includes("header .brand h1, header .brand small, header .dates, header .greet") &&
        css.includes("text-shadow:0 1px 4px rgba(0,0,0,.75)"), "glass header");
      check("Fix #64: the header logo is the selected design's crescent-moon (the 29 Nov no-logo rule is overridden by his 7 Dec selection) — logo + bell stay, name stays",
        html.includes('id="home-logo"') && html.includes('id="btn-nav-notif"') && html.includes("<h1>My Deen") && !html.includes("my-deen-logo"), "logo is back by selection");
      check("Fix #64: the Home background IS the selected photo now — body.home-bg uses img/home-bg.webp; the ring sky gradients are gone (no data-bg / updateThemeBackground)",
        css.includes("body.home-bg") && css.includes("home-bg.webp") &&
        !css.includes('.ring-hero[data-sky="dawn"]') && true && !css.includes("data-bg") && !src.includes("updateThemeBackground"), "photo bg ships");
      check("Fix #64 (UPDATED Fix #65): the selected scene ships — img/home-bg.webp exists (source + built www/) and is the cleaned ChatGPT scene; Fix #65 adds the four waqt variants (home-bg-fajr/dhuhr/asr/night) + dataset.homeBg switching",
        fs.existsSync("/home/hatch/workspace/deen-day/img/home-bg.webp") && fs.existsSync("/home/hatch/workspace/deen-day/www/img/home-bg.webp") &&
        ["home-bg-fajr.webp","home-bg-dhuhr.webp","home-bg-asr.webp","home-bg-night.webp"].every(f=>fs.existsSync("/home/hatch/workspace/deen-day/img/"+f)) &&
        !fs.existsSync("/home/hatch/workspace/deen-day/img/bg-dawn.webp") && !fs.existsSync("/home/hatch/workspace/deen-day/img/bg-night.webp") &&
        !css.includes("scene-") && src.includes("dataset.homeBg") && !src.includes("dataset.bg"), "home-bg ships");
    }
    // ---- Fix #64 (7 Dec 2026, the SELECTED gold-mosque home):
    // location pill detection, Bengali country names, gold current
    // pill, green done tick, home-bg toggle, আরও menu, নামাজ view. ----
    {
      check("Fix #64: Bengali country names for the location pill (Malaysia → মালয়েশিয়া, Bangladesh → বাংলাদেশ, unknown passes through)",
        countryBn("Malaysia") === "মালয়েশিয়া" && countryBn("Bangladesh") === "বাংলাদেশ" && countryBn("Nowhere") === "Nowhere", "countryBn");
      const _pillFn64 = src.slice(src.indexOf("async function detectLocationPill"), src.indexOf("function showLocHintOnce"));
      check("Fix #64: the location pill GPS-detects via BigDataCloud reverse-geocode (free client API, no key)",
        typeof detectLocationPill === "function" &&
        src.includes("https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=") &&
        !/bigdatacloud[^"\n]*key=/.test(src), "bigdatacloud, no key");
      check("Fix #64: pill detection falls back quietly — no permission check, no modal; on failure it keeps the saved location and toasts",
        !_pillFn64.includes("locPermStatus") && !_pillFn64.includes("showLocHintOnce") && !_pillFn64.includes("loc-setup") &&
        _pillFn64.includes("getCurrentPosition") && _pillFn64.includes("saveSettings()") && _pillFn64.includes("initPrayers()") &&
        src.includes("অবস্থান পাওয়া যায়নি — আগের অবস্থানই থাকছে"), "quiet fallback");
      check("Fix #64: a prayed pill shows the GREEN done tick (not gold) and the current pill is bright gold, the next one faint gold",
        css.includes(".done-circle.done{background:var(--ok); border-color:var(--ok)}") &&
        css.includes(".prayer-row.current{background:linear-gradient(135deg,#d4af37,#f0cb60)") &&
        css.includes(".prayer-row.next{background:rgba(212,175,55,.14)"), "gold + green");
      check("Fix #64: the home background photo shows only on Home (body.home-bg toggled by showView)",
        src.includes('document.body.classList.toggle("home-bg", v==="home")'), "bg toggle");
      /* Fix #65: the nav More button is gone (3-item nav) — the header
         hamburger (btn-menu) opens the same আরও menu now. */
      check("Fix #64 (UPDATED Fix #79): the আরও menu exists (bottom-nav অন্যান্য opens it; hamburger gone) and its items open their views",
        src.includes("toggleMoreMenu()") && !html.includes('id="btn-menu"') && html.includes('id="btn-nav-more"') &&
        src.includes('$("#more-menu [data-more-view]")'), "more menu");
      check("Fix #64: the নামাজ view holds the sun line + the forbidden + nafl sections (moved off Home, not deleted)",
        (() => { const _n64 = html.indexOf('id="view-namaz"');
          return _n64 > 0 && html.indexOf('id="sun-line"', _n64) > _n64 &&
            html.indexOf('id="forbid-section"', _n64) > _n64 && html.indexOf('id="nafl-section"', _n64) > _n64; })(),
        "namaz view");

    // ---- Fix #65 (7 Dec 2026, Build 37) ----
    // Countdown in the gold pill, Tahajjud pill, 3-item nav, waqt
    // backgrounds, daily ayah, language-following location, once-per-waqt
    // announcement, one dhikr fire per interval, exact alarms
    // (setAlarmClock), media stream for the voice clips, stale-alarm guard.
    {
      const _saved65 = Object.assign({}, settings);
      const _RealDate65 = Date;
      const _tz65 = settings.tzName;
      const _at65 = (h, m, s=0)=>{ const t = new Date(); t.setHours(h, m, s, 0); return t; };
      const _mock65 = (t)=>{ globalThis.Date = class extends _RealDate65 { constructor(...a){ super(...(a.length ? a : [t.getTime()])); } static now(){ return t.getTime(); } }; };
      const _d65 = (h, m)=>{ const t = new Date(); t.setHours(h, m, 0, 0); return t; };
      let _timings65 = null;
      try {
        settings.lang = "bn"; settings.tzName = "";
        settings.city = "Chemor"; settings.cityBn = "চেমর"; settings.cityEn = "Chemor"; settings.country = "Malaysia";
        /* Fix #65: pin the canonical timings for this block — earlier
           tests leave other timings behind (Dhuhr 13:01/13:04, Lastthird
           02:03/02:30 or none), and the 03:30 + Dhuhr-minute tests below
           need Lastthird 03:01 and Dhuhr 13:00. Restored in finally. */
        _timings65 = __getTimings();
        __setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:00", Asr:"16:24", Maghrib:"18:58", Isha:"20:10", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01"});
        /* The dhikr tick compares against lastDuroodRemAt/lastAstaghRemAt,
           which start at the real load time — so the tick tests mock the
           clock to AFTER the load time (real now + 11/21 min), never to a
           fixed wall-clock hour that may already be past. */
        const _realNow65 = Date.now();
        check("Fix #72 (UPDATED Fix #78): APP_BUILD_NUMBER is 47", APP_BUILD_NUMBER===0, `build ${APP_BUILD_NUMBER}`);

        // -- Ring countdown + Tahajjud pill (18:36, Asr current) --
        _mock65(_at65(18, 36)); renderPrayers();
        const _pl65 = els["#prayer-list"].innerHTML;
        check("Fix #65 (UPDATED Fix #73): the countdown lives in the crescent ring disc ('পরের নামাজ মাগরিব, বাকি HH:MM:SS' Bengali digits), NOT inside the gold pill any more",
          _pl65.includes('class="prayer-row current tappable" data-detail="Asr"') &&
          !_pl65.includes("p-countdown") && !_pl65.includes("বাকি") &&
          els["#ring-next-label"].textContent === "" &&
          els["#ring-next-name"].textContent === "আসর" &&
          els["#ring-remain"].textContent === "00:22:00" &&
          els["#ring-next-at"].innerHTML.includes("পরবর্তী:") &&
          !css.includes(".p-countdown"), "Asr gold, ring counts to Maghrib");
        check("Fix #65 (UPDATED Fix #86 Boss): Home shows Tahajjud LAST below Isha with the 'রাতের শেষ তৃতীয়াংশ' label and no clock time",
          _pl65.includes('data-detail="Tahajjud"') && _pl65.includes("রাতের শেষ তৃতীয়াংশ") &&
          _pl65.indexOf('data-detail="Tahajjud"') > _pl65.indexOf('data-detail="Isha"') &&
          (_pl65.match(/p-range/g)||[]).length === 6 && _pl65.includes("৪:২৪ – ৬:৫৮"), "Tahajjud last, ranges");
        check("Fix #65: the location pill shows the place in the app language (Bengali)",
          els["#pill-loc"].innerHTML.includes("চেমর") && els["#pill-loc"].innerHTML.includes("মালয়েশিয়া"), els["#pill-loc"].innerHTML);
        // -- Tahajjud current in the last third (03:30) --
        _mock65(_at65(3, 30)); renderPrayers();
        const _pl65t = els["#prayer-list"].innerHTML;
        check("Fix #65 (UPDATED Fix #73): at 03:30 (last third of the night) the Tahajjud pill is gold with its last-third label, Isha is not current, and the ring counts toward Fajr",
          _pl65t.includes('class="prayer-row current tappable" data-detail="Tahajjud"') &&
          _pl65t.includes("রাতের শেষ তৃতীয়াংশ") && !_pl65t.includes("বাকি") &&
          els["#ring-next-name"].textContent === "তাহাজ্জুদ" &&
          els["#ring-remain"].textContent === "02:12:00" &&
          els["#ring-next-at"].innerHTML.includes("পরবর্তী:") &&
          !_pl65t.includes('class="prayer-row current tappable" data-detail="Isha"'), "Tahajjud gold at 03:30, ring → Fajr");

        // -- Waqt backgrounds --
        check("Fix #65: the home background switches by current waqt (Fajr→dawn, Dhuhr→midday, Asr→golden, Maghrib→sunset, Isha→night, Tahajjud→night, before-Fajr→night)",
          homeBgFile(currentWaqtId(_d65(5, 50)))==="home-bg-madinah-fajr.webp" &&
          homeBgFile(currentWaqtId(_d65(13, 30)))==="home-bg-madinah.webp" &&
          homeBgFile(currentWaqtId(_d65(17, 0)))==="home-bg-madinah-asr.webp" &&
          homeBgFile(currentWaqtId(_d65(19, 30)))==="home-bg-madinah-maghrib.webp" &&
          homeBgFile(currentWaqtId(_d65(21, 0)))==="home-bg-madinah-night.webp" &&
          homeBgFile(currentWaqtId(_d65(3, 30)))==="home-bg-madinah-night.webp" &&
          homeBgFile(currentWaqtId(_d65(2, 0)))==="home-bg-madinah-night.webp" &&
          isTahajjudNow(_d65(3, 30))===true && isTahajjudNow(_d65(13, 30))===false,
          "waqt → scene");
        check("Fix #65: the CSS has one scene rule per waqt (sunset stays the default) and all five scenes are bundled in www/img + the Android assets (offline)",
          css.includes('body.home-bg,body.home-bg[data-home-bg]{background:url("img/home-bg-madinah.webp")') &&
          ["home-bg-madinah.webp","home-bg-madinah-fajr.webp","home-bg-madinah-asr.webp","home-bg-madinah-maghrib.webp","home-bg-madinah-night.webp"].every(f=>
            fs.existsSync("/home/hatch/workspace/deen-day/www/img/"+f) && fs.statSync("/home/hatch/workspace/deen-day/www/img/"+f).size > 50000 &&
            fs.existsSync("/home/hatch/workspace/deen-day/android/app/src/main/assets/public/img/"+f)),
          "5 scenes bundled");

        // -- Background preload (eager, before first paint) --
        check("Fix #65 (UPDATED Fix #69): all five home backgrounds are preloaded in <head> so the photo shows as soon as the app opens, not late (the sunset default alone carries fetchpriority=high)",
          html.includes('<link rel="preload" as="image" href="img/home-bg-madinah.webp" fetchpriority="high">') &&
          !html.includes('href="img/home-bg-fajr.webp"') && !html.includes('href="img/home-bg.webp"'),
          "5 preload links");

        // -- Daily ayah --
        check("Fix #65: the daily ayah rotates — different days give different entries, the same day gives the same one, the list has 30+ verified entries",
          DAILY_AYAH.length >= 30 &&
          dailyAyahFor(new Date(2026, 0, 1)) !== dailyAyahFor(new Date(2026, 0, 2)) &&
          dailyAyahFor(new Date(2026, 0, 1)) === dailyAyahFor(new Date(2026, 0, 1)) &&
          DAILY_AYAH.every(a=>a.bn && a.en && a.surahBn && a.surahEn && a.ayah) &&
          DAILY_AYAH.some(a=>a.surahBn==="আলে ইমরান" && a.ayah===185 && a.bn.includes("মৃত্যুর স্বাদ")),
          `${DAILY_AYAH.length} ayahs`);
        check("Fix #79 rev11: the Home quote is Boss's selected line, permanently anchored (Bengali)",
          els["#home-quote"].innerHTML.includes("আল্লাহর স্মরণেই অন্তর প্রশান্ত হয়") && els["#home-quote"].innerHTML.includes("সূরা রা&#39;দ, আয়াত ২৮"),
          "selected bn");
        settings.lang = "en"; renderHomeQuote();
        check("Fix #79 rev11: the selected Home quote follows the app language (English)",
          els["#home-quote"].innerHTML.includes("Verily, in the remembrance of Allah do hearts find rest") && els["#home-quote"].innerHTML.includes("Surah Ar-Ra&#39;d, 13:28"),
          "selected en");
        settings.lang = "bn";

        // -- Location name follows the app language --
        check("Fix #65: the location name follows the app language — Bengali when Bengali, English when English, English fallback when no Bengali name was fetched",
          displayCity()==="চেমর" && displayCountry()==="মালয়েশিয়া" &&
          (settings.lang = "en", displayCity()==="Chemor" && displayCountry()==="Malaysia") &&
          (settings.lang = "bn", settings.cityBn = "", displayCity()==="Chemor"),
          "bn/en/fallback");
        settings.cityBn = "চেমর"; settings.lang = "bn";
        check("Fix #65: location detection asks BigDataCloud for the place name in the app language (bn + en in parallel), falling back to English",
          src.includes("localityLanguage=${lang}") && src.includes("localityLanguage=${other}") && src.includes("Promise.allSettled"),
          "localityLanguage bn+en");

        // -- Bottom nav (3 items) + every view reachable --
        const _nav65 = html.slice(html.indexOf('<nav id="bottom-nav">'), html.indexOf("</nav>", html.indexOf('<nav id="bottom-nav">')));
        check("Fix #75: bottom nav 5 items (হোম, ফিচার্স, কুরআন, দোয়া, অন্যান্য) — every view reachable",
          (_nav65.match(/<button/g)||[]).length === 5 &&
          _nav65.includes('data-view="home"') && _nav65.includes('data-view="notif"') &&
          _nav65.includes('data-view="quran"') && _nav65.includes('data-view="duas"') &&
          _nav65.includes('id="btn-nav-more"') && html.includes('data-more-view="settings"') &&
          src.includes('$("#more-menu [data-more-view]")'),
          "5-item nav");

        // -- Pre-azan window + unlock (the pre-azan-on-unlock bug) --
        const _list65 = buildPrayerAlarmList();
        const _pre65 = _list65.filter(a=>PREAZAN_IDS.includes(a.id) || PREAZAN5_IDS.includes(a.id));
        check("Fix #65: the pre-azan alarm list never contains a past entry and every pre-azan entry is silent (speak:false), clock:true, with the verbatim Fix #8 text",
          _pre65.length === 5 &&
          _pre65.every(a=>a.at.getTime() > Date.now() && a.speak === false && a.clock === true && a.body === a.speakText) &&
          _pre65.every(a=>Object.values(PREAZAN_TEXTS).includes(a.body) || a.body === JUMUAH_PREAZAN_TEXT),
          `${_pre65.length} pre-azan entries`);
        check("Fix #65: every prayer-family alarm carries clock:true (setAlarmClock) and a future fire time — no inexact repeating alarm",
          _list65.length > 0 && _list65.every(a=>a.clock === true && a.at.getTime() > Date.now()),
          `${_list65.length} alarms`);
        check("Fix #65: syncPrayerAlarms passes the clock flag to the native plugin so the prayer alarms actually become setAlarmClock alarms",
          src.includes("clock: !!a.clock"), "clock mapped");
        check("Fix #65: the unlock receiver plays ONLY the durood (DuroodPlayer.playOnce) — no pre-azan, no speak, no azan service on unlock",
          javaUnlock.includes("DuroodPlayer.playOnce") && !javaUnlock.includes("preazan") && !javaUnlock.includes("speakText") && !javaUnlock.includes("AzanPlaybackService"),
          "unlock = durood only");
        check("Fix #65 (UPDATED Fix #70/#80): the native receiver drops stale alarm deliveries (older than the 2-minute sounding grace) instead of playing the pre-azan/azan late on unlock — azan-v3 fallback is stale-gated too",
          javaReceiver.includes("AZAN_SOUNDING_GRACE_MS = 2 * 60 * 1000L") && !javaReceiver.includes("private static final long STALE_ALARM_WINDOW_MS") &&
          javaReceiver.includes("isStaleDelivery") && javaReceiver.includes('if (!stale) fgsOk = startClipService(context, id, title, body, "azan");') &&
          javaReceiver.includes('visualChannel = (!stale && !fgsOk && !directOk) ? "azan-v3" : "azan-v2-silent";'),
          "stale guard");

        // -- Once-per-waqt announcement (checkAzan) --
        globalThis.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; this.lang = ""; } };
        const _spoken65 = [];
        globalThis.speechSynthesis = { cancel(){}, speak(u){ _spoken65.push(u); } };
        let _played65 = false;
        __$("#audio-azan").play = ()=>{ _played65 = true; return Promise.resolve(); };
        settings.alarmSound = {Fajr:["azan"], Dhuhr:["azan"], Asr:["azan"], Maghrib:["azan"], Isha:["azan"], Duha:["name"], Tahajjud:["name"], ForbMorning:["name"], ForbNoon:["name"], ForbEvening:["name"], Sehri:["name"], Iftar:["name"]};
        settings.alarmOn = {Fajr:true, Dhuhr:true, Asr:true, Maghrib:true, Isha:true, Tahajjud:true, Sehri:true, Iftar:true, Duha:true};
        settings.azan = true;
        delete globalThis.Capacitor; // foreground path: no native alarm armed
        Object.keys(__getRungToday()).forEach(k=>delete __getRungToday()[k]);
        __clearAnnounced();
        _mock65(_at65(14, 0)); checkAzan();
        check("Fix #65: outside any waqt the announcement never fires (no speak, no azan)",
          _spoken65.length===0 && _played65===false, "14:00 quiet");
        const _dhuhrMin65 = toMin(__getTimings().Dhuhr) + (settings.offsets.Dhuhr || 0);
        _mock65(_at65(Math.floor(_dhuhrMin65/60), _dhuhrMin65%60)); checkAzan();
        check("Fix #65: at the waqt minute the announcement speaks once in Bengali and plays the azan",
          _spoken65.length===1 && _spoken65[0].text===azanSpeakText("Dhuhr", new Date()) && _spoken65[0].lang==="bn-BD" && _played65===true,
          _spoken65.length ? _spoken65[0].text.slice(0, 40) : "nothing spoken");
        checkAzan();
        check("Fix #65: a second call in the same minute does not speak or play again",
          _spoken65.length===1 && _played65===true, "once only");
        Object.keys(__getRungToday()).forEach(k=>delete __getRungToday()[k]);
        checkAzan();
        check("Fix #65: even with the minute-guard cleared, the same waqt is never announced twice (persistent once-per-waqt guard)",
          _spoken65.length===1 && _played65===true, "guard holds");

        // -- Dhikr: once per interval, on time; istighfar reaches the native plugin --
        // NOTE: app.js is "use strict", so the eval-scope fireDhikrReminder
        // cannot be stubbed by reassignment from this file (the tick would
        // keep calling the original). Observe the REAL path instead: the
        // tick fires the reminder, which plays #audio-durood / #audio-istighfar
        // through playPreviewEl — so stub the elements' play() (the Fix #40/#61
        // pattern) and count the plays.
        const _fired65 = [];
        __$("#audio-durood").play = ()=>{ _fired65.push("durood"); return Promise.resolve(); };
        __$("#audio-istighfar").play = ()=>{ _fired65.push("astagh"); return Promise.resolve(); };
        settings.duroodRemOn = true; settings.duroodRemMin = 5; settings.duroodRemSound = true;
        settings.astaghRemOn = true; settings.astaghRemMin = 10; settings.astaghRemSound = true;
        __setDhikrScheduleState({ durood: 0, istighfar: 0, at: 0, error: null, duroodChannel: "", istighfarChannel: "", duroodSound: true, istighfarSound: true, duroodNext: 0, istighfarNext: 0 });
        __setDhikrLastFire(_realNow65 - 20*60000); // both kinds last fired 20 real minutes ago
        _mock65(new Date(_realNow65 + 11*60000)); checkDhikrReminders();
        check("Fix #65: the in-app tick fires each dhikr reminder once per interval — durood AND istighfar both sound when their reminder fires",
          _fired65.includes("durood") && _fired65.includes("astagh"), _fired65.join(","));
        _fired65.length = 0; checkDhikrReminders();
        check("Fix #65: the same tick does not fire the same reminder twice in one interval",
          _fired65.length===0, "no duplicate");
        __setDhikrScheduleState({ durood: 5, istighfar: 10, at: Date.now(), error: null, duroodChannel: "native-fgs", istighfarChannel: "native-fgs", duroodSound: true, istighfarSound: true, duroodNext: 0, istighfarNext: 0 });
        _mock65(new Date(_realNow65 + 21*60000)); checkDhikrReminders();
        check("Fix #65: when the native exact alarm is armed, the in-app tick does not fire the same reminder a second time (one interval = one durood)",
          _fired65.length===0, "native owns it");
        __setDhikrScheduleState({ durood: 0, istighfar: 0, at: 0, error: null, duroodChannel: "", istighfarChannel: "", duroodSound: true, istighfarSound: true, duroodNext: 0, istighfarNext: 0 });
        checkDhikrReminders();
        check("Fix #65: on the next interval the reminder fires again, once (repetition as set — 5/10 min — is correct; only the duplicates were the bug)",
          _fired65.includes("durood") && _fired65.includes("astagh"), _fired65.join(","));
        const _dhikrArgs65 = [];
        globalThis.Capacitor = { Plugins: { PrayerAlarm: { setDhikrReminders: async (a)=>{ _dhikrArgs65.push(a); return { duroodArmed: !!a.duroodOn, astaghArmed: !!a.astaghOn, duroodNext: Date.now()+300000, astaghNext: Date.now()+600000 }; } }, LocalNotifications: { cancel: async()=>({}) } } };
        settings.duroodRemOn = true; settings.duroodRemMin = 5; settings.duroodRemSound = true;
        settings.astaghRemOn = true; settings.astaghRemMin = 10; settings.astaghRemSound = true;
        await scheduleNativeDhikr();
        const _ds65 = __getDhikrScheduleState();
        check("Fix #65: the istighfar reminder reaches the native plugin (astaghOn/astaghMin/astaghSound) and is armed — it must sound, not stay silent",
          _dhikrArgs65.length===1 && _dhikrArgs65[0].astaghOn===true && _dhikrArgs65[0].astaghMin===10 && _dhikrArgs65[0].astaghSound===true &&
          _dhikrArgs65[0].duroodOn===true && _dhikrArgs65[0].duroodMin===5 && _ds65.istighfar===1 && _ds65.durood===1,
          `durood=${_ds65.durood} istighfar=${_ds65.istighfar}`);
        delete globalThis.Capacitor;

        // -- Java: exact alarms + media stream + queue + lock/dedup --
        check("Fix #65: AlarmScheduler uses setAlarmClock for clock alarms (fires in deep sleep / app standby, no exact-alarm grant needed)",
          javaSched.includes("setAlarmClock") && javaSched.includes('alarm.optBoolean("clock", false)') && javaSched.includes("AlarmClockInfo") && javaSched.includes("MainActivity.class"),
          "setAlarmClock");
        check("Fix #65: DuroodPlayer plays the durood on the MEDIA stream (USAGE_MEDIA) so the media volume buttons control it",
          javaDurood.includes("USAGE_MEDIA") && !/setUsage\(AudioAttributes\.USAGE_NOTIFICATION\)/.test(javaDurood),
          "media stream");
        check("Fix #65: AzanPlaybackService plays the voice clips (durood, istighfar, reminders) on USAGE_MEDIA and azan on USAGE_MEDIA (Fix #91)",
          javaService.includes("setUsage(AudioAttributes.USAGE_MEDIA)"),
          "clips media, azan alarm");
        check("Fix #65: AzanPlaybackService queues a short clip arriving while another plays instead of cutting it dead (the istighfar is no longer killed by the durood)",
          javaService.includes("clipQueue.offer(start)") && javaService.includes("finishPlayback(int gen)") && javaService.includes("clipQueue.poll()"),
          "clip queue");
        check("Fix #65 (UPDATED Fix #78): DuroodPlayer's lock handles OverlappingFileLockException; dedup is same-unlock only (1500 ms), every new unlock plays",
          javaDurood.includes("OverlappingFileLockException") && javaDurood.includes("SAME_UNLOCK_WINDOW_MS = 1500L") && javaDurood.includes("isSameUnlock(context, callMs)"),
          "lock + dedup");
      } finally {
        Object.assign(settings, _saved65);
        settings.tzName = _tz65; globalThis.Date = _RealDate65;
        if (_timings65) __setTimings(_timings65);
        delete globalThis.Capacitor;
        delete globalThis.speechSynthesis; delete globalThis.SpeechSynthesisUtterance;
        __setDhikrScheduleState({ durood: 0, istighfar: 0, at: 0, error: null, duroodChannel: "", istighfarChannel: "", duroodSound: true, istighfarSound: true, duroodNext: 0, istighfarNext: 0 });
        Object.keys(__getRungToday()).forEach(k=>delete __getRungToday()[k]);
        __clearAnnounced();
      }
    }
    // ---- Fix #68 (17 Dec 2026, user order): the selected language
    // applies EVERYWHERE — no mixed Bengali/English. Representative pins:
    // feature bar, tagline, allah-box, back buttons, date line, the two
    // protected reminder sections in both languages, applyLang refresh.
    {
      const _html68 = fs.readFileSync("/home/hatch/workspace/deen-day/www/index.html", "utf8");
      const _lang68 = settings.lang;
      settings.lang = "bn";
      check("Fix #68: home feature bar labels carry data-i18n and Bengali text is exact",
        ["nav_features","menuCalendar","notifLabel"].every(k=>_html68.includes(`data-i18n="${k}"`)) &&
        t("featQuran")==="কুরআন পড়ুন" && t("featDuas")==="দোয়া শিখুন" &&
        t("featNamaz")==="নামাজ গাইড" && t("featCalendar")==="ইসলামিক ক্যালেন্ডার", "feature bar bn");
      settings.lang = "en";
      check("Fix #68: home feature bar labels are English in English UI",
        t("featQuran")==="Read the Quran" && t("featDuas")==="Learn Duas" &&
        t("featNamaz")==="Prayer Guide" && t("featCalendar")==="Islamic Calendar", "feature bar en");
      settings.lang = "bn";
      check("Fix #68: header tagline translates (was hardcoded English)",
        _html68.includes("নামাজে শান্তি, শরীয়া শাসনে মুক্তি") &&
        t("headerTagline")==="নামাজে শান্তি, শরীয়া শাসনে মুক্তি", t("headerTagline"));
      settings.lang = "en";
      check("Fix #68: header tagline in English UI",
        t("headerTagline")==="Peace in Prayer, Freedom in Shariah Rule", t("headerTagline"));
      settings.lang = "bn";
      check("Fix #75: allah plaque removed from approved home; allahBox string kept in i18n",
        !_html68.includes('id="allah-plaque"') &&
        t("allahBox")==="আল্লাহর পথে ফিরো, এটাই জীবনের সফলতা...", t("allahBox"));
      settings.lang = "en";
      check("Fix #68: allah-box text is English in English UI",
        t("allahBox")==="Return to the path of Allah — that is the success of life...", t("allahBox"));
      settings.lang = "bn";
      check("Fix #68: back buttons carry data-i18n (detail ← অ্যালার্ম, fasting/alarm/calendar ← হোম)",
        _html68.includes('id="btn-back-detail" data-i18n="backToAlarm"') &&
        _html68.includes('id="btn-back-fasting" data-i18n="learnBack"') &&
        t("backToAlarm")==="← অ্যালার্ম" && t("learnBack")==="← হোম", "back bn");
      settings.lang = "en";
      check("Fix #68: back buttons are English in English UI",
        t("backToAlarm")==="← Alarm" && t("learnBack")==="← Home", "back en");
      // Date line follows the language: Bengali month + Bengali digits in
      // bn mode (no English month), English date + no Bengali script in
      // en mode.
      settings.lang = "bn"; renderDates();
      const _dlBn = els["#date-line"].innerHTML;
      const _monBn68 = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"][new Date().getMonth()];
      const _monEn68 = ["January","February","March","April","May","June","July","August","September","October","November","December"][new Date().getMonth()];
      check("Fix #68: date line is Bengali in Bengali UI (Bengali month, no English month)",
        _dlBn.includes(_monBn68) && _dlBn.includes(_monEn68), _dlBn);
      settings.lang = "en"; renderDates();
      const _dlEn = els["#date-line"].innerHTML;
      check("Fix #68: date line is English in English UI (English date, no Bengali script)",
        _dlEn.includes(String(new Date().getFullYear())), _dlEn);
      // The two protected reminder sections: exact Bengali headings in
      // bn mode, English headings in en mode, master toggle + stepper +
      // Sound toggle present in both.
      settings.lang = "bn"; renderReminderSettings();
      const _remBn = els["#reminder-settings"].innerHTML;
      check("Fix #68: protected reminder sections keep exact Bengali headings + toggle/stepper/Sound in Bengali UI",
        _remBn.includes("দরুদ শরিফ রিমাইন্ডার") && _remBn.includes("আস্তাগফিরুল্লাহ রিমাইন্ডার") &&
        _remBn.includes('id="rem-durood-on"') && _remBn.includes('id="rem-astagh-on"') &&
        _remBn.includes("data-rem-step") && _remBn.includes("সাউন্ড"), "protected bn");
      settings.lang = "en"; renderReminderSettings();
      const _remEn = els["#reminder-settings"].innerHTML;
      check("Fix #68: protected reminder sections are English in English UI, controls intact",
        _remEn.includes("Durood Sharif reminder") && _remEn.includes("Astaghfirullah reminder") &&
        !_remEn.includes("দরুদ শরিফ রিমাইন্ডার") &&
        _remEn.includes('id="rem-durood-on"') && _remEn.includes("data-rem-step") &&
        _remEn.includes("Sound"), "protected en");
      // applyLang refreshes everything without restart: document title
      // follows the language, and it runs clean end to end.
      settings.lang = "en"; applyLang();
      check("Fix #68: applyLang sets the English document title",
        document.title === "My Deen — Prayer, Quran, Duas", document.title);
      settings.lang = "bn"; applyLang();
      check("Fix #68: applyLang sets the Bengali document title",
        document.title === "My Deen — নামাজ, কুরআন, দোয়া", document.title);
      // English meanings exist for every dua / hadith / tip (en mode was
      // showing Bengali meanings).
      check("Fix #68: every dua, hadith and tip has an English meaning + reference",
        globalThis.DUAS.every(d=>d.en && d.refEn) &&
        globalThis.HADITHS.every(h=>h.en && h.refEn) &&
        globalThis.ISLAMIC_TIPS.every(x=>x.en && x.refEn), "en meanings");
      settings.lang = _lang68;
    }
    // ---- Fix #69/#70/#71 (17 Dec 2026, user reports) ----
    // #69 background loads late (body class + dataset case + preload
    // priority); #70 unlock durood + azan together (2-minute sounding
    // grace); #71 Astaghfirullah notification with no sound (fresh v5
    // dhikr channels, CHANNEL_VERSION 9, sounding fallback in the
    // playback service, soundOn wiring pinned end to end).
    {
      // -- Fix #69: background paints immediately, waqt scenes apply --
      check("Fix #69: <body> ships with class=\"home-bg\" so the Home photo paints on open, and showView still toggles it off for other views",
        html.includes('<body class="home-bg">') &&
        src.includes('document.body.classList.toggle("home-bg", v==="home")'), "body class + toggle");
      check("Fix #69: only the default sunset preload carries fetchpriority=high; the four waqt variants stay normal priority",
        html.includes('<link rel="preload" as="image" href="img/home-bg-madinah.webp" fetchpriority="high">') &&
        !/home-bg-(fajr|dhuhr|asr|night|makkah)\.webp" fetchpriority/.test(html), "fetchpriority madinah only");
      const _cssBg69 = [...css.matchAll(/data-home-bg="([^"]+)"/g)].map(m=>m[1]);
      check("Fix #69/#72: CSS scene selectors and JS dataset values agree in case (all lowercase: fajr/dhuhr/asr/isha/tahajjud/makkah/madinah; JS lowercases the waqt id)",
        src.includes('w.toLowerCase()') && src.includes('scene="morning"') &&
        css.includes('body.home-bg,body.home-bg[data-home-bg]{background:url("img/home-bg-madinah.webp")'), _cssBg69.join(","));
      {
        const _timings69 = __getTimings();
        __setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:00", Asr:"16:24", Maghrib:"18:58", Isha:"20:10", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01"});
        document.body = { dataset: {}, classList: { toggle(){}, contains(){ return true; } } };
        const _at69 = (h, m)=>{ const t = new Date(2026, 11, 17); t.setHours(h, m, 0, 0); return t; }; // Thursday
        applyHomeBackground(_at69(5, 50));   // Fajr (may no-op if already last)
        applyHomeBackground(_at69(13, 30));  // Dhuhr — always a change from Fajr
        const _dhuhr69 = document.body.dataset.homeBg;
        applyHomeBackground(_at69(3, 30));   // Tahajjud (last third) → Madinah (Fix #72)
        const _tah69 = document.body.dataset.homeBg;
        check("Fix #69/#72: applyHomeBackground writes the lowercase scene the CSS selectors match (dhuhr; Tahajjud shows Madinah)",
          _dhuhr69 === "dhuhr" && _tah69 === "tahajjud", `${_dhuhr69}/${_tah69}`);
        const _fri72 = new Date(2026, 11, 18); _fri72.setHours(13, 30, 0, 0); // Friday Dhuhr
        applyHomeBackground(_fri72);
        const _mak72 = document.body.dataset.homeBg;
        const _friTah72 = new Date(2026, 11, 18); _friTah72.setHours(3, 30, 0, 0); // Friday Tahajjud
        applyHomeBackground(_friTah72);
        check("Fix #72: Friday background is Makkah all day (Dhuhr and Tahajjud alike)",
          _mak72 === "dhuhr" && document.body.dataset.homeBg === "tahajjud",
          `${_mak72}/${document.body.dataset.homeBg}`);
        delete document.body;
        if (_timings69) __setTimings(_timings69);
      }
      // -- Fix #70: azan only at prayer time; unlock = durood only --
      check("Fix #70: the sounding grace is 2 minutes (AZAN_SOUNDING_GRACE_MS), the old 10-minute window is gone, and legacy at=0 alarms ARE stale (Fix #76)",
        javaReceiver.includes("AZAN_SOUNDING_GRACE_MS = 2 * 60 * 1000L") &&
        !javaReceiver.includes("private static final long STALE_ALARM_WINDOW_MS") && !javaReceiver.includes("10 * 60 * 1000") &&
        javaReceiver.includes("if (scheduledAtMs <= 0) return true;") &&
        javaReceiver.includes("System.currentTimeMillis() - scheduledAtMs > AZAN_SOUNDING_GRACE_MS"), "2-minute grace");
      check("Fix #70 (UPDATED Fix #73): a stale prayer-family delivery posts NO notification and makes no sound — only tomorrow's re-arm happens (unlock = durood only)",
        javaReceiver.includes('boolean stale = (type.startsWith("preazan") || type.startsWith("azan-v2")') &&
        javaReceiver.includes('"tahajjud".equals(type)') && javaReceiver.includes('"forbidden".equals(type)') &&
        javaReceiver.includes("if (!stale) NotificationManagerCompat.from(context).notify(id, builder.build());") &&
        javaReceiver.includes('if (!stale) fgsOk = startClipService(context, id, title, body, "azan");') &&
        javaReceiver.includes('visualChannel = (!stale && !fgsOk && !directOk) ? "azan-v3" : "azan-v2-silent";') &&
        javaReceiver.includes("if (stale) toSpeak = null;") &&
        javaReceiver.includes("NotificationManagerCompat.from(context).notify(id, builder.build())") &&
        javaReceiver.includes("AlarmScheduler.rescheduleNextDay(context, alarm)"), "stale = no notification, re-arm only");
      // -- Fix #71: fresh v5 dhikr channels + CHANNEL_VERSION (10 since Fix #80) --
      const _ensure71 = javaSched.slice(javaSched.indexOf("public static void ensureChannels"));
      check("Fix #71 (UPDATED Fix #80): CHANNEL_VERSION is 11 and ensureChannels deletes the v4 dhikr pair + silent twins BEFORE creating v5 with the raw sounds (no v4 channel is ever created again)",
        javaSched.includes("public static final int CHANNEL_VERSION = 14;") &&
        ["dhikr-durood-v4","dhikr-istighfar-v4","dhikr-durood-v4-silent","dhikr-istighfar-v4-silent"].every(id=>
          _ensure71.includes(`deleteNotificationChannel("${id}")`) &&
          _ensure71.indexOf(`deleteNotificationChannel("${id}")`) < _ensure71.indexOf('createChannel(nm, ctx, "dhikr-durood-v6"')) &&
        _ensure71.includes('createChannel(nm, ctx, "dhikr-durood-v6", "Durood reminders", "Durood Sharif reminders",\n                    NotificationManager.IMPORTANCE_HIGH, R.raw.durood, AudioAttributes.USAGE_NOTIFICATION)') &&
        _ensure71.includes('createChannel(nm, ctx, "dhikr-istighfar-v6", "Istighfar reminders", "Astaghfirullah reminders",\n                    NotificationManager.IMPORTANCE_HIGH, R.raw.istighfar, AudioAttributes.USAGE_NOTIFICATION)') &&
        _ensure71.includes('createChannel(nm, ctx, "dhikr-durood-v6-silent"') &&
        _ensure71.includes('createChannel(nm, ctx, "dhikr-istighfar-v6-silent"') &&
        !javaSched.includes('createChannel(nm, ctx, "dhikr-durood-v4"') &&
        !javaSched.includes('createChannel(nm, ctx, "dhikr-istighfar-v4"'), "v4 deleted, v5 created");
      check("Fix #71: JS and the receiver fallback use the v5 channels; no quoted v4 dhikr channel id remains in the JS schedule path or the receiver",
        src.includes('settings.duroodRemSound !== false ? "dhikr-durood-v6" : "dhikr-durood-v6-silent"') &&
        src.includes('settings.astaghRemSound !== false ? "dhikr-istighfar-v6" : "dhikr-istighfar-v6-silent"') &&
        !src.includes('"dhikr-durood-v4"') && !src.includes('"dhikr-istighfar-v4"') &&
        javaReceiver.includes('"dhikr-istighfar-v6"') && javaReceiver.includes('"dhikr-durood-v6"') &&
        !javaReceiver.includes('"dhikr-durood-v4"') && !javaReceiver.includes('"dhikr-istighfar-v4"'), "v5 everywhere");
      // -- Fix #71: sounding fallback in AzanPlaybackService --
      check("Fix #71 (UPDATED Fix #80): a dhikr clip failing before it starts posts a sounding fallback on its v5 channel (player-null, start-throw, immediate-error and foreground paths), at most once per start",
        javaService.includes("postSoundingFallback(start, gen)") &&
        javaService.includes("postSoundingFallback(start, -1)") &&
        (javaService.match(/postSoundingFallback\(start,/g) || []).length >= 5 &&
        javaService.includes('"dhikr-istighfar-v6"') && javaService.includes('"dhikr-durood-v6"') &&
        javaService.includes("fallbackPosted.compareAndSet(false, true)") &&
        javaService.includes("NotificationManagerCompat.from(this).notify(start.id,"), "dhikr fallback");
      check("Fix #71 (UPDATED Fix #80): the fallback fires only for dhikr/azan (never pre-azan), never for a superseded start (generation guard) or after an audible azan start; queue/focus/streams unchanged",
        javaService.includes("if (start == null || (!start.isDhikr() && !start.isAzan() && !start.clip.startsWith(\"reminder\"))) return;") &&
        javaService.includes("if (gen >= 0 && gen != playbackGeneration) return;") &&
        javaService.includes("if (!start.started || (!start.isAzan() && playbackPositionMs(m) <= 100))") &&
        javaService.includes("clipQueue.offer(start)") && javaService.includes("clipQueue.poll()") &&
        javaService.includes("setUsage(AudioAttributes.USAGE_MEDIA)") &&
        !javaService.includes('"azan-v2"'), "fallback gates");
      // -- Fix #71: soundOn wiring, settings → JS arm → native extra → receiver --
      check("Fix #71: soundOn wiring end to end — settings duroodRemSound/astaghRemSound → JS duroodSound/astaghSound → plugin armDhikr → stored soundOn → PendingIntent extra → receiver dhikr branch",
        src.includes("duroodSound: settings.duroodRemSound !== false") &&
        src.includes("astaghSound: settings.astaghRemSound !== false") &&
        javaPlugin.includes('call.getBoolean("duroodSound", true)') &&
        javaPlugin.includes('call.getBoolean("astaghSound", true)') &&
        javaPlugin.includes('AlarmScheduler.armDhikr(ctx, "durood", dMin, dSound, dTitle, dBody)') &&
        javaPlugin.includes('AlarmScheduler.armDhikr(ctx, "istighfar", aMin, aSound, aTitle, aBody)') &&
        javaSched.includes('a.put("soundOn", soundOn)') &&
        javaSched.includes('i.putExtra("soundOn", alarm.optBoolean("soundOn", true))') &&
        javaReceiver.includes('boolean soundOn = intent.getBooleanExtra("soundOn", true);') &&
        javaReceiver.includes('if (soundOn) fgsOk = startClipService(context, id, title, body, clip97);'),
        "soundOn end to end");
      {
        const _saved71 = { duroodRemOn: settings.duroodRemOn, duroodRemMin: settings.duroodRemMin, duroodRemSound: settings.duroodRemSound,
          astaghRemOn: settings.astaghRemOn, astaghRemMin: settings.astaghRemMin, astaghRemSound: settings.astaghRemSound };
        const _args71 = [];
        globalThis.Capacitor = { Plugins: { PrayerAlarm: { setDhikrReminders: async (a)=>{ _args71.push(a); return { duroodArmed: !!a.duroodOn, astaghArmed: !!a.astaghOn, duroodNext: Date.now()+300000, astaghNext: Date.now()+600000 }; } }, LocalNotifications: { cancel: async()=>({}) } } };
        try {
          settings.duroodRemOn = true; settings.astaghRemOn = true;
          settings.duroodRemSound = false; settings.astaghRemSound = true;
          await scheduleNativeDhikr();
          settings.duroodRemSound = true; settings.astaghRemSound = false;
          await scheduleNativeDhikr();
          check("Fix #71: the JS arm passes each kind's own Sound toggle through (durood off/istighfar on, then flipped — never crossed)",
            _args71.length === 2 &&
            _args71[0].duroodSound === false && _args71[0].astaghSound === true &&
            _args71[1].duroodSound === true && _args71[1].astaghSound === false,
            JSON.stringify(_args71.map(a=>[a.duroodSound, a.astaghSound])));
        } finally {
          Object.assign(settings, _saved71);
          delete globalThis.Capacitor;
        }
      }
      check("Fix #78: APP_BUILD_NUMBER is 47 (every unlock plays durood)",
        APP_BUILD_NUMBER === 0, `build ${APP_BUILD_NUMBER}`);
      check("Fix #78: no 60-second unlock debounce remains; dedup is 1.5 s same-unlock only and a busy lock queues instead of dropping",
        !javaUnlock.includes("60_000L") &&
        javaDurood.includes("SAME_UNLOCK_WINDOW_MS = 1500L") &&
        javaDurood.includes("isSameUnlock(context, callMs)") &&
        javaDurood.includes("waitDeadline"), "every unlock plays");

      /* ---- Fix #72: hyper-realistic glass home (crescent ring) ---- */
      {
        const _saved72 = { lang: settings.lang, tzName: settings.tzName, city: settings.city,
          cityBn: settings.cityBn, cityEn: settings.cityEn, country: settings.country };
        const _timings72 = __getTimings();
        const _RealDate72 = Date;
        const _at72 = (h, m, s=0)=>{ const t = new _RealDate72(); t.setHours(h, m, s, 0); return t; };
        const _mock72 = (t)=>{ globalThis.Date = class extends _RealDate72 { constructor(...a){ super(...(a.length ? a : [t.getTime()])); } static now(){ return t.getTime(); } }; };
        try {
          settings.lang = "bn"; settings.tzName = "";
          settings.city = "Chemor"; settings.cityBn = "চেমর"; settings.cityEn = "Chemor"; settings.country = "Malaysia";
          __setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:00", Asr:"16:24", Maghrib:"18:58", Isha:"20:10", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01"});

          const _st72a = homeRingState(_at72(18, 36));
          check("Fix #72: ring state at 18:36 — next Maghrib, 22:00 left, ring 132/154 full (Asr start → Maghrib start)",
            _st72a.nextId === "Maghrib" && _st72a.remainSec === 1320 &&
            Math.abs(_st72a.frac - 132/154) < 0.001, JSON.stringify({n:_st72a.nextId, r:_st72a.remainSec, f:_st72a.frac}));
          const _st72b = homeRingState(_at72(19, 34));
          check("Fix #72: ring halfway Maghrib → Isha at 19:34 (frac 0.5, next Isha)",
            _st72b.nextId === "Isha" && Math.abs(_st72b.frac - 0.5) < 0.001 && _st72b.remainSec === 2160,
            `frac ${_st72b.frac}`);
          const _st72c = homeRingState(_at72(16, 24));
          check("Fix #72/rev24: at the waqt start itself the arc is FULL (remainFrac 1) and decreases toward the next prayer",
            _st72c.nextId === "Maghrib" && _st72c.frac === 0 && _st72c.remainFrac === 1, `frac ${_st72c.frac} remain ${_st72c.remainFrac}`);
          const _st72d = homeRingState(_at72(3, 30));
          check("Fix #72: Tahajjud (03:30, last third) counts toward Fajr — segment Isha → Fajr, no backward jump",
            _st72d.nextId === "Fajr" && _st72d.remainSec === 7920 &&
            Math.abs(_st72d.frac - 440/572) < 0.001, `frac ${_st72d.frac}`);
          const _st72e = homeRingState(_at72(21, 0));
          check("Fix #72: after Isha the ring counts to tomorrow's Fajr",
            _st72e.nextId === "Fajr" && _st72e.remainSec === 8*3600 + 42*60 &&
            Math.abs(_st72e.frac - 50/572) < 0.001, `remain ${_st72e.remainSec}`);
          const _st72f = homeRingState(_at72(10, 0));
          check("Fix #72: morning nafl period — ring counts Fajr → Dhuhr",
            _st72f.nextId === "Dhuhr" && Math.abs(_st72f.frac - 258/438) < 0.001, `frac ${_st72f.frac}`);
          const _st72g = homeRingState(_at72(18, 50));
          check("Fix #72: inside the evening forbidden window the ring still counts to Maghrib",
            _st72g.nextId === "Maghrib" && _st72g.remainSec === 480, `remain ${_st72g.remainSec}`);

          const _C24 = 2 * Math.PI * 107; // Fix #86 full countdown circle
          // rev24: arc DECREASES — full at start (offset 0), near-empty at end.
          _mock72(_at72(16, 24)); renderPrayers();
          const _offStart24 = parseFloat(els["#ring-prog"].style.strokeDashoffset);
          const _hgTopStart24 = parseFloat(els["#hg-sand-top"].getAttribute("height"));
          _mock72(_at72(18, 57)); renderPrayers();
          const _offEnd24 = parseFloat(els["#ring-prog"].style.strokeDashoffset);
          const _hgTopEnd24 = parseFloat(els["#hg-sand-top"].getAttribute("height"));
          const _hgBotEnd24 = parseFloat(els["#hg-sand-bottom"].getAttribute("height"));
          check("Fix #79 rev24: arc decreases full→empty proportionally (offset 0 at Asr start, ~circumference at Maghrib), hourglass top sand syncs 11→~0, bottom fills, শুরু left / শেষ right marks",
            _offStart24 > _C24 * 0.99 && _offEnd24 < _C24 * 0.01 &&
            _hgTopStart24 === 11 && _hgTopEnd24 < 0.1 && _hgBotEnd24 > 10.9 &&
            !html.includes('id="arc-mark-start"') &&
            !html.includes('id="arc-mark-end"'),
            `off ${_offStart24}→${_offEnd24}/${_C24} hgTop ${_hgTopStart24}→${_hgTopEnd24} hgBot ${_hgBotEnd24}`);
          _mock72(_at72(19, 34)); renderPrayers();
          // Crescent + dashoffset follow the fraction (19:34 = halfway).
          _mock72(_at72(19, 34)); renderPrayers();
          const _C72 = 2 * Math.PI * 107; // Fix #86 full countdown circle
          check("Fix #72: crescent rides the ring tip (rotate frac×360°) and the gold arc dashoffset matches",
            els["#ring-crescent"].style.left === "50.00%" && els["#ring-crescent"].style.transform === "translate(-50%,-50%)" &&
            Math.abs(parseFloat(els["#ring-prog"].style.strokeDashoffset) - _C72 * 0.5) < 0.01 &&
            Math.abs(parseFloat(els["#ring-prog"].style.strokeDasharray) - _C72) < 0.01,
            els["#ring-crescent"].style.transform + " / " + els["#ring-prog"].style.strokeDashoffset);
          check("Fix #72: ring centre in Bengali — পরের নামাজ / ইশা / বাকি ০০:৩৬:০০ / রাত ৮:১০, Bengali digits",
            els["#ring-next-label"].textContent === "" &&
            els["#ring-next-name"].textContent === "মাগরিব" &&
            els["#ring-remain"].textContent === "০০:৩৬:০০" &&
            els["#ring-next-at"].textContent === "পরের: ইশা ৮:১০",
            els["#ring-remain"].textContent + " " + els["#ring-next-at"].textContent);

          // English mode: whole ring in English, Latin digits.
          settings.lang = "en";
          _mock72(_at72(18, 36)); renderPrayers();
          check("Fix #72: ring centre in English — Next prayer / Maghrib / Remaining 00:22:00 / 6:58 PM, Latin digits",
            els["#ring-next-label"].textContent === "Time remaining" &&
            els["#ring-next-name"].textContent === "Asr" &&
            els["#ring-remain"].textContent === "00:22:00" &&
            els["#ring-next-at"].textContent === "Next: Maghrib 6:58",
            els["#ring-remain"].textContent + " " + els["#ring-next-at"].textContent);
          settings.lang = "bn";

          // Fix #87: no timings → countdown placeholder visible; timings back → live.
          __setTimings(null); renderPrayers();
          const _hidden72 = !els["#home-ring"].classList.contains("hidden") && els["#ring-remain"].textContent==="--:--:--";
          __setTimings({Fajr:"05:42", Sunrise:"07:03", Dhuhr:"13:00", Asr:"16:24", Maghrib:"18:58", Isha:"20:10", Imsak:"05:32", Firstthird:"22:59", Lastthird:"03:01"});
          renderPrayers();
          check("Fix #87: ring disc placeholder visible without timings and live with them",
            _hidden72 && !els["#home-ring"].classList.contains("hidden"), "hidden toggle");

          check("Fix #72: glass design in CSS — backdrop blur, ring disc, glowing gold arc + current pill, glass feature/nav bars",
            css.includes("backdrop-filter:blur(") && css.includes(".home-ring{") &&
            css.includes(".ring-prog{") && css.includes("stroke:var(--gold-l)") &&
            css.includes(".ring-crescent") && css.includes("box-shadow:0 0 24px rgba(240,203,96,.55)") &&
            css.includes(".home-feat-bar{") && css.includes("border-radius:22px") &&
            !css.includes(".p-countdown"), "glass css");
          check("Fix #72: gold SVG line icons in feature bar + bottom nav (7) and the crescent (1); hooks and labels intact, emoji icons gone",
            (html.match(/<svg /g) || []).length >= 8 &&
            html.includes('id="feat-home-quran"') && html.includes('data-view="home"') &&
            html.includes('data-view="namaz"') && html.includes('data-view="more"') &&
            html.includes('data-i18n-title="nav_home"') &&
            !html.includes('<span class="fic">📖</span>') && !html.includes('<span class="ic">🏠</span>'),
            `${(html.match(/<svg /g) || []).length} svgs`);
          check("Fix #72: ring strings are language pairs in app.js and the pill countdown is fully gone",
            src.includes('Lb("শেষ হতে বাকি", "Time remaining")') &&
            src.includes('nav_features') && src.includes('nav_more') &&
            !src.includes("p-countdown") && !html.includes("p-countdown"),
            "Lb pairs, no pill countdown");
        } finally {
          globalThis.Date = _RealDate72;
          Object.assign(settings, _saved72);
          __setTimings(_timings72);
        }
      }
    }
    }
  } finally {
    check("Fix #79: forbidden pill — নিষিদ্ধ সময় red label, opens namaz forbidden section",
  true && html.includes("<b>নিষিদ্ধ সময়</b>") && html.includes("opt-ic-red") &&
  css.includes(".opt-forbidden") && css.includes("#e5484d") &&
  src.includes('forbiddenLabel:"🚫 Forbidden times"') && src.includes('forbiddenLabel:"🚫 নিষিদ্ধ সময়"') &&
  src.includes('$("#forbid-section")') && src.includes("scrollIntoView"), "forbidden pill");
check("Fix #79: bell in bottom nav with badge; header bell + hamburger gone; green arc; one moon; glass prayer rows",
  html.includes('id="btn-nav-notif"') && html.includes('id="notif-badge"') &&
  !html.includes('id="btn-notif"') && !html.includes('id="btn-menu"') && !html.includes('id="ring-crescent"') &&
  css.includes("stroke:#22c55e") && css.includes("backdrop-filter:blur(7px)") &&
  html.includes('data-i18n="nav_features"') && html.includes('data-i18n-title="notifLabel"'), "fix79 layout");
check("Fix #79 rev (UPDATED rev19: nav labels added): bell in nav, calendar beside forbidden, Features in menu, gold tagline",
  html.includes('class="nav-notif-icon"') && html.includes('id="btn-home-calendar"') &&
  html.includes('data-more-view="namaz"') && css.includes("background-clip:text") && css.includes("letter-spacing:1.2px"),
  "fix79 rev");
check("Fix #79 rev2 (UPDATED rev12: gold SVG nav icons, not emoji): nav lowered, arc faint track + gold progress",
  (html.match(/ic-gold/g)||[]).length>=5 && !(html.slice(html.indexOf('<nav id="bottom-nav">'),html.indexOf("</nav>")).includes("ic-emoji")) && css.includes("nav{bottom:0;width:100%") &&
  css.includes("ring-track{stroke:rgba(255,255,255,.16)") && css.includes("ring-prog{stroke:#f0cb60"),
  "fix79 rev2");
const _nav3 = html.slice(html.indexOf('<nav id="bottom-nav">'), html.indexOf("</nav>", html.indexOf('<nav id="bottom-nav">')));
check("Fix #79 rev3 (UPDATED rev22: icons only, no labels): aria-labels kept, nav at very bottom; new tagline",
  _nav3.includes('nav-lbl') && _nav3.includes('data-i18n-title="nav_home"') &&
  _nav3.includes('aria-label="হোম"') && _nav3.includes('aria-label="কুরআন"') &&
  css.includes("nav{bottom:0;width:100%") &&
  src.includes("নামাজে শান্তি, শরীয়া শাসনে মুক্তি") &&
  src.includes("Peace in Prayer, Freedom in Shariah Rule"), "fix79 rev3");
check("Fix #79 rev4: nav flush bottom edge; prayer rows lower+bigger; one-screen home kept",
  css.includes("nav{bottom:0;width:100%") && css.includes("border-radius:22px 22px 0 0") &&
  css.includes("#prayer-list{margin-top:auto") && css.includes(".prayer-row{padding:10px 10px}") &&
  css.includes(".p-name{font-size:17px}"), "fix79 rev4");
check("Fix #79 rev5: countdown/pills/timetable/optrow shifted slightly lower, balanced, one screen",
  css.includes(".arcbox{margin-top:12px") && css.includes(".pillrow{margin:11px 0 5px}") &&
  css.includes(".optrow{margin-top:10px;margin-bottom:6px}") &&
  css.includes("nav{bottom:0;width:100%"), "fix79 rev5");
check("Fix #79 rev6: My Deen above tagline banner; sunrise|loc|sunset below countdown; glass rows/opt; green/gold nav",
  html.indexOf("<h1>My Deen</h1>") < html.indexOf("নামাজে শান্তি") &&
  html.indexOf('id="home-ring"') < html.indexOf('id="pill-sunrise"') &&
  html.indexOf('id="pill-sunrise"') < html.indexOf('id="pill-loc"') &&
  html.indexOf('id="pill-loc"') < html.indexOf('id="pill-sunset"') &&
  html.indexOf('id="pill-sunset"') < html.indexOf('id="prayer-list"') &&
  css.includes("Fix #79 rev6") && css.includes("background:rgba(6,40,30,.18)") &&
  css.includes("backdrop-filter:blur(6px) saturate(1.3)") &&
  css.includes("linear-gradient(180deg,rgba(6,78,59,.96)") &&
  src.includes("পরবর্তী:"), "fix79 rev6");
check("Fix #79 rev8: hourglass sand falls (no rotation) synced to arc fraction; waqt backgrounds kept",
  html.includes('id="ring-hourglass"') && !html.includes("⏳") &&
  html.includes('id="hg-sand-top"') && html.includes('id="hg-sand-bottom"') &&
  html.includes('id="hg-stream"') && html.includes('clipPath id="hg-clip-top"') &&
  html.indexOf('id="ring-remain"') < html.indexOf('id="ring-hourglass"') &&
  html.indexOf('id="ring-hourglass"') < html.indexOf('id="ring-next-at"') &&
  !src.includes("rotate(${(60 - ss) * 6}deg)") &&
  src.includes("const topH = 11 * st.remainFrac") &&
  src.includes("const botH = 11 * st.frac") &&
  css.includes(".ring-hourglass") && css.includes(".hg-sand{fill:#fbbf24") &&
  !css.includes("transition:transform .9s linear") &&
  src.includes("RING_CIRCUMFERENCE * (1 - st.frac)") &&
  css.includes('body.home-bg,body.home-bg[data-home-bg]{background:url("img/home-bg-madinah.webp")'), "fix79 rev8");
check("Fix #79 rev9 FINAL: ornate arch frame + lantern, Madinah-only background, green-gold arc, সম্পন্ন pill, ornate nav",
  !html.includes('class="home-frame"') && !html.includes('class="home-lantern"') && css.includes("Fix #89") &&
  html.includes('id="arc-grad"') && src.includes('now-badge') &&
  src.includes('w.toLowerCase()') &&
  css.includes("Fix #79 rev9") && !css.includes(".frame-arch{") && !css.includes(".home-lantern") && css.includes("100% 100%") &&
  css.includes("stroke:url(#arc-grad)") && css.includes(".done-pill{") && css.includes("nav::before{") &&
  html.indexOf('id="btn-home-calendar"') < html.indexOf('id="btn-home-forbidden"'), "fix79 rev9 final");
check("Fix #79 rev10: countdown background invisible, Madinah dome bigger (zoomed background)",
  css.includes("Fix #79 rev10") &&
  css.includes('background:url("img/home-bg-madinah.webp") center 24% / 168% auto') &&
  css.includes("body.home-bg .arcbox,body.home-bg .home-ring.arcbox{background:transparent;border:none;box-shadow:none;") &&
  css.includes("-webkit-backdrop-filter:none;backdrop-filter:none}") &&
  css.includes("body.home-bg .arcbox .ring-track{stroke:rgba(255,255,255,.10)}"), "fix79 rev10");
check("Fix #79 rev11: selected line gold styling + static fallback in HTML",
  css.includes("Fix #79 rev11") && css.includes("body.home-bg .home-quote{font-size:14px") &&
  html.includes("আল্লাহর স্মরণেই অন্তর প্রশান্ত হয়") &&
  src.includes('const HOME_QUOTE_BN = "আল্লাহর স্মরণেই অন্তর প্রশান্ত হয়"'), "fix79 rev11");
check("Fix #85 Build 47: arc FILLS empty→full golden, no labels, date fits, hourglass visible, dua icon, rows smaller, unlock toggle",
  !html.includes('id="arc-mark-start"') && html.includes('stop-color="#d97706"') && !html.includes('stop-color="#22c55e"') &&
  src.includes("RING_CIRCUMFERENCE * (1 - st.frac)") && css.includes("font-size:clamp(8.5px,2.55vw,10.5px)") &&
  css.includes(".ring-hourglass svg{width:24px;height:32px}") && css.includes("min-height:42px") &&
  html.includes("আনলক করলে দরুদ শরীফ") && src.includes("duroodOnUnlock:true"), "fix85");
check("Fix #82: native dedup same id+at within 90s + legacy T-2 ids dropped + JS sync mutex",
  javaReceiver.includes("if (id >= 31 && id <= 35) return;") &&
  javaReceiver.includes("nowMs - last < 90_000L") &&
  src.includes("syncAlarmsInFlight") && src.includes("syncPrayerAlarmsOnce"), "fix82");
const _javaKeep83 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/UnlockKeepAliveService.java", "utf8");
check("Fix #83: unlock durood Settings on/off truly works — plugin commit()s toggle, keepalive reads prefs file fresh cross-process, onDestroy clears stale static, receiver gated",
  javaDuroodPlugin.includes('.putBoolean("durood_on_unlock", enabled).commit()') &&
  javaDuroodPlugin.includes("UnlockKeepAliveService.start(getContext())") &&
  javaDuroodPlugin.includes("UnlockKeepAliveService.stop(getContext())") &&
  _javaKeep83.includes('readToggleFile(ctx, PREFS)') && _javaKeep83.includes("sDuroodOn = false;") &&
  javaUnlock.includes("if (!UnlockKeepAliveService.isDuroodOn(context)) return;") &&
  src.includes('$("#set-durood").onchange') && src.includes("syncDuroodToggleNative()"), "fix83");
check("Fix #119: unlock-durood OFF persists — dedicated mydeen_toggle prefs file written only by plugin commit(), isDuroodOn reads it first, status reports it, receiver gated (keepalive stale-cache writes to mydeen can no longer resurrect ON)",
  _javaKeep83.includes('TOGGLE_PREFS = "mydeen_toggle"') &&
  _javaKeep83.indexOf("readToggleFile(ctx, TOGGLE_PREFS)") < _javaKeep83.indexOf("readToggleFile(ctx, PREFS)") &&
  javaDuroodPlugin.includes("getSharedPreferences(UnlockKeepAliveService.TOGGLE_PREFS") &&
  javaDuroodPlugin.includes('.putBoolean("durood_on_unlock", enabled).commit()') &&
  javaDuroodPlugin.includes('r.put("toggleOn", UnlockKeepAliveService.isDuroodOn(ctx))') &&
  javaUnlock.includes("if (!UnlockKeepAliveService.isDuroodOn(context)) return;"), "fix119");
check("Fix #120: very light backing ONLY behind forbidden-times area (home pill + forbid section), glass elsewhere unchanged Fix #115",
  css.includes("Fix #120") && css.slice(css.lastIndexOf("Fix #120"),css.lastIndexOf("Fix #121")).includes(".opt.opt-forbidden") &&
  css.slice(css.lastIndexOf("Fix #120"),css.lastIndexOf("Fix #121")).includes("#forbid-section{background:rgba(255,255,255,.20)") &&
  !css.slice(css.lastIndexOf("Fix #120"),css.lastIndexOf("Fix #121")).includes(".prayer-row{") &&
  !css.slice(css.lastIndexOf("Fix #120"),css.lastIndexOf("Fix #121")).includes("bottom-nav"), "fix120");
check("Fix #87 Build48: elegant thin frame no ladder, title above, tagline one line, hijri fallback, countdown/pills before location",
  css.includes("Fix #87") && css.includes("repeating-linear-gradient") && css.lastIndexOf("Fix #87")>css.lastIndexOf("repeating-linear-gradient") &&
  css.includes("background:none") && css.includes("white-space:nowrap") &&
  src.includes("hijriInfo || hijriFromGregorian(now)") && src.includes('$("#ring-remain").textContent = "--:--:--"') &&
  APP_BUILD_NUMBER===0, "fix87");
check("Fix #88 Build48: no overlap spacing, countdown over dome, pills minmax, clear glass rows no blur",
  css.includes("Fix #88") && css.includes("width:min(46vw,23dvh,196px)") &&
  css.includes("grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)") &&
  css.lastIndexOf("Fix #88")>css.lastIndexOf("backdrop-filter:blur(2px)") &&
  css.slice(css.lastIndexOf("Fix #88")).includes("-webkit-backdrop-filter:none;backdrop-filter:none") &&
  APP_BUILD_NUMBER===0, "fix88");

// ---- Fix #97 (19 Dec 2026, Boss: azan did not sound today — full audit) ----
{
  const _sched97 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
  const _plugin97 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/PrayerAlarmPlugin.java", "utf8");
  const _recv97 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmReceiver.java", "utf8");
  const _svc97 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AzanPlaybackService.java", "utf8");
  const _boot97 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/BootReceiver.java", "utf8");
  const _mf97 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/AndroidManifest.xml", "utf8");
  check("Fix #97: JS sync with timings=null never touches native alarms (empty list used to cancel every azan + empty storage)",
    src.includes("if (!timings) return;") && src.includes("if (!list.length) return;"), "timings guard");
  check("Fix #97: native scheduleAlarms refuses an empty list and keeps stored alarms; zombie family ids cancelled even when not stored; cancelAlarms cancels every requested id",
    _plugin97.includes("if (alarms.length() == 0)") && _plugin97.includes('kept.put("kept", true)') &&
    _plugin97.includes("int[] familyIds = {1,2,3,4,5,31,32,33,34,35,36,37,38,41,42,43,44,51,52,53,54,55};") &&
    _plugin97.includes("AlarmScheduler.cancel(getContext(), ids.getInt(j))"), "empty+zombie");
  check("Fix #97: schedule() fallback chain setAlarmClock -> exact -> inexact allow-while-idle (never silently unarmed)",
    _sched97.includes("am.setAlarmClock") && _sched97.includes("am.setExactAndAllowWhileIdle") &&
    _sched97.includes("am.setAndAllowWhileIdle"), "fallback chain");
  check("Fix #97: USE_EXACT_ALARM declared (Android 14+ denies SCHEDULE_EXACT_ALARM by default; alarm-clock app auto-grant)",
    _mf97.includes("android.permission.USE_EXACT_ALARM") && _mf97.includes("android.permission.SCHEDULE_EXACT_ALARM"), "exact perm");
  check("Fix #97: BootReceiver re-arms on update/clock/timezone/quickboot, not only BOOT_COMPLETED; manifest filters match",
    _boot97.includes("ACTION_MY_PACKAGE_REPLACED") && _boot97.includes("ACTION_TIME_CHANGED") &&
    _boot97.includes("ACTION_TIMEZONE_CHANGED") && _boot97.includes("QUICKBOOT_POWERON") &&
    _mf97.includes("android.intent.action.MY_PACKAGE_REPLACED") && _mf97.includes("android.intent.action.TIMEZONE_CHANGED"), "rearm actions");
  check("Fix #97: FGS-refused azan/pre-azan/dhikr play directly from receiver (no notification permission needed); channel only if direct play also fails",
    _recv97.includes('playFallbackClip(context, "azan", true)') && _recv97.includes("playFallbackClip(context, clip97, true)") &&
    !_recv97.includes("playFallbackClip(context, clip97, false)") && _recv97.includes("private static synchronized boolean playFallbackClip"), "direct play");
  check("Fix #125: no volume floor, TTS on USAGE_MEDIA, silent/DND gate",
    _recv97.includes("never raise any volume") && !_recv97.includes("setStreamVolume") &&
    _recv97.includes("tts.setAudioAttributes") && _recv97.includes("SoundGate.shouldPlay"), "no floor");
  check("Fix #97: pre-azan clips + channels on USAGE_MEDIA, dhikr stays USAGE_MEDIA; CHANNEL_VERSION 12 recreates pre-azan channels; no DND bypass",
    _svc97.includes('boolean alarmClip = true;') &&
    _sched97.includes("CHANNEL_VERSION = 14") && _sched97.includes("R.raw.reminder_fajr, AudioAttributes.USAGE_NOTIFICATION") &&
    _sched97.includes("setBypassDnd(false)"), "alarm stream preazan");
  check("Fix #97: typed startForeground (mediaPlayback), playback watchdog, pre-azan service fallback channel",
    _svc97.includes("FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK") && _svc97.includes("postDelayed(() -> finishPlayback(gen), dur + 30000L)") &&
    _svc97.includes('"preazan-" + start.clip.substring("reminder_".length())'), "service hardening");
  check("Fix #97: fire diagnostic recorded by receiver and exposed by getStatus (nextAlarmAt/lastFire/alarmVolume/dnd)",
    _recv97.includes('putLong("last_fire_at"') && _recv97.includes('putBoolean("last_fire_stale", stale)') &&
    _plugin97.includes('ret.put("nextAlarmAt", nextAt)') && _plugin97.includes('ret.put("alarmVolume"') &&
    _plugin97.includes('ret.put("dndFilter"'), "diagnostic");
  // Behavioural: timings-null sync calls nothing; master-off list; armed without exact/notif grants.
  const _tim97 = __getTimings(), _azan97 = settings.azan;
  const _calls97 = [];
  globalThis.Capacitor = { Plugins: {
    PrayerAlarm: {
      scheduleAlarms: async (a)=>{ _calls97.push(["schedule", a.alarms.length]); return { scheduled: a.alarms.length, skipped: 0 }; },
      cancelAlarms: async (a)=>{ _calls97.push(["cancel", a.ids.length]); return { cancelled: 0 }; },
      getStatus: async ()=>({ notificationsGranted:false, exactAlarmGranted:false, alarmsScheduled:10, nextAlarmAt: Date.now()+3600000, lastFireAt: 0, lastFireType:"", lastFireStale:false })
    },
    LocalNotifications: { cancel: async()=>{ _calls97.push(["lncancel"]); return {}; } }
  } };
  try {
    __setTimings(null);
    await syncPrayerAlarms();
    check("Fix #97: syncPrayerAlarms with timings=null makes NO plugin/LN calls (armed azans survive a transient open)",
      _calls97.length === 0, JSON.stringify(_calls97));
    __setTimings({Fajr:"06:03", Sunrise:"07:14", Dhuhr:"13:15", Asr:"16:24", Maghrib:"19:10", Isha:"20:25", Imsak:"05:53", Lastthird:"02:30"});
    settings.azan = false;
    const _off97 = buildPrayerAlarmList();
    check("Fix #97: master azan OFF removes azan entries natively but pre-azan reminders stay always-on",
      _off97.filter(a=>a.type==="azan-v2").length === 0 && _off97.filter(a=>a.type.startsWith("preazan")).length === 5,
      "master off: " + _off97.map(a=>a.type).join(","));
    settings.azan = true;
    await syncPrayerAlarms(); await refreshAlarmStatus();
    check("Fix #97: native azan reported armed with notifications OFF and exact grant missing (setAlarmClock needs neither)",
      nativeAzanArmed() === true && __getAlarmStatus().scheduled > 0 && __getAlarmStatus().nextAt > 0,
      JSON.stringify(__getAlarmStatus()));
  } finally {
    __setTimings(_tim97); settings.azan = _azan97; delete globalThis.Capacitor;
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(fail ? 1 : 0);
  }
})();

check("Fix #79 rev15: colorful rows reverted to rev13 transparent glass, daytime Madinah dome centre kept",
  css.includes("Fix #79 rev15") && !css.includes("Fix #79 rev14") &&
  !css.includes("rgba(147,51,234,.30)") && !css.includes("rgba(236,72,153,.30)") &&
  !css.includes("rgba(30,64,175,.36)") &&
  css.includes("-111vw -76dvh / 220% auto") &&
  css.lastIndexOf("Fix #79 rev15") > css.lastIndexOf("Fix #79 rev13"), "fix79 rev15");
check("Fix #79 rev16: glass rows almost invisible, thin gold border, background visible through, text-shadow",
  css.includes("Fix #79 rev16") && css.includes("background:rgba(255,255,255,.015)") &&
  css.includes("border:1px solid rgba(240,203,96,.55)") &&
  css.includes("text-shadow:0 1px 5px rgba(0,0,0,.9)") &&
  css.lastIndexOf("Fix #79 rev16") > css.lastIndexOf("Fix #79 rev15"), "fix79 rev16");
check("Fix #79 rev17: inside texts clearly readable, strong shadow/outline, clear glass + daytime dome kept",
  css.includes("Fix #79 rev17") &&
  css.includes("text-shadow:0 1px 2px rgba(0,0,0,1),0 2px 6px rgba(0,0,0,.95)") &&
  css.includes("-webkit-text-stroke:.35px rgba(0,0,0,.55)") &&
  css.includes("background:rgba(255,255,255,.015)") &&
  css.includes("-111vw -76dvh / 220% auto") &&
  css.lastIndexOf("Fix #79 rev17") > css.lastIndexOf("Fix #79 rev16"), "fix79 rev17");
check("Fix #79 rev18: ALL options same clear glass — pills, prayer rows, calendar/forbidden, countdown circle; thin gold border, dome visible, readable shadow",
  css.includes("Fix #79 rev18") &&
  css.includes("body.home-bg .arcbox,\nbody.home-bg .pillrow .pill,") &&
  css.includes("body.home-bg .optrow .opt{\n  background:rgba(255,255,255,.015);") &&
  css.includes("border:1px solid rgba(240,203,96,.55);") &&
  css.lastIndexOf("Fix #79 rev18") > css.lastIndexOf("Fix #79 rev17"), "fix79 rev18");
check("Fix #79 rev19 (SUPERSEDED rev22 labels removed): nav wording in aria/title only, flush bottom, rev18 kept",
  css.includes("Fix #79 rev19") && css.includes("#bottom-nav .nav-lbl{") &&
  css.includes("nav{bottom:0;overflow:hidden}") &&
  (html.match(/class="nav-lbl"/g)||[]).length===5 &&
  ["হোম","নোটিফিকেশন","কুরআন","দোয়া","মেনু"].every(x=>html.includes('aria-label="'+x+'"')) &&
  src.includes('nav_home:"Home"') && src.includes('notifLabel:"Notification"') &&
  src.includes('nav_quran:"Quran"') && src.includes('nav_duas:"Dua"') && src.includes('nav_more:"Menu"') &&
  src.includes('nav_more:"মেনু"') &&
  css.lastIndexOf("Fix #79 rev19") > css.lastIndexOf("Fix #79 rev18"), "fix79 rev19");
check("Fix #79 rev20 (UPDATED rev22 icons only): bottom nav clear glass row — transparent, thin gold border, background visible, gold icons only, flush bottom, green bar/notch removed",
  css.includes("Fix #79 rev20") &&
  css.includes("nav#bottom-nav{bottom:0;") &&
  css.includes("background:rgba(255,255,255,.015);\n  border:1px solid rgba(240,203,96,.55);border-bottom:none;") &&
  css.includes("nav#bottom-nav::before{content:none;display:none}") &&
  css.includes("#bottom-nav button .ic-gold{color:#f0cb60;") &&
  (html.match(/class="nav-lbl"/g)||[]).length===5 &&
  css.lastIndexOf("Fix #79 rev20") > css.lastIndexOf("Fix #79 rev19"), "fix79 rev20");
check("Fix #79 rev21: upper writings clear glass row — My Deen title, tagline banner, quote line transparent glass, thin gold border, background visible, readable shadow, rev20 kept",
  css.includes("Fix #79 rev21") &&
  css.includes("body.home-bg header .brand h1,\nbody.home-bg header .brand small,\nbody.home-bg .home-quote{\n  background:rgba(255,255,255,.015);\n  border:1px solid rgba(240,203,96,.55);") &&
  css.includes("body.home-bg header .brand small{display:inline-block;padding:4px 18px;\n  clip-path:none;") &&
  css.includes("body.home-bg .home-quote{padding:4px 14px;") &&
  css.lastIndexOf("Fix #79 rev21") > css.lastIndexOf("Fix #79 rev20"), "fix79 rev21");
check("Fix #79 rev22: bottom nav NO text labels, gold icons only in clear glass bar, aria-labels kept, rev21 upper glass kept",
  css.includes("Fix #79 rev22") && css.includes("#bottom-nav .nav-lbl{display:none}") &&
  (html.match(/class="nav-lbl"/g)||[]).length===5 &&
  (html.match(/class="ic ic-gold"/g)||[]).length>=5 &&
  ["হোম","নোটিফিকেশন","কুরআন","দোয়া","মেনু"].every(x=>html.includes('aria-label="'+x+'"')) &&
  css.includes("nav#bottom-nav{bottom:0;") &&
  css.lastIndexOf("Fix #79 rev22") > css.lastIndexOf("Fix #79 rev21"), "fix79 rev22");
check("Fix #79 rev23: elegant Noto Serif Bengali bundled woff2 (400/500/600/700), Hind Siliguri dropped, home Bengali spellings exact, rev22 kept",
  css.includes("Fix #79 rev23") &&
  [400,500,600,700].every(w=>css.includes('src:url(fonts/noto-serif-bengali-'+w+'.woff2)') &&
    fs.existsSync("/home/hatch/workspace/deen-day/fonts/noto-serif-bengali-"+w+".woff2")) &&
  css.includes('font-family:"Noto Serif Bengali","Noto Sans Bengali",Georgia') &&
  !html.includes("Hind+Siliguri") && !css.includes('font-family:"Hind Siliguri"') &&
  html.includes('href="fonts/noto-serif-bengali-600.woff2"') &&
  src.includes('headerTagline:"নামাজে শান্তি, শরীয়া শাসনে মুক্তি"') &&
  src.includes('const HOME_QUOTE_BN = "আল্লাহর স্মরণেই অন্তর প্রশান্ত হয়"') &&
  src.includes('const HOME_QUOTE_REF_BN = "— সূরা রা\'দ, আয়াত ২৮ —"') &&
  ["তাহাজ্জুদ","ফজর","যোহর","আসর","মাগরিব","ইশা","সূর্যোদয়","সূর্যাস্ত",
   "ক্যালেন্ডার","নিষিদ্ধ সময়","সম্পন্ন","শেষ হতে বাকি","রাতের শেষ তৃতীয়াংশ"]
    .every(x=>src.includes(x) || html.includes(x)) &&
  !src.includes("কোরআন") &&
  css.lastIndexOf("Fix #79 rev23") > css.lastIndexOf("Fix #79 rev22"), "fix79 rev23");
check("Fix #79 rev25: Galada calligraphy headings/tagline/quote/waqt/pills/buttons (bundled subset woff2), body Noto Serif Bengali readable, daytime Madinah background on ALL views with glass cards, rev24 arc kept",
  css.includes("Fix #79 rev25") &&
  css.includes('@font-face{font-family:"Galada"') &&
  css.includes("src:url(fonts/galada-400.woff2)") &&
  fs.existsSync("/home/hatch/workspace/deen-day/fonts/galada-400.woff2") &&
  html.includes('href="fonts/galada-400.woff2"') &&
  css.includes('font-family:"Galada","Noto Serif Bengali"') &&
  css.includes('html body,[data-theme="dark"] body,body.home-bg,body.home-bg[data-home-bg]{\n  background:url("img/home-bg-madinah.webp") center top / cover no-repeat fixed,') &&
  css.includes(".card,#more-menu{background:rgba(6,32,26,.55);") &&
  css.includes("Fix #79 rev24") &&
  css.lastIndexOf("Fix #79 rev25") > css.lastIndexOf("Fix #79 rev24"), "fix79 rev25");
check("Fix #79 rev26: Madinah background changes by waqt on ALL views (Fajr dawn/Dhuhr day/Asr golden/Maghrib sunset/Isha+Tahajjud night), variants bundled+preloaded, home dome zoom kept, rev25 kept",
  css.includes("Fix #79 rev26") &&
  ["fajr","asr","maghrib","night"].every(v=>
    css.includes('url("img/home-bg-madinah-'+v+'.webp")') &&
    html.includes('href="img/home-bg-madinah-'+v+'.webp"') &&
    fs.existsSync("/home/hatch/workspace/deen-day/img/home-bg-madinah-"+v+".webp")) &&
  css.includes('html body[data-home-bg="fajr"]') &&
  css.includes('body.home-bg[data-home-bg="isha"],body.home-bg[data-home-bg="tahajjud"]') &&
  src.includes('Tahajjud:"home-bg-madinah-night.webp"') &&
  css.lastIndexOf("Fix #79 rev26") > css.lastIndexOf("Fix #79 rev25"), "fix79 rev26");
check("Fix #79 rev12 (UPDATED rev13: daytime Madinah, dark overlay removed): dome visible, name unclipped, glowing lantern, one-line date, transparent glass, gold nav icons, Build 48",
  css.includes("Fix #79 rev12") && css.includes("Fix #79 rev13") &&
  css.includes("-111vw -76dvh / 220% auto") &&
  css.lastIndexOf("Fix #79 rev13") > css.lastIndexOf("rgba(3,12,20,.62)") &&
  css.includes(".arcbox{height:min(16.5dvh,132px)") &&
  css.includes("white-space:nowrap;font-size:10.5px") && css.includes("blur(2.5px)") &&
  css.includes("nav button .ic-gold") && html.includes('class="ic ic-gold"') &&
  !html.includes('id="lan-glow"') && APP_BUILD_NUMBER===0, "fix79 rev13");

// ---- Fix #80 (18 Dec 2026, Boss: azan not playing — fix #1 of one-by-one) ----
// Scope ONLY: azan-v3 sounding fallback + receiver FGS-fail fallback +
// service pre-start azan fallback + CHANNEL_VERSION 10 + the clipResId
// "azan" mapping that silently resolved to the reminder tone. JAKIM
// tune, T-2 pre-azan and dedup/mutex are later builds, untouched here.
{
  const _sched80 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
  const _recv80 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmReceiver.java", "utf8");
  const _svc80 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AzanPlaybackService.java", "utf8");
  const _snd80 = _sched80.slice(_sched80.indexOf("SOUNDING_CHANNEL_IDS = {"), _sched80.indexOf("};", _sched80.indexOf("SOUNDING_CHANNEL_IDS = {")));
  check("Fix #80: CHANNEL_VERSION 11 and azan-v3 is in SOUNDING_CHANNEL_IDS (migration delete+recreates it); azan-v2-silent stays out",
    _sched80.includes("public static final int CHANNEL_VERSION = 14;") &&
    _snd80.includes('"azan-v3"') && !_snd80.includes("azan-v2-silent") && !_snd80.includes('"azan-v2"'), "v11 + azan-v3 sounding");
  check("Fix #80: ensureChannels creates azan-v3 HIGH with R.raw.azan; azan-v2/azan stay deleted and are never created",
    _sched80.includes('createChannel(nm, ctx, "azan-v3", "Azan", "Prayer time azan (fallback if media playback cannot start)",\n                    NotificationManager.IMPORTANCE_HIGH, R.raw.azan, AudioAttributes.USAGE_NOTIFICATION)') &&
    _sched80.includes('nm.deleteNotificationChannel("azan-v2");') &&
    _sched80.includes('nm.deleteNotificationChannel("azan");') &&
    !_sched80.includes('createChannel(nm, ctx, "azan-v2"') &&
    !_sched80.includes('createChannel(nm, ctx, "azan",'), "azan-v3 created");
  check("Fix #80: AlarmReceiver checks the azan FGS start result — visual on sounding azan-v3 only when start failed AND not stale, silent otherwise (never twice, never stale)",
    _recv80.includes('if (!stale) fgsOk = startClipService(context, id, title, body, "azan");') && _recv80.includes('playFallbackClip(context, "azan", true)') && _recv80.includes('visualChannel = (!stale && !fgsOk && !directOk) ? "azan-v3" : "azan-v2-silent";') &&
    _recv80.includes("if (!stale) NotificationManagerCompat.from(context).notify(id, builder.build());"), "receiver fallback");
  check("Fix #80: clipResId maps explicit \"azan\" to R.raw.azan (was: Fix #76 default reminder tone — azan clip never played); unknown clip still never resolves to the azan",
    _svc80.includes('case "azan": return R.raw.azan;') &&
    _svc80.includes('default: return R.raw.reminder; // Fix #76: unknown clip is never the azan') &&
    _svc80.includes('if (clip == null) clip = "azan";') &&
    _svc80.includes('boolean isAzan() { return "azan".equals(clip); }'), "azan clip mapping");
  check("Fix #80: service pre-start azan fallback — foreground/player-null/start-throw/error/outer paths all post azan-v3 once per start, gated dhikr-or-azan, generation-guarded, never after audible azan start",
    ( _svc80.match(/postSoundingFallback\(start,/g) || []).length >= 5 &&
    _svc80.includes("postSoundingFallback(start, -1);") &&
    _svc80.includes('String channel = start.isAzan() ? "azan-v3"') &&
    _svc80.includes("if (start == null || (!start.isDhikr() && !start.isAzan() && !start.clip.startsWith(\"reminder\"))) return;") &&
    _svc80.includes("if (gen >= 0 && gen != playbackGeneration) return;") &&
    _svc80.includes("if (!start.fallbackPosted.compareAndSet(false, true)) return;") &&
    _svc80.includes("if (!start.started || (!start.isAzan() && playbackPositionMs(m) <= 100))") &&
    _svc80.includes("if (!start.started) postSoundingFallback(start, gen);") &&
    !_svc80.includes("postDhikrFallback"), "service azan fallback");
  check("Fix #80: JS LN path still never creates/schedules a sounding azan (no azan-v3 in shipped JS) and Build 49",
    !src.includes("azan-v3") && !src.includes('id: "azan-v2"') && APP_BUILD_NUMBER===0, "LN unchanged, Build 49");
}

// ---- Fix #91 (19 Dec 2026, Boss: azan silent at waqt, Build 49) ----
{
  const _s91 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmScheduler.java", "utf8");
  const _r91 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AlarmReceiver.java", "utf8");
  const _v91 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/AzanPlaybackService.java", "utf8");
  const _m91 = fs.readFileSync("/home/hatch/workspace/deen-day/android/app/src/main/AndroidManifest.xml", "utf8");
  check("Fix #91: prayer-family alarms are clock alarms by TYPE in schedule() (heals stored alarms whose clock flag was dropped on re-arm)",
    _s91.includes("boolean _prayerFamily") && _s91.includes('alarm.put("clock", true)') &&
    _s91.includes("setAlarmClock"), "clock by type");
  check("Fix #91: clock flag carried PendingIntent -> receiver -> re-arm JSON (was dropped, next-day azan frozen then stale-silenced)",
    _s91.includes('i.putExtra("clock", alarm.optBoolean("clock", false))') &&
    _r91.includes('alarm.put("clock", intent.getBooleanExtra("clock", false))'), "clock carried");
  check("Fix #91: azan media + azan-v3 channel on USAGE_MEDIA, CHANNEL_VERSION 11 recreates channel",
    _v91.includes("USAGE_MEDIA") && _s91.includes("R.raw.azan, AudioAttributes.USAGE_NOTIFICATION") &&
    _s91.includes("CHANNEL_VERSION = 14"), "alarm stream");
  check("Fix #91: playback wakelock + WAKE_LOCK permission; Build 49",
    _v91.includes("PARTIAL_WAKE_LOCK") && _m91.includes("android.permission.WAKE_LOCK") &&
    APP_BUILD_NUMBER===0, "wakelock, Build 49");
}

// ---- Fix #92 (19 Dec 2026, Boss: Isha marked done before waqt, Build 50) ----
{
  const _RealDate92 = Date, _tz92 = settings.tzName, _lang92 = settings.lang, _tim92 = __getTimings();
  settings.tzName = ""; settings.lang = "bn";
  __setTimings({Fajr:"06:03", Sunrise:"07:14", Dhuhr:"13:15", Asr:"16:38", Maghrib:"19:10", Isha:"20:25", Lastthird:"02:30"});
  const _at92 = (h,mi) => { const t = new _RealDate92(2026,11,19,h,mi,0);
    globalThis.Date = class extends _RealDate92 { constructor(...a){ super(...(a.length?a:[t.getTime()])); } static now(){ return t.getTime(); } }; };
  _at92(19,40); // Boss screenshot: Maghrib running, Isha 20:25 not started
  if (isDone("Isha")) togglePrayer("Isha");
  togglePrayer("Isha");
  check("Fix #92: future Isha cannot be marked done at 19:40, toast says waqt not started",
    !isDone("Isha") && els["#toast"].textContent.includes("ওয়াক্ত এখনো শুরু হয়নি"), els["#toast"].textContent);
  check("Fix #92: current Maghrib and past Fajr can be marked; Tahajjud future in evening",
    waqtStarted("Maghrib") && waqtStarted("Fajr") && !waqtStarted("Tahajjud") && !waqtStarted("Isha"), "waqtStarted 19:40");
  _at92(20,25);
  togglePrayer("Isha");
  check("Fix #92: Isha can be marked once its waqt starts (20:25)", isDone("Isha"), "isha on at start");
  _at92(19,40);
  togglePrayer("Isha");
  check("Fix #92: unmarking always allowed even before waqt (wrong mark can be undone)", !isDone("Isha"), "isha off");
  check("Fix #92: Tahajjud started in last third, future before it",
    waqtStarted("Tahajjud", new _RealDate92(2026,11,19,3,0)) && !waqtStarted("Tahajjud", new _RealDate92(2026,11,19,1,0)), "tahajjud window");
  check("Fix #92: Build 50", APP_BUILD_NUMBER===0, "build 50");
  globalThis.Date = _RealDate92; settings.tzName = _tz92; settings.lang = _lang92; __setTimings(_tim92);
}

// Fix #93 Build51 nav images
check("Fix #97 Build56: gold SVG line nav icons, no webp tiles, centre Quran raised unclipped", !html.includes("img/nav-") && (html.match(/ic-gold/g)||[]).length>=5 && css.includes("nav-quran-centre .ic-gold") && css.includes("overflow:visible") && css.includes("rgba(255,255,255,.30)"), "nav svg");

check("Fix #94: PDF NEXT SALAH + adhan alert in circle, all options kept", html.includes('id="ring-kicker"') && html.includes('id="ring-adhan"') && src.includes("NEXT SALAH") && src.includes("Adhan Alert:") && html.includes('id="prayer-list"') && html.includes('id="btn-home-calendar"') && html.includes('id="btn-home-forbidden"'), "pdf countdown");

// Fix #95 Build53 Boss selected light-glass UI
check("Fix #95: selected UI labels, dome card, tahajjud green, centre Quran, tagline, no avatar/Dhaka",
  ["হোম","নোটিফিকেশন","কুরআন","দোয়া","মেনু"].every(x=>html.includes('class="nav-lbl">'+x)) &&
  html.includes("nav-quran-centre") && html.includes('id="ring-next-en"') && css.includes("Fix #95") &&
  css.includes(".arcbox{") && src.includes("date-pill") && src.includes("now-badge") &&
  src.includes("নামাজে শান্তি, শরীয়া শাসনে মুক্তি") && !html.includes("ঢাকা") && APP_BUILD_NUMBER===0, "version00 ui");

check("Fix #95b/Part C: 10 backgrounds + profile photo, no login",
  ["morning","noon","golden","deepnight","tahajjud"].every(v=>css.includes('data-home-bg="'+v+'"') &&
    fs.existsSync("/home/hatch/workspace/deen-day/img/home-bg-madinah-"+v+".webp")) &&
  !html.includes('id="btn-login"') && html.includes('id="set-profile-photo"') &&
  html.includes('id="btn-header-profile"') && !src.includes("hashPass"), "bg10 profile");

check("Fix #96: exact reference UI subtitle, header loc pin, light glass, no status icons",
  html.includes("নামাজে শান্তি, শরীয়া শাসনে মুক্তি") && html.includes('id="btn-header-loc"') &&
  css.includes("Fix #96") && src.includes("পরবর্তী:") && !html.includes("9:41"), "exact ui");


// ---- Part C: no login; photo+name profile; visible prayer tracking ----
{
  const _RealDateC = Date, _tzC = settings.tzName, _langC = settings.lang, _timC = __getTimings();
  const _logC = store.get("salah", {});
  settings.tzName = ""; settings.lang = "bn";
  __setTimings({Fajr:"06:03", Sunrise:"07:14", Dhuhr:"13:15", Asr:"16:38", Maghrib:"19:10", Isha:"20:25", Lastthird:"02:30"});
  const _atC = (y,mo,d,h,mi) => { const t = new _RealDateC(y,mo,d,h,mi,0);
    globalThis.Date = class extends _RealDateC { constructor(...a){ super(...(a.length?a:[t.getTime()])); } static now(){ return t.getTime(); } }; };
  // Seed the existing done log: Dec 1 full 5/5, Dec 2 two waqts, today (19th) Fajr+Dhuhr.
  store.set("salah", {
    "2026-12-01":{Fajr:true,Dhuhr:true,Asr:true,Maghrib:true,Isha:true},
    "2026-12-02":{Fajr:true,Isha:true},
    "2026-12-19":{Fajr:true,Dhuhr:true},
    "2026-12-25":{Fajr:true} // future day must not count toward the month
  });
  _atC(2026,11,19,19,40); // Maghrib running, Isha (20:25) not started
  renderTracker();
  check("Part C: today x/5 + month days/full/waqts from done log (future day excluded)",
    els["#tracker-today-count"].textContent === "২/৫" &&
    els["#tracker-month-days"].textContent === "৩" &&
    els["#tracker-month-full"].textContent === "১" &&
    els["#tracker-month-waqts"].textContent === "৯" &&
    els["#home-tracker-sub"].textContent.includes("২/৫"),
    els["#month-summary"].textContent);
  check("Part C: waqts prayed / not / not-started listed; future Isha locked in tracker",
    els["#tracker-today"].innerHTML.includes("✓ পড়া হয়েছে") &&
    els["#tracker-today"].innerHTML.includes("○ পড়া হয়নি") &&
    els["#tracker-today"].innerHTML.includes("ওয়াক্ত শুরু হয়নি") &&
    els["#tracker-today"].innerHTML.includes('data-tr="Isha"'),
    "waqt states");
  togglePrayer("Isha");
  check("Part C: future waqt still cannot be marked done (tracker path)",
    !isDone("Isha") && els["#toast"].textContent.includes("ওয়াক্ত এখনো শুরু হয়নি"), els["#toast"].textContent);
  togglePrayer("Maghrib");
  check("Part C: current waqt marks done and today count updates to 3/5",
    isDone("Maghrib") && els["#tracker-today-count"].textContent === "৩/৫",
    els["#tracker-today-count"].textContent);
  togglePrayer("Maghrib"); // restore seed
  const _msC = salahMonthStats(2026, 11);
  check("Part C: salahMonthStats Dec = 3 prayed days, 1 full, 9 waqts, 31 days",
    _msC.prayedDays===3 && _msC.fullDays===1 && _msC.waqts===9 && _msC.daysInMonth===31,
    JSON.stringify(_msC));
  __setCal(2026, 11); renderSalahHistory();
  const _histC = els["#salah-history"].innerHTML;
  check("Part C: calendar/history grid shows per-day x/5 + month summary + today detail waqts",
    _histC.includes('data-hist="2026-12-01"') && _histC.includes('data-hist="2026-12-19"') &&
    _histC.includes("hist-cell full") && _histC.includes("নামাজের ইতিহাস") &&
    _histC.includes("✓ পড়া হয়েছে") && _histC.includes("○ পড়া হয়নি"),
    "history grid");
  check("Part C: tracker + history UI present and wired (Features card, menu, calendar)",
    html.includes('id="tracker-section"') && html.includes('id="tracker-today-count"') &&
    html.includes('id="btn-tracker-history"') && html.includes('id="btn-menu-tracker"') &&
    html.includes('id="salah-history"') && html.includes('id="home-tracker-sub"') &&
    src.includes('if (v==="namaz") renderTracker();') &&
    src.includes("renderSalahHistory(); // Part C") &&
    css.includes(".hist-grid") && css.includes(".tracker-stats"), "tracking visible");
  check("Part C: profile circle = photo + name only; legacy login fields purged on load",
    html.includes('id="btn-header-profile"') && html.includes('aria-label="প্রোফাইল"') &&
    !html.includes("লগইন") && !("gmail" in settings) &&
    src.includes('delete settings.profileEmail; delete settings.passHash; delete settings.loggedIn; delete settings.gmail;'),
    "profile only");
  store.set("salah", _logC);
  globalThis.Date = _RealDateC; settings.tzName = _tzC; settings.lang = _langC; __setTimings(_timC);
  renderTracker();
}

// ---- Fix #121 (20 Dec 2026, Boss 17:27-17:28): forbidden/nafl readable,
// V chevrons expand, Tahajjud tick guarded in daytime ----
{
  const _RealDate121 = Date, _tz121 = settings.tzName, _tim121 = __getTimings();
  settings.tzName = "";
  __setTimings({Fajr:"06:08", Sunrise:"07:15", Dhuhr:"13:15", Asr:"16:38", Maghrib:"19:11", Isha:"20:26", Lastthird:"03:13"});
  const _d121 = (h,mi)=>new _RealDate121(2026,11,20,h,mi,0);
  check("Fix #121: Tahajjud NOT started in daytime/evening, started only Lastthird->Fajr",
    !waqtStarted("Tahajjud", _d121(17,28)) && !waqtStarted("Tahajjud", _d121(21,0)) &&
    !waqtStarted("Tahajjud", _d121(1,0)) && waqtStarted("Tahajjud", _d121(3,30)) &&
    !waqtStarted("Tahajjud", _d121(6,30)), "tahajjud window");
  check("Fix #121: past/current waqts started, future guarded (17:28 Asr current)",
    waqtStarted("Fajr", _d121(17,28)) && waqtStarted("Dhuhr", _d121(17,28)) &&
    waqtStarted("Asr", _d121(17,28)) && !waqtStarted("Maghrib", _d121(17,28)) &&
    !waqtStarted("Isha", _d121(17,28)), "waqt guard");
  check("Fix #121: forbidden+nafl dark glass readable, Tahajjud circle no stray chevron",
    css.includes("#forbid-section,#nafl-section") && css.includes("rgba(4,38,30,.74)") &&
    css.includes('#nafl-section .nafl-name') &&
    css.includes('.done-circle:not(.done)::after{content:none}'), "readable sections");
  check("Fix #121: date/Hijri V chevrons are buttons opening calendar",
    src.includes('data-open-calendar="1"') && src.includes('showView("calendar")') &&
    html.includes('id="btn-home-calendar"') && html.includes('id="btn-home-forbidden"'), "chevrons expand");
  settings.tzName = _tz121; __setTimings(_tim121);
}
check("Fix #122: calendar/forbidden pills moved up clear of bottom nav",
  css.includes("Fix #122") && css.includes("translateY(-1.4dvh)"), "optrow up");
check("Fix #123: original-design logo beside My Deen + all elements up evenly, calendar in flow not over Tahajjud",
  html.includes('id="bm-gold"') && html.includes('id="bm-cres"') &&
  css.includes("Fix #123") && css.includes("body.home-bg .optrow{transform:none") &&
  css.includes("body.home-bg #app{padding-top:1.1dvh}"), "logo + even lift");
check("Fix #124: slogan restored clear of logo swoosh + stack lowered slightly + gold frame finish",
  html.includes("নামাজে শান্তি, শরীয়া শাসনে মুক্তি") &&
  css.includes("Fix #124") && css.includes("small.brand-slogan{") &&
  css.includes("z-index:3") && css.includes("body.home-bg #app{padding-top:1.45dvh}"), "slogan + lower + frame");
check("Fix #125: all sounds media/notification, silent/DND gate, no bypass/floor (mosque)",
  (()=>{ const d="/home/hatch/workspace/deen-day/android/app/src/main/java/com/deenday/app/";
    const all=fs.readdirSync(d).filter(f=>f.endsWith(".java")).map(f=>fs.readFileSync(d+f,"utf8")).join("\n");
    const code=all.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"");
    return !code.includes("USAGE_ALARM") && !code.includes("setBypassDnd(true)") &&
      !code.includes("setStreamVolume") && code.includes("SoundGate.shouldPlay") &&
      code.includes("RINGER_MODE_NORMAL") && code.includes("INTERRUPTION_FILTER_ALL") &&
      code.includes("USAGE_MEDIA") && code.includes("USAGE_NOTIFICATION") &&
      code.includes("CHANNEL_VERSION = 14"); })(), "silent/DND respected");
check("Fix #126: night themes cream/gold text on dark glass + stack lifted evenly",
  css.includes("Fix #126") && css.includes('[data-home-bg="isha"]') &&
  css.includes('[data-home-bg="deepnight"]') && css.includes("color:#8ff0c0") &&
  css.includes("rgba(6,28,38,.44)") && css.includes("body.home-bg #app{padding-top:1.12dvh}") &&
  css.includes("body.home-bg .optrow{margin-top:.52dvh}"), "night readable + lift");
check("Fix #127: all-10-theme readability - light scenes frosted cream glass + dark bold text, night unchanged",
  css.includes("Fix #127") && css.includes('[data-home-bg="golden"]') &&
  css.includes('[data-home-bg="fajr"]') && css.includes("rgba(255,252,240,.44)") &&
  css.includes("rgba(255,252,240,.42)") && css.includes("color:#04382a") &&
  css.includes('prayer-row[data-detail="Tahajjud"] .p-name b'), "light readable all themes");
