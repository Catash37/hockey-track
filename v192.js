'use strict';
// Recovery snapshots are device observations, independent of athlete-reported readiness.
const recoveryMetricKeys=['sleepMins','sleepScore','hrv','rhr'];
function recoveryNum(...values){for(const v of values){if(v!==null&&v!==undefined&&v!==''&&typeof v!=='boolean'&&Number.isFinite(Number(v)))return Number(v);}return null;}
function recoveryRows(x){
 if(Array.isArray(x))return x;
 for(const k of ['data','dailySleepSummaries','sleepSummaries','hrvSummaries','dailySummaries','summaries']){if(Array.isArray(x?.[k]))return x[k];if(x?.[k]&&typeof x[k]==='object'){const rows=recoveryRows(x[k]);if(rows.length)return rows;}}
 return x&&typeof x==='object'?[x]:[];
}
function recoveryDateOf(r){const v=r?.calendarDate??r?.date??r?.dailySleepDTO?.calendarDate??r?.hrvSummary?.calendarDate;return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}/.test(v)?v.slice(0,10):null;}
function recoveryRow(x,d,allowUndated=false){const rows=recoveryRows(x);return rows.find(r=>recoveryDateOf(r)===d)||(allowUndated&&rows.length===1&&!recoveryDateOf(rows[0])?rows[0]:{});}
function normalizeGarminRecovery(x,d,{historical=false,observedAt=new Date().toISOString()}={}){
 const sr=recoveryRow(x.sleep,d,!historical),s=sr.dailySleepDTO||sr,hr=recoveryRow(x.hrv,d,!historical),h=hr.hrvSummary||hr,dr=recoveryRow(x.daily,d,!historical);
 const sSeconds=recoveryNum(s.sleepTimeSeconds,s.totalSleepSeconds),b=recoveryNum(dr.bodyBattery?.latestValue,dr.bodyBatteryMostRecentValue);
 const out={date:d,source:'Garmin',sleepMins:sSeconds===null?null:sSeconds/60,sleepScore:recoveryNum(s.sleepScores?.overall?.value,s.sleepScore?.value,s.sleepScore,sr.sleepScore),hrv:recoveryNum(h.lastNightAvg,h.lastNightAverage,h.overnightAverage),rhr:recoveryNum(dr.heartRate?.restingValue,dr.restingHeartRate,dr.restingHeartRateValue)};
 if(b!==null){if(historical)out.batteryLast=b;else{out.battery=b;out.batteryObservedAt=observedAt;}}
 return out;
}
function mergeRecoveryObservation(old,next){
 const out={...old,date:next.date,source:'Garmin'};
 for(const k of [...recoveryMetricKeys,'batteryLast','battery','batteryObservedAt'])if(next[k]!==null&&next[k]!==undefined)out[k]=next[k];
 return out;
}
function validRecoveryObservation(h){return [...recoveryMetricKeys,'battery','batteryLast'].some(k=>Number.isFinite(h[k]));}
function makeRecoverySnapshot(d){
 const h=data.garminHealth?.[d];if(!h)return null;
 const snapshot={date:d,source:'Garmin',savedAt:new Date().toISOString()};
 for(const k of recoveryMetricKeys)if(Number.isFinite(h[k]))snapshot[k]=h[k];
 // Only a same-day observation with a known retrieval time becomes a check-in Battery.
 if(h.batteryObservedAt&&garminDate(h.batteryObservedAt)===d&&Number.isFinite(h.battery)){
  snapshot.battery=h.battery;snapshot.batteryObservedAt=h.batteryObservedAt;
 }
 return validRecoveryObservation(snapshot)?snapshot:null;
}
function recoverySleepBand(min){return !Number.isFinite(min)||min<0?null:min<360?'<6':min>=540?'9+':String(Math.floor(min/60));}
let recoverySyncStatus='',recoverySyncDate='',recoveryRangeStatus='',recoveryRangeBusy=false;
function metricText(h,k){
 const n=h?.[k];if(!Number.isFinite(n))return '—';
 return k==='sleepMins'?displayExposure(n/60)+' h':k==='rhr'?displayExposure(n)+' bpm':k==='hrv'?displayExposure(n)+' ms':displayExposure(n);
}
function observationTime(t){try{return new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',hour:'numeric',minute:'2-digit',day:'numeric',month:'short'}).format(new Date(t))}catch{return 'unknown time'}}
function garminHealthContents(d){
 const h=data.garminHealth?.[d],snap=recovery()[d]?.garminSnapshot,shown=snap||h;
 // Never present old, untimestamped prototype values or historical last values as morning readings.
 const battery=snap?(snap.batteryObservedAt?snap:null):h?.batteryObservedAt?h:null,live=d===today(),bb=Number.isFinite(battery?.battery)?battery.battery:'—';
 return '<div class="recovery-health-title"><b>Garmin recovery</b><small>'+(snap?'Saved check-in snapshot':live?'Device observations':'Historical observations')+'</small></div><div class="grid">'+tile('Sleep',metricText(shown,'sleepMins'))+tile('Sleep score',metricText(shown,'sleepScore'))+tile('Overnight HRV',metricText(shown,'hrv'))+tile('Resting HR',metricText(shown,'rhr'))+tile('Body Battery',bb)+'</div>'+
 (battery?.batteryObservedAt?'<p class="muted">Body Battery observed '+esc(observationTime(battery.batteryObservedAt))+(snap?.batteryObservedAt?' · saved with check-in':' · latest available when synced')+'.</p>':Number.isFinite(h?.batteryLast)?'<p class="muted">Historical last Body Battery: '+esc(h.batteryLast)+' (not a check-in reading).</p>':'')+
 (snap?'<p class="muted">Saved observations stay unchanged when Garmin refreshes.</p>':'')+
 '<button type="button" id="importHealth" '+(garminHealthBusy?'disabled':'')+'>'+ (live?'Sync Garmin recovery':'Import this date')+'</button><p id="healthStatus" role="status" class="muted">'+esc(recoverySyncDate===d&&recoverySyncStatus?recoverySyncStatus:(h?'Device observations, not a readiness score.':'Garmin data optional; manual check-in still works.'))+'</p>';
}
function garminHealthPanel(d){return '<div id="garminRecoveryPanel" class="recovery-health" data-date="'+esc(d)+'">'+garminHealthContents(d)+'</div>';}
function fillGarminSleep(){
 const f=$('#recoveryForm');if(!f||!f.elements?.date)return;
 const d=f.elements.date.value,h=data.garminHealth?.[d],band=recoverySleepBand(h?.sleepMins);
 if(!band||recovery()[d]?.sleep||f.elements.sleep?.value)return;
 for(const input of f.querySelectorAll('input[name="sleep"]'))input.checked=input.value===band;
 // The existing input listener persists the draft without redrawing the form.
 f.dispatchEvent(new Event('input',{bubbles:true}));
}
function paintGarminRecovery(){
 const f=$('#recoveryForm'),p=$('#garminRecoveryPanel');
 if(f?.elements?.date&&p){const d=f.elements.date.value;p.dataset.date=d;p.innerHTML=garminHealthContents(d);bind('importHealth',()=>syncGarminRecovery(d,true));fillGarminSleep();}
 const t=$('#garminRecoveryTrend');if(t){t.innerHTML=garminTrendContents();bind('importHealthRange',backfillGarminRecovery);}
}
async function syncGarminRecovery(d=today(),force=false,checkIn=false){
 if(typeof auth==='undefined'||!auth||!ready||garminHealthBusy||recoveryRangeBusy||(!force&&data.garminSettings?.healthDiscovery===false))return;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>today())return;
 const uid=auth.user.id,key='ht192-health-'+uid+'-'+d,now=Date.now();let last=0;
 try{last=Number(localStorage.getItem(key)||0)}catch{}
 if(!force&&now-last<(checkIn?15:60)*60000)return;
 try{localStorage.setItem(key,String(now))}catch{}
 garminHealthBusy=true;recoverySyncDate=d;recoverySyncStatus='Syncing Garmin…';paintGarminRecovery();
 try{
  const x=await garminCall({action:'health',date:d});if(!ready||auth?.user?.id!==uid)return;
  const n=normalizeGarminRecovery(x,d,{historical:d!==today()});
  if(!validRecoveryObservation(n))throw Error('No supported recovery values returned');
  const old=data.garminHealth?.[d]||{};
  (data.garminHealth??={})[d]=mergeRecoveryObservation(old,n);save();
  recoverySyncStatus='Synced · '+observationTime(new Date().toISOString())+(Object.values(x.errors||{}).some(Boolean)?' · some sources unavailable':'')+'.';
 }catch(e){recoverySyncStatus='Recovery sync unavailable: '+e.message+'. Manual check-in remains available.'}
 finally{garminHealthBusy=false;paintGarminRecovery();}
}
fetchHealth=function(){return syncGarminRecovery($('#recoveryForm')?.elements?.date?.value||today(),true)};
function autoGarminHealth(checkIn=false){return syncGarminRecovery(today(),false,checkIn);}
function historyRecovery(x,from,to){
 const out={};for(let d=from;d<=to;d=add(d,1)){
  const h=normalizeGarminRecovery(x,d,{historical:true});if(validRecoveryObservation(h))out[d]=h;
 }return out;
}
async function backfillGarminRecovery(){
 if(typeof auth==='undefined'||!auth||!ready||garminHealthBusy||recoveryRangeBusy)return;
 const uid=auth.user.id,to=add(today(),-1),from=add(to,-27);
 recoveryRangeBusy=true;recoveryRangeStatus='Retrieving previous 28 days…';paintGarminRecovery();
 try{
  const raw=await garminCall({action:'health-range',from,to});if(!ready||auth?.user?.id!==uid)return;
  const records=historyRecovery(raw,from,to),count=Object.keys(records).length;
  if(!count)throw Error('No dated recovery observations returned');
  for(const [d,h] of Object.entries(records))(data.garminHealth??={})[d]=mergeRecoveryObservation(data.garminHealth[d],h);
  save();recoveryRangeStatus='Imported or refreshed '+count+' of 28 days. Missing observations stay blank.';
 }catch(e){recoveryRangeStatus='History unavailable: '+e.message+'. Today’s sync is independent. Check the optional history Edge Function update.'}
 finally{recoveryRangeBusy=false;paintGarminRecovery();}
}
function recoveryWindowStats(k,n,asOf=today()){
 const a=Array.from({length:n},(_,i)=>data.garminHealth?.[add(asOf,-i)]?.[k]).filter(Number.isFinite);
 return {count:a.length,value:a.length?a.reduce((s,v)=>s+v,0)/a.length:null};
}
function garminTrendContents(){
 const labels={sleepMins:'Sleep',sleepScore:'Sleep score',hrv:'Overnight HRV',rhr:'Resting HR'};
 return '<p class="muted">Personal averages, including today when available. Missing days excluded; coverage shown for each metric.</p><div class="recovery-trends">'+recoveryMetricKeys.map(k=>{
 const a=recoveryWindowStats(k,7),b=recoveryWindowStats(k,28);
 return '<div class="recovery-trend-row"><b>'+labels[k]+'</b><span><small>7 days · '+a.count+'/7</small><strong>'+metricText({[k]:a.value},k)+'</strong></span><span><small>28 days · '+b.count+'/28</small><strong>'+metricText({[k]:b.value},k)+'</strong></span></div>';
 }).join('')+'</div><p class="muted">These are observations, not thresholds. Body Battery varies by time of day and is not included in these averages.</p><button class="secondary" type="button" id="importHealthRange" '+(recoveryRangeBusy||garminHealthBusy?'disabled':'')+'>Import previous 28 days</button><p class="muted" role="status">'+esc(recoveryRangeStatus||'Optional one-time history import; requires the health-range server action.')+'</p>';
}
function garminRecoveryTrends(){return section('Garmin recovery trends','<div id="garminRecoveryTrend">'+garminTrendContents()+'</div>');}

// Compact week overview. The existing cards below it retain all original session actions.
let scheduleSelection=null;
function compactCategory(x){
 const m=x.modality;
 if(m==='Rest')return ['Rest','rest'];
 if(m==='Strength')return ['Strength','strength'];
 if(m==='Run')return isBaseRun(x)?['Aerobic run','cardio']:[/return.to.run/i.test(phase().name)?'Return to run':'Running','run'];
 if(m==='Hockey')return ['Hockey','hockey'];
 if(m==='Yoga'||/yoga|mobility/i.test(x.name||x.detail||''))return ['Yoga / mobility','recovery'];
 if(m==='Aqua'&&(/aqua|recovery/i.test(x.name||x.detail||'')||optionalPlan(x)))return ['Aqua','recovery'];
 if(offFeetModality(m))return ['Off-feet cardio','cardio'];
 return [m||'Other','other'];
}
function compactWeekItems(w=week){
 const matches=planMatches(),ps=planned().filter(p=>p.date>=w&&p.date<=add(w,6)),used=new Set(ps.map(p=>matches.get(p.id)?.id).filter(Boolean));
 return [...ps.map(p=>({kind:'plan',id:p.id,date:p.date,item:p,log:matches.get(p.id),status:calendarStatus(p)})),...data.sessions.filter(s=>s.date>=w&&s.date<=add(w,6)&&!used.has(s.id)).map(s=>({kind:'log',id:s.id,date:s.date,item:s,log:s,status:calendarStatus(s)}))];
}
function schedulePill(e,clickable=true){
 const [label,cls]=compactCategory(e.item),status=e.status,tag=clickable?'button':'span',attrs=clickable?' type="button" data-week-item="'+esc(e.id)+'" data-kind="'+e.kind+'" data-date="'+esc(e.date)+'" aria-label="'+esc(label+' · '+(e.item.skipped?'Skipped':statusLabel[status]))+'"':'';
 return '<'+tag+attrs+' class="week-pill '+cls+(e.item.skipped&&!e.log?' skipped':'')+'">'+(status?'<i class="status-dot '+status+'"></i>':'')+esc(label)+'</'+tag+'>';
}
function compactRestPill(d,clickable=true){const status=restDone(d)?'done':d>today()?'future':'due';return clickable?'<button type="button" class="week-pill rest" data-week-day="'+d+'"><i class="status-dot '+status+'"></i>'+activityIcon('Rest')+' Rest</button>':'<span class="week-pill rest">Rest</span>';}
function scheduleFormHTML(d){return '<details id="compactPlanForm"><summary>Plan a session</summary><form id="scheduleForm"><input type="hidden" name="planId" value="">'+field('date','Date',d,'date','required')+'<label>Activity<select name="modality">'+activities.map(a=>'<option value="'+a[1]+'">'+a[0]+'</option>').join('')+'</select></label><label>Profile (optional)<select name="profileId">'+profileOptions()+'</select></label>'+field('name','Activity name (optional)','','text')+field('time','Time (optional)','','time')+'<button>Schedule</button></form></details>';}
function scheduleProfileDetail(e){
 const p=e.log?.profileSnapshot||(e.kind==='plan'?planProfile(e.item):null);
 if(!p)return '';
 const reps=e.log?.completedReps||p.drills.map(d=>d.reps),totals=aggregateProfile(p,reps).totals;
 const items=[['plannedMinutes','min session'],['distance','m running'],['hsr','m HSR'],['sprint','m sprint'],['aerobicPowerMinutes','min aerobic power'],['repeatedHardReps','hard efforts'],['hardMinutes','min hard work']].filter(([k])=>Number.isFinite(totals[k])&&totals[k]>0).map(([k,u])=>displayExposure(totals[k])+' '+u);
 return '<div class="week-profile-detail"><b>'+esc(p.name)+'</b>'+(p.objective?'<p>'+esc(p.objective)+'</p>':'')+(items.length?'<p class="muted">'+(e.log?'Profile-based completed estimate: ':'Profile estimate: ')+esc(items.join(' · '))+'</p>':'')+'<details><summary>Session specifics</summary>'+p.drills.map((d,i)=>'<p>'+esc(d.name)+' · '+esc(reps[i]??0)+(e.log?' / '+esc(d.reps):'')+' reps'+(d.notes?' · '+esc(d.notes):'')+'</p>').join('')+'</details></div>';
}
function selectedScheduleDetail(entries,d){
 const a=entries.filter(e=>e.date===d),one=scheduleSelection?.kind!=='day'?a.find(e=>e.id===scheduleSelection?.id):null,shown=one?[one]:a,md=new Date(d+'T12:00:00').toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'short'});
 return '<div id="weekSelectedDetail" class="form-card"><div class="week-detail-heading"><h3>'+esc(md)+'</h3><button type="button" class="secondary compact" id="closeWeekDetail">Close</button></div>'+shown.map(e=>scheduleProfileDetail(e)+(e.kind==='plan'?plannedCard(e.item):sessionCard(e.item))).join('')+(rests().includes(d)&&fullRest(d)?restDayCard(d):!a.length?'<p class="muted">No activities scheduled.</p>':'')+(!a.some(e=>!e.item.skipped||e.log)?'<button data-rest="'+d+'">'+(rests().includes(d)?'Clear rest day':'Mark rest day')+'</button> ':'')+'<button type="button" data-week-add="'+d+'">+ Plan activity</button> <button class="secondary" data-day-log="'+d+'">+ Log activity</button></div>';
}
function compactPreset(){
 const t=data.weeklyPreset;if(!t)return '';
 return '<details class="preset-preview"><summary>Preview saved preset</summary>'+Array.from({length:7},(_,i)=>'<div class="week-row"><b>'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+'</b><div class="week-pills">'+t.sessions.filter(s=>s.day===i).map(s=>schedulePill({item:s},false)).join('')+(t.rests.includes(i)?compactRestPill('',false):'')+'</div></div>').join('')+'</details>';
}
schedule=function(){
 const entries=compactWeekItems(),active=entries.filter(e=>!e.item.skipped||e.log),restCount=Array.from({length:7},(_,i)=>add(week,i)).filter(d=>rests().includes(d)&&fullRest(d)).length;
 if(scheduleSelection&&selectedDay&&selectedDay!==scheduleSelection.date&&selectedDay>=week&&selectedDay<=add(week,6))scheduleSelection={kind:'day',date:selectedDay};
 const d=scheduleSelection?.date,selected=d&&d>=week&&d<=add(week,6)?d:null,formDate=selected|| (today()>=week&&today()<=add(week,6)?today():week);
 const counts=['strength','run','cardio'].map(c=>active.filter(e=>compactCategory(e.item)[1]===c).length);
 const rows=Array.from({length:7},(_,i)=>{
 const d=add(week,i),a=entries.filter(e=>e.date===d),dayName=new Date(d+'T12:00:00').toLocaleDateString('en-AU',{weekday:'short'});
 return '<div class="week-row '+(d===today()?'week-today':'')+'"><button type="button" class="week-day" data-week-day="'+d+'"><b>'+dayName+'</b><small>'+shortDate(d)+'</small></button><div class="week-pills">'+a.map(e=>schedulePill(e)).join('')+(rests().includes(d)&&!a.some(e=>!e.item.skipped||e.log)?compactRestPill(d):'')+(!a.length&&!rests().includes(d)?'<span class="muted week-empty">Unscheduled</span>':'')+'</div><button type="button" class="week-add" data-week-add="'+d+'" aria-label="Plan activity on '+esc(dayName)+'">+</button></div>';
 }).join('');
 return section('Week schedule','<div class="compact-week">'+rows+'</div><div class="week-counts">'+['Strength','Running','Cardio','Rest days'].map((label,i)=>'<div><b>'+[...counts,restCount][i]+'</b><small>'+label+'</small></div>').join('')+'</div><p class="week-legend muted">'+Object.entries(statusLabel).map(([k,v])=>'<span><i class="status-dot '+k+'"></i> '+esc(v)+'</span>').join('')+'</p>'+(selected?'<div>'+selectedScheduleDetail(entries,selected)+'</div>':'')+scheduleFormHTML(formDate)+'<button class="secondary" id="newLog">+ Log unplanned activity</button><details class="weekly-preset"><summary>Weekly preset</summary>'+weeklyPresetControls()+compactPreset()+'</details>');
};
function openCompactDetail(sel,scroll=true){scheduleSelection=sel;selectedDay=sel.date;allDays=false;render();if(scroll)$('#weekSelectedDetail')?.scrollIntoView({block:'start'});}
showPlannedSession=function(id){
 const p=planned().find(q=>q.id===id);if(!p)return;week=monday(p.date);selectedDay=p.date;allDays=false;scheduleSelection={kind:'plan',id,date:p.date};go('Schedule');$('#weekSelectedDetail')?.scrollIntoView({block:'start'});
};
function showRestDay(d){week=monday(d);selectedDay=d;allDays=false;scheduleSelection={kind:'day',date:d};go('Schedule');$('#weekSelectedDetail')?.scrollIntoView({block:'start'});}
function openCompactAdd(d){
 scheduleSelection={kind:'day',date:d};selectedDay=d;render();const f=$('#scheduleForm');if(f){f.closest('details').open=true;f.elements.date.value=d;f.scrollIntoView({block:'start'});}
}
const renderBefore192=render;
render=function(){
 renderBefore192();
 if(tab==='Schedule'&&!logging){
  document.querySelectorAll('[data-week-item]').forEach(b=>b.onclick=()=>openCompactDetail({kind:b.dataset.kind,id:b.dataset.weekItem,date:b.dataset.date}));
  document.querySelectorAll('[data-week-day]').forEach(b=>b.onclick=()=>openCompactDetail({kind:'day',date:b.dataset.weekDay}));
  document.querySelectorAll('[data-week-add]').forEach(b=>b.onclick=()=>openCompactAdd(b.dataset.weekAdd));
  bind('closeWeekDetail',()=>{scheduleSelection=null;render()});
  document.querySelectorAll('[data-rest]').forEach(b=>{const previous=b.onclick;if(rests().includes(b.dataset.rest)&&data.restQuality?.[b.dataset.rest]?.confirmed)b.onclick=()=>{if(confirm('Clear this completed rest day from the schedule? Your saved recovery habits and photo will remain in history.'))previous?.()};});

 }
 const f=$('#recoveryForm');
 if(f?.elements?.date){f.elements.date.addEventListener('change',paintGarminRecovery);paintGarminRecovery();if(tab==='Recovery')autoGarminHealth(true);}
};
