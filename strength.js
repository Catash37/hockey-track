'use strict';
// Strength development is a separate monthly snapshot / milestone journal, not a second workout log.
const strengthGroups=['DBSP1','DBSP2','DBSP3'];
const strengthAreas=['Braking / single-leg control','Hamstrings / posterior chain','General lower-body strength','Calf / ankle','Hip / groin','Trunk / upper body','Preparation'];
const strengthMetrics={weight:'Weight (kg)',range:'Range / step height (cm)',reps:'Reps per set',hold:'Hold (seconds)',quality:'Technique / control'};
const strGoal=(metric,value,sets,reps,description='',step=null)=>({metric,value,sets,reps,description,step});
const strExercise=(id,group,name,area,sets,reps,weight,variation,notes,goal,range=null,hold=null,setDetail='')=>({id,group,name,area,active:true,sets,reps,weight,variation,notes,goal,range,hold,setDetail,confirmed:false,paused:false,focusSince:null,updated:null});
function strengthSeed(){
 const e=strExercise,g=strGoal,P='Preparation',B='Braking / single-leg control',H='Hamstrings / posterior chain',L='General lower-body strength',C='Calf / ankle',G='Hip / groin',T='Trunk / upper body';
 return [
 e('d1-couch','DBSP1','Couch stretch',P,3,null,null,'Each side','Prescribed hold, confirm actual',null,null,45),
 e('d1-tke','DBSP1','Banded lunge TKE',P,3,10,null,'Each side','Prescribed sets/reps',null),
 e('d1-pigeon','DBSP1','Bench pigeon stretch',P,3,null,null,'Each side','Prescribed hold',null,null,45),
 e('split','DBSP1','Front-rack split squat',B,4,6,45,'Total incl. bar; each side','Wrist/front rack is limiting, not necessarily leg strength.',g('weight',47.5,4,6,'Same setup; confirm wrist comfort and control.',2.5)),
 e('hipthrust','DBSP1','Single-leg DB hip thrust',H,4,8,12.5,'Single dumbbell; each side','Left markedly weaker. Match controlled reps to weaker side.',g('weight',15,4,8,'Same DB setup; both sides controlled.',2.5)),
 e('stepdown','DBSP1','Lateral Smith step-down',B,4,8,50,'Smith logged load; each side','Approx. 10 cm step. Bar feels odd at heavier load; verify machine and coach-approved range.',g('range',15,4,8,'Controlled 15 cm lateral step-downs at a suitable load and tolerated range.'),10),
 e('walkout','DBSP1','Hamstring walkouts',H,3,3,null,'One rep = out and back','Hip height drops with extension.',g('quality',null,3,3,'Keep hips controlled through a longer, coach-approved range.')),
 e('kbraise','DBSP1','KB hip raise',G,3,8,8,'Standing on box, foot hooked; each side','Technique first.',g('weight',10,3,8,'Controlled reps at same setup.',2)),
 e('platepress','DBSP1','Sit-up to plate press',T,3,8,10,'Plate weight','Previously reached 15 kg on one set.',g('weight',15,3,8,'Build up to all three sets with good control.',2.5)),
 e('chinese','DBSP1','Chinese plank hold',H,3,null,null,'Each side','Confirm variation and actual hold.',g('quality',null,3,null,'Complete prescribed holds with stable hips.'),null,45),
 e('d2-tke','DBSP2','Banded TKE to A position',P,3,10,null,'Each side','Prescribed sets/reps',null),
 e('d2-couch','DBSP2','Couch stretch',P,3,null,null,'Each side','Prescribed hold',null,null,45),
 e('trap','DBSP2','Banded B-stance trap bar deadlift',H,3,5,45,'Plates only; bar weight unknown; each side','Rebuilt from about 30 kg. Record band and keep it consistent.',g('weight',50,3,5,'Same bar, band and setup; rebuild confidence.',2.5)),
 e('highstep','DBSP2','High box step-up',B,4,8,6,'Per dumbbell (2 × 6 kg); each side','45 cm box, hard but comfortable.',g('weight',7,4,8,'Same height and no push from trailing leg; edit to available DB increment.',1),45),
 e('rless','DBSP2','Rear-leg elevated split squat (RLESS)',B,3,6,45,'Back rack; logged barbell load; each side','Last 40/45/45 kg; previous 50 kg. Use safeties.',g('weight',50,3,6,'Three controlled sets with safeties; same range.',2.5),null,null,'40×6, 45×6, 45×6'),
 e('row','DBSP2','Single-arm bridge row',T,4,8,12.5,'Per dumbbell; each side','Confirm final set.',g('weight',15,4,6,'Progress toward 8 reps maintaining bridge.',2.5)),
 e('calf','DBSP2','Single-leg calf raise',C,3,8,50,'Smith logged load; each side','Alternative 20 kg KB is a different setup. Coach prefers range.',g('quality',null,3,8,'Controlled fuller range on approved step, using appropriate load.')),
 e('contra','DBSP2','Contralateral plank',T,3,null,null,'Each side','Just managing 30 seconds. No added load.',g('quality',null,3,null,'Three stable 30-second holds; no added weight.'),null,30),
 e('curl','DBSP2','Seated hamstring curl',H,3,12,22.5,'Bilateral machine; weaker leg emphasis','Prescribed single-leg return is painful with machine top bar. Confirm bilateral alternative or another setup with coach.',g('weight',25,3,12,'Same bilateral machine, controlled lowering and knee-tolerated sets.',2.5)),
 e('d3-couch','DBSP3','Couch stretch',P,3,null,null,'Each side','Prescribed hold',null,null,45),
 e('d3-tke','DBSP3','Banded lunge TKE',P,3,10,null,'Each side','Prescribed sets/reps',null),
 e('d3-pigeon','DBSP3','Bench pigeon stretch',P,3,null,null,'Each side','Prescribed hold',null,null,45),
 e('box','DBSP3','Box squat',L,5,3,100,'Logged barbell load; top sets','45 cm box. Latest knee fine; confirm total load basis.',g('weight',100,2,3,'Repeat two good top triples at same box height; consolidate rather than chase load.',2.5),45,null,'80×5, 90×5, 95×3, 100×3, 100×3'),
 e('copenhagen','DBSP3','Short-lever Copenhagen hold',G,3,null,null,'Each side','Challenging as prescribed.',g('quality',null,3,null,'Stable short-lever prescribed holds.'),null,30),
 e('hiplock','DBSP3','Barbell step-up with hip lock',B,3,6,55,'Logged barbell load; each side','Approx. 10 cm, primary focus step-through. Confirm setup.',g('quality',null,3,6,'Control through hip lock at current or coach-approved higher step.'),10,null,'50×6, 55×6, 55×6'),
 e('bench','DBSP3','Incline DB bench press',T,3,6,15,'Per dumbbell','Latest 8, 6, 6 reps.',g('reps',8,3,8,'Same 15 kg dumbbells.',1),null,null,'15×8, 15×6, 15×6'),
 e('rollout','DBSP3','Ab wheel rollout',T,3,8,null,'Bodyweight','Extend range while maintaining trunk control.',g('quality',null,3,8,'Consistent controlled range, without losing trunk position.')),
 e('skillmill','DBSP3','SkillMill resisted push',L,3,null,null,'Highest brake; 20 m per set','Sled substitute; approximately 25–30 s, not equivalent sled load.',g('quality',null,3,null,'Consistent controlled 20 m resisted pushes at current brake.')),
 e('slider','DBSP3','Single-leg hamstring sliders',H,3,3,null,'Each side; 5-second lower','Lower range is challenging.',g('quality',null,3,3,'Controlled 5-second lowering through tolerated range.'))
 ];
}
// Update only the original seeded, untouched goals; preserve monthly records, edits and achievement history.
const legacy197Goals={
 curl:strGoal('quality',null,3,12,'Confirm a knee-tolerated coach-approved setup; then record controlled, comparable sets.'),
 stepdown:strGoal('quality',null,4,8,'Coach-approved deeper controlled range at suitable load; log the new height.')
};
function ensure197StrengthMilestones(){
 const s=data.strengthDevelopment;
 if(!s||s.v197MilestonesReviewed||!Array.isArray(s.exercises)||!Array.isArray(s.history))return false;
 const seeds=strengthSeed();
 for(const id of Object.keys(legacy197Goals)){
  const e=s.exercises.find(x=>x.id===id),seed=seeds.find(x=>x.id===id),old=legacy197Goals[id];
  if(!e?.active||e.paused||!e.goal||s.history.some(h=>h.exerciseId===id))continue;
  if(Object.keys(old).some(k=>e.goal[k]!==old[k])||Object.keys(e.goal).some(k=>!Object.hasOwn(old,k)))continue;
  // Avoid assigning these specific proposed targets to a different equipment/baseline.
  if(e.variation!==seed.variation|| (id==='curl'&&(e.weight!==22.5||e.reps!==12)) ||(id==='stepdown'&&(!present(e.range)||e.range>=15)))continue;
  e.goal=structuredClone(seed.goal);
 }
 s.v197MilestonesReviewed=true;
 return true;
}
const strengthState=()=>data.strengthDevelopment||null;
function strDate(){return today();}
function strMonthEnd(d){const x=new Date(d+'T12:00:00');x.setMonth(x.getMonth()+1,0);return date(x);}
function strNextMonthEnd(d){const x=new Date(d+'T12:00:00');x.setMonth(x.getMonth()+2,0);return date(x);}
function strDue(s){return s?.reviews?.length?strNextMonthEnd(s.reviews.at(-1).date):strMonthEnd(s?.baselineDate||strDate());}
const strDaysBetween=(a,b)=>Math.max(0,Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/86400000));
const strPhase=()=>[...data.phases].sort((a,b)=>b.start.localeCompare(a.start)).find(p=>p.start<=today())?.name||'Current phase';
function strFocusScore(e,s,d=today()){
 const completions=s.history.filter(h=>h.exerciseId===e.id),last=completions.at(-1),lastFocus=e.focusSince||s.baselineDate;
 const relevance={'Hamstrings / posterior chain':5,'Braking / single-leg control':5,'General lower-body strength':3,'Calf / ankle':4,'Hip / groin':3,'Trunk / upper body':2,'Preparation':0}[e.area]||0;
 const gap=e.id==='curl'||e.id==='slider'||e.id==='stepdown'?4:e.id==='trap'||e.id==='hipthrust'||e.id==='walkout'?3:1;
 const previous=[...s.reviews.slice(0,-1).reverse().map(r=>r.exercises.find(x=>x.id===e.id&&x.confirmed)),s.baseline?.find(x=>x.id===e.id&&x.confirmed)].filter(Boolean);
 const comparable=previous.find(x=>x.variation===e.variation);
 const progressed=!!comparable&&((present(e.weight)&&present(comparable.weight)&&e.weight>comparable.weight&&num(e.sets)>=num(comparable.sets)&&num(e.reps)>=num(comparable.reps))||(present(e.range)&&present(comparable.range)&&e.range>comparable.range)||(present(e.hold)&&present(comparable.hold)&&e.hold>comparable.hold)||(e.weight===comparable.weight&&num(e.sets)*num(e.reps)>num(comparable.sets)*num(comparable.reps)));
 const reviewGap=comparable&&s.reviews.length&&!progressed?2:0;
 const stale=Math.min(4,Math.floor(strDaysBetween(last?.date||e.updated||s.baselineDate,d)/14));
 const time=Math.min(5,Math.floor(strDaysBetween(lastFocus,d)/14));
 const recent=completions.filter(h=>strDaysBetween(h.date,d)<=28).length;
 let consecutive=0;for(let i=s.history.length-1;i>=0&&s.history[i].exerciseId===e.id;i--)consecutive++;
 const phase=/return.to.run|off.feet|pre.season/i.test(strPhase())?(e.area===strengthAreas[0]||e.area===strengthAreas[1]?2:0):0;
 return {score:relevance+gap+stale+time+phase+reviewGap-(progressed?2:0)-recent*2-(consecutive>=2?12:0),reasons:[relevance>=5?'Hockey priority':'Supporting strength',gap>=3?'Development opportunity':'Build / maintain',reviewGap?'No comparable progression in review':progressed?'Comparable progression recorded':stale>=2?'Review progress':'Recent baseline or progress',time>=2?'Time since focus':'Current / recent focus',phase?'Current phase relevance':'Season context'],consecutive};
}
function strengthFocus(s){
 if(!s)return [];
 const pool=s.exercises.filter(e=>e.active&&e.goal&&!e.paused&&e.confirmed).map(e=>({e,...strFocusScore(e,s)})).sort((a,b)=>b.score-a.score||a.e.id.localeCompare(b.e.id));
 // Preserve existing focus until completed or changed; a hamstring opportunity remains represented.
 const active=(s.focusIds||[]).map(id=>pool.find(x=>x.e.id===id)).filter(Boolean);
 const result=active.slice(0,3);
 if(!result.some(x=>x.e.area===strengthAreas[1])){const h=pool.find(x=>x.e.area===strengthAreas[1]&&!result.includes(x));if(h){if(result.length===3)result.pop();result.push(h);}}
 for(const x of pool)if(result.length<3&&!result.includes(x))result.push(x);
 return result;
}
function rotateStrengthFocus(s,completedId=null){
 const old=s.focusIds||[],previous=old.filter(id=>id!==completedId);
 s.focusIds=previous;
 const focus=strengthFocus(s);
 // After completion, rotate to an eligible neglected movement rather than always reflexively selecting the same lift.
 if(completedId){const replacement=s.exercises.filter(e=>e.active&&e.confirmed&&!e.paused&&e.goal&&e.id!==completedId&&!previous.includes(e.id)).sort((a,b)=>strFocusScore(b,s).score-strFocusScore(a,s).score)[0];
 const chosen=focus.findIndex(x=>x.e.id===completedId);if(chosen>=0&&replacement&&!focus.some(x=>x.e.id===replacement.id)&&!(focus[chosen].e.area===strengthAreas[1]&&!focus.some((x,i)=>i!==chosen&&x.e.area===strengthAreas[1])&&replacement.area!==strengthAreas[1]))focus[chosen]={e:replacement};}
 s.focusIds=focus.map(x=>x.e.id);
 for(const x of focus)if(!old.includes(x.e.id)||!x.e.focusSince)x.e.focusSince=today();
}
function strValue(v){if(v===null||v===undefined||v==='')return null;const n=Number(v);if(!Number.isFinite(n)||n<0)throw Error('Enter a non-negative number or leave blank.');return n;}
function strSnapshot(e){const {id,group,name,area,sets,reps,weight,range,hold,variation,notes,setDetail,confirmed,active}=e;return {id,group,name,area,sets,reps,weight,range,hold,variation,notes,setDetail,confirmed,active};}
function strGoalText(g){if(!g)return 'No milestone set';const label=g.metric==='quality'?'Quality / control':g.value==null?'Set target':g.value+' '+({weight:'kg',range:'cm',reps:'reps',hold:'sec'}[g.metric]||'');return label+(g.sets?' · '+g.sets+' sets':'')+(g.reps&&g.metric!=='reps'?' × '+g.reps+' reps':'')+(g.description?' · '+g.description:'');}
function strActual(e){return [present(e.weight)?e.weight+' kg':null,present(e.sets)?e.sets+' sets':null,present(e.reps)?e.reps+' reps':null,present(e.hold)?e.hold+' s':null,present(e.range)?e.range+' cm':null].filter(Boolean).join(' · ')||'Not entered';}
function strInputs(e,fresh=false){
 const n=k=>e.id+'_'+k;
 return '<div class="str-fields">'+field(n('sets'),'Sets',e.sets??'','number','min="0" step="1"')+field(n('reps'),'Reps / set',e.reps??'','number','min="0" step="1"')+field(n('weight'),'Weight (kg)',e.weight??'','number','min="0" step="any"')+field(n('range'),'Range / height (cm)',e.range??'','number','min="0" step="any"')+field(n('hold'),'Hold (sec)',e.hold??'','number','min="0" step="any"')+'</div>'+field(n('variation'),'Equipment / load convention',e.variation||'','text')+field(n('setDetail'),'Different sets / sides (optional)',e.setDetail||'','text','placeholder="e.g. 40×6, 45×6, 45×6"')+field(n('notes'),'Notes',e.notes||'','text')+'<label><input type="checkbox" name="'+n('confirmed')+'" '+(e.confirmed&&!fresh?'checked':'')+'> Confirm these values as current (blank = unknown)</label>';
}
function strReadRows(v,entries,d,monthly=false){
 return entries.map(e=>{
  if(!e.active)return e;const n=k=>e.id+'_'+k;
  let confirmed=!!v[n('confirmed')];if(monthly&&!confirmed)return {...e,reviewed:false};
  let next={...e,confirmed,reviewed:confirmed,sets:strValue(v[n('sets')]),reps:strValue(v[n('reps')]),weight:strValue(v[n('weight')]),range:strValue(v[n('range')]),hold:strValue(v[n('hold')]),variation:String(v[n('variation')]||'').trim(),notes:String(v[n('notes')]||'').trim(),setDetail:String(v[n('setDetail')]||'').trim(),updated:confirmed?d:e.updated};
  if([next.sets,next.reps].some(x=>x!==null&&!Number.isInteger(x)))throw Error('Sets and reps must be whole numbers.');
  return next;
 });
}
function strReviewMarkup(entries,baseline){
 return '<p class="muted">'+(baseline?'Preloaded from our December conversation and your programme. Please correct anything inaccurate and tick the confirmation box; prep prescriptions are not verified results. No retesting required.':'Enter typical current working sets, not personal bests. Tick confirmation for rows you have reviewed; unticked rows retain their previous values. Use different sets / sides for ramped lifts. TeamBuildr remains your session-by-session log.')+'</p><form id="strengthReviewForm">'+strengthGroups.map(group=>'<details class="str-group" '+(baseline&&group==='DBSP1'?'open':'')+'><summary>'+group+' · '+entries.filter(e=>e.group===group&&e.active).length+' exercises</summary>'+entries.filter(e=>e.group===group&&e.active).map(e=>'<details class="str-exercise"><summary>'+esc(e.name)+'<small>'+esc(strActual(e))+'</small></summary>'+strInputs(e,!baseline)+'</details>').join('')+'</details>').join('')+'<label><input type="checkbox" id="strengthConfirmAll"> Confirm all displayed values (only after reviewing)</label><button type="submit">'+(baseline?'Save baselines & choose priorities':'Save monthly review')+'</button></form>';
}
function strPriorityReason(e){
 const reasons={curl:'Hamstring priority · establish a repeatable, knee-tolerated setup.',slider:'Hamstring priority · lower-range eccentric control is a development opportunity.',stepdown:'Braking priority · develop controlled range rather than just heavier loading.'};
 if(e.id==='curl'&&e.goal?.metric==='weight')return 'Hamstring priority · progressive strength on a consistent bilateral setup.';
 if(e.id==='stepdown'&&e.goal?.metric==='range')return 'Braking priority · improve controlled step height.';
 return (e.goal?.metric==='quality'?reasons[e.id]:null)||e.area+' · '+(e.goal?.metric==='quality'?'Control / range development':'Working strength development');
}
function strHomeMilestone(e){
 const label='Mark '+e.name+' milestone achieved';
 return '<div class="str-focus-mini str-home-milestone"><label class="str-home-tick"><input type="checkbox" data-str-home-hit="'+esc(e.id)+'" aria-label="'+esc(label)+'"><span class="str-home-tick-text" aria-hidden="true">✓</span></label><div class="str-home-info"><b>'+esc(e.name)+'</b><small>'+esc(strGoalText(e.goal))+'</small><small class="str-priority-reason">'+esc(strPriorityReason(e))+'</small></div></div>';
}
function strengthHomeCard(){
 const s=strengthState();
 if(!s)return section('Strength development','<p>Build towards Nationals beyond conditioning. Confirm your preloaded baselines to unlock your first milestones.</p><button data-go="Strength">Add your baselines</button>');
 const f=strengthFocus(s),due=strDue(s),count=s.history.length;
 return section('Strength development','<div class="str-summary"><strong>'+count+'</strong><span>milestones achieved</span></div>'+f.map(({e})=>strHomeMilestone(e)).join('')+'<p class="muted">'+(due<=today()?'Monthly review due':'Next monthly review · '+displayDate(due))+'</p><button data-go="Strength">'+(due<=today()?'Review strength':'View milestones')+'</button>');
}
let strView='overview';
function strengthPage(){
 const s=strengthState();
 if(!s)return section('Add your baselines',strReviewMarkup(strengthSeed(),true));
 let f=strengthFocus(s),due=strDue(s);
 const nav='<div class="exposure-toggle">'+[['overview','Milestones'],['monthly','Monthly review'],['program','Programme']].map(([v,l])=>'<button type="button" class="'+(strView===v?'active':'')+'" data-str-view="'+v+'">'+l+'</button>').join('')+'</div>';
 if(strView==='monthly')return section('Strength development',nav+'<h4>Monthly review</h4><p class="muted">'+(due<=today()?'Review due now':'Next review · '+displayDate(due))+' · Last review '+(s.reviews.at(-1)?displayDate(s.reviews.at(-1).date):'not yet completed')+'</p>'+strReviewMarkup(s.exercises,false)+ '<details><summary>Past snapshots ('+s.reviews.length+')</summary>'+s.reviews.slice().reverse().map(r=>'<details><summary>'+displayDate(r.date)+'</summary>'+r.exercises.filter(e=>e.active).map(e=>'<p><b>'+esc(e.name)+'</b> · '+esc(strActual(e))+' · '+esc(e.variation||'')+(e.setDetail?' · '+esc(e.setDetail):'')+(e.confirmed?'':' · not confirmed')+'</p>').join('')+'</details>').join('')+'</details>');
 if(strView==='program')return section('Strength development',nav+'<p class="muted">Change working exercises, goal, increments or pause priorities as your coach changes your programme. Archived exercises and achievements remain in history.</p>'+s.exercises.map(e=>'<details class="str-exercise"><summary>'+esc(e.name)+' · '+esc(e.group)+(e.active?'':' · Archived')+'<small>'+esc(strActual(e))+'</small></summary><button type="button" data-str-edit="'+esc(e.id)+'">Edit exercise / milestone</button> <button class="secondary" data-str-archive="'+esc(e.id)+'">'+(e.active?'Archive':'Restore')+'</button></details>').join('')+'<button data-str-add="1">+ Add exercise</button>');
 const focusCard=f.length?f.map(({e,reasons})=>strMilestoneCard(e,true,reasons)).join(''):'<p>No confirmed active priorities. Confirm baselines in Monthly review or add an editable milestone in Programme.</p>';
 const areas=strengthAreas.filter(a=>a!=='Preparation');
 const cards=areas.map(a=>{const entries=s.exercises.filter(e=>e.active&&e.area===a);return '<details class="str-group"><summary>'+esc(a)+' <small>'+entries.filter(e=>e.goal&&!e.paused).length+' available milestones</small></summary>'+entries.map(e=>strMilestoneCard(e,false)).join('')+'</details>'}).join('');
 return section('Strength development',nav+'<div class="str-summary"><strong>'+s.history.length+'</strong><span>milestones achieved</span></div><p class="muted">Current phase · '+esc(strPhase())+' · '+(due<=today()?'Monthly review due':'Review '+displayDate(due))+'</p><h4>Current priorities</h4>'+focusCard+'<button type="button" class="secondary" id="rotateStrength">Refresh priorities</button><p class="muted">Up to three focus goals, not extra sessions. Suggestions consider hockey relevance, development opportunities, recent progression, time since focus and phase. Confirm actual performance, and adapt with your coach; no target is a clearance test or deadline.</p>')+section('Performance priorities','<div class="str-focus-mini"><b>Braking &amp; change of direction</b><small>Controlled unilateral strength and range; progress actual cutting and braking exposure separately when cleared.</small></div><div class="str-focus-mini"><b>Hamstrings &amp; posterior chain</b><small>Hip and knee dominant work, controlled eccentric range and the weaker side.</small></div><div class="str-focus-mini"><b>Conditioning &amp; repeat efforts</b><small>Use the physiological and mechanical exposure dashboard; strength does not substitute for those exposures.</small></div><div class="str-focus-mini"><b>Recovery &amp; tolerance</b><small>Use check-ins and recovery trends alongside coach and clinical guidance. No combined readiness percentage.</small></div><button class="secondary" data-go="Home">View training exposure</button>')+section('All milestones',cards+'<p class="muted">You can tick off any confirmed milestone, even outside the current focus.</p>')+section('Achievement history',s.history.length?s.history.slice().reverse().map(h=>'<div class="str-history"><b>✓ '+esc(h.name)+'</b><small>'+esc(strGoalText(h.goal))+'</small><small>'+displayDate(h.date)+' · '+esc(h.response)+(h.actual?' · '+esc(h.actual):'')+'</small></div>').join(''):'<p class="muted">Your first milestone is waiting.</p>');
}
function strGoalMet(e){
 const g=e.goal;if(!g||g.metric==='quality'||!present(e[g.metric])||e[g.metric]<g.value)return false;
 return (!g.sets||num(e.sets)>=g.sets)&&(!g.reps||num(e.reps)>=g.reps);
}
function strMilestoneCard(e,focus,reasons){
 return '<article class="str-milestone"><b>'+esc(e.name)+'</b><small>'+esc(strActual(e))+' · '+esc(e.variation||'')+'</small><p>'+esc(strGoalText(e.goal))+'</p>'+(e.confirmed&&strGoalMet(e)?'<small>Current snapshot meets the numeric target — verify actual sets and control before marking achieved.</small>':'')+(focus?'<small>'+esc(reasons.join(' · '))+'</small>':'')+(!e.confirmed?'<small>Baseline not confirmed</small>':e.paused?'<small>Paused — review with coach</small>':'')+'<div class="row">'+(e.goal&&e.confirmed&&!e.paused?'<button data-str-hit="'+esc(e.id)+'">Mark achieved</button>':'')+'<button class="secondary" data-str-edit="'+esc(e.id)+'">Edit / set goal</button></div></article>';
}
function strDialog(title,content,submit){
 const d=document.createElement('dialog');d.className='photo-dialog str-dialog';
 d.setAttribute('aria-label',title);d.innerHTML='<h3>'+esc(title)+'</h3><form>'+content+'<div class="row"><button type="submit">Save</button><button type="button" class="secondary" data-str-close>Cancel</button></div><p role="alert" data-str-error></p></form>';document.body.append(d);
 d.querySelector('[data-str-close]').onclick=()=>d.close();d.addEventListener('close',()=>d.remove());d.querySelector('form').onsubmit=ev=>{ev.preventDefault();try{submit(Object.fromEntries(new FormData(ev.target)));save();d.close();render();}catch(err){d.querySelector('[data-str-error]').textContent=err.message;}};d.showModal();return d;
}
function strGoalFields(g={}){
 return '<label>Milestone type<select name="metric"><option value="">No target / maintenance</option>'+Object.entries(strengthMetrics).map(([k,l])=>'<option value="'+k+'" '+(g.metric===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label><div class="str-fields">'+field('target','Target value (blank for quality)',g.value??'','number','min="0" step="any"')+field('goalSets','Target sets',g.sets??'','number','min="1" step="1"')+field('goalReps','Target reps',g.reps??'','number','min="1" step="1"')+field('step','Next increment (optional)',g.step??'','number','min="0.01" step="any"')+'</div>'+field('description','Goal / quality criteria',g.description||'','text');
}
function strReadGoal(v){if(!v.metric)return null;if(!Object.hasOwn(strengthMetrics,v.metric))throw Error('Invalid milestone type');const value=strValue(v.target),sets=strValue(v.goalSets),reps=strValue(v.goalReps),step=strValue(v.step);if(v.metric!=='quality'&&value===null)throw Error('Enter a target value.');if(v.metric==='quality'&&!String(v.description||'').trim())throw Error('Describe the milestone.');if([sets,reps].some(x=>x!==null&&(!Number.isInteger(x)||x<1)))throw Error('Target sets/reps must be positive whole numbers.');return strGoal(v.metric,value,sets,reps,String(v.description||'').trim(),step);}
function editStrength(id){
 const s=strengthState(),old=s.exercises.find(x=>x.id===id),e=old||strExercise('exercise-'+crypto.randomUUID(),'DBSP1','',strengthAreas[0],null,null,null,'','',null);
 strDialog(old?'Edit exercise / milestone':'Add exercise',field('name','Exercise',e.name,'text','required')+'<label>Programme<select name="group">'+strengthGroups.map(x=>'<option '+(x===e.group?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Performance area<select name="area">'+strengthAreas.map(x=>'<option '+(x===e.area?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'+strInputs({...e,active:true})+'<h4>Milestone</h4>'+strGoalFields(e.goal||{})+'<label><input type="checkbox" name="paused" '+(e.paused?'checked':'')+'> Pause this priority (coach / recovery / maintenance)</label>',v=>{
  let updated=strReadRows(v,[{...e,active:true}],today())[0];updated={...updated,name:v.name.trim(),group:v.group,area:v.area,goal:strReadGoal(v),paused:!!v.paused,active:e.active};
  if(!updated.name)throw Error('Enter an exercise name.');if(old)s.exercises[s.exercises.indexOf(old)]=updated;else s.exercises.push(updated);rotateStrengthFocus(s);
 });
}
function strSuggestNext(e,response,result=null){
 if(response==='symptoms'||response==='limit'||!e.goal||(result&&result.variation!==String(e.variation||'').trim())||(result&&e.goal.metric!=='range'&&present(result.range)&&present(e.range)&&result.range!==e.range))return null;
 const g=structuredClone(e.goal);
 if(result&&g.metric!=='weight'&&present(result.weight)&&present(e.weight)&&result.weight!==e.weight)return null;
 if(response==='comfortable'&&g.metric!=='quality'&&g.step>0&&!/nationals preparation|taper/i.test(strPhase())){
  const actual=result?.[g.metric];g.value=Number((Math.max(g.value,present(actual)?actual:g.value)+g.step).toFixed(3));if(g.metric==='reps')g.reps=g.value;g.description='Same equipment, range and technique; confirm this is suitable with your coach.';return g;
 }
 // Challenging / qualitative achievements are retained as completed, not repeated as false new wins.
 return null;
}
function recordStrengthAchievement(s,e,response,actual,next,result=null){
 if(!e?.goal||!e.active||!e.confirmed||e.paused)throw Error('Milestone unavailable.');
 const achieved=structuredClone(e.goal);s.history.push({id:crypto.randomUUID(),exerciseId:e.id,name:e.name,group:e.group,area:e.area,date:today(),at:new Date().toISOString(),goal:achieved,response,actual:String(actual||'').trim(),...(result?{result:structuredClone(result)}:{}),baseline:strSnapshot(e)});
 // Achievement is a separate event. Do not overwrite the full monthly snapshot with target assumptions.
 e.goal=response==='symptoms'?null:next;e.paused=response==='symptoms'||response==='limit';rotateStrengthFocus(s,e.id);
}
function strSliderFiveSecondGoal(e){return e.id==='slider'&&e.goal?.metric==='quality'&&e.goal.description==='Controlled 5-second lowering through tolerated range.';}
function strAchievementFields(e){
 const g=e.goal,metric=g.metric;
 const wantsWeight=metric==='weight'||present(e.weight)||['curl','stepdown'].includes(e.id);
 const wantsRange=metric==='range'||present(e.range)||['stepdown','hiplock','calf','slider','walkout','rollout'].includes(e.id);
 const wantsHold=metric==='hold'||present(e.hold);
 const weightRequired=metric==='weight'||['curl','stepdown'].includes(e.id);
 const rangeRequired=metric==='range'||e.id==='stepdown';
 const numeric=(k,label,prev,required=false,whole=false,value='')=>field(k,label,value,'number','min="'+(whole?1:0)+'" step="'+(whole?'1':'any')+'" '+(required?'required ':'')+(present(prev)?'placeholder="Previous: '+esc(prev)+'"':''));
 return '<div class="str-achievement-fields">'+
  (wantsWeight||metric==='quality'?numeric('weight','Weight achieved (kg)',e.weight,weightRequired):'')+
  (wantsRange?numeric('range',e.id==='stepdown'||/step.up|box squat/i.test(e.name)?'Step / box height achieved (cm)':'Range achieved (cm, if measured)',e.range,rangeRequired):'')+
  numeric('sets','Sets completed',e.sets,!!g.sets,true,g.sets??'')+
  (g.reps||present(e.reps)||metric==='reps'?numeric('reps','Reps per set',e.reps,!!g.reps||metric==='reps',true,g.reps??''):'')+
  (wantsHold?numeric('hold','Hold achieved (sec)',e.hold,metric==='hold'):'')+
  (e.id==='slider'?numeric('lowerSeconds','Controlled lowering (sec)',5,strSliderFiveSecondGoal(e)):'')+
  '</div>'+field('variation','Equipment / load convention',e.variation||'','text')+
  field('actual','Notes / different sets or sides (optional)','','text');
}
function strAchievementResult(e,v){
 const g=e.goal, result={};
 for(const k of ['weight','range','sets','reps','hold','lowerSeconds']){const x=strValue(v[k]);if(x!==null)result[k]=x;}
 for(const k of ['sets','reps'])if(present(result[k])&&(!Number.isInteger(result[k])||result[k]<1))throw Error('Sets and reps must be positive whole numbers.');
 if((g.metric==='weight'||['curl','stepdown'].includes(e.id))&&!present(result.weight))throw Error('Enter the actual weight achieved (0 for unloaded).');
 if((g.metric==='range'||e.id==='stepdown')&&(!present(result.range)||result.range<=0))throw Error('Enter the actual height or range achieved.');
 if(strSliderFiveSecondGoal(e)&&(!present(result.lowerSeconds)||result.lowerSeconds<5))throw Error('Enter the achieved lowering time of at least 5 seconds.');
 if(g.metric!=='quality'&&(!present(result[g.metric])||result[g.metric]<g.value))throw Error('The result does not meet this milestone. Edit the target if your programme has changed.');
 if((g.sets&&(!present(result.sets)||result.sets<g.sets))||(g.reps&&(!present(result.reps)||result.reps<g.reps)))throw Error('The completed sets and reps do not meet this milestone. Edit the target if needed.');
 result.variation=String(v.variation||'').trim();
 result.notes=String(v.actual||'').trim();
 return result;
}
function strAchievementText(result){
 return [present(result.weight)?result.weight+' kg':'',present(result.range)?result.range+' cm':'',present(result.sets)?result.sets+' sets':'',present(result.reps)?result.reps+' reps/set':'',present(result.hold)?result.hold+' s hold':'',present(result.lowerSeconds)?result.lowerSeconds+' s lower':'',result.variation,result.notes].filter(Boolean).join(' · ');
}
function hitStrength(id){
 const s=strengthState(),e=s?.exercises.find(x=>x.id===id);if(!e?.goal||!e.active||!e.confirmed||e.paused)return;
 if(document.querySelector('dialog.str-dialog[open]')?.open)return;
 const goalSignature=JSON.stringify(e.goal),milestone=strGoalText(e.goal);
 const d=strDialog('Log milestone achievement','<p><b>'+esc(e.name)+'</b></p><p>'+esc(milestone)+'</p><h4>What did you achieve?</h4>'+strAchievementFields(e)+'<label><input type="checkbox" name="achieved" required> I achieved this milestone with the stated setup and quality.</label><label>How did it feel?<select name="response" required><option value="">Choose…</option><option value="comfortable">Comfortable / had room left</option><option value="challenging">Challenging; consolidate</option><option value="limit">At my limit; pause progression</option><option value="symptoms">Limited by symptoms; pause and review</option></select></label><p class="muted" data-str-suggestion>Choose how it felt.</p><label><input name="next" type="checkbox" disabled> Accept suggested next target</label><p class="muted">If not accepted, this milestone moves into history and you can set another from Programme. Other priorities can rotate in.</p>',v=>{
  const current=strengthState(),exercise=current?.exercises.find(x=>x.id===id);
  if(!exercise||JSON.stringify(exercise.goal)!==goalSignature)throw Error('This milestone changed while the form was open. Close and reopen it.');
  if(!v.achieved||!['comfortable','challenging','limit','symptoms'].includes(v.response))throw Error('Confirm your achievement and response.');
  const result=strAchievementResult(exercise,v);
  recordStrengthAchievement(current,exercise,v.response,strAchievementText(result),v.next?strSuggestNext(exercise,v.response,result):null,result);
  setTimeout(strCelebrate,100);
 });
 const update=()=>{const v=Object.fromEntries(new FormData(d.querySelector('form'))),box=d.querySelector('[name=next]');let next=null;try{next=strSuggestNext(e,v.response,strAchievementResult(e,v));}catch{}const old=box.dataset.suggested||'',signature=next?JSON.stringify(next):'';box.disabled=!next;if(signature!==old)box.checked=false;box.dataset.suggested=signature;d.querySelector('[data-str-suggestion]').textContent=next?'Suggested next milestone: '+strGoalText(next):v.response?'No automatic progression available for this result. Review or choose another priority.':'Choose how it felt.';};
 d.querySelector('form').addEventListener('input',ev=>{if(ev.target.name!=='next')update();});
 d.querySelector('form').addEventListener('change',ev=>{if(ev.target.name!=='next')update();});
}
function bindStrengthHome(){
 document.querySelectorAll('[data-str-home-hit]').forEach(b=>b.onchange=()=>{if(!b.checked)return;b.checked=false;hitStrength(b.dataset.strHomeHit);});
}
function strCelebrate(){
 if(!document.body)return;
 const box=document.createElement('div');box.className='str-celebrate';box.setAttribute('role','status');
 box.innerHTML='<strong>🎉 Milestone achieved!</strong><small>Another step on the road to Nationals.</small>';
 if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){for(let i=0;i<24;i++){let p=document.createElement('i');p.style.setProperty('--x',(Math.random()*92)+'%');p.style.setProperty('--r',(Math.random()*360)+'deg');p.style.setProperty('--delay',(Math.random()*.35)+'s');p.style.background=['#347fbe','#132d4e','#77c9e9','#d8a247','#8352b0'][i%5];box.append(p);}}
 document.body.append(box);setTimeout(()=>box.remove(),2800);
}
function bindStrength(){
 document.querySelectorAll('[data-str-view]').forEach(b=>b.onclick=()=>{strView=b.dataset.strView;render()});
 const review=$('#strengthReviewForm');if(review){
  bind('strengthConfirmAll',()=>{review.querySelectorAll('[name$="_confirmed"]').forEach(c=>c.checked=$('#strengthConfirmAll').checked);});
  form('strengthReviewForm',v=>{
   const s=strengthState(),d=today(),entries=strReadRows(v,s?.exercises||strengthSeed(),d,!!s);
   if(!entries.some(e=>e.reviewed))throw Error('Confirm at least one current exercise before saving.');
   if(!s){data.strengthDevelopment={schema:1,baselineDate:d,baseline:entries.map(strSnapshot),exercises:entries,history:[],reviews:[],focusIds:[]};rotateStrengthFocus(data.strengthDevelopment);}
   else{const snapshot={date:d,at:new Date().toISOString(),phase:strPhase(),exercises:entries.map(e=>({...strSnapshot(e),confirmed:!!e.reviewed}))};s.reviews.push(snapshot);s.exercises=entries;s.focusIds=[];rotateStrengthFocus(s);}
   strView='overview';
  });
 }
 bind('rotateStrength',()=>{const s=strengthState();if(s){s.focusIds=[];rotateStrengthFocus(s);save();render();}});
 document.querySelectorAll('[data-str-edit]').forEach(b=>b.onclick=()=>editStrength(b.dataset.strEdit));
 document.querySelectorAll('[data-str-hit]').forEach(b=>b.onclick=()=>hitStrength(b.dataset.strHit));
 document.querySelectorAll('[data-str-add]').forEach(b=>b.onclick=()=>editStrength(null));
 document.querySelectorAll('[data-str-archive]').forEach(b=>b.onclick=()=>{const s=strengthState(),e=s.exercises.find(x=>x.id===b.dataset.strArchive);if(!e)return;if(e.active&&!confirm('Archive this exercise? Past reviews and achievements are kept.'))return;e.active=!e.active;rotateStrengthFocus(s);save();render();});
}
