'use strict';
// Each side reads its own world and room. No shared profile, room state or persistent selection.
(()=>{
 const tabs=['人生轨迹','个人记忆','关系与心境'];
 const sides=['左侧','右侧'];
 const available=()=>family44(w).filter(o=>o.observer!==true);
 const pair=(items,draw,cls='')=>`<div class="cpPair44 ${cls}">${items.map((item,i)=>'<div>'+draw(item,i)+'</div>').join('')}</div>`;
 const muted=s=>'<p class="cpQuiet44">'+esc(s)+'</p>';
 const group=(icon,name,body)=>`<section class="cpGroup44"><h3>${I(icon,17)} ${esc(name)}</h3>${body}</section>`;
 const prose=(s,limit=96)=>{
  const text=String(s??'').trim();
  if(text.length<=limit)return '<p>'+esc(text)+'</p>';
  return `<details class="cpText44"><summary><span>${esc(trim(text,limit))}</span><i>展开全文</i></summary><p>${esc(text)}</p></details>`
 };
 const rows=(items,n=3)=>items.slice(0,n).join('')+(items.length>n?`<details><summary>其余 ${items.length-n} 项</summary>${items.slice(n).join('')}</details>`:'');
 const note=(label,text)=>`<div class="cpNote44"><small>${esc(label)}</small>${prose(text)}</div>`;
 const paper=(arr,empty='暂无记录')=>arr.length?rows(arr):muted(empty);
 const pick=(key,label,options)=>`<select data-change="destiny44" data-key="${key}" aria-label="${label}">${options}</select>`;
 const rooms=(o,id)=>(o.spaces||[]).filter(r=>r.cast.includes(id)||r.people.some(p=>p.id===id));
 // Native selects handle keyboard and touch. Render the selected text
 // separately so long names can wrap instead of hiding a shared prefix.
 const wrapped=(key,label,text,options)=>`<label class="cpSelect44"><span aria-hidden="true">${esc(text)}${I('down',15)}</span>${pick(key,label,options)}</label>`;
 let view;

 actions.compare44=id=>{
  if(!allowed44())return;
  const all=available(),main=mainLine44(w);
  const other=[id,main?.id,w.parent44].map(key=>all.find(o=>o.id===key&&o!==w)).find(Boolean)||all.find(o=>o!==w);
  view={home:w.id,lines:[w.id,other?.id],rooms:[],actor:'',tab:0,unique:false,limit:5};
  draw()
 };
 changes.destiny44=el=>{
  if(!view||!allowed44())return;
  const key=el.dataset.key;
  if(key==='actor')view.actor=el.value;
  else if(key==='unique')view.unique=el.checked;
  else if(key.startsWith('line')){
   const side=+key.at(-1);
   if(el.value===view.lines[1-side]){view.lines.reverse();view.rooms.reverse()}
   else{view.lines[side]=el.value;view.rooms[side]=''}
  }else view.rooms[+key.at(-1)]=el.value;
  view.limit=5;draw()
 };
 actions.destinyTab44=id=>{
  if(!view||!allowed44())return;
  const old=$('.mbody',modal)?.scrollTop;
  if(id==='more')view.limit+=10;
  else{view.tab=+id;view.limit=5}
  draw();
  if(id==='more'&&old)$('.mbody',modal).scrollTop=old
 };

 // Only the knowledge the selected actor holds is compared. A correction or
 // a different source changes the memory, even for the same original event.
 function same(k,other){
  return !!other&&k.evidence===other.evidence&&k.mode===other.mode&&k.source===other.source&&k.statement===other.statement&&k.incorrect===other.incorrect
 }
 function read(o,c,r,list){
  const mind=r?mindOf(r,c.id):{known:new Map(),history:[]};
  const trail=mind.history,known=mind.known;
  const memories=trail.filter(({seen,event})=>known.get(seen.origin)?.evidence===event.id).reverse();
  return {o,c,r,list,trail,known,memories,age:ageText(c,r),now:r?atMinute(worldMinutes(r)):'',hidden:hideFeelings()}
 }
 function intro(v,i){
  const {o,c,r,list}=v;
  const room=list.length>1?wrapped('room'+i,sides[i]+'自由空间',r.name,list.map(other=>opt(other.id,other.name,r.id)).join('')):`<span>${esc(r?.name||'未加入自由空间')}</span>`;
  const identity=[c.gender,v.age,c.race].filter(Boolean).join(' · ');
  return `<div class="cpPortrait44">${ava(c)}<div><strong>${esc(c.name)}</strong><p>${esc(c.role||'身份待定')}</p><small>${esc(identity)}</small></div></div>
  <div class="cpRoom44">${room}<small>${esc(v.now||'以角色档案为准')}</small></div>`
 }
 function memory(v,row,indicator=''){
  const {seen:k,event:l}=row;
  const mode=l.mail39?'通讯':k.mode==='fragment'?'听见片段':fullLabels[k.mode]||'亲历';
  const source=k.source?' · 来自'+(v.o.chars.find(c=>c.id===k.source)?.name||'曾经的同伴'):'';
  const stamp=atMinute(worldMinutes(l));
  return `<article class="cpNote44"><small>${esc(stamp)}</small><b>${esc(mode+source)}${indicator?'<em>'+esc(indicator)+'</em>':''}</b>${prose(k.statement||'这段记忆没有留下文字。',84)}</article>`
 }
 function life(data){
  let html='',index=0;
  const [a,b]=data;
  while(a.trail[index]&&b.trail[index]&&a.trail[index].event.id===b.trail[index].event.id&&same(a.trail[index].seen,b.trail[index].seen))index++;
  if(a.o.ending44||b.o.ending44)html+=group('star','世界线结局',pair(data,v=>v.o.ending44?prose(v.o.ending44):muted('尚未写下结局')));
  if(a.trail[index]||b.trail[index]){
   html+=group('flow',index?'共同经历 '+index+' 件事后，最早不同的经历':'各自的第一段经历',pair(data,v=>inWorld44(v.o,()=>{
    const row=v.trail[index];
    if(!row)return muted(index?'共同经历之后，暂无新记录':'暂无个人经历');
    const story=personalVersion(row,v.c.id);
    return note(atMinute(worldMinutes(row.event))+' · '+story.title,story.body)
   })))
  }else if(index)html+=muted('两个空间中的 '+index+' 条个人经历完全相同。');
  if(data.some(v=>v.o.note44||v.o.fork44))html+=group('bookmark','世界线起点',pair(data,v=>note(v.o.fork44||'原世界',v.o.note44||v.o.desc||v.o.name)));
  const turns=data.map(v=>inWorld44(v.o,()=>v.trail.filter(({event:l})=>l.decision||l.tieVerdict||l.beat==='resolution').reverse().map(({event:l,seen:k})=>{
   const act=l.decision?l.na+' · '+(loomRoutes[l.decision]||l.title):l.title;
   return note(shortDate(roomDay(l))+' · '+act,k.statement)
  })));
  if(turns.some(a=>a.length))html+=group('wand','抉择与结果',pair(turns,a=>paper(a)));
  const profile=data.map(({c})=>[['背景经历',c.past],['性格',c.personality],['特殊设定',c.special],['过往经历',(pastLife(c)||[]).map(([y,m,d,t])=>y+'年'+m+'月'+d+'日 · '+t).join('\n')],['绝对设定',c.locks],['说话习惯',c.quote]].filter(([,s])=>s).map(([name,s])=>note(name,s)));
  if(profile.some(a=>a.length))html+=group('user','角色档案',pair(profile,a=>paper(a,'尚未填写')));
  const civic=data.map(({o,c,r})=>affiliations45(c.id,r,o).map(({f,m})=>note(f.name+(m.hidden?' · 隐秘身份':''),[m.role||'成员',!o.hideFeelings&&'忠诚 '+m.loyalty].filter(Boolean).join(' · '))));
  if(civic.some(a=>a.length))html+=group('crest45','所属势力',pair(civic,a=>paper(a,'未加入势力')));
  const accounts=data.map(({c,r})=>{
   const a=account46(r,c.id);
   return a?note(a.job||'未设置职业','余额 '+money46(r,a.balance)+' · 总资产 '+money46(r,a.assets)):''
  });
  if(accounts.some(Boolean))html+=group('life46','职业与资产',pair(accounts,s=>s||muted('未开启收支')));
  const plans=data.map(({o,c,r})=>inWorld44(o,()=>{
   const list=r?planOverview42(r,c).plans:intentSet(null,c);
   return list.map(p=>{
    const q=p.row,line=q?.line&&getLine(r,q.line);
    const status=line?phaseTag(line):q?.pause?'已暂停':p.legacy&&!q?.stage?p.wish?.status||'尚未开始':intentStates[q?.stage||0];
    return note((p.legacy?'心愿':intentSlots[p.slot])+(r?' · '+status:''),p.subject)
   })
  }));
  if(plans.some(a=>a.length))html+=group('spark','目标与心愿',pair(plans,a=>paper(a,'还没有计划')));
  const stories=data.map(({o,c})=>o.stories.filter(s=>s.canon&&s.cast.includes(c.id)).sort((x,y)=>y.time-x.time).map(s=>note('《'+s.title+'》',s.event||trim(s.body,130))));
  if(stories.some(a=>a.length))html+=group('book','参与的正史',pair(stories,a=>paper(a,'还没有参与正史')));
  return html||muted('暂时没有人生记录。可以在各自的世界里补充档案或推进剧情。')
 }
 function recollect(data){
  const [a,b]=data;
  const shared=a.memories.filter(({seen:k})=>same(k,b.known.get(k.origin))).length;
  const counts=data.map(v=>v.memories.length-shared);
  const lists=data.map((v,i)=>inWorld44(v.o,()=>{
   const other=data[1-i].known;
   return v.memories.filter(({seen:k})=>!view.unique||!same(k,other.get(k.origin))).slice(0,view.limit).map(row=>{
    const t=other.get(row.seen.origin);
    return memory(v,row,t?same(row.seen,t)?'相同':'记法不同':'独有')
   })
  }));
  return `<div class="cpFilter44"><span>两边相同 ${shared} 段</span><label><input type="checkbox" data-change="destiny44" data-key="unique" ${view.unique?'checked':''}>只看不同</label></div>`+
   pair(data,(v,i)=>`<b class="cpCount44">共 ${v.memories.length} 段 · 不同 ${counts[i]} 段</b>`+(lists[i].join('')||muted(view.unique?'没有不同的记忆':'还没有记忆')))+
   (data.some((v,i)=>(view.unique?counts[i]:v.memories.length)>view.limit)?btn('再看 10 段','destinyTab44','down','link cpMore44','more'):'')
 }
 function ties(v){
  const {o,c,r}=v,id=c.id;
  const peers=new Set(o.rels.filter(e=>e.a===id).map(e=>e.b));
  if(r){
   for(const e of r.bonds)if(e.a===id)peers.add(e.b);
   for(const t of bondBook(r).ties.values())if(t.a===id)peers.add(t.b)
  }
  const result=new Map();
  for(const b of peers){
   const peer=who(b);if(!peer||b===id)continue;
   const t=relationState(r,id,b),trust=v.hidden?null:r?trustOf(r,id,b):initialEdge(id,b)?.trust;
   result.set(b,{name:peer.name,trust,label:t.label,from:t.turns.length&&t.start!==t.label?t.start:''})
  }
  return result
 }
 function relations(data){
  const [a,b]=data.map(v=>inWorld44(v.o,()=>ties(v)));
  const ids=[...new Set([...a.keys(),...b.keys()])];
  const changed=id=>{
   const x=a.get(id),y=b.get(id);
   return !x||!y||x.label!==y.label||x.trust!=null&&y.trust!=null&&x.trust!==y.trust
  };
  ids.sort((x,y)=>Number(changed(y))-Number(changed(x)));
  const link=t=>t?`<b>${esc(t.name)}</b><p>${esc((t.from?t.from+' → ':'')+t.label)}${t.trust!=null?' · 信任 '+esc(t.trust):''}</p>`:muted('未记录关系');
  const bonds=ids.map(id=>pair([a,b],m=>link(m.get(id)),changed(id)?'cpTie44 different':'cpTie44'));
  let html=group('net','对他人的关系'+(ids.length?' · '+ids.filter(changed).length+' 处不同':''),bonds.length?rows(bonds,5):muted('暂无对他人的关系记录'));
  if(!data.some(v=>v.r))return html;
  const minds=data.map(v=>v.r&&inWorld44(v.o,()=>psyche(v.r,v.c.id)));
  const growth=minds.map(p=>p?profiles.flatMap((profile,i)=>{
   const d=p.traits[i]-p.initial[i];return d?['更'+profile.split('|')[d>0?1:0]]:[]
  }):[]);
  html+=group('thought','最近的心声',pair(minds,p=>p?.last?note(p.last.feeling,p.last.thought):muted('暂无心声记录')));
  if(growth.some(g=>g.length))html+=group('rise','性格成长',pair(growth,g=>g.length?prose(g.join('、')):muted('尚未变化')));
  if(data.some(v=>v.hidden))return html+muted('有世界线已隐藏数值，心境仅显示文字。');
  const axes=psycheKeys.map((key,i)=>i);
  if(minds.every(Boolean)){
   const diff=i=>Math.abs(minds[0].mind[i]-minds[1].mind[i]);
   axes.sort((x,y)=>diff(y)-diff(x))
  }
  return html+group('heart',minds.every(Boolean)?'当下心境 · 按差异大小排列':'当下心境',rows(axes.map(i=>pair(minds,p=>p?
   `<div class="cpMeasure44">${esc(psycheKeys[i])}<b>${p.mind[i]}</b></div><meter min="0" max="100" value="${p.mind[i]}" aria-label="${esc(psycheKeys[i])}"></meter>`:muted('未加入空间'),'cpMeter44')),5))
 }
 function draw(){
  if(!view||view.home!==w.id||!allowed44())return;
  const all=available(),main=mainLine44(w),lines=view.lines.map(id=>all.find(o=>o.id===id));
  const hidden=all.length<family44(w).length;
  const finish=body=>show('命运对比',`<div class="cpBody44">${body}${hidden?muted('已隐藏使用观察视角的世界线。切回上帝视角后即可参与对比。'):''}</div>`,btn('返回世界线','mirror44')+btn('完成','close','check','btn primary'),'wide cpDialog44');
  if(!lines.every(Boolean)||lines[0]===lines[1])return finish(muted(all.length<2?'需有两条可对比的世界线。':'世界线已变动，请返回重新选择。'));
  const [a,b]=lines,others=new Map(b.chars.map(c=>[c.id,c]));
  const common=a.chars.filter(c=>others.has(c.id));
  const name=c=>c.name===others.get(c.id).name?c.name:c.name+' / '+others.get(c.id).name;
  const worlds=pair(lines,(o,i)=>wrapped('line'+i,sides[i]+'世界线',o.name+(o===main?' · 主线':''),all.map(t=>opt(t.id,t.name+(t===main?' · 主线':''),o.id)).join('')),'cpWorlds44');
  if(!common.length)return finish(worlds+muted('这两条世界线没有共同角色。只能对比分支时保留的同一位角色，后来创建的同名角色各自独立。'));
  const actor=common.find(c=>c.id===view.actor)||common.find(c=>[a,b].every(o=>rooms(o,c.id).length))||common[0];
  view.actor=actor.id;
  const names=new Map();
  for(const c of common)names.set(name(c),(names.get(name(c))||0)+1);
  const choices=common.map((c,index)=>opt(c.id,name(c)+(names.get(name(c))>1?' · '+(index+1)+' '+(c.role||''):''),actor.id)).join('');
  const chars=[actor,others.get(actor.id)];
  const lists=lines.map(o=>rooms(o,actor.id));
  // A historical fork may point to a non-active room in the source.
  // Prefer its matching room until the author explicitly selects another.
  const priority=a.parent44===b.id?[a.spaceId,b.spaceId]:[b.spaceId,a.spaceId];
  const sameRoom=[...view.rooms,...priority].find(id=>id&&lists.every(list=>list.some(r=>r.id===id)));
  const selected=lists.map((list,i)=>list.find(r=>r.id===view.rooms[i])||list.find(r=>r.id===sameRoom)||list.find(r=>r.id===lines[i].spaceId)||list[0]);
  const data=lines.map((o,i)=>inWorld44(o,()=>read(o,chars[i],selected[i],lists[i])));
  view.rooms=selected.map(r=>r?.id);
  const toolbar=`<div class="cpChoose44"><label>对比角色 ${pick('actor','对比角色',choices)}</label><small>共同角色 ${common.length} 位</small></div>`;
  const bar=`<div class="cpTabs44">${tabs.map((t,i)=>btn(t,'destinyTab44','','cpTab44',i,'aria-pressed="'+(view.tab===i)+'"')).join('')}</div>`;
  finish(toolbar+worlds+pair(data,intro,'cpTop44')+bar+[life,recollect,relations][view.tab](data))
 }
})();
