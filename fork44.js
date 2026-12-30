'use strict';
// The immutable journal is newest first. Counts distinguish events that share
// the same minute. A manual checkpoint at that minute can contain later edits,
// so only use an automatic snapshot anchored to the exact beat for replay.
function pointIF44(r,{nodeId,eventId,before=false}){
 if(!r)return;
 if(nodeId){
  const node=r.nodes?.find(n=>n.id===nodeId);
  if(node&&validNode(node,r,k=>typeof k==='string'))return {r,node,count:node.count,at:node.body}
 }else if(eventId){
  const i=r.log.findIndex(l=>l.id===eventId);
  if(i<0)return;
  const event=r.log[i],start=before?i+1:i,head=r.log[start],count=r.log.length-start;
  const node=head&&r.nodes?.find(n=>['choice','turn'].includes(n.kind)&&n.count===count&&
   n.head===head.id&&worldMinutes(n.body)===worldMinutes(head)&&validNode(n,r,k=>typeof k==='string'));
  return {r,node,count,event,before,at:node?.body||head||event}
 }
}
function replayIF44({r,count,at}){
 // A journal is not a save of the inventory, letters or pending investigations.
 // Start with configuration only. Never read current simulated status or trust.
 const log=structuredClone(r.log.slice(r.log.length-count));
 for(const l of log){delete l.yearPin;if(!l.fact43)delete l.storyId}
 const next={...buildSetup(r),time:at.time,minute:at.minute||0,log,bonds:[],people:[]};
 for(const key of ['map','sceneName','stopAt','autoWeather','seasonal','autoLines','weaveMode']){
  if(Object.hasOwn(r,key))next[key]=structuredClone(r[key])
 }
 if(log.length&&weatherTypes.includes(at.weather))next.weather=at.weather;
 const people=new Set([...next.cast,...indexRoom(next).byPerson.keys()]);
 for(const id of people)if(who(id)){
  const p=makePerson(id,next.time),event=mindOf(next,id).history.at(-1)?.event;
  if(event){
   p.last=event.time;
   p.mood=(event.a===id?event.moodA:event.b===id?event.moodB:'')||p.mood
  }
  next.people.push(p)
 }
 for(const pair of bondBook(next).pairs.values()){
  const [a,b]=pair.trail[0].row;
  if(who(a)&&who(b))setTrust(next,a,b,pair.values.trust)
 }
 bodyBegin39(next);
 if(next.map)ensureLife(next);
 return next
}
function pastIF44(p){
 const {r,node,at,count}=p;
 const next=node?branchFrom(r,node):replayIF44(p);
 if(!next)return;
 // Space IDs live inside a single world. Retain this identity for comparisons.
 if(node){
  next.id=r.id;next.name=node.body.name;
  if(!Object.hasOwn(node.body,'sceneName'))delete next.sceneName
 }
 // Old checkpoints remain usable. With no exact snapshot do not keep a
 // same-count save that may have been made after this event.
 const list=r.nodes||[],older=node?list.slice(list.indexOf(node)):list.filter(n=>n.count<count);
 next.nodes=structuredClone(older.filter(n=>n.count<=count&&worldMinutes(n.body)<=worldMinutes(at)&&validNode(n,next,k=>typeof k==='string')));
 return next
}
function buildIF44(src,{name,note='',stage=false,roomId,nodeId,eventId,before=false}){
 if(src!==w||!fullChronicle()||player39(activeRoom())||!name?.trim())return;
 const r=src.spaces?.find(v=>v.id===roomId)||(!roomId&&activeRoom());
 let copy,source;
 if(nodeId||eventId){
  const p=pointIF44(r,{nodeId,eventId,before});
  if(!p)return;
  const room=pastIF44(p);
  if(!room)return;
  // World-level books are editable today, even when a story is dated years
  // earlier. Only the immutable excerpts already written into this room travel.
  const {spaces,stories,draft,stage40,manuscripts41,...profile}=src;
  copy={...structuredClone(profile),spaces:[room],spaceId:room.id,stories:[],openPage:'space'};
  const method=p.node?'节点':'纪事重建';
  const title=p.node?.name||room.log[0]?.title43||room.log[0]?.title||'第一件事之前';
  source=method+' · '+trim(room.name,22)+' · '+atMinute(worldMinutes(room))+' · '+trim(title,40)
 }else{
  copy=structuredClone(src);
  source=r?'此刻 · '+trim(r.name,22)+' · '+atMinute(worldMinutes(r)):'此刻 · 全部世界资料'
 }
 copy.name=name.trim();note=note.trim();
 if(stage&&note&&copy.chars.length){
  const room=copy.spaces?.find(v=>v.id===copy.spaceId)||copy.spaces?.[0],l=room?.log[0];
  const chosen=[...new Set([l?.a,l?.b,...(room?.cast||[]),...copy.chars.map(c=>c.id)].filter(who))].slice(0,2);
  copy.stage40={...makeStage40(),scene:note,place:trim(room?.sceneName||room?.name||'',68),cast:chosen,memorySpace:room?.id||'off'};
  copy.openPage='studio'
 }
 if((nodeId||eventId)&&copy.chars.some(c=>c.growth48))pruneGrowth48(copy);
 return {copy,meta:{kind:'if',source,note}}
}

let ifDraft44=null;
const ifMethods44={now:['此刻','clock'],node:['时间节点','bookmark'],event:['任意纪事','book']};
const ifBatch44=40;
const ifRows44=(room,mode)=>(mode==='node'?room?.nodes:room?.log)||[];
const ifAllowed44=()=>ifDraft44&&w===ifDraft44.src&&fullChronicle()&&!player39(activeRoom());
modal.addEventListener('close',()=>{if(!modal.open)ifDraft44=null});
actions.if44=()=>openIF44(w);
function openIF44(src=w,{roomId,nodeId,eventId}={}){
 if(src!==w||!fullChronicle()||player39(activeRoom()))return;
 const rooms=src.spaces||[],mode=nodeId?'node':eventId?'event':'now';
 const room=rooms.find(r=>r.id===roomId)||(!roomId&&activeRoom());
 if(mode!=='now'&&!pointIF44(room,{nodeId,eventId}))return toast('该分支起点已不存在，请重新选择');
 ifDraft44={src,rooms,room,mode,before:false,wantsScene:null,filter:'',saving:false};
 const name=copyName(src.name,'IF');
 const methods=Object.entries(ifMethods44).map(([k,[label,ic]])=>{
  const allowed=k==='now'||rooms.some(r=>ifRows44(r,k).length);
  return btn(label,'ifMode44',ic,'ifMode44',k,'aria-pressed="'+(k===mode)+'"'+(allowed?'':' disabled'))
 }).join('');
 show('新建 IF 线',`<form id="editor">
 <div class="ifBase44"><span>从「${esc(src.name)}」分出</span><small>原世界保留</small></div>
 <div class="ifTabs44" role="group" aria-label="分支起点">${methods}</div>
 <section id="ifOrigin44"></section>
 ${field('世界线名称','name',{name},'给新的世界线取名',0,30,'required')}
 ${field('如果……（选填）','note',{},'如果那天她没有离开，两人会说些什么？',2,500)}
 <div id="ifScene44"></div>
 </form>`,btn('世界线','mirror44','back')+btn('创建 IF 线','ifSave44','flow','btn primary'),'medium fork44');
 showOrigin44(nodeId||eventId)
}
function showOrigin44(id){
 const d=ifDraft44,{rooms,mode,src}=d;
 for(const e of $$('.ifMode44',modal))e.setAttribute('aria-pressed',String(e.dataset.id===mode));
 const dest=$('#ifOrigin44',modal);
 if(mode==='now'){
  const r=activeRoom(),noNodes=!rooms.some(r=>r.nodes?.length);
  const hint=!rooms.some(r=>r.log.length)?'自由空间有纪事后，也可以从过去分支。':noNodes?'可在自由空间的「时间存档」保存节点。':'';
  dest.innerHTML=`<div class="ifPoint44"><b>${r?esc(r.name)+' · '+esc(atMinute(worldMinutes(r))):'完整复制此刻的世界'}</b>
  <p>${src.chars.length} 位角色 · ${rooms.length} 个空间 · ${src.stories.length} 篇故事</p>
  <p>带上所有空间、时间存档、故事与草稿。${hint}</p></div>`;
  return ifReady44(true)
 }
 const available=rooms.filter(r=>ifRows44(r,mode).length);
 if(!available.includes(d.room))d.room=available[0];
 const rows=ifRows44(d.room,mode);
 d.filter='';
 dest.innerHTML=`<div class="ifTools44"><select aria-label="分支所在空间" data-change="ifRoom44">${available.map(r=>opt(r.id,r.name+' · '+ifRows44(r,mode).length+' 条',d.room.id)).join('')}</select>${rows.length>8?search('ifFind44',mode==='node'?'搜索日期、名称或类型':'搜索日期、角色或事件',''):''}</div>
 <div id="ifRows44"></div><div id="ifPoint44" aria-live="polite"></div>`;
 findOrigin44(id)
}
function labelIF44(item){
 return atMinute(worldMinutes(item.body&&typeof item.body==='object'?item.body:item))+' · '+(item.name&&item.count!==undefined?nodeTypes[item.kind]+' · '+item.name:item.title43||item.title)
}
function findOrigin44(id){
 const d=ifDraft44,q=d.filter.trim().toLowerCase(),rows=ifRows44(d.room,d.mode);
 d.hits=q?rows.filter(v=>[labelIF44(v),v.na,v.nb,v.summary,v.crowd?.split(',').map(k=>getLabel(k)).join('、')].join(' ').toLowerCase().includes(q)):rows;
 const i=id?d.hits.findIndex(v=>v.id===id):0;
 listOrigin44(Math.max(i,0))
}
function listOrigin44(i){
 const d=ifDraft44,total=d.hits.length,k=ifBatch44;
 d.item=d.hits[i];d.start=Math.floor(i/k)*k;
 const menu=d.hits.slice(d.start,d.start+k).map(v=>opt(v.id,trim(labelIF44(v),66),d.item.id)).join('');
 const pager=total>k?`<div class="ifPager44">${btn('较新','ifPage44','back','link',-1,d.start?'':'disabled')}<small>${d.start+1}–${Math.min(total,d.start+k)} / ${total}</small>${btn('较早','ifPage44','down','link',1,d.start+k<total?'':'disabled')}</div>`:'';
 $('#ifRows44',modal).innerHTML=menu?`<select data-change="ifPoint44" aria-label="${d.mode==='node'?'选择时间节点':'选择纪事'}">${menu}</select>${pager}`:'';
 reviewOrigin44()
}
function reviewOrigin44(){
 const {room:r,item:v,mode,before}=ifDraft44;
 const el=$('#ifPoint44',modal);
 const point=v&&pointIF44(r,mode==='node'?{nodeId:v.id}:{eventId:v.id,before});
 ifReady44(!!point);
 if(!point){el.innerHTML='<p class="sub">没有匹配的起点，请更换关键词或空间。</p>';return}
 const {node,count,at,event}=point;
 const summary=event?trim(event.summary,118):trim(node.name,64);
 const info=node?'按节点恢复当时的空间状态'+(node.kind==='choice'?'，可以重新做出抉择':'')+'。':
 '按纪事重建记忆、约定和羁绊。沿用当前地图、在场名单和模拟设置。身体、行踪、物品、住宅、传承安排、通讯、任务和剧情线进度重新开始。'+(r.econ46?'生活账本与商店重新开始。如需完整保留资产，请从时间节点或此刻分出。':'');
 const toggle=event?`<div class="ifWhen44" role="group" aria-label="是否保留这件事">${['在此事之前','在此事之后'].map((s,i)=>btn(s,'ifWhen44','','',i?'after':'before','aria-pressed="'+(before===!i)+'"')).join('')}</div>`:'';
 el.innerHTML=`${toggle}<div class="ifPoint44"><b>${esc(summary)}</b><small>${node?'时间节点':'纪事重建'} · ${esc(atMinute(worldMinutes(at)))} · 保留 ${count} 条纪事</small>
 <p>${info}仅保留这个空间，沿用当前世界设定、角色档案和初始关系。故事集和草稿留在原世界，已写回的事实以当时知情范围为准。</p></div>`
}
function ifReady44(ready){
 const d=ifDraft44;
 $('[data-act="ifSave44"]',modal).disabled=!ready||d.saving;
 const old=d.mode==='now'&&d.src.stage40,replace=!!(old&&(old.scene||old.lines?.length||old.title||old.playing||old.place));
 const chosen=d.wantsScene??!replace;
 $('#ifScene44',modal).innerHTML=d.src.chars.length?`<label class="checkline"><input type="checkbox" name="stage" data-change="ifScene44" ${chosen?'checked':''}><span>用这段设想开一场逐句对戏${replace?'（替换新线里的对戏草稿）':''}</span></label><small>留空时跳过。设想不会直接写进角色记忆。</small>`:''
}
actions.ifMode44=mode=>{
 if(!ifAllowed44()||ifDraft44.mode===mode||!Object.hasOwn(ifMethods44,mode))return;
 if(mode!=='now'&&!ifDraft44.rooms.some(r=>ifRows44(r,mode).length))return;
 ifDraft44.mode=mode;showOrigin44()
};
changes.ifRoom44=e=>{
 if(!ifAllowed44())return;
 ifDraft44.room=ifDraft44.rooms.find(r=>r.id===e.value);showOrigin44()
};
inputs.ifFind44=e=>{if(!ifAllowed44())return;ifDraft44.filter=e.value;findOrigin44()};
changes.ifPoint44=e=>{
 if(!ifAllowed44())return;
 ifDraft44.item=ifDraft44.hits.find(v=>v.id===e.value);reviewOrigin44()
};
actions.ifPage44=k=>{
 if(!ifAllowed44())return;
 const n=ifDraft44.start+Number(k)*ifBatch44;
 if(ifDraft44.hits[n])listOrigin44(n)
};
actions.ifWhen44=k=>{if(!ifAllowed44())return;ifDraft44.before=k==='before';reviewOrigin44()};
changes.ifScene44=e=>{if(ifAllowed44())ifDraft44.wantsScene=e.checked};
actions.ifSave44=async()=>{
 if(!ifAllowed44()||ifDraft44.saving)return;
 const fields=formVals();if(!fields)return;
 const d=ifDraft44,{mode,item,room,before}=d;
 if(mode!=='now'&&!item)return toast('请先选择分支起点');
 const result=buildIF44(w,{name:fields.name,note:fields.note,stage:!!fields.stage,before,
  roomId:mode==='now'?'':room.id,nodeId:mode==='node'?item.id:'',eventId:mode==='event'?item.id:''});
 if(!result)return toast('此起点已失效，请重新选择');
 d.saving=true;const button=$('[data-act="ifSave44"]',modal);button.disabled=true;
 try{await commitMirror44(w,result.copy,result.meta)}
 finally{d.saving=false;button.disabled=false}
};
