'use strict';
// Only this tab controls an actor. Nothing in a checkpoint or an imported save
// should grant access to a prior session, provider or unsent draft.
let session39=null;
function player39(r){
 const s=session39;
 return s&&s.room===r&&s.world===w&&page==='space'&&r?.cast.includes(s.me)&&who(s.me)?s.me:''
}
function validPlayRoom39(r,id){
 return (!('lastActor39'in r)||id(r.lastActor39))&&(!('novel39'in r)||typeof r.novel39==='boolean')
}
function validPlayEvent39(l,id){
 if('dueMinute39'in l&&(l.arc!=='pledge'||![0,10,20,30,40,50].includes(l.dueMinute39)))return false;
 if(!l.rp39&&!l.mail39)return true;
 if(!id(l.b)||l.a===l.b||l.kind||l.ref||l.ensemble||l.weave||!tagList.includes(l.tag))return false;
 if(l.mail39)return id(l.mail39)&&!!l.sealed&&!l.crowd&&!l.rp39;
 return ['invite','talk'].includes(l.rp39)&&['say39','reply39','action39','intent39','offer39','choice39','narrate39','letter39','playerLine39','volume39','face39','tone39','responseTo39','item39','engine39'].every(k=>!(k in l)||typeof l[k]==='string')&&
  (!l.item39||id(l.item39))&&(!l.responseTo39||id(l.responseTo39))&&(!l.circle39||Number.isSafeInteger(l.circle39))&&(!l.crowd||!l.sealed)&&(!l.letter39||l.letter39!=='private'||l.sealed)
}
function release39(){
 if(!session39)return;
 stopReply39();session39=null
}
function present39(r,a){
 return canJoin(r,a)?onSite(r,getPerson(r,a)?.at).filter(id=>id!==a&&who(id)):[]
}
function partners39(r,a,b){return !!(a&&b&&a!==b&&here(r,a)&&here(r,b)&&canMeet(r,a,b))}
function pending39(r,a,b=''){
 const limit=worldMinutes(r)-720;
 const seen=new Set();
 for(const e of r.log){
  if(worldMinutes(e)<limit)break;
  if(!e.rp39||e.a!==a||b&&e.b!==b)continue;
  if(e.responseTo39&&!['稍后'].includes(e.choice39)&&e.letter39!=='wait')seen.add(e.responseTo39);
  if(e.rp39==='invite'&&!seen.has(e.id)&&partners39(r,a,e.b))return e
 }
}
function startPlay39(r,id){
 if(!r||!here(r,id))return;
 pauseClock(false);stopModel();release39();modal.close();spaceSetup=null;
 if(page!=='space')navigate('space');
 const p=getPerson(r,id);
 if(p.asleep&&siteFor(r,id))lifeRest(r,p,siteFor(r,id),'醒来','醒来看看周围。',10);
 const present=present39(r,id),recent=r.log.find(l=>l.rp39&&[l.a,l.b].includes(id)&&present.includes(l.a===id?l.b:l.a));
 const target=pending39(r,id)?.b||(recent&&(recent.a===id?recent.b:recent.a))||present[0]||'';
 session39={world:w,room:r,me:id,to:target,options:{},draft:'',limit:32,mode:'基础模拟',next:worldMinutes(r)+30,hold:worldMinutes(r)+30,tip:''};
 r.lastActor39=id;save();render();window.scrollTo(0,0)
}
function attachActor39(c){
 const r=activeRoom();
 if(!r||!c||!who(c.id))return;
 if(!r.cast.includes(c.id))r.cast.push(c.id);
 if(!getPerson(r,c.id))r.people.push(makePerson(c.id,r.time));
 if(r.map)ensureLife(r);
 syncLineCast(r);syncAccounts46(r);bodyBegin39(r,{bodyOn:r.bodyOn!==false});startPlay39(r,c.id)
}
actions.exit39=()=>{release39();modal.close();render();window.scrollTo(0,0)};
actions.avatar39=()=>{
 if(!activeRoom())return;
 actions.editChar('');
 $('#modalTitle').textContent='创建化身';
 $('.mfoot .primary',modal).id='enterAvatar39';
 $('.mfoot .primary',modal).textContent='加入空间并扮演'
};
actions.enter39=id=>startPlay39(activeRoom(),id);
actions.choose39=()=>{
 pauseClock(false);
 const r=activeRoom();
 if(!r||spaceSetup){
  if(page!=='space')navigate('space');
  else modal.close();
  toast('先选好同伴并开始模拟，再点「扮演」进入故事。');return
 }
 const id=player39(r);
 show(id?'切换扮演角色':'选择扮演角色',`<p class="sub">${esc(r.name)}　·　${atMinute(worldMinutes(r))}<br>你只会看到自己经历、目击或听说的事。时间由你推进，退出后角色会恢复自主行动。</p>
 <div class="pick39">${r.cast.filter(who).map(x=>`<button data-act="enter39" data-id="${esc(x)}" class="${(id||r.lastActor39)===x?'mine':''}">${ava(who(x),'')}<div><b>${esc(getLabel(x))}</b><small>${id===x?'正在扮演':r.lastActor39===x?'上次扮演':esc(who(x).role||'同行者')}</small></div></button>`).join('')}</div>`,
 btn('新建化身','avatar39','plus','btn soft')+(id?btn('退出扮演','exit39','back'):btn('取消','close')),'medium')
};
function focus39(id){
 const s=session39;
 if(!s||id===s.to)return;
 s.saved??=new Map();
 if(s.to)s.saved.set(s.to,{draft:s.draft,options:s.options});
 const next=s.saved.get(id);
 s.draft=next?.draft||'';s.options=next?.options||{};s.to=id;s.limit=32;s.tip=''
}
actions.target39=id=>{
 const r=activeRoom(),a=player39(r);
 if(!partners39(r,a,id))return toast('对方暂时不在这里');
 focus39(id);session39.hold=worldMinutes(r)+30;modal.close();render()
};
function record39(r,d){
 const {a,b}=d;
 if(!a||!b||a===b||!who(a)||!who(b))return;
 const before=trustOf(r,b,a),trust=trustAfter(r,b,a,d.delta||0,Math.abs(d.delta||0)>=4);
 if(trust!==before)setTrust(r,b,a,trust);
 const cold=d.delta<0||d.outcome==='cold',long=d.volume39==='大声'||d.volume39==='喊叫';
 const audience=long&&!d.letter39&&!d.offer39&&!d.mail39?onSite(r,getPerson(r,a)?.at):[];
 const e={...d,id:uid(),time:r.time,weather:r.weather,manual:true,na:getLabel(a),nb:getLabel(b),reverse:true,trust,delta:trust-before,
  sealed:audience.length<3,place:d.mail39?'私人通讯':r.sceneName||r.name,tag:d.tag||'calm',summary:d.summary||d.body,body:d.body,
  moodA:cold?'迟疑':'平静',moodB:cold?'戒备':d.tag==='care'?'安心':'平静',outcome:cold?'cold':'warm'};
 if(!e.sealed)e.crowd=audience.join(',');
 if(!e.mail39)for(const p of [getPerson(r,a),getPerson(r,b)])if(p){p.last=r.time;p.mood=p.id===a?e.moodA:e.moodB}
 return recordEncounter(r,e)
}
function invite39(r,a,b,type=''){
 if(!partners39(r,a,b)||pending39(r,a))return;
 const v=voice39Invite(r,a,b,type);
 if(!v)return;
 const body=[v.narration,v.text?getLabel(b)+'说：“'+v.text+'”':''].filter(Boolean).join('\n');
 return record39(r,{a,b,rp39:'invite',reply39:v.text,offer39:v.type,narrate39:v.narration||'',circle39:v.circle||0,title:v.title||'有人找你',body,delta:0})
}
function give39(r,x,receiver,event){
 if(!x||x.room47||keepsakeDue(x)||!partners39(r,x.owner,receiver))return;
 const previous=x.owner;
 x.owner=receiver;x.site='';x.hidden=false;
 noteKeepsake(r,x,'赠送 · '+getLabel(previous)+' → '+getLabel(receiver),event);
 return true
}
function pledge39(r,a,b,subject,until,plan='auto'){
 if(!partners39(r,a,b)||!subject||until-worldMinutes(r)<60||until%10!==0)return;
 if(indexRoom(r).arcs.some(line=>line.origin.a===a&&line.origin.b===b&&line.origin.subject===subject&&stageOf(line)==='vow'))return;
 const deadline=Math.floor(until/60);
 const e=recordPlan(r,{a,b,arc:'pledge',stage:'vow',deadline,plan,related:'',manual:true},subject,'约好在'+atMinute(until),getLabel(a)+'和'+getLabel(b)+'约好了，'+endMark(subject),'两人确认了时间，'+atMinute(until)+'。',0,'郑重','期待',true);
 if(e)e.dueMinute39=until%60;
 return e
}
function otherLine39(b,v){return [v.narration,v.reply?getLabel(b)+'说：“'+v.reply+'”':''].filter(Boolean).join('\n')}
function myLine39(a,t){
 const cues=[t.face,t.tone,t.volume&&t.volume!=='正常'?t.volume:''].filter(Boolean).join('、');
 const named=getLabel(a);
 const action=t.action==='递出物品'&&t.itemName?'递出「'+t.itemName+'」':t.action;
 return named+(cues?'（'+cues+'）':'')+(action?(' · '+action):'')+(t.text?(action?'，':'')+'“'+t.text+'”':!action?'，'+({接受:'点头应下了。',拒绝:'婉拒了这个提议。',稍后:'示意自己需要一点时间。',忽略:'把注意力转到了别处。',沉默:'沉默了片刻。'}[t.choice]||'没有说话。'):'')
}
function commitTurn39(r,a,b,t,v,engine='基础模拟'){
 if(!partners39(r,a,b)||a!==player39(r))return;
 const s=session39,op=pending39(r,a,b),item=t.item&&keepsakeById(r,t.item);
 if(t.item&&(!item||item.room47||item.owner!==a||keepsakeDue(item)))return;
 const text=myLine39(a,t),ending=otherLine39(b,v);
 const body=[text,ending].filter(Boolean).join('\n\n');
 const l=record39(r,{a,b,rp39:'talk',say39:t.text||'',reply39:v.reply||'',intent39:v.intent||'',action39:t.action||'',volume39:t.volume||'',face39:t.face||'',tone39:t.tone||'',
  circle39:op?.circle39||0,responseTo39:t.offer&&t.choice&&op?op.id:'',choice39:t.choice||'',offer39:t.offer||'',playerLine39:text,accept39:!!v.accepted,narrate39:v.narration||'',letter39:v.letter||'',engine39:engine,
  title:v.title||'一段交谈',body,tag:v.tag||'calm',delta:v.delta||0});
 if(v.accepted&&item&&give39(r,item,b,l.id))l.item39=item.id;
 if(t.offer==='赠礼'&&t.choice==='接受'&&v.accepted&&!item){
  const present=makeKeepsake(r,{name:t.itemName||'小小的礼物',owner:b,description:getLabel(b)+'送的纪念品。'});
  if(give39(r,present,a,l.id))l.item39=present.id
 }
 if(t.plan&&v.accepted&&v.intent==='同行'&&!v.letter){
  const q=pledge39(r,a,b,t.plan,worldMinutes(r)+t.inHours*60);
  if(q)l.agreed39=q.id
 }
 if(v.letter==='tomorrow'&&v.accepted)pledge39(r,a,b,'带上怀表，在观星台相见', (roomDay(r)+1)*1440+21*60,'keep');
 if(v.accepted&&!v.letter&&!t.plan&&(v.intent==='同行'||t.offer==='同行'&&t.choice==='接受')){s.walkWith=b;s.walkUntil=worldMinutes(r)+120}
 if(v.intent==='告别'||v.leave){s.hold=0;s.walkWith='';s.walkUntil=0;s.farewell=b;s.awayUntil=worldMinutes(r)+30}
 else s.hold=worldMinutes(r)+30;
 if(t.choice==='稍后')s.next=worldMinutes(r)+60;
 s.draft='';s.options={};s.limit=32;
 roleAdvance39(r,10,true);
 return l
}
// The player is never picked as an autonomous speaker. The rest of the cast
// still travels and interacts. Promises and deliveries use the same clock.
function roleAdvance39(r,minutes,chat=false){
 const a=player39(r),s=session39;if(!a)return 0;
 const start=worldMinutes(r),p=getPerson(r,a);
 const had=pending39(r,a),mail=mail39Count(r,a);
 for(let m=0;m<minutes;m+=10){
  const now=worldMinutes(r)+10;
  const frozen=new Set([a]);
  if(s.hold>=now&&partners39(r,a,s.to))frozen.add(s.to);
  if(s.walkUntil>=now&&partners39(r,a,s.walkWith))frozen.add(s.walkWith);
  if(r.map){
   mapClock(r,frozen);
   if(p.to&&p.eta<=now)lifeArrive(r,p);
   if(p.at&&!lifeAt(r,p))lifeRest(r,p,r.map.places[0],'回到集合点','先前的地点已关闭。',10)
  }else{
   r.minute=(r.minute||0)+10;
   if(r.minute>=60){r.minute=0;r.time++;if(r.time%24===0)onNewDay(r)}
   bodyTick39(r)
  }
  mail39Tick(r);
  const before=r.log.length;
  clocking.add(r);
  try{
   settleTogether(r);
   if(!r.minute&&!shouldDecide(r)&&!(r.missions43?.length&&missionTick43(r,frozen))){
    const groups=availableGroups(r).map(g=>g.filter(x=>!frozen.has(x))).filter(g=>g.length>=2);
    if(groups.length&&!scheduleOther39(r,frozen))stepRoom(r,null,pick(groups))
   }
  }finally{clocking.delete(r)}
  const peers=present39(r,a);
  if(!peers.includes(s.to))focus39(peers[0]||'');
  const settled=r.log.slice(0,r.log.length-before).some(l=>l.arc==='pledge'&&[l.a,l.b].includes(a));
  if(!chat&&now>=s.next&&peers.length&&!pending39(r,a)&&!p.to&&!settled){
   const candidates=peers.filter(id=>s.farewell!==id||s.awayUntil<=now);
   const person=candidates.length&&weighted(candidates,id=>socialWeight(r,id,a)*bodyWeight39(r,id));
   s.next=now+({quiet:360,busy:90}[r.activity]||180);
   if(person&&invite39(r,a,person)){focus39(person);s.hold=now+30;break}
  }
  if(!chat&&(settled||!had&&pending39(r,a)||mail39Count(r,a)>mail))break
 }
 return worldMinutes(r)-start
}
function scheduleOther39(r,frozen){
 const ev=nextMemory(r);
 if(ev&&!frozen.has(ev.a)&&!frozen.has(ev.b))return enactMemory(r,ev)
}
actions.wait39=n=>{
 const r=activeRoom(),a=player39(r);if(!a||session39.busy)return;
 const from=worldMinutes(r),initial=mail39Count(r,a);
 const duration=roleAdvance39(r,Number(n));
 session39.tip=mail39Count(r,a)>initial?'收到了新消息':pending39(r,a)?'有人在等你回应':'时间过去了 '+spanMinutes(duration);
 if(worldMinutes(r)>from){modal.close();save();render()}
};
actions.travel39=id=>{
 const r=activeRoom(),a=player39(r),s=session39;
 if(!a||!r.map||s.busy)return;
 const mate=s.walkUntil>worldMinutes(r)&&partners39(r,a,s.walkWith)?s.walkWith:'';
 const err=travelOrder(r,a,id);if(err)return toast(err);
 const alone=mate&&travelOrder(r,mate,id);
 focus39('');modal.close();save();render();
 if(alone)toast(getLabel(mate)+'无法跟上这趟行程')
};
actions.arrive39=()=>{
 const r=activeRoom(),a=player39(r),p=getPerson(r,a);
 if(!a||!p.to||session39.busy)return;
 actions.wait39(String(Math.max(10,p.eta-worldMinutes(r))))
};
