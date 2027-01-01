'use strict';
// v1.9 additive controls. Existing account JSON, profiles, historical records and local keys remain compatible.
activities.push(['Off-feet cardio','Off feet',types[1],''],['Yoga','Yoga',types[5],''],['Rest','Rest',types[5],'']);
objectives['Off feet']=['Aerobic base','VO2 max','Repeated efforts','Recovery','Other'];activityPaths['Off feet']='<path d="M2 12h4l3-6 4 12 3-6h6"/>';activityColor['Off feet']='#4b8aba';objectives.Yoga=['Recovery','Mobility'];objectives.Rest=['Recovery'];
activityPaths.Yoga='<circle cx="12" cy="4" r="2"/><path d="M12 7v6m0-4-5 4m5-4 5 4M12 13l-4 4-5 1 2 2h14l2-2-5-1-4-4"/>';
activityPaths.Rest='<path d="M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11Z M18 4v4m-2-2h4"/>';
activityColor.Yoga='#8b9bb7';activityColor.Rest='#6986a5';
const categoryName=m=>m==='Strength'?'Strength / S&C':m==='Run'?'Return to run / Running':offFeetModality(m)?'Off-feet cardio':m==='Hockey'?'Hockey':m==='Yoga'?'Yoga / mobility':m||'Activity';
const runningMod=m=>['Run','Hockey'].includes(m);
function aerobicBasePlan(p,reps){
 if(!p||!Array.isArray(p.drills)||!(/aerobic base|steady.state|endurance/i.test(p.objective||''))||/recovery/i.test(p.objective||''))return null;
 let total=0,reported=false;
 p.drills.forEach((d,i)=>{const n=reps?Number(reps[i]||0):Number(d.reps||0);const m=d.metrics||{};if(present(m.aerobicBaseMinutes)){total+=m.aerobicBaseMinutes*n;reported=true;}else if(present(m.plannedMinutes)&&!/warm.?up|cool.?down|rest period|between interval/i.test(d.name)){total+=m.plannedMinutes*n;reported=true;}});
 return reported?total:null;
}
function aerobicBaseActual(s,tournament=false){
 if(!purposefulConditioning(s))return null;
 if(present(s.aerobicBaseMinutes))return Number(s.aerobicBaseMinutes);
 if(!/aerobic base|steady.state|endurance/i.test(s.objective||s.profileSnapshot?.objective||''))return null;
 const p=aerobicBasePlan(s.profileSnapshot,s.completedReps);if((s.modality==='Swim'||s.modality==='Aqua'&&/aerobic base|steady.state|endurance/i.test(s.objective||s.profileSnapshot?.objective||''))&&present(s.duration)&&!modifiedSession(s))return Number(s.duration);return present(p)?Math.min(num(s.duration),p):present(s.duration)?Number(s.duration):null;
}
const phaseKind=p=>/return.to.run/i.test(p.name)?'rtr':/off.feet/i.test(p.name)?'off':/in.season|nationals prep|pre.season/i.test(p.name)?'season':'other';
function guidedPhaseTargets(p,t,rtr){
 const c=num(t.cardio),runs=num(t.run),kind=phaseKind(p);
 let result={z34:{min:30},z45:{min:10,max:20}};
 if(kind==='off'||kind==='rtr'){
  if(c>0)result.aerobicBaseMinutes={min:c>=2?45:25,max:c>=2?60:45};
  if(kind==='off'||runs<=2&&c>=2){result.aerobicPowerMinutes={min:12};result.repeatedHardReps={min:12,max:18};}
  if(c>0)result.load={min:c>=2?400:250,max:c>=2?600:450};
 } else if(kind==='season'){
  if(c>0)result.aerobicBaseMinutes={min:25,max:60};
  result.z34={min:30};result.z45={min:10,max:30};
 }
 if(weekMode(week)==='deload'){
  for(const [k,v] of Object.entries(result))if(v.min>0)result[k]={...v,min:Math.round(v.min*.7),...(present(v.max)?{max:Math.round(v.max*.75)}:{})};
 }
 return result;
}
function effectiveStrengthTarget(t,ss,remaining){
 let preferred=num(t.strength),floor=present(t.acceptableStrength)?Math.min(preferred,num(t.acceptableStrength)):phaseKind(phase())==='rtr'&&num(t.run)>=3?Math.min(2,preferred):preferred;
 const scheduled=count(ss,0)+remaining.filter(p=>p.modality==='Strength').length,run=count(ss,2)+remaining.filter(p=>p.modality==='Run'&&!isBaseRun(p)).length;
 return run>=num(t.run)&&scheduled>=floor?Math.max(floor,Math.min(preferred,scheduled)):preferred;
}
function weekMode(w){return data.weekModes?.[w]||'normal';}
function weeklyGuide(w){
 let previous=add(w,-7),base=null,source=null;
 for(let i=0;i<6;i++,previous=add(previous,-7)){
  if(add(previous,6)>=today()||weekMode(previous)==='deload')continue;
  const rows=between(previous,add(previous,6)),checks=Object.values(recovery()).filter(r=>r.date>=previous&&r.date<=add(previous,6));
  if(rows.length<3||checks.some(r=>present(r.knee)&&num(r.knee)>=recoveryPolicy().modifyPain||r.function==='Significantly reduced'||['Giving way','Locking','Reduced extension'].some(k=>symptom(r,k))))continue;
  base=sum(rows,'load');source=previous;break;
 }
 if(base===null)return null;
 const settings={build:5,deload:70,...data.loadGuideSettings},mode=weekMode(w),reload=weekMode(add(w,-7))==='deload';
 const factor=mode==='deload'?settings.deload/100:1;
 return {min:Math.round(base*factor),max:Math.round(base*(mode==='deload'?Math.min(.85,factor+.1):reload?1:1+settings.build/100)),base,source,mode:mode==='deload'?'Deload':reload?'Reload':'Maintain / build'};
}
function loadGuideCard(){const g=weeklyGuide(week),ss=sessions(),est=remainingPlans().map(estimatedOverallPlanLoad).filter(present);return section('Weekly overall load guide',g?'<div class="grid">'+tile('Guide',fmt(g.min)+'–'+fmt(g.max)+' AU')+tile('Recorded',fmt(sum(ss,'load'))+' AU')+'</div>'+bar(sum(ss,'load'),g.max)+'<p class="muted">'+esc(g.mode)+' · reference '+shortDate(g.source)+' ('+fmt(g.base)+' AU). '+(est.length?fmt(est.reduce((a,b)=>a+b,0))+' AU known scheduled estimate. ':'')+'A planning range, not a safe-load threshold or a requirement. Recovery and the prescribed programme take priority.</p>':'<p class="muted">Not enough completed, reasonably tolerated training history to suggest a reference range.</p>');}
function plan19Controls(){
 const t=targets(),p=phase(),settings={build:5,deload:70,...data.loadGuideSettings};return section('Phase and weekly planning guide','<form id="phase19">'+ '<label>Phase preset<select name="preset"><option value="">Keep current phase settings</option><option value="off">Off feet · 3 strength / 3 cardio</option><option value="rtr2">RTR · 3 strength / 2 runs / 2 cardio</option><option value="rtr3">RTR · 3 strength (2 acceptable) / 3 runs / 1 cardio</option><option value="pre">Preseason · 3 strength / 3 running exposures</option><option value="season">In season · 3 strength / 1 run / 1 training / 1 match</option></select></label>'+field('acceptable','Acceptable strength sessions (blank = phase default)',t.acceptableStrength,'number','min="0" max="7" step="1"')+'<label>Selected week<select name="mode"><option value="normal">Normal training</option><option value="deload" '+(weekMode(week)==='deload'?'selected':'')+'>Deload</option></select></label>'+field('build','Guide above last tolerated full week (%)',settings.build,'number','min="0" max="15" required')+field('deload','Deload guide (% of reference)',settings.deload,'number','min="40" max="85" required')+'<button>Save planning preferences</button></form><p class="muted">Presets are editable planning starting points. Existing schedules and records do not change. Deload also reduces suggested exposure guides; manually adjust prescribed session targets as agreed with your coach.</p>')+loadGuideCard();
}
function pastWeekReview(){let ss=sessions(),t=targets(),guide=weeklyGuide(week),summary=keys.map((k,i)=>(i===1?'Structured conditioning':types[i])+': '+count(ss,i)+'/'+num(t[k])).join(' · ');return section('Week review','<p><b>'+esc(summary)+'</b></p><p>'+fmt(sum(ss,'load'))+' AU recorded · '+ss.length+' activities</p><p>'+(!ss.length?'No activity records.':guide&&sum(ss,'load')>guide.max?'Recorded load was above the planning guide. Review recovery and context.':'Review your recorded exposures and recovery; this week is complete.')+'</p><p class="muted">No retroactive catch-up recommendations.</p>');}
function previousStimulus(asOf){
 const prev=add(week,-7),end=add(week,-1),past=between(prev,end).filter(s=>s.date<=asOf),futurePlans=planned().filter(p=>p.date>=prev&&p.date<=end&&p.date>=asOf&&!p.skipped&&!planMatches().has(p.id));
 let base=past.reduce((a,s)=>a+(aerobicBaseActual(s)||0),0)+futurePlans.reduce((a,p)=>a+(plannedExposure(p,'aerobicBaseMinutes')||0),0);
 let power=past.reduce((a,s)=>a+(exposureValue(s,'aerobicPowerMinutes')||0),0)+futurePlans.reduce((a,p)=>a+(plannedExposure(p,'aerobicPowerMinutes')||0),0),repeated=past.reduce((a,s)=>a+(exposureValue(s,'repeatedHardReps')||0),0)+futurePlans.reduce((a,p)=>a+(plannedExposure(p,'repeatedHardReps')||0),0);
 return {base,power,repeated,any:past.length+futurePlans.length>0};
}
function applyPriorityBalance(r,ss,remaining,t,asOf){
 const phaseName=phaseKind(phase()),rtr=phaseName==='rtr',prev=previousStimulus(asOf),curBase=ss.reduce((a,s)=>a+(aerobicBaseActual(s)||0),0)+remaining.reduce((a,p)=>a+(plannedExposure(p,'aerobicBaseMinutes')||0),0);
 const curPower=ss.reduce((a,s)=>a+(exposureValue(s,'aerobicPowerMinutes')||0),0)+remaining.reduce((a,p)=>a+(plannedExposure(p,'aerobicPowerMinutes')||0),0);
 const curRep=ss.reduce((a,s)=>a+(exposureValue(s,'repeatedHardReps')||0),0)+remaining.reduce((a,p)=>a+(plannedExposure(p,'repeatedHardReps')||0),0);
 let countsOK=!r.missingStrength&&!r.missingRun&&r.capacity===0&&!r.missed.some(p=>['strength','run'].includes(p.action));
 let keyExposure=rtr?curBase>0||prev.base>0:curBase>0&&(curPower>0||curRep>0)&&(curRep>0||prev.repeated>0);
 const recoveryOK=!r.recovery.hold&&!r.recovery.holdImpact&&!r.recovery.moveCore;
 if(rtr){r.notes.unshift('Return to run: prescribed impact first; strength next; approved easy aerobic work or off-feet work fills the remaining conditioning capacity. Prior week: '+displayExposure(prev.base)+' min endurance · '+displayExposure(prev.power)+' min aerobic power · '+displayExposure(prev.repeated)+' repeated efforts.');}
 if(r.missingRun){r.options=[];r.canPlan=false;r.covered=false;return;}
 if(!recoveryOK||r.missingStrength){r.covered=false;return;}
 if(countsOK&&(keyExposure||rtr)&&!remaining.some(p=>offFeetModality(p.modality)&&!planProfile(p))&&!structuredCounts(ss).unclassified){
  r.covered=true;r.options=[];r.canPlan=false;r.positive=true;
  r.notes=r.notes.filter(n=>!/uncovered exposure|No suitable full|below the phase guide/.test(n));
  return;
 }
 if(rtr&&r.capacity>0&&r.options.length){
  const ideal=curBase+prev.base<65?'base':curPower+prev.power<12?'power':curRep+prev.repeated<12?'repeated':'base';
  const score=o=>{let p=library().find(x=>x.id===o.id);return recommendationProfile(p)?.intents.includes(ideal)?1:0;};
  r.options.sort((a,b)=>score(b)-score(a));
 }
 if(r.capacity>0&&r.canPlan&&!r.options.length&&!r.recovery.avoidHard&&!r.recovery.needsCheck&&!remaining.some(p=>offFeetModality(p.modality)&&!planProfile(p))&&!structuredCounts(ss).unclassified){
  const ideal=curBase+prev.base<65?'base':curRep+prev.repeated<12?'repeated':curPower+prev.power<12?'power':'base';
  const limit=phaseExposureTargets().load?.max, projected=(exposureProjection(asOf).rows.load.value||0)+(exposureProjection(asOf).rows.load.planned||0);
  const c=recommendationLibrary().filter(c=>c.intents.includes(ideal)&&!remaining.some(p=>p.profileId===c.p.id)).sort((a,b)=>num(a.totals.plannedMinutes)-num(b.totals.plannedMinutes)).find(c=>{const estimate=present(c.p.expectedRPE)?c.p.expectedRPE*num(c.totals.plannedMinutes):null;return estimate!==null&&(!limit||projected+estimate<=limit*1.05);});
  if(c){const estimate=c.p.expectedRPE*num(c.totals.plannedMinutes);r.options=[{key:c.p.id+'|full|add',id:c.p.id,name:c.p.name,modality:c.p.modality,objective:c.p.objective,totals:c.totals,focus:[ideal==='base'?'Aerobic endurance':ideal==='power'?'Aerobic power':'Repeated efforts'],action:'add',estimated:estimate,projectedLoad:projected+estimate,warning:['Optional fill for a planned conditioning slot; check recovery before adding.'],hasHRIntent:false}];}
 }
}
function priorityFeedback(r){
 if(r.missingRun)return '<div class="priority-callout"><b>Prescribed running is the priority.</b><p>'+r.missingRun+' running slot(s) not yet covered. Review your coach-approved progression before scheduling extra cardio.</p></div>';
 if(r.positive)return '<div class="priority-callout"><b>'+(r.future?'Your plan covers the key priorities.':'You are on track with your key priorities.')+'</b><p>'+(r.future?'Keep the planned recovery days and reassess as the week unfolds.':'Be happy with the work you have done and the plan ahead. No need to chase every secondary exposure.')+'</p></div>';
 return '';
}
function projectedRest(w,replace,newDate){
 const end=add(w,6),occupied=new Set(data.sessions.filter(s=>s.date>=w&&s.date<=end).map(s=>s.date));
 planned().filter(p=>p.id!==replace?.id&&!p.skipped&&p.date>=w&&p.date<=end).forEach(p=>occupied.add(p.date));
 if(newDate>=w&&newDate<=end)occupied.add(newDate);
 return 7-occupied.size;
}
function reviewRestChange(prior,d){
 if(prior&&prior.date===d)return true;
 const w=monday(d),before=projectedRest(w,null,''),after=projectedRest(w,prior,d);
 const swap=prior&&monday(prior.date)===w&&rests().includes(d)&&!planned().some(p=>p.id!==prior.id&&!p.skipped&&p.date===prior.date)&&!data.sessions.some(s=>s.date===prior.date);
 if(swap){if(!confirm('Swap the planned rest day to '+shortDate(prior.date)+'?'))return false;data.restDays=[...new Set([...rests().filter(x=>x!==d),prior.date])];return true;}
 if(after<2&&after<before){if(!confirm('This change leaves only '+after+' full rest day(s) in the selected week. Continue?'))return false;}
 else if(rests().includes(d)&&!confirm('This is a protected rest day. Replace it with training?'))return false;
 return true;
}
function fullRest(d){return !data.sessions.some(s=>s.date===d)&&!planned().some(p=>p.date===d&&!p.skipped&&!planMatches().has(p.id));}
function restDone(d){return d<=today()&&rests().includes(d)&&fullRest(d)&&data.restQuality?.[d]?.confirmed===true;}
function restDashboardValue(w){const days=rests().filter(d=>d>=w&&d<=add(w,6)&&fullRest(d));return (w>today()?days.length:days.filter(restDone).length)+'/2'+(w>=monday(today())?' · '+days.length+' planned':'');}
// Intentional rest is recorded outside athletic sessions and never adds training load.
const restHabits=[['sleep','Protected sleep opportunity'],['fuel','Regular fuelling'],['hydrate','Stayed hydrated'],['rest','Protected time to recover'],['mobility','Gentle movement or mobility'],['boots','Recovery boots']];
const restWellbeingGroups=[
 ['Mental wellbeing',[
  ['wellbeingOutdoor','Spent time outdoors'],
  ['wellbeingCreative','Read a book or did something creative'],
  ['wellbeingQuiet','Practised mindfulness or took quiet time'],
  ['wellbeingBreak','Took time away from work and responsibilities'],
  ['wellbeingConnection','Connected with friends or family']
 ]],
 ['Looking after future me',[
  ['wellbeingFood','Prepared nourishing food'],
  ['wellbeingWindDown','Made time for an evening wind-down'],
  ['wellbeingTomorrow','Did something that makes tomorrow easier']
 ]],
 ['Enjoyment',[
  ['wellbeingHobby','Made time for a hobby'],
  ['wellbeingFun','Did something purely for fun'],
  ['wellbeingRelax','Allowed myself to relax without feeling guilty']
 ]]
];
const restWellbeingHabits=restWellbeingGroups.flatMap(([,items])=>items);
function restHabitCheckboxes(items,r){return items.map(([k,l])=>'<label><input type="checkbox" name="'+k+'" '+(r[k]?'checked':'')+'> '+esc(l)+'</label>').join('');}
function restWellbeingMenu(r){
 return '<details class="rest-wellbeing"'+(restWellbeingHabits.some(([k])=>r[k])?' open':'')+'><summary>Wellbeing &amp; lifestyle</summary><p class="muted">Ideas for when you feel like doing something for yourself.</p>'+restWellbeingGroups.map(([title,items])=>'<div class="rest-wellbeing-group"><h4>'+esc(title)+'</h4>'+restHabitCheckboxes(items,r)+'</div>').join('')+'</details>';
}

function restPhotoButton(d){const r=data.restQuality?.[d];return r?.confirmed||r?.photo?'<button type="button" class="secondary compact" data-rest-photo="'+esc(d)+'">'+(r.photo?'View / edit photo':'Add photo')+'</button>':'';}
function restDayHeader(d){
 const done=restDone(d),future=d>today();
 return '<div class="rest-card"><b>'+activityIcon('Rest')+' Full rest day</b><span class="status-label '+(done?'done':future?'future':'due')+'">'+(done?'Completed':future?'Planned':'Outstanding')+'</span></div>';
}
function restDayForm(d){
 const r=data.restQuality?.[d]||{},done=restDone(d),future=d>today();
 return '<form id="restQualityForm" class="rest-habit-form"><input type="hidden" name="date" value="'+esc(d)+'"><fieldset '+(future?'disabled':'')+'><legend>Optional recovery habits</legend>'+restHabitCheckboxes(restHabits,r)+restWellbeingMenu(r)+'<button type="submit">'+(done?'Save rest day updates':'Complete rest day')+'</button></fieldset></form>'+(future?'<p class="muted">Complete this rest day on or after '+esc(shortDate(d))+'.</p>':'')+'<p class="muted">All activities are optional. Doing nothing is a valid rest day; no training load is added.</p>';
}
function restDayCard(d){
 return restDayHeader(d)+restDayForm(d)+restPhotoButton(d);
}
function homeRestDayCard(d=today()){
 if(d!==today()||!rests().includes(d)||!fullRest(d))return '';
 const done=restDone(d);
 return '<article class="home-rest-card">'+restDayHeader(d)+'<details class="home-rest-details"><summary>'+(done?'Review / edit rest day':'Complete rest day')+'</summary>'+restDayForm(d)+'</details>'+restPhotoButton(d)+'</article>';
}
function recordRestDay(v){
 const d=String(v.date||'');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>today()||!rests().includes(d)||!fullRest(d))throw Error('Complete a planned rest day only on or after its date, with no training logged or remaining.');
 const old=data.restQuality?.[d]||{},first=old.confirmed!==true;
 const habits=Object.fromEntries([...restHabits,...restWellbeingHabits].map(([k])=>[k,!!v[k]]));
 (data.restQuality??={})[d]={...old,date:d,...habits,confirmed:true,confirmedAt:old.confirmedAt||new Date().toISOString()};
 return first?d:null;
}
function modifiedSession(s){
 const drills=s.profileSnapshot?.drills, reps=s.completedReps, reduced=drills?.some((d,i)=>Array.isArray(reps)&&present(reps[i])&&Number(reps[i])<d.reps);
 const explicitChange=s.liveModified&&(!s.prescribedSnapshot||!drills||JSON.stringify(drills)!==JSON.stringify(s.prescribedSnapshot.drills)||!Array.isArray(reps));
 return !!(explicitChange||reduced||present(s.completion)&&num(s.completion)<100||s.progression==='Reduced / modified');
}
function calendarStatus(s){if(data.sessions.some(x=>x.id===s.id))return modifiedSession(s)?'modified':'done';const logged=planMatches().get(s.id);return logged?(modifiedSession(logged)?'modified':'done'):liveForPlan(s.id)?'progress':s.skipped||s.date<=today()?'due':'future';}
const statusLabel={done:'Completed',modified:'Modified',progress:'In progress',due:'Outstanding',future:'Planned'};
const oldSessionCard19=sessionCard;
sessionCard=function(s,p=null){let state=modifiedSession(s)?'modified':'done',body=oldSessionCard19(s,p).replace('<b>','<b><i class="status-dot '+state+'"></i> ').replace('>Completed</small>','>'+(state==='modified'?'Modified':'Completed')+'</small>');
 const missing=conditioning(s)&&Array.from({length:5},(_,i)=>s['z'+(i+1)]).some(x=>!present(x));
 if(!p)body=body.replace('</b>','</b><small class="status-label '+state+'">'+statusLabel[state]+'</small>');
 let extras=(missing?'<button type="button" class="secondary compact" data-edit="'+esc(s.id)+'">HR zones incomplete</button> ':'')+(s.garminId?'<small class="garmin-tag">Garmin linked</small> ':'')+'<button class="secondary compact" data-photo="'+esc(s.id)+'">'+(s.photo?'View / edit photo':'Add photo')+'</button>';
 if(isBaseRun(s)){const raw=s.garminMeta?.rawDistance;extras='<p class="muted">Structured cardio · running impact'+(present(raw)?' · '+esc(Math.round(raw))+' m total treadmill session (may include walking)':'')+'</p>'+extras;}
 return body.replace('</article>',extras+'</article>');
};
const oldPlannedCard19=plannedCard;
plannedCard=function(p,matches=planMatches()){
 let done=matches.get(p.id);if(done)return sessionCard(done,p);
 let state=calendarStatus(p),live=liveForPlan(p.id),body=oldPlannedCard19(p,matches);
 body=body.replace('<b>','<b><i class="status-dot '+state+'"></i> ').replace(esc(p.name)+'</b>',esc(isBaseRun(p)?'Aerobic run · structured cardio':categoryName(p.modality))+'</b><small class="plan-profile">'+esc(p.name)+'</small>');
 if(['Run','Hockey'].includes(p.modality)&&planProfile(p)&&!p.skipped)body=body.replace('data-log-plan="'+esc(p.id)+'">Log session','data-start-live="'+esc(p.id)+'">'+(live?'Resume session':'Start session'));
 return body;
};
const oldGauge19=gauge;
gauge=function(label,a,b){
 let h=oldGauge19(label,a,b),i=label==='Strength'?0:label==='Structured Cardio'?1:2,ss=sessions().filter(s=>i===1?structuredStatus(s)==='structured':s.type===types[i]&&(i!==2||!isBaseRun(s))),mod=ss.filter(modifiedSession).length;
 if(mod)h=h.replace('</small>','</small><small class="adjusted-note">'+mod+' modified</small>');
 return h;
};
function historyPage(){return section('Session history','<label>Search<input id="historySearch" value="'+esc(historyFilter)+'"></label><label>Activity<select id="historyType"><option value="">All</option>'+activities.map(a=>'<option value="'+esc(a[1])+'" '+(historyType===a[1]?'selected':'')+'>'+esc(a[0])+'</option>').join('')+'</select></label><div id="historyResults">'+historyResults()+'</div>');}
function recoveryImmediateCard(d){
 const r=recovery()[d];if(!r)return '<p class="muted">Check in to see today’s recovery guidance.</p>';
 const feeling=recoveryFeeling(r),items=[];
 if(num(r.knee)>=recoveryPolicy().holdPain||r.function==='Significantly reduced'||['Giving way','Locking','Reduced extension'].some(k=>symptom(r,k)))items.push('Hold impact and seek advice from your treating team.');
 else if(num(r.knee)>=recoveryPolicy().modifyPain||symptom(r,'Swelling')||r.function==='Slightly reduced'||symptom(r,'Altered mechanics'))items.push('Review the knee-loading plan with your coach or clinician before progressing.');
 if(['Sore','Both'].includes(feeling))items.push('Try gentle, comfortable mobility or easy movement if tolerated; do not force painful ranges.');
 if(['Fatigued','Both'].includes(feeling)||r.sleep==='<6')items.push('Protect sleep opportunity tonight, eat regular meals and hydrate.');
 if(!items.length)items.push('Recovery check-in looks stable. Follow the planned session or enjoy your full rest day.');
 return '<div class="priority-callout"><b>Check-in saved · '+esc(feeling||'Recorded')+'</b>'+items.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>';
}
function restQualityCard(){
 const d=today();return rests().includes(d)&&fullRest(d)?section('Intentional rest','<p class="muted">Today is a planned rest day.</p><button type="button" data-rest-review="'+esc(d)+'">'+(restDone(d)?'Review rest day':'Complete rest day')+'</button>'):'';
}
function recoveryTrendCard(){let ds=Object.values(recovery()).filter(r=>r.date<=today()).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,14).reverse();return section('Recovery trends · last 14 reports',ds.length?ds.map(r=>'<div class="trend-row"><span>'+shortDate(r.date)+'</span><span>'+esc(recoveryFeeling(r)||'—')+'</span><span>Sleep '+esc(r.sleep||'—')+'</span><span>Knee '+esc(r.knee??'—')+'</span></div>').join('')+'<p class="muted">Review trends alongside workload; missing reports are not evidence of good recovery.</p>':'No recovery reports yet.');}
function recoveryOnlyPage(){return recoveryCheckInPage()+garminRecoveryTrends()+restQualityCard()+recoveryTrendCard();}
// Restart support is conditional on genuinely missed prescribed / purposeful work.
function restartPlanKind(p){
 if(['Rest','Yoga','Other'].includes(p.modality)||optionalPlan(p))return null;
 if(p.modality==='Strength')return 'strength';
 if(p.modality==='Run')return isBaseRun(p)?'cardio':'run';
 if(p.modality==='Hockey')return 'hockey';
 if(offFeetModality(p.modality))return 'cardio';
 return null;
}
function restartSessionKind(s){
 if(s.type===types[0])return 'strength';
 if(s.type===types[2])return isBaseRun(s)?'cardio':'run';
 if([types[3],types[4]].includes(s.type))return 'hockey';
 if(s.type===types[1]&&structuredStatus(s)==='structured')return 'cardio';
 return null;
}
function restartExcused(p){
 if(p.skippedForRecovery)return true;
 const r=recoveryState(p.date),kind=restartPlanKind(p);
 // Only a recovery flag that actually warrants a training adjustment counts;
 // ordinary tiredness, mild soreness, or missing check-ins do not.
 if(kind==='run'||kind==='hockey'||kind==='strength')return r.holdImpact||r.moveCore;
 return kind==='cardio'&&(r.hold||r.holdImpact||r.moveCore||r.avoidHard&&!!recommendationProfile(planProfile(p))?.hard);
}
function restartMisses(w,asOf=today()){
 const end=add(w,6),last=end<asOf?end:asOf,matched=planMatches(asOf);
 const ss=between(w,last),used=new Set([...matched.values()].map(s=>s.id));
 const p=planned().filter(p=>p.date>=w&&p.date<=last&&restartPlanKind(p)&&!matched.has(p.id)&&(p.skipped||p.date<asOf));
 const misses=p.filter(p=>!restartExcused(p)).sort((a,b)=>a.date.localeCompare(b.date));
 // Credit completed replacement activity of the same kind rather than penalising
 // logging separately or doing the work on a different day.
 const credits={};for(const s of ss)if(!used.has(s.id)){const k=restartSessionKind(s);if(k)credits[k]=(credits[k]||0)+1;}
 const outstanding=misses.filter(p=>{const k=restartPlanKind(p);if(credits[k]>0){credits[k]--;return false;}return true;});
 const ph=[...data.phases].sort((a,b)=>b.start.localeCompare(a.start)).find(x=>x.start<=w)||data.phases[0];
 const t={...ph,...data.overrides?.[w]},actual={strength:0,run:0,cardio:0,hockey:0};
 for(const s of ss){const k=restartSessionKind(s);if(k)actual[k]++;}
 // A third strength remains the preferred aim, not a reason to show the restart
 // prompt when the athlete has achieved two during an RTR week.
 const target={strength:phaseKind(ph)==='rtr'&&num(t.strength)>=3?num(t.strength)-1:num(t.strength),run:num(t.run),cardio:num(t.cardio),hockey:num(t.training)+num(t.match)};
 return {outstanding:outstanding.filter(p=>{let k=restartPlanKind(p);return !(target[k]>0&&actual[k]>=target[k]);}),actual,rtr:phaseKind(ph)==='rtr'};
}
function restartTrigger(asOf=today()){
 const current=monday(asOf);if(week!==current)return null;
 const r=recoveryState(asOf);if(r.holdImpact||r.moveCore)return null;
 const now=restartMisses(current,asOf);
 if(now.outstanding.length>=2)return {misses:now.outstanding,message:'A couple of planned sessions are still unlogged or were skipped. Let’s find one manageable next step.'};
 const prev=restartMisses(add(current,-7),asOf),miss=prev.outstanding;
 const run=prev.rtr&&miss.some(p=>restartPlanKind(p)==='run'),strength=miss.filter(p=>restartPlanKind(p)==='strength').length>=2;
 if(!(run||strength||miss.length>=2))return null;
 // Once relevant training resumes this week, the regular Next Priority card is
 // sufficient; do not carry last week's encouragement around all week.
 const kinds=new Set(miss.map(restartPlanKind));
 if(between(current,asOf).some(s=>kinds.has(restartSessionKind(s))))return null;
 return {misses:miss,message:run?'A prescribed run was missed last week. Focus on the next approved session, not catching up.':strength?'Last week was short on prescribed strength. Let’s restart with one appropriate session.':'Last week included a couple of missed sessions. A fresh week is a chance to restore your routine.'};
}
function getBackCard(){
 const trigger=restartTrigger();if(!trigger)return '';
 return section('Get back on track','<p>'+esc(trigger.message)+'</p><p class="muted">A difficult week does not erase the work you have done.</p><form id="restartForm"><label>What has been getting in the way?<select name="reason"><option>Motivation / routine</option><option>Work and commitments</option><option>Fatigue / soreness</option><option>Knee symptoms</option></select></label><button>Find my next session</button></form><div id="restartResult"></div>');
}
function restartSuggestion(reason){
 const r=recoveryState(),p=remainingPlans().filter(p=>p.date>=today()&&!p.skipped).sort((a,b)=>a.date.localeCompare(b.date)),t=targets(),ss=sessions();
 if(r.holdImpact||reason==='Knee symptoms')return '<b>First priority: recovery and clinical review.</b><p>Do not catch up impact. Review the next prescribed session with your team.</p>';
 if(reason==='Fatigue / soreness'||r.moveCore)return '<b>Protect recovery today.</b><p>Review a core session and move it if possible; resume the normal programme without make-up work.</p>';
 let order=phaseKind(phase())==='rtr'?['Run','Strength']:['Strength','Run'];let core=order.filter(m=>m==='Strength'?count(ss,0)<num(t.strength):count(ss,2)<num(t.run)).map(m=>p.find(x=>x.modality===m&&!isBaseRun(x))).find(Boolean);
 if(core)return '<b>'+esc(core.name)+'</b><p>Focus on this one appropriate prescribed session. No catch-up.</p><button data-restart-plan="'+esc(core.id)+'">Review schedule</button>';
 const missingCore=order.find(m=>m==='Strength'?count(ss,0)<num(t.strength):count(ss,2)<num(t.run));
 if(missingCore){
  const missed=planned().filter(x=>x.modality===missingCore&&!isBaseRun(x)&&x.date>=week&&x.date<today()&&!x.skipped&&!planMatches().has(x.id)).sort((a,b)=>b.date.localeCompare(a.date))[0];
  if(missed)return '<b>'+esc(missed.name)+'</b><p>Review this missed prescribed session and consider a suitable reschedule with your coach; do not stack missed work.</p><button data-restart-plan="'+esc(missed.id)+'">Review schedule</button>';
  if(missingCore==='Run')return '<b>Review the next prescribed return-to-run session.</b><p>Choose the coach-approved progression rather than adding unscheduled impact.</p>';
  const prescribed=library().find(x=>x.modality==='Strength'&&!x.archived&&/^DBSP/i.test(x.name));
  if(prescribed)return '<b>'+esc(prescribed.name)+'</b><p>Choose the next appropriate prescribed strength session, without cramming missed work.</p><button data-restart-profile="'+esc(prescribed.id)+'">Plan session</button>';
  return '<b>Schedule your next prescribed strength session.</b><p>One suitable session is enough to restart your routine.</p>';
 }

 const base=recommendationLibrary().filter(c=>c.intents.includes('base')).sort((a,b)=>num(a.totals.plannedMinutes)-num(b.totals.plannedMinutes))[0];
 if(count(ss,1)<num(t.cardio)&&base&&!r.avoidHard)return '<b>'+esc(base.p.name)+'</b><p>One manageable conditioning session to restart your routine.</p><button data-restart-profile="'+esc(base.p.id)+'">Plan session</button>';
 return '<b>Keep your next normal scheduled session.</b><p>No extra work required.</p>';
}
function benchmarkPage(){
 let all=data.sessions.filter(s=>s.date<=today()),options=new Map();
 for(const s of all){if(!conditioning(s))continue;let k=benchmarkKey(s);if(!options.has(k))options.set(k,s);}
 let key=uiPrefs.benchmarkKey&&options.has(uiPrefs.benchmarkKey)?uiPrefs.benchmarkKey:[...options.keys()][0];
 let sel='<label>Compare same activity / protocol<select id="benchmarkSelect">'+[...options].map(([k,s])=>'<option value="'+esc(k)+'" '+(k===key?'selected':'')+'>'+esc((s.detail||s.objective||s.modality)+' · '+(s.device||'device not recorded'))+'</option>').join('')+'</select></label>';
 if(!key)return section('Performance benchmarks','<p>No comparable conditioning activities yet.</p>');
 const ss=all.filter(s=>benchmarkKey(s)===key),m=ss[0].modality,end=monday(today()),metrics=[['duration','Duration (min)'],['avgHR','Average HR (bpm)'],['rpe','RPE']];
 if(['Bike','Assault bike','SkiErg','Run'].includes(m))metrics.push(['power','Average power (W)']);if(runningMod(m))metrics.push(['maxSpeed','Observed peak speed (km/h)'],['peak3','3-sec peak speed (km/h)'],['hsr','Estimated HSR (m)']);else metrics.push(['deviceDistanceM','Distance (m)']);
 const rows=metrics.map(([k,l])=>{let values=Array.from({length:4},(_,i)=>{let w=add(end,(i-3)*7),v=ss.filter(s=>s.date>=w&&s.date<=add(w,6)).map(s=>k==='peak3'?s.garminMeta?.peak3:s[k]).filter(present);return {w,v:v.length?v.reduce((a,b)=>a+Number(b),0)/v.length:null};});let max=Math.max(1,...values.map(x=>x.v||0));return '<h4>'+esc(l)+'</h4><div class="benchmark-bars">'+values.map(x=>'<div><small>'+shortDate(x.w)+'</small><strong>'+displayExposure(x.v)+'</strong><div class="bar"><i style="width:'+((x.v||0)/max*100)+'%"></i></div></div>').join('')+'</div>';}).join('');
 return section('Continuous benchmarking',sel+'<p class="muted">Weekly means of comparable logged activities. No tests required. Comparisons depend on similar equipment, intensity, conditions and prescription. Observed peak speed is not a maximal-speed test.</p>'+rows);
}
function benchmarkKey(s){return [s.modality||s.type,s.profileSnapshot?.id||s.detail||s.objective||'Unspecified',s.device||'unknown device',s.zoneBasis||'unknown zones'].join(' | ');}
// Durable, cloud-synced drill checklist. No load is logged until the session is saved.
let liveId=null;
const liveForPlan=id=>(data.liveSessions||[]).find(x=>x.planId===id);
const activeLive=()=>(data.liveSessions||[]).find(x=>x.id===liveId);
function beginLive(p){
 if(!p||p.skipped||planMatches().has(p.id))return;
 let l=liveForPlan(p.id),profile=planProfile(p);
 if(!l&&!profile)return openLog({date:p.date,detail:p.name,modality:p.modality,type:planType(p),planId:p.id});
 if(!l){
  if(p.date>today())return alert('Start this session on its scheduled date or move it first.');
  l={id:crypto.randomUUID(),planId:p.id,date:p.date,startedAt:new Date().toISOString(),profile:structuredClone(profile),original:structuredClone(profile),reps:profile.drills.map(()=>0),marked:profile.drills.map(()=>false),changed:false};
  (data.liveSessions??=[]).push(l);save();
 }
 liveId=l.id;go('Live');
}
function livePage(){
 let l=activeLive();if(!l)return section('Live session','<p>No active session.</p><button data-go="Schedule">Back to schedule</button>');
 const total=aggregateProfile(l.profile,l.reps).totals,done=l.marked.filter(Boolean).length;
 const drillLibrary=[...new Map(library().filter(p=>!p.archived&&p.modality===l.profile.modality).flatMap(p=>p.drills.map((d,i)=>[p.id+'|'+i,{p,d,i}]))).values()];
 return section(l.original.name,'<p>'+shortDate(l.date)+' · '+done+'/'+l.profile.drills.length+' drill blocks reviewed</p>'+bar(done,l.profile.drills.length)+l.profile.drills.map((d,i)=>{
 const n=l.reps[i]||0,status=l.marked[i]?(n>=d.reps?'done':'modified'):'progress';
 return '<article class="drill-live '+status+'"><div class="row"><b>'+esc(d.name)+'</b><span class="status-label '+status+'">'+(l.marked[i]?(n>=d.reps?'Complete':'Adjusted'):'In progress')+'</span></div><div class="row live-reps"><button data-live-step="'+i+'|-1" '+(n<=0?'disabled':'')+'>−</button><strong>'+n+' / '+d.reps+'</strong><button data-live-step="'+i+'|1">+</button><button data-live-done="'+i+'">All done</button><button class="secondary" data-live-skip="'+i+'">Skip</button></div><label>Substitute drill<select data-live-sub="'+i+'"><option value="">Choose approved alternative</option>'+drillLibrary.map(x=>'<option value="'+esc(x.p.id+'|'+x.i)+'">'+esc(x.d.name)+' · '+esc(x.p.name)+'</option>').join('')+'</select></label></article>';
 }).join('')+'<details><summary>Add an approved drill</summary><select id="extraDrill"><option value="">Select drill</option>'+drillLibrary.map(x=>'<option value="'+esc(x.p.id+'|'+x.i)+'">'+esc(x.d.name)+' · '+esc(x.p.name)+'</option>').join('')+'</select><button id="addLiveDrill">Add drill</button></details><div class="priority-callout"><b>Completed prescribed exposure</b><p>'+esc(Object.entries(total).map(([k,v])=>profileMetricLabel(k)+': '+displayExposure(v)).join(' · '))+'</p></div><div class="row"><button id="finishLive">Finish &amp; log session</button><button class="secondary" data-go="Schedule">Pause / leave</button><button class="danger" id="discardLive">Discard draft</button></div><p class="muted">Use only coach-approved substitutions. Your original prescription is retained. Actual repetitions, not the initial plan, drive recorded exposure.</p>');
}
function bindLive(){
 const l=activeLive();if(tab!=='Live'||!l)return;
 const update=()=>{save();render()};
 document.querySelectorAll('[data-live-step]').forEach(b=>b.onclick=()=>{let [i,step]=b.dataset.liveStep.split('|').map(Number);l.reps[i]=Math.min(10000,Math.max(0,(l.reps[i]||0)+step));l.marked[i]=l.reps[i]>=l.profile.drills[i].reps;update()});
 document.querySelectorAll('[data-live-done]').forEach(b=>b.onclick=()=>{let i=+b.dataset.liveDone;l.reps[i]=l.profile.drills[i].reps;l.marked[i]=true;update()});
 document.querySelectorAll('[data-live-skip]').forEach(b=>b.onclick=()=>{let i=+b.dataset.liveSkip;if(l.reps[i]===0||confirm('Mark this drill as adjusted, retaining the reps already completed?')){l.marked[i]=true;update()}});
 const get=v=>{let [id,i]=v.split('|');return library().find(p=>p.id===id&&p.modality===l.profile.modality)?.drills[Number(i)]};
 document.querySelectorAll('[data-live-sub]').forEach(b=>b.onchange=()=>{let i=+b.dataset.liveSub,d=get(b.value);if(!d)return;if(!confirm('Substitute with this approved drill?'))return;if(l.reps[i]>0){l.marked[i]=true;l.profile.drills.splice(i+1,0,structuredClone(d));l.reps.splice(i+1,0,0);l.marked.splice(i+1,0,false);}else{l.profile.drills[i]=structuredClone(d);l.reps[i]=0;l.marked[i]=false;}l.changed=true;update()});
 bind('addLiveDrill',()=>{let d=get($('#extraDrill').value);if(!d)return;l.profile.drills.push(structuredClone(d));l.reps.push(0);l.marked.push(false);l.changed=true;update()});
 bind('discardLive',()=>{if(confirm('Discard this in-progress checklist? No activity has been logged.')){data.liveSessions=data.liveSessions.filter(x=>x.id!==l.id);liveId=null;save();go('Schedule')}});
 bind('finishLive',()=>{if(l.marked.some(x=>!x)&&!confirm('Some drills are still in progress. Log only actual completed reps?'))return;let total=aggregateProfile(l.profile,l.reps).totals;let p=planned().find(x=>x.id===l.planId);
  let d={date:l.date,detail:l.original.name,modality:l.profile.modality,type:activities.find(a=>a[1]===l.profile.modality)?.[2],objective:l.profile.objective,planId:p?.id||null,profileSnapshot:structuredClone(l.profile),completedReps:l.reps.slice(),metricSources:{},liveId:l.id,prescribedSnapshot:l.original,liveModified:l.changed||l.reps.some((n,i)=>n<l.profile.drills[i].reps)};
  for(const [k] of metrics)if(present(total[k])){d[k]=total[k];d.metricSources[k]='profile estimate';}openLog(d);
 });
}
function finishLiveLog(v){if(v.liveId&&data.liveSessions){data.liveSessions=data.liveSessions.filter(l=>l.id!==v.liveId);delete v.liveId;}}
// Optional private photo storage. Compress locally to remove metadata and bound transfer.
async function photoBlob(file){
 if(!file||!file.type.startsWith('image/')||file.size>25*1024*1024)throw Error('Select an image below 25 MB.');
 const img=new Image(),url=URL.createObjectURL(file);try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Image could not be opened'));img.src=url});let canvas=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);return await new Promise((res,rej)=>canvas.toBlob(b=>b?res(b):rej(Error('Image encoding failed')),'image/jpeg',.8));}finally{URL.revokeObjectURL(url)}
}
async function storageCall(path,method='GET',body,type='application/json'){
 await refresh();return fetch(URL_BASE+'/storage/v1/'+path,{method,headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+auth.access_token,'Content-Type':type},body});
}
function sessionPhotoMarkup(s,afterSave=false,kind='session'){
 return (afterSave?'<div class="photo-success"><span class="photo-saved-icon" aria-hidden="true">✓</span><h3>'+(kind==='rest'?'Rest day complete!':'Session saved!')+'</h3><p>Capture a Road to Nationals memory.</p></div>':'<h3>'+ (kind==='rest'?'Rest day photo':'Session photo')+'</h3><p class="muted">Optional private campaign memory.</p>')+'<div id="photoPreview"></div><label class="photo-picker"><span><span aria-hidden="true">📷</span> '+(afterSave?'Take or choose a photo':'Choose a photo')+'</span><input id="photoFile" type="file" accept="image/*"></label><label>Caption (optional)<textarea id="photoCaption" maxlength="500" placeholder="A little memory from today…">'+esc(s.photo?.caption||'')+'</textarea></label><div class="photo-actions"><button type="button" id="savePhoto">'+(afterSave?'Save memory':'Save photo / caption')+'</button><button type="button" class="secondary" id="closePhoto">'+(afterSave?'Skip for now':'Cancel')+'</button>'+(s.photo?'<button type="button" class="danger" id="removePhoto">Remove photo</button>':'')+'</div><p id="photoError" role="status"></p>';
}
async function offerSessionPhoto(id){
 if(!id||uiPrefs.photoPrompt===false||!data.sessions.some(s=>s.id===id&&!s.photo&&s.modality!=='Rest'))return;
 try{await photoEditor(id,{afterSave:true})}catch(e){console.warn('Session saved; optional photo prompt unavailable',e)}
}
function photoRecord(id,kind='session'){
 if(kind==='rest'){const r=data.restQuality?.[id];return r&&(r.confirmed||r.photo)?r:null;}
 return data.sessions.find(x=>x.id===id)||null;
}
function photoStorageKey(id,kind='session'){return kind==='rest'?'rest-'+id:id;}
async function offerRestPhoto(d){
 if(!d||uiPrefs.photoPrompt===false||!restDone(d)||photoRecord(d,'rest')?.photo)return;
 try{await photoEditor(d,{afterSave:true,kind:'rest'})}catch(e){console.warn('Rest day saved; optional photo prompt unavailable',e);}
}
async function photoEditor(id,{afterSave=false,kind='session'}={}){
 let s=photoRecord(id,kind);if(!s)return;let box=document.createElement('dialog');box.className='photo-dialog';box.setAttribute('aria-label',kind==='rest'?'Rest day photo':afterSave?'Session saved — add an optional photo':'Session photo');box.innerHTML=sessionPhotoMarkup(s,afterSave,kind);document.body.append(box);box.showModal();let q=k=>box.querySelector('#'+k);
 box.addEventListener('close',()=>box.remove());q('closePhoto').onclick=()=>box.close();box.addEventListener('cancel',e=>{if(q('savePhoto').disabled)e.preventDefault()});
 if(s.photo?.path){try{let r=await storageCall('object/sign/hockey-photos/'+s.photo.path,'POST',JSON.stringify({expiresIn:600}));let x=await r.json();if(r.ok&&x.signedURL){let im=document.createElement('img');im.alt='Session memory';im.src=URL_BASE+'/storage/v1'+x.signedURL;q('photoPreview').append(im);}}catch{}}
 q('savePhoto').onclick=async()=>{let b=q('savePhoto');b.disabled=true;q('closePhoto').disabled=true;if(q('removePhoto'))q('removePhoto').disabled=true;try{const file=q('photoFile').files[0];let path=s.photo?.path,oldPath=path;if(file){let image=await photoBlob(file);await refresh();path=auth.user.id+'/'+photoStorageKey(id,kind)+'/'+crypto.randomUUID()+'.jpg';let r=await storageCall('object/hockey-photos/'+path,'POST',image,'image/jpeg');if(!r.ok)throw Error('Photo upload failed. Check private storage setup (HTTP '+r.status+').');}if(!path)throw Error('Choose a photo first.');let current=photoRecord(id,kind);if(!current)throw Error('Activity no longer exists.');current.photo={path,caption:q('photoCaption').value.slice(0,500)};save();if(oldPath&&oldPath!==path)storageCall('object/hockey-photos','DELETE',JSON.stringify({prefixes:[oldPath]})).catch(()=>{});box.close();render();}catch(e){q('photoError').textContent=e.message;b.disabled=false;q('closePhoto').disabled=false;if(q('removePhoto'))q('removePhoto').disabled=false;}};
 if(q('removePhoto'))q('removePhoto').onclick=async()=>{if(!confirm('Remove this photo?'))return;try{let r=await storageCall('object/hockey-photos','DELETE',JSON.stringify({prefixes:[s.photo.path]}));if(!r.ok)throw Error('Could not remove stored photo');const current=photoRecord(id,kind);if(current)delete current.photo;save();box.close();render();}catch(e){q('photoError').textContent=e.message}};
}
function campaignMemories(){
 const sessionsWithPhotos=data.sessions.filter(s=>s.photo?.path).map(s=>({kind:'session',id:s.id,date:s.date,label:s.detail||s.modality,photo:{...s.photo}}));
 const restWithPhotos=Object.entries(data.restQuality||{}).filter(([d,r])=>r?.photo?.path).map(([d,r])=>({kind:'rest',id:d,date:d,label:'Rest day',photo:{...r.photo}}));
 return [...sessionsWithPhotos,...restWithPhotos].sort((a,b)=>a.date.localeCompare(b.date));
}
const prevEnrich19=enrichSession;
enrichSession=function(v){
 prevEnrich19(v);
 const old=data.sessions.find(s=>s.id===editing)||draft||{};
 for(const k of ['garminId','garminMeta','photo','liveId','prescribedSnapshot','liveModified'])if(old[k]!=null)v[k]=structuredClone(old[k]);
 const imported=garminPending;
 if(imported){if(imported.modality!==v.modality)throw Error('Activity type changed after importing. Reopen the session and import with the correct type.');if(imported.id&&data.sessions.some(s=>String(s.garminId)===String(imported.id)&&s.id!==editing))throw Error('This Garmin activity is already linked to another record.');if(imported.id)v.garminId=String(imported.id);v.garminMeta=imported.meta;}
 if(present(v.deviceDistanceM))v.deviceDistanceM=Number(v.deviceDistanceM);else v.deviceDistanceM=null;
 if(!runningMod(v.modality)){
  // Existing non-running distance entry may have been entered in km in older releases; retain raw legacy field, never convert automatically.
  if(present(v.distance))v.legacyDeviceDistance=Number(v.distance);
  else if(present(old.legacyDeviceDistance))v.legacyDeviceDistance=old.legacyDeviceDistance;
  v.distance=null;for(const k of metrics.slice(1).map(x=>x[0])){if(present(v[k]))(v.legacyMechanical??={})[k]=v[k];v[k]=null;}
 }
 // If the activity was imported before selecting a BASE profile, Garmin's whole-workout distance is not run-only distance.
 if(isBaseRun(v)&&v.metricSources?.distance==='device'&&present(v.garminMeta?.rawDistance)&&Number(v.distance)===Number(v.garminMeta.rawDistance)){v.distance=null;v.metricSources.distance='unknown';}
 if(v.modality==='Rest')throw Error('Use Mark rest day on the schedule; rest does not carry session load.');
 if(!v.detail)v.detail=categoryName(v.modality);
};
const oldPlan19=plan;
plan=function(){return oldPlan19()+plan19Controls();};
const oldHome19=home;
home=function(){
 let h=oldHome19();
 // The new sections are below the core weekly summary.
 return h+loadGuideCard()+getBackCard();
};
const oldReview19=review;
review=function(){return oldReview19()+section('Export period','<label>Weeks ending selected week<select id="exportWeeks">'+[1,2,4,8,12].map(n=>'<option '+(n===exportWeeks?'selected':'')+'>'+n+'</option>').join('')+'</select></label>');};
const oldLoad19=loads;
loads=function(){return oldLoad19()+loadGuideCard();};
function bindCheckInDraft(){
 let f=$('#recoveryForm');if(!f)return;
 const key=()=> 'ht19-check-'+(typeof auth!=='undefined'&&auth?.user?.id||'local')+'-'+f.elements.date.value;
 function restore(){try{let raw=localStorage.getItem(key());if(!raw)return;let d=JSON.parse(raw);for(let e of f.elements){if(!e.name||e.name==='date')continue;if(e.type==='radio')e.checked=d[e.name]===e.value;else if(e.type==='checkbox')e.checked=d[e.name]==='yes';else e.value=d[e.name]??'';}}catch{}}
 restore();f.addEventListener('input',()=>{try{localStorage.setItem(key(),JSON.stringify(Object.fromEntries(new FormData(f))))}catch{}});f.elements.date.addEventListener('change',restore);f.addEventListener('submit',()=>localStorage.removeItem(key()),true);
 const r=$('.recovery-fab');if(r){r.textContent='Save check-in';r.onclick=()=>f.requestSubmit();r.setAttribute('aria-label','Save check-in');}let log=$('.fab:not(.recovery-fab)');if(log)log.hidden=true;
}
const oldRender19=render;
render=function(){
 oldRender19();
 document.querySelectorAll('[data-start-live]').forEach(b=>b.onclick=()=>beginLive(planned().find(p=>p.id===b.dataset.startLive)));
 document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>photoEditor(b.dataset.photo));
 document.querySelectorAll('[data-rest-review]').forEach(b=>b.onclick=()=>showRestDay(b.dataset.restReview));
 document.querySelectorAll('[data-rest-photo]').forEach(b=>b.onclick=()=>photoEditor(b.dataset.restPhoto,{kind:'rest'}));
 bindLive();bindCheckInDraft();bindGarmin();
 form('restQualityForm',recordRestDay,offerRestPhoto);
 form('phase19',v=>{
  const presets={off:[3,3,0,0,0],rtr2:[3,2,2,0,0],rtr3:[3,1,3,0,0],pre:[3,1,3,0,0],season:[3,0,1,1,1]},p=phase();if(v.preset&&presets[v.preset]){if(!confirm('Apply session counts to the selected phase? Existing scheduled activities remain.'))return;keys.forEach((k,i)=>p[k]=presets[v.preset][i]);p.acceptableStrength=v.preset==='rtr3'?2:3;}
  if(v.acceptable!==''){let n=Number(v.acceptable);if(!Number.isInteger(n)||n<0||n>num(p.strength))throw Error('Acceptable strength must be between 0 and the preferred phase target.');p.acceptableStrength=n;}else if(!v.preset)delete p.acceptableStrength;
  (data.weekModes??={})[week]=v.mode;data.loadGuideSettings={build:Number(v.build),deload:Number(v.deload)};
 });
 if($('#benchmarkSelect'))$('#benchmarkSelect').onchange=e=>{uiPrefs.benchmarkKey=e.target.value;prefSave();render()};
 if($('#restartForm'))$('#restartForm').onsubmit=e=>{e.preventDefault();$('#restartResult').innerHTML=restartSuggestion(e.target.elements.reason.value);document.querySelectorAll('[data-restart-plan]').forEach(b=>b.onclick=()=>showPlannedSession(b.dataset.restartPlan));document.querySelectorAll('[data-restart-profile]').forEach(b=>b.onclick=()=>{go('Schedule');let f=$('#scheduleForm');f.closest('details').open=true;f.elements.profileId.value=b.dataset.restartProfile;f.scrollIntoView({block:'start'})})};
 let f=$('#scheduleForm');if(f){let sel=f.elements.profileId,m=f.elements.modality;sel.addEventListener('change',()=>{let p=library().find(x=>x.id===sel.value);if(p)m.value=p.modality;});}
};
