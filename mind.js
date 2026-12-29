'use strict';
// The archived character supplies the baseline. The journal records each
// participant's reaction once; two rooms sharing a character never share a mind.
const psycheKeys=['幸福感','压力','安全感','孤独感','自信心','愧疚感',
 '期待','好奇','愤怒','恐惧','悲伤','委屈',
 '归属感','被理解感','掌控感','希望感','表达欲','行动力'];
const psycheColors=['#f9c592','#eb93ae','#83dacb','#9eaef1','#cfacf9','#bbbad7',
 '#f7d57e','#73d9f3','#ff827e','#bc9cea','#85bafe','#ea9cd5',
 '#8ed9b5','#f4b4d6','#94baf3','#c3df91','#ffb897','#93e1ed'];
const mindCache=new WeakMap();
const innerCodes='fragment kept missed mended vow set blocked aid step share confide guard distort pass verify correct reckon recur risk care bond conflict mystery calm envy clarified crisis'.split(' ');
const growthMode=c=>['固定型','自由成长型'].includes(c?.growth)?c.growth:'自然成长型';
const isAuthor=()=>w?.observer!==true;
function invalidateMinds(){for(const r of w.spaces||[])mindCache.delete(r)}
function pinnedTraits(c){
 const pins=new Set(String(c?.traitPins||'').split(',').filter(k=>/^\d+$/.test(k)).map(Number));
 // Preserve explicitly written personality principles as well as manual pins.
 const rules=[/内向|外向|独来独往|合群/,/理性|感性|理智/,/谨慎|冲动|鲁莽/,/直率|含蓄|直言/,/自信|自卑/,/沉稳|敏感|冷静|镇定/,/冷漠|热情|待人温和/,/多疑|轻信|相信他人|相信别人/,/克制|坦率|表露/,/随和|强势|强迫|替别人选择/,/利己|利他|抛下|善良|助人|自私|舍己/,/灵活|固执|随波逐流|执拗/];
 rules.forEach((pattern,i)=>{if(pattern.test(c?.locks||''))pins.add(i)});
 return pins
}
function defaultMind(t){
 return [49+t[6]*.12,26-t[5]*.16,39+t[7]*.29,13+t[0]*.17,17+t[4]*.66,2,
  12+t[6]*.14+t[4]*.12,24+t[1]*.18+t[2]*.14,2+(100-t[5])*.04,4+(100-t[5])*.08,3+(100-t[1])*.04,2+(100-t[8])*.05,
  35+t[6]*.16+t[7]*.1,36+t[8]*.14+t[7]*.1,31+t[4]*.22+t[9]*.12,39+t[4]*.2+t[6]*.1,16+t[8]*.31+t[3]*.21,33+t[4]*.23+t[2]*.14
 ].map(Math.round)
}
function mindProfileMode(r){
 return r&&typeof heartMode==='function'?heartMode(r):'normal'
}
function newInner(c,r){
 const traits=baseTraits(c),temper=temperValues(c),mode37=mindProfileMode(r);
 return {temper,mode37,initial:[...traits],traits,mind:defaultMind(traits),at:null,lastContact:null,history:[],growth:[],counts:new Map(),evidence:Array(12).fill(0),pins:pinnedTraits(c),mode:growthMode(c)}
}
const psycheRecoveryHours=[19,24,32,21,31,54,20,15,8,10,32,40,64,48,35,54,14,18];
// Positive feelings are allowed to settle normally. The difficulty setting
// primarily changes how much adverse events hurt and how long they linger.
function distress(i,difference){
 return (i===1||i===3||i===5||i===8||i===9||i===10||i===11)?difference>0:difference<0
}
function recoverInner(p,time,legacy=false){
 const h=Math.max(0,time-(p.at??time));
 if(!h)return [...p.mind];
 const base=defaultMind(p.traits);
 // Stress fades faster than guilt. Long stretches without company can
 // leave a sociable person wanting to find someone, even after a good day.
 const profile=legacy?null:p.temper;
 const pace=profile?1+(profile[1]-50)*.009:1;
 const healing=legacy?1:p.mode37==='light'?1.85:p.mode37==='deep'?.65:1;
 const res=p.mind.map((v,i)=>{
  const diff=v-base[i],sore=distress(i,diff),forgive=(i===8||i===11)&&sore&&profile?1+(profile[4]-50)*.009:1;
  const rate=pace*(sore?healing:1)*forgive;
  return Math.round(base[i]+diff*Math.exp(-h*rate/psycheRecoveryHours[i]))
 });
 const alone=Math.max(0,time-(p.lastContact??p.at)-5);
 if(alone){
  const need=profile?1+(profile[7]-50)*.006+(profile[3]-50)*.004:1;
  res[3]=maxMin(res[3]+Math.round(Math.min(alone,h)*(.48+p.traits[0]/68)*need/Math.sqrt(healing)))
 }
 return res
}
function innerCast(l){
 if(l.fact43)return [];
 const ids=[l.a,l.b];
 if(l.ensemble&&l.crowd)ids.push(...l.crowd.split(','));
 if(!l.kind&&!l.arc&&!l.sealed)ids.push(l.c,l.ear,...(l.crowd||'').split(','));
 return [...new Set(ids.filter(Boolean))]
}
function eventCode(l,id){
 if(l.ensemble)return ensembleCode(l,id);
 const cause=l.shifts?.find(row=>row[0]===id&&['saw','heard','clarified','crisis'].includes(row[2]))?.[2];
 if(cause==='saw'||cause==='heard')return 'envy';
 if(cause)return cause;
 return l.kind||l.tag||'calm'
}
function positiveBeat(l){
 if(l.outcome)return l.outcome==='warm';
 if(l.stage)return !['missed','blocked'].includes(l.stage);
 return l.delta>=0&&!['不悦','戒备','失落','尴尬','紧张','迟疑'].includes(l.moodA)
}
// New dimensions describe a person's own reaction, never the intent of a
// missing participant. Inputs are event metadata, visible roles and traits;
// no clue truth, diary text, author-only notes or future scenes are read.
//      期待 好奇 愤怒 恐惧 悲伤 委屈 | 归属 理解 掌控 希望 表达 行动
function nuanceEffect(l,id,code){
 const first=l.a===id,warm=l.ensemble?ensembleWarm(l,id):positiveBeat(l);
 if(code==='fragment')return [0,12,0,3,0,0, 0,0,-2,0,2,1];
 if(code==='envy')return [-7,4,7,2,10,15, -11,-8,-3,-6,-6,-3];
 if(!l.ensemble&&!first&&id!==l.b)return warm?[2,3,0,-1,-1,0, 2,0,0,1,1,0]:
  l.tag==='risk'?[0,3,0,8,1,0, 0,0,-2,0,0,1]:[0,4,0,2,1,0, 0,0,-1,0,0,0];
 if(l.weave==='line'){
  // At the choice the keeper answers first and the investigator listens.
  if(l.beat==='choice'){
   switch(l.decision){
    case 'tell':return first?[3,-2,-3,-8,-2,-3, 3,9,7,7,11,3]:[4,-17,-5,-5,-2,-7, 3,11,12,5,6,8];
    case 'hide':return first?[-1,1,0,9,2,0, -2,-4,2,-3,-10,0]:[-5,9,3,3,4,6, -2,-6,-6,-4,-2,2];
    case 'leave':return first?[-2,0,4,4,2,0, -3,-3,4,-2,-12,1]:[-11,4,9,2,8,12, -6,-10,-7,-6,-9,-5];
    case 'ask':return first?[2,8,0,2,0,0, 0,0,4,1,6,2]:[0,7,1,3,0,1, 0,-2,-3,0,3,3]
   }
  }
  switch(l.beat){
   case 'seed':return [8,21,0,3,0,0, 0,0,-3,2,2,8];
   case 'seek':return [4,9,0,1,0,0, 0,0,5,3,1,5];
   case 'accident':return first?[-1,0,0,6,0,0, 0,-2,-6,0,-7,0]:[1,16,0,2,0,0, 0,0,-1,1,3,3];
   case 'join':case 'cross':return [6,10,0,-2,0,0, 5,6,5,5,8,8];
   case 'challenge':return first?[6,8,3,3,0,0, 0,0,2,0,8,3]:[-3,2,1,10,0,2, -1,-3,-5,-2,-6,0];
   case 'reveal':return [-1,-19,-5,-7,-1,-3, 0,0,12,5,6,6]
  }
 }
 if(l.weave==='reflection')return ({
  journal:[0,0,-3,-2,-4,-5, 0,0,5,4,9,1],probe:[2,-6,0,0,0,0, 0,0,8,1,-2,6],
  walk:[0,-2,-7,-4,-3,-2, 0,0,4,3,0,5],plan:[4,0,-2,-3,-2,0, 0,0,11,7,0,9]
 })[l.tide];
 if(l.impulse==='reset'&&first)return [4,0,-2,-1,0,0, 0,warm?6:-2,10,4,5,8];
 if(l.impulse==='tellMore'&&first&&warm)return [4,0,-4,-3,-5,-7, 6,14,5,5,11,1];
 if(l.commerce46==='buy')return [3,-3,-1,-1,0,0, 0,0,3,2,0,2];
 if(l.weave==='item'&&l.tag==='risk'&&!l.b)return [-4,2,2,10,11,0, 0,0,-9,-5,-2,3];
 if(l.weave==='goal'&&!l.b)return [6,4,0,0,0,0, 0,0,4,3,0,5];
 if(l.motive==='envy'&&first&&!warm)return [-5,1,9,1,8,14, -7,-8,-3,-4,-5,-2];
 if(l.impulse==='apology'&&warm)return first?[6,0,-5,-6,-5,-3, 4,8,6,8,6,2]:[5,0,-10,-3,-6,-12, 5,10,4,7,5,1];
 if(l.impulse==='pause'&&first)return [0,-1,-6,-3,-2,0, 0,0,5,1,-4,-5];
 if(l.yearKind==='birthday'&&warm&&!first)return [6,2,0,-3,-6,-5, 12,15,2,8,9,3];
 switch(code){
  case 'vow':return first?[12,2,0,2,0,0, 2,1,4,5,2,6]:[21,4,0,-2,0,-2, 4,6,1,7,4,2];
  case 'kept':return first?[2,-1,0,-7,-4,-2, 4,6,11,8,6,8]:[3,-2,-4,-6,-6,-8, 9,12,4,10,9,6];
  case 'missed':return first?[-10,0,1,8,10,0, -3,-4,-13,-7,-5,-6]:[-23,4,12,3,17,24, -9,-15,-7,-12,-10,-6];
  case 'mended':return first?[6,0,-4,-8,-7,-2, 6,7,12,9,6,7]:[9,-2,-10,-2,-9,-14, 6,11,3,8,8,4];
  case 'set':return [16,5,0,1,0,0, 0,0,6,9,0,12];
  case 'blocked':return [-9,3,8,4,6,1, 0,0,-13,-11,-3,-10];
  case 'step':return [9,3,-4,-4,-4,-2, 0,0,13,12,6,13];
  case 'aid':return first?[8,4,0,-4,-3,-1, 7,10,6,9,8,7]:[5,7,0,0,0,0, 6,3,4,4,3,8];
  case 'share':return [6,4,0,-3,-3,-2, 7,8,3,7,10,6];
  case 'confide':return first?[4,0,0,-4,-4,-5, 5,11,4,4,9,1]:[1,7,0,3,0,0, 6,1,2,0,-2,3];
  case 'guard':return first?[1,0,0,-3,0,0, 3,3,5,2,0,3]:[6,0,0,-9,-4,-4, 8,13,4,8,9,4];
  case 'pass':case 'distort':return first?[0,1,0,1,0,0, 0,0,0,0,2,0]:[2,12,0,4,0,0, 0,0,-3,0,4,2];
  case 'correct':case 'verify':case 'clarified':return [4,-8,-7,-6,-4,-9, 4,8,8,5,6,3];
  case 'reckon':return [2,4,1,5,0,1, 0,-1,-1,0,4,0];
  case 'crisis':return [3,1,-6,3,-3,-5, 8,8,6,6,4,10];
  case 'risk':return warm?[5,3,-2,4,0,0, 4,2,8,6,4,10]:[-6,1,2,23,5,1, -2,-2,-14,-6,-6,-8];
  case 'conflict':return warm?[3,1,-12,-5,-4,-11, 6,10,4,6,7,4]:
   first?[-6,1,18,2,5,8, -5,-11,-3,-6,3,0]:[-6,0,12,5,7,16, -6,-13,-6,-5,-7,-2];
  case 'care':return warm?(first?[4,0,-1,-2,-2,-1, 4,3,2,3,4,2]:[5,0,-4,-6,-5,-6, 8,11,3,5,7,3]):
   [-6,0,2,0,6,8, -5,-7,-2,-3,-5,-2];
  case 'bond':return warm?[7,2,-3,-4,-4,-5, 8,8,1,6,8,5]:[-9,0,4,3,9,11, -7,-9,-3,-6,-8,-3];
  case 'mystery':return warm?[5,14,0,1,0,0, 0,0,2,3,2,7]:[0,8,1,9,0,0, 0,-2,-6,-2,-3,1];
  default:return warm?[2,2,-2,-2,-2,-2, 2,2,1,2,2,1]:[-3,1,1,2,2,3, -2,-3,-2,-2,-2,-2]
 }
}
// Sliders modulate an existing event consequence. Zero still means that the
// incident said nothing about this state. No new information changes hands.
function temperImpact(p,l,id,code){
 if(!p?.temper)return null;
 const [sensitivity,,expression,attachment,forgive,protect,empathy,need,compete,possess]=p.temper.map(n=>(n-50)/50);
 const intensity=p.mode37==='light'?.64:p.mode37==='deep'?1.19:1;
 const weight=Array(18).fill(1+.27*sensitivity);
 const add=(indices,x)=>{for(const i of indices)weight[i]+=x};
 const watcher=l.a!==id&&l.b!==id;
 if(watcher&&code!=='fragment'&&code!=='envy')add([0,1,2,6,9,10,12],.44*empathy);
 if(code==='envy'||l.motive==='envy'&&id===l.a)add([0,1,2,3,8,10,11,12,13],.45*possess);
 if(['risk','mystery','conflict','distort','fragment','missed','reckon'].includes(code))add([1,2,9],.32*protect);
 if(['kept','missed','bond','guard','vow','confide','care','mended'].includes(code)){
  add([0,2,3,6,10,11,12],.24*attachment);
  add([0,3,12,13],.21*need)
 }
 if(['aid','care','guard','confide','missed','crisis'].includes(code))add([0,5,10],.27*empathy);
 if(['step','blocked','conflict','share'].includes(code))add([1,4,8,14,17],.35*compete);
 if(code==='mended'||code==='clarified'||code==='correct'||l.impulse==='apology'&&positiveBeat(l))add([2,8,11,13],.32*forgive);
 return (i,n)=>{
  const factor=i===16?.33*expression*Math.sign(n):0;
  return maxMin(weight[i]+factor,.36,1.75)*(distress(i,n)?intensity:1)
 }
}
function nuanceAfter(l,id,code,t,before,adjust){
 const impacts=nuanceEffect(l,id,code);
 // A forthright person may become more expressive after an argument. A
 // reserved person can still be hurt even as their wish to speak recedes.
 if(code==='conflict'&&!(l.ensemble?ensembleWarm(l,id):positiveBeat(l))&&!l.weave&&(l.ensemble||id===l.a||id===l.b)){
  impacts[10]=Math.round((t[3]+t[8]-100)*.16)+(id===l.a?2:-2)
 }
 const sensitivity=[
  .76+t[6]*.0048,.81+t[1]*.0038,.95+(t[2]-t[5])*.0048,1.47-(t[2]+t[5])*.0047,
  1.4-(t[1]+t[5])*.004,1.4-(t[8]+t[5])*.004,.76+t[0]*.0048,1.25-t[8]*.005,
  .72+t[9]*.0056,.75+t[4]*.005,1+(t[3]+t[8]-100)*Math.sign(impacts[10])*.004,
  .72+(t[4]+t[2])*.0028
 ];
 return impacts.map((n,j)=>{
  const v=before[j+6],room=n>0?100-v:v;
  return maxMin(v+Math.round(n*sensitivity[j]*(adjust?adjust(j+6,n):1)*Math.min(1,room/20)))
 })
}
// Keep the V3.6 six-element arrays on disk. Old versions ignore the
// optional extra column. Runtime calculations always have 18 values.
function storeMindRow({after,delta,...row}){
 return {...row,after:after.slice(0,6),delta:delta.slice(0,6),nuance:after.slice(6).concat(delta.slice(6))}
}
function readMindRow(p,l,id,stored){
 const {after,delta,nuance,...row}=stored;
 if(nuance)return {...row,after:after.concat(nuance.slice(0,12)),delta:delta.concat(nuance.slice(12))};
 if(after.length===18)return stored;
 // Recover only the missing columns of an earlier entry. Never reroll
 // its text, original six readings, or recorded personality growth.
 const before=recoverInner(p,l.time,true);
 const extra=nuanceAfter(l,id,stored.code,p.traits,before);
 return {...row,after:after.concat(extra),delta:delta.concat(extra.map((v,i)=>v-before[i+6]))}
}
// Each list follows the original six labels. In a broken promise only the person
// who made it carries the guilt; the person who waited loses a sense of safety.
function innerResponse(l,id,code,t,m,p){
 const adjust=temperImpact(p,l,id,code);
 const first=id===l.a,watching=!l.ensemble&&!first&&l.b!==id,warm=l.ensemble?ensembleWarm(l,id):positiveBeat(l);
 const response={
  vow:first?['郑重',2,4,1,-2,1,0]:['期待',6,0,3,-4,1,0],
  kept:first?['踏实',9,-7,4,-4,7,-10]:['安心',13,-8,12,-7,3,0],
  missed:first?['愧疚',-9,14,-4,3,-6,23]:['失望',-16,13,-14,11,-4,0],
  mended:first?['释然',9,-9,4,-5,5,-16]:['欣慰',8,-5,7,-5,3,0],
  set:['期待',5,3,0,-1,4,0],blocked:['挫败',-7,13,-4,4,-9,0],
  step:['振奋',12,-11,4,-2,12,-2],aid:first?['感激',8,-8,8,-9,5,0]:['欣慰',6,-2,4,-6,6,-2],
  share:first?['雀跃',9,-4,5,-9,6,0]:['欣慰',8,-3,5,-7,4,0],
  confide:first?['忐忑',4,-5,5,-9,2,0]:['郑重',5,3,4,-5,4,0],
  guard:first?['坚定',4,-2,3,-3,5,-3]:['安心',10,-10,12,-6,3,0],
  pass:first?['迟疑',0,1,0,0,0,0]:['好奇',0,3,-1,0,0,0],
  distort:first?['平静',0,0,0,0,0,0]:['疑惑',-4,7,-5,2,-2,0],
  verify:first?['释然',5,-7,5,-3,3,0]:['郑重',2,0,2,-1,2,0],
  correct:first?['释然',4,-5,4,-3,3,-6]:['释然',5,-6,6,-3,2,0],
  reckon:first?['不安',-1,4,1,0,2,1]:['局促',-2,5,0,1,-1,5],
  envy:['失落',-9,7,-6,10,-4,0],clarified:['释然',7,-7,5,-6,4,-1],
  crisis:['动容',9,-4,11,-5,6,-1],
  conflict:warm?['释然',4,-5,4,-2,3,0]:['恼火',-9,15,-7,5,-2,first?3:1],
  care:warm?(first?['满足',6,-4,3,-4,4,-2]:['温暖',10,-9,8,-10,5,-1]):['失落',-5,5,-3,6,-3,0],
  bond:warm?['欣喜',8,-5,6,-8,3,0]:['失落',-8,6,-4,8,-4,0],
  risk:warm?['振奋',6,4,7,-5,9,0]:['害怕',-7,17,-12,4,-6,1],
  mystery:warm?['好奇',4,2,1,-2,3,0]:['警惕',-3,8,-6,1,-1,0],
  calm:warm?['愉快',5,-5,3,-4,1,0]:['尴尬',-4,4,-2,3,-2,0],
  recur:warm?['释然',6,-3,4,-4,2,0]:['犹豫',-4,5,-4,3,-2,0]
 };
 let [feeling,...effect]=response[code]||response.calm;
 if(watching&&code!=='envy'){
  feeling=warm?'愉快':l.tag==='risk'?'紧张':'疑惑';
  effect=warm?[3,-1,1,-2,0,0]:[-2,3,-1,0,0,0]
 }
 if(l.motive==='love'&&first)feeling=warm?'心动':'失落';
 if(l.motive==='doubt'&&first)feeling=warm?'释然':'警惕';
 if(l.motive==='envy'&&first)feeling=warm?'宽慰':'委屈';
 if(l.weave==='reflection'&&first){
  [feeling,...effect]=({walk:['释然',2,-13,2,0,0,0],journal:['平静',2,-7,2,0,2,0],plan:['坚定',2,-6,2,0,6,0],probe:['好奇',2,1,1,0,3,0]})[l.tide]
 }
 if(['apology','gift'].includes(l.impulse)&&first){effect[5]=warm?-14:-3;feeling=warm?'释然':'忐忑'}
 if(l.impulse==='pause'&&first){effect[1]=-13;feeling='疲惫'}
 if(l.impulse==='company'&&first&&warm){effect[3]=-14;feeling='踏实'}
 if(l.impulse==='notice'&&!first&&!watching&&warm){effect[1]=-12;effect[3]=-9;feeling='温暖'}
 const after=effect.map((n,i)=>{
  const strength=[1.23-t[1]*.004,1.36-t[5]*.007,1.16-t[7]*.003, .78+t[0]*.004,1.23-t[4]*.004,.73+t[10]*.005][i];
  const room=n>0?100-m[i]:m[i];
  const threshold=[40,25,43,31,46,24][i];
  const major=['kept','missed','guard','step','crisis','confide','mended'].includes(code);
  const taper=Math.min(1,Math.pow(room/(major?threshold*.65:threshold),1.35));
  return maxMin(m[i]+Math.round(n*strength*taper*(adjust?adjust(i,n):1)))
 });
 if(!warm&&after[1]>=70&&code==='conflict'&&t[5]<55)feeling='愤怒';
 if(!warm&&after[2]<25&&code==='mystery')feeling='不安';
 if(code==='bond'&&warm&&after[3]>50)feeling='留恋';
 after.push(...nuanceAfter(l,id,code,t,m,adjust));
 return {feeling,after}
}
function faceFor(l,id,feeling,t,after,n,temper){
 const expression=temper?(temper[2]-50)*.66-(temper[5]-50)*.16:0;
 const guarded=expression+t[8]*.55+t[3]*.23+t[0]*.12+(100-t[1])*.1;
 const bleak=/失落|恼火|失望|愧疚|挫败|害怕|疲惫|尴尬|警惕|不安|委屈|疑惑|忐忑|局促|犹豫|愤怒|心动|留恋/.test(feeling);
 const mask=bleak&&guarded+Math.min(16,Math.max(0,after[1]-55)*.44)<51+(n%3-1)*5;
 if(mask){
  const face=t[6]>=63?'微笑':t[0]>=65?'玩笑':t[9]>70?'冷淡':t[5]>=60?'平静':n%2?'沉默':'平静';
  return {surface:face,masked:true}
 }
 const faces={
  挫败:'低落',局促:'局促',疑惑:'皱眉',恼火:'愠怒',失望:'低落',失落:'低落',害怕:'紧张',愤怒:'愠怒',愧疚:'局促',尴尬:'局促',犹豫:'迟疑',忐忑:'紧张',不安:'紧张',委屈:'低落',警惕:'皱眉',疲惫:'沉默',留恋:'微笑',心动:'微笑',
  期待:'微笑',雀跃:'雀跃',满足:'放松',平静:'平静',好奇:'好奇',感激:'微笑',温暖:'微笑',宽慰:'放松',释然:'放松',踏实:'坦然',坚定:'认真',郑重:'认真',动容:'沉默',安心:'放松',振奋:'雀跃',紧张:'紧张',欣慰:'微笑',愉快:'微笑',欣喜:'雀跃'
 };
 return {surface:faces[feeling]||'平静',masked:false}
}
// Accumulate evidence across separate experiences. Shared direction does not
// imply identical growth. A single major event can move only free-growth OCs.
function growthSignal(l,id,code){
 const first=l.a===id;
 if(!l.ensemble&&!first&&id!==l.b&&code!=='envy')return;
 switch(code){
  case 'kept':return first?[4,2,'说到做到，开始更相信自己的能力']:[7,2,'等到承诺兑现，愿意再多信任一点'];
  case 'missed':return first?[11,-3,'失约后开始重新考虑自己的做法']:[7,-4,'等来的承诺落空，变得更谨慎'];
  case 'mended':return first?[3,2,'主动补过，学着正面回应']:[7,1,'看到补救，稍稍放下戒心'];
  case 'blocked':return [4,-2,'心愿屡受阻碍，开始怀疑自己'];
  case 'step':return [4,3,'亲手解决难题，变得更有底气'];
  case 'confide':return first?[8,2,'说出难言之事，慢慢学会坦率']:[10,1,'接住托付，更愿意照顾他人'];
  case 'guard':return first?[10,2,'守住别人的秘密，更愿意为人着想']:[7,3,'秘密得到保护，放下些许防备'];
  case 'aid':return first?[0,2,'试着开口求助，更愿意与人来往']:[10,2,'伸手相助后，更愿意为人着想'];
  case 'share':return [6,2,'分享喜讯时，开始主动回应别人的热情'];
  case 'envy':return [5,-1,'在意他人的亲近，心思变得敏感'];
  case 'clarified':case 'verify':return [2,-1,'核对了消息，学会先确认再行动'];
  case 'correct':return [3,1,'说清误会，愿意把话讲得更直接'];
  case 'crisis':return [11,-4,'和有分歧的人并肩应险，学会变通'];
  case 'conflict':return (l.ensemble?ensembleWarm(l,id):positiveBeat(l))?[11,-2,'化解分歧，愿意换一种做法']:[9,2,'争论没有结果，更想自己做决定'];
  case 'care':return (l.ensemble?ensembleWarm(l,id):positiveBeat(l))?[6,2,'在照应中学着待人热情']:[8,-1,'好意落空，开始收起想说的话'];
  case 'bond':return (l.ensemble?ensembleWarm(l,id):positiveBeat(l))?[8,2,'心意得到回应，逐渐愿意表达']:[0,-2,'试着靠近却没能如愿，开始退缩'];
  case 'risk':return (l.ensemble?ensembleWarm(l,id):positiveBeat(l))?[5,3,'共同渡过险情，应变时更加沉稳']:[2,-3,'遇险后学会三思而行'];
  case 'mystery':return (l.ensemble?ensembleWarm(l,id):positiveBeat(l))?[1,1,'仔细推敲带来了发现，更重视分析']:[7,-1,'疑点难解，对别人的说法多了一分保留'];
  case 'calm':return (l.ensemble?ensembleWarm(l,id):positiveBeat(l))?[0,1,'平常的小事也能让人慢慢熟络']:[0,-1,'交谈时屡有尴尬，开始习惯独处']
 }
}
function advanceNature(p,l,id,code,stored){
 const signal=growthSignal(l,id,code);
 if(!signal||p.mode==='固定型'||p.pins.has(signal[0]))return;
 const [index,weight,reason]=signal;
 const free=p.mode==='自由成长型',limit=free?38:15,threshold=free?4:7;
 let balance=p.evidence[index]+weight;
 p.evidence[index]=balance;
 if(stored&&!stored.step)return;
 if(!stored&&Math.abs(balance)<threshold&&!(free&&Math.abs(weight)>=3))return;
 p.evidence[index]=0;
 const change=stored?stored.step:Math.sign(balance)*(free?Math.abs(weight)>=3?5:3:2);
 const original=p.initial[index],prev=p.traits[index],next=maxMin(prev+change,Math.max(0,original-limit),Math.min(100,original+limit));
 if(prev===next)return;
 p.traits[index]=next;
 p.growth.push({l,index,reason,step:next-prev,prev,next});
 return next-prev
}
function noteFrom(p,l,id){
 if(l.ear===id){
  const prior=recoverInner(p,l.time),adjust=temperImpact(p,l,id,'fragment');
  const after=prior.slice(0,6).concat(nuanceAfter(l,id,'fragment',p.traits,prior,adjust));
  after[1]=maxMin(after[1]+Math.round(adjust?2*adjust(1,2):2));
  return {id,code:'fragment',feeling:'疑惑',surface:'迟疑',masked:false,gesture:getLabel(id)+'侧了侧头，脚步渐渐放慢。',thought:l.fragment+'还是等有机会问清楚再说吧。',after,delta:after.map((n,i)=>n-prior[i])}
 }
 const previous=recoverInner(p,l.time),code=eventCode(l,id);
 const ordinal=p.counts.get(code)||0;
 const {after,feeling}=innerResponse(l,id,code,p.traits,previous,p);
 const {masked,surface}=faceFor(l,id,feeling,p.traits,after,ordinal,p.temper);
 const {thought,gesture}=innerVoice({l,id,traits:p.traits,mind:after,feeling,surface,code,masked,ordinal});
 return {id,code,feeling,masked,surface,thought,gesture,after,delta:after.map((v,i)=>v-previous[i])}
}
function addInner(db,l,r){
 const notes=[];
 for(const id of innerCast(l)){
  const c=who(id);if(!c)continue;
  const p=db.people.get(id)||newInner(c,r);
  const stored=l.inner?.find(e=>e.id===id);
  const row=stored?readMindRow(p,l,id,stored):noteFrom(p,l,id);
  if(!stored)row.temper=p.temper.join(',');
  const step=advanceNature(p,l,id,row.code,stored);
  if(!stored&&step)row.step=step;
  p.counts.set(row.code,(p.counts.get(row.code)||0)+1);
  p.mind=row.after;p.at=l.time;
  if(p.lastContact===null||(l.b&&(id===l.a||id===l.b)&&!['distort','pass','missed','vow','envy'].includes(row.code)&&positiveBeat(l)))p.lastContact=l.time;
  p.history.push({...row,l});
  if(typeof indexHurt==='function')indexHurt(r,p,l,p.history.at(-1));
  db.people.set(id,p);
  notes.push(row)
 }
 db.events.set(l.id,notes)
}
function innerIndex(r){
 const mode37=mindProfileMode(r);
 let db=mindCache.get(r);
 if(db&&db.mode37!==mode37)db=null;
 if(db&&db.latest===r.log[0]?.id&&db.size===r.log.length)return db;
 let add=r.log.length-(db?.size||0);
 if(!db||add<=0||r.log[add]?.id!==db.latest){
  db={mode37,people:new Map(),events:new Map()};add=r.log.length
 }
 for(let i=add-1;i>=0;i--)addInner(db,r.log[i],r);
 db.size=r.log.length;db.latest=r.log[0]?.id;mindCache.set(r,db);
 return db
}
function psyche(r,id){
 const c=who(id);
 if(!c)return;
 const p=(r&&innerIndex(r).people.get(id))||newInner(c,r);
 const t=r?.time??0;
 const mind=bodyMind39(r,id,recoverInner(p,t));
 return {...p,mind,traits:[...p.traits],last:p.history.at(-1)}
}
function validInnerRows(l,id){
 if(!('inner' in l))return true;
 if((l.crowd&&typeof l.crowd!=='string')||!Array.isArray(l.inner)||new Set(l.inner.map(x=>x?.id)).size!==l.inner.length)return false;
 const ids=innerCast(l);
 const six=(a,min)=>Array.isArray(a)&&a.length===6&&a.every(n=>Number.isInteger(n)&&n>=min&&n<=100);
 const extras=a=>Array.isArray(a)&&a.length===24&&a.every((v,i)=>Number.isInteger(v)&&v>=(i<12?0:-100)&&v<=100&&
  (i<12||(a[i-12]-v>=0&&a[i-12]-v<=100)));
 return l.inner.every(o=>o&&id(o.id)&&ids.includes(o.id)&&innerCodes.includes(o.code)&&typeof o.masked==='boolean'&&
  ['feeling','surface','thought','gesture'].every(k=>typeof o[k]==='string')&&six(o.after,0)&&six(o.delta,-100)&&
  (o.nuance===undefined||extras(o.nuance))&&
  (o.temper===undefined||validTemper({temper:o.temper}))&&
  (o.step===undefined||(Number.isInteger(o.step)&&Math.abs(o.step)<=10)))
}
