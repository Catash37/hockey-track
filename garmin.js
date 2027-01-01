'use strict';
// Only the existing authenticated, owner-restricted Edge Function sees the Garmin API key.
let garminList=[],garminStatus='Not checked yet',garminBusy=false,garminLast=0,garminUser=null,garminPending=null,garminFormContext=null,garminHealthBusy=false;
const garminSettings=()=>({zones:[93,111,130,148,167],hsr:16,sprint:20,...data.garminSettings});
const garminDate=x=>{if(!x)return null;const s=String(x);if(/^\d{4}-\d{2}-\d{2}/.test(s)&&!s.includes('Z'))return s.slice(0,10);try{const parts=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(x));const get=k=>parts.find(p=>p.type===k)?.value;return get('year')+'-'+get('month')+'-'+get('day')}catch{return null}};
function garminMod(type){
 const t=String(type||'').toLowerCase();
 if(/hockey/.test(t))return 'Hockey';if(/running|treadmill|^run$|trail_run/.test(t))return 'Run';if(/cycling|biking|^bike$|indoor_bike/.test(t))return 'Bike';if(/swim/.test(t))return 'Swim';if(/strength|weight_training/.test(t))return 'Strength';if(/yoga/.test(t))return 'Yoga';if(/ski_erg|ski_ergometer/.test(t))return 'SkiErg';return 'Other';
}
function normaliseActivity(a){
 const id=String(a.activityId??a.id??''),type=a.activityType?.typeKey||a.activityTypeDTO?.typeKey||a.activityType||'',s=a.summaryDTO||a,raw=s.startTimeLocal||a.startTimeLocal||s.startTimeGMT||a.startTimeGMT;
 const date=garminDate(raw),duration=present(s.duration)?Number(s.duration)/60:null;
 return /^\d+$/.test(id)&&date?{id,date,time:String(raw||'').slice(11,16),name:String(a.activityName||a.name||type||'Garmin activity').slice(0,150),modality:garminMod(type),duration:duration&&Math.round(duration*10)/10}:null;
}
async function garminCall(body,file=false){
 await refresh();const r=await fetch(URL_BASE+'/functions/v1/garmin-import',{method:'POST',headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+auth.access_token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(40000)});
 if(!r.ok){let msg='HTTP '+r.status;try{let x=await r.json();msg=x.error||x.message||msg;}catch{}throw Error(msg);}
 return file?await r.arrayBuffer():await r.json();
}
function unmatchedGarmin(){return garminList.filter(a=>!data.sessions.some(s=>String(s.garminId)===a.id));}
function isCompatible(a,m){return a===m||m==='Off feet'&&offFeetModality(a)||a==='Run'&&m==='Hockey'||a==='Bike'&&m==='Assault bike'||a==='Swim'&&m==='Aqua';}
function matchGarmin(a){
 const logs=data.sessions.filter(s=>!s.garminId&&s.date===a.date&&isCompatible(a.modality,s.modality)&&(!a.duration||Math.abs(num(s.duration)-a.duration)<=Math.max(5,.25*a.duration)));
 const matches=planMatches(),plans=planned().filter(p=>p.date===a.date&&!p.skipped&&!matches.has(p.id)&&isCompatible(a.modality,p.modality));
 return {logs,plans};
}
async function discoverGarmin(force=false){
 if(typeof auth==='undefined'||!auth||!ready||garminBusy||data.garminSettings?.discovery===false&&!force)return;
 const uid=auth.user.id,key='ht19-garmin-'+uid;
 if(garminUser!==uid){garminUser=uid;garminLast=0;garminList=[];try{let c=JSON.parse(localStorage.getItem(key)||'null');if(c){garminLast=c.time||0;garminList=c.list||[];garminStatus='Last checked '+new Date(garminLast).toLocaleTimeString('en-AU',{hour:'2-digit',minute:'2-digit'});}}catch{}}
 if(!force&&Date.now()-garminLast<15*60000){updateGarminPanel();return;}
 garminBusy=true;garminLast=Date.now();garminStatus='Checking Garmin…';updateGarminPanel();
 try{let x=await garminCall({action:'list',limit:20}),arr=Array.isArray(x)?x:x.activities||x.activityList||x.data;if(!Array.isArray(arr))throw Error('Unexpected Garmin activity list format.');if(auth?.user?.id!==uid)return;garminList=arr.map(normaliseActivity).filter(Boolean);garminStatus='Last checked '+new Date().toLocaleTimeString('en-AU',{hour:'2-digit',minute:'2-digit'});localStorage.setItem(key,JSON.stringify({time:garminLast,list:garminList}));}
 catch(e){garminStatus='Garmin unavailable — '+e.message;try{localStorage.setItem(key,JSON.stringify({time:garminLast,list:garminList}));}catch{}}
 finally{garminBusy=false;updateGarminPanel();}
}
function garminActivityCard(a){
 const m=matchGarmin(a),best=m.logs.length===1?m.logs[0].detail||m.logs[0].modality:m.plans.length===1?m.plans[0].name:null;
 return '<article class="recommend-card"><b>'+activityIcon(a.modality)+' '+esc(a.name)+'</b><small>'+esc(displayDate(a.date))+' · '+esc(a.duration??'—')+' min</small>'+(best?'<p class="muted">Possible match: '+esc(best)+'</p>':'')+'<button data-garmin-open="'+esc(a.id)+'">Review activity</button></article>';
}
function garminHomePanel(){
 const items=unmatchedGarmin().filter(a=>a.date>=add(today(),-3)&&!data.dismissedGarmin?.includes(a.id));
 return items.length?section('New Garmin activities',items.slice(0,4).map(garminActivityCard).join('')+'<button class="secondary" data-go="Garmin">All recent activities</button>'):'<div class="garmin-mini"><span>'+esc(garminStatus)+'</span><button class="secondary compact" data-go="Garmin">Garmin</button></div>';
}
function garminPage(){
 let cfg=garminSettings();return section('Garmin Connect','<div id="garminPanel"></div><button id="garminRefresh">Refresh activities</button><label>Import original FIT / ZIP<input type="file" id="garminFile" accept=".fit,.zip,application/octet-stream,application/zip"></label><details><summary>Connection and exposure settings</summary><form id="garminSettingsForm"><label><input type="checkbox" name="discovery" '+(cfg.discovery!==false?'checked':'')+'> Discover activities when app opens (at most every 15 minutes)</label><label><input type="checkbox" name="healthDiscovery" '+(cfg.healthDiscovery!==false?'checked':'')+'> Sync recovery when app opens</label><p class="muted">Your current assumed Garmin zone lower boundaries, in bpm. Check against the device activity-specific zones if they change. Estimates exclude gaps and time below zone 1.</p><div class="grid">'+cfg.zones.map((x,i)=>field('z'+i,'Zone '+(i+1)+' begins',x,'number','required min="1" max="240" step="1"')).join('')+field('hsr','HSR threshold (km/h)',cfg.hsr,'number','required min="1" step="0.1"')+field('sprint','Sprint threshold (km/h)',cfg.sprint,'number','required min="1" step="0.1"')+'</div><button>Save settings</button></form><p class="muted">The private Garmin key remains on the server. This app discovers activities but never creates a log until you confirm. A key that expires must be replaced in Supabase secrets.</p></details>');}
function updateGarminPanel(){
 let p=$('#garminPanel');if(p)p.innerHTML='<p role="status">'+esc(garminStatus)+'</p>'+garminList.map(a=>data.sessions.some(s=>String(s.garminId)===a.id)?'<article class="recommend-card"><b>'+esc(a.name)+'</b><small>'+shortDate(a.date)+' · Already linked</small></article>':garminActivityCard(a)).join('');
 let h=$('#garminHome');if(h)h.innerHTML=garminHomePanel();
 bindGarminButtons();
}
function bindGarminButtons(){
 document.querySelectorAll('[data-garmin-open]').forEach(b=>b.onclick=()=>chooseGarmin(garminList.find(a=>a.id===b.dataset.garminOpen)));
 document.querySelectorAll('[data-go="Garmin"]').forEach(b=>b.onclick=()=>go('Garmin'));
}
function chooseGarmin(a){
 if(!a)return;
 const linked=data.sessions.find(s=>String(s.garminId)===a.id);if(linked){alert('Already linked to '+linked.detail);return;}
 const m=matchGarmin(a),d=document.createElement('dialog');d.className='photo-dialog';
 d.innerHTML='<h3>'+esc(a.name)+'</h3><p>'+displayDate(a.date)+' · '+esc(a.duration??'—')+' min</p><p>Choose how to link this activity:</p>'+m.logs.map(s=>'<button class="menu-link" data-import-log="'+esc(s.id)+'">Update existing log · '+esc(s.detail||s.modality)+'</button>').join('')+m.plans.map(p=>'<button class="menu-link" data-import-plan="'+esc(p.id)+'">Complete planned · '+esc(p.name)+'</button>').join('')+'<button class="menu-link" id="newGarminLog">Create unplanned log</button><button class="secondary" id="cancelGarmin">Cancel</button><button class="secondary" id="dismissGarmin">Dismiss from Home</button>';document.body.append(d);d.showModal();d.addEventListener('close',()=>d.remove());
 function accept(id,kind){d.close();if(kind==='log'){editing=id;draft=null;logging=true;tab='Schedule';render();window.scrollTo(0,0);}else if(kind==='plan'){let p=planned().find(p=>p.id===id);if(!p)return;let l=liveForPlan(p.id);if(l&&confirm('Resume the running checklist first? Your completed drill reps will be retained.')){liveId=l.id;go('Live');return;}if(l){let totals=aggregateProfile(l.profile,l.reps).totals;openLog({date:p.date,detail:p.name,modality:p.modality,type:planType(p),objective:l.profile.objective,planId:p.id,profileSnapshot:l.profile,completedReps:l.reps,liveModified:l.changed||l.reps.some((n,i)=>n!==l.profile.drills[i].reps),liveId:l.id,prescribedSnapshot:l.original,...Object.fromEntries(metrics.filter(([k])=>present(totals[k])).map(([k])=>[k,totals[k]]))});}
 else openLog({date:p.date,detail:p.name,modality:p.modality==='Off feet'&&offFeetModality(a.modality)?a.modality:p.modality,type:planType(p),profileId:p.profileId,planId:p.id});}else openLog({date:a.date,detail:a.name,modality:a.modality,type:activities.find(x=>x[1]===a.modality)?.[2]||types[5]});importGarminToForm(a);}
 d.querySelectorAll('[data-import-log]').forEach(b=>b.onclick=()=>accept(b.dataset.importLog,'log'));d.querySelectorAll('[data-import-plan]').forEach(b=>b.onclick=()=>accept(b.dataset.importPlan,'plan'));d.querySelector('#newGarminLog').onclick=()=>accept(null,'new');d.querySelector('#cancelGarmin').onclick=()=>d.close();d.querySelector('#dismissGarmin').onclick=()=>{(data.dismissedGarmin??=[]).push(a.id);save();d.close();updateGarminPanel()};
}
function numeric(...v){return v.find(present)??null;}
function detailMetrics(detail){
 detail=detail.activity||detail.data||detail;let s=detail.summaryDTO||detail;const n=(...v)=>{let x=numeric(...v);return present(x)?Number(x):null;},scale=(k,f)=>present(s[k])?Number(s[k])*f:null;
 return {duration:scale('duration',1/60),distance:n(s.distance),avgHR:n(s.averageHR),maxHR:n(s.maxHR),power:n(s.averagePower),np:n(s.normalizedPower,s.normalisedPower),cadence:n(s.averageRunningCadenceInStepsPerMinute,s.averageBikingCadenceInRevPerMinute,s.averageCadence),maxSpeed:scale('maxSpeed',3.6),aerobicTE:n(s.trainingEffect,s.aerobicTrainingEffect),anaerobicTE:n(s.anaerobicTrainingEffect),garminLoad:n(s.activityTrainingLoad,s.trainingLoad),device:String(detail.deviceMetaDataDTO?.deviceName||detail.deviceName||'Garmin')};
}
async function importGarminToForm(a){
 const f=$('#session');if(!f)return;const context=garminFormContext;
 let msg=$('#garminFormStatus');if(msg)msg.textContent='Retrieving Garmin summary and activity file…';
 try{
  const detail=await garminCall({action:'detail',activityId:a.id,id:a.id});let result=detailMetrics(detail),fit=null,warning='';
  try{fit=await FIT.read(await garminCall({action:'file',activityId:a.id,id:a.id},true),garminSettings());}catch(e){warning='FIT not available: '+e.message+'. Summary imported; missing metrics remain blank.';}
  if($('#session')!==f||garminFormContext!==context)return;
  applyGarminMetrics(result,fit,a.id,a,warning);
 }catch(e){if($('#session')===f&&msg)msg.textContent='Import failed: '+e.message+'. You can log manually.';}
}
function applyGarminMetrics(summary,fit,id,a,warning=''){
 const f=$('#session'),e=f.elements,m=e.modality.value;
 if(a&&!isCompatible(a.modality,m)&&a.modality!=='Other'&&!confirm('Garmin activity type differs from the selected Hockey Track session. Import only compatible metrics?'))return;
 if(a&&a.date!==e.date.value&&!confirm('Garmin activity date is '+displayDate(a.date)+'. Keep the log date '+displayDate(e.date.value)+'?'))return;
 const merged={...(fit||{}),...Object.fromEntries(Object.entries(summary||{}).filter(([k,v])=>v!=null))};
 if(fit&&present(fit.duration))merged.duration=fit.duration;
 if(fit&&runningMod(m)&&!present(summary?.cadence))merged.cadence=null; // FIT running cadence can represent cycles rather than steps
 const put=(k,v)=>{if(e[k]&&present(v)){e[k].value=Number(v);if(metrics.some(x=>x[0]===k))metricSources[k]='device';}};
 for(const k of ['duration','avgHR','maxHR','power','np','cadence','maxSpeed','aerobicTE','anaerobicTE','garminLoad','z1','z2','z3','z4','z5'])put(k,merged[k]);
 if(present(merged.duration)&&fit){let sumz=['z1','z2','z3','z4','z5'].reduce((n,k)=>n+(Number(merged[k])||0),0);if(sumz>merged.duration&&sumz<=merged.duration+.1)put('duration',sumz);}
 if(runningMod(m)&&(a?isCompatible(a.modality,m):fit?.sport===1)){
  const easyRun=m==='Run'&&isBaseRun({modality:m,objective:e.objective?.value,profileSnapshot:activeProfile});
  if(!easyRun)put('distance',merged.distance);
  if(fit&&fit.sport===1){put('hsr',fit.hsr);put('sprint',fit.sprint);for(const k of ['hsr','sprint'])if(present(fit[k]))metricSources[k]='FIT estimate';}
 }else if(!runningMod(m))put('deviceDistanceM',merged.distance);
 if(e.device&&summary?.device)e.device.value=summary.device;
 if(e.zoneBasis&&fit?.zoneBasis)e.zoneBasis.value=fit.zoneBasis;
 const meta={source:id?'Garmin Connect':'FIT upload',recordedAt:fit?.recordedAt||null,hrCoverage:fit?.hrCoverage??null,speedCoverage:fit?.speedCoverage??null,peak3:runningMod(m)&&fit?.sport===1?fit.peak3:null,hsrThreshold:fit?.hsrThreshold??null,sprintThreshold:fit?.sprintThreshold??null,experimental:runningMod(m)&&fit?.sport===1?fit.experimental??null:null,rawDistance:merged.distance??null,warning};
 garminPending={id,meta,modality:m};if(e.rpeConfirmed){e.rpeConfirmed.required=true;e.rpeConfirmed.checked=false;}
 $('#garminFormStatus').textContent=(id?'Garmin activity linked':'FIT metrics loaded')+' · '+(warning||'Review device metrics and confirm RPE. HR zones and speed exposures are estimates.');
 if(m==='Run'&&isBaseRun({modality:m,objective:e.objective?.value,profileSnapshot:activeProfile})&&present(merged.distance))$('#garminFormStatus').textContent+=' · Total treadmill distance '+Math.round(merged.distance)+' m (including walks). Enter run-only distance if known; otherwise leave it blank.';
 if(fit?.experimental&&runningMod(m)&&fit.sport===1)$('#garminFormStatus').textContent+=' Experimental accelerations / decelerations: '+fit.experimental.acc+' / '+fit.experimental.dec+' (shown separately as estimated exposures).';
 // Keep source selectors consistent with the estimates.
 f.dispatchEvent(new Event('input',{bubbles:true}));for(const k of ['hsr','sprint'])if(metricSources[k]==='FIT estimate'){const x=e[k]?.closest('label').querySelector('select');if(x){if(![...x.options].some(o=>o.value==='FIT estimate'))x.add(new Option('FIT estimate','FIT estimate'));x.value='FIT estimate';}}
}
async function readManualFit(file){
 if(!file)return;
 try{const fit=await FIT.read(await file.arrayBuffer(),garminSettings());if(!$('#session')){let mod=({1:'Run',2:'Bike',5:'Swim',10:'Strength'})[fit.sport]||'Other';openLog({date:garminDate(fit.recordedAt)||today(),modality:mod,type:activities.find(a=>a[1]===mod)?.[2],detail:'Imported activity'});}applyGarminMetrics({},fit,null,null);}
 catch(e){alert('Could not read activity: '+e.message);}
}
function garminHealthCard(){
 let d=today(),h=data.garminHealth?.[d];return section('Garmin recovery','<div class="grid">'+tile('Sleep',present(h?.sleepMins)?displayExposure(h.sleepMins/60)+' h':'—')+tile('Sleep score',h?.sleepScore??'—')+tile('Overnight HRV',present(h?.hrv)?h.hrv+' ms':'—')+tile('Resting HR',present(h?.rhr)?h.rhr+' bpm':'—')+tile('Body Battery',h?.battery??'—')+'</div><button id="importHealth">Import today’s Garmin recovery</button><p id="healthStatus" class="muted">'+(h?'Device observations — not a readiness score.':'Optional, requires the updated Garmin function. Unsupported values remain blank.')+'</p>');
}
async function fetchHealth(){
 if(garminHealthBusy)return;garminHealthBusy=true;let msg=$('#healthStatus');msg.textContent='Retrieving today’s recovery data…';let d=today();
 try{let x=await garminCall({action:'health',date:d});let sleep=x.sleep?.dailySleepDTO||x.sleep||{},hrv=x.hrv?.hrvSummary||x.hrv||{},daily=x.daily?.data?.[0]||x.daily||{};let battery=x.battery?.[0]||x.battery||{},numericOrNull=(...a)=>{let n=numeric(...a);return present(n)?Number(n):null;};
 let h={date:d,sleepMins:present(sleep.sleepTimeSeconds)?Number(sleep.sleepTimeSeconds)/60:null,sleepScore:numericOrNull(sleep.sleepScores?.overall?.value,sleep.sleepScore),hrv:numericOrNull(hrv.lastNightAvg,hrv.lastNightAverage),rhr:numericOrNull(daily.restingHeartRate,daily.restingHeartRateValue),battery:numericOrNull(daily.bodyBatteryMostRecentValue,battery.bodyBatteryLevel,battery.highestValue),source:'Garmin'};
 if(Object.entries(h).filter(([k])=>!['date','source'].includes(k)).every(([,v])=>v===null))throw Error('No supported recovery values returned. Verify the upgraded Edge Function and wearable data.');
 (data.garminHealth??={})[d]=h;save();render();
 }catch(e){msg.textContent='Recovery import unavailable: '+e.message+'. Keep your manual check-in.';}finally{garminHealthBusy=false;}
}
function bindGarmin(){
 if(tab==='Home'){let first=[...$('#app').querySelectorAll('section')].find(s=>s.querySelector('h3')?.textContent==='Weekly training load')||$('#app').querySelector('section.hero');if(first&&!$('#garminHome')){let h=document.createElement('div');h.id='garminHome';first.insertAdjacentElement('afterend',h);h.innerHTML=garminHomePanel();}}
 if(tab==='Garmin')updateGarminPanel();bindGarminButtons();
 bind('garminRefresh',()=>discoverGarmin(true));if($('#garminFile'))$('#garminFile').onchange=e=>readManualFit(e.target.files[0]);
 form('garminSettingsForm',v=>{let zones=Array.from({length:5},(_,i)=>Number(v['z'+i])),hsr=Number(v.hsr),sprint=Number(v.sprint);if(zones.some((z,i)=>z<=0||i&&z<=zones[i-1])||sprint<hsr)throw Error('Check strictly increasing zones and sprint ≥ HSR.');data.garminSettings={zones,hsr,sprint,discovery:!!v.discovery,healthDiscovery:!!v.healthDiscovery};});
 bind('importHealth',fetchHealth);
 let f=$('#session');
 if(!f){garminFormContext=null;garminPending=null;return;}
 let context=editing||draft||f;if(garminFormContext!==context){garminFormContext=context;garminPending=null;}
 let old=data.sessions.find(s=>s.id===editing)||draft||{};let div=document.createElement('div');div.className='form-card';div.innerHTML='<h3>Garmin device import</h3><button type="button" id="pickGarmin">Choose Garmin activity</button><label>Or upload FIT / ZIP<input id="sessionFit" type="file" accept=".fit,.zip"></label><p id="garminFormStatus" class="muted">'+(old.garminId?'Garmin activity '+esc(old.garminId)+' linked.':'No device activity selected.')+'</p><label><input type="checkbox" name="rpeConfirmed"> I have confirmed my session RPE</label><button type="button" class="secondary" id="fillZeroZones">Fill blank HR zones with 0 (only if none recorded)</button>';f.prepend(div);
 bind('pickGarmin',()=>{const opts=unmatchedGarmin(),d=document.createElement('dialog');d.className='photo-dialog';d.innerHTML='<h3>Choose Garmin activity</h3><p>'+esc(garminStatus)+'</p>'+opts.map(a=>'<button class="menu-link" data-pick-id="'+esc(a.id)+'">'+esc(a.name)+'<small>'+shortDate(a.date)+' · '+esc(a.duration??'—')+' min</small></button>').join('')+'<button id="closePick" class="secondary">Cancel</button><button id="refreshPick" class="secondary">Refresh list</button>';document.body.append(d);d.showModal();d.addEventListener('close',()=>d.remove());d.querySelector('#closePick').onclick=()=>d.close();d.querySelector('#refreshPick').onclick=async()=>{d.close();await discoverGarmin(true);$('#pickGarmin')?.click()};d.querySelectorAll('[data-pick-id]').forEach(b=>b.onclick=()=>{let a=opts.find(x=>x.id===b.dataset.pickId);d.close();importGarminToForm(a)})});
 $('#sessionFit').onchange=e=>readManualFit(e.target.files[0]);bind('fillZeroZones',()=>{if(!confirm('Confirm every blank zone had zero recorded time. Do not use this if your zone data is missing.'))return;for(let i=1;i<=5;i++){let x=f.elements['z'+i];if(x.value==='')x.value=0;}f.dispatchEvent(new Event('input',{bubbles:true}));});
 if(old.legacyDeviceDistance!=null||!runningMod(old.modality)&&present(old.distance))$('#garminFormStatus').textContent+=' Legacy device distance unit is unverified; enter the correct metres in Other activity distance.';
}
