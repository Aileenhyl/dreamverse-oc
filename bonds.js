'use strict';
// Directed feelings.  The original graph is a starting point, never an output of a simulation.
const heartNames={like:'好感',trust:'信任',close:'亲密',need:'依赖',love:'爱慕',respect:'敬佩',envy:'嫉妒',hate:'敌意'};
const heartKeys=Object.keys(heartNames);
const bondRates={'慢热':.55,'自然':1,'快速':1.6,'戏剧化':2.5};
const bondRules={free:'自由发展',friends:'仅限友情',kin:'亲属',rival:'宿敌'};
const hideFeelings=()=>w?.hideFeelings===true;
const heartRate=r=>Object.hasOwn(bondRates,r?.bondPace)?bondRates[r.bondPace]:1;
const initialEdge=(a,b)=>w.rels.find(e=>e.a===a&&e.b===b);
const limitsOf=o=>String(o?.noFeel||'').split(',').filter(k=>heartKeys.includes(k));
const isOfAge=c=>/^\d+\s*(岁|周岁)?$/.test(String(c?.age||'').trim())&&parseInt(c.age,10)>=18&&(!c.birthYear||ageNumbers(c,null).actual>=18);
function familyBond(e){
 return e?.boundary==='kin'||/亲属|亲人|家人|亲情|家族血亲|血缘|父|母|兄|弟|姐|妹|祖|奶奶|爷爷|叔|舅|姑妈|姑侄|姨|表亲|收养|养子|养女|子女|儿子|女儿|孙子|孙女|堂亲|双胞胎|双生|爸爸|妈妈|爹|娘亲/.test(e?.label||'')
}
function bondLimits(a,b,r){
 const c=who(a),d=who(b),e=initialEdge(a,b),rev=initialEdge(b,a);
 const locks=new Set([...limitsOf(c),...limitsOf(e)]);
 if(w?.family48&&familyConflict48(a,b)||!isOfAge(c)||!isOfAge(d)||[e,rev].some(x=>familyBond(x)||x?.boundary==='friends'||/仅限?友情|纯友谊|师徒/.test(x?.label||'')))locks.add('love');
 if([e,rev].some(x=>x?.boundary==='rival'||x?.label==='宿敌'))for(const k of ['like','close','need','love'])locks.add(k);
 if(r&&!romanceAllowed(r,a,b))locks.add('love');
 return locks
}
function seedBond(e){
 const s=e?.label||'',trust=maxMin(e?.trust??50);
 const f={like:40,trust,close:8,need:0,love:0,respect:22,envy:0,hate:0};
 if(familyBond(e))Object.assign(f,{like:65,close:62,need:20,respect:38});
 else if(/恋人|爱人|伴侣|情侣|夫妻|配偶|热恋|男友|女友|心上人/.test(s))Object.assign(f,{like:80,close:68,need:24,love:70,respect:42});
 else if(/暗恋|单恋|爱慕|喜欢|倾心|心动|钟情/.test(s))Object.assign(f,{like:73,close:24,love:50,respect:45});
 else if(/宿敌|仇|敌对|死敌|憎|敌人/.test(s)||e?.boundary==='rival')Object.assign(f,{like:8,hate:72,respect:25,close:0});
 else if(/对手|竞争|劲敌/.test(s))Object.assign(f,{like:28,hate:34,respect:47,envy:10});
 else if(/戒|怀疑|提防|不信/.test(s))Object.assign(f,{like:24,hate:16,close:3});
 else if(/嫉妒|妒忌/.test(s))Object.assign(f,{envy:44,like:31,respect:37});
 else if(/患难之交/.test(s))Object.assign(f,{like:75,close:61,need:18,respect:54});
 else if(/救命恩人/.test(s))Object.assign(f,{like:69,respect:70,need:31,close:32});
 else if(/精神依靠/.test(s))Object.assign(f,{like:69,close:55,need:60,respect:42});
 else if(/暧昧/.test(s))Object.assign(f,{like:70,close:43,love:34});
 else if(/决裂/.test(s))Object.assign(f,{like:10,hate:53,close:3});
 else if(/同盟|利益伙伴/.test(s))Object.assign(f,{like:54,close:22,respect:46});
 else if(/挚友|知己|生死之交|闺蜜|发小/.test(s))Object.assign(f,{like:78,close:72,need:25,respect:48});
 else if(/依赖|依恋|依靠/.test(s))Object.assign(f,{like:65,close:48,need:58,respect:44});
 else if(/崇拜|敬|师徒|仰慕/.test(s))Object.assign(f,{like:58,close:25,respect:69});
 else if(/熟人|同伴|朋友|好友|旧友|信赖|守护|搭档|信任/.test(s)||e?.boundary==='friends')Object.assign(f,{like:61,close:39,need:12,respect:40});
 else if(/陌生/.test(s))Object.assign(f,{close:0,like:32,respect:16});
 return f
}
function enforceBond(f,a,b){
 for(const k of bondLimits(a,b))f[k]=k==='trust'?maxMin(initialEdge(a,b)?.trust??50):0;
 return f
}
function bondLabel(f){
 if(f.hate>=50&&f.respect>=50)return '亦敌亦敬';
 if(f.hate>=60)return '敌对';
 if(f.envy>=18)return '吃味';
 if(f.trust<=32||f.hate>=40)return '戒备';
 if(f.love>=60)return '倾心';
 if(f.love>=24)return '心动';
 if(f.need>=40)return '依赖';
 if(f.close>=60&&f.trust>=65)return '知心';
 if(f.respect>=50)return '敬佩';
 if(f.close>=44)return '亲近';
 if(f.trust>=72)return '信赖';
 if(f.like>=58)return '友好';
 if(f.trust<44||f.like<28)return '疏离';
 return f.close>=15?'熟悉':'初识'
}
function bondTone(f){
 const label=bondLabel(f);
 if(['亦敌亦敬','敌对','戒备'].includes(label))return 0;
 if(label==='吃味')return 1;
 if(['倾心','心动'].includes(label))return 2;
 if(['知心','亲近','依赖','信赖'].includes(label))return 3;
 if(label==='敬佩')return 4;
 return 5
}
const bondColors=['#fd908f','#efbf7f','#ff99ca','#7ee0d3','#9cbdfd','#b9a8ea'];
function bondStrength(f){return Math.max(f.hate,f.envy,f.love,f.close,f.need,f.respect*.85,Math.abs(f.trust-50)*1.6,Math.abs(f.like-40))}
function trustAfter(r,a,b,delta,important=false){
 const base=trustOf(r,a,b);
 if(!delta||initialEdge(a,b)?.fixedTie||bondLimits(a,b).has('trust'))return base;
 // Small talk alone should not push every friendship to complete trust.
 const ease=delta>0&&!important?maxMin((96-base)/30,0,1):1;
 const amount=Math.max(ease===1?1:0,Math.round(Math.abs(delta)*heartRate(r)*ease));
 return maxMin(base+Math.sign(delta)*amount)
}
// Store the actual changes alongside each event. The replay cache stays local to
// one room and is rebuilt from its journal on reload, including pre-3.2 entries.
const bondBooks=new WeakMap();
function edgeSignature(a,b){const e=initialEdge(a,b);return [e?.boundary,e?.label,e?.trust].join('/')}
const bondKey=(a,b)=>a+','+b;
function bondBook(r){
 let db=bondBooks.get(r);
 if(db&&db.size===r.log.length&&db.last===r.log[0]?.id)return db;
 let n=r.log.length-(db?.size||0);
 if(!db||n<=0||r.log[n]?.id!==db.last){
  db={ties:new Map(),pairs:new Map(),rows:new Map(),facts:new Map(),size:0};n=r.log.length
 }
 for(let i=n-1;i>=0;i--){
  const l=r.log[i],rows=l.shifts||eventShifts(r,db,l,true);
  db.rows.set(l.id,rows);
  if(!l.ref)db.facts.set(l.id,l);
  for(const row of rows){
   const [a,b]=row,key=bondKey(a,b);
   let pair=db.pairs.get(key);
   if(!pair){pair={seed:edgeSignature(a,b),values:seedBond(initialEdge(a,b)),trail:[]};db.pairs.set(key,pair)}
   const f=pair.values;
   heartKeys.forEach((k,j)=>{f[k]=maxMin(f[k]+row[j+3])});
   if((l.reverse||l.kind==='distort')?(a===l.b&&b===l.a):(a===l.a&&b===l.b))f.trust=l.trust;
   pair.trail.push({l,row})
  }
  tieStep(db,l,rows)
 }
 db.size=r.log.length;db.last=r.log[0]?.id;bondBooks.set(r,db);return db
}
function invalidateHearts(){for(const r of w.spaces||[])bondBooks.delete(r)}
function projectedBond(db,a,b){
 const pair=db?.pairs.get(bondKey(a,b));
 if(pair&&pair.seed!==edgeSignature(a,b)){
  pair.values=seedBond(initialEdge(a,b));pair.seed=edgeSignature(a,b);
  for(const {row} of pair.trail)heartKeys.forEach((k,j)=>{pair.values[k]=maxMin(pair.values[k]+row[j+3])})
 }
 const f=initialEdge(a,b)?.fixedTie?null:pair?.values;
 return enforceBond(f?{...f}:seedBond(initialEdge(a,b)),a,b)
}
function feelings(r,a,b){
 const f=projectedBond(r?bondBook(r):null,a,b);
 if(r){
  if(!r.isPast)f.trust=trustOf(r,a,b);
  Object.defineProperty(f,'tie',{value:relationState(r,a,b).label})
 }
 return f
}
function recordEncounter(r,l){
 assignSite(r,l);
 if(typeof stampHurt==='function')stampHurt(r,l);
 stampSocial(r,l);
 l.shifts=eventShifts(r,bondBook(r),l,false).filter(([a,b])=>!initialEdge(a,b)?.fixedTie);
 if(l.ensemble)for(const row of l.shifts)if(!romanceAllowed(r,row[0],row[1]))row[7]=0;
 r.log.unshift(l);
 l.inner=innerIndex(r).events.get(l.id).map(storeMindRow);
 bodyEvent39(r,l);
 noteTurningPoint(r,l);
 return l
}
const bondCauses={
 calm:'一次日常相处',care:'彼此照应',bond:'相处时的回应',risk:'共同应险',mystery:'一起查探',conflict:'意见相左',
 confide:'托付了秘密',guard:'守住了承诺',pass:'私下转述',distort:'只听见了半句话',verify:'当面核实',correct:'更正消息',reckon:'问清了来由',recur:'重提旧事',
 kept:'如约兑现',missed:'空等了一场',mended:'迟来的弥补',aid:'伸手相助',share:'分享了进展',
 saw:'亲眼看见两人亲近',heard:'听说两人走得很近',clarified:'先前的猜测落空',crisis:'危急时放下成见'
};
const heartEvents={
 confide:[{like:3,close:6,need:4},{like:2,close:5,respect:2}],
 guard:[{close:2,respect:2},{like:4,close:5,need:4,respect:5,hate:-3}],
 pass:[{close:1},{respect:1}],distort:[{},{close:-1}],
 verify:[{respect:3,hate:-2},{like:1}],correct:[{like:1},{like:2,respect:3,hate:-3}],
 reckon:[{like:-3,close:-2,hate:3},{respect:2}],kept:[{close:2},{like:5,close:4,need:4,respect:6,hate:-5}],
 missed:[{close:-1},{like:-8,close:-5,need:-4,respect:-6,hate:7,love:-4}],
 mended:[{close:1},{like:3,close:2,respect:3,hate:-4}],
 aid:[{like:3,respect:5,need:5,close:2},{like:2,close:2}],
 share:[{like:3,close:4},{like:3,close:3,respect:4}],
 calm:[{like:2,close:1},{like:1,close:2}],
 care:[{like:2,close:3},{like:5,close:3,need:4,hate:-3}],
 bond:[{like:4,close:4},{like:3,close:4,respect:1}],
 risk:[{like:3,close:3,respect:6,need:3,hate:-6},{like:4,close:2,respect:5,hate:-5}],
 mystery:[{respect:3,close:1},{respect:2,like:2}],
 conflict:[{respect:3,hate:-4,like:2},{respect:4,hate:-3}],
 recur:[{like:2,close:2},{close:2,respect:1}]
};
// Only certain pairs can spontaneously develop a crush. The direction is
// intentional; explicit relationship labels always take precedence.
function affinity(a,b){
 let value=0;
 for(const c of a+'/'+b)value=(value*31+c.codePointAt(0))%1009;
 return value%5===0
}
function eventShifts(r,db,l,legacy){
 if(l.rp39==='invite'||l.mail39&&!l.delta||l.rp39==='talk'&&!l.delta&&!l.accept39)return [];
 if(l.ensemble)return ensembleShifts(r,db,l);
 if(l.tieVerdict)return [[l.a,l.withId,'conflict',0,0,0,0,0,0,0,0]];
 const {a,b}=l;if(!b||a===b||!who(a)||!who(b)||l.stage==='vow')return [];
 const rows=[],rate=legacy?1:heartRate(r),flip=l.reverse||l.kind==='distort';
 const [from,to]=flip?[b,a]:[a,b];
 function write(x,y,reason,drift){
  if(!x||!y||x===y||!who(x)||!who(y))return;
  const f=projectedBond(db,x,y),locked=bondLimits(x,y,legacy?null:r);
  const delta=heartKeys.map(k=>{
   if(k==='trust')return x===from&&y===to?l.delta:0;
   if(locked.has(k)||!drift[k])return 0;
   const v=drift[k],positive=v>0,base=f[k];
   // Approaching an extreme takes a more meaningful encounter.
   const taper=positive?Math.max(.08,1-(base/100)**2):1;
   const traits=who(x).traits;
   const bias=k==='respect'?.75+traits[1]/200:k==='need'?1.24-traits[1]/175:k==='hate'?.72+traits[2]/175:k==='close'?.8+traits[0]/250:1;
   const n=Math.round(Math.abs(v)*rate*taper*bias);
   return maxMin(base+Math.sign(v)*n)-base
  });
  if(delta.some(Boolean))rows.push([x,y,reason,...delta])
 }
 const kind=l.kind||l.tag;
 const warm=l.outcome?l.outcome==='warm':l.delta>=0;
 const pair=heartEvents[kind]||heartEvents.calm;
 const favorable=!l.kind||kind==='recur';
 for(const [i,x,y] of [[0,a,b],[1,b,a]]){
  const f=projectedBond(db,x,y);
  let drift={...pair[i]},reason=kind;
  if(kind==='reckon'&&l.misheard)drift=i?{like:1}:{respect:2,hate:-2};
  if(favorable){
   if(!warm){
    const tough=l.tag==='conflict'||l.tag==='risk';
    drift=i?{like:tough?-4:-2,close:-1,hate:tough?5:1,respect:tough?-2:0}:{like:tough?-6:-3,close:-2,hate:tough?7:2,need:-2,respect:-2,love:-2};
    if(l.motive==='love'&&!i)drift={like:-2,love:-6,close:-1};
   }else{
    if(!l.kind&&l.tag==='risk'&&(f.hate>=25||f.trust<40)){
     reason='crisis';drift.hate=-11;drift.respect=9;drift.like=5
    }
    if(l.motive==='rely'&&!i)drift.need=5;
    if(l.motive==='respect'&&!i)drift.respect=5;
    if(l.motive==='doubt'&&!i)drift.hate=-5;
    if(f.hate>0&&!drift.hate)drift.hate=-2;
   }
  }
  if(f.envy&&((favorable&&warm)||['kept','mended','guard'].includes(kind)))drift.envy=l.motive==='envy'?-14:-4;
  if((kind==='kept'||(!l.kind&&warm&&['care','bond','risk'].includes(l.tag)))&&f.like>=60&&f.trust>=55&&f.hate<20){
   if(f.love>0||f.close>=46&&(r.romance==='choose'&&!legacy||affinity(x,y)&&!initialEdge(x,y)?.label?.includes('友')))drift.love=l.motive==='love'?5:3
  }
  write(x,y,reason,drift)
 }
 // A sealed meeting and an absent observer can never trigger jealousy.
 function witness(observer,root,why){
  if(!root||root.sealed||root.kind||observer===root.a||observer===root.b||!who(observer))return;
  const candidates=[root.a,root.b].filter(who).map(id=>({id,f:projectedBond(db,observer,id)}));
  const importance=f=>Math.max(f.love,f.need,f.close*.64);
  candidates.sort((p,q)=>importance(q.f)-importance(p.f));
  const p=candidates[0];
  if(!p||importance(p.f)<33||p.f.trust<30||p.f.hate>35)return;
  if(why==='heard'&&(!l.claim?.includes(getLabel(p.id))||!l.claim?.includes(getLabel(p.id===root.a?root.b:root.a))))return;
  write(observer,p.id,why,{envy:p.f.love>=35?14:8})
 }
 if(!l.kind&&!l.sealed&&warm&&['bond','care'].includes(l.tag)){
  for(const id of new Set([l.c,...(l.crowd||'').split(',')]))if(id)witness(id,l,'saw')
 }
 if(['pass','distort'].includes(kind)){
  const root=db.facts.get(l.ref);
  const stated=/亲近|亲密|依偎|牵手|约会|告白|喜欢|爱慕|拥抱|相拥|亲昵|表白|心上人|走得很近/.test(l.claim);
  if(stated||(!l.wrong&&root?.outcome==='warm'&&['care','bond'].includes(root.tag)))witness(b,root,'heard')
 }
 if(l.wasWrong&&['verify','correct'].includes(kind)){
  const observer=kind==='verify'?a:b,root=db.facts.get(l.ref);
  const prior=db.rows.get(l.cause)?.find(row=>row[0]===observer&&row[2]==='heard');
  if(prior&&root&&!root.sealed&&who(prior[1]))write(observer,prior[1],'clarified',{envy:-prior[9]/rate})
 }
 return rows
}

function encounterWeight(r,a,b){
 const f=feelings(r,a,b);
 return Math.max(.32,.55+(f.trust+f.like+f.close)/245+f.love/58+f.need/78+f.envy/120-f.hate/165)
}
const motiveNames={quiet:'默默关心',seek:'主动靠近',rely:'寻求依靠',respect:'虚心请教',envy:'在意旁人',love:'试探心意',doubt:'有所保留'};
function heartScene(r,a,b,prev){
 const f=feelings(r,a.id,b.id),pool=[];
 const quiet=a.traits[0]<40||a.traits[3]<30||/内向|寡言|腼腆|含蓄/.test(a.personality);
 if(heartConflict(r)&&f.envy>=14)pool.push('envy','envy');
 if(heartConflict(r)&&(f.trust<38||f.hate>=40))pool.push('doubt','doubt');
 if(f.hate<40&&f.trust>=38&&!relationState(r,a.id,b.id).parted){
  if(f.love>=24&&romanceAllowed(r,a.id,b.id)&&!relationState(r,a.id,b.id).parted&&!relationState(r,a.id,b.id).pending)pool.push('love','love');
  if(f.need>=40)pool.push('rely');
  if(f.like>=60||f.close>=44)pool.push(quiet?'quiet':'seek')
 }
 if(f.respect>=50)pool.push('respect');
 if(!pool.length||Math.random()>(f.envy>=14?.8:f.love>=24?.62:.42))return;
 const unused=k=>heartScenes[k].filter(s=>!prev.some(e=>e.title===s.title));
 const choices=pool.filter(k=>unused(k).length);
 if(!choices.length)return;
 const motive=pick(choices),tag=({quiet:'care',seek:'bond',rely:'care',respect:'calm',envy:'conflict',love:'bond',doubt:'conflict'})[motive];
 return {...pick(unused(motive)),tag,motive}
}
function bondChance(f,g){
 return maxMin(((f.like+g.like)-80)/10+(f.close+g.close-16)/20-(f.hate+g.hate)/7-(f.envy+g.envy)/10,-18,9)
}
function visibleBondNote(l,id){
 const shift=l.shifts?.find(row=>row[0]===id&&['saw','heard','clarified','crisis'].includes(row[2]));
 if(!shift)return '';
 const other=getLabel(shift[1],'那个人');
 switch(shift[2]){
 case 'saw':return '看着'+other+'和别人那么合拍，我忽然有些不是滋味。';
 case 'heard':return '听到关于'+other+'的那句话，我心里有点发酸。可我毕竟没有亲眼看见。';
 case 'clarified':return '先前听到的那番话，我大概想多了。';
 case 'crisis':return '我还记得和'+other+'的分歧。可刚才那一下，换作我未必做得到。'
 }
 return ''
}
function validShifts(l,id){
 if(l.motive&&(!Object.hasOwn(motiveNames,l.motive)||typeof l.fact!=='string'))return false;
 return !('shifts' in l)||(Array.isArray(l.shifts)&&l.shifts.every(row=>Array.isArray(row)&&row.length===11&&id(row[0])&&id(row[1])&&row[0]!==row[1]&&typeof row[2]==='string'&&Object.hasOwn(bondCauses,row[2])&&row.slice(3).every(n=>Number.isFinite(n)&&Math.abs(n)<=100)))
}
