'use strict';
// An explainable library matcher: intent and prescribed work, never simulated HR minutes.
const focusDefs=[
  {key:'aerobicBaseMinutes',label:'Aerobic endurance',short:'Aerobic endurance',unit:'min',kind:'base'},
  {key:'z34',label:'Moderate-to-hard aerobic exposure',short:'Zone 3 + 4',unit:'min',kind:'intensity'},
  {key:'z45',label:'High cardio intensity',short:'Zone 4 + 5',unit:'min',kind:'intensity'},
  {key:'aerobicPowerMinutes',label:'Aerobic power',short:'Aerobic-power work',unit:'min',kind:'power'},
  {key:'repeatedHardReps',label:'Repeated efforts',short:'Repeated hard efforts',unit:'reps',kind:'repeated'},
  {key:'hardMinutes',label:'Hard work',short:'Hard work',unit:'min',kind:'hard'}
];
const offFeetModality=m=>activities.some(a=>a[1]===m&&a[2]===types[1]);
function recommendationProfile(p){
  if(!p||!offFeetModality(p.modality)||!Array.isArray(p.drills))return null;
  const totals=aggregateProfile(p,p.drills.map(d=>d.reps)).totals;const base=aerobicBasePlan(p);if(present(base))totals.aerobicBaseMinutes=base;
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
function scheduledConditioningProfile(p){if(isBaseRunProfile(p)){const totals=aggregateProfile(p,p.drills.map(d=>d.reps)).totals;return {p,totals,intents:['base'],hard:false};}return recommendationProfile(p);}
function recommendationLibrary(){
  // Recommend the newest active version of a profile; never duplicate old versions.
  const newest=new Map();for(const p of data.profiles||[]){if(p.archived)continue;const key=`${p.modality}\n${p.name}`;if(!newest.has(key)||num(p.version)>num(newest.get(key).version))newest.set(key,p);}
  return [...newest.values()].map(recommendationProfile).filter(Boolean);
}
function recommendationRecovery(asOf){return recoveryState(asOf);}
function reducedVariants(c){
 if(c.p.derivedFrom||! /^(BIKE02|BIKE03|POOL02|POOL03|ERG02|AB01)\b/i.test(c.p.name))return [];
 const drills=c.p.drills,work=drills.map((d,i)=>({d,i})).filter(x=>x.d.metrics?.repeatedHardReps>0||x.d.metrics?.aerobicPowerMinutes>0);
 if(work.length!==1)return [];
 const {d,i}=work[0],repeated=d.metrics.repeatedHardReps>0,unit=repeated?(/6 per set|repeat 6 per set/i.test(d.name)?6:null):1;
 if(!unit||d.reps%unit!==0||d.reps<=unit)return [];
 const out=[];
 for(let n=d.reps-unit;n>=unit;n-=unit){
  if(!repeated&&n<2)break;
  const p=structuredClone(c.p);delete p.archived;delete p.version;
  p.name=c.p.name+' · reduced to '+n+(repeated?' efforts':' intervals');
  p.derivedFrom=c.p.id;p.drills[i].reps=n;
  const idx=p.drills.findIndex((q,j)=>j!==i&&(repeated?/between sets/i.test(q.name):/recovery/i.test(q.name)&&Number(q.reps)===d.reps-1));
  if(idx>=0){const count=repeated?n/unit-1:n-1;if(count===0)p.drills.splice(idx,1);else p.drills[idx].reps=count;}
  const rec=recommendationProfile(p);if(rec)out.push({...rec,reduced:true,basisId:c.p.id});
 }
 return out;
}
function ensureRecommendedProfile(option){
 if(!option.reduced)return library().find(p=>p.id===option.id);
 const p=option.profile;
 const same=x=>!x.archived&&x.name===p.name&&x.modality===p.modality&&JSON.stringify(x.drills)===JSON.stringify(p.drills);
 let existing=library().find(same);if(!existing){storeProfile(p);existing=library().find(same);if(!existing){const archived=library().find(x=>x.name===p.name&&x.modality===p.modality&&JSON.stringify(x.drills)===JSON.stringify(p.drills));if(archived){archived.archived=false;existing=archived}}}
 return existing;
}
function conditioningRecommendations(asOf=today()){
 const ss=sessions().filter(s=>s.date<=asOf),t=targets(),rules=phaseExposureTargets(),end=add(week,6),future=week>asOf,current=asOf<=end,remaining=current?remainingPlans(asOf):[],matches=planMatches(asOf);
 const strength={target:num(t.strength),completed:count(ss,0),planned:remaining.filter(p=>p.modality==='Strength').length};
 const result={current,future,strength,gaps:[],options:[],planned:[],missed:[],notes:[],canPlan:false,recoveryOptions:[],covered:false};
 if(!current)return result;
 const eligible=ss.filter(conditioning),completed=structuredCounts(ss),upcoming=remaining.filter(p=>offFeetModality(p.modality)||isBaseRun(p));
 const identified=upcoming.map(p=>({plan:p,match:scheduledConditioningProfile(planProfile(p))}));
 const isRecovery=p=>/recovery|aqua zumba/i.test(planProfile(p)?.objective||'');
 const unclassified=identified.filter(x=>!x.match&&!isRecovery(x.plan)).length;
 const remainingDays=Array.from({length:7},(_,i)=>add(week,i)).filter(d=>d>=asOf&&!rests().includes(d));
 const scheduledStructure=identified.filter(x=>x.match||!planProfile(x.plan)&&x.plan.modality==='Off feet').length;
 const capacity=Math.max(0,num(t.cardio)-completed.structured-scheduledStructure);
 const rec=future?{hold:false,holdImpact:false,avoidHard:false,moveCore:false,reason:'',reasons:[],advice:[]}:recommendationRecovery(asOf);result.recovery=rec;result.recoveryProposal=future?{actions:[],reason:''}:recoveryScheduleProposal(asOf,rec);result.loadTrend=overallLoadTrend(asOf);result.capacity=capacity;result.structured={completed:completed.structured,scheduled:scheduledStructure,target:num(t.cardio)};
 const matchSoon=!future&&remaining.some(p=>p.modality==='Hockey'&&p.date<=add(asOf,1));
 const projection=exposureProjection(asOf).rows;
 result.planned=remaining.sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||'')).map(p=>{const profile=planProfile(p),c=scheduledConditioningProfile(profile);return {id:p.id,name:p.name,date:p.date,modality:p.modality,objective:profile?.objective,totals:c?.totals||null,focus:c?focusDefs.filter(f=>c.intents.includes(f.kind)).map(f=>f.short):[]}});
 const missed=planned().filter(p=>p.date>=week&&p.date<=end&&['missed','skipped'].includes(planStatus(p,asOf,matches))&&!p.skippedForRecovery);
 const preferredStrength=effectiveStrengthTarget(t,ss,remaining);let strengthShort=Math.max(0,preferredStrength-strength.completed-strength.planned);
 const availableReplace=remaining.filter(p=>p.modality==='Strength').slice();
 for(const p of missed.filter(p=>p.modality==='Strength')){
   const substitute=availableReplace.find(q=>q.profileId&&q.profileId===p.profileId||q.name===p.name);
   if(substitute){availableReplace.splice(availableReplace.indexOf(substitute),1);continue}
   if(strengthShort>0){result.missed.push({id:p.id,name:p.name,date:p.date,modality:p.modality,action:'strength'});strengthShort--;}
 }
 if(strengthShort>0)result.missingStrength=strengthShort;
 const runShort=Math.max(0,num(t.run)-count(ss,2)-remaining.filter(p=>p.modality==='Run'&&!isBaseRun(p)).length);result.missingRun=runShort;
 if(runShort)for(const p of missed.filter(p=>p.modality==='Run'&&!isBaseRun(p)).slice(0,runShort))result.missed.push({id:p.id,name:p.name,date:p.date,modality:p.modality,action:'run'});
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
 if(result.loadTrend.change!==null&&result.loadTrend.prior.reported>=3&&result.loadTrend.change>=recoveryPolicy().loadReviewPct)result.notes.push('Rolling seven-day overall load is '+Math.round(result.loadTrend.change)+'% above the previous seven days. Review recovery and recent training before increasing work; this is a trend alert, not an injury prediction.');
 if(matchSoon)result.notes.push('Hockey is scheduled today or tomorrow; harder optional work is deferred.');
 if(!remainingDays.length)result.notes.push('Remaining days are marked rest; keep them protected.');
 const directKeys=['aerobicPowerMinutes','repeatedHardReps','hardMinutes'];
 const directTarget=directKeys.filter(k=>rules[k]&&!rules[k].restricted&&Number(rules[k].min)>0);
 const directMet=directTarget.length>0&&directTarget.every(k=>(projection[k].value??0)+(projection[k].planned??0)>=Number(rules[k].min));
 const open=result.gaps.filter(g=>g.state==='open'&&!(hrKeys.includes(g.key)&&directMet));
 if(result.gaps.some(g=>['z34','z45'].includes(g.key)&&g.state==='open')&&directMet)result.notes.push('Prescribed hard work is covered. Review the HR response rather than adding intervals just for zone minutes.');
 result.covered=!rec.hold&&!rec.holdImpact&&!rec.moveCore&&focusDefs.some(f=>rules[f.key]?.min>0)&&result.gaps.every(g=>g.state==='planned')&&!unclassified&&!completed.unclassified&&!result.missed.length&&!result.missingStrength;
 // A missed conditioning slot only matters if a targeted exposure remains open.
 if(open.length)for(const p of missed.filter(p=>offFeetModality(p.modality)&&!isRecovery(p))){
   const c=recommendationProfile(planProfile(p));
   if(!c||open.some(g=>c.intents.includes(g.kind)))result.missed.push({id:p.id,name:p.name,date:p.date,modality:p.modality,action:'conditioning'});
 }
 const extraAllowed=!result.missingRun&&!rec.hold&&!rec.holdImpact&&!rec.moveCore&&!result.missed.some(p=>p.action==='strength'||p.action==='run')&&remainingDays.length>0&&num(t.cardio)>0&&completed.structured<num(t.cardio)&&!unclassified&&!completed.unclassified;
 const source=recommendationLibrary(),candidates=[],variants=source.flatMap(c=>[c,...reducedVariants(c)]);
 const baseLoad=(loadRow.value??0)+(loadRow.planned??0);
 const afterRemoval=(k,replace)=>(projection[k]?.value??0)+(projection[k]?.planned??0)-(replace?(plannedExposure(replace,k)??0):0);
 const blocked=(k,amount,replace)=>{const rule=rules[k];if(!rule)return false;if(rule.restricted)return amount>0;return present(rule.max)&&amount>0&&afterRemoval(k,replace)+amount>Number(rule.max)+1e-6;};
 const projectedGap=(g,c,replace)=>Math.max(0,g.gap);
 if(extraAllowed&&open.length){
  const choices=capacity>0?[null,...identified.filter(x=>x.match&&!isBaseRun(x.plan)).map(x=>x.plan)]:identified.filter(x=>x.match&&!isBaseRun(x.plan)).map(x=>x.plan);
  for(const c of variants){
   if(c.hard&&(rec.avoidHard||matchSoon||rules.z34?.restricted||rules.z45?.restricted))continue;
   if(c.intents.includes('base')&&rules.aerobicBaseMinutes?.restricted)continue;
   const matchingGaps=open.filter(g=>c.intents.includes(g.kind));if(!matchingGaps.length)continue;
   for(const replace of choices){
    // Avoid suggesting a second unchanged copy of a planned profile.
    if(!c.reduced&&identified.some(x=>x.match?.p.id===c.p.id&&x.plan.id!==replace?.id))continue;
    if(replace&&replace.profileId===c.p.id&&!c.reduced)continue;
    if(directKeys.some(k=>blocked(k,c.totals[k]??0,replace)))continue;
    // Do not trade away a currently covered direct dose or the only scheduled HR stimulus.
    if(replace){
     if(directTarget.some(k=>{const before=(projection[k].value??0)+(projection[k].planned??0),after=afterRemoval(k,replace)+(c.totals[k]??0);return after<Math.min(before,Number(rules[k].min))-1e-6;}))continue;
     const old=recommendationProfile(planProfile(replace));
     if(focusDefs.filter(f=>hrKeys.includes(f.key)&&Number(rules[f.key]?.min)>0).some(f=>old?.intents.includes(f.kind)&&!c.intents.includes(f.kind)&&(projection[f.key].value??0)<rules[f.key].min&&!identified.some(x=>x.plan.id!==replace.id&&x.match?.intents.includes(f.kind))))continue;
    }
    let estimated=present(c.p.expectedRPE)&&present(c.totals.plannedMinutes)?Number(c.p.expectedRPE)*c.totals.plannedMinutes:null;
    const nextLoad=estimated===null?null:afterRemoval('load',replace)+estimated,guide=Number(loadRule?.max)||0;
    // Modest estimated overages are review flags, not evidence of a safety limit. Prefer fits or substitutions.
    if(guide&&nextLoad!==null&&nextLoad>guide*1.05&&(!replace||nextLoad>=baseLoad))continue;
    const warning=[];
    if(nextLoad!==null&&guide&&nextLoad>guide)warning.push('Estimated conditioning load above guide — review the trade-off.');
    if(c.hard&&present(rules.z45?.max)&&(projection.z45.value??0)>=Number(rules.z45.max))warning.push('High-intensity HR guide already reached; review before scheduling additional intensity.');
    if(estimated===null)warning.push('Expected session load is unknown.');
    if(result.loadTrend.change!==null&&result.loadTrend.prior.reported>=3&&result.loadTrend.change>=recoveryPolicy().loadReviewPct)warning.push('Overall load trend is elevated; review recovery.');
    const score=matchingGaps.reduce((n,g)=>n+(present(c.totals[g.key])?Math.min(projectedGap(g,c,replace),c.totals[g.key])/g.min:g.ratio*.65)*(hrKeys.includes(g.key)?.75:1.25),0)+(ss.some(s=>s.modality===c.p.modality)?.04:0)-(replace&&capacity>0?.15:0)-(c.reduced?.03:0)-warning.length*.07;
    if(score>0)candidates.push({...c,matches:matchingGaps,score,replace,estimated,projectedLoad:nextLoad,warning});
   }
  }
  candidates.sort((a,b)=>b.score-a.score||a.p.name.localeCompare(b.p.name));
  const selected=[],covered=new Set(),used=new Set();
  for(const c of candidates){if(selected.length>=3)break;const key=c.basisId||c.p.derivedFrom||c.p.id;if(used.has(key))continue;if(!selected.length||c.matches.some(g=>!covered.has(g.key))){selected.push(c);used.add(key);c.matches.forEach(g=>covered.add(g.key));}}
  for(const c of candidates){if(selected.length>=3)break;const key=c.basisId||c.p.derivedFrom||c.p.id;if(used.has(key))continue;selected.push(c);used.add(key);}
  result.options=selected.map(c=>({key:[c.p.id,c.reduced?c.p.name:'full',c.replace?.id||'add'].join('|'),id:c.p.id,name:c.p.name,modality:c.p.modality,objective:c.p.objective,totals:c.totals,focus:c.matches.map(g=>g.short),hasHRIntent:c.matches.some(g=>hrKeys.includes(g.key)),hard:c.hard,reduced:!!c.reduced,profile:c.reduced?c.p:null,action:c.replace?'replace':'add',replace:c.replace?{id:c.replace.id,name:c.replace.name,date:c.replace.date}:null,estimated:c.estimated,projectedLoad:c.projectedLoad,warning:c.warning}));
 }
 result.canPlan=extraAllowed&&capacity>0&&!result.missingStrength;
 applyPriorityBalance(result,ss,remaining,t,asOf);
 if(completed.structured>=num(t.cardio)&&num(t.cardio)>0&&open.length)result.notes.push('Structured conditioning sessions are complete; use remaining gaps for review, not extra catch-up work.');
 if(capacity>0&&open.length&&!result.options.length)result.notes.push(capacity+' structured conditioning slot(s) unscheduled; uncovered exposure: '+open.map(g=>g.short).join(', ')+'.');
 if(open.length&&!result.options.length){
  const why=rec.hold||rec.holdImpact||rec.moveCore?'Recovery concerns take precedence over exposure targets.':rec.avoidHard?'Recovery or readiness currently limits harder options.':matchSoon?'Match freshness limits harder options.':!remainingDays.length?'Remaining days are protected rest.':unclassified||completed.unclassified?'Classify the unrecognised activity before changing the plan.':result.missingStrength?'Reconcile prescribed S&C first.':!source.length?'Import session profiles to enable targeted options.':'No suitable full, reduced or replacement option fits the current exposures and load guide; review your schedule.';
  result.notes.push(why);
 }
 if(capacity>0&&!open.length&&result.covered)result.notes.push(capacity+' structured conditioning slot(s) unscheduled; recorded and planned exposure priorities are covered, so no extra work is recommended just to reach a count.');
 // Recovery options are never a silent substitute for a known uncovered training need.
 if(!result.options.length&&!result.missed.some(p=>p.action==='strength'||p.action==='run')&&!result.missingStrength&&(result.covered||rec.hold||rec.holdImpact||rec.moveCore||!remainingDays.length||completed.structured>=num(t.cardio))){
  result.recoveryOptions=[{name:'Rest',modality:'Other',id:null}];
  if(!rec.hold&&!rec.holdImpact&&!rec.avoidHard&&remainingDays.length){
   const newest=new Map();for(const p of library().filter(p=>!p.archived&&p.objective==='Recovery'&&['Aqua','Other'].includes(p.modality))){if(!newest.has(p.name)||num(p.version)>num(newest.get(p.name).version))newest.set(p.name,p);}
   result.recoveryOptions.push(...[...newest.values()].filter(p=>!remaining.some(q=>q.profileId===p.id)).map(p=>({id:p.id,name:p.name,modality:p.modality})));
  }
 }

 return result;
}
function recommendationSummary(){const r=conditioningRecommendations();return {...r,gaps:r.gaps.map(({related,...g})=>({...g,plannedProfiles:related.map(x=>({name:x.plan.name,date:x.plan.date}))}))};}
function recommendationDose(t){return [present(t.plannedMinutes)?`${displayExposure(t.plannedMinutes)} min session`:null,t.aerobicPowerMinutes>0?`${displayExposure(t.aerobicPowerMinutes)} min aerobic-power work`:null,t.repeatedHardReps>0?`${displayExposure(t.repeatedHardReps)} hard efforts`:null,t.hardMinutes>0&&!t.aerobicPowerMinutes?`${displayExposure(t.hardMinutes)} min hard work`:null].filter(Boolean).join(' · ');}
function recommendationDashboard(){
 const r=conditioningRecommendations();
 if(!r.current)return pastWeekReview();
 let body=(r.future?'<p class="muted">Planning ahead · no future recovery assumed.</p>':recoveryProposalDashboard(r.recovery,r.recoveryProposal))+'<h4>Already scheduled</h4>';
 body+=r.planned.length?r.planned.map(p=>`<button type="button" class="recommend-scheduled scheduled-link" data-recommend-open="${esc(p.id)}"><span><b>${activityIcon(p.modality)} ${esc(p.name)}</b><small>${esc(shortDate(p.date))} · ${esc(p.objective||p.modality)}</small>${p.totals&&recommendationDose(p.totals)?`<small>${esc(recommendationDose(p.totals))}</small>`:''}</span><span aria-hidden="true">›</span></button>`).join(''):'<p class="muted">No remaining sessions scheduled this week.</p>';
 body+='<h4>Recommended</h4>'+priorityFeedback(r);
 for(const p of r.missed){
  const message=p.action==='strength'?'Reschedule prescribed S&C if recovered; replace an optional cardio slot rather than stacking sessions.':p.action==='run'?'Review with your coach before rescheduling. No automatic impact catch-up.':'Missed conditioning session; choose an option for the remaining exposure, not an automatic repeat.';
  body+=`<article class="recommend-card"><div class="recommend-title">${activityIcon(p.modality)}<div><b>${esc(p.name)}</b><small>Missed · ${esc(shortDate(p.date))}</small></div></div><p>${esc(message)}</p><button type="button" data-recommend-missed="${esc(p.id)}">Review missed session</button></article>`;
 }
 if(r.missingStrength)body+=`<p>Schedule ${r.missingStrength} remaining prescribed S&amp;C ${r.missingStrength===1?'session':'sessions'} before optional conditioning.</p><button data-recommend-action="schedule">Review schedule</button>`;
 if(r.options.length){body+=`<p class="muted">${r.capacity>0?'Choose one option for an available conditioning slot, or replace an existing session.':'Replace a scheduled conditioning session — do not add another slot.'} Keep full rest days protected.</p>`+r.options.map((p,i)=>`<article class="recommend-card"><div class="recommend-title">${activityIcon(p.modality)}<div><b>${esc(p.name)}</b><small>${esc(p.objective||p.modality)}${i===0?' · Best match':''}${p.reduced?' · reduced volume':''}</small></div></div><p><b>Focus:</b> ${esc(p.focus.join(' · '))}</p><p class="recommend-dose">${esc(recommendationDose(p.totals))}</p>${p.replace?`<p>Replace <b>${esc(p.replace.name)}</b> · ${esc(shortDate(p.replace.date))}</p>`:''}${p.projectedLoad!==null?`<small>Known / estimated conditioning total with change: ${displayExposure(p.projectedLoad)} AU</small>`:''}${p.hasHRIntent?'<small>Actual HR exposure depends on your response.</small>':''}${p.warning.map(w=>`<p class="muted">${esc(w)}</p>`).join('')}<button type="button" ${p.action==='replace'&&!r.missingStrength||p.action==='add'&&r.canPlan?`data-recommend-option="${esc(p.key)}"`:'data-recommend-action="schedule"'}>${r.missingStrength?'Review schedule':p.action==='replace'?'Replace scheduled session':'Plan this option'}</button></article>`).join('');}

 if(r.recoveryOptions.length){
  body+=`<p>${r.covered?'Your remaining scheduled work addresses the phase priorities. Recheck actual exposure after completion.':'No additional targeted session advised right now. Review the remaining plan and recorded exposure.'}</p>`+r.recoveryOptions.map(p=>`<div class="recommend-scheduled"><b>${activityIcon(p.modality)} ${esc(p.name)}</b><small>${p.id?'Optional gentle recovery on a training day':'Protect a full rest day'}</small><button class="secondary" type="button" ${p.id?`data-recommend-recovery="${esc(p.id)}"`:'data-recommend-action="schedule"'}>${p.id?'Plan recovery option':'Review rest days'}</button></div>`).join('');
 }
 if(!r.options.length&&!r.missingStrength&&!r.missed.length&&!r.recoveryOptions.length)body+='<p>Review the uncovered exposures, schedule and recovery before adding work.</p>';
 if(!r.future&&(r.loadTrend.actual.value!==null||r.loadTrend.prior.value!==null))body+=`<p class="muted">Recorded overall load · last 7 days ${displayExposure(r.loadTrend.actual.value)} AU · previous 7 days ${displayExposure(r.loadTrend.prior.value)} AU</p>`;
 if(r.loadTrend.pendingPlans)body+=`<p class="muted">Selected week: ${displayExposure(r.loadTrend.weekActual.value)} AU recorded · ${displayExposure(r.loadTrend.weeklyPlannedKnown)} AU known scheduled estimate (${r.loadTrend.estimatedPlans}/${r.loadTrend.pendingPlans} sessions have estimates)</p>`;
 if(r.notes.length)body+=`<div class="recommend-notes">${r.notes.map(n=>`<p>${esc(n)}</p>`).join('')}</div>`;
 return section('Next Priority',body);
}
function bindRecommendations(){
 const prefill=id=>{go('Schedule');const f=$('#scheduleForm');if(!f)return;const details=f.closest('details');if(details)details.open=true;f.elements.profileId.value=id;f.elements.date.min=week>today()?week:today();f.elements.date.max=add(week,6);f.elements.date.value='';f.scrollIntoView({block:'start'});f.elements.date.focus()};
 bindRecoveryProposal();
 document.querySelectorAll('[data-recommend-open]').forEach(b=>b.onclick=()=>showPlannedSession(b.dataset.recommendOpen));
 document.querySelectorAll('[data-recommend-option]').forEach(b=>b.onclick=()=>{
  const r=conditioningRecommendations(),option=r.options.find(o=>o.key===b.dataset.recommendOption);if(!option||r.missingStrength||option.action==='add'&&!r.canPlan)return;
  const question=option.action==='replace'?'Replace '+option.replace.name+' with '+option.name+' on '+shortDate(option.replace.date)+'?':option.reduced?'Create and plan this reduced-volume profile?':option.warning.length?'Review the estimate and plan this option?':'';
  if(question&&!confirm(question+(option.warning.length?' '+option.warning.join(' '):'')))return;
  const profile=ensureRecommendedProfile(option);if(!profile)return alert('Profile unavailable.');
  if(option.action==='replace'){
   const p=planned().find(p=>p.id===option.replace.id);if(!p||planMatches().has(p.id)||p.skipped)return alert('Scheduled session changed. Review again.');
   const oldName=p.name;Object.assign(p,{profileId:profile.id,name:profile.name,modality:profile.modality});recommendationDecision({kind:'replace',planId:p.id,name:oldName+' → '+p.name,from:p.date,to:p.date},'Replaced conditioning','Targeted exposure adjustment');save();showPlannedSession(p.id);
  }else{if(option.reduced)save();prefill(profile.id);}
 });
 document.querySelectorAll('[data-recommend-recovery]').forEach(b=>b.onclick=()=>{if(conditioningRecommendations().recoveryOptions.some(p=>p.id===b.dataset.recommendRecovery))prefill(b.dataset.recommendRecovery)});
 document.querySelectorAll('[data-recommend-missed]').forEach(b=>b.onclick=()=>{const p=planned().find(p=>p.id===b.dataset.recommendMissed);if(p){selectedDay=p.date;allDays=false;go('Schedule')}});
 document.querySelectorAll('[data-recommend-action]').forEach(b=>b.onclick=()=>{const a=b.dataset.recommendAction;if(a==='schedule'){go('Schedule')}else if(a==='library')go('Library');else if(a==='targets'){go('Plan');$('#exposureTargetsForm')?.scrollIntoView({block:'start'});}});
}
