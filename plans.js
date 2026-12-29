'use strict';
// One journal is shared by the clock, diary and studio. A chapter belongs to
// the people who experienced it, not to everyone who knows about its origin.
const stageNames={vow:'许下约定',kept:'如约而至',missed:'失约',mended:'弥补失约',set:'个人心愿',blocked:'遇到阻碍',aid:'寻求帮助',step:'取得进展',share:'分享进展'};
Object.assign(memoryKinds,stageNames);
const stageOf=line=>line.events.at(-1).stage;
const lastBeat=line=>line.events.at(-1);
const here=(r,id)=>!!id&&r.cast.includes(id)&&!!who(id)&&!!getPerson(r,id);
const allyOf=line=>line.events.find(e=>e.stage==='aid')?.b;
const onHold=(r,line)=>!here(r,line.origin.a)||(line.origin.arc==='pledge'&&!here(r,line.origin.b))||(stageOf(line)==='step'&&allyOf(line)&&!here(r,allyOf(line)));
const finished=line=>['kept','mended','share'].includes(stageOf(line))||(stageOf(line)==='step'&&!allyOf(line));
function wishesOf42(r,id){
 return indexRoom(r).arcs.filter(line=>line.origin.arc==='wish'&&line.origin.a===id)
}
function nextWish42(r,id){
 const started=new Set(wishesOf42(r,id).map(line=>line.origin.subject));
 return profileWishes42(who(id)).find(subject=>!started.has(subject))||''
}
const arcLines=r=>indexRoom(r).arcs.slice().sort((a,b)=>lastBeat(b).time-lastBeat(a).time);
function recordPlan(r,meta,subject,heading,opening,closing,change,mood,otherMood,concurrent=false){
 const {a,b,stage,arc}=meta;
 if(stage!=='missed'&&!canMeet(r,a,b))return;
 const reverse=arc==='pledge';
 const [from,to]=reverse?[b,a]:[a,b];
 const before=b?trustOf(r,from,to):0;
 const trust=b?trustAfter(r,from,to,change,true):0;
 if(change&&b)setTrust(r,from,to,trust);
 if(!concurrent)spendEncounter(r,[a,b]);
 for(const p of r.people){
  if(!r.cast.includes(p.id))continue;
  if(p.id===a||p.id===b){p.mood=p.id===a?mood:otherMood;p.last=r.time;p.energy=maxMin(p.energy-4)}
  else if(!concurrent)p.energy=maxMin(p.energy+4)
 }
 const body=opening+'\n\n'+closing;
 const l={id:uid(),time:r.time,weather:r.weather,place:r.name,kind:stage,subject,title:heading,summary:opening,body,tag:arc==='pledge'?'bond':'mystery',
  na:who(a).name,nb:b?who(b).name:'',trust,delta:trust-before,reverse,moodA:mood,moodB:otherMood||'',fact:body,manual:false,...meta};
 return recordEncounter(r,l)
}
function openPledge(r,a,b,subject,hours,plan='auto',from='',automatic=false){
 if(!here(r,a)||!here(r,b)||a===b||!Number.isInteger(hours)||hours<1||hours>168||!['auto','keep','miss'].includes(plan)||typeof subject!=='string')return;
 subject=subject.trim();
 if(!subject||subject.length>500)return;
 const db=indexRoom(r),related=from?incident(r,from):null;
 if(from&&(!related||!related.holders.has(a)||!related.holders.has(b)||related.secret||related.origin.arc))return;
 if(db.arcs.some(line=>line.origin.a===a&&line.origin.b===b&&line.origin.subject===subject&&stageOf(line)==='vow'))return;
 const n=who(a).name,m=who(b).name,deadline=eventHour(r)+hours;
 const aside=related?'想起先前的那段插曲，':'';
 const opening=aside+n+'答应了'+m+'一件事。'+endMark(subject);
 const voice=who(a).traits[3]>55?'“我答应你。到时候，你来找我兑现。”':'“我怕自己说得太轻，你听不见。”'+n+'又认真地说了一遍。';
 return recordPlan(r,{a,b,arc:'pledge',stage:'vow',deadline,plan,related:related?.origin.id||'',manual:!automatic},subject,'约好在'+readableTime(deadline,r.minute),opening,
  voice+'\n\n'+m+'把时间写在掌心。'+readableTime(deadline,r.minute)+'，还剩 '+hours+' 小时。',0,'郑重','期待')
}
function wishProse(o,stage,person,other){
 const rec=Object.hasOwn(wishScenes,o.subject)?wishScenes[o.subject]:null;
 const frame=rec?.[({set:'first',blocked:'obstacle',aid:'help',step:'done'})[stage]];
 const n=person.name,m=other?.name||'';
 if(frame)return fillNames(frame,{na:n,nb:m});
 const bold=person.traits[2]>60,quiet=person.traits[0]<37;
 const clue=/寻找|找到|找回|追查|查明|真相|解开|调查|线索|秘密|找出|下落|寻/.test(o.subject);
 const craft=/学|练|完成|制作|画|写|造|研究|训练|提升|掌握|修复/.test(o.subject);
 if(stage==='set')return clue?n+'把记得的地点一一写下，用笔尖沿着名字向前找，最后停在两个同时出现过的字上。':craft?n+'把要做的事拆成几步。纸上写了好几行，只有第一行旁边画了个圈。今天就从这里开始。':
  bold?n+'原本还在盘算要等到什么时候。等回过神，已经起身走到了门口。“算了，今天就去试。”':n+'先给自己留出一个不会被打扰的钟头。想了很久的事，终于有了开头。';
 if(stage==='blocked')return clue?'事情偏偏卡在最有把握的地方。'+n+'又翻了一遍旧记录，同一个名字竟然出现了两次，时间却差了整整一年。':craft?'第二次尝试仍然停在同一个地方。'+n+'把两份记录叠起来，对着光一看，原来从第一步就有了细小的偏差。':
  n+'试了两遍，才承认原先的打算行不通。'+(quiet?'那张写了又改的求助字条，又被塞回了衣袋里。':'有个念头冒了出来。要是从最后一步往回想呢？');
 if(stage==='aid')return n+'把那张折了好几次的纸递给'+m+'。“这件事，我一个人有点想不明白。”\n\n'+m+'没有接过笔，只是把纸转了半圈。“换到我这边来看呢？”';
 if(stage==='step')return clue?n+'总算分清了两份记录的先后。沿着最早的那个日期，终于找到了下一处可以查证的线索。':craft?n+'把起初的步骤重新做了一遍。这回，卡了那么久的地方竟顺顺当当地过去了。笔尖在那一行末尾打了个小小的勾。':
  n+'把原计划倒过来想，终于找到了一个今天就能做到的办法。这次顺利多了。'+n+'在纸上划掉第一项，又慢慢写下第二项。'
}
function startWish(r,a,subject,automatic=false){
 if(!here(r,a)||typeof subject!=='string')return;
 subject=subject.trim();
 if(!subject||subject.length>600)return;
 if(wishesOf42(r,a).some(l=>!finished(l)&&l.origin.subject===subject))return;
 const x=who(a),o={a,b:'',stage:'set',arc:'wish',manual:!automatic};
 return recordPlan(r,o,subject,'只写给自己的心愿',x.name+'决定为「'+subject+'」做点什么。',wishProse({subject},'set',x),0,'专注')
}
function advanceArc(r,rootId,stage,helperId='',directed=true,concurrent=false){
 const line=incident(r,rootId),o=line?.origin;
 if(!o?.arc||rootId!==o.id||finished(line)||onHold(r,line))return;
 const prev=stageOf(line),a=o.a,x=who(a),n=x.name,subject=o.subject;
 const meta={a,arc:o.arc,stage,ref:o.id,cause:lastBeat(line).id,manual:directed};
 if(o.arc==='pledge'){
  const b=o.b,m=who(b).name;
  const target=concurrent?r.time:eventHour(r);
  if(!((prev==='vow'&&target>=o.deadline&&['kept','missed'].includes(stage))||(prev==='missed'&&stage==='mended')))return;
  if(stage==='kept'&&(o.plan==='miss'||target>o.deadline))return;
  if(stage==='missed'&&o.plan==='keep'&&target*60+(r.minute||0)===whenDue(o)&&(!r.map||(canMeet(r,a,b)&&(!o.site||getPerson(r,a).at===o.site))))return;
  const promise='「'+subject+'」';
  const extra=fulfilment(o,n,m);
  const about='说好的'+promise+'，这一次没有落空。'+extra;
  const tense=trustOf(r,b,a)<45;
  if(stage==='kept')return recordPlan(r,{...meta,b},subject,'说到做到',n+'按时兑现了对'+m+'的承诺。'+about,
    m+'隔着好几步就认出了来人。'+(tense?'原本想好的那句质问没能说出口。沉默了好一会儿，才轻声说了句“谢谢”。':'“我就知道。”话虽如此，直到这时，'+m+'才慢慢松开了攥在手里的纸条。'),6,'踏实','安心',concurrent);
  if(stage==='missed')return recordPlan(r,{...meta,b},subject,'等过了约定的时间',atMinute(whenDue(o))+' 已经过去，'+n+'没能兑现对'+m+'的承诺。'+promise+'，还没有办到。',
    m+'把掌心里写着的时间一点点擦掉。'+(tense?'“早该想到的。”这四个字轻得连自己都快听不清。':'“是不是有什么事耽搁了？”这个理由已经想了好几遍，连自己都觉得牵强。')+(r.map&&!canMeet(r,a,b)?'\n\n两人没能碰上面。那句道歉，得等到下次相见时再说了。':'\n\n等两人终于碰面，'+n+'低下了头。“对不起，我没做到。”'),-9,'愧疚','失望',concurrent);
  return recordPlan(r,{...meta,b},subject,'迟来的兑现',n+'终于补上了那次失约。'+promise+'，这次真的做到了。',
    '“迟到的那段时间，还得算在我头上。”'+n+'没再找借口。\n\n'+m+'点了点头。“我记住了。下次来不了，早点告诉我。”',4,'释然','迟疑',concurrent)
 }
 const legal={set:['blocked'],blocked:['aid','step'],aid:['step'],step:['share']};
 if(!legal[prev]?.includes(stage))return;
 const b=stage==='aid'?helperId:stage==='share'?allyOf(line):'';
 if((stage==='aid'||stage==='share')&&(!here(r,b)||b===a))return;
 const y=who(b),m=y?.name;
 const texts={
  blocked:['卡在了这里',n+'追寻「'+subject+'」时，遇到了一道意料之外的难题。','犹豫'],
  aid:['这次想请你帮忙',n+'只把「'+subject+'」这份心愿和眼前的难处告诉了'+m+'。','感激'],
  step:['迈出关键的一步',n+'在「'+subject+'」这件事上有了新的进展。','振奋'],
  share:['第一个想告诉的人',n+'特地去找了'+m+'，把「'+subject+'」的新进展说给对方听。','愉快']
 };
 const [title,summary,mood]=texts[stage];
 const closing=stage==='share'?'“上次你帮我想过办法，所以这件事，我想让你第一个知道。”\n\n'+m+'没忍住笑了起来。“那就把经过再讲一遍吧。从头讲。”':wishProse(o,stage,x,y);
 return recordPlan(r,{...meta,b},subject,title,summary,closing,b?3:0,mood,b?'欣慰':'',concurrent)
}
function duePledges(r,at){
 return indexRoom(r).arcs.filter(l=>stageOf(l)==='vow'&&whenDue(l.origin)<=at*60+(r.minute||0)&&!onHold(r,l)).sort((s,t)=>s.origin.deadline-t.origin.deadline)
}
function settlePledge(r,line,concurrent=false){
 const o=line.origin,x=who(o.a),p=getPerson(r,o.a);
 const {traits,mind}=psyche(r,o.a);
 const odds=maxMin(32+trustOf(r,o.a,o.b)*.36+(100-traits[2])*.20+mind[5]*.17-(mind[1]-20)*.20+(traits[10]-50)*.12+p.energy*.15+(/承诺|守信|负责|重诺/.test(x.personality+' '+x.locks)?18:0)-(['戒备','不悦','紧张'].includes(p.mood)?10:0),15,96);
 const kept=(!r.map||(canMeet(r,o.a,o.b)&&(!o.site||o.site===p.at)))&&(concurrent?r.time:eventHour(r))*60+(r.minute||0)<=whenDue(o)&&(o.plan==='keep'||(o.plan==='auto'&&Math.random()*100<odds));
 return advanceArc(r,o.id,kept?'kept':'missed','',false,concurrent)
}
// If a manually chosen event or another promise occupies the same hour, keep
// both records and resolve all appointments against the same clock.
function settleTogether(r){for(const line of duePledges(r,r.time))settlePledge(r,line,true)}
function pendingRepairs(r){
 return Array.from(indexRoom(r).rumors).filter(line=>r.cast.some(id=>line.holders.get(id)?.incorrect))
}
function planImpulse(r,a,b){
 const lines=indexRoom(r).arcs;
 for(let i=lines.length-1;i>=0;i--){
  const l=lines[i],o=l.origin;
  if(o.arc==='pledge'&&o.a===b&&o.b===a){
   if(stageOf(l)==='missed')return -16;
   if(lastBeat(l).time>r.time-24)return stageOf(l)==='kept'?9:stageOf(l)==='mended'?3:0
  }
 }
 return 0
}
function futureLead(r){
 const pursuing=new Set(indexRoom(r).arcs.filter(l=>l.origin.arc==='wish'&&!finished(l)).map(l=>l.origin.a));
 const members=r.cast.filter(id=>here(r,id)&&canJoin(r,id)&&nextWish42(r,id));
 return members.sort((a,b)=>Number(pursuing.has(a))-Number(pursuing.has(b))||getPerson(r,a).last-getPerson(r,b).last)[0]
}
function scheduledPlan(r){
 const due=duePledges(r,eventHour(r));
 if(due.length)return settlePledge(r,due[0]);
 const prev=r.log[0];
 if(!prev||r.log.length<2||(!prev.ref&&prev.manual&&!prev.arc)||prev.kind==='confide')return;
 const now=eventHour(r),lines=indexRoom(r).arcs;
 // Someone who passed on a rumor may feel responsible for correcting it.
 if((prev.kind==='verify'||prev.kind==='correct')&&prev.wasWrong){
  const line=incident(r,prev.id),id=prev.kind==='verify'?prev.a:prev.b;
  const opt=memoryOptions(r,line).find(q=>q.kind==='correct'&&q.a===id&&line.holders.get(q.b)?.source===id);
  if(opt&&Math.random()<.65)return enactMemory(r,opt)
 }
 for(const line of lines){
  if(finished(line)||onHold(r,line))continue;
  if(!canMeet(r,line.origin.a,line.origin.arc==='pledge'?line.origin.b:stageOf(line)==='step'?allyOf(line):''))continue;
  const o=line.origin,elapsed=now-lastBeat(line).time;
  if(stageOf(line)==='missed'&&elapsed>=7&&(elapsed>=28||Math.random()<.12))return advanceArc(r,o.id,'mended','',false);
  if(o.arc!=='wish'||elapsed<5||prev.arc==='wish')continue;
  if(elapsed<14&&Math.random()>.32)continue;
  let next=({set:'blocked',blocked:'step',aid:'step',step:'share'})[stageOf(line)],id='';
  // Authored private wishes stay private unless the author explicitly asks for help.
  if(stageOf(line)==='blocked'&&!o.manual){
   const candidates=r.cast.filter(cid=>cid!==o.a&&here(r,cid)&&canMeet(r,o.a,cid)&&trustOf(r,o.a,cid)>=55);
   if(candidates.length&&Math.random()<.30+psyche(r,o.a).traits[0]/200+psyche(r,o.a).mind[3]/250){
    id=weighted(candidates,cid=>trustOf(r,o.a,cid)*encounterWeight(r,o.a,cid));next='aid'
   }
  }
  return advanceArc(r,o.id,next,id,false)
 }
 if(r.autoPledges!==false&&!prev.arc&&prev.ref&&!lines.some(l=>l.origin.arc==='pledge'&&!finished(l))){
  const pledge=spontaneousPledge(r,prev);
  if(pledge)return pledge
 }
 if(r.autoWishes!==false&&prev.arc!=='wish'&&now%12===0&&lines.filter(l=>l.origin.arc==='wish'&&!l.origin.manual&&!finished(l)&&!onHold(r,l)).length<2){
  const id=futureLead(r);if(id)return startWish(r,id,nextWish42(r,id),true)
 }
}
function spontaneousPledge(r,prev){
 if(!['recur','reckon','correct','verify'].includes(prev.kind))return;
 const line=incident(r,prev.id),o=line.origin;
 if(line.secret||!here(r,prev.a)||!here(r,prev.b)||indexRoom(r).arcs.some(l=>l.origin.related===o.id))return;
 const prior=indexRoom(r).arcs.findLast(l=>l.origin.arc==='pledge'&&!l.origin.manual);
 if(prior&&r.time-prior.origin.time<36)return;
 const a=prev.kind==='reckon'?prev.b:prev.a,b=a===prev.a?prev.b:prev.a;
 if(Math.random()>(prev.wasWrong ? .46 : .14)+trustOf(r,a,b)/1000)return;
 const repair=prev.kind!=='recur';
 const subject=repair?'把核实过的经过写成一封信，亲手带来':'再留一个傍晚，把上次没聊完的话说完';
 const hours=repair?12:((18-eventHour(r)%24+24)%24||24);
 return openPledge(r,a,b,subject,hours,'auto',o.id,true)
}
function fulfilment(o,n,m){
 if(/(信|纸条|明信片)/.test(o.subject)&&/带来|寄|写|送|转交/.test(o.subject))return '信封的折角压得很平，'+n+'握得太紧，松手后指腹上还留着一道红痕。';
 if(/傍晚.*聊完/.test(o.subject))return '窗边摆好了两把椅子。'+n+'往旁边挪了挪，把看得见落日的那个位置留给了'+m+'。';
 if(/修好|修复|修补/.test(o.subject))return '修补的地方仍然能看出痕迹。'+n+'指给'+m+'看，又把最后那点碎屑小心地拂干净。';
 if(/赴约|见面|等我/.test(o.subject))return '最后一声钟响还没落下，'+n+'已经站在了约好的地方。';
 return ''
}
function planPersonal(l,id){
 const own=l.a===id,n=l.na,m=l.nb,g='「'+l.subject+'」';
 const v={
  vow:own?'我答应了'+m+'，要做到'+g+'。约定的时间是'+atMinute(whenDue(l))+'。':n+'答应我'+g+'。我记下了时间，'+atMinute(whenDue(l))+'。',
  kept:own?'答应'+m+'的事，我按时做到了。'+g+'。':n+'按约做到了'+g+'。原来等到一个人说话算话，会让人这么安心。',
  missed:own?'我让'+m+'白等了。那句关于'+g+'的承诺，我没能守住。':'等到最后，'+n+'也没能做到'+g+'。下次再听到承诺，我大概会先犹豫一下。',
  mended:own?'之前失约的事，我今天终于补上了。'+g+'。':n+'补上了那次失约。'+g+'。我愿意再试着相信一次，但那段等待我还记得。',
  set:'我终于开始为'+g+'做点什么了。',
  blocked:'关于'+g+'，今天遇到了一个难处。',
  aid:own?'我把'+g+'的事告诉了'+m+'，还请对方帮我想了想办法。':n+'把'+g+'的事悄悄告诉了我。接下来能不能成，我还不知道。',
  step:'今天，我离'+g+'又近了一点。',share:own?'我把'+g+'的进展第一个告诉了'+m+'。':n+'告诉我，'+g+'有进展了。听到这个消息，真替对方高兴。'
 };
 const detail=['set','blocked','step'].includes(l.stage)?'\n'+personWords(l.body.slice(l.summary.length).trim(),l,id):'';
 return {title:l.title,body:v[l.stage]+detail,mode:l.arc==='pledge'?'约定':l.b?'共同经历':'独处',mood:own?l.moodA:l.moodB,time:l.time}
}

function validPlanEvent(l,id){
 if(!l.arc)return !Object.hasOwn(stageNames,l.kind);
 if(!Object.hasOwn(stageNames,l.stage)||l.kind!==l.stage||typeof l.subject!=='string'||!l.subject.trim()||typeof l.fact!=='string'||(l.related&&!id(l.related)))return false;
 if(l.arc==='pledge'){
  return id(l.b)&&l.a!==l.b&&['vow','kept','missed','mended'].includes(l.stage)&&(l.stage==='vow'?Number.isInteger(l.deadline)&&l.deadline>l.time&&!l.ref&&['auto','keep','miss'].includes(l.plan):!!l.ref)
 }
 if(l.arc!=='wish'||!['set','blocked','aid','step','share'].includes(l.stage))return false;
 return (l.stage==='set'?!l.ref:!!l.ref)&&(['aid','share'].includes(l.stage)?id(l.b)&&l.b!==l.a:l.b==='')
}
