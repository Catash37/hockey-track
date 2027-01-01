'use strict';
let logging=false,draft=null,historyFilter='',historyType='',exportWeeks=4;
const planned=()=>data.schedule||[], recovery=()=>data.recovery||{}, rests=()=>data.restDays||[];
function planMatches(asOf=null){
  const map=new Map(),used=new Set(),ss=data.sessions.filter(s=>!asOf||s.date<=asOf),ps=planned();
  for(const p of ps){const s=ss.find(s=>s.planId===p.id&&!used.has(s.id));if(s){map.set(p.id,s);used.add(s.id)}}
  const same=(p,s)=>p.date===s.date&&p.modality===s.modality&&(p.profileId?s.profileSnapshot?.id===p.profileId:String(p.name||'').trim().toLowerCase()===String(s.detail||'').trim().toLowerCase()&&!!p.name);
  const open=ps.filter(p=>!map.has(p.id)&&!p.skipped);
  for(const p of open){const matches=ss.filter(s=>!s.planId&&!used.has(s.id)&&same(p,s));if(matches.length===1&&open.filter(q=>same(q,matches[0])).length===1){map.set(p.id,matches[0]);used.add(matches[0].id)}}
  return map;
}
function planProfile(p){return library().find(x=>x.id===p.profileId);}
function planType(p){return activities.find(a=>a[1]===p.modality)?.[2];}
function planStatus(p,asOf=today(),matches=planMatches(asOf)){return matches.has(p.id)?'completed':p.skipped?'skipped':p.date<asOf?'missed':'planned';}
function remainingPlans(asOf=today()){const matches=planMatches(asOf);return planned().filter(p=>p.date>=week&&p.date<=add(week,6)&&planStatus(p,asOf,matches)==='planned');}
function plannedCard(p,matches=planMatches()){
  const done=matches.get(p.id);if(done)return sessionCard(done,p);
  const status=planStatus(p,today(),matches);
  return `<article class="session-card" data-plan-card="${esc(p.id)}"><b>${activityIcon(p.modality)} ${esc(p.name)}</b> · ${esc(p.time||'Any time')}<p>${status==='missed'?'Not logged':status==='skipped'?'Skipped':'Planned'}</p><button data-log-plan="${esc(p.id)}">Log session</button> <button data-edit-plan="${esc(p.id)}">Edit</button> <button data-move="${esc(p.id)}">Move</button> <button class="secondary" data-skip-plan="${esc(p.id)}">${p.skipped?'Restore':'Mark skipped'}</button> <button data-remove-plan="${esc(p.id)}">Remove</button></article>`;
}
const profileOptions=()=>'<option value="">No profile</option>'+library().filter(p=>!p.archived).map(p=>`<option value="${esc(p.id)}">${esc(p.name)} v${p.version}</option>`).join('');
function sessionCard(s,plannedItem=null){return `<article class="session-card"><b>${activityIcon(s.modality)} ${esc(plannedItem?.name||s.detail||s.modality||s.type)}</b>${plannedItem?` <small class="completed-tag">Completed</small><p>${esc(s.detail&&s.detail!==plannedItem.name?s.detail+" · ":"")}${esc(plannedItem.time||"Any time")}${s.date!==plannedItem.date?" · Logged on "+esc(displayDate(s.date)):""}</p>`:""}<p>${esc(displayDate(s.date))} · ${esc(s.duration)} min · RPE ${Math.round(num(s.rpe)*2)/2} · ${fmt(load(s))} AU</p><button data-edit="${esc(s.id)}">Edit</button> <button data-duplicate="${esc(s.id)}">Duplicate</button> <button data-delete="${esc(s.id)}" class="danger">Delete</button></article>`}
function schedule(){let matches=planMatches(),ss=sessions(),ps=planned().filter(p=>p.date>=week&&p.date<=add(week,6));return section('Schedule',`<div class="grid">${tile('Completed',ss.length)}${tile('Planned',ps.length)}${tile('Load',fmt(sum(ss,'load'))+' AU')}</div>${weeklyPresetControls()}<button id="newLog">+ Log unplanned activity</button><details><summary>+ Plan session</summary><form id="scheduleForm"><input type="hidden" name="planId" value="">${field('date','Date',week===monday(today())?today():week,'date','required')}<label>Activity<select name="modality">${activities.map(a=>`<option value="${a[1]}">${a[0]}</option>`).join('')}</select></label><label>Profile (optional)<select name="profileId">${profileOptions()}</select></label>${field('name','Activity name (optional)','','text')}${field('time','Time (optional)','','time')}<button>Schedule</button></form></details>`+Array.from({length:7},(_,i)=>{let d=add(week,i),a=ss.filter(s=>s.date===d),p=ps.filter(s=>s.date===d);return `<div class="form-card"><h3>${new Date(d+'T12:00:00').toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'short'})}</h3>${p.map(x=>plannedCard(x,matches)).join('')}${a.filter(s=>!ps.some(x=>matches.get(x.id)?.id===s.id)).map(s=>sessionCard(s)).join('')}${!a.length&&!p.length?`<p>${rests().includes(d)?restDayCard(d):'Unscheduled'}</p><button data-rest="${d}">${rests().includes(d)?'Clear rest day':'Mark rest day'}</button>`:''}<button data-day-log="${d}" class="secondary">+ Log activity</button></div>`}).join(''))}
function historyResults(){
 const needle=historyFilter.toLowerCase(),sessionRows=data.sessions.filter(s=>(!historyType||s.modality===historyType)&&[s.detail,s.type,s.objective,s.date].join(' ').toLowerCase().includes(needle)).map(s=>({date:s.date,html:sessionCard(s)}));
 const restRows=(!historyType||historyType==='Rest')?Object.entries(data.restQuality||{}).filter(([d,r])=>(r.confirmed||r.photo)&&('rest day recovery '+d+' '+(r.photo?.caption||'')).toLowerCase().includes(needle)).map(([d,r])=>({date:d,html:'<article class="session-card"><b>'+activityIcon('Rest')+' Rest day</b><p>'+esc(displayDate(d))+' · '+(restDone(d)?'Completed':'Recorded recovery · schedule changed')+'</p><button type="button" data-rest-review="'+esc(d)+'">View day</button> '+restPhotoButton(d)+'</article>'})):[];
 return [...sessionRows,...restRows].sort((a,b)=>b.date.localeCompare(a.date)).map(r=>r.html).join('')||'No matching activities';
}
function showPlannedSession(id){
 const p=planned().find(q=>q.id===id);if(!p)return;
 week=monday(p.date);selectedDay=p.date;allDays=false;go('Schedule');
 const card=[...document.querySelectorAll('[data-plan-card]')].find(x=>x.dataset.planCard===id);
 if(card){card.classList.add('plan-highlight');card.scrollIntoView({block:'center'});}
}
function openPlanEditor(id){
 showPlannedSession(id);const p=planned().find(q=>q.id===id),f=$('#scheduleForm');if(!p||!f)return;
 const detail=f.closest('details');if(detail)detail.open=true;
 f.elements.planId.value=p.id;f.elements.date.value=p.date;
 if(p.profileId&&![...f.elements.profileId.options].some(o=>o.value===p.profileId)){const profile=planProfile(p);if(profile)f.elements.profileId.add(new Option(profile.name+' (archived)',profile.id));}
 f.elements.profileId.value=p.profileId||'';f.elements.name.value=p.name;f.elements.modality.value=p.modality;f.elements.time.value=p.time||'';
 const submit=f.querySelector('button[type=submit],button:not([type])');if(submit)submit.textContent='Save changes';
 f.scrollIntoView({block:'start'});
}
function openLog(d={}){draft=d;editing=null;logging=true;tab='Schedule';render();window.scrollTo(0,0)}
function setupDraft(){let f=$('#session');if(draft?.profileId&&!draft.profileSnapshot){let sel=$('#profileSelect');if([...sel.options].some(o=>o.value===draft.profileId)){sel.value=draft.profileId;sel.onchange()}}let s=data.sessions.find(x=>x.id===editing)||draft||{};f.querySelector('#devices').insertAdjacentHTML('beforeend',`<label id="intervalField">Work interval average watts (comma separated)<input name="intervalPower" value="${esc(s.intervalPower||'')}"></label>`);let update=()=>{$('#intervalField').hidden=f.elements.modality.value!=='Bike';let a=activeProfile?aggregateProfile(activeProfile,completedReps):null;if(a?.totals.plannedMinutes!=null)$('#profileTotals').insertAdjacentHTML('beforeend',`<p>Completed prescribed duration: ${a.totals.plannedMinutes} min (enter actual duration separately)</p>`)};update();f.addEventListener('change',()=>{$('#intervalField').hidden=f.elements.modality.value!=='Bike'});}
function bindExtra(){bindDemandMatrix();bindWeeklyPreset();bind("starterBikes",()=>{seedBikes();render()});bind('newLog',()=>openLog());form('scheduleForm',v=>{let profile=library().find(x=>x.id===v.profileId);if(!profile&&!v.name.trim())v.name=categoryName(v.modality);const prior=v.planId?planned().find(p=>p.id===v.planId):null;if(v.planId&&(!prior||planMatches().has(prior.id)))throw Error('Cannot edit a completed or removed plan');if(!reviewRestChange(prior,v.date))return;let entry={date:v.date,name:profile?.name||v.name,modality:profile?.modality||v.modality,profileId:profile?.id||'',time:v.time||''};if(prior){const rec=recoveryScheduleProposal();if(rec.actions.some(a=>a.planId===prior.id)&&['date','time','name','modality','profileId'].some(k=>String(prior[k]||'')!==String(entry[k]||'')))recommendationDecision({kind:'manual edit',planId:prior.id,name:prior.name,from:prior.date,to:entry.date,time:entry.time},'Modified session',rec.reason);if(prior.date!==entry.date){delete prior.skipped;delete prior.skippedForRecovery;}Object.assign(prior,entry)}else (data.schedule??=[]).push({...entry,id:crypto.randomUUID()});data.restDays=rests().filter(d=>d!==v.date);week=monday(v.date);selectedDay=v.date;allDays=false});
 document.querySelectorAll('[data-edit-plan]').forEach(b=>b.onclick=()=>openPlanEditor(b.dataset.editPlan));
 document.querySelectorAll('[data-day-log]').forEach(b=>b.onclick=()=>openLog({date:b.dataset.dayLog}));document.querySelectorAll('[data-log-plan]').forEach(b=>b.onclick=()=>{let p=planned().find(x=>x.id===b.dataset.logPlan);openLog({date:p.date,detail:p.name,modality:p.modality,type:activities.find(a=>a[1]===p.modality)?.[2],profileId:p.profileId,planId:p.id})});document.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{let p=planned().find(x=>x.id===b.dataset.move),d=prompt('New date (YYYY-MM-DD)',p.date);if(d&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(new Date(d))){if(!reviewRestChange(p,d))return;p.date=d;delete p.skipped;delete p.skippedForRecovery;data.restDays=rests().filter(x=>x!==d);save();render()}});document.querySelectorAll('[data-skip-plan]').forEach(b=>b.onclick=()=>{let p=planned().find(x=>x.id===b.dataset.skipPlan);if(!p||planMatches().has(p.id))return;p.skipped=!p.skipped;if(!p.skipped)delete p.skippedForRecovery;save();render()});document.querySelectorAll('[data-remove-plan]').forEach(b=>b.onclick=()=>{if(confirm('Remove planned session?')){data.schedule=planned().filter(x=>x.id!==b.dataset.removePlan);save();render()}});document.querySelectorAll('[data-rest]').forEach(b=>b.onclick=()=>{let d=b.dataset.rest;data.restDays=rests().includes(d)?rests().filter(x=>x!==d):[...rests(),d];save();render()});document.querySelectorAll('[data-duplicate]').forEach(b=>b.onclick=()=>{let s=structuredClone(data.sessions.find(x=>x.id===b.dataset.duplicate));delete s.id;delete s.planId;delete s.garminId;delete s.garminMeta;delete s.photo;delete s.liveId;delete s.prescribedSnapshot;s.date=today();s.profileId=s.profileSnapshot?.id;openLog(s)});if($('#historySearch')){$('#historySearch').onchange=e=>{historyFilter=e.target.value;render()};$('#historyType').onchange=e=>{historyType=e.target.value;render()}}document.querySelectorAll('[data-archive]').forEach(b=>b.onclick=()=>{let p=library().find(x=>x.id===b.dataset.archive);p.archived=!p.archived;save();render()});document.querySelectorAll('[data-remove-profile]').forEach(b=>b.onclick=()=>{if(planned().some(p=>p.profileId===b.dataset.removeProfile&&!data.sessions.some(s=>s.planId===p.id))){alert('Remove or complete scheduled uses first.');return}if(confirm('Delete profile? Historical snapshots remain.')){data.profiles=library().filter(p=>p.id!==b.dataset.removeProfile);save();render()}});bindRecovery();if($('#exportWeeks'))$('#exportWeeks').onchange=e=>{exportWeeks=Number(e.target.value)};}
function recoveryPage(){return recoveryCheckInPage()+section('Export period','<label>Weeks ending selected week<select id="exportWeeks">'+[1,2,4,8,12].map(n=>`<option ${n===exportWeeks?'selected':''}>${n}</option>`).join('')+'</select></label>Use Copy summary or Download Markdown above.')}
// A daily view of the exact same recorded exposure calculations used on Home.
function demandGroups(){
 const compactNames={
  aerobicBaseMinutes:'Aerobic endurance work',z2:'Zone 2 (HR)',z34:'Moderate–high (Z3+4)',z45:'High cardio (Z4+5)',z5:'Zone 5',
  aerobicPowerMinutes:'Aerobic-power work',load:'Conditioning load',duration:'Conditioning duration',
  acc:'Recorded accelerations',dec:'Recorded decelerations',hardDec:'Hard decelerations',cod:'Recorded COD',
  accelDrillReps:'Acceleration drills',buildUpReps:'Build-up reps',swerveReps:'Swerve reps',
  curveReps:'Curved drill reps',directionDrills:'Direction-change drills',prepDistance:'Known prep movement',
  timedRunMinutes:'Prescribed timed running'
 };
 const rows=defs=>defs.map(([key,label,unit])=>({key,label:compactNames[key]||label,unit}));
 return [
  {id:'strength',label:'S&C',eligible:s=>s.type===types[0],rows:rows([
   ['lowerSets','Lower-body strength','sets'],['upperSets','Upper-body strength','sets'],
   ['heavySets','Heavy strength','sets'],['eccSets','Dedicated eccentric','sets'],
   ['powerSets','Power','sets'],['contacts','Plyometric contacts','contacts']
  ])},
  {id:'physiological',label:'Physiological',eligible:conditioning,rows:rows(physDefs)},
  {id:'mechanical',label:'Mechanical',eligible:isRunning,rows:rows(mechDefs)}
 ];
}
function demandMatrixData(asOf=today()){
 const completed=sessions().filter(s=>s.date<=asOf),dates=Array.from({length:7},(_,i)=>add(week,i));
 return {dates,groups:demandGroups().map(({id,label,eligible,rows})=>{
  return {id,label,rows:rows.map(row=>{
   const ss=completed.filter(s=>eligible(s)&&(id!=='physiological'||physiologicalEligible(s,row.key)));
   const days=dates.map(date=>exposureTotal(ss.filter(s=>s.date===date),row.key));
   return {...row,days,total:exposureTotal(ss,row.key),max:Math.max(0,...days.map(d=>d.value??0))};
  })};
 })};
}
function demandTone(value,max){
 if(!present(value))return 'hx';
 if(Number(value)===0)return 'h0';
 return value/max>=.67?'h3':value/max>=.33?'h2':'h1';
}
function demandCell(a,max,unit,total=false){
 const partial=a.reported>0&&a.reported<a.eligible;
 const desc=a.eligible===0?'No completed matching sessions':a.reported===0?'Not recorded in '+a.eligible+' matching session(s)':a.reported+'/'+a.eligible+' matching sessions reporting';
 const val=displayExposure(a.value);
 return `<td class="${total?'demand-total':('heat '+demandTone(a.value,max))}${partial?' demand-partial':''}" title="${esc(desc)}" aria-label="${esc(val+(present(a.value)&&unit?' '+unit:'')+'; '+desc)}">${val}${partial?'<sup aria-hidden="true">*</sup>':''}</td>`;
}
function demandMatrix(){
 const m=demandMatrixData(),mode=['strength','physiological','mechanical'].includes(uiPrefs.matrixMode)?uiPrefs.matrixMode:'all';
 const options=[['all','All'],['strength','S&C'],['physiological','Physiological'],['mechanical','Mechanical']];
 const visible=m.groups.filter(g=>mode==='all'||g.id===mode);
 return section('Weekly demand matrix',`
  <div class="exposure-toggle demand-toggle" role="group" aria-label="Demand matrix view">${options.map(([v,l])=>`<button type="button" data-demand-view="${v}" class="${v===mode?'active':''}" aria-pressed="${v===mode}">${l}</button>`).join('')}</div>
  <p class="muted">Completed activities only · daily exposure and weekly totals</p>
  <div class="demand-scroll" tabindex="0" role="region" aria-label="Weekly demand matrix; scroll horizontally to see all days and weekly totals">
   <table class="demand-table">
    <thead><tr><th scope="col">Demand</th>${m.dates.map(d=>`<th scope="col">${esc(shortDate(d))}</th>`).join('')}<th scope="col" class="demand-total">Week total</th></tr></thead>
    ${visible.map(g=>`<tbody><tr class="demand-group"><th colspan="9" scope="rowgroup">${esc(g.label)}</th></tr>${g.rows.map(r=>`<tr><th scope="row">${esc(r.label)}${r.unit?` <small>${esc(r.unit)}</small>`:''}</th>${r.days.map(d=>demandCell(d,r.max,r.unit)).join('')}${demandCell(r.total,r.max,r.unit,true)}</tr>`).join('')}</tbody>`).join('')}
   </table>
  </div>
  <div class="demand-legend" aria-label="Relative daily exposure legend"><span><i class="h1"></i>Lower</span><span><i class="h2"></i>Medium</span><span><i class="h3"></i>Higher</span><span><i class="h0"></i>0 recorded</span><span><i class="hx"></i>— unavailable</span></div>
  <p class="muted">Shading is relative to the highest recorded day in each row this week, not a safe-load or fatigue rating. * = partial reporting; totals use known values only. Z3+4 and Z4+5 overlap. Drill counts and recorded movement events are separate.</p>
 `);
}
function bindDemandMatrix(){
 document.querySelectorAll('[data-demand-view]').forEach(b=>b.onclick=()=>{
  const mode=b.dataset.demandView;
  if(!['all','strength','physiological','mechanical'].includes(mode))return;
  uiPrefs.matrixMode=mode;prefSave();render();
  document.querySelector('[data-demand-view="'+mode+'"]')?.focus();
 });
}
function extraLoad(){return demandMatrix()+section('Bike performance history',data.sessions.filter(s=>s.modality==='Bike').sort((a,b)=>b.date.localeCompare(a.date)).map(s=>`<p>${esc(displayDate(s.date))} · ${esc(s.detail||s.objective)} · ${s.power??'—'} W · ${s.avgHR??'—'} bpm · RPE ${Math.round(num(s.rpe)*2)/2} · ${work(s)?.toFixed(1)??'—'} kJ · intervals ${esc(s.intervalPower||'—')}</p>`).join('')||'No bike records')}
function rollingExposure(){let end=tournamentWindow().end,b=data.bench;return section('Rolling competition exposure',end?[7,9,28].map(n=>{let a=between(add(end,1-n),end).filter(isRunning);return `<h4>${n} days</h4>${['distance','hsr','sprint'].map(k=>{const x=exposureTotal(a,k);return `<p>${k}: ${present(x.value)?fmt(x.value)+' m · '+(b[k]?Math.round(x.value/(b[k]*b.minutes*b.games)*100)+'% tournament':'—'):'Unknown'} · ${x.reported}/${x.eligible} reporting</p>`}).join('')}`}).join(''):'<p class="muted">No completed rolling window.</p>')}
function fullSummary(){let end=week===monday(today())?today():add(week,6),start=add(week,-7*(exportWeeks-1)),a=between(start,end);return summary()+'\n\n# Extended review '+start+' to '+end+'\n'+JSON.stringify({sessions:a,schedule:planned().filter(p=>p.date>=start&&p.date<=end),recovery:Object.values(recovery()).filter(r=>r.date>=start&&r.date<=end),phases:data.phases,events:data.events,weeklyOverrides:data.overrides,neuro:neuroSummary(a),exposure:exposureReport(a),weeklyExposureTargets:phaseExposureTargets(),phaseExposureSettings:data.exposureTargets||{},selectedWeekProjection:exposureProjection(today()),tournamentBenchmark:tournamentExposureTargets(),rollingTournament:exposureReport(tournamentWindow().sessions,true),nextPriority:recommendationSummary(),recoverySettings:data.recoverySettings||{},recoveryDecisions:(data.recoveryDecisions||[]).filter(d=>d.date>=start&&d.date<=end),overallLoadTrend:overallLoadTrend(end<today()?end:today())},null,2)}

const starterBikes=[{"name": "BIKE01 \u2013 Steady-state bike", "modality": "Bike", "objective": "Aerobic base", "drills": [{"name": "Warm-up \u00b7 5 min easy", "reps": 1, "metrics": {"plannedMinutes": 5}, "muscles": {}, "patterns": []}, {"name": "Steady aerobic cycling \u00b7 20 min \u00b7 RPE 3\u20134", "reps": 1, "metrics": {"plannedMinutes": 20}, "muscles": {}, "patterns": []}, {"name": "Cooldown \u00b7 5 min easy", "reps": 1, "metrics": {"plannedMinutes": 5}, "muscles": {}, "patterns": []}]}, {"name": "BIKE02 \u2013 4 \u00d7 3 min intervals", "modality": "Bike", "objective": "VO2 max", "drills": [{"name": "Progressive warm-up \u00b7 5 min", "reps": 1, "metrics": {"plannedMinutes": 5}, "muscles": {}, "patterns": []}, {"name": "Hard interval \u00b7 3 min \u00b7 RPE 7\u20138", "reps": 4, "metrics": {"plannedMinutes": 3, "hardMinutes": 3}, "muscles": {}, "patterns": []}, {"name": "Easy active recovery between intervals \u00b7 2 min", "reps": 3, "metrics": {"plannedMinutes": 2}, "muscles": {}, "patterns": []}, {"name": "Cooldown \u00b7 5 min easy", "reps": 1, "metrics": {"plannedMinutes": 5}, "muscles": {}, "patterns": []}]}];
function seedBikes(){let changed=false;for(let p of starterBikes){let existing=library().find(x=>x.name===p.name&&x.modality===p.modality);if(!existing){storeProfile(p);changed=true}else if(existing.drills.length===p.drills.length&&existing.drills.every((d,i)=>d.name===p.drills[i].name&&d.reps===p.drills[i].reps)&&!existing.drills.some(d=>d.metrics?.plannedMinutes!=null)){existing.drills.forEach((d,i)=>d.metrics={...d.metrics,...p.drills[i].metrics});changed=true}}if(changed)save();}

function weeklyPresetControls(){let t=data.weeklyPreset;return `<div class="form-card"><h3>Weekly preset</h3><p>${t?`${t.sessions.length} sessions · ${t.rests.length} rest days saved`:'Save a planned week as your reusable template.'}</p><button id="saveWeeklyPreset">Save this week as preset</button> ${t?'<button id="applyWeeklyPreset">Apply preset to this week</button>':''}<p class="muted">Apply to any selected week, then move or remove individual sessions. Existing activities are retained.</p></div>`}
function captureWeeklyPreset(w){return {sessions:planned().filter(x=>x.date>=w&&x.date<=add(w,6)).map(x=>({day:Array.from({length:7},(_,i)=>add(w,i)).indexOf(x.date),name:x.name,modality:x.modality,profileId:x.profileId||'',time:x.time||''})),rests:Array.from({length:7},(_,i)=>i).filter(i=>rests().includes(add(w,i)))};}
function applyWeeklyPreset(w){let t=data.weeklyPreset;if(!t)return 0;data.presetApplied??={};if(data.presetApplied[w])return 0;let count=0;for(let x of t.sessions){let date=add(w,x.day);let same=p=>p.date===date&&(p.profileId||'')===x.profileId&&p.name===x.name&&(p.time||'')===x.time;let logged=data.sessions.some(s=>s.date===date&&(x.profileId?s.profileSnapshot?.id===x.profileId:s.detail===x.name));if(planned().some(same)||logged)continue;let p=library().find(p=>p.id===x.profileId&&!p.archived);(data.schedule??=[]).push({id:crypto.randomUUID(),date,name:x.name,modality:x.modality,profileId:p?.id||'',time:x.time});data.restDays=rests().filter(d=>d!==date);count++;}for(let i of t.rests){let d=add(w,i);if(!planned().some(p=>p.date===d)&&!data.sessions.some(s=>s.date===d)&&!rests().includes(d))(data.restDays??=[]).push(d);}data.presetApplied[w]=true;return count;}
function bindWeeklyPreset(){bind('saveWeeklyPreset',()=>{let t=captureWeeklyPreset(week);if(!t.sessions.length&&!t.rests.length){alert('Plan sessions or rest days first.');return}if(data.weeklyPreset&&!confirm('Replace saved weekly preset? Existing weeks will not change.'))return;data.weeklyPreset=t;save();render()});bind('applyWeeklyPreset',()=>{if(data.presetApplied?.[week]){alert('Preset already applied to this week. Adjust individual sessions instead.');return}let n=applyWeeklyPreset(week);save();render();alert(n+' planned sessions added. Existing activities retained.');});}
