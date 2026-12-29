'use strict';
const {mail39Tick,validMail39,mail39Send,mail39Count,mail39Button}=(()=>{

const methods={
 手机:[0,0,0],短信:[0,0,0],电话:[0,0,0],私信:[0,0,0],纸条:[10,10,0,1],
 传音符:[10,120,0],灵识传讯:[0,30,0],魔法信件:[20,0,0,1],传讯水晶:[0,0,0],
 书信:[120,0,2,1],信鸽:[30,240,3,1],侍从传话:[20,90,0,1],
 全息通讯:[0,0,0],意识网络:[0,0,0],无线电:[0,120,3],自定义:[10,0,0]
};
paths.post39='<rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m3 6 7.4 6.2q1.6 1.3 3.2 0L21 6"/>';
function preset(r){
 const kind=r.map?.theme;
 const byMap={fantasy:'传讯水晶',east:'传音符',palace:'书信',city:'手机',campus:'私信',future:'全息通讯',waste:'无线电',island:'短信'};
 if(Object.hasOwn(byMap,kind))return byMap[kind];
 const world=w.kind+' '+w.era;
 const match=[[/末世|废土|末日/,'无线电'],[/校园|学园/,'私信'],[/古代|宫廷|武侠|架空王朝/,'书信'],[/仙侠|修真|玄幻/,'传音符'],[/赛博|未来|星际|科幻/,'全息通讯'],[/现代|都市/,'手机'],[/魔法|奇幻/,'传讯水晶']].find(([re])=>re.test(world));
 return match?.[1]||({eastern:'传音符',modern:'手机',cyber:'全息通讯'}[w.theme])||'传讯水晶'
}
const makeProfile=type=>({type,custom:'星间邮局',delay:methods[type][0],range:methods[type][1],risk:methods[type][2],auto:true});
const config=r=>r.post39?.cfg||makeProfile(preset(r));
const method=cfg=>cfg.type==='自定义'?cfg.custom:cfg.type;
const post=r=>r.post39||(r.post39={cfg:config(r),threads:[],msgs:[],next:worldMinutes(r)+60});
const active=(r,id)=>r.cast.includes(id)&&!!who(id);
const player=r=>player39(r);
const box=()=>{const r=activeRoom(),id=r&&player(r);if(r&&id&&!session39?.busy&&active(r,id)&&page==='space')return {r,id,p:post(r)}};
const privateThread=(p,a,b)=>p.threads.find(t=>!t.name&&t.ids.includes(a)&&t.ids.includes(b));
const createThread=(p,ids,name='')=>{
 const t={id:uid(),ids,name};p.threads.push(t);return t
};
const threadOf=(p,id,user)=>p.threads.find(t=>t.id===id&&t.ids.includes(user));
const threadLabel=(t,user)=>t.name||getLabel(t.ids.find(x=>x!==user));
const receipt=(m,id)=>m.rec.find(k=>k.id===id);
const pending=(p,id,t)=>p.msgs.reduce((n,m)=>n+Number((!t||m.tid===t.id)&&receipt(m,id)?.status==='inbox'),0);
function mail39Count(r,id){
 return r.post39&&id?pending(r.post39,id):0
}
function mail39Button(r,id){
 const n=mail39Count(r,id);
 return btn(n?'通讯 · '+n:'通讯','mail39Open','post39','btn soft'+(n?' post39Alert':''),id);
}
// Range is the shortest walking distance at dispatch, never a live locator.
function distances(r,id){
 const here=x=>{const p=getPerson(r,x);return p?.at||p?.to||p?.from};
 if(!r.map)return ()=>0;
 const start=here(id),d=new Map([[start,0]]),next=new Set([start]);
 for(;next.size;){
  let current;
  for(const k of next)if(!current||d.get(current)>d.get(k))current=k;
  next.delete(current);
  for(const edge of r.map.edges){
   const adjacent=edge.a===current?edge.b:edge.b===current?edge.a:'';
   if(!adjacent)continue;
   const cost=d.get(current)+edge.minutes;
   if(cost<(d.get(adjacent)??Infinity)){d.set(adjacent,cost);next.add(adjacent)}
  }
 }
 return receiver=>d.get(here(receiver))??Infinity
}
const voiceMedium=cfg=>['电话','无线电','灵识传讯'].includes(cfg.type);
function allowed(r,id){
 const c=who(id);
 return c&&(!silentRole(c)||!voiceMedium(config(r)))&&!/禁止通信|禁止通讯|不能通信|不写信|不发消息|不和任何人联系/.test([c.locks,c.intentLimit].join(''))
}
const mayShare=(r,id)=>!!whisperLimits(r)&&active(r,id)&&allowed(r,id)&&canDivulge(who(id));
function route(r,whoGets,cfg,distance,instant=false){
 const now=worldMinutes(r),walk=instant?0:distance(whoGets);
 const range=!Number.isFinite(walk)||!instant&&cfg.range>0&&walk>cfg.range;
 const reason=!active(r,whoGets)?'离开空间':range?'超出范围':!instant&&cfg.risk&&Math.random()*100<cfg.risk?'传送失败':'';
 const extra=!range&&!instant&&methods[cfg.type][3]?walk:0;
 const eta=now+(instant?0:cfg.delay+extra);
 const due=eta+(getPerson(r,whoGets)?.energy<30?30:10);
 return {id:whoGets,eta,due,reason,status:reason&&range?'failed':eta>now?'transit':reason?'failed':'inbox'}
}
function dispatch(r,t,from,text,{kind='write',share=false,instant=false}={}){
 const p=post(r),cfg=p.cfg;
 if(!text?.trim()||!t||!active(r,from)||!t.ids.includes(from))return;
 const targets=t.ids.filter(id=>id!==from);
 if(!targets.length)return;
 const distance=distances(r,from);
 const rec=targets.map(id=>route(r,id,cfg,distance,instant));
 const m={id:uid(),tid:t.id,from,text:text.trim().slice(0,600),via:method(cfg),sent:worldMinutes(r),kind,share:!!(share&&!t.name&&kind!=='relay'),rec};
 p.msgs.push(m);
 return m
}
function mail39Send(r,a,b,text){
 if(!active(r,a)||!active(r,b)||a===b||!text?.trim())return;
 const p=post(r);
 return dispatch(r,privateThread(p,a,b)||createThread(p,[a,b]),a,text,{kind:'note',instant:true})
}
function relayChoices(r,m,by){
 const p=post(r),t=threadOf(p,m.tid,by);
 if(!t||!m.share||m.relayed||t.name||!mayShare(r,by)||receipt(m,by)?.status!=='read')return [];
 return r.cast.filter(id=>who(id)&&!t.ids.includes(id))
}
function relay(r,m,by,dest){
 if(!relayChoices(r,m,by).includes(dest))return;
 const p=post(r);
 const text='转述自'+trim(getLabel(m.from),30)+'的来信\n“'+trim(m.text,500)+'”';
 if(intentBans(who(by)).some(k=>text.includes(k)))return;
 const result=dispatch(r,privateThread(p,by,dest)||createThread(p,[by,dest]),by,text,{kind:'relay'});
 if(result)m.relayed=true;
 return result
}
// Only an actual read creates a personal memory. Pending or failed attempts
// never become knowledge, even in a group with successful deliveries.
function read(r,m,k,npc){
 if(k.status!=='inbox')return;
 k.status='read';k.opened=worldMinutes(r);
 const p=post(r),t=threadOf(p,m.tid,k.id);
 if(!who(m.from)||!who(k.id)||!t)return;
 const via=k.via||m.via;
 const text=getLabel(m.from)+(t.name?'在「'+t.name+'」里发来消息，'+getLabel(k.id)+'已读。':'通过'+via+'给'+getLabel(k.id)+'发来消息。');
 const tag=/小心|还好吗|还好吧|惦记|休息|保重|担心|谢谢/.test(m.text)?'care':'calm';
 record39(r,{a:m.from,b:k.id,title:t.name?'群聊 · '+trim(t.name,16):'来信 · '+via,body:text+'\n\n'+m.text,mail39:m.id,delta:0,tag});
 if(!npc||!p.cfg.auto||!active(r,m.from)||!allowed(r,k.id))return;
 const trust=trustOf(r,k.id,m.from);
 if(m.share&&!m.relayed&&trust<52&&Math.random()<.22*whisperLimits(r)){
  const others=relayChoices(r,m,k.id).filter(x=>trustOf(r,k.id,x)>=50);
  if(others.length)relay(r,m,k.id,pick(others))
 }
 if(m.kind!=='write'||trust<18)return;
 // One answer per group member at most, and no reply loops.
 if(t.name&&m.rec.filter(v=>v.answered||v.reply).length>=2)return;
 k.reply=worldMinutes(r)+(trust>=65?10:trust<36?50:20)+(t.name?m.rec.filter(v=>v.answered||v.reply).length*10:0)
}
function voice(r,from,to,text){
 const c=who(from);
 const words=silentRole(c)&&!voiceMedium(config(r))?text:characterLine(c,to,'',text);
 // A catchphrase or a nickname might repeat the contents of a private field.
 const hidden=[c.secret,c.intentSecret,...intentBans(c)];
 return words==='……'||hidden.some(v=>v&&words.includes(v))?'':words
}
function answer(r,t,m,k){
 const id=k.id;
 const q=m.text,trust=trustOf(r,id,m.from),style=intentStyle(who(id)),short=style==='寡言'||style==='冷淡';
 const close=trust>=55,parted=relationState(r,id,m.from).parted;
 let text;
 if(parted||trust<33)text=short?'收到了。':'我看到了。先让我一个人想一想。';
 else if(/保密|别说|别告诉|秘密/.test(q))text=t.name?'这里还有其他人，有些事私下再说。':m.share?'我先收下了。':short?'明白，保密。':'看完我就收好，别担心。';
 else if(/在吗|在不在|有空|在不/.test(q))text=short?'在。你说。':close?'在呢，刚想找你。发生什么事了？':'有一点空，你说吧。';
 else if(/在哪|哪里|何处/.test(q)){
  const site=siteFor(r,id),place=site?.name;
  text=!t.name&&close&&site?.type!=='秘密'&&!/不透露行踪|不得暴露位置|隐藏行踪/.test((who(id).locks||'')+(who(id).intentLimit||''))?(place?'我在'+place+'。你也要过来吗？':r.map?'我还在路上，到了再说。':'就在附近，怎么了？'):'等见面了再说吧。'
 }else if(/爱你|喜欢你|想你/.test(q))text=close?'我把这句话读了两遍。等见面了，我们再好好说。':'一时不知道怎么回答，给我点时间吧。';
 else if(/对不起|原谅|道歉/.test(q))text=short?'我知道了。':'谢谢你愿意说这些。我想当面好好谈谈。';
 else if(/再见|晚安|早点睡/.test(q))text=short?'晚安。':'明天见。等你下次的消息。';
 else if(/帮|遇到|救我|快来|危险/.test(q))text=close?'先挑个安全的地方，告诉我发生了什么。':'先说清楚，我才知道能不能帮你。';
 else if(/一起|见面|吃饭|明天|约个|等我/.test(q))text=close?(short?'好。什么时候？':'能见一面当然好，时间和地方再定一下？'):'得看时间合不合适。先说说你打算去哪儿？';
 else if(/好吗|怎么样|还好|平安|没事/.test(q))text=getPerson(r,id).energy<35?'有点累，正好想休息一会儿。':short?'我没事。':'我这边一切都好，你呢？';
 else if(/你好|早上好|早安|嗨|哈喽/.test(q))text=short?'嗯，你好。':pick(['你好呀。你那边天气怎么样？','嗨，正好想找你。今天过得怎样？','你的消息来得正是时候。要不要聊一会儿？']);
 else if(/谢/.test(q))text=close?'别客气，下次轮到你帮我了。':'不用特地道谢。';
 else if(/[？?]|怎么|为什么/.test(q))text=short?'说得再具体些。':'我还不敢确定。能再多告诉我一点吗？';
 else text=short?pick(['我在看。','嗯，接着说。','知道了。']):pick(['我看完了。后来呢？','记住了，等见面我们慢慢聊。','你的消息我收到了，接着说吧。','刚好有空，想听听你的想法。']);
 const words=voice(r,id,m.from,text);
 if(words)dispatch(r,t,id,words,{kind:'answer'})
}
function initiative(r,me){
 const p=post(r),now=worldMinutes(r),hour=r.time%24;
 if(now<p.next||!p.cfg.auto||!me||!active(r,me)||hour<7||hour>=22)return;
 p.next=now+(r.activity==='busy'?360:r.activity==='quiet'?1440:720);
 if(pending(p,me)>=3||p.msgs.some(m=>m.from!==me&&m.sent>now-60&&receipt(m,me)))return;
 const candidates=r.cast.filter(id=>id!==me&&who(id)&&allowed(r,id)&&!getPerson(r,id)?.asleep&&trustOf(r,id,me)>=30&&!relationState(r,id,me).parted&&!/不主动/.test([who(id).locks,who(id).intentLimit].join('')));
 if(!candidates.length)return;
 const sender=weighted(candidates,x=>(trustOf(r,x,me)+who(x).traits[0]+20)*(canMeet(r,x,me)?.45:1));
 const t=privateThread(p,sender,me)||createThread(p,[sender,me]);
 const recent=p.msgs.filter(m=>m.tid===t.id&&m.from===sender).slice(-4);
 const sayings=[
 '有空吗？有件小事想听听你的意见。','刚刚想到一个很有意思的问题。假如明天能去任何地方，你会选哪儿？',
 '忙完记得吃点东西。今天有什么好消息吗？','下次碰面，换我给你带点心吧。','今天过得怎么样？我想听听。',
 '刚才听见有人叫你的名字，回头才发现听错了。你那边还好吗？','沿路遇到好几件有意思的事。等你回来，挑两件讲给你听。'
 ];
 if(hour>18)sayings.unshift('天快黑了。到了就告诉我一声，好吗？');
 if(/雨|雷|雪/.test(r.weather))sayings.unshift('外头天气不好，出门当心。');
 const fresh=sayings.filter(s=>!recent.some(m=>m.text.includes(s.slice(0,8))));
 const words=voice(r,sender,me,pick(fresh.length?fresh:sayings));
 if(words)dispatch(r,t,sender,words,{kind:'note',share:Math.random()<.38&&mayShare(r,sender)})
}
function mail39Tick(r){
 const me=player(r);
 if(!me&&!r.post39)return;
 const p=post(r),now=worldMinutes(r);
 // Bound the rolling inbox copied into time nodes. Unread letters and active
 // routes are preserved. Completed correspondence also lives in the journal.
 if(p.msgs.length>180){
  let excess=p.msgs.length-180;
  p.msgs=p.msgs.filter(m=>{
   if(!excess||m.rec.some(k=>!['read','failed'].includes(k.status)||k.reply))return true;
   --excess;return false
  })
 }
 for(const m of [...p.msgs])for(const k of m.rec){
  if(k.status==='failed'||k.status==='read'&&!k.reply)continue;
  if(k.status==='transit'&&now>=k.eta){
   if(!active(r,k.id))k.reason='离开空间';
   k.status=k.reason?'failed':'inbox'
  }
  if(k.status==='inbox'&&k.id!==me&&now>=k.due&&active(r,k.id)&&!getPerson(r,k.id)?.asleep)read(r,m,k,true);
  if(!k.reply)continue;
  if(k.id===me||!active(r,k.id)||!active(r,m.from)||!p.cfg.auto||!allowed(r,k.id)){delete k.reply;continue}
  if(k.reply>now||getPerson(r,k.id)?.asleep)continue;
  delete k.reply;k.answered=true;
  const t=threadOf(p,m.tid,k.id);
  if(t)answer(r,t,m,k)
 }
 initiative(r,me)
}
function validMail39(r,id){
 if(!('post39'in r))return true;
 const p=r.post39,c=p?.cfg,txt=(x,n)=>typeof x==='string'&&x.length<=n,integer=x=>Number.isSafeInteger(x)&&x>=0;
 const list=(xs,f)=>Array.isArray(xs)&&xs.every(x=>x&&id(x.id)&&f(x))&&new Set(xs.map(x=>x.id)).size===xs.length;
 if(!c||!integer(p.next)||!txt(c.type,12)||!Object.hasOwn(methods,c.type)||!txt(c.custom,20)||!c.custom.trim()||!['delay','risk','range'].every(k=>integer(c[k]))||c.delay>1440||c.delay%10||c.range>1440||c.risk>100||typeof c.auto!=='boolean')return false;
 if(!list(p.threads,t=>txt(t.name,24)&&Array.isArray(t.ids)&&t.ids.length>=(t.name?3:2)&&(t.name||t.ids.length===2)&&t.ids.every(id)&&new Set(t.ids).size===t.ids.length))return false;
 const threads=new Map(p.threads.map(t=>[t.id,t]));
 return list(p.msgs,m=>{
  const t=threads.get(m.tid);
  if(!t||!t.ids.includes(m.from)||!txt(m.text,600)||!m.text.trim()||!txt(m.via,20)||!m.via.trim()||!integer(m.sent))return false;
  if(!['write','answer','note','relay'].includes(m.kind)||typeof m.share!=='boolean'||m.share&&(t.name||m.kind==='relay'))return false;
  if('relayed'in m&&(m.relayed!==true||!m.share))return false;
  return m.rec?.length===t.ids.length-1&&list(m.rec,k=>{
   if(!t.ids.includes(k.id)||k.id===m.from||!integer(k.eta)||!integer(k.due)||k.eta<m.sent||k.due<k.eta)return false;
   if('via'in k&&(!txt(k.via,20)||!k.via.trim()))return false;
   if(!['','传送失败','离开空间','超出范围'].includes(k.reason)||!['read','transit','inbox','failed'].includes(k.status))return false;
   if(k.status==='failed'&&!k.reason||k.reason&&!['failed','transit'].includes(k.status))return false;
   if(k.status!=='read')return !('opened'in k||'reply'in k||'answered'in k);
   if(!integer(k.opened)||k.opened<k.eta||'answered'in k&&k.answered!==true)return false;
   return !('reply'in k)||integer(k.reply)&&k.reply>=k.opened&&!k.answered
  })
 })
}


const drafts=new WeakMap();
function buffer(id,tid){
 let entries=drafts.get(session39);
 if(!entries)drafts.set(session39,entries=new Map());
 const key=id+'/'+tid;
 if(!entries.has(key))entries.set(key,{text:'',share:false});
 return entries.get(key)
}
const lineFor=(m,id)=>m.from===id||['read','inbox'].includes(receipt(m,id)?.status);
const shownAt=(m,id)=>m.from===id?m.sent:receipt(m,id).eta;
const threadMessages=(p,t,id)=>p.msgs.filter(m=>m.tid===t.id&&lineFor(m,id)).sort((a,b)=>shownAt(a,id)-shownAt(b,id));
const timeLabel=(r,when)=>Math.floor(when/1440)===roomDay(r)?atMinute(when).slice(-5):atMinute(when);
const kit=(title,content,footer='',type='')=>show(title,content,footer,'medium post39Dialog '+type);
const envelopeName=(m,k)=>m.kind==='relay'?'转述':k?.via||m.via;
function report(r,m){
 if(m.rec.length===1){
  const k=m.rec[0];
  return k.status==='failed'?k.reason:k.status==='read'?'已读 · '+timeLabel(r,k.opened):k.status==='transit'?'传送中 · '+spanMinutes(Math.max(0,k.eta-worldMinutes(r)))+'后送达':'已送达 · 未读'
 }
 const n=status=>m.rec.filter(k=>k.status===status).length;
 return [['read','已读'],['inbox','未读'],['transit','传送中'],['failed','失败']].map(([k,name])=>n(k)?n(k)+' 人'+name:'').filter(Boolean).join(' · ')
}
const postedNotice='消息仅在当前空间内传递。打开会话后，对方才会知道你已读。这里保留最近 180 条消息，未读和在途消息会继续保留。已读内容也可在角色记忆中回看。';
function enabledHelp(cfg){
 const speed=cfg.delay?spanMinutes(cfg.delay):'即时';
 return [method(cfg),speed+(methods[cfg.type][3]?'＋路程':''),cfg.range?'范围 '+cfg.range+' 分钟':'不限距离',cfg.risk?'失败率 '+cfg.risk+'%':''].filter(Boolean).join(' · ')
}
function letterRow(r,id,m,t){
 const own=m.from===id,k=receipt(m,id),failed=own&&m.rec.some(k=>k.status==='failed');
 const sender=own?'我':getLabel(m.from);
 const stamp='<time>'+timeLabel(r,own?m.sent:k.eta)+'</time>';
 let status=own?report(r,m):'';
 const canForward=!own&&relayChoices(r,m,id).length;
 const lock=own?(m.share?'允许转述一次':''):canForward?'':m.relayed?'已转述':m.share?'暂不可转述':'仅限收件人';
 const details=own&&t.name?`<details class="post39Report"><summary>${esc(status)}</summary><p>${m.rec.map(q=>esc(getLabel(q.id))+'　'+({read:'已读',inbox:'未读',transit:'传送中',failed:q.reason}[q.status])).join('<br>')}</p></details>`:'';
 return `<article class="post39Note ${own?'post39Mine':''}">
 ${ava(who(m.from))}
 <div class="post39Paper"><header><b>${esc(sender)}</b><span>${esc(envelopeName(m,k))}</span>${stamp}</header>
 <p>${esc(m.text)}</p>
 <footer>${details||esc(status)}${lock?'<span>'+esc(lock)+'</span>':''}
 ${failed?btn('重试','post39Retry','refresh','link',m.id):''}
 ${canForward?btn('转述给一人','post39Relay','swap','link',m.id):''}</footer></div>
 </article>`
}
function threadPicture(t,other){
 return t?.name?`<span class="post39Group">${I('users',20)}</span>`:ava(who(other))
}
function inboxEntry(r,p,id,t,other){
 const messages=t?threadMessages(p,t,id):[];
 const last=messages.at(-1),unread=t&&pending(p,id,t);
 const title=t?threadLabel(t,id):getLabel(other),label=t?.name?'群聊':'';
 const own=last?.from===id;
 const stamp=last?shownAt(last,id):-1;
 const prefix=last?(own?'我 · '+report(r,last)+'　':t.name?getLabel(last.from)+'　':''):'';
 const hint=last?prefix+last.text:t?.name?'共 '+t.ids.length+' 人，发送第一条群消息':active(r,other)?'写一条私信':'已离开空间';
 return {stamp,html:`<button class="post39Contact" data-act="${t?'post39View':'post39Direct'}" data-id="${esc(t?.id||other)}">
 ${threadPicture(t,other)}<span class="post39Who"><span><b>${esc(title)}</b>${label?'<em>'+label+'</em>':''}</span>
 <small>${esc(trim(hint,80))}</small></span><span class="post39When">${last?`<time>${timeLabel(r,stamp)}</time>`:''}${unread?'<b>'+unread+'</b>':''}</span></button>`}
}
actions.mail39Open=request=>{
 const c=box();if(!c||request&&request!==c.id)return;
 const {r,p,id}=c,rows=[];
 for(const t of p.threads){
  if(!t.ids.includes(id))continue;
  const other=t.ids.find(x=>x!==id);
  if(t.name||active(r,other)||threadMessages(p,t,id).length)rows.push(inboxEntry(r,p,id,t,other))
 }
 for(const x of r.cast)if(x!==id&&who(x)&&!privateThread(p,id,x))rows.push(inboxEntry(r,p,id,null,x));
 rows.sort((a,b)=>b.stamp-a.stamp);
 const intro=`<div class="post39Banner">${ava(who(id))}<div><b>${esc(getLabel(id))}</b><span>${esc(enabledHelp(p.cfg))}</span></div>${ib('通讯设置','post39Settings','sliders')}</div>`;
 const head=`<div class="post39Label"><strong>会话与联系人</strong>${btn('新建群聊','post39Group','plus','link','',r.cast.filter(who).length<3?'disabled':'')}</div>`;
 kit('私人通讯',intro+head+'<div class="post39List">'+(rows.map(v=>v.html).join('')||'<p class="sub">还没有可联系的角色。</p>')+'</div>'+
 `<p class="post39Caption">${r.cast.length<3?'三人及以上可建群。':''}${postedNotice}</p>`,
 `<span class="post39Time">${I('clock',16)}${atMinute(worldMinutes(r))}</span>`+btn('等 10 分钟','post39Wait','','btn soft','','data-wait="10"'))
};
actions.post39Group=()=>{
 const c=box();if(!c)return;
 const choices=c.r.cast.filter(id=>id!==c.id&&who(id));
 if(choices.length<2)return toast('至少需要两位其他成员');
 kit('新建群聊',`<label class="field">群聊名称<input id="post39Name" placeholder="比如，白塔夜话" maxlength="24" autocomplete="off"></label>
 <div class="post39Label"><strong>邀请成员</strong><span>至少勾选两人</span></div>
 <div class="post39Pick">${choices.map(id=>`<label><input type="checkbox" name="post39Member" value="${esc(id)}">${ava(who(id))}<b>${esc(getLabel(id))}</b></label>`).join('')}</div>
 <p class="post39Caption">你将自动加入。每条消息单独送达各位成员，只有读过的人才会记得内容。群消息无法转述。</p>`,
 btn('返回','mail39Open')+btn('创建群聊','post39Create','users','btn primary'))
};
actions.post39Create=()=>{
 const c=box();if(!c)return;
 const name=$('#post39Name',modal)?.value.trim();
 const ids=$$('[name="post39Member"]:checked',modal).map(el=>el.value).filter(x=>x!==c.id&&active(c.r,x));
 if(!name)return toast('给群聊起个名字吧');
 if(ids.length<2)return toast('请至少选择两位成员');
 if(c.p.threads.some(t=>t.ids.includes(c.id)&&t.name===name))return toast('请换一个群聊名称');
 const t=createThread(c.p,[c.id,...ids],name);save();actions.post39View(t.id)
};
actions.post39Direct=other=>{
 const c=box();if(!c||other===c.id||!active(c.r,other))return;
 const t=privateThread(c.p,c.id,other)||createThread(c.p,[c.id,other]);
 actions.post39View(t.id)
};
function waitOptions(r,p,t,id,messages){
 let mins=10;
 const eta=messages.filter(m=>m.from===id).flatMap(m=>m.rec).filter(k=>k.status==='transit').map(k=>k.eta-worldMinutes(r));
 if(eta.length)mins=Math.min(120,Math.max(10,Math.min(...eta)));
 else if(messages.at(-1)?.from===id&&p.cfg.auto&&messages.at(-1).rec.some(k=>k.status==='read'))mins=maxMin(p.cfg.delay,10,120);
 return btn('等 '+spanMinutes(mins),'post39Wait','clock','link',t.id,`data-wait="${mins}"`)
}
actions.post39View=tid=>{
 const c=box();if(!c)return;
 const {r,p,id}=c,t=threadOf(p,tid,id);if(!t)return;
 const messages=threadMessages(p,t,id),others=t.ids.filter(x=>x!==id);
 const draft=buffer(id,t.id);
 let changed=false;
 for(const m of messages){
  const k=receipt(m,id);
  if(k?.status==='inbox'){read(r,m,k,false);changed=true}
 }
 if(changed){save();render()}
 const here=others.some(x=>active(r,x));
 const canPost=here&&allowed(r,id);
 const hint=here?(voiceMedium(p.cfg)?'写下你想说的话…':'写一条消息…'):'对方已离开空间';
 const details=t.name?`<details class="post39Roster"><summary>群成员 · ${t.ids.length} 人</summary><p>${t.ids.map(x=>esc(getLabel(x))+(x===id?'（我）':!active(r,x)?'（已离开）':'')).join('、')}</p></details>`:'';
 const intro=messages.length?'':`<div class="post39Empty">${threadPicture(t,others[0])}<b>${esc(threadLabel(t,id))}</b><p>${t.name?'这是你们的第一场群聊。':'即使不在同一地点，也能写下想说的话。'}</p></div>`;
 const unread=mail39Count(r,id);
 const heading=`<div class="post39Rail">${btn(unread?'通讯 · '+unread:'通讯','mail39Open','back','link')}<span>${esc(method(p.cfg))} · ${atMinute(worldMinutes(r)).slice(-5)}</span>${ib('通讯设置','post39Settings','sliders',t.id)}</div>`;
 const stream=messages.map(m=>letterRow(r,id,m,t)).join('');
 const sharing=mayShare(r,id)&&!t.name&&r.cast.length>2&&!voiceMedium(p.cfg);
 const opts=sharing?`<label class="checkline"><input type="checkbox" id="post39Share" data-change="post39Share" data-id="${esc(t.id)}" ${draft.share?'checked':''}>允许对方转述给一人</label>`:`<span>${t.name?'仅群成员可读':'仅彼此可读'}</span>`;
 const pause=waitOptions(r,p,t,id,messages);
 const body=heading+details+`<section aria-label="消息记录" class="post39Stream">${intro}${stream}</section>`;
 const foot=`<div class="post39Composer">
 ${canPost?`<div class="post39Send"><textarea aria-label="消息内容" id="post39Text" data-input="post39Type" data-id="${esc(t.id)}" rows="2" maxlength="500" placeholder="${esc(hint)}">${esc(draft.text)}</textarea>${btn('发送','post39Send','','btn primary',t.id)}</div>`:`<p class="post39Caption">${esc(here?'角色的设定不允许使用这种方式。试试更换通讯设置。':hint)}</p>`}
 <div class="post39Options">${canPost?opts:'<span>会话记录</span>'}${pause}</div>
 ${!p.cfg.auto?'<small>自主来信与回信已关闭</small>':messages.length===1&&messages[0].from===id?'<small>推进时间后，对方会在清醒时读信，可能稍晚回复。</small>':''}</div>`;
 kit(threadLabel(t,id),body,foot,'post39Talk');
 const pane=$('.post39Stream',modal);
 if(pane)pane.scrollTop=pane.scrollHeight
};
inputs.post39Type=el=>{
 const c=box();if(c)buffer(c.id,el.dataset.id).text=el.value
};
changes.post39Share=el=>{
 const c=box();if(c)buffer(c.id,el.dataset.id).share=el.checked
};
actions.post39Send=tid=>{
 const c=box();if(!c)return;
 const {r,p,id}=c,t=threadOf(p,tid,id);
 if(!t||!allowed(r,id))return;
 const text=$('#post39Text',modal)?.value.trim();
 if(!text)return toast('写好消息再发送');
 if(intentBans(who(id)).some(k=>text.includes(k)))return toast('这句话触及了角色的禁语，请换个说法');
 if(!t.ids.some(x=>x!==id&&active(r,x)))return toast('收件人已离开空间');
 const share=!!$('#post39Share',modal)?.checked&&mayShare(r,id)&&r.cast.length>2;
 const m=dispatch(r,t,id,text,{share});
 if(!m)return;
 // An actor taken over after reading may have had an automatic reply queued.
 // A player's own response supersedes it even if they immediately switch out.
 for(const prior of p.msgs)if(prior.tid===t.id){
  const k=receipt(prior,id);if(k?.reply)delete k.reply
 }
 const d=buffer(id,t.id);d.text='';d.share=false;
 save();actions.post39View(tid);
 if(m.rec.some(k=>k.status==='failed'))toast('有消息未送达，可在消息下重试')
};
actions.post39Wait=(tid,el)=>{
 const c=box();if(!c)return;
 const n=maxMin(+el.dataset.wait||10,10,120);
 const count=mail39Count(c.r,c.id);
 const elapsed=roleAdvance39(c.r,n);save();render();
 if(player(c.r)!==c.id)return modal.close();
 if(tid)actions.post39View(tid);else actions.mail39Open(c.id);
 if(mail39Count(c.r,c.id)>count)toast(tid?'其他会话有新的来信':'收到了新消息');
 else if(elapsed<n&&pending39(c.r,c.id))toast('有人在等你回应，时间已暂停')
};
actions.post39Retry=mid=>{
 const c=box();if(!c)return;
 const {r,p,id}=c,m=p.msgs.find(m=>m.id===mid&&m.from===id);
 if(!m||!allowed(r,id))return;
 const t=threadOf(p,m.tid,id);if(!t)return;
 const failed=m.rec.filter(k=>k.status==='failed'&&active(r,k.id));
 if(!failed.length)return toast('收件人已离开空间');
 // Re-route only failed recipients. Read receipts and one-time permissions are preserved.
 const distance=distances(r,id);
 for(const k of failed)Object.assign(k,route(r,k.id,p.cfg,distance),{via:method(p.cfg)});
 if(m.rec.every(k=>k.via===method(p.cfg)))m.via=method(p.cfg);
 save();actions.post39View(t.id);
 if(failed.some(k=>k.status==='failed'))toast('仍未送达，试试调整通讯设置')
};
actions.post39Relay=mid=>{
 const c=box();if(!c)return;
 const {r,p,id}=c,m=p.msgs.find(m=>m.id===mid);
 if(!m)return;
 const choices=relayChoices(r,m,id);if(!choices.length)return;
 kit('转述给一人',`<p class="post39Quote">${esc(m.text)}</p>
 <label class="field">收件人<select id="post39Dest">${choices.map(x=>opt(x,getLabel(x),'')).join('')}</select></label>
 <p class="post39Caption">此信允许转述一次。对方将看到原发信人的姓名和原话，无法继续转述。若传送失败，只能重试发给同一人。</p>`,
 btn('返回','post39View','','btn',m.tid)+btn('确认转述','post39RelayNow','swap','btn primary',mid))
};
actions.post39RelayNow=mid=>{
 const c=box();if(!c)return;
 const {r,id,p}=c,m=p.msgs.find(m=>m.id===mid);
 if(!m)return;
 const sent=relay(r,m,id,$('#post39Dest',modal)?.value);
 if(!sent)return toast('角色的设定或信件权限不允许转述');
 save();actions.post39View(sent.tid)
};
function ruleText(k){
 if(voiceMedium({type:k}))return '用文字模拟这次通话，接听和回应都依照世界时间。';
 if(methods[k][3])return '送达时间还要加上发出时两地的最短步行时间。';
 return '送达后，对方需要时间查看和回信，入睡时会等到清醒。'
}
actions.post39Settings=tid=>{
 const c=box();if(!c)return;
 const cfg=c.p.cfg;
 const numeric=(label,name,n,max,step)=>`<label class="field">${label}<input type="number" id="post39${name}" min="0" max="${max}" step="${step}" value="${n}" required></label>`;
 kit('通讯设置',`<form id="post39Form"><label class="field">通讯方式<select data-change="post39Mode" id="post39Mode">${opts(Object.keys(methods),cfg.type)}</select></label>
 <div id="post39CustomWrap" ${cfg.type==='自定义'?'':'hidden'}><label class="field">自定义名称<input id="post39Custom" maxlength="20" value="${esc(cfg.custom)}"></label></div>
 <p class="post39Caption" id="post39Rule">${ruleText(cfg.type)}</p><div class="two">
 ${numeric('基础延迟（分钟）','Delay',cfg.delay,1440,10)}
 ${numeric('失败概率（%）','Risk',cfg.risk,100,1)}</div>${numeric('通讯范围（步行分钟，0 为不限）','Range',cfg.range,1440,1)}
 <label class="checkline"><input id="post39Auto" type="checkbox" ${cfg.auto?'checked':''}>允许角色主动来信和回信</label>
 <p class="post39Caption">本空间共用这套规则，已寄出的消息不变。基础延迟每 10 分钟一档。在地图中按发信时的最短步行距离判断范围，单场景视为同一地点。</p></form>`,
 btn('返回',tid?'post39View':'mail39Open','','btn',tid)+btn('保存设置','post39Apply','check','btn primary',tid))
};
changes.post39Mode=el=>{
 const cfg=makeProfile(el.value);
 $('#post39CustomWrap',modal).hidden=cfg.type!=='自定义';
 $('#post39Delay',modal).value=cfg.delay;
 $('#post39Risk',modal).value=cfg.risk;
 $('#post39Range',modal).value=cfg.range;
 $('#post39Rule',modal).textContent=ruleText(cfg.type)
};
actions.post39Apply=tid=>{
 const c=box();if(!c||!$('#post39Form',modal).reportValidity())return;
 const type=$('#post39Mode',modal).value,custom=$('#post39Custom',modal).value.trim();
 if(type==='自定义'&&!custom)return toast('请填写通讯方式的名称');
 c.p.cfg={type,custom:custom||c.p.cfg.custom,delay:+$('#post39Delay',modal).value,range:+$('#post39Range',modal).value,risk:+$('#post39Risk',modal).value,auto:$('#post39Auto',modal).checked};
 if(!c.p.cfg.auto)for(const m of c.p.msgs)for(const k of m.rec)delete k.reply;
 save();
 if(tid)actions.post39View(tid);else actions.mail39Open(c.id);
 toast('已更新这个空间的通讯规则')
};
return {mail39Tick,validMail39,mail39Send,mail39Count,mail39Button}

})();
