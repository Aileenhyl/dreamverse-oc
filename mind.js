'use strict';
// The archived character supplies the baseline. The journal records each
// participant's reaction once; two rooms sharing a character never share a mind.
const psycheKeys=['幸福感','压力','安全感','孤独感','自信心','愧疚感'];
const psycheColors=['#f9c592','#eb93ae','#83dacb','#9eaef1','#cfacf9','#bbbad7'];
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
 return [Math.round(49+t[6]*.12),Math.round(26-t[5]*.16),Math.round(39+t[7]*.29),Math.round(13+t[0]*.17),Math.round(17+t[4]*.66),2]
}
function newInner(c){
 const traits=baseTraits(c);
 return {initial:[...traits],traits,mind:defaultMind(traits),at:null,lastContact:null,history:[],growth:[],counts:new Map(),evidence:Array(12).fill(0),pins:pinnedTraits(c),mode:growthMode(c)}
}
function recoverInner(p,time){
 const h=Math.max(0,time-(p.at??time));
 if(!h)return [...p.mind];
 const base=defaultMind(p.traits);
 // Stress fades faster than guilt. Long stretches without company can
 // leave a sociable person wanting to find someone, even after a good day.
 const res=p.mind.map((v,i)=>Math.round(base[i]+(v-base[i])*Math.exp(-h/[19,24,32,21,31,54][i])));
 const alone=Math.max(0,time-(p.lastContact??p.at)-5);
 if(alone)res[3]=maxMin(res[3]+Math.round(Math.min(alone,h)*(.48+p.traits[0]/68)));
 return res
}
function innerCast(l){
 const ids=[l.a,l.b];
 if(!l.kind&&!l.arc&&!l.sealed)ids.push(l.c,l.ear,...(l.crowd||'').split(','));
 return [...new Set(ids.filter(Boolean))]
}
function eventCode(l,id){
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
// Each list follows the six labels above. In a broken promise only the person
// who made it carries the guilt; the person who waited loses a sense of safety.
function innerResponse(l,id,code,t,m){
 const first=id===l.a,watching=!first&&l.b!==id,warm=positiveBeat(l);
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
 if(l.impulse==='apology'&&first){effect[5]=warm?-14:-3;feeling=warm?'释然':'忐忑'}
 if(l.impulse==='pause'&&first){effect[1]=-13;feeling='疲惫'}
 if(l.impulse==='company'&&first&&warm){effect[3]=-14;feeling='踏实'}
 if(l.impulse==='notice'&&!first&&!watching&&warm){effect[1]=-12;effect[3]=-9;feeling='温暖'}
 const after=effect.map((n,i)=>{
  const strength=[1.23-t[1]*.004,1.36-t[5]*.007,1.16-t[7]*.003, .78+t[0]*.004,1.23-t[4]*.004,.73+t[10]*.005][i];
  const room=n>0?100-m[i]:m[i];
  const threshold=[40,25,43,31,46,24][i];
  const major=['kept','missed','guard','step','crisis','confide','mended'].includes(code);
  const taper=Math.min(1,Math.pow(room/(major?threshold*.65:threshold),1.35));
  return maxMin(m[i]+Math.round(n*strength*taper))
 });
 if(!warm&&after[1]>=70&&code==='conflict'&&t[5]<55)feeling='愤怒';
 if(!warm&&after[2]<25&&code==='mystery')feeling='不安';
 if(code==='bond'&&warm&&after[3]>50)feeling='留恋';
 return {feeling,after}
}
function faceFor(l,id,feeling,t,after,n){
 const guarded=t[8]*.55+t[3]*.23+t[0]*.12+(100-t[1])*.1;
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
 if(!first&&id!==l.b&&code!=='envy')return;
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
  case 'conflict':return positiveBeat(l)?[11,-2,'化解分歧，愿意换一种做法']:[9,2,'争论没有结果，更想自己做决定'];
  case 'care':return positiveBeat(l)?[6,2,'在照应中学着待人热情']:[8,-1,'好意落空，开始收起想说的话'];
  case 'bond':return positiveBeat(l)?[8,2,'心意得到回应，逐渐愿意表达']:[0,-2,'试着靠近却没能如愿，开始退缩'];
  case 'risk':return positiveBeat(l)?[5,3,'共同渡过险情，应变时更加沉稳']:[2,-3,'遇险后学会三思而行'];
  case 'mystery':return positiveBeat(l)?[1,1,'仔细推敲带来了发现，更重视分析']:[7,-1,'疑点难解，对别人的说法多了一分保留'];
  case 'calm':return positiveBeat(l)?[0,1,'平常的小事也能让人慢慢熟络']:[0,-1,'交谈时屡有尴尬，开始习惯独处']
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
  const prior=recoverInner(p,l.time),after=[...prior];after[1]=maxMin(after[1]+2);
  return {id,code:'fragment',feeling:'疑惑',surface:'迟疑',masked:false,gesture:getLabel(id)+'侧了侧头，脚步渐渐放慢。',thought:l.fragment+'还是等有机会问清楚再说吧。',after,delta:after.map((n,i)=>n-prior[i])}
 }
 const previous=recoverInner(p,l.time),code=eventCode(l,id);
 const ordinal=p.counts.get(code)||0;
 const {after,feeling}=innerResponse(l,id,code,p.traits,previous);
 const {masked,surface}=faceFor(l,id,feeling,p.traits,after,ordinal);
 const {thought,gesture}=innerVoice({l,id,traits:p.traits,mind:after,feeling,surface,code,masked,ordinal});
 return {id,code,feeling,masked,surface,thought,gesture,after,delta:after.map((v,i)=>v-previous[i])}
}
function addInner(db,l){
 const notes=[];
 for(const id of innerCast(l)){
  const c=who(id);if(!c)continue;
  const p=db.people.get(id)||newInner(c);
  const stored=l.inner?.find(e=>e.id===id);
  const row=stored||noteFrom(p,l,id);
  const step=advanceNature(p,l,id,row.code,stored);
  if(!stored&&step)row.step=step;
  p.counts.set(row.code,(p.counts.get(row.code)||0)+1);
  p.mind=row.after;p.at=l.time;
  if(p.lastContact===null||(l.b&&(id===l.a||id===l.b)&&!['distort','pass','missed','vow','envy'].includes(row.code)&&positiveBeat(l)))p.lastContact=l.time;
  p.history.push({...row,l});
  db.people.set(id,p);
  notes.push(row)
 }
 db.events.set(l.id,notes)
}
function innerIndex(r){
 let db=mindCache.get(r);
 if(db&&db.latest===r.log[0]?.id&&db.size===r.log.length)return db;
 let add=r.log.length-(db?.size||0);
 if(!db||add<=0||r.log[add]?.id!==db.latest){
  db={people:new Map(),events:new Map()};add=r.log.length
 }
 for(let i=add-1;i>=0;i--)addInner(db,r.log[i]);
 db.size=r.log.length;db.latest=r.log[0]?.id;mindCache.set(r,db);
 return db
}
function psyche(r,id){
 const c=who(id);
 if(!c)return;
 const p=(r&&innerIndex(r).people.get(id))||newInner(c);
 const t=r?.time??0;
 const mind=recoverInner(p,t);
 return {...p,mind,traits:[...p.traits],last:p.history.at(-1)}
}
function validInnerRows(l,id){
 if(!('inner' in l))return true;
 if((l.crowd&&typeof l.crowd!=='string')||!Array.isArray(l.inner)||new Set(l.inner.map(x=>x?.id)).size!==l.inner.length)return false;
 const ids=innerCast(l);
 const six=(a,min)=>Array.isArray(a)&&a.length===6&&a.every(n=>Number.isInteger(n)&&n>=min&&n<=100);
 return l.inner.every(o=>o&&id(o.id)&&ids.includes(o.id)&&innerCodes.includes(o.code)&&typeof o.masked==='boolean'&&
  ['feeling','surface','thought','gesture'].every(k=>typeof o[k]==='string')&&six(o.after,0)&&six(o.delta,-100)&&
  (o.step===undefined||(Number.isInteger(o.step)&&Math.abs(o.step)<=10)))
}
