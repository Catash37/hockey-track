'use strict';
// Additive, idempotent profile migration; existing snapshots are never rewritten.
function ensure195Profiles(){
 if(data.v195PoolSeeded)return false;
 const name='POOL04 – Deep-water aerobic base (50 min)';
 if(!library().some(p=>p.name===name)){
  const p={id:'builtin-pool04-50min',version:1,name,modality:'Aqua',objective:'Aerobic base',expectedRPE:4,drills:[
   {name:'Easy deep-water movement · 5 min',reps:1,metrics:{plannedMinutes:5,aerobicBaseMinutes:5}},
   {name:'Steady deep-water running · 40 min',reps:1,metrics:{plannedMinutes:40,aerobicBaseMinutes:40}},
   {name:'Easy deep-water movement · 5 min',reps:1,metrics:{plannedMinutes:5,aerobicBaseMinutes:5}}
  ]};validateProfile(p);library().push(p);
 }
 data.v195PoolSeeded=true;return true;
}
const prior195Home=home;
home=function(){const h=prior195Home(),marker='<section><h3>Training exposure</h3>',i=h.indexOf(marker);return i>=0?h.slice(0,i)+strengthHomeCard()+h.slice(i):h+strengthHomeCard();};
const prior195ProfilePage=profilePage;
profilePage=function(){return prior195ProfilePage()+section('Deep-water aerobic base','<p>50-minute steady-state deep-water profile. Does not replace POOL01 or shallow-water recovery.</p><button type="button" id="addPool50">Add 50-minute profile</button>');};
const prior195Render=render;
render=function(){prior195Render();if(tab==='Strength')bindStrength();if(tab==='Home')bindStrengthHome();bind('addPool50',()=>{delete data.v195PoolSeeded;ensure195Profiles();save();render();});};

const prior195FullSummary=fullSummary;
fullSummary=function(){return prior195FullSummary()+(strengthState()?'\n\n# Strength development\n'+JSON.stringify(strengthState(),null,2):'');};
