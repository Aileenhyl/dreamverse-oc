'use strict';
// Rebuild from visible actions, never from the target's inner state. Private
// encounters contribute to the participants' readings only. Local reputation
// has a separate index to prevent even aggregate values revealing a confidence.
const {impressionOf,localRepute,perspectivePanel,reputationPanel,impressionPair}=(()=>{
 const books=new WeakMap(),choices=new WeakMap();
 const axes=['可靠程度','善意','危险程度','办事能力','坦诚程度','相处感受','了解程度'];
 const hues=['#94c6ff','#85dcbd','#fb9d9b','#d5b3ff','#e8bd8d','#f0a7cb','#93dbe0'];
 const stars=['知名度','受欢迎度','声望','可信度','威慑力','争议度','神秘感'];
 const reputationKeys=['fame','popular','esteem','credible','fear','dispute','mystery'];
 const neutral=[50,50,10,50,50,50];
 const point=n=>maxMin(Math.round(n));
 const zero=()=>Array(7).fill(0);
 const fresh=()=>({s:zero(),rumors:zero(),trail:[],direct:0,verified:0,heard:0,count:0});
 const edgeKey=(a,b)=>a<b?a+','+b:b+','+a;
 const read=(v,k)=>{
  if(!v.has(k))v.set(k,fresh());
  return v.get(k)
 };
 function viewer(db,id){
  if(!db.views.has(id))db.views.set(id,{peers:new Map(),links:new Map(),reports:new Map()});
  return db.views.get(id)
 }
 function scopeRecord(db,scope,target,observer){
  if(!db.places.has(scope))db.places.set(scope,new Map());
  const place=db.places.get(scope);
  if(!place.has(target))place.set(target,new Map());
  return read(place.get(target),observer)
 }
 // Later behaviour gets more weight. Track unverified claims separately
 // so a correction removes exactly the old claim, even many encounters later.
 function apply(book,d,tentative=false,sign=1){
  for(let i=0;i<6;i++){
   if(tentative)book.rumors[i]+=sign*(d[i]||0);
   else book.s[i]=book.s[i]*.93+(d[i]||0)
  }
  book.s[6]+=sign*(d[6]||0);
  book.count+=sign
 }
 function track(db,l,observer,target,kind,d,label,quote='',source='',open=false,prior){
  if(!target||!observer||observer===target)return;
  const v=viewer(db,observer),p=read(v.peers,target);
  const local=open?['',...(l.site?[l.site]:[])]:[];
  if(prior){
   apply(p,prior.d,true,-1);p.heard--;
   for(const site of prior.local)apply(scopeRecord(db,site,target,observer),prior.d,true,-1)
  }
  const tentative=kind==='听说'||kind==='片段';
  apply(p,d,tentative);
  if(tentative)p.heard++;
  else if(kind==='核实')p.verified++;
  else p.direct++;
  for(const site of local)apply(scopeRecord(db,site,target,observer),d,tentative);
  const at=worldMinutes(l);
  const nudges=d.slice(0,6).map((n,i)=>n-(prior?.d[i]||0));
  const ix=nudges.reduce((a,n,i)=>Math.abs(n)>Math.abs(nudges[a])?i:a,0);
  const direction=nudges[ix]?axes[ix]+(nudges[ix]>0?'上升':'下降'):'多了解了一点';
  const entry={at,kind,label,quote,source,d,local,direction,target};
  p.trail.push(entry);
  if(p.trail.length>16)p.trail.shift();
  return entry
 }
 // The viewer knows only the displayed pair's outward behaviour, never
 // the private relationship label, truth, crush or sentiment of either OC.
 function link(db,observer,a,b,l,label,heard){
  if(!a||!b||a===b||observer===a||observer===b)return;
  const view=viewer(db,observer),key=edgeKey(a,b);
  const row={a,b,at:worldMinutes(l),label,heard};
  view.links.set(key,row);
  return row
 }
 // Order: reliability, kindness, danger, ability, openness, ease, familiarity.
 const care=[4,10,-3,2,2,7,2],solid=[8,3,-2,6,2,5,2],argument=[-3,-5,7,0,-1,-8,2];
 const help=[4,6,-2,5,0,3,2],heardOut=[3,4,-2,1,5,5,2],meet=[0,0,0,0,0,1,1];
 const attended={
  kept:[solid,'把说好的事办到了'],
  missed:[[-19,-4,1,-2,-4,-10,3],'说好了会来，却让我白等一场'],
  mended:[[12,5,-2,3,6,8,2],'为上次失约做了弥补'],
  guard:[[17,4,-4,1,1,8,3],'替我守住了托付的话'],
  aid:[help,'我遇到瓶颈时，伸手帮了我'],
  share:[heardOut,'愿意把好消息分享给我']
 };
 function observe(l,id,target,seat,ts){
  const warm=positiveBeat(l),first=target===l.a;
  if(l.ensemble){
   if(l.ensemble==='exclude'){
    if(ts==='A'||ts==='Y')return [[-3,-11,6,0,-2,-8,3],'把同伴排除在外'];
    if(ts==='N')return [care,'为被冷落的人说了话'];
    if(ts==='B')return [meet,'在大家面前受了冷落']
   }
   if(l.ensemble==='breakaway'){
    if(ts==='A')return [[-15,-5,6,0,-6,-9,3],'临时改变了立场'];
    if(ts==='B')return [meet,'受到了同伴突然变卦的影响']
   }
   if(ts==='M')return [help,'意见不一时，愿意居中调解'];
   if(ts==='W')return [meet,'在旁边听完了这场讨论'];
   if(l.ensemble==='work'||l.ensemble==='venture')return warm?[solid,'和大家一起把难事做成了']:[meet,'和大家一起尝试过，事情没能如愿'];
   if(l.ensemble==='repair'&&warm)return [heardOut,'愿意和大家一起解开误会'];
   if(l.ensemble==='celebrate'||l.ensemble==='dinner')return warm?[heardOut,'聚在一起时，让气氛轻松了不少']:[meet,'和大家一起坐了一会儿'];
   if(seat&&!['M','W'].includes(seat)){
    if(('AY'.includes(seat))===('AY'.includes(ts)))return [[2,2,0,1,1,5,2],'当众表态时，和我站在同一边'];
    return [[0,0,0,0,3,-3,2],'坦白地表达了另一种意见']
   }
   return [[0,0,0,0,3,1,2],'在大家面前表明了态度']
  }
  if(l.weave)return [meet,'有过一次私下接触'];
  if(l.stage||l.arc||l.kind){
   if(first&&Object.hasOwn(attended,l.kind)&&l.kind!=='aid')return attended[l.kind];
   if(!first&&l.kind==='aid')return attended.aid;
   if(first&&l.kind==='confide')return [[0,1,-1,0,7,4,2],'愿意把心事托付给我'];
   if(l.kind==='recur')return warm?[heardOut,'再提往事时愿意听我说完']:[meet,'又谈起了过去的事'];
   if(l.kind==='vow')return [meet,'和我有了一个约定'];
   return [meet,'有过一次交谈']
  }
  if(l.manual&&!l.ensemble&&!l.weave&&target===l.a&&l.summary?.includes(l.na)){
   const claim=l.summary.slice(l.summary.indexOf(l.na)+l.na.length);
   if(/^(?:故意|当众|偷偷)?(?:陷害|背叛|欺负|出卖|攻击|伤害|抢走|骗了|欺骗|威胁|食言)/.test(claim))
    return [[-12,-10,12,0,-6,-9,3],'亲眼见过让人难以信任的举动'];
   if(/^(?:主动|及时|又)?(?:照应|帮助|照顾|救了|保护|帮了|救下|相助|帮忙)/.test(claim))
    return [care,'主动照应了身边的人']
  }
  if(first&&['gift','apology'].includes(l.impulse))return [[4,4,-1,1,5,4,2],'主动向我道了歉'];
  if(first&&l.impulse==='snap')return [argument,'回应我时突然提高了声音'];
  if(l.tag==='care'&&first)return [care,'主动照应了身边的人'];
  if(l.tag==='conflict')return warm?[heardOut,'有分歧时也愿意听另一边说完']:[argument,'争执时没能退让，场面一度僵住'];
  if(l.tag==='risk')return warm?[solid,'遇到险情，和同伴一起过了难关']:[meet,'也经历了那次险情'];
  if(l.tag==='mystery')return warm?[[2,0,0,5,1,2,2],'一起追查过蹊跷的事']:[meet,'碰上了一件没弄明白的事'];
  if(l.tag==='bond'||l.tag==='care')return warm?[heardOut,'认真回应了对方的好意']:[[0,0,0,0,-1,-1,1],'这回没能聊到一起'];
  return warm?[[1,2,0,0,1,3,1],'相处时气氛很轻松']:[meet,'有过一次短暂的接触']
 }
 // Never look up a report's root to decorate hearsay. Even the subject
 // must be identifiable in the version this person actually received.
 function named(db,text){
  // Disambiguate overlapping names, e.g. 夏 and 夏宁. Missing and
  // duplicated names are left unattributed, never guessed from the source.
  const list=[];
  for(const [name,id] of db.names){
   const start=text.indexOf(name);
   if(start!==-1)list.push({id,start,end:start+name.length})
  }
  const out=[];let next=0;
  for(const row of list.sort((a,b)=>a.start-b.start||b.end-a.end)){
   if(row.start<next)continue;
   next=row.end;
   if(row.id)out.push(row.id)
  }
  return out
 }
 function subject(db,text,ids,preferred){
  let found='',earliest=Infinity;
  for(const [name,id] of db.names){
   if(!id||!ids.includes(id))continue;
   const start=text.indexOf(name);
   const next=text.slice(start+name.length);
   if(/^事先安排/.test(next))return id;
   if(/^(?:曾经|竟然|偷偷|却|主动|及时|故意|又|正|没有|一直)?(?:背叛|陷害|偷走|威胁|攻击|伤害|抛弃|抢走|欺负|报复|失约|欺骗|撒谎|骗了|食言|出卖|守约|兑现|如约|守住|信守|赴约|帮助|照顾|救了|保护|照应|帮了|救下|相助)/.test(next)&&start<earliest){
    found=id;earliest=start
   }
  }
  return found||(ids.includes(preferred)?preferred:ids[0])
 }
 function reading(text){
  if(/并没有|没有(?:欺骗|背叛|失约|骗|伤害)|没(?:有)?食言|未曾|绝不|并未|无意伤害/.test(text))return [[0,0,0,0,0,0,1],'还不清楚发生了什么'];
  if(/事先安排(?:好|的)/.test(text))return [[-9,-2,3,0,-8,-3,1],'可能另有打算，想再听听本人的说法'];
  if(/背叛|陷害|害人|偷走|威胁|攻击|伤害|抛弃|抢走|欺负|报复/.test(text))return [[-10,-9,15,0,-3,-8,1],'听起来似乎伤害了别人'];
  if(/失约|欺骗|撒谎|瞒着|隐瞒|试探|骗了|食言|出卖/.test(text))return [[-14,-4,4,0,-9,-4,1],'说过的话也许需要核实'];
  if(/争吵|打架|争执|口角|冲突/.test(text))return [argument,'据说与人起了冲突'];
  if(/守约|兑现|如约|守住|信守|赴约|按时/.test(text))return [solid,'似乎是个守约的人'];
  if(/帮助|照顾|救了|保护|照应|帮了|救下|相助|帮忙/.test(text))return [care,'听起来愿意照顾别人'];
  if(/合作|并肩|携手|一起解决/.test(text))return [help,'似乎擅长与人合作'];
  return [[0,0,0,0,0,0,1],'只知道这件事与对方有关']
 }
 function observedTie(l){
  if(l.ensemble==='exclude')return '有人受了冷落';
  if(l.ensemble==='breakaway')return '临时分道扬镳';
  if(l.ensemble==='vote'||l.ensemble==='debate')return '表达不同看法';
  if(l.tag==='conflict')return positiveBeat(l)?'分歧得到化解':'发生争执';
  if(l.tag==='care')return '有过照应';
  if(l.tag==='risk')return '一起遇险';
  if(l.tag==='bond'&&positiveBeat(l))return '相处融洽';
  return '一同在场'
 }
 function heardTie(text){
  if(/反目|争执|争吵|决裂|打架|吵架|口角/.test(text))return '可能有过争执';
  if(/亲近|爱慕|喜欢|牵手|拥抱|告白|亲密|约会/.test(text))return '似乎走得很近';
  if(/相助|帮助|救下|合作|并肩|搭档/.test(text))return '可能有过合作';
  return '被一起提及'
 }
 function report(db,l,observer,text,source,fragment=false){
  const v=viewer(db,observer),mentions=named(db,text).filter(x=>x!==observer);
  const noticed=subject(db,text,mentions,l.subjectId);
  const packet={heard:[],source,relay:l.kind==='pass'};
  const strength=fragment?.28:maxMin((l.credibility??48)/100,.15,.9);
  const quote=trim(text,85);
  for(const id of mentions){
   const [raw,label]=id===noticed?reading(text):[[0,0,0,0,0,0,1],'在这段话里听到了对方的名字'];
   const delta=raw.map((v,i)=>i===6?.7:Math.round(v*strength));
   const note=track(db,l,observer,id,fragment?'片段':'听说',delta,label,quote,source,!l.sealed&&!fragment);
   note.belief=l.credibility>=68?'比较相信':l.credibility<43?'存疑':'半信半疑';
   packet.heard.push(note)
  }
  if(mentions.length===2)packet.tie=link(db,observer,mentions[0],mentions[1],l,heardTie(text),true);
  v.reports.set(l.ref||l.id,packet)
 }
 function confirm(db,l,observer,source){
  const v=viewer(db,observer),packet=v.reports.get(l.ref),origin=db.facts.get(l.ref);
  if(!packet||!origin||origin.sealed)return;
  const fact=knownFact(origin)||'',names=named(db,fact).filter(x=>x!==observer);
  const participants=new Set([...names,...packet.heard.map(row=>row.target)]),noticed=subject(db,fact,names);
  for(const id of participants){
   const prior=packet.heard.find(row=>row.target===id);
   const proven=names.includes(id);
   const d=proven&&id===noticed?reading(fact)[0]:[0,0,0,0,0,0,1];
   const verdict=!proven?'先前的说法没有得到证实':l.wasWrong?'核对过当时的经过，修正了先前的看法':'当面确认了这件事';
   const quote=proven?trim(fact,85):'';
   track(db,l,observer,id,'核实',proven?d:zero(),verdict,quote,source,true,prior)
  }
  if(packet.relay&&packet.source&&l.wasWrong&&packet.source!==source)track(db,l,observer,packet.source,'核实',[-7,0,0,0,-1,0,1],'传来的说法和核实结果有出入','','',true);
  if(packet.tie){
   const key=edgeKey(packet.tie.a,packet.tie.b);
   if(v.links.get(key)===packet.tie)v.links.delete(key)
  }
  if(names.length===2)link(db,observer,names[0],names[1],l,'当面核实过两人的来往',false);
  v.reports.delete(l.ref)
 }
 function collect(db,l){
  if(!l.ref)db.facts.set(l.id,l);
  if(!l.b||!l.a)return;
  if(l.kind==='pass'||l.kind==='distort'){
   if(l.kind==='pass'){
    track(db,l,l.a,l.b,'亲历',meet,'有过一次私谈');
    track(db,l,l.b,l.a,'亲历',meet,'告诉我一则尚未核实的消息')
   }
   report(db,l,l.b,String(l.claim||''),l.a,l.kind==='distort'&&!l.rumor);return
  }
  if(l.kind==='verify'||l.kind==='correct'){
   const [observer,expert]=l.kind==='verify'?[l.a,l.b]:[l.b,l.a];
   confirm(db,l,observer,expert);
   track(db,l,observer,expert,'亲历',[5,2,0,1,5,2,2],'愿意帮我核对当时的经过');
   track(db,l,expert,observer,'亲历',meet,'一起核对过一件事情');return
  }
  if(l.ear&&l.fragment&&!l.sealed)report(db,l,l.ear,l.fragment,'',true);
  const audience=(l.ensemble||!l.sealed&&!l.arc&&!l.kind)?[l.c,...(l.crowd||'').split(',')]:[];
  const group=[...new Set([l.a,l.b,...audience].filter(Boolean))];
  const aired=!l.sealed&&!l.kind&&!l.arc&&!l.weave;
  const roles=l.ensemble?new Map((l.crowd||'').split(',').map((id,i)=>[id,l.esSeats?.[i]||'W'])):null;
  for(const id of group){
   const own=id===l.a||id===l.b;
   const targets=l.ensemble?group:own&&l.c?[l.a,l.b,l.c]:[l.a,l.b];
   for(const peer of targets){
    if(id===peer)continue;
    const speaker=peer===l.a||peer===l.b;
    const [d,label]=!speaker&&!roles?[meet,'当时也在场']:observe(l,id,peer,roles?.get(id),roles?.get(peer));
    const publicQuote=aired&&l.title?trim(l.title,38):'';
    const self=l.shifts?.find(row=>row[0]===id&&row[1]===peer);
    const drift=[...d];
    if(self){
    // Only the observer's own directional response is admissible here.
    if(l.ensemble)drift[5]+=maxMin(self[3]+self[4],-6,6);
    else if(!l.weave)drift[5]+=maxMin(Math.round((self[3]+self[5]-self[10])/3),-3,3)
   }
    track(db,l,id,peer,own||roles?'亲历':'目击',drift,label,publicQuote,'',aired)
   }
   if(!own)link(db,id,l.a,l.b,l,observedTie(l),false)
  }
 }
 function index(r){
  let db=books.get(r),gap=r.log.length-(db?.size||0);
  if(db&&db.size===r.log.length&&db.latest===r.log[0]?.id&&db.characters===w.chars.length)return db;
  if(!db||gap<=0||r.log[gap]?.id!==db.latest||db.characters!==w.chars.length){
   db={places:new Map(),views:new Map(),facts:new Map(),names:new Map(),characters:w.chars.length};
   for(const c of w.chars)if(c.name)db.names.set(c.name,db.names.has(c.name)?'':c.id);
   gap=r.log.length
  }
  for(let i=gap-1;i>=0;i--)collect(db,r.log[i]);
  db.latest=r.log[0]?.id;db.size=r.log.length;books.set(r,db);return db
 }
 function numbers(p,seed){
  const base=seed?(seed.trust??50)-50:0;
  const initial=[base*.72,base*.32,Math.max(0,-base*.45),0,base*.24,base*.5];
  const metrics=neutral.map((n,i)=>{
   const memory=(p?.s[i]||0)+maxMin(p?.rumors[i]||0,-28,28);
   return point(n+initial[i]*Math.pow(.92,p?.direct||0)+64*Math.tanh(memory/64))
  });
  const contact=seed&&seed.label!=='陌生人'?2:0;
  metrics.push(point(100*(1-Math.exp(-((p?.s[6]||0)+contact)/11))));
  return metrics
 }
 function take(p,seed){
  const [reliable,kind,danger,skill,open,ease,known]=numbers(p,seed);
  const last=p?.trail.at(-1);
  const traits=[];
  if(reliable>=67)traits.push('守信');else if(reliable<39)traits.push('承诺难料');
  if(kind>=59)traits.push('热心');else if(kind<=39)traits.push('少有体谅');
  if(danger>=20)traits.push('容易起冲突');
  if(open>=57)traits.push('愿意交心');else if(open<41)traits.push('有所保留');
  if(skill>56)traits.push('遇事有办法');
  if(ease>=60)traits.push('好相处');
  let verdict;
  if(!p?.count&&!seed)verdict='我还没有足够的线索去判断这个人。';
  else if(last&&['听说','片段'].includes(last.kind))verdict='这件事我没有亲眼见过。下回碰面，还是问一句再做判断。';
  else if(last?.kind==='核实')verdict=last.label.includes('确认')?'问过才敢信，这次听来的消息没错。':'先前听来的话，跟核对后的说法有些出入。以后得亲自问清楚。';
  else if(last?.label.includes('做了弥补'))verdict='上一次让我白等的事还记得。愿意回来补上，总归是好的。';
  else if(last?.label.includes('白等'))verdict='要是再约一次，我想等到确切的回信再出门。';
  else if(danger>=30||reliable<34)verdict='我想先留些距离。重要的事，暂时不托付给这个人。';
  else if(reliable>=66&&kind>=55)verdict='愿意帮人，也肯把事情做到底。下次遇到难处，可以先找这个人。';
  else if(reliable>=62)verdict='答应下来的事，我想是能放心交出去的。';
  else if(kind>=58)verdict='知道什么时候该伸手。下次有机会，我也想回报这份好意。';
  else if(skill>55)verdict='遇到棘手的事，我想先听听这个人怎么打算。';
  else if(open>=55)verdict='愿意把话说开，我们也许能好好聊一聊。';
  else if(ease>=58)verdict='待在一起挺自在的。下次见面，我想先打个招呼。';
  else if(ease<=44||danger>=19)verdict='话还没说顺，倒也不必急着下结论。等下次再谈。';
  else verdict=known<30?'只知道一点。想再多相处几次，看看遇事会怎么做。':'相处过几次，有些地方还是拿不准。再看看吧。';
  return {reliable,kind,danger,skill,open,ease,known,mystery:100-known,traits,verdict,contact:p?.direct||0,hearsay:p?.heard||0}
 }
 function impressionOf(r,a,b){
  return take(r&&index(r).views.get(a)?.peers.get(b),a&&b&&a!==b?initialEdge(a,b):null)
 }
 function localRepute(r,id,siteId=''){
  const peers=r&&index(r).places.get(siteId||'')?.get(id);
  const voters=[];
  if(peers)for(const [viewer,p] of peers)if(p.count>0&&viewer!==id)voters.push(numbers(p));
  const count=voters.length,community=Math.max(1,r?.people?.length-1||1);
  const fame=point(100*count/community);
  const mean=(n,def)=>count?voters.reduce((v,p)=>v+p[n],0)/count:def;
  const popular=point(mean(5,50)*.62+mean(1,50)*.38),esteem=point(mean(3,50)*.58+mean(0,50)*.42);
  const credible=point(mean(0,50)),fear=point(mean(2,10));
  const attitudes=voters.map(p=>(p[0]+p[1]+p[5]-p[2])/3);
  const spread=count>1?Math.max(...attitudes)-Math.min(...attitudes):0;
  const dispute=point(spread*1.65);
  const mystery=point(100-mean(6,0));
  return {fame,popular,esteem,credible,fear,dispute,mystery,count}
 }

 // UI state belongs to the author, not to any save or time branch.
 const choice=r=>{
  if(!choices.has(r))choices.set(r,{viewer:'',subject:'',site:'',local:'',rank:'fame'});
  return choices.get(r)
 };
 const occupants=r=>r.people.map(p=>p.id).filter(who);
 function change(key,value){
  const r=graphSpace();if(!r||!isAuthor())return;
  const s=choice(r);s[key]=value;
  if(key==='viewer')s.subject='';
  render()
 }
 changes.povObserver=el=>change('viewer',el.value);
 changes.povSubject=el=>change('subject',el.value);
 changes.povPlace=el=>change('site',el.value);
 changes.povRank=el=>change('rank',el.value);
 actions.povFollow=id=>change('subject',id);
 actions.povLocal=id=>change('local',id);
 actions.povNextSite=id=>change('site',id);
 const degree=n=>n>=80?'很高':n>=60?'偏高':n>=40?'一般':n>=20?'偏低':'很低';
 function scales(labels,values){
  const hide=hideFeelings();
  return `<div class="prScales">${labels.map((label,i)=>{
   const value=values[i];
   return `<div class="prScale" style="--tone:${hues[i]}"><span>${label}</span>${hide?'':`<span class="prTrack"><i style="width:${value}%"></i></span>`}<b>${hide?degree(value):value}</b></div>`
  }).join('')}</div>`
 }
 function entry(e){
  const sender=(e.source?' · 来自'+esc(getLabel(e.source)):'')+(e.belief?' · '+e.belief:'');
  return `<li><div><time>${esc(atMinute(e.at))}</time><span>${e.kind}${sender}</span></div><p>${esc(e.label)}<small>${e.direction}</small></p>${e.quote?`<div class="prQuote">${esc(e.quote)}</div>`:''}</li>`
 }
 function evidence(p,seed){
  const history=(p?.trail||[]).slice().reverse();
  if(!history.length)return seed?`<p class="prNote">印象来自最初的关系「${esc(seed.label)}」。还没有新的相处记录。</p>`:'';
  return `<div class="prEvidence"><h4>印象从何而来</h4><ol>${history.slice(0,3).map(entry).join('')}</ol>
  ${history.length>3?`<details><summary>更早的记录 · ${history.length-3} 则</summary><ol>${history.slice(3).map(entry).join('')}</ol></details>`:''}
  ${p.count>16?'<p class="prNote">展示最近 16 则，早期经历仍计入印象。</p>':''}</div>`
 }
 function glimpse(r,a,b){
  const rows=[...(index(r).views.get(a)?.links.values()||[])].filter(row=>row.a===b||row.b===b);
  const link=rows.sort((x,y)=>y.at-x.at)[0];
  if(!link)return '';
  const name=esc(getLabel(link.a===b?link.b:link.a));
  const wording=link.heard?'听人提到过':'我留意到';
  const label=({'被一起提及':'似乎有些来往','有人受了冷落':'之间似乎出了点问题','表达不同看法':'各有各的看法','当面核实过两人的来往':'确实打过交道','分歧得到化解':'化解了分歧'})[link.label]||link.label;
  return `<p class="prGlimpse">${I('eye',15)} ${wording}，${esc(getLabel(b))}和${name}${label}。${link.heard?'还不能当真。':''}</p>`
 }
 function profile(r,a,b){
  const p=index(r).views.get(a)?.peers.get(b),seed=initialEdge(a,b);
  const v=take(p,seed);
  const detail=p?.direct?'有过接触':p?.verified?'核实过消息':p?.heard&&!seed?'只听人提过':seed?'最初的印象':'尚不了解';
  const labels=v.traits.slice(0,3);
  if(!labels.length&&v.known)labels.push('还在观察');
  return `<section class="prProfile">
   <div class="prPerson">${ava(who(b))}<div><small>${esc(trim(getLabel(a),12))} 眼中的</small><h3>${esc(getLabel(b))}</h3></div><span>${detail}</span></div>
   <blockquote>“${esc(v.verdict)}”</blockquote>
   ${labels.length?`<div class="prTraits">${labels.map(t=>`<span>${t}</span>`).join('')}</div>`:''}
   ${v.known||seed?scales(axes,numbers(p,seed)):''}
   ${glimpse(r,a,b)}
   ${evidence(p,seed)}
  </section>`
 }
 function impressionPair(r,a,b,solo=false){
  if(!isAuthor()||!r||!who(a)||!who(b))return '';
  return `<details class="prPair"><summary>${solo?'我眼中的'+esc(getLabel(b)):'彼此眼中的印象'}</summary>
   <div class="prDuo ${solo?'solo':''}">${profile(r,a,b)}${solo?'':profile(r,b,a)}</div></details>`
 }
 function orbit(r,a,b,ids,links){
  const v=index(r).views.get(a);
  const limit=7,current=Math.max(0,Math.floor(ids.indexOf(b)/limit)),slice=ids.slice(current*limit,(current+1)*limit);
  const p={x:270,y:213};
  const nodes=slice.map((id,i)=>{
   const angle=(slice.length<=2?0:-Math.PI/2)+i*2*Math.PI/slice.length;
   const known=v?.peers.get(id);
   return {x:p.x+201*Math.cos(angle),y:p.y+161*Math.sin(angle),id,heard:!known?.direct&&!!known?.heard&&!initialEdge(a,id)}
  });
  const spokes=nodes.map(n=>`<path d="M270 213L${n.x} ${n.y}" stroke="${n.id===b?'#e9c187':n.heard?'#b5a8ee':'#8cc6da'}" stroke-width="${n.id===b?2.5:1.5}" ${n.heard?'stroke-dasharray="6 6"':''}/>`).join('');
  const lines=links.map(l=>{
   const from=nodes.find(n=>n.id===l.a),to=nodes.find(n=>n.id===l.b);
   if(!from||!to)return '';
   return `<path d="M${from.x} ${from.y} Q270 55 ${to.x} ${to.y}" stroke="#b5a8ee9e" stroke-width="2" ${l.heard?'stroke-dasharray="5 7"':''}/>`
  }).join('');
  const html=n=>`<button class="prNode" style="left:${n.x/5.4}%;top:${n.y/4.5}%" data-act="povFollow" data-id="${esc(n.id)}" aria-label="查看对${esc(getLabel(n.id))}的印象" aria-pressed="${n.id===b}">${ava(who(n.id))}<b>${esc(trim(getLabel(n.id),7))}</b></button>`;
  return `<div class="prOrbit"><svg viewBox="0 0 540 450" aria-hidden="true" fill="none">
    <ellipse cx="270" cy="213" rx="201" ry="161" stroke="#d1b7fa38" stroke-dasharray="2 7"/>
    <circle cx="270" cy="213" r="88" stroke="#c8c0ed19"/>${lines}${spokes}
   </svg>
   <div class="prNode prSelf" style="left:50%;top:${p.y/4.5}%">${ava(who(a))}<b>${esc(trim(getLabel(a),7))}</b></div>${nodes.map(html).join('')}
   </div><div class="prKey"><span>亲历或原设</span><span>听说</span><span>当前对象</span>
   ${ids.length>limit?btn('换一组','povFollow','refresh','link',ids[(current+1)*limit]||ids[0]):''}</div>`
 }
 function others(links){
  if(!links.length)return '';
  return `<details class="prOthers"><summary>我所知道的其他往来 · ${links.length}</summary>
   <ul>${links.map(l=>`<li><span>${esc(getLabel(l.a))} · ${esc(getLabel(l.b))}</span>
   <b>${l.label}</b><small>${l.heard?'听说':'见过或核实'} · ${esc(atMinute(l.at))}</small></li>`).join('')}</ul></details>`
 }
 function perspectivePanel(r){
  if(!r||!isAuthor())return '';
  const ids=occupants(r),s=choice(r);
  if(!ids.length)return empty('users','还没有角色进入这个空间。','');
  const a=s.viewer=ids.includes(s.viewer)?s.viewer:ids[0],v=index(r).views.get(a);
  const known=ids.filter(id=>id!==a&&(v?.peers.get(id)?.count||initialEdge(a,id)));
  const at=id=>v?.peers.get(id)?.trail.at(-1)?.at??-1;
  known.sort((x,y)=>at(y)-at(x));
  const b=s.subject=known.includes(s.subject)?s.subject:known[0];
  const links=[...(v?.links.values()||[])].filter(l=>known.includes(l.a)&&known.includes(l.b)).sort((x,y)=>y.at-x.at);
  return `<div class="prGrid">
    <section class="panel prPane">
     <div class="prBar"><label>谁的视角<select data-change="povObserver" aria-label="选择观察角色">${personOpts(ids,a)}</select></label>
     ${b?`<label>看向谁<select data-change="povSubject" aria-label="选择印象对象">${personOpts(known,b)}</select></label>`:''}</div>
     ${b?orbit(r,a,b,known,links):`<div class="prBlank">${ava(who(a))}<h3>${esc(getLabel(a))}</h3><p>还没认识这里的其他人。</p></div>`}
     <p class="prNote">只画出这个角色知道的往来。点头像看印象。听来的话可能有误，求证后才会改观。</p>
     ${others(links)}</section>
    <section class="panel prPane" aria-live="polite">${b?profile(r,a,b):'<p class="prNote">有了亲历、见闻或传闻，这里就会出现对他人的看法。</p>'}</section>
   </div>`
 }

 function standing(e){
  if(!e.count)return '在这里尚未留下公开印象。';
  if(e.dispute>=36)return '各人的看法分歧很大。不同的人提起这个名字，讲的可能是两种完全不同的故事。';
  if(e.fear>=31)return '附近的人见过紧张的场面，相处时会多一分警惕。';
  if(e.credible<41)return '传来的话让人有些迟疑。要重获信任，或许还得靠几次守约。';
  if(e.esteem>=64)return '有人见过这个人解决难题，遇事更愿意请教。';
  if(e.popular>=61)return '几次让人愉快的相处，换来了更多人愿意亲近。';
  if(e.fame>=60&&e.mystery>=65)return '不少人都听过这个名字，真正了解的人还不多。';
  if(e.mystery>75)return '有人记得这个名字，却还摸不清这个人的脾气。';
  return '来往逐渐多了，人们正在形成各自的看法。'
 }
 function reputationPanel(r){
  if(!r||!isAuthor())return '';
  const ids=occupants(r),s=choice(r),places=r.map?.places||[],hidden=hideFeelings();
  if(!ids.length)return empty('users','还没有角色进入这个空间。','');
  if(!places.some(o=>o.id===s.site))s.site='';
  const rank=reputationKeys.indexOf(s.rank);
  const rows=ids.map(id=>({id,rep:localRepute(r,id,s.site)}));
  rows.sort((a,b)=>Number(!!b.rep.count)-Number(!!a.rep.count)||b.rep[s.rank]-a.rep[s.rank]||b.rep.count-a.rep.count);
  const current=rows.find(o=>o.id===s.local)||rows[0],id=s.local=current.id,e=current.rep;
  const placesHtml=places.map(p=>{
   const m=localRepute(r,id,p.id);
   return `<button data-act="povNextSite" data-id="${esc(p.id)}" aria-pressed="${p.id===s.site}"><span>${esc(p.name)}</span><b>${!m.count?'尚无记录':hidden?degree(m.fame):m.fame}</b></button>`
  }).join('');
  return `<div class="prGrid">
   <section class="panel prPane"><div class="prBar">
    ${places.length?`<label>名声范围<select data-change="povPlace" aria-label="名声范围">${opt('','整个空间',s.site)}${places.map(o=>opt(o.id,o.name,s.site)).join('')}</select></label>`:'<h3>空间名声</h3>'}
    <label>按哪项排序<select data-change="povRank" aria-label="名声排序">${stars.map((t,i)=>opt(reputationKeys[i],t,s.rank)).join('')}</select></label>
   </div><div class="prRank">
    ${rows.map(({id:actor,rep})=>`<button data-act="povLocal" aria-pressed="${id===actor}" data-id="${esc(actor)}">
     ${ava(who(actor))}<span><strong>${esc(getLabel(actor))}</strong><small>${esc(trim(standing(rep),28))}</small></span>
     <b style="color:${hues[rank]}">${rep.count?hidden?degree(rep[s.rank]):rep[s.rank]:'—'}</b></button>`).join('')}
   </div><p class="prNote">按当地见闻和传言统计。私人约定与保密的经历不计入名声。点选角色查看详情。</p></section>
   <section class="panel prPane" aria-live="polite">
    <div class="prPerson">${ava(who(id))}<div><small>${esc(places.find(p=>p.id===s.site)?.name||r.name)}</small><h3>${esc(getLabel(id))}</h3></div>
    ${hidden?'':`<span>${e.count} 人有印象</span>`}</div>
    <blockquote>${standing(e)}</blockquote>
    ${e.count?scales(stars,reputationKeys.map(k=>e[k])):''}
    ${places.length?`<h4>各地知名度</h4><div class="prPlaces">${placesHtml}</div>`:''}
    <details><summary>这些评价从哪里来？</summary><p class="prNote">知名度看这个空间里有多少其他角色在所选范围内形成了印象。受欢迎度来自相处感受和善意。声望看能力与可靠程度，可信度看可靠程度，威慑力看人们感到的危险程度。评价越不一致，争议度越高。了解越少，神秘感越强。</p></details>
   </section></div>`
 }
 return {impressionOf,localRepute,perspectivePanel,reputationPanel,impressionPair}
})();
