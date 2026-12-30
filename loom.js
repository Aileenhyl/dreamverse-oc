'use strict';
// All additions use the existing room clock and immutable log. A clue advances
// by witnessed events, never by putting a whole plot in someone's memory.
const loomStages={bud:'萌芽',search:'发展',sleep:'潜伏',turn:'转折',conflict:'冲突',climax:'高潮',end:'结局',after:'余波'};
const loomBeats={turn:'追寻线索',seed:'发现线索',seek:'追查',join:'寻求帮助',cross:'线索交织',challenge:'当面对质',choice:'关键抉择',reveal:'揭晓',resolution:'结局',echo:'余波',direction:'导演行动',accident:'意外发现'};
const loomModes={auto:'完全自由',key:'关键抉择',director:'导演模式'};
const loomRoutes={tell:'坦白',hide:'隐瞒',ask:'反问',leave:'离开',custom:'自定义'};
const lineCategories42={main:'主线',side:'支线',daily:'日常'};
// A blank override follows the room dynamically, including in old saves.
const loomMode=(r,t)=>t?.mode42||r.weaveMode||'auto';
const lineCategory42=t=>t.category42||'side';
function validLineSettings42(t){
 return (!('mode42' in t)||t.mode42===''||Object.hasOwn(loomModes,t.mode42))&&
  (!('category42' in t)||Object.hasOwn(lineCategories42,t.category42))&&
  ['pinned42','archived42'].every(k=>!(k in t)||typeof t[k]==='boolean')&&
  !(t.archived42&&t.pending)
}
function syncLineMode42(r,t,before){
 if(!t?.pending||loomMode(r,t)===before)return;
 if(t.pending==='step'&&loomMode(r,t)!=='director')t.pending='';
 if(t.pending==='choice'&&loomMode(r,t)==='auto'&&!lineGate(r,t))chooseRoute(r,t,'auto')
}
const storyLines=r=>r?.lines||[];
const getLine=(r,id)=>storyLines(r).find(t=>t.id===id);
const lineEntries=(r,t)=>r.log.filter(l=>l.lineId===t.id||l.crossId===t.id);
const truthHolders=t=>(t.aware||'').split(',').filter(Boolean);
const openLines=r=>storyLines(r).filter(t=>!t.closed&&!t.archived42);
const waitingLine=r=>storyLines(r).find(t=>t.pending&&!t.closed&&!t.paused&&!t.archived42);
const shouldDecide=r=>!!waitingLine(r);
function weaveEvent(r,s){
 const a=s.a,b=s.b||'';
 if(!here(r,a)||!canJoin(r,a)||b&&(!here(r,b)||a===b||!canMeet(r,a,b)))return;
 const tag=tagList.includes(s.tag)?s.tag:'mystery',change=b?maxMin(Math.round(s.delta||0),-12,12):0;
 const trust=b?trustAfter(r,a,b,change,true):0,delta=b?trust-trustOf(r,a,b):0;
 const kind='legacy48'in s?'legacy':s.home47?'household':s.commerce46?'market':s.tide?'reflection':s.lineId?'line':s.itemId?'item':'goal',warm=change>=0;
 const summary=s.summary||s.title,ending=s.ending||'',fact=s.fact||[summary,ending].filter(Boolean).join(' ');
 const l={id:uid(),time:r.time,weather:r.weather,place:r.name,manual:true,sealed:true,weave:kind,
 title:s.title,summary,body:[summary,ending].filter(Boolean).join('\n\n'),fact,tag,delta,trust,a,b,na:getLabel(a),nb:b?getLabel(b):'',
 outcome:warm?'warm':'cold',moodA:!warm?'迟疑':tag==='mystery'?'好奇':'安心',moodB:b?warm?'平静':'戒备':''};
 if(kind==='legacy')Object.assign(l,{legacy48:s.legacy48,unit48:s.unit48});
 if(s.home47)Object.assign(l,{home47:s.home47,room47:s.room47,homeName47:s.homeName47,action47:s.action47,auto47:!!s.auto47});
 if(s.commerce46)Object.assign(l,{commerce46:s.commerce46,product46:s.product46,cost46:s.cost46,unit46:s.unit46});
 if(s.tide)l.tide=s.tide;
 for(const k of ['lineId','beat','itemId','goalId','crossId','decision','truthTo','causeId'])if(s[k])l[k]=s[k];
 if(delta)setTrust(r,a,b,trust);
 for(const id of [a,b].filter(Boolean)){
  const p=getPerson(r,id);p.energy=maxMin(p.energy-3);p.last=r.time;p.mood=id===a?l.moodA:l.moodB
 }
 return recordEncounter(r,l)
}
function loomThought(l,id){
 const first=id===l.a,good=l.outcome==='warm';
 if(l.weave==='legacy')return first?'交到对方手里，心里终于踏实了。':'写下名字时，忽然明白了这份托付有多重。';
 if(l.weave==='household')return householdThought47(l,id);
 if(l.weave==='market'){
  if(l.commerce46==='gift')return first?'只盼这笔钱，刚好能帮上忙。':'这回有人替我分担。下回也让我帮上忙吧。';
  if(l.commerce46==='sale')return first?'交出去的那一刻，忽然想起当初拿到它的样子。':'钱货两清了。得把它好好收着。';
  return l.itemId?'收好，回去再细细看。':'肯停下来照顾一下自己，感觉还不错。'
 }
 if(l.weave==='reflection')return tideSolos[l.tide][3];
 if(l.weave==='item')return !l.b?'这件东西的来路，我得好好记住。':good?'一件小东西，过了今天也有了不同的分量。':'手里的事出了点差池，我想再想想。';
 if(l.weave==='goal')return first?'终于向前走了一步。剩下的，我还得慢慢想。':'答应之前，得想清楚自己能做到多少。';
 switch(l.beat){
  case 'seed':return '我得先把看见的记清楚，别急着下结论。';
  case 'seek':return '有一处还说不通。是不是被我漏掉了？';
  case 'cross':return '原来这两件事还有这一层联系。';
  case 'challenge':return first?'我想听一句实话，哪怕跟我猜的完全不同。':'话到了嘴边，我却还在犹豫。';
  case 'choice':return l.decision==='tell'?(first?'终于说出来了。':'原来当时还有这一层缘故。'):(first?'这次的决定，我得自己承担。':'我还需要一点时间，才能明白刚才的回答。');
  case 'reveal':return '我想把先前那些细节重新串一遍。';
  case 'echo':return '那天的事，原来我一直记得。';
  default:return good?'这段经历，我会好好记着。':'也许再等一等，事情会有转机。'
 }
}
function validWeaveEvent(l,id){
 if(!l.weave)return true;
 return ['line','item','goal','reflection','market','household','legacy'].includes(l.weave)&&l.manual===true&&l.sealed===true&&!l.ear&&!l.crowd&&!l.c&&!l.kind&&!l.arc&&!l.ref&&typeof l.fact==='string'&&
 (l.weave!=='line'||id(l.lineId)&&Object.hasOwn(loomBeats,l.beat))&&
 (!l.decision||Object.hasOwn(loomRoutes,l.decision))&&['lineId','itemId','goalId','causeId','crossId','truthTo'].every(k=>!l[k]||id(l[k]))
}
function validWeave(r,id){
 if('weaveMode' in r&&!Object.hasOwn(loomModes,r.weaveMode)||'autoLines' in r&&typeof r.autoLines!=='boolean')return false;
 if(!('lines' in r))return true;
 const lines=r.lines;
 if(!Array.isArray(lines)||lines.filter(t=>t?.pending).length>1||new Set(lines.map(t=>t?.id)).size!==lines.length)return false;
 return lines.every(t=>t&&typeof t==='object'&&validLineSettings42(t)&&id(t.id)&&id(t.actor)&&t.actor!==t.keeper&&Object.hasOwn(loomStages,t.phase)&&
  (!t.resume||Object.hasOwn(loomStages,t.resume))&&(t.closed?t.next==='':['seed','seek','turn','join','challenge','choice','reveal','resolution','echo'].includes(t.next))&&(!('intact' in t)||typeof t.intact==='boolean')&&['','step','choice'].includes(t.pending)&&(!t.pending||!t.closed&&!t.paused&&(t.pending==='choice'?t.next==='choice':loomMode(r,t)==='director'&&t.next!=='choice'))&&(!['choice','challenge'].includes(t.next)||!!t.keeper)&&['auto','confirm','evidence','trust','related'].includes(t.gate)&&
  ['title','surface','truth','genre','goal','trigger','aware','initial','route','links','origin'].every(k=>typeof t[k]==='string')&&
  t.title.trim()&&t.surface.trim()&&t.truth.trim()&&(!t.route||Object.hasOwn(loomRoutes,t.route))&&
  ['keeper','site','itemId','witness','helper','source','tie','lastId'].every(k=>!t[k]||id(t[k]))&&
  ['aware','initial','links'].every(k=>!t[k]||t[k].split(',').every(id))&&
  ['due','start','earliest','steps','last','threshold'].every(k=>Number.isSafeInteger(t[k])&&t[k]>=0)&&
  ['closed','paused','accident','confirmed','revealed','completed','shared','saw'].every(k=>typeof t[k]==='boolean')&&
  Object.entries(t).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&['string','number','boolean'].includes(typeof v)))
}

function createLine(r,data){
 if(!r||!data.title?.trim()||!data.truth?.trim()||!data.surface?.trim()||!here(r,data.actor))return;
 if(data.keeper&&(!here(r,data.keeper)||data.actor===data.keeper))return;
 const initial=[...new Set([data.keeper,...(data.aware||'').split(',')].filter(id=>id&&who(id)&&id!==data.actor))].join(',');
 const now=worldMinutes(r);
 const t={id:uid(),actor:data.actor,keeper:data.keeper||'',helper:'',witness:'',title:data.title.trim(),surface:data.surface.trim(),truth:data.truth.trim(),
  category42:Object.hasOwn(lineCategories42,data.category42)?data.category42:'side',mode42:Object.hasOwn(loomModes,data.mode42)?data.mode42:'',
  pinned42:!!data.pinned42,archived42:false,
  genre:data.genre||'any',origin:data.origin||'作者伏笔',goal:data.goal||'',source:data.source||'',site:data.site||'',itemId:data.itemId||'',gate:data.gate||'auto',
  earliest:data.earliest??roomDay(r),trigger:data.trigger||'',threshold:data.threshold??60,tie:data.tie||'',accident:!!data.accident,intact:!!data.intact,initial,aware:initial,
  start:now,last:now,due:now,phase:'bud',resume:'',route:'',next:'seed',steps:0,pending:'',lastId:'',links:'',revealed:false,completed:false,
  closed:false,paused:false,shared:false,confirmed:false,saw:false};
 (r.lines||(r.lines=[])).unshift(t);
 return t
}
function startGoalLine(r,id,subject){
 if(!here(r,id)||!subject?.trim()||storyLines(r).some(t=>t.actor===id&&t.goal===subject&&!t.closed))return;
 const keeper=r.cast.filter(k=>k!==id&&who(k)).sort((a,b)=>trustOf(r,id,b)-trustOf(r,id,a))[0];
 // Do not turn the private wording of a goal into a public title or a clue.
 const seed=loomSeed(r,id,keeper,'',subject);
 if(!seed||storyLines(r).some(t=>t.surface===seed.surface))return;
 return createLine(r,{...seed,actor:id,keeper,goal:subject,origin:'角色计划'})
}
function syncLineCast(r){
 for(const t of storyLines(r))if(t.pending&&(!here(r,t.actor)||t.keeper&&!here(r,t.keeper)))t.pending=''
}
function removeLoomActor(r,id){
 forgetWill48(r,id);forgetHouse47(r,id);
 lostItem(r,id);
 if(typeof forgetRoomIntent==='function')forgetRoomIntent(r,id);
 for(const t of storyLines(r)){
  if([t.actor,t.keeper].includes(id)){t.pending='';t.paused=true}
  if(t.helper===id)t.helper='';
  t.aware=truthHolders(t).filter(v=>v!==id).join(',')
 }
}
function lineGate(r,t,spatial=true){
 const {actor:a,keeper:b}=t;
 if(t.archived42)return '已归档';
 if(t.closed)return '故事已收束';
 if(t.paused)return '已暂停';
 if(!here(r,a))return '等待调查者回到空间';
 if(['challenge','choice'].includes(t.next)&&(!b||!here(r,b)))return '等待知情人回到空间';
 if(t.next==='seed'){
  if(t.earliest>roomDay(r))return '最早在 '+dateLabel(t.earliest)+' 触发';
  if(t.gate==='confirm'&&!t.confirmed)return '等待作者确认触发条件';
  if(t.gate==='evidence'&&!mindOf(r,a).history.some(h=>h.seen.statement?.includes(t.trigger)))return '等待亲历或听说「'+trim(t.trigger,18)+'」';
  if(t.gate==='trust'&&(!here(r,b)||trustOf(r,a,b)<t.threshold))return '等待调查者对知情人的信任达到 '+t.threshold;
  if(t.gate==='related'&&!getLine(r,t.tie)?.revealed)return '等待前一条剧情线揭晓';
  if(t.itemId){
   const item=keepsakeById(r,t.itemId);
   if(!item)return '关联物品已不在空间';
   if(item.room47)return '等待从住所收回「'+item.name+'」';
   if(item.hidden)return '物品还藏着，需要先找到它';
   if(item.owner&&item.owner!==a)return '等待'+getLabel(a)+'实际拿到「'+item.name+'」';
   if(item.broken&&t.intact)return '等待修复「'+item.name+'」'
  }
  if(t.site&&!r.map?.places.some(p=>p.id===t.site))return '原触发地点已移除，请重新指定';
 }
 if(!spatial)return '';
 if(!keepsakePresent(r,a))return '等待'+getLabel(a)+'醒来或抵达';
 if(t.next==='seed'){
  if(t.site&&siteFor(r,a)?.id!==t.site)return '等待前往'+lifePosition(r,t.site).name;
  if(t.itemId&&!itemReady(r,keepsakeById(r,t.itemId),a))return '等待调查者接触物品'
 }
 if(['challenge','choice'].includes(t.next)&&(!keepsakePresent(r,b)||!canMeet(r,a,b)))return '等待'+getLabel(a)+'和'+getLabel(b)+'碰面';
 return ''
}
function lineWait(r,t){
 const gate=lineGate(r,t);
 if(gate)return gate;
 if(t.pending)return t.pending==='choice'?'等待你的抉择':'等待导演安排';
 if(t.due>worldMinutes(r))return '下一步最早在 '+atMinute(t.due);
 return '线索已就绪 · '+loomBeats[t.next]
}
function lineRoutine(r,p,phase,options){
 if(phase==='sleep'||!r.lines?.length)return;
 const now=worldMinutes(r),hour=r.time%24;
 if(hour<7||hour>21)return;
 for(const t of r.lines){
  const together=['challenge','choice'].includes(t.next);
  if(t.actor!==p.id&&!(together&&t.keeper===p.id)||t.closed||t.archived42||t.paused||t.due>now+100||t.pending)continue;
  if(!together&&t.next!=='seed'||lineGate(r,t,false))continue;
  const item=t.itemId&&keepsakeById(r,t.itemId);
  const dest=together?r.map.places[0].id:t.site||(item&&!item.owner&&itemSite(r,item));
  const place=options.find(q=>q.id===dest);
  if(!place||lifeMatch(place,who(p.id).lifeShun))continue;
  return {place,activity:together?'短暂停留':'四处走走',why:together?'到常去的地方歇一会儿。':'今天想走这条路。',stay:Math.max(85,t.due-now+60)}
 }
}
// Two threads require a common anchor and actual access to both clues.
// Different investigators only compare their observations face to face.
function lineAnchor(t,u){
 if(t.itemId&&t.itemId===u.itemId)return '同一件物品';
 if(t.site&&t.site===u.site)return '同一处地点';
 if(t.source&&t.source===u.source)return '同一段经历';
 if(t.tie===u.id||u.tie===t.id)return '先后发生的两件事';
 if(t.keeper&&t.keeper===u.keeper)return '都牵涉到'+getLabel(t.keeper);
 return ''
}
function relatedThread(r,t){
 for(const u of storyLines(r)){
  if(t===u||!u.steps||u.next==='seed'||u.closed||u.archived42||u.paused||!lineAnchor(t,u)||t.links.split(',').includes(u.id))continue;
  if(t.actor===u.actor||here(r,u.actor)&&keepsakePresent(r,u.actor)&&canMeet(r,t.actor,u.actor))return u
 }
}
function nextLineScene(r,t){
 const a=t.actor,b=t.keeper;
 if(t.next==='choice')return {beat:'choice',a:b,b:a};
 if(t.next==='challenge')return {beat:'challenge',a,b};
 if(t.next==='reveal')return {beat:'reveal',a,b:''};
 if(t.next==='turn'||t.next==='join'){
  const u=relatedThread(r,t);
  if(u)return {beat:'cross',a,b:a===u.actor?'':u.actor,u};
  const others=r.cast.filter(k=>k!==a&&k!==b&&keepsakePresent(r,k)&&canMeet(r,a,k)&&!truthHolders(t).includes(k));
  const peer=others.sort((x,y)=>trustOf(r,a,y)-trustOf(r,a,x))[0];
  if(t.accident&&peer&&!t.saw&&!t.goal)return {beat:'accident',a,b:peer};
  if(peer&&!t.goal&&trustOf(r,a,peer)>=48&&!t.shared)return {beat:'join',a,b:peer};
  if(b&&canMeet(r,a,b)&&keepsakePresent(r,b))return {beat:'challenge',a,b};
  return {beat:'seek',a,b:''}
 }
 if(t.next==='echo'&&b&&keepsakePresent(r,b)&&canMeet(r,a,b))return {beat:'echo',a,b};
 return {beat:t.next,a,b:''}
}
function autoRoute(r,t){
 const id=t.keeper,c=who(id),f=feelings(r,id,t.actor),p=psyche(r,id);
 if(silentRole(c))return 'leave';
 const locks=String(c.locks||'');
 if(/绝不说谎|不说谎|必须坦白|从不说谎/.test(locks))return 'tell';
 if(/不泄露|不能说出|守口如瓶|必须保密/.test(locks+String(c.intentLimit||'')))return 'hide';
 const trust=f.trust+f.close*.16-f.hate*.35,stress=p.mind[1],direct=p.traits[3];
 // Only the keeper's own experience can tip an undecided response.
 const [,question,anger,fear,,,belong,heard,control,,speak]=moodShift(p);
 const echo=hurtContext(r,id,t.actor),scar=echo&&echo.trigger!=='place'?echo.severity:0;
 const repair=echo&&['regret','guilt'].includes(echo.kind)?scar*.23:0;
 const express=(p.temper[2]-50)*.15+speak*.35+heard*.18;
 const caution=(p.temper[5]-50)*.14+fear*.26+scar*.13;
 const weights={
  tell:Math.max(2,trust+direct*.6-36+express+repair-caution),
  hide:Math.max(5,75-trust*.58-direct*.22+caution-express*.5),
  ask:Math.max(3,14+(100-p.traits[2])*.26+question*.4-control*.18),
  leave:Math.max(2,stress*.55+(100-direct)*.2-trust*.18+anger*.25-belong*.2+caution*.6)
 };
 return weighted(['tell','hide','ask','leave'],k=>weights[k])
}
function lineRemember(t,l,beat){
 t.steps++;t.last=worldMinutes(l);t.lastId=l.id;t.pending='';t.resume='';
 t.due=t.last+720;
 switch(beat){
  case 'seed':t.phase='bud';t.next='seek';break;
  case 'seek':
   if(t.next==='seek'){t.phase='search';t.next='turn';t.due=t.last+1440}
   else {t.phase='turn';t.next=t.keeper?'challenge':'reveal'}
   break;
  case 'accident':case 'join':case 'cross':
   if(beat==='accident')t.saw=true;
   if(l.b)t.helper=l.b;
   t.shared=true;t.phase='turn';t.next=t.keeper?'challenge':'reveal';break;
  case 'challenge':t.phase='conflict';t.next='choice';t.due=t.last;break;
  case 'choice':
   t.phase='climax';t.route=l.decision;
   t.next=l.decision==='ask'||l.decision==='hide'&&t.shared?'reveal':'resolution';
   t.due=t.last+(['hide','leave'].includes(l.decision)?2880:720);break;
  case 'reveal':t.phase='climax';t.next='resolution';break;
  case 'resolution':t.completed=true;t.phase='end';t.next='echo';t.due=t.last+2880;break;
  case 'echo':t.phase='after';t.closed=true;t.next='';break
 }
 if(l.truthTo){t.revealed=true;t.aware=[...new Set([...truthHolders(t),l.truthTo])].join(',')}
}
function runLineScene(r,t,ev,choice='',custom=''){
 const {beat,a,b,u}=ev;
 if(!here(r,a)||!keepsakePresent(r,a)||b&&(!here(r,b)||!keepsakePresent(r,b)||!canMeet(r,a,b)))return;
 const item=t.itemId&&keepsakeById(r,t.itemId);
 const hint=v=>v.surface.replaceAll(v.truth,'那件事').replaceAll(t.truth,'那件事');
 const surface=hint(t);
 const opts={place:siteFor(r,a)?.name||r.sceneName||r.name,item:item&&itemReady(r,item,a)?item.name:'',otherTitle:u?trim(hint(u),38):'',reason:u?lineAnchor(t,u):'',revealed:t.revealed,choice,custom,hint:trim(surface,70),attempt:t.steps};
 const scene=beat==='accident'?{title:'没料到的旁听者',summary:getLabel(a)+'低声复述着那条线索。'+endMark(surface),
 ending:getLabel(b)+'刚好走到近旁，把最后这句话听得清清楚楚。两人的目光碰在了一起。',fact:endMark(surface)+'当时'+getLabel(b)+'也听见了这条线索。',tag:'mystery',delta:-1}:loomScene(r,t,beat,a,b,opts);
 if(!scene)return;
 const learns=beat==='reveal'||beat==='choice'&&choice==='tell';
 if(learns&&!scene.fact?.includes(t.truth))scene.fact=endMark(scene.fact||scene.summary)+endMark(t.truth);
 if(beat==='cross'){
  scene.fact=endMark(scene.fact||scene.summary)+'比对的两条线索分别是「'+surface+'」和「'+hint(u)+'」。';
 }
 if(['join','challenge'].includes(beat)&&b&&!scene.fact?.includes(surface))scene.fact=endMark(scene.fact||scene.summary)+endMark(surface);
 const l=weaveEvent(r,{...scene,a,b,lineId:t.id,beat,decision:choice,truthTo:learns?t.actor:'',crossId:u?.id||'',itemId:t.itemId,causeId:t.lastId||t.source});
 if(!l)return;
 if(u){t.links=[t.links,u.id].filter(Boolean).join(',');u.links=[u.links,t.id].filter(Boolean).join(',')}
 lineRemember(t,l,beat);
 return l
}
function advanceLine(r,t,force=false){
 if(t.closed||t.archived42||t.paused||waitingLine(r)||!force&&t.due>worldMinutes(r))return;
 const gate=lineGate(r,t);
 if(gate){
  if(t.phase!=='sleep'){t.resume=t.phase;t.phase='sleep'}
  return
 }
 if(t.phase==='sleep'){t.phase=t.resume||'bud';t.resume=''}
 const ev=nextLineScene(r,t);
 if(ev.beat==='choice')return prepareDecision(r,t);
 if(!force&&loomMode(r,t)==='director'){t.pending='step';return}
 const l=runLineScene(r,t,ev);
 if(l?.beat==='challenge')prepareDecision(r,t);
 return l
}
function prepareDecision(r,t){
 if(lineGate(r,t))return;
 if(!t.pending){
  t.pending='choice';
  takeNode(r,'choice',trim(t.title,36)+' · 抉择前')
 }
 if(loomMode(r,t)==='auto')return chooseRoute(r,t,'auto')
}
function chooseRoute(r,t,k,custom=''){
 if(!t||t.next!=='choice'||lineGate(r,t)||(!Object.hasOwn(loomRoutes,k)&&k!=='auto'))return;
 const choice=k==='auto'?autoRoute(r,t):k;
 if(choice==='custom'&&!custom.trim())return;
 return runLineScene(r,t,nextLineScene(r,t),choice,custom)
}
function weaveTick(r){
 if(r.minute||waitingLine(r))return;
 if(r.missions43?.length)missionTick43(r);
 if(r.cast.length<2||r.time%24<7||r.time%24>22)return;
 const h=r.time%24;
 const lines=openLines(r).filter(t=>!t.paused).sort((x,y)=>x.due-y.due);
 for(const t of lines){
  const l=advanceLine(r,t);
  if(l||t.pending)return l
 }
 if([9,14,20].includes(h)&&goalTick(r))return;
 if([12,18].includes(h)&&itemTick(r))return;
 if([10,16,21].includes(h))return tideSolo(r);
 if(r.autoLines===false||h!==15||lines.length>=3)return;
 const latest=storyLines(r).find(t=>t.origin==='自由探索');
 if(latest&&worldMinutes(r)-latest.start<6*1440)return;
 const candidates=r.cast.filter(id=>keepsakePresent(r,id)&&!lines.some(t=>t.actor===id));
 if(!candidates.length)return;
 const recent=r.log.slice(0,12).find(l=>!l.weave&&!l.yearKind&&!l.arc&&!l.kind&&!l.sealed&&l.tag==='mystery'&&candidates.includes(l.a));
 const actor=recent?.a||pick(candidates),keeper=pick(r.cast.filter(id=>id!==actor&&who(id)));
 let seed=loomSeed(r,actor,keeper);
 if(!seed||storyLines(r).some(t=>t.surface===seed.surface)){
  if(latest&&worldMinutes(r)-latest.start<21*1440)return;
  seed=loomReturn(r,actor);
  if(!seed)return
 }
 const t=createLine(r,{...seed,actor,keeper,accident:false,origin:'自由探索'});
 if(t)return advanceLine(r,t)
}

// When the original material has run out, reopen one witnessed, public
// encounter as a new question. Only the date, place and title are quoted.
function loomReturn(r,actor){
 const used=new Set(storyLines(r).map(t=>t.source));
 const motifs=[
  ['另一份记录','有两份记录，开头只差一个字，结尾却隔了一整天。','记录者各自记下了事情开始和收尾的日子。那一夜，确实有人一直守到了天明。'],
  ['留给后来的人','有人托人送来一张空白的回帖，背面却写着那天的日期。','那天没赶上的人想重新约个日子，把选日子的机会留给了收信人。'],
  ['光里的痕迹','旧纸折痕里夹着一点蓝色，展开时才露出半个指印。','记录的人手上沾着颜料。纸上那一点蓝，是一幅没画完的画留下的。'],
  ['两种称呼','同一件事在两份笔记里有两个完全不同的名字。','一个名字来自当事人，另一个出自当日做记录的孩子。两人各自记住了最在意的部分。'],
  ['空页','有人将那页记录整齐地沿线拆下，又在原处夹了一张描图纸。','家属借走原件去补齐家书。描图纸上忠实描下了每一笔，连落款都没有改过。'],
  ['旧地重游','当时有人说过一句话，后来竟成了一则谜语的谜面。','那人后来给小辈编了一本谜语集，谜底都藏在自己最珍惜的回忆里。']
 ];
 const [name,detail,truth]=motifs[storyLines(r).filter(t=>t.genre==='return').length%motifs.length];
 for(const l of r.log){
  if(l.weave||l.kind||l.arc||l.motive||l.impulse||l.sealed||l.manual||l.yearKind||used.has(l.id)||![l.a,l.b].includes(actor)||roomDay(r)-roomDay(l)<7)continue;
  const surface='翻到'+dateLabel(roomDay(l))+'在'+l.place+'的那一页，「'+trim(l.title,22)+'」旁边还有一行小字。'+detail;
  if(!storyLines(r).some(t=>t.surface===surface))return {title:name+' · '+trim(l.title,20)+' · '+shortDate(roomDay(l)),source:l.id,surface,truth,genre:'return'}
 }
}
