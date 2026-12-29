'use strict';
Object.assign(paths,{
 lock:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 eye:'<path d="M2 12C7 3 17 3 22 12 17 21 7 21 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 flow:'<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="9" r="2.5"/><path d="M6 8v8m0-2c1-4 9 0 12-2"/>'
});
const memoryRooms=id=>(w.spaces||[]).filter(r=>getPerson(r,id));
const opt=(id,label,selected)=>`<option value="${esc(id)}" ${id===selected?'selected':''}>${esc(label)}</option>`;
const personOpts=(ids,value)=>ids.map(id=>opt(id,getLabel(id),value)).join('');
const notebookTabs=['心声','心结','回顾','记忆','日记','状态'];
let journal;
actions.participant=id=>{
 if(!isAuthor())return onlookerCard(id);
 const rooms=memoryRooms(id);
 const r=rooms.find(r=>r===activeRoom())||rooms[0];
 if(!r)return;
 journal={r,id,tab:'心声',day:null,limit:12,cursor:''};showNotebook()
};
changes.memoryPerson=e=>{journal.id=e.value;journal.cursor="";journal.day=null;journal.limit=12;showNotebook()};
changes.memoryRoom=e=>{journal.r=w.spaces.find(r=>r.id===e.value);journal.cursor="";journal.day=null;journal.limit=12;showNotebook()};
changes.diaryDay=e=>{journal.day=Number(e.value);showNotebook()};
actions.memoryTab=t=>{journal.tab=t;showNotebook()};
actions.memoryMore=()=>{const y=$('.mbody',modal).scrollTop;journal.limit+=12;showNotebook();$('.mbody',modal).scrollTop=y};
actions.copyPage=()=>{
 const {id,r,day}=journal;
 copyText(getLabel(id)+' · '+r.name+' · '+dateLabel(+day-1)+'\n\n'+diaryPage(r,id,day))
};
function personStatus(r,id){
 const c=who(id);
 return bodyCard39(r,id)+(typeof circleSummary==="function"?circleSummary(r,id):"")+personalPlans(r,id)+infoPair('性格',c.personality)+infoPair('个人目标',c.goal)+infoPair('我的秘密',c.secret)+personalHearts(r,id)
}
function personalEntries(mind,id,limit){
 return `<div class="thread">${mind.history.slice(-limit).reverse().map(row=>{
  const e=personalVersion(row,id);
  const heard=isRumor(row.seen);
  const source=heard&&row.seen.source&&row.role==='b'?' · 来自'+getLabel(row.seen.source,row.event.na):'';
  return `<article class="entry"><div class="logmeta"><time>${atMinute(worldMinutes(row.event))}</time><span class="tag ${heard?'canon':''}">${esc(e.mode+source)}</span>${esc(e.mood)}</div>
  <h4>${esc(e.title)}</h4><p>${esc(e.body)}</p></article>`
 }).join('')}</div>${mind.history.length>limit?btn('更早的记忆','memoryMore','down','btn widebtn'):''}`
}
function showNotebook(){
 const {id,r,tab,limit}=journal,c=who(id),p=getPerson(r,id),mind=mindOf(r,id);
 if(!isAuthor())return onlookerCard(id);
 const pMind=psyche(r,id);
 const rooms=memoryRooms(id),available=page==='space'?r.cast:r.people.map(p=>p.id).filter(who);
 const days=[...new Set(mind.history.map(row=>getDay(row.event.time)))].reverse();
 const day=journal.day=days.includes(journal.day)?journal.day:days[0];
 const head=`<div class="membanner">${ava(c)}<div><h3>${esc(c.name)}　<small>${esc(ageText(c,r))}</small></h3><p>${esc(r.name)} · ${esc(currentExpression(r,pMind))} · 精力 ${p.energy}</p></div>${btn('人生大事记','lifetime','book','link',id,'data-room="'+esc(r.id)+'"')}</div>
 <div class="memfilters tideNav">${toggles(notebookTabs,tab,'memoryTab')}<select aria-label="角色视角" data-change="memoryPerson">${personOpts(available,id)}</select></div>
 ${rooms.length>1&&page!=='space'?`<label class="field">所在空间<select data-change="memoryRoom">${rooms.map(x=>opt(x.id,x.name,r.id)).join('')}</select></label>`:''}`;
 const emptyNote=`<div class="noteempty">${I('feather',29)}<p>这里还没有我的故事。</p><small>亲历、目击或听到的事，才会留下记忆。</small></div>`;
 let body;
 if(tab==='心声')body=insidePage(r,id,pMind);
 else if(tab==='回顾')body=tideChart(r,id,pMind);
 else if(tab==='心结')body=hurtPanel(r,id,pMind);
 else if(tab==='状态')body=personStatus(r,id);
 else if(!days.length)body=emptyNote;
 else if(tab==='日记')body=`<div class="memfilters"><select aria-label="日记日期" data-change="diaryDay">${days.map(n=>opt(n,dateLabel(+n-1),day)).join('')}</select>${btn('复制本页','copyPage','copy','link')}</div>
 <div class="journalpage prose">${esc(diaryPage(r,id,day))}</div>`;
 else body=personalEntries(mind,id,limit);
 show(({心声:'角色心声',心结:'角色心结',回顾:'情绪回顾',状态:'角色状态',日记:'个人日记'})[tab]||'角色记忆',head+body,journal.source?btn('返回对照','hearEvent','back','btn soft',journal.source):'',(tab==='回顾'?'wide':'medium')+' notebook'+(tab==='心声'?' soulbook':''))
}
function originLink(r,l){
 if(!l.ref)return '';
 const line=incident(r,l.id);
 if(!line||line.origin.id===l.id)return '';
 return `<div class="memoryref">${I('flow',15)}源自 ${esc(dateLabel(roomDay(line.origin)))} · ${esc(trim(line.origin.title,28))}</div>`
}
function knowledgeButton(r,l){
 if(l.arc)return arcButton(r,l);
 const line=incident(r,l.id);
 const know=r.cast.filter(id=>line.holders.has(id));
 const rumor=know.filter(id=>line.holders.get(id).incorrect);
 const icon=line.secret?'lock':'eye';
 return `<button type="button" class="knowbutton" data-act="trace" data-id="${l.id}">${I(icon,17)}<b>知情与后续</b><span>${know.length} / ${r.cast.length} 人知情${rumor.length?' · '+rumor.length+' 人误信':''}</span>${I('down',15)}</button>`
}
const actionHelp={
 recur:'两位当事人再次相遇，上次的结局会改变今天的举动。',
 pass:'只传递发起者当前知道的版本。听信传闻的人也可能把传闻传下去。',
 distort:'旁人只听见一部分，可能信以为真。亲历者并不知道对方会怎样理解。',
 verify:'向当事人或目击者核对消息，只更新求证者自己的记忆。',
 correct:'把核实后的版本单独告诉一位听过传言的人。',
 reckon:'核实误传后，找最初传来消息的人谈一谈。',
 guard:'有人打听秘密时，受托人选择保守约定。'
};
const pairText=q=>getLabel(q.a)+(q.kind==='distort'?' 说话，'+getLabel(q.b)+' 听见':q.kind==='verify'?' 询问 '+getLabel(q.b):q.kind==='recur'?' 与 '+getLabel(q.b):' → '+getLabel(q.b));
let directing;
function branchForm(){
 const {choices,kind}=directing,kinds=[...new Set(choices.map(q=>q.kind))];
 if(!choices.length)return '<p class="sub">暂时没有可触发的后续。地图中需要让相关角色在同一地点碰面。</p>';
 return `<div class="two"><label class="field">发展方向<select data-change="branchKind">${kinds.map(k=>opt(k,memoryKinds[k],kind)).join('')}</select></label>
 <label class="field">相关角色<select id="branchPair" aria-label="相关角色">${choices.map((q,i)=>q.kind===kind?opt(i,pairText(q)):'').join('')}</select></label></div>
 <p class="sub">${actionHelp[kind]}</p>${whisperForm()}`
}
changes.branchKind=e=>{directing.kind=e.value;$('#branchForm').innerHTML=branchForm()};
function personKnowledge(line,id){
 const c=who(id),k=line.holders.get(id),event=k&&line.events.find(e=>e.id===k.evidence);
 const source=k?.source?getLabel(k.source,event?.a===id?event.nb:event?.na):'';
 const value=k?fullLabels[k.mode]:'不知情';
 const detail=k?.mode==='fragment'?k.statement:!k?'没有接触过这件事':isRumor(k)?'来自'+source+' · '+k.statement:k.mode==='checked'?'已向'+source+'核实':source?'由'+source+'亲口托付':'知道事情原委';
 return `<div class="knownrow ${!k?'unknown':''}">${ava(c)}<div><b>${esc(c.name)}</b><span class="tag ${k?.incorrect?'canon':''}">${value}</span>${k?'<small>'+readableTime(k.acquired,k.minute)+'</small>':''}<p>${esc(detail)}${isRumor(k)&&event?.credibility?' · '+whisperBelief(event):''}</p></div></div>`
}
actions.trace=id=>{
 const r=activeRoom(),line=incident(r,id);if(!line)return;
 if(line.origin.arc)return actions.planInfo(line.origin.id);
 const root=line.origin,choices=memoryOptions(r,line);
 const kinds=['verify','correct','guard','distort','pass','recur','reckon'];
 directing={r,line,choices,kind:kinds.find(k=>choices.some(q=>q.kind===k))};
 const out=[...line.holders.keys()].filter(cid=>!r.cast.includes(cid)&&who(cid));
 const listeners=r.cast.filter(cid=>line.holders.has(cid));
 const wrong=listeners.filter(cid=>line.holders.get(cid).incorrect);
 const history=line.events.slice(1);
 const trail=history.length?`<h3 class="labelhead">事情的经过</h3><div class="thread">${history.map(e=>`<article class="entry"><div class="logmeta">${atMinute(worldMinutes(e))} <span class="tag">${memoryKinds[e.kind]}</span></div><p>${esc(e.summary)}${e.claim?'<br>听到的版本　'+esc(e.claim):''}</p></article>`).join('')}</div>`:'';
 const next=choices.length?btn('触发后续 · 1 小时','advanceBranch','spark','btn primary'):'';
 const all=[...new Set([root.a,root.b,...line.holders.keys()])].filter(who);
 show('知情与后续',`<div class="rootfact"><div>${I(line.secret?'lock':'eye',16)}作者视角 · ${atMinute(worldMinutes(root))}</div><h3>${esc(root.title)}</h3><p>${esc(knownFact(root))}</p>${root.mayLeak?'<small>本次允许受托人单独向一人透露。</small>':line.secret&&(root.yearKind||root.weave||root.ensemble||root.tieVerdict||root.pairStep||root.impulse)?'<small>这段记忆只属于当事人。</small>':line.secret?'<small>两人约定保密，其他角色无法转述。</small>':''}</div>
 <div class="memsummary"><b>谁知道这件事</b><span>${listeners.length} 人知情　${wrong.length?'其中 '+wrong.length+' 人误信　':''}${r.cast.length-listeners.length} 人不知情</span></div>
 <div id="branchForm">${branchForm()}</div>
 ${r.cast.map(cid=>personKnowledge(line,cid)).join('')}
 ${out.length?'<details><summary>已离场的知情人 · '+out.length+'</summary>'+out.map(cid=>personKnowledge(line,cid)).join('')+'</details>':''}
 ${!line.secret&&listeners.length>=2?btn('因这件事许下约定','linkPledge','clock','link linkPledge',root.id):''}
 ${trail}`,(all.length?btn('带入演绎','writeThread','feather','btn soft'):'')+next,'medium tracebox')
};
function completedMemory(l){
 if(!l)return toast(activeRoom()?.map?'请让相关角色先在同一地点碰面，确认他们都醒着。':'这条后续已无法触发');
 settleTogether(activeRoom());
 pauseClock(false);selectedDay='all';eventLimit=8;save();modal.close();if(activeRoom().map)setFootView('log');else render();
 $('.logpanel')?.scrollIntoView?.({block:'nearest',behavior:state.reduce?'auto':'smooth'});
 toast('已推进 1 小时 · '+l.title)
}
actions.advanceBranch=()=>{
 const {r,choices}=directing;
 if(r!==activeRoom())return;
 const selected=choices[Number($('#branchPair').value)],style=$('#tellStyle',modal)?.value;
 if(style==='lie'&&!canLie(who(selected.a)))return toast('角色的底线不允许有意编造');
 completedMemory(enactMemory(r,{...selected,style},true))
};
actions.writeThread=()=>{
 const {r,line}=directing,o=line.origin;
 const cast=[...new Set([o.a,o.b,...line.holders.keys()])].filter(who);
 newDraft(cast,null,{memorySpace:r.id,memoryRef:o.id,event:'后来，他们又在'+r.name+'相遇了。'})
};
changes.visibility=e=>{$('#falseVersion').hidden=e.value!=='pair'};
actions.confide=()=>{
 const raw=new FormData($('#editor'));
 const draft=Object.fromEntries(raw.entries());
 const r=activeRoom(),members=r.map?onSite(r,draft.site):r.cast,first=draft.a||members.find(id=>who(id).secret)||members[0];
 const others=r.cast.filter(id=>id!==first&&canMeet(r,first,id)),second=$('[name=b]',modal)?.value;
 actions.backToEvent=()=>{
  actions.intervene();
  for(const [name,value] of Object.entries(draft))$('#editor').elements.namedItem(name).value=value;
  if(r.map)restoreMapForm(draft);else changes.visibility($('#editor').elements.namedItem('visibility'))
 };
 show('托付秘密',`<form id="editor"><div class="two">
 <label class="field">倾诉者<select name="owner" data-change="owner">${personOpts(members,first)}</select></label>
 <label class="field">只告诉<select name="listener">${personOpts(others,second)}</select></label></div>
 ${field('想告诉对方的话','note',{note:who(first).secret||''},'写下只有两人知道的事。',5,600,'required')}
 <label class="checkline"><input type="checkbox" id="secretRisk" ${!whisperLimits(r)?'disabled':''}> 本次允许受托人向另一人泄露秘密</label>
 <p class="sub">默认严格保密。勾选后受托人可能失言，只有听见的人会得知。${!whisperLimits(r)?'此空间已关闭流言。':''}</p></form>`,btn('返回','backToEvent')+btn('托付并推进 1 小时','tell','lock','btn primary'))
};
changes.owner=e=>{
 const listener=$('[name=listener]',modal);
 listener.innerHTML=personOpts(activeRoom().cast.filter(id=>id!==e.value&&canMeet(activeRoom(),e.value,id)),listener.value);
 $('[name=note]',modal).value=who(e.value).secret||''
};
actions.tell=()=>{
 const f=formVals();if(!f)return;
 if(!f.note)return toast('请填写要托付的秘密');
 completedMemory(privateEvent(activeRoom(),f.owner,f.listener,f.note,!!$('#secretRisk')?.checked))
};

