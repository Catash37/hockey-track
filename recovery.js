'use strict';
// Athlete-reported, configurable decision support. Never treats a score as medical clearance.
const recoverySymptoms=['Swelling','Stiffness','Reduced extension','Giving way','Locking','Altered mechanics'];
const recoveryDefaults={modifyPain:5,holdPain:7,baseOff:0,baseRTR:0,baseSeason:3,soreDays:2,fatigueDays:2,loadReviewPct:25};
const recoveryPolicy=()=>({...recoveryDefaults,...(data.recoverySettings||{})});
function recoveryFeeling(r){if(!r)return null;return ['Good','Fatigued','Sore','Both'].includes(r.feeling)?r.feeling:present(r.fatigue)&&Number(r.fatigue)>=7?'Fatigued':null;}
const fatigueFlag=r=>['Fatigued','Both'].includes(recoveryFeeling(r));
const sorenessFlag=r=>['Sore','Both'].includes(recoveryFeeling(r));
const shortSleepFlag=r=>r?.sleep==='<6';
const symptom=(r,k)=>r?.[k]==='yes'||r?.[k]===true;
function recoveryState(asOf=today()){
 const policy=recoveryPolicy(),records=Array.from({length:4},(_,i)=>recovery()[add(asOf,-i)]||null),latest=records.slice(0,3).find(Boolean);
 const phaseName=phase().name,baseline=/off.feet/i.test(phaseName)?policy.baseOff:/return.to.run/i.test(phaseName)?policy.baseRTR:policy.baseSeason;
 const pain=latest&&present(latest.knee)?Number(latest.knee):null,current=records[0],fatigued=records.slice(0,3).filter(fatigueFlag).length,soreConsecutive=records.slice(0,3).findIndex(r=>!sorenessFlag(r)),soreDays=soreConsecutive<0?3:soreConsecutive;
 const consecutiveShort=records.slice(0,3).findIndex(r=>!shortSleepFlag(r)),shortDays=consecutiveShort<0?3:consecutiveShort;
 const fatigueConsecutive=records.slice(0,3).findIndex(r=>!fatigueFlag(r)),fatigueDays=fatigueConsecutive<0?3:fatigueConsecutive;
 const painTrend=records.slice(0,3).filter(r=>r&&present(r.knee)&&Number(r.knee)>=Math.max(2,baseline+2)).length>=2;
 const flarePersistent=records.every(r=>r&&present(r.knee)&&Number(r.knee)>=policy.modifyPain);
 const severe=latest&&(pain!==null&&pain>=policy.holdPain||latest.function==='Significantly reduced'||['Giving way','Locking','Reduced extension','Altered mechanics'].some(k=>symptom(latest,k)));
 const recentSevere=records.slice(1,3).some(r=>r&&(present(r.knee)&&Number(r.knee)>=policy.holdPain||r.function==='Significantly reduced'||['Giving way','Locking','Reduced extension','Altered mechanics'].some(k=>symptom(r,k))));
 const modify=latest&&(pain!==null&&pain>=policy.modifyPain||latest.function==='Slightly reduced'||symptom(latest,'Swelling')||flarePersistent||recentSevere);
 const moveCore=soreDays>=policy.soreDays||fatigued>=policy.fatigueDays&&fatigueFlag(current);
 const both=recoveryFeeling(current)==='Both',sleepFatigue=shortSleepFlag(current)&&fatigueFlag(current);
 const reasons=[],advice=[];
 if(severe)reasons.push('Knee symptoms or function require clinical review. Hold impact and do not add knee-loading work.');
 else if(modify)reasons.push(recentSevere?'Recent concerning knee symptoms were reported. Confirm clinical guidance before resuming impact, even if today feels better.':'Knee discomfort, swelling or reduced function warrants review of impact and prescribed S&C loading with your treating team.');
 else if(painTrend||pain!==null&&pain>=Math.max(3,baseline+1))reasons.push('Knee discomfort is above your usual phase baseline. Monitor the trend and avoid unnecessary additional impact.');
 if(flarePersistent)reasons.push('Knee discomfort has been elevated for four consecutive recorded mornings. Review the flare-up with your treating team.');
 if(soreDays>=policy.soreDays)reasons.push('Soreness reported on '+soreDays+' consecutive mornings.');
 if(fatigued>=policy.fatigueDays)reasons.push('Fatigue reported on '+fatigued+' of the last three mornings.');
 if(both&&!moveCore)reasons.push('Fatigue and soreness reported today; review demanding or double-session days.');
 if(shortDays>=2)advice.push('Short sleep on '+shortDays+' consecutive recorded nights. Prioritise sleep to support the programme.');
 else if(sleepFatigue)advice.push('Short sleep and fatigue reported. Prioritise an earlier bedtime tonight.');
 if(shortDays>=3&&fatigued>=policy.fatigueDays)advice.push('If practical, consider moving a morning session later today without compromising tonight’s sleep.');
 if(!current)advice.push('Today’s recovery check-in is missing. Reassess before making programme changes.');
 if(current&&!moveCore&&!both&&!severe&&!modify&&(fatigueFlag(current)||sorenessFlag(current)))advice.push('One day of fatigue or soreness: monitor readiness and session quality; no automatic change.');
 const hold=!!severe,holdImpact=!!(severe||modify),avoidHard=!!(severe||modify||moveCore||both||sleepFatigue);
 const status=hold?'hold':holdImpact||moveCore||both?'caution':painTrend||reasons.length||advice.length?'monitor':'normal';
 return {status,hold,holdImpact,avoidHard,moveCore:!!moveCore&&!holdImpact,needsCheck:!current,reason:[...reasons,...advice].join(' '),reasons,advice,baseline,pain,shortDays,fatigueDays,soreDays,fatigued,sleepShift:shortDays>=3&&fatigued>=policy.fatigueDays&&fatigueFlag(current),flarePersistent};
}
function recoveryCheckInPage(){
 const feel=[['Good','Fresh / Ready'],['Fatigued','Tired / Flat'],['Sore','Muscular soreness'],['Both','Fatigued + Sore']];
 const radio=(name,items)=>`<div class="check-options ${name==='sleep'?'sleep-options':''}">${items.map(([value,label])=>`<label class="check-option"><input type="radio" name="${name}" value="${esc(value)}" required><span><b>${esc(value)}</b>${label?`<small>${esc(label)}</small>`:''}</span></label>`).join('')}</div>`;
 const p=recoveryPolicy(),state=recoveryState();
 return section('Daily recovery',`${recoveryImmediateCard(today())}<form id="recoveryForm">${field('date','Date',today(),'date','required max="'+today()+'"')}
 <p class="check-label">How are you feeling?</p>${radio('feeling',feel)}
 ${garminHealthPanel(today())}
 <p class="check-label">Sleep last night (hrs)</p>${radio('sleep',['<6','6','7','8','9+'].map(v=>[v,'']))}
 <p class="muted">Whole-hour ranges (6 = 6–6.9 hours).</p>
 ${field('knee','Knee discomfort (0–10)','','number','required min="0" max="10" step="1"')}
 <label>Function<select name="function" required><option value="">Select function</option><option>Normal</option><option>Slightly reduced</option><option>Significantly reduced</option></select></label>
 <p class="check-label">Symptoms</p><div class="check-symptoms">${recoverySymptoms.map(x=>`<label><input type="checkbox" name="${x}" value="yes">${esc(x)}</label>`).join('')}</div><label>Notes<textarea name="notes"></textarea></label><button>Save check-in</button></form>
 <p class="muted">New locking, giving way, significant loss of function or severe pain warrants medical review. Scores do not provide clearance to train.</p>
 <details><summary>Recovery alert settings</summary><p class="muted">Personalised decision-support settings to review with your treating team — not safe-load thresholds.</p><form id="recoverySettingsForm"><div class="grid">${field('modifyPain','Review impact at knee score',p.modifyPain,'number','min="1" max="9" step="1" required')}${field('holdPain','Hold impact at knee score',p.holdPain,'number','min="2" max="10" step="1" required')}${field('baseOff','Normal off-feet knee score',p.baseOff,'number','min="0" max="9" step="1" required')}${field('baseRTR','Normal return-to-run score',p.baseRTR,'number','min="0" max="9" step="1" required')}${field('baseSeason','Normal in-season score',p.baseSeason,'number','min="0" max="9" step="1" required')}${field('soreDays','Consecutive sore days for schedule review',p.soreDays,'number','min="2" max="3" step="1" required')}${field('fatigueDays','Fatigued days out of last three',p.fatigueDays,'number','min="2" max="3" step="1" required')}${field('loadReviewPct','Rolling overall-load rise for review (%)',p.loadReviewPct,'number','min="5" max="200" step="1" required')}</div><button>Save settings</button></form></details>
 ${Object.values(recovery()).sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(r=>`<p>${esc(displayDate(r.date))} · ${esc(r.feeling||(!present(r.fatigue)?'—':'Legacy fatigue '+r.fatigue+'/10'))} · sleep ${esc(r.sleep||'—')} · knee ${esc(present(r.knee)?r.knee:'—')}/10 · ${esc(r.function||'—')} ${esc(r.notes||'')}</p>`).join('')}`)
 +section('Schedule decision history',`<p class="muted">Decisions are recorded when you apply or decline a recommendation. No automatic schedule changes.</p>${(data.recoveryDecisions||[]).slice().reverse().slice(0,20).map(d=>`<p>${esc(displayDate(d.date))} · <b>${esc(d.decision)}</b> · ${esc(d.name)}${d.to?' → '+esc(displayDate(d.to)):''} ${esc(d.reason||'')}${(()=>{const r=recovery()[add(d.to||d.from||d.date,1)];return r?`<br><small>Next morning: ${esc(r.feeling||'—')} · knee ${esc(present(r.knee)?r.knee:'—')}/10</small>`:''})()}</p>`).join('')||'<p class="muted">No decisions recorded yet.</p>'}`);
}
function bindRecovery(){
 form('recoveryForm',v=>{
  if(!v.date||v.date>today()||!['Good','Fatigued','Sore','Both'].includes(v.feeling)||!['<6','6','7','8','9+'].includes(v.sleep)||!present(v.knee)||!Number.isInteger(Number(v.knee))||Number(v.knee)<0||Number(v.knee)>10||!['Normal','Slightly reduced','Significantly reduced'].includes(v.function))throw Error('Complete the check-in fields.');
  const old=recovery()[v.date]||{},record={...old,...v,knee:Number(v.knee)};
  for(const k of recoverySymptoms){if(v[k]!=='yes')delete record[k]}
  if(!old.garminSnapshot) {const snapshot=makeRecoverySnapshot(v.date);if(snapshot)record.garminSnapshot=snapshot;}
  (data.recovery??={})[v.date]=record;
 });
 const f=$('#recoveryForm');if(f){
  const fill=()=>{const r=recovery()[f.elements.date.value]||{};for(const el of f.elements){if(!el.name||el.name==='date')continue;if(el.type==='radio')el.checked=String(r[el.name]??'')===el.value;else if(el.type==='checkbox')el.checked=symptom(r,el.name);else el.value=r[el.name]??'';}};
  f.elements.date.onchange=fill;fill();
 }
 form('recoverySettingsForm',v=>{const x=Object.fromEntries(Object.keys(recoveryDefaults).map(k=>[k,Number(v[k])]));if(!Object.values(x).every(Number.isFinite)||x.modifyPain<1||x.holdPain<=x.modifyPain||x.holdPain>10||[x.baseOff,x.baseRTR,x.baseSeason].some(b=>b<0||b>=x.modifyPain)||![2,3].includes(x.soreDays)||![2,3].includes(x.fatigueDays)||x.loadReviewPct<5||x.loadReviewPct>200)throw Error('Check recovery settings: baseline < review < hold.');data.recoverySettings=x;});
}
function optionalPlan(p){const profile=planProfile(p);return isBaseRun(p)||/recovery|aqua zumba/i.test(profile?.objective||'')||(!profile&&/aqua zumba|yoga|mobility|recovery|aqua class/i.test(p.name||''));}
function corePlan(p){return p.modality==='Strength'||p.modality==='Run'||p.modality==='Hockey';}
function hardPlan(p){return corePlan(p)||!!recommendationProfile(planProfile(p))?.hard;}
function planMorning(p){return /^\d{2}:\d{2}$/.test(p.time||'')&&Number(p.time.slice(0,2))<12;}
function recommendationDecision(action,decision,reason,asOf=today()){
 (data.recoveryDecisions??=[]).push({id:crypto.randomUUID(),date:asOf,planId:action.planId,name:action.name,from:action.from,to:action.to,time:action.time,action:action.kind,decision,reason});
}
// Find a same-week move, preserving marked rest days and avoiding another core/hard pairing.
function findRecoveryMove(p,asOf,remaining){
 const end=add(week,6);
 for(let d=add(p.date,1);d<=end;d=add(d,1)){
  if(d<asOf||rests().includes(d))continue;
  const existing=remaining.filter(q=>q.id!==p.id&&q.date===d),done=sessions().filter(s=>s.date===d);
  if(done.length||existing.some(q=>corePlan(q)))continue;
  // Keep prescribed impact and adjacent heavy strength days separate when suggestions are optional.
  if(p.modality==='Strength'&&remaining.some(q=>q.id!==p.id&&q.modality==='Strength'&&q.date===add(d,1)&&!/(DBSP3|session 3)/i.test(q.name)))continue;
  if((p.modality==='Run'||p.modality==='Hockey')&&remaining.some(q=>q.id!==p.id&&['Run','Hockey'].includes(q.modality)&&[add(d,-1),add(d,1)].includes(q.date)))continue;
  const optional=existing.filter(optionalPlan),hard=existing.filter(q=>!optionalPlan(q)&&hardPlan(q));
  if(hard.length||existing.filter(q=>!optionalPlan(q)).length>1)continue;
  const completedDates=sessions().filter(s=>s.date<=asOf).map(s=>s.date),occupied=new Set([...completedDates,...remaining.map(q=>q.date)]),after=new Set([...completedDates,...remaining.filter(q=>q.id!==p.id&&!optional.some(o=>o.id===q.id)).map(q=>q.date),d]);
  if(7-after.size<Math.min(2,7-occupied.size))continue;
  const changes=[{kind:'move',planId:p.id,name:p.name,from:p.date,to:d,time:p.time||'',modality:p.modality}];
  for(const q of optional)changes.push({kind:'skip',planId:q.id,name:q.name,from:q.date,modality:q.modality});
  return changes;
 }
 return [];
}
function recoveryScheduleProposal(asOf=today(),state=recoveryState(asOf)){
 const remaining=remainingPlans(asOf),todayPlans=remaining.filter(p=>p.date===asOf),impact=p=>['Run','Hockey'].includes(p.modality);
 let actions=[],reason='',review=[];
 if(state.holdImpact){
  reason=state.hold?'Knee safety review required':'Review knee-loading plan';
  review=remaining.filter(p=>p.date<=add(asOf,1)&&(impact(p)||p.modality==='Strength')).map(p=>({planId:p.id,name:p.name,date:p.date,modality:p.modality,note:impact(p)?'Hold impact pending appropriate clinical review.':'Review the prescribed knee-loading session with your coach / treating team.'}));
  // No automatic move to an arbitrary date after a flare-up.
  actions=todayPlans.filter(p=>impact(p)||optionalPlan(p)||recommendationProfile(planProfile(p))?.hard).map(p=>({kind:'skip',planId:p.id,name:p.name,from:p.date,modality:p.modality}));
 }else if(state.sleepShift&&state.soreDays<recoveryPolicy().soreDays&&!state.needsCheck&&todayPlans.some(q=>planMorning(q)&&!optionalPlan(q)&&!recommendationProfile(planProfile(q))?.hard)&&!todayPlans.some(q=>q.time&&q.time>='16:00')){
  const p=todayPlans.find(q=>planMorning(q)&&!optionalPlan(q)&&!recommendationProfile(planProfile(q))?.hard);
  reason='Repeated short sleep and fatigue — optional later start';actions=[{kind:'time',planId:p.id,name:p.name,from:p.date,to:p.date,time:'18:00',modality:p.modality}];
 }else if(state.moveCore&&!state.needsCheck){
  reason='Persistent fatigue or soreness — protect programme completion while allowing recovery';
  const isRTR=/return.to.run/i.test(phase().name);
  const core=todayPlans.filter(p=>p.modality==='Strength'||p.modality==='Run'&&!isBaseRun(p)).sort((a,b)=>(isRTR&&/DBSP3|session 3/i.test(a.name)?-1:0)-(isRTR&&/DBSP3|session 3/i.test(b.name)?-1:0))[0];
  const cardio=todayPlans.find(p=>recommendationProfile(planProfile(p))?.hard);
  const primary=core||cardio;
  if(primary){
   actions=findRecoveryMove(primary,asOf,remaining);
   if(!actions.length)review.push({planId:primary.id,name:primary.name,date:primary.date,modality:primary.modality,note:'No suitable same-week move found; review the schedule or coach-approved modifications.'});
   // Removing supplementary work today remains optional, and supports the recovery aim.
   for(const p of todayPlans.filter(p=>optionalPlan(p)||(p.id!==primary.id&&recommendationProfile(planProfile(p))?.hard)))if(!actions.some(a=>a.planId===p.id))actions.push({kind:'skip',planId:p.id,name:p.name,from:p.date,modality:p.modality});
  }else for(const p of todayPlans.filter(optionalPlan))actions.push({kind:'skip',planId:p.id,name:p.name,from:p.date,modality:p.modality});
 }
 if(!actions.length&&state.sleepShift&&!state.holdImpact&&!state.needsCheck&&!todayPlans.some(q=>q.time&&q.time>='16:00')){
  const p=todayPlans.find(q=>planMorning(q)&&!optionalPlan(q)&&!recommendationProfile(planProfile(q))?.hard);
  if(p){reason='Repeated short sleep and fatigue — optional later start';actions=[{kind:'time',planId:p.id,name:p.name,from:p.date,to:p.date,time:'18:00',modality:p.modality}];}
 }
 // If a persistent-recovery move is already proposed, later-day sleep advice is only a note, not a second competing move.
 const key=actions.map(a=>[a.kind,a.planId,a.from,a.to||'',a.time||''].join(':')).join('|');
 const declined=(data.recoveryDecisions||[]).some(d=>d.date===asOf&&d.bundle===key&&d.decision==='Kept as planned');
 return {actions,reason,review,key,declined};
}
function applyRecoveryProposal(proposal,selected,asOf=today()){
 const live=recoveryScheduleProposal(asOf);
 if(!proposal.key||proposal.key!==live.key)throw Error('The recommendation has changed. Refresh and review it again.');
 const selectedSet=new Set(selected),changes=live.actions.filter(a=>selectedSet.has(a.planId));
 if(!changes.length)throw Error('Select at least one change.');
 const matches=planMatches(asOf);
 for(const a of changes){const p=planned().find(q=>q.id===a.planId);if(!p||p.date!==a.from||planStatus(p,asOf,matches)!=='planned'||a.to&&rests().includes(a.to))throw Error('Schedule changed; review again.');}
 // A partial move cannot quietly create a triple-session day.
 for(const a of changes.filter(a=>a.kind==='move')){
  const remaining=remainingPlans(asOf).filter(p=>p.id!==a.planId&&p.date===a.to&&!changes.some(c=>c.planId===p.id&&c.kind==='skip'));
  if(remaining.length>=2)throw Error('Select the associated optional-session skip, or use Schedule to choose another day.');
 }
 for(const a of live.actions){
  if(!selectedSet.has(a.planId)){recommendationDecision(a,'Kept as planned',live.reason,asOf);data.recoveryDecisions.at(-1).bundle=live.key;continue;}
  const p=planned().find(q=>q.id===a.planId);
  if(a.kind==='skip'){p.skipped=true;p.skippedForRecovery=true;}
  if(a.kind==='move'){p.date=a.to;delete p.skipped;delete p.skippedForRecovery;}
  if(a.kind==='time')p.time=a.time;
  recommendationDecision(a,a.kind==='skip'?'Skipped for recovery':a.kind==='move'?'Rescheduled':'Time adjusted',live.reason,asOf);data.recoveryDecisions.at(-1).bundle=live.key;
 }
}
function recoveryProposalDashboard(state,proposal){
 const badge=state.status==='hold'?'Review required':state.status==='caution'?'Recovery caution':state.status==='monitor'?'Recovery monitor':'Recovery stable';
 let body=`<div class="recovery-status ${esc(state.status)}"><b>${badge}</b>${state.reasons.map(r=>`<p>${esc(r)}</p>`).join('')}${state.advice.map(r=>`<p>${esc(r)}</p>`).join('')}</div>`;
 if(proposal.review.length)body+=proposal.review.map(p=>`<div class="recommend-scheduled"><b>${activityIcon(p.modality)} ${esc(p.name)}</b><small>${esc(shortDate(p.date))} · ${esc(p.note)}</small><button type="button" class="secondary" data-recommend-open="${esc(p.planId)}">Review session</button></div>`).join('');
 if(proposal.actions.length){
  if(proposal.declined&&!state.holdImpact)return body+'<p class="muted">You kept the schedule as planned. Recovery notes remain visible.</p>';
  body+=`<div class="recovery-proposal"><h4>Suggested schedule adjustments</h4><p class="muted">${esc(proposal.reason)}. Select changes to apply; nothing changes until you confirm.</p>${proposal.actions.map(a=>`<label class="recovery-action"><input type="checkbox" data-recovery-choice="${esc(a.planId)}" checked><span><b>${activityIcon(a.modality)} ${esc(a.name)}</b><small>${a.kind==='skip'?'Skip '+esc(shortDate(a.from)):a.kind==='time'?'Suggest evening · '+esc(a.time):'Move '+esc(shortDate(a.from))+' → '+esc(shortDate(a.to))}</small></span></label>`).join('')}<button type="button" id="applyRecoveryChanges">Apply selected changes</button>${!state.holdImpact?'<button type="button" class="secondary" id="declineRecoveryChanges">Continue as planned</button>':''}</div>`;
 }
 return body;
}
function bindRecoveryProposal(){
 bind('applyRecoveryChanges',()=>{try{const proposal=recoveryScheduleProposal(),ids=[...document.querySelectorAll('[data-recovery-choice]:checked')].map(b=>b.dataset.recoveryChoice);if(!ids.length)return alert('Select a change.');if(!confirm('Apply the selected recovery schedule changes?'))return;applyRecoveryProposal(proposal,ids);save();render()}catch(e){alert(e.message)}});
 bind('declineRecoveryChanges',()=>{const state=recoveryState(),p=recoveryScheduleProposal();if(state.holdImpact||!p.actions.length)return;for(const a of p.actions){recommendationDecision(a,'Kept as planned',p.reason);data.recoveryDecisions.at(-1).bundle=p.key;}save();render()});
}
