'use strict';
// FIT reader: extracts standard messages only. Coordinates are never retained.
const FIT = (() => {
 const ok=x=>typeof x==='number'&&Number.isFinite(x);
 const crc16=bytes=>{let crc=0;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc&1)?(crc>>>1)^0xa001:crc>>>1;}return crc;};
 async function unpack(input){
  const a=new Uint8Array(input),v=new DataView(a.buffer,a.byteOffset,a.byteLength);
  if(a.length>=12&&String.fromCharCode(...a.slice(8,12))==='.FIT')return a;
  if(a.length<22||v.getUint32(0,true)!==0x04034b50)throw Error('Choose a FIT file or Garmin activity ZIP.');
  let end=-1;for(let i=a.length-22;i>=Math.max(0,a.length-65557);i--)if(v.getUint32(i,true)===0x06054b50){end=i;break;}
  if(end<0)throw Error('Invalid ZIP archive.');
  let p=v.getUint32(end+16,true),n=v.getUint16(end+10,true);
  for(let j=0;j<n;j++){
   if(p+46>a.length||v.getUint32(p,true)!==0x02014b50)throw Error('Invalid ZIP directory.');
   let method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),uncompressed=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true);
   let name=new TextDecoder().decode(a.slice(p+46,p+46+nl));p+=46+nl+xl+cl;
   if(!/\.fit$/i.test(name))continue;
   if(uncompressed>30*1024*1024||size>30*1024*1024||off+30>a.length||v.getUint32(off,true)!==0x04034b50)throw Error('Unsupported or oversized FIT archive.');
   let start=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true);
   if(start+size>a.length)throw Error('Truncated ZIP.');
   let bytes=a.slice(start,start+size),out;
   if(method===0)out=bytes;
   else if(method===8){try{out=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());}catch{throw Error('ZIP extraction not supported on this device. Upload the extracted FIT file instead.');}}
   else throw Error('Unsupported ZIP compression.');
   if(out.length!==uncompressed)throw Error('ZIP size mismatch.');
   return out;
  }
  throw Error('No FIT file in archive.');
 }
 function parse(a){
  const view=new DataView(a.buffer,a.byteOffset,a.byteLength),h=a[0],end=h+view.getUint32(4,true);
  if(h<12||h>64||end>a.length||String.fromCharCode(...a.slice(8,12))!=='.FIT')throw Error('Truncated or invalid FIT.');
  if(a.length>=end+2&&crc16(a.slice(0,end))!==view.getUint16(end,true))throw Error('FIT checksum mismatch.');
  let p=h,last=null,defs=new Map(),rows={20:[],18:[],21:[]};
  const need=n=>{if(p+n>end)throw Error('Truncated FIT record.');};
  const basetypes={0:['getUint8',1,255],1:['getInt8',1,127],2:['getUint8',1,255],3:['getInt16',2,32767],4:['getUint16',2,65535],5:['getInt32',4,2147483647],6:['getUint32',4,4294967295],8:['getFloat32',4,null],9:['getFloat64',8,null],10:['getUint8',1,0],11:['getUint16',2,0],12:['getUint32',4,0],13:['getUint8',1,255]};
  function value(start,size,type,le){let t=basetypes[type&31];if(!t||size!==t[1])return null;let n=view[t[0]](start,le);return n===t[2]||!ok(n)?null:n;}
  while(p<end){
   let rh=a[p++],compressed=!!(rh&128),local=compressed?(rh>>5)&3:rh&15;
   if(!compressed&&(rh&64)){
    need(5);p++;let le=a[p++]===0,glob=view.getUint16(p,le);p+=2;let n=a[p++],fields=[],dev=[];
    need(n*3);while(n--)fields.push([a[p++],a[p++],a[p++]]);
    if(rh&32){need(1);n=a[p++];need(n*3);while(n--){p++;dev.push(a[p++]);p++;}}
    defs.set(local,{le,glob,fields,dev});continue;
   }
   const d=defs.get(local);if(!d)throw Error('FIT definition missing.');
   let row={};for(const [k,size,type] of d.fields){
    if(compressed&&k===253){if(last!==null){let t=Math.floor(last/32)*32+(rh&31);if(t<last)t+=32;row[k]=t;}continue;}
    need(size);if(rows[d.glob]||k===253)row[k]=value(p,size,type,d.le);p+=size;
   }
   for(const size of d.dev){need(size);p+=size;}
   if(ok(row[253]))last=row[253];
   if(rows[d.glob])rows[d.glob].push(row);
  }
  return rows;
 }
 const round=(x,n=2)=>ok(x)?Number(x.toFixed(n)):null;
 function above(a,b,dt,threshold){if(a>=threshold&&b>=threshold)return (a+b)*dt/2;if(a<threshold&&b<threshold)return 0;let f=(threshold-a)/(b-a);return a>=threshold?(a+threshold)*dt*f/2:(threshold+b)*dt*(1-f)/2;}
 function analyse(rows,settings={}){
  if(rows[18].length!==1)throw Error('Multisport / incomplete FIT: select an individual activity.');
  let s=rows[18][0],records=rows[20].filter(r=>ok(r[253])).sort((a,b)=>a[253]-b[253]);const scaled=(k,scale)=>ok(s[k])?s[k]/scale:null;
  let duration=scaled(8,60000)??scaled(7,60000);if(!ok(duration)||duration<=0)throw Error('No valid activity duration.');
  const zones=settings.zones||[93,111,130,148,167],hsr=Number(settings.hsr||16)/3.6,sprint=Number(settings.sprint||20)/3.6;
  if(zones.length!==5||zones.some((v,i)=>!ok(v)||v<=0||i&&v<=zones[i-1])||hsr<=0||sprint<hsr)throw Error('Check zone and speed thresholds.');
  let rawAcc=0,rawDec=0,rawHardDec=0,oneSecondTime=0;let zoneSec=[0,0,0,0,0],hrTime=0,speedTime=0,high=0,fast=0,peak3=null,acc=0,dec=0,hardDec=0;
  const speed=r=>ok(r[73])?r[73]/1000:ok(r[6])?r[6]/1000:null;
  const events=rows[21].filter(e=>e[0]===0&&ok(e[253])).sort((a,b)=>a[253]-b[253]);let eventI=0,running=true,prevSmooth=null,lastEvent=-Infinity;
  for(let i=0;i<records.length-1;i++){
   let a=records[i],b=records[i+1],dt=b[253]-a[253];
   while(eventI<events.length&&events[eventI][253]<=a[253]){let e=events[eventI++];if(e[1]===0)running=true;else if([1,4,8,9].includes(e[1]))running=false;lastEvent=e[253];}
   if(!running||dt<=0||dt>5||events[eventI]?.[253]<b[253]){prevSmooth=null;continue;}
   if(ok(a[3])&&a[3]>0){hrTime+=dt;let z=zones.findLastIndex(x=>a[3]>=x);if(z>=0)zoneSec[z]+=dt;}
   let x=speed(a),y=speed(b);
   if(ok(x)&&ok(y)){if(dt===1){oneSecondTime+=dt;const delta=y-x;if(delta>=2)rawAcc++;if(delta<=-2)rawDec++;if(delta<=-2.5)rawHardDec++;}speedTime+=dt;high+=above(x,y,dt,hsr);fast+=above(x,y,dt,sprint);}
   if(i>0&&dt===1&&a[253]-records[i-1][253]===1&&records[i-1][253]>=lastEvent){
    let v=[speed(records[i-1]),x,y];if(v.every(ok)){let m=v.reduce((a,b)=>a+b,0)/3;peak3=Math.max(peak3??0,m);
     if(prevSmooth&&a[253]-prevSmooth.t===1){let dv=m-prevSmooth.v;if(dv>=2&&prevSmooth.sign!==1)acc++;if(dv<=-2&&prevSmooth.sign!==-1)dec++;if(dv<=-2.5&&!prevSmooth.hard)hardDec++;prevSmooth={v:m,t:a[253],sign:dv>=2?1:dv<=-2?-1:0,hard:dv<=-2.5};}else prevSmooth={v:m,t:a[253],sign:0,hard:false};}
   }
  }
  let hrCoverage=Math.min(1,hrTime/(duration*60)),speedCoverage=Math.min(1,speedTime/(duration*60)),distance=scaled(9,100);
  let result={duration:round(duration,3),distance:round(distance),avgHR:s[16]??null,maxHR:s[17]??null,power:s[20]??null,np:s[34]??null,cadence:s[18]??null,maxSpeed:round((scaled(125,1000)??scaled(15,1000))===null?null:(scaled(125,1000)??scaled(15,1000))*3.6),aerobicTE:scaled(24,10),anaerobicTE:scaled(137,10),peak3:round(peak3===null?null:peak3*3.6),hrCoverage:round(hrCoverage,3),speedCoverage:round(speedCoverage,3),sport:s[5]??null,recordedAt:ok(s[2])?new Date((s[2]+631065600)*1000).toISOString():null,zoneBasis:'FIT estimated • bpm '+zones.join('/'),hsrThreshold:hsr*3.6,sprintThreshold:sprint*3.6};
  if(hrCoverage>=.90&&hrTime<=duration*60+5)zoneSec.forEach((z,i)=>result['z'+(i+1)]=round(z/60,3));
  if(speedCoverage>=.90&&ok(distance)&&distance>0&&high<=distance*1.15){result.hsr=round(Math.min(distance,high));result.sprint=round(Math.min(result.hsr,fast));if(oneSecondTime/(duration*60)>=.90)result.experimental={oneSecondCoverage:round(oneSecondTime/(duration*60),3),acc:rawAcc,dec:rawDec,hardDec:rawHardDec,smoothed:{acc,dec,hardDec},method:'Raw 1-second speed changes ≥2 m/s²; hard braking ≥2.5. Smoothed counts retained separately. Not validated event counts.'};}
  return result;
 }
 async function read(input,settings){return analyse(parse(await unpack(input)),settings);}
 return {read,parse,analyse,unpack};
})();
