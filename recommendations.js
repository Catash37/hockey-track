'use strict';
// An explainable library matcher: intent and prescribed work, never simulated HR minutes.
const focusDefs=[
  {key:'z2',label:'Aerobic base',short:'Zone 2',unit:'min',kind:'base'},
  {key:'z34',label:'Moderate-to-hard aerobic exposure',short:'Zone 3 + 4',unit:'min',kind:'intensity'},
  {key:'z45',label:'High cardio intensity',short:'Zone 4 + 5',unit:'min',kind:'intensity'},
  {key:'aerobicPowerMinutes',label:'Aerobic power',short:'Aerobic-power work',unit:'min',kind:'power'},
  {key:'repeatedHardReps',label:'Repeated efforts',short:'Repeated hard efforts',unit:'reps',kind:'repeated'},
  {key:'hardMinutes',label:'Hard work',short:'Hard work',unit:'min',kind:'hard'}
];
const offFeetModality=m=>activities.some(a=>a[1]===m&&a[2]===types[1]);
function recommendationProfile(p){
  if(!p||!offFeetModality(p.modality)||!Array.isArray(p.drills))return null;
  const totals=aggregateProfile(p,p.drills.map(d=>d.reps)).totals;
  const objective=String(p.objective||'').toLowerCase();
  // A legacy interval profile may have duration/hard minutes but no new aerobic-power field.
  if(totals.aerobicPowerMinutes==null&&/vo\s*2\s*max|aerobic power/.test(objective)&&present(totals.hardMinutes))totals.aerobicPowerMinutes=totals.hardMinutes;
  const intents=[];
  if(/aerobic base|steady.state|zone\s*2|endurance|low intensity/.test(objective)&&!(totals.hardMinutes>0||totals.aerobicPowerMinutes>0||totals.repeatedHardReps>0))intents.push('base');
  if(totals.aerobicPowerMinutes>0||/vo\s*2\s*max|aerobic power/.test(objective))intents.push('power');
  if(totals.repeatedHardReps>0||/repeated effort|intermittent|explosive interval/.test(objective))intents.push('repeated');
  if(totals.hardMinutes>0||/threshold|tempo|interval/.test(objective))intents.push('hard');
  if(intents.some(k=>['power','repeated','hard'].includes(k)))intents.push('intensity');
  if(!intents.length)return null; // no generic aqua, recovery, strength or running recommendations
  return {p,totals,intents,hard:intents.includes('intensity')};
}
function recommendationLibrary(){
  // Recommend the newest active version of a profile; never duplicate old versions.
  const newest=new Map();for(const p of data.profiles||[]){if(p.archived)continue;const key=`${p.modality}\n${p.name}`;if(!newest.has(key)||num(p.version)>num(newest.get(key).version))newest.set(key,p);}
  return [...newest.values()].map(recommendationProfile).filter(Boolean);
}
function recommendationRecovery(asOf){
  const recent=Object.values(recovery()).filter(r=>r.date<=asOf&&r.date>=add(asOf,-3)).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const symptoms=['Swelling','Reduced extension','Giving way','Locking','Altered mechanics'];
  if(recent&&(symptoms.some(k=>recent[k]==='yes'||recent[k]===true)||['Slightly reduced','Significantly reduced'].includes(recent.function)))return {hold:true,reason:'Your recent check-in reports knee or function concerns. Review with your treating team before adding conditioning.'};
  if(recent&&present(recent.fatigue)&&Number(recent.fatigue)>=7)return {avoidHard:true,reason:'Recent fatigue is high. Keep harder optional sessions on hold and review recovery.'};
  return {needsCheck:!recent||recent.date!==asOf};
}
function conditioningRecommendations(asOf=today()){
 const ss=sessions().filter(s=>s.date<=asOf),t=targets(),rules=phaseExposureTargets(),end=add(week,6),current=asOf>=week&&asOf<=end,remaining=current?remainingPlans(asOf):[],matches=planMatches(asOf);
 const strength={target:num(t.strength),completed:count(ss,0),planned:remaining.filter(p=>p.modality==='Strength').length};
 const result={current,strength,gaps:[],options:[],planned:[],missed:[],notes:[],canPlan:false,recoveryOptions:[],covered:false};
 if(!current)return result;
 const eligible=ss.filter(conditioning),completed=structuredCounts(ss),upcoming=remaining.filter(p=>offFeetModality(p.modality));
 const identified=upcoming.map(p=>({plan:p,match:recommendationProfile(planProfile(p))}));
 const isRecovery=p=>/recovery|aqua zumba/i.test(planProfile(p)?.objective||'');
 const unclassified=identified.filter(x=>!x.match&&!isRecovery(x.plan)).length;
 const remainingDays=Array.from({length:7},(_,i)=>add(week,i)).filter(d=>d>=asOf&&!rests().includes(d));
 const scheduledStructure=identified.filter(x=>x.match).length;
 const capacity=Math.max(0,num(t.cardio)-completed.structured-scheduledStructure);
 const rec=recommendationRecovery(asOf);result.recovery=rec;
 const matchSoon=remaining.some(p=>p.modality==='Hockey'&&p.date<=add(asOf,1));
 const projection=exposureProjection(asOf).rows;
 result.planned=remaining.sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||'')).map(p=>{const profile=planProfile(p),c=recommendationProfile(profile);return {id:p.id,name:p.name,date:p.date,modality:p.modality,objective:profile?.objective,totals:c?.totals||null,focus:c?focusDefs.filter(f=>c.intents.includes(f.kind)).map(f=>f.short):[]}});
 const missed=planned().filter(p=>p.date>=week&&p.date<=end&&['missed','skipped'].includes(planStatus(p,asOf,matches)));
 let strengthShort=Math.max(0,strength.target-strength.completed-strength.planned);
 const availableReplace=remaining.filter(p=>p.modality==='Strength').slice();
 for(const p of missed.filter(p=>p.modality==='Strength')){
   const substitute=availableReplace.find(q=>q.profileId&&q.profileId===p.profileId||q.name===p.name);
   if(substitute){availableReplace.splice(availableReplace.indexOf(substitute),1);continue}
   if(strengthShort>0){result.missed.push({id:p.id,name:p.name,date:p.date,modality:p.modality,action:'strength'});strengthShort--;}
 }
 if(strengthShort>0)result.missingStrength=strengthShort;
 const runShort=Math.max(0,num(t.run)-count(ss,2)-remaining.filter(p=>p.modality==='Run').length);
 if(runShort)for(const p of missed.filter(p=>p.modality==='Run').slice(0,runShort))result.missed.push({id:p.id,name:p.name,date:p.date,modality:p.modality,action:'run'});
 const partial=ss.filter(s=>[types[0],types[2]].includes(s.type)&&(present(s.completion)&&s.completion<100||s.profileSnapshot?.drills?.some((d,i)=>s.completedReps&&s.completedReps[i]<d.reps)));
 if(partial.length)result.notes.push('A prescribed S&C or running session was adjusted. Review the completed prescription with your coach; do not make up omitted drills automatically.');
 for(const f of focusDefs){
   const rule=rules[f.key];if(!rule||rule.restricted||!present(rule.min)||Number(rule.min)<=0)continue;
   const actual=projection[f.key],gap=Math.max(0,Number(rule.min)-(actual.value??0));if(gap<=1e-6)continue;
   const isHR=hrKeys.includes(f.key),related=identified.filter(x=>x.match?.intents.includes(f.kind));
   const plannedKnown=actual.planned,remainingGap=Math.max(0,gap-(plannedKnown??0));
   // Qualified planned intents only; quantitative shortfalls are evaluated after subtracting known prescriptions.
   const state=isHR?(related.length?'planned':actual.eligible>actual.reported?'missingHR':'open'):remainingGap<=1e-6?'planned':actual.eligible>actual.reported&&completed.unclassified?'unknown':'open';
   result.gaps.push({...f,min:Number(rule.min),actual:actual.value,reported:actual.reported,eligible:actual.eligible,gap:remainingGap,related,plannedKnown,state,ratio:remainingGap/Number(rule.min)});
 }
 const loadRule=rules.load,loadRow=projection.load;
 if(loadRule?.min>0&&(loadRow.value??0)+(loadRow.planned??0)<loadRule.min)result.notes.push('Conditioning load is below the phase guide after recorded and estimated work. Review the response to your planned sessions; do not add work just to reach an AU number.');
 if(loadRule?.max>0&&(loadRow.value??0)+(loadRow.planned??0)>loadRule.max)result.notes.push('Recorded plus estimated conditioning load is above the phase guide. Review the plan rather than adding extra conditioning.');
 if(result.gaps.some(g=>g.eligible>g.reported&&g.reported))result.notes.push('Some exposures are partially logged; recorded shortfalls are not confirmed deficits.');
 if(result.gaps.some(g=>hrKeys.includes(g.key)&&g.eligible>g.reported))result.notes.push('HR zone data is incomplete. Fill in your device metrics before adding work just to reach a zone target.');
 if(unclassified)result.notes.push('An upcoming off-feet session has no recognised conditioning profile. Confirm its purpose before adding another.');
 if(completed.unclassified)result.notes.push('A completed off-feet session is unclassified. Confirm whether it was structured or supplementary.');
 if(rec.reason)result.notes.push(rec.reason);
 else if(rec.needsCheck)result.notes.push('Complete today’s recovery check-in before changing the programme.');
 if(matchSoon)result.notes.push('Hockey is scheduled today or tomorrow; harder optional work is deferred.');
 if(!remainingDays.length)result.notes.push('Remaining days are marked rest; keep them protected.');
 const directKeys=['aerobicPowerMinutes','repeatedHardReps','hardMinutes'];
 const directTarget=directKeys.filter(k=>rules[k]&&!rules[k].restricted&&Number(rules[k].min)>0);
 const directMet=directTarget.length>0&&directTarget.every(k=>(projection[k].value??0)+(projection[k].planned??0)>=Number(rules[k].min));
 const open=result.gaps.filter(g=>g.state==='open'&&!(hrKeys.includes(g.key)&&g.key!=='z2'&&directMet));
 if(result.gaps.some(g=>['z34','z45'].includes(g.key)&&g.state==='open')&&directMet)result.notes.push('Prescribed hard work is covered. Review the HR response rather than adding intervals just for zone minutes.');
 result.covered=focusDefs.some(f=>rules[f.key]?.min>0)&&result.gaps.every(g=>g.state==='planned')&&!unclassified&&!completed.unclassified&&!result.missed.length&&!result.missingStrength;
 // A missed conditioning slot only matters if a targeted exposure remains open.
 if(open.length)for(const p of missed.filter(p=>offFeetModality(p.modality)&&!isRecovery(p))){
   const c=recommendationProfile(planProfile(p));
   if(!c||open.some(g=>c.intents.includes(g.kind)))result.missed.push({id:p.id,name:p.name,date:p.date,modality:p.modality,action:'conditioning'});
 }
 const extraAllowed=!rec.hold&&!result.missed.some(p=>p.action==='strength'||p.action==='run')&&remainingDays.length>0&&num(t.cardio)>0&&completed.structured<num(t.cardio)&&!unclassified&&!completed.unclassified&&!(loadRule?.max>0&&(loadRow.value??0)+(loadRow.planned??0)>=loadRule.max);
 const source=recommendationLibrary(),candidates=[];
 const blocked=(key,amount)=>{const rule=rules[key];if(!rule)return false;if(rule.restricted)return amount>0;return present(rule.max)&&amount>0&&((projection[key]?.value??0)+(projection[key]?.planned??0)+amount>Number(rule.max)+1e-6);};
 if(extraAllowed&&open.length){
  for(const c of source){
   if(c.hard&&(rec.avoidHard||matchSoon||rules.z34?.restricted||rules.z45?.restricted||(present(rules.z45?.max)&&(projection.z45.value??0)>=Number(rules.z45.max))))continue;
   if(c.intents.includes('base')&&rules.z2?.restricted)continue;
   if(directKeys.some(k=>blocked(k,c.totals[k]??(c.intents.includes(k==='aerobicPowerMinutes'?'power':k==='repeatedHardReps'?'repeated':'hard')?1:0))))continue;
   if(present(c.p.expectedRPE)&&present(c.totals.plannedMinutes)&&blocked('load',c.p.expectedRPE*c.totals.plannedMinutes))continue;
   const matches=open.filter(g=>c.intents.includes(g.kind));if(!matches.length)continue;
   if(identified.some(x=>x.match?.p.id===c.p.id))continue;
   const score=matches.reduce((n,g)=>n+(present(c.totals[g.key])?Math.min(g.gap,c.totals[g.key])/g.min:g.ratio*.65)*(hrKeys.includes(g.key)?.75:1.25),0);
   if(score>0)candidates.push({...c,matches,score});
  }
  candidates.sort((a,b)=>b.score-a.score||a.p.name.localeCompare(b.p.name));
  const selected=[],covered=new Set();for(const c of candidates){if(selected.length>=3)break;if(!selected.length||c.matches.some(g=>!covered.has(g.key))){selected.push(c);c.matches.forEach(g=>covered.add(g.key));}}
  for(const c of candidates){if(selected.length>=3)break;if(!selected.includes(c))selected.push(c);}
  result.options=selected.map(c=>({id:c.p.id,name:c.p.name,modality:c.p.modality,objective:c.p.objective,totals:c.totals,focus:c.matches.map(g=>g.short),hasHRIntent:c.matches.some(g=>hrKeys.includes(g.key)),hard:c.hard}));
 }
 result.canPlan=extraAllowed&&capacity>0&&!result.missingStrength;
 if(completed.structured>=num(t.cardio)&&num(t.cardio)>0&&open.length)result.notes.push('Structured conditioning sessions are complete; use remaining gaps to guide the next review, not extra catch-up work.');
 // Rest is always legitimate; easy activity is optional, not a replacement for a full protected day.
 if(!result.options.length&&!result.missed.some(p=>p.action==='strength'||p.action==='run')&&!result.missingStrength){
  result.recoveryOptions=[{name:'Rest',modality:'Other',id:null}];
  if(!rec.hold&&!rec.avoidHard&&remainingDays.length){
   const newest=new Map();for(const p of library().filter(p=>!p.archived&&p.objective==='Recovery'&&['Aqua','Other'].includes(p.modality))){if(!newest.has(p.name)||num(p.version)>num(newest.get(p.name).version))newest.set(p.name,p);}
   result.recoveryOptions.push(...[...newest.values()].filter(p=>!remaining.some(q=>q.profileId===p.id)).map(p=>({id:p.id,name:p.name,modality:p.modality})));
  }
 }
 if(open.length&&!result.options.length&&!result.covered&&!result.missingStrength&&!result.missed.some(p=>p.action==='strength'||p.action==='run')&&extraAllowed)result.notes.push(source.length?'No full library profile fits the remaining gap and constraints; review rather than forcing additional volume.':'Import the session library to enable targeted conditioning options.');
 return result;
}
function recommendationSummary(){const r=conditioningRecommendations();return {...r,gaps:r.gaps.map(({related,...g})=>({...g,plannedProfiles:related.map(x=>({name:x.plan.name,date:x.plan.date}))}))};}
function recommendationDose(t){return [present(t.plannedMinutes)?`${displayExposure(t.plannedMinutes)} min session`:null,t.aerobicPowerMinutes>0?`${displayExposure(t.aerobicPowerMinutes)} min aerobic-power work`:null,t.repeatedHardReps>0?`${displayExposure(t.repeatedHardReps)} hard efforts`:null,t.hardMinutes>0&&!t.aerobicPowerMinutes?`${displayExposure(t.hardMinutes)} min hard work`:null].filter(Boolean).join(' · ');}
function recommendationDashboard(){
 const r=conditioningRecommendations();
 if(!r.current)return section('Next Priority','<p class="muted">Select the current week for actionable recommendations. Past weeks are for review.</p>');
 let body='<h4>Already scheduled</h4>';
 body+=r.planned.length?r.planned.map(p=>`<div class="recommend-scheduled"><b>${activityIcon(p.modality)} ${esc(p.name)}</b><small>${esc(shortDate(p.date))} · ${esc(p.objective||p.modality)}</small>${p.totals&&recommendationDose(p.totals)?`<small>${esc(recommendationDose(p.totals))}</small>`:''}</div>`).join(''):'<p class="muted">No remaining sessions scheduled this week.</p>';
 body+='<h4>Recommended</h4>';
 for(const p of r.missed){
  const message=p.action==='strength'?'Reschedule prescribed S&C if recovered; replace an optional cardio slot rather than stacking sessions.':p.action==='run'?'Review with your coach before rescheduling. No automatic impact catch-up.':'Missed conditioning session; choose an option for the remaining exposure, not an automatic repeat.';
  body+=`<article class="recommend-card"><div class="recommend-title">${activityIcon(p.modality)}<div><b>${esc(p.name)}</b><small>Missed · ${esc(shortDate(p.date))}</small></div></div><p>${esc(message)}</p><button type="button" data-recommend-missed="${esc(p.id)}">Review missed session</button></article>`;
 }
 if(r.missingStrength)body+=`<p>Schedule ${r.missingStrength} remaining prescribed S&amp;C ${r.missingStrength===1?'session':'sessions'} before optional conditioning.</p><button data-recommend-action="schedule">Review schedule</button>`;
 if(r.options.length){body+=`<p class="muted">${r.canPlan?'Choose one option for an available conditioning slot.':'These are alternatives for an existing slot, not extra sessions.'} Keep full rest days protected.</p>`+r.options.map((p,i)=>`<article class="recommend-card"><div class="recommend-title">${activityIcon(p.modality)}<div><b>${esc(p.name)}</b><small>${esc(p.objective||p.modality)}${i===0?' · Best match':''}</small></div></div><p><b>Focus:</b> ${esc(p.focus.join(' · '))}</p><p class="recommend-dose">${esc(recommendationDose(p.totals))}</p>${p.hasHRIntent?'<small>Actual HR exposure depends on your response.</small>':''}<button type="button" ${r.canPlan?`data-recommend-plan="${esc(p.id)}"`:'data-recommend-action="schedule"'}>${r.canPlan?'Plan this option':'Review schedule'}</button></article>`).join('');}
 if(r.recoveryOptions.length){
  body+=`<p>${r.covered?'Your remaining scheduled work addresses the phase priorities. Recheck actual exposure after completion.':'No additional targeted session advised right now. Review the remaining plan and recorded exposure.'}</p>`+r.recoveryOptions.map(p=>`<div class="recommend-scheduled"><b>${activityIcon(p.modality)} ${esc(p.name)}</b><small>${p.id?'Optional gentle recovery on a training day':'Protect a full rest day'}</small><button class="secondary" type="button" ${p.id?`data-recommend-recovery="${esc(p.id)}"`:'data-recommend-action="schedule"'}>${p.id?'Plan recovery option':'Review rest days'}</button></div>`).join('');
 }
 if(!r.options.length&&!r.missingStrength&&!r.missed.length&&!r.recoveryOptions.length)body+='<p>Review your schedule and recovery before adding work.</p>';
 if(r.notes.length)body+=`<div class="recommend-notes">${r.notes.map(n=>`<p>${esc(n)}</p>`).join('')}</div>`;
 return section('Next Priority',body);
}
function bindRecommendations(){
 const prefill=id=>{go('Schedule');const f=$('#scheduleForm');if(!f)return;const details=f.closest('details');if(details)details.open=true;f.elements.profileId.value=id;f.elements.date.min=today();f.elements.date.max=add(week,6);f.elements.date.value='';f.scrollIntoView({block:'start'});f.elements.date.focus()};
 document.querySelectorAll('[data-recommend-plan]').forEach(b=>b.onclick=()=>{const r=conditioningRecommendations();if(r.canPlan&&r.options.some(p=>p.id===b.dataset.recommendPlan))prefill(b.dataset.recommendPlan)});
 document.querySelectorAll('[data-recommend-recovery]').forEach(b=>b.onclick=()=>{if(conditioningRecommendations().recoveryOptions.some(p=>p.id===b.dataset.recommendRecovery))prefill(b.dataset.recommendRecovery)});
 document.querySelectorAll('[data-recommend-missed]').forEach(b=>b.onclick=()=>{const p=planned().find(p=>p.id===b.dataset.recommendMissed);if(p){selectedDay=p.date;allDays=false;go('Schedule')}});
 document.querySelectorAll('[data-recommend-action]').forEach(b=>b.onclick=()=>{const a=b.dataset.recommendAction;if(a==='schedule'){go('Schedule')}else if(a==='library')go('Library');else if(a==='targets'){go('Plan');$('#exposureTargetsForm')?.scrollIntoView({block:'start'});}});
}
