'use strict';
// Training exposure is separate from readiness; measured zone minutes are never inferred from profiles.
const exposureManualKeys=['aerobicBaseMinutes','hardMinutes','aerobicPowerMinutes','repeatedHardReps'];
const profileMetricNames={aerobicBaseMinutes:'Aerobic endurance work (min)',distance:'Known running distance (m)',prepDistance:'Preparation movement (m)',timedRunMinutes:'Prescribed timed running (min)',swerveReps:'Swerve drill reps',buildUpReps:'Build-up reps',directionDrills:'Direction-change drill reps',curveReps:'Curved drill reps',accelDrillReps:'Dedicated acceleration reps',aerobicPowerMinutes:'Aerobic-power work (min)',repeatedHardReps:'Repeated hard efforts',hardMinutes:'Hard work (min)',plannedMinutes:'Prescribed duration (min)'};
function profileMetricLabel(k){return profileMetricNames[k]||neuroLabels[k]||metrics.find(x=>x[0]===k)?.[1]||k;}
const activityPaths={Strength:'<path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12M3 12h3M18 12h3"/>',Bike:'<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 10 7l5 9.5h-9.5M10 7h3M15 16.5 18.5 16.5 15 6h3"/>',Aqua:'<path d="M2 7c3 0 3 3 5 3s3-3 5-3 3 3 5 3 3-3 5-3M2 13c3 0 3 3 5 3s3-3 5-3 3 3 5 3 3-3 5-3M2 19c3 0 3 3 5 3s3-3 5-3 3 3 5 3 3-3 5-3"/>',Run:'<path d="M4 7 8 4l5 6 5 2 3 4v3H5c-2 0-3-2-2-4l3-3zM6 12l3 2m1-5 2 2M3 17h17"/>',Hockey:'<path d="M17 3 9 17q-2 4-5 1l-2-2M19 4 11 19q-3 5-8 1"/><circle cx="19" cy="20" r="2"/>',SkiErg:'<path d="M4 21h16M7 20V4h10v16M9 7l3 8m3-8-3 8M10 15h4"/>',Other:'<path d="M12 5v14M5 12h14"/>'};
function activityIcon(m){let k=m==='Swim'?'Aqua':m==='Assault bike'?'Bike':m;return `<svg class="activity-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${activityPaths[k]||activityPaths.Other}</svg>`;}
function exposureLogForm(s){return `<div class="form-card" id="exposure-log"><h3>Completed conditioning exposure</h3><p class="muted">Optional manual overrides. Blank uses completed profile reps if available; otherwise unknown. Explicit 0 = none. Record HR zone minutes separately in Device metrics.</p><label id="structured-field">Structured off-feet conditioning<select name="structuredConditioning"><option value="" ${!s.structuredConditioning?"selected":""}>Auto / unclassified</option><option value="yes" ${s.structuredConditioning==="yes"?"selected":""}>Structured conditioning</option><option value="no" ${s.structuredConditioning==="no"?"selected":""}>Supplementary / recovery class</option></select></label><div class="grid">${exposureManualKeys.map(k=>field(k,profileMetricLabel(k),s[k],'number',`min="0" step="${k==='repeatedHardReps'?'1':'any'}"`)).join('')}</div></div>`;}
const physDefs=[['aerobicBaseMinutes','Aerobic endurance · purposeful work','min'],['z2','Zone 2 · HR exposure','min'],['z34','Moderate–high intensity · Z3 + Z4','min'],['z45','High cardio intensity · Z4 + Z5','min'],['z5','Zone 5','min'],['aerobicPowerMinutes','Aerobic power · prescribed work','min'],['repeatedHardReps','Repeated hard efforts','reps'],['hardMinutes','Hard work','min'],['duration','Conditioning duration','min'],['load','Conditioning load','AU']];
const mechDefs=[['distance','Running distance','m'],['hsr','High-speed running','m'],['sprint','Sprinting','m'],['acc','Accelerations',''],['dec','Decelerations',''],['hardDec','Hard decelerations',''],['cod','Recorded COD',''],['accelDrillReps','Acceleration drill reps','reps'],['buildUpReps','Build-up reps','reps'],['swerveReps','Swerve reps','reps'],['curveReps','Curved drill reps','reps'],['directionDrills','Direction-change drill reps','reps'],['prepDistance','Known prep movement','m'],['timedRunMinutes','Prescribed timed running','min']];
const hrKeys=['z2','z34','z45','z5'];
function conditioning(s){return [types[1],types[2],types[3],types[4]].includes(s.type);}
function purposefulConditioning(s){return s.type===types[1]?structuredStatus(s)==='structured':[types[2],types[3],types[4]].includes(s.type);}
function physiologicalEligible(s,k){return k==='load'?purposefulConditioning(s):k==='aerobicBaseMinutes'?purposefulConditioning(s)&&(present(s.aerobicBaseMinutes)||/aerobic base|steady.state|endurance/i.test(s.objective||s.profileSnapshot?.objective||'')):conditioning(s);}
function purposefulPlan(p){return planType(p)===types[1]?!!recommendationProfile(planProfile(p)):[types[2],types[3],types[4]].includes(planType(p));}
function estimatedOverallPlanLoad(p){const profile=planProfile(p);if(!profile||!present(profile.expectedRPE))return null;const t=aggregateProfile(profile,profile.drills.map(d=>d.reps)).totals;return present(t.plannedMinutes)?t.plannedMinutes*Number(profile.expectedRPE):null;}
function overallLoadTrend(asOf=today()){
 const current=between(add(asOf,-6),asOf),previous=between(add(asOf,-13),add(asOf,-7));
 const actual=exposureTotal(current,'load'),prior=exposureTotal(previous,'load');
 const pending=remainingPlans(asOf),estimates=pending.map(estimatedOverallPlanLoad).filter(present),weekActual=exposureTotal(sessions().filter(s=>s.date<=asOf),'load');
 return {actual,prior,change:prior.value>0&&actual.value!==null?(actual.value/prior.value-1)*100:null,weekActual,weeklyPlannedKnown:estimates.length?estimates.reduce((a,b)=>a+b,0):null,estimatedPlans:estimates.length,pendingPlans:pending.length};
}
const estimatedEvents=['acc','dec','hardDec'];
function eventExposure(s,k){
 if(!estimatedEvents.includes(k))return null;
 if(present(s[k])&&s.metricSources?.[k]!=='profile estimate')return {value:Number(s[k]),source:s.metricSources?.[k]==='FIT estimate'?'FIT estimate':'Recorded / manual'};
 const v=s.garminMeta?.experimental?.[k];
 if(isRunning(s)&&present(v)&&Number.isFinite(Number(v))&&Number(v)>=0)return {value:Number(v),source:'FIT estimate',legacy:s.garminMeta.experimental.oneSecondCoverage==null};
 const t=effectiveTotals(s);return present(s[k])?{value:Number(s[k]),source:'Profile estimate'}:present(t[k])?{value:Number(t[k]),source:'Profile estimate'}:null;
}
function exposureValue(s,k,tournament=false){
 if(estimatedEvents.includes(k))return eventExposure(s,k)?.value??null;
  if(k==='aerobicBaseMinutes')return aerobicBaseActual(s,tournament);
  if(k==='duration'||k==='load'){
    const d=tournament&&s.type===types[4]?s.minutes:s.duration;
    return present(d)&&(k==='duration'||present(s.rpe))?Number(d)*(k==='load'?Number(s.rpe):1):null;
  }
  if(k==='z34'||k==='z45'){const keys=k==='z34'?['z3','z4']:['z4','z5'];return keys.every(x=>present(s[x]))?keys.reduce((n,x)=>n+Number(s[x]),0):null}
  if(present(s[k]))return Number(s[k]);
  let t=effectiveTotals(s);if(present(t[k]))return Number(t[k]);
  if(k==='aerobicPowerMinutes'&&s.objective==='VO2 max'&&present(t.hardMinutes))return Number(t.hardMinutes);
  return null;
}
function exposureTotal(ss,k,tournament=false){let vals=ss.map(s=>exposureValue(s,k,tournament)).filter(present),total={value:vals.length?vals.reduce((n,x)=>n+x,0):null,reported:vals.length,eligible:ss.length};
 if(estimatedEvents.includes(k)){const observations=ss.map(s=>eventExposure(s,k)).filter(Boolean);total.sources={};for(const o of observations)total.sources[o.source]=(total.sources[o.source]??0)+o.value;total.legacy=observations.some(o=>o.legacy);}
 return total;
}
const baseRunObjective='Aerobic base · treadmill progression';
function isBaseRunProfile(p){return p?.modality==='Run'&&p.objective===baseRunObjective;}
function isBaseRun(x){return x?.modality==='Run'&&(x.profileSnapshot?isBaseRunProfile(x.profileSnapshot):x.profileId?isBaseRunProfile(planProfile(x)):x.objective===baseRunObjective);}
function structuredStatus(s){if(isBaseRun(s)&&s.type===types[2])return 'structured';if(s.type!==types[1])return null;if(s.structuredConditioning==='yes')return 'structured';if(s.structuredConditioning==='no')return 'supplementary';if(/recovery|aqua zumba/i.test(s.objective||s.profileSnapshot?.objective||''))return 'supplementary';if(['Aerobic base','VO2 max','Repeated efforts','Threshold','Explosive intervals'].includes(s.objective||s.profileSnapshot?.objective))return 'structured';return 'unclassified'}
function structuredCounts(ss){let a=ss.filter(s=>s.type===types[1]||s.type===types[2]&&isBaseRun(s));return Object.fromEntries(['structured','supplementary','unclassified'].map(k=>[k,a.filter(s=>structuredStatus(s)===k).length]));}
function exposureReport(ss,tournament=false){return {offFeet:structuredCounts(ss.filter(s=>s.type===types[1])),structuredConditioning:structuredCounts(ss),physiological:Object.fromEntries(physDefs.map(([k])=>[k,exposureTotal(ss.filter(s=>physiologicalEligible(s,k)),k,tournament)])),mechanical:Object.fromEntries(mechDefs.map(([k])=>[k,exposureTotal(ss.filter(isRunning),k,tournament)]))};}
const rtrNames=['RTR Linear 1','RTR Linear 2','RTR Linear 3','RTR Curvilinear 1','RTR Curvilinear 2','RTR Curvilinear 3'];
function rtrReference(){
 const p=phase(),i=Math.round((new Date(week+'T12:00:00')-new Date(p.start+'T12:00:00'))/604800000);
 if(!/return.to.run/i.test(p.name)||!rtrNames[i])return null;
 const profile=library().filter(x=>x.name===rtrNames[i]&&!x.archived).sort((a,b)=>num(b.version)-num(a.version))[0];
 if(!profile)return null;const count=num(targets().run);return {name:profile.name,count,partial:i>=3,totals:Object.fromEntries(Object.entries(aggregateProfile(profile,profile.drills.map(d=>d.reps)).totals).map(([k,v])=>[k,v*count]))};
}
function phaseExposureTargets(){
 let p=phase(),off=/off.feet/i.test(p.name),rtr=/return.to.run/i.test(p.name),result={};
 if(off||rtr||phaseKind(p)==='season')result=guidedPhaseTargets(p,targets(),rtr);
 if(off){for(let [k] of mechDefs)result[k]={restricted:true};}
 else {const ref=rtrReference();if(ref)for(const [k] of mechDefs){if(ref.totals[k]>0)result[k]={min:ref.totals[k],reference:true};}for(let [k] of mechDefs){if(present(targets()[k])&&Number(targets()[k])>0)result[k]={min:Number(targets()[k])};}}
 const overrides={...(data.exposureTargets?.[p.start]||{})};if(overrides.z2?.min===45&&overrides.z2?.max===60&&!Object.hasOwn(overrides,'aerobicBaseMinutes')){overrides.aerobicBaseMinutes=overrides.z2;delete overrides.z2;}return {...result,...overrides};
}
function tournamentExposureTargets(){
 const b=data.bench,m=num(b.minutes)*num(b.games),rules={z2:{min:Math.round(m*75/378)},z34:{min:Math.round(m*245/378)},z45:{min:Math.round(m*.5)},z5:{min:Math.round(m*.1)},repeatedHardReps:{min:Math.round(m*100/378)},duration:{min:m},load:{min:m*num(b.rpe)}};
 for(const k of ['distance','hsr','sprint'])if(num(b[k])>0)rules[k]={min:m*num(b[k])};
 return {...rules,...(data.tournamentExposureTargets||{})};
}
function tournamentWindow(asOf=today()){const end=week>asOf?null:week<=asOf&&add(week,6)>=asOf?asOf:add(week,6),days=Math.max(1,num(data.bench.days)||9);return {end,days,sessions:end?between(add(end,1-days),end):[]};}
function plannedExposure(p,k){
 const profile=planProfile(p);if(!profile||!Array.isArray(profile.drills)||hrKeys.includes(k))return null;
 const type=planType(p),phys=[types[1],types[2],types[3],types[4]].includes(type);
 if(physDefs.some(d=>d[0]===k)?!phys:![types[2],types[3],types[4]].includes(type))return null;
 const t=aggregateProfile(profile,profile.drills.map(d=>d.reps)).totals;
 if(k==='aerobicBaseMinutes')return aerobicBasePlan(profile);
 if(k==='duration')return present(t.plannedMinutes)?t.plannedMinutes:null;
 if(k==='load')return purposefulPlan(p)?estimatedOverallPlanLoad(p):null;
 if(k==='aerobicPowerMinutes'&&t[k]==null&&profile.objective==='VO2 max'&&present(t.hardMinutes))return t.hardMinutes;
 return present(t[k])?t[k]:null;
}
function plannedIntent(p,k){
 const c=scheduledConditioningProfile(planProfile(p));
 if(!c)return false;
 if(k==='z2'||k==='aerobicBaseMinutes')return c.intents.includes('base');
 if(k==='z34'||k==='z45'||k==='z5')return c.hard;
 return k==='load';
}
function exposureProjection(asOf=today()){
 const ss=sessions().filter(s=>s.date<=asOf),pending=remainingPlans(asOf),report=exposureReport(ss);
 const rows={};
 for(const [k] of [...physDefs,...mechDefs]){
  const phys=physDefs.some(d=>d[0]===k),actual=(phys?report.physiological:report.mechanical)[k];
  const quantities=pending.map(p=>plannedExposure(p,k)).filter(present);
  rows[k]={...actual,planned:quantities.length?quantities.reduce((a,b)=>a+b,0):null,plannedReporting:quantities.length,intended:pending.filter(p=>plannedIntent(p,k)).map(p=>p.name)};
 }
 return {rows,pending:pending.map(p=>({id:p.id,date:p.date,name:p.name,modality:p.modality})),rtrReference:rtrReference()};
}
function monitorScale(k,u,value){
 const first=u==='m'?(k==='distance'||k==='prepDistance'?500:100):u==='AU'?100:10;
 const scales=[first,first*5,first*10,first*20,first*50,first*100,first*200,first*500,first*1000];
 return scales.find(x=>x>=value)||Math.ceil(value/scales.at(-1))*scales.at(-1);
}
function displayExposure(v){return !present(v)?'—':Number(Number(v).toFixed(1)).toLocaleString('en-AU');}
function exposureRow(k,l,u,a,rule,isPhase){
 const v=a.value,planned=isPhase?a.planned:null,projected=(v??0)+(planned??0),hasTarget=rule&&!rule.restricted&&present(rule.min)&&rule.min>0;
 let status='',tone='neutral',label='';
 if(rule?.restricted){status=v>0?'Recorded impact — review':'No impact prescribed';tone=v>0?'warn':'neutral'}
 if(hasTarget){
  label=' / '+displayExposure(rule.min)+(present(rule.max)?'–'+displayExposure(rule.max):'')+' '+u;
  if(rule.reference){status='Prescribed reference';tone='neutral'}
  else if(v!==null&&v>=rule.min){status=present(rule.max)&&v>rule.max?'Above guide':'Complete';tone=status==='Complete'?'good':'warn'}
  else if(isPhase&&planned!==null&&projected>=rule.min){status=k==='load'?'Estimated with plan':'Covered by plan';tone='plan'}
  else if(isPhase&&a.intended?.length){status='Stimulus planned';tone='plan'}
  else if(v===null&&a.eligible){status='Not recorded'}
  else if(isPhase&&planned!==null){status=displayExposure(Math.max(0,rule.min-projected))+' '+u+' after plan';tone='warn'}
  else if(isPhase){status='Nothing scheduled';tone='warn'}
  else if(v!==null){status=Math.round(v/rule.min*100)+'% of benchmark';tone='plan'}
 }
 if(!hasTarget&&!rule?.restricted){status='Monitoring';tone='neutral'}
 let details=[];
 if(isPhase&&hasTarget&&projected<rule.min&&!a.intended?.length&&(planned??0)===0)details.push('No planned exposure');
 if(k==='aerobicBaseMinutes'&&!isPhase)details.push('Purposeful training only · no equivalent match target');
 if(a.eligible)details.push(a.reported+'/'+a.eligible+' reporting');
 if(a.sources)for(const [source,value] of Object.entries(a.sources))details.push(displayExposure(value)+' '+source.toLowerCase());
 if(a.legacy)details.push('Legacy FIT sampling coverage unknown');
 if(planned!==null)details.push('+'+displayExposure(planned)+' '+u+(k==='load'?' estimated':' planned'));
 if(isPhase&&a.intended?.length&&v!==null&&hasTarget&&v<rule.min||isPhase&&a.intended?.length&&v===null&&hasTarget)details.push(k==='load'?'Actual load depends on duration and RPE':'HR response not forecast');
 const scale=hasTarget?rule.min:monitorScale(k,u,projected);
 const donePct=Math.min(100,(v??0)/scale*100),planPct=Math.max(0,Math.min(100-donePct,(planned??0)/scale*100));
 const bar=`<div class="projected-bar ${hasTarget?'':'monitor-bar'}" role="img" aria-label="${esc(displayExposure(v)+' recorded, '+displayExposure(planned)+' planned; '+(hasTarget?'target ':'display scale ')+displayExposure(scale)+' '+u)}"><i class="actual" style="width:${donePct}%"></i><i class="expected" style="width:${planPct}%"></i></div>`;
 return `<div class="exposure-item"><div class="exposure-row"><div><b>${esc(l)}</b><small>${displayExposure(v)}${v!==null?' '+u:''}${esc(label)}</small></div>${status?`<span class="exposure-status ${tone}">${esc(status)}</span>`:''}</div>${bar}${!hasTarget?`<div class="monitor-scale"><small>0</small><small>${displayExposure(scale)} ${esc(u)} · scale, not target</small></div>`:''}${details.length?`<small class="muted exposure-detail">${esc(details.join(' · '))}</small>`:''}</div>`;
}
function exposureDashboard(){
 const mode=uiPrefs.exposureMode==='mechanical'?'mechanical':'physiological',scope=uiPrefs.exposureScope==='tournament'?'tournament':'phase',isPhase=scope==='phase',defs=mode==='mechanical'?mechDefs:physDefs,win=tournamentWindow(),projection=exposureProjection(),t=isPhase?phaseExposureTargets():tournamentExposureTargets(),report=isPhase?null:exposureReport(win.sessions,true),rows=isPhase?projection.rows:report[mode];
 const toggle=(kind,options,selected)=>`<div class="exposure-toggle">${options.map(([v,l])=>`<button type="button" data-exposure-${kind}="${v}" class="${v===selected?'active':''}" aria-pressed="${v===selected}">${l}</button>`).join('')}</div>`;
 const rtr=projection.rtrReference,loadRow=report?.physiological.load,loadTarget=t.load?.min;
 const matches=loadRow?.value!=null&&loadTarget>0?loadRow.value/loadTarget*num(data.bench.games):null;
 let intro=isPhase?(week>today()?'Future week · projected scheduled work':add(week,6)<today()?'Past week · recorded work only':'Selected week · completed + remaining scheduled work'):win.end?`Rolling ${win.days} days ending ${displayDate(win.end)} · indicative Nationals benchmark`:'Future week · no completed rolling window';
 if(isPhase&&mode==='mechanical'&&rtr)intro+=` · Draft ${rtr.count} × ${rtr.name}: ${displayExposure(rtr.totals.distance)} m known prescribed distance${rtr.partial?' (excludes unresolved D-strafe / box distances)':''}. Not a catch-up target.`;
 let comparison=!isPhase&&mode==='physiological'&&matches!==null?`<div class="exposure-headline"><strong>${Math.round(loadRow.value/loadTarget*100)}%</strong><div><b>Conditioning load vs Nationals</b><small>About ${matches.toFixed(1)} match equivalents · ${loadRow.reported}/${loadRow.eligible} reporting</small></div></div>`:'';
 return section('Training exposure',toggle('mode',[['physiological','Physiological'],['mechanical','Mechanical']],mode)+toggle('scope',[['phase','Phase'],['tournament','Tournament']],scope)+`<p class="muted">${esc(intro)}</p>${comparison}${isPhase?'<div class="exposure-legend"><span><i></i>Completed</span><span><i></i>Scheduled / estimated</span></div>':''}${defs.map(([k,l,u])=>exposureRow(k,l,u,rows[k],t[k],isPhase)).join('')}${isPhase&&mode==='mechanical'&&rtr?`<details><summary>Prescribed weekly reference</summary>${mechDefs.filter(([k])=>present(rtr.totals[k])).map(([k,l,u])=>`<p>${esc(l)}: ${displayExposure(rtr.totals[k])} ${u}</p>`).join('')}<p class="muted">Actual completed drills and scheduled profiles drive the bars, not this reference.</p></details>`:''}<p class="muted">${mode==='mechanical'?'FIT acceleration/braking counts are experimental raw 1-second speed changes (≥2 m/s²; hard braking ≥2.5); GPS noise and sampling can affect counts. Device/manual counts take precedence, no double counting. Hard decels are a subset of decels. Profile distances may omit unresolved drill paths; drill reps are not device threshold events.':'Conditioning load counts purposeful work, running and hockey; supplementary aqua still contributes actual HR and overall load. Strength HR excluded. Zones overlap (Z3+4 and Z4+5 share Z4); never add them. Log all actual zone minutes, including explicit zero. '+(!isPhase?'Matches use reported playing minutes for duration and load; recorded HR may include bench time. Repeated efforts are a rough proxy, not equivalent across activities.':'Aerobic endurance uses completed purposeful work; raw HR zones are tracked separately. Planned HR is qualitative only; planned load uses expected session RPE.')}${!isPhase?' Indicative comparison, not a readiness score.':' Targets are guides, not minimum safe doses.'}</p><button type="button" id="${isPhase?'editExposure':'editTournamentExposure'}">${isPhase?'Edit phase targets':'Edit tournament benchmark'}</button>`);
}
function tournamentExposureSettings(){
 const t=tournamentExposureTargets();
 return section('Tournament physiological benchmark',`<p class="muted">Indicative high-minute defensive-midfield / half-back comparison, not a validated target. Defaults scale with games × playing minutes and assumed match RPE above. Saving here overrides individual metrics; blank = monitor. Reset restores scaled defaults.</p><form id="tournamentExposureForm"><div class="grid">${physDefs.map(([k,l,u])=>field(k,l+' ('+u+')',t[k]?.min,'number','min="0" step="any"')).join('')}</div><button>Save tournament targets</button> <button type="button" class="secondary" id="resetTournamentExposure">Reset defaults</button></form>`);
}
function exposureSettings(){let p=phase(),t=phaseExposureTargets();return section('Training exposure targets',`<p class="muted">For ${esc(p.name)}. Blank minimum = monitor. Set zero to restrict the metric. Maximum is a planning guide, not a requirement. Changes apply to this phase; existing weekly and session records stay unchanged.</p><form id="exposureTargetsForm">${[...physDefs,...mechDefs].map(([k,l,u])=>`<div class="grid">${field(k+'_min',`${l} min (${u||'count'})`,t[k]?.restricted?0:t[k]?.min,'number','min="0" step="any"')}${field(k+'_max',`${l} max`,t[k]?.max,'number','min="0" step="any"')}</div>`).join('')}<button>Save exposure targets</button></form>`);}
function bindExposure(){document.querySelectorAll('[data-exposure-mode]').forEach(b=>b.onclick=()=>{uiPrefs.exposureMode=b.dataset.exposureMode;prefSave();render()});document.querySelectorAll('[data-exposure-scope]').forEach(b=>b.onclick=()=>{uiPrefs.exposureScope=b.dataset.exposureScope;prefSave();render()});bind('editExposure',()=>{go('Plan');$('#exposureTargetsForm')?.scrollIntoView({block:'start'})});bind('editTournamentExposure',()=>{go('Compete');$('#tournamentExposureForm')?.scrollIntoView({block:'start'})});bind('resetTournamentExposure',()=>{if(confirm('Restore scaled tournament defaults?')){delete data.tournamentExposureTargets;save();render()}});form('tournamentExposureForm',v=>{let out={};for(const [k] of physDefs){out[k]=v[k]===''||num(v[k])===0?null:{min:Number(v[k])}}data.tournamentExposureTargets=out});form('exposureTargetsForm',v=>{let out={};for(let [k] of [...physDefs,...mechDefs]){let a=v[k+'_min']===''?null:Number(v[k+'_min']),b=v[k+'_max']===''?null:Number(v[k+'_max']);if(b!==null&&(a===null||b<a||(a===0&&b>0)))throw Error('Check min/max for '+k);const old=phaseExposureTargets()[k];if(old?.reference&&a===old.min&&b===null)continue;out[k]=a===null?null:a===0?{restricted:true}:{min:a,...(b===null?{}:{max:b})}};(data.exposureTargets??={})[phase().start]=out;});if($('#session')){let f=$('#session');let vis=()=>{$('#exposure-log').hidden=f.elements.modality.value==='Strength';$('#structured-field').hidden=f.elements.type.value!==types[1];};f.addEventListener('input',vis);f.addEventListener('change',vis);f.querySelectorAll('[data-mod]').forEach(b=>b.addEventListener('click',vis));vis();}}
