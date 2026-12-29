'use strict';
paths.knot='<path d="M12 5c-3-5-10-2-10 3.5 0 5 6 9 10 12 4-3 10-7 10-12C22 3 15 0 12 5c-3 3-3 7 0 7s3-4 0-7Z"/>';
paths.sand='<path d="M5 3h14M5 21h14M7 3c0 4 0 6 5 9-5 3-5 5-5 9m10-18c0 4 0 6-5 9 5 3 5 5 5 9M8 7h8m-7 11 3-2 3 2"/>';
const eventName=l=>l.arc?l.subject:l.title;
const planLabels={vow:'等候赴约',missed:'等待弥补',mended:'已弥补',kept:'已守约',set:'已启程',blocked:'遇到阻碍',aid:'有人相助',step:'取得进展',share:'已分享'};
const planType=o=>o.arc==='pledge'?'约定':'心愿';
function participantStage(beat,id){
 const first=beat.a===id;
 if(beat.arc==='pledge'){
  const labels=first?{vow:'已承诺',kept:'按时兑现',missed:'未能守约',mended:'已补上承诺'}:{vow:'等待兑现',kept:'等到兑现',missed:'等待落空',mended:'收到补偿'};
  return labels[beat.stage]
 }
 if(beat.stage==='aid')return first?'已向人求助':'已帮忙，等待消息';
 if(beat.stage==='share')return first?'已报喜':'已收到消息';
 return planLabels[beat.stage]
}
const planSymbol=o=>o.arc==='pledge'?'knot':'star';
function impactRow(l){
 if(l.arc&&!l.delta)return `<div class="arcimpact">${I(l.b?'users':'user',15)}${esc([l.na,l.nb].filter(Boolean).join('、'))} · ${esc(l.stage==='vow'?'到期 '+atMinute(whenDue(l)):l.b?'两人知情':'仅本人记得这一步')}</div>`;
 if(hideFeelings()||!l.delta)return '';
 const back=l.kind==='distort'||l.reverse;
 return `<div class="consequence ${l.delta<0?'down':''}">${esc(back?l.nb:l.na)} 对 ${esc(back?l.na:l.nb)} 的信任 ${l.delta>0?'+':''}${l.delta} <span>现为 ${l.trust}</span></div>`
}
function planState(r,line){
 const o=line.origin,s=stageOf(line),t=whenDue(o)-worldMinutes(r);
 if(!finished(line)&&onHold(r,line))return '等待重逢';
 if(s==='vow')return t>0?'还剩 '+spanMinutes(t):'已经到期';
 if(s==='step'&&allyOf(line))return '尚未报喜';
 return planLabels[s]
}
function arcButton(r,l){
 const line=incident(r,l.id);
 return btn(planType(line.origin)+'进度 · '+planState(r,line),'planInfo',planSymbol(l),'knowbutton arcbtn',line.origin.id)
}
function roomWishes42(r,actorId){
 return wishesOf42(r,actorId).reverse().sort((a,b)=>worldMinutes(lastBeat(b))-worldMinutes(lastBeat(a))).map(line=>({
  subject:line.origin.subject,id:line.origin.id,status:planState(r,line),finished:finished(line)
 }))
}
function wishRows42(title,rows){
 if(!rows.length)return '';
 const more=rows.length>5?`<details class="fold41"><summary>查看其余 ${rows.length-5} 项</summary>${rows.slice(5).join('')}</details>`:'';
 return `<div class="personArcs"><b>${title} · ${rows.length}</b>${rows.slice(0,5).join('')}${more}</div>`
}
function unstartedWishes42(r,id){
 const started=new Set(wishesOf42(r,id).map(l=>l.origin.subject));
 return wishRows42('还未开始的心愿',profileWishes42(who(id)).filter(s=>!started.has(s)).map(s=>
  `<div>${I('star',16)}<span>${esc(s)}</span></div>`))
}
function personalPlans(r,id){
 const rows=arcLines(r).filter(line=>line.holders.has(id));
 return wishRows42('我记得的心愿与约定',rows.map(l=>{
  const o=l.origin,k=l.holders.get(id),beat=l.events.find(e=>e.id===k.evidence);
  const flag=participantStage(beat,id);
  return `<div>${I(planSymbol(o),16)}<span>${esc(o.subject)}</span><small>${flag}</small></div>`
 }))
}
function activeThreads(r){
 const next=l=>l.origin.deadline||Infinity;
 return arcLines(r).filter(l=>!finished(l)).sort((a,b)=>Number(!!onHold(r,a))-Number(!!onHold(r,b))||next(a)-next(b))
}
function planCard(r,line){
 const o=line.origin,a=who(o.a),b=who(o.b||allyOf(line));
 const names=[getLabel(o.a,o.na),o.b?getLabel(o.b,o.nb):b?.name].filter(Boolean);
 const status=o.arc?planState(r,line):r.cast.filter(id=>line.holders.get(id)?.incorrect).length+' 人误信';
 const risk=!o.arc||stageOf(line)==='missed';
 return `<button type="button" class="planrow" data-act="${o.arc?'planInfo':'trace'}" data-id="${o.id}">
 <div class="planportraits">${ava(a)}${ava(b)}</div><div><strong>${esc(trim(eventName(o),50))}</strong>
 <small>${o.arc?planType(o)+' · '+esc(names.join('、')):'误信者 · '+esc(r.cast.filter(id=>line.holders.get(id)?.incorrect).map(id=>getLabel(id)).join('、'))}</small></div><span class="tag ${risk?'canon':''}">${esc(status)}</span></button>`
}
let planEditor;
// Each actor keeps a free-text draft and a separate draft for each profile wish.
function wishDraft42(f){
 if(!f.drafts.has(f.a))f.drafts.set(f.a,{source:nextWish42(f.r,f.a),texts:new Map()});
 return f.drafts.get(f.a)
}
function wishSource42(f){
 const choices=profileWishes42(who(f.a)),draft=wishDraft42(f);
 f.wish=draft.texts.get(draft.source)??draft.source;
 if(!choices.length)return '';
 const started=new Map(roomWishes42(f.r,f.a).reverse().map(x=>[x.subject,x]));
 const options=choices.map((subject,i)=>{
  const x=started.get(subject),status=x?(x.finished?'已完成 · ':'进行中 · '):'';
  return `<option value="${i}" ${draft.source===subject?'selected':''} ${x&&!x.finished?'disabled':''}>${status}${i+1}. ${esc(trim(subject,48))}</option>`
 });
 return `<label class="field">选择档案心愿或自由填写<select data-change="wishSource42">${opt('','自由填写',draft.source)}${options.join('')}</select></label>`
}
actions.takeWish42=(actorId,el)=>{
 const r=activeRoom(),subject=el?.dataset.wish?.trim();
 if(!fullChronicle()||!r||!here(r,actorId)||!subject)return;
 const current=roomWishes42(r,actorId).find(x=>x.subject===subject&&!x.finished);
 if(current)return actions.planInfo(current.id);
 actions.newPlan('wish',{dataset:{who:actorId,wish:subject}})
};
actions.newPlan=(type,el)=>{
 const r=activeRoom();if(!fullChronicle()||!r)return;
 if(r.cast.length<2)return toast('请先让至少两位角色进入空间');
 const id=el?.dataset.who||futureLead(r)||r.cast.find(a=>canJoin(r,a))||r.cast[0];
 if(!here(r,id))return;
 if(type==='wish'&&!canJoin(r,id))return toast('请等'+getLabel(id)+'醒来并抵达地点后再开始追寻。');
 planEditor={r,a:id,b:r.cast.find(x=>x!==id),type,pledge:'',drafts:new Map(),hours:12,plan:'auto',from:''};
 const subject=el?.dataset.wish?.trim();
 if(type==='wish'&&subject){
  const draft=wishDraft42(planEditor);
  draft.source=profileWishes42(who(id)).includes(subject)?subject:'';
  draft.texts.set(draft.source,subject)
 }
 renderPlanEditor()
};
actions.linkPledge=id=>{
 const r=activeRoom(),line=incident(r,id);if(!line||line.secret||line.origin.arc)return;
 const members=r.cast.filter(cid=>line.holders.has(cid));
 if(members.length<2)return;
 const a=members.find(cid=>line.holders.get(cid).mode==='checked')||members[0];
 planEditor={r,a,b:members.find(cid=>cid!==a),type:'pledge',pledge:'',hours:12,plan:'auto',from:id};
 renderPlanEditor()
};
function planMembers(f){
 return f.from?f.r.cast.filter(id=>incident(f.r,f.from)?.holders.has(id)):f.r.cast
}
function deadlineText(f){return '约定时间为 '+readableTime(f.r.time+1+Number(f.hours),f.r.minute)}
function renderPlanEditor(){
 const f=planEditor,r=f.r,isWish=f.type==='wish',members=planMembers(f);
 if(r.map){
  const eligible=members.filter(a=>canJoin(r,a)&&(isWish||members.some(b=>b!==a&&canMeet(r,a,b))));
  if(eligible.length&&!eligible.includes(f.a))f.a=eligible[0]
 }
 const source=isWish?wishSource42(f):'';
 const linked=f.from?incident(r,f.from):null;
 const modes=[['auto','由角色决定'],['keep',f.r.map?'如期到场则兑现':'按时兑现'],['miss','错过约定']];
 const desc=isWish?'可以同时追寻多个心愿。这里的修改只保存在当前空间。主动求助前，只有本人知道这份心愿。':f.r.map?'请在同一地点许下约定，届时双方需回到这里。路途、作息或临时改道都可能让他们错过彼此。':'到期时，性格、精力和信任会影响选择。若有人离场，重逢时再处理逾期的约定。';
 const group=linked?`<div class="smallref">${I('flow',16)}缘起 · ${esc(linked.origin.title)}　仅可选择知情人</div>`:toggles(['约定','心愿'],isWish?'心愿':'约定','switchPlan');
 show('新建'+(isWish?'心愿':'约定'),`<form id="editor" class="planform">${group}
 <div class="${isWish?'singlefield':'two'}"><label class="field">${isWish?'谁的心愿':'承诺人'}<select name="a" data-change="planActor">${meetOptions(f.r,members,f.a)}</select></label>
 ${isWish?'':`<label class="field">向谁承诺<select name="b">${meetOptions(f.r,members.filter(cid=>cid!==f.a),f.b,f.a)}</select></label>`}</div>
 ${source}${field(isWish?'想做的事':'约定的内容','subject',{subject:f[f.type]},isWish?'例如，找回遗失的航海日志':'例如，日落前把修好的星图交还给对方',3,isWish?600:500,'required')}
 ${isWish?'':`<div class="two"><label class="field">多久后兑现<select data-change="planHours" name="hours">${[1,3,6,12,24,48,72,168].map(n=>opt(n,n<24?n+' 小时':n/24+' 天',Number(f.hours))).join('')}</select></label><label class="field">到期结果<select name="plan">${modes.map(([k,v])=>opt(k,v,f.plan)).join('')}</select></label></div>
 <div class="timerline">${I('clock',17)}<span id="dueTime">${deadlineText(f)}</span></div>`}
 <p class="sub planhint">${desc}</p></form>`,
 btn('取消','close')+btn(isWish?'开始追寻 · 1 小时':'许下约定 · 1 小时','createPlan',isWish?'star':'knot','btn primary'),'medium planbox')
}
actions.switchPlan=label=>{
 const f=planEditor,type=label==='心愿'?'wish':'pledge';
 if(type===f.type)return;
 const raw=new FormData($('#editor'));
 if(f.type==='wish'){
  const draft=wishDraft42(f);
  draft.texts.set(draft.source,raw.get('subject'));f.wishActor=f.a
 }else{
  f.pledge=raw.get('subject');f.pledgeActor=f.a;
  for(const k of ['b','hours','plan'])if(raw.has(k))f[k]=raw.get(k)
 }
 f.a=(type==='wish'?f.wishActor:f.pledgeActor)||f.a;
 f.type=type;renderPlanEditor()
};
function switchWish42(actorId,source){
 const f=planEditor;
 if(!f||f.type!=='wish'||!here(f.r,actorId)||!canJoin(f.r,actorId))return;
 const before=wishDraft42(f);
 before.texts.set(before.source,$('[name=subject]',modal).value);
 f.a=actorId;
 if(source!==undefined)wishDraft42(f).source=source;
 renderPlanEditor();
 $(source===undefined?'[name=a]':'[data-change=wishSource42]',modal)?.focus?.()
}
changes.wishSource42=e=>{
 const f=planEditor;
 const subject=e.value===''?'':profileWishes42(who(f.a))[Number(e.value)];
 if(subject!==undefined)switchWish42(f.a,subject)
};
changes.planActor=e=>{
 const f=planEditor;
 if(f.type==='wish')return switchWish42(e.value);
 f.a=e.value;
 const sel=$('[name=b]',modal);
 sel.innerHTML=meetOptions(f.r,planMembers(f).filter(id=>id!==e.value),sel.value,e.value)
};
changes.planHours=e=>{planEditor.hours=Number(e.value);$('#dueTime').textContent=deadlineText(planEditor)};
actions.createPlan=()=>{
 const f=formVals();if(!f)return;
 const {r,type,from}=planEditor;
 if(!fullChronicle()||r!==activeRoom())return;
 if(!f.subject)return toast('请填写内容');
 if(type==='wish'&&f.a!==planEditor.a)return toast('请重新选择角色的心愿');
 if(type==='wish'&&wishesOf42(r,f.a).some(l=>!finished(l)&&l.origin.subject===f.subject.trim()))return toast('这位角色正在追寻同一个心愿，请换一条。');
 if(r.map&&(!f.a||(type==='pledge'&&!f.b)||!canMeet(r,f.a,type==='wish'?'':f.b)))return toast(type==='wish'?'请先选择一位清醒的角色。':'请先让两位清醒的角色在同一地点碰面。');
 const l=type==='wish'?startWish(r,f.a,f.subject):openPledge(r,f.a,f.b,f.subject,Number(f.hours),f.plan,from);
 if(!l)return toast('请检查参与者，或查看已有的同一件事');
 completedMemory(l)
};
function planControls(r,line){
 const o=line.origin,s=stageOf(line),remaining=whenDue(o)-worldMinutes(r);
 const move=(text,stage)=>btn(text,'arcMove','spark','btn primary',stage);
 if(finished(line))return ['这段经历已写进当事人的记忆。',''];
 if(onHold(r,line))return ['当事人离场，等他们回到空间后再继续。',''];
 if(s==='vow')return [deadlineTextFor(r,o),btn(remaining>0?'推进至约定时间':'重逢后继续','untilDue','clock','btn primary',o.id,r.cast.length<2?'disabled':'')];
 if(s==='missed')return ['补上承诺能挽回部分信任，失约的记忆仍然保留。',move('弥补失约 · 1 小时','mended')];
 if(s==='set')return ['接下来将遇到第一个难题。',move('继续追寻 · 1 小时','blocked')];
 if(s==='blocked'){
  const friends=r.cast.filter(id=>id!==o.a&&canMeet(r,o.a,id));
  return [`<label class="field">如何继续<select id="helpChoice">${opt('','独自想办法','')}${friends.map(id=>opt(id,'向'+getLabel(id)+'求助')).join('')}</select></label><p class="planhint sub">只有被选中的帮手会知道这份心愿。</p>`,move('继续 · 1 小时','choose')]
 }
 if(s==='aid')return ['下一步由本人独自完成，帮手要等收到消息才知道结果。',move('尝试突破 · 1 小时','step')];
 if(s==='step')return ['可以把这个好消息告诉之前伸出援手的伙伴。',move('告诉帮手 · 1 小时','share')];
 return ['','']
}
function deadlineTextFor(r,o){
 const left=whenDue(o)-worldMinutes(r);
 return left>0?'将连续模拟 '+spanMinutes(left)+'，直到 '+atMinute(whenDue(o))+'。期间其他角色也会活动。':'时间已过，两人将在下次行动时谈起这次失约。'
}
let currentArc;
actions.planInfo=id=>{
 const r=activeRoom(),line=incident(r,id);if(!line?.origin.arc)return;
 currentArc={r,line};
 const o=line.origin,[hint,action]=planControls(r,line);
 const people=[...line.holders.keys()].filter(who);
 const prev=o.related&&incident(r,o.related);
 const chain=`<div class="planhistory">${line.events.slice().reverse().map(e=>`<article class="entry"><div class="logmeta"><time>${atMinute(worldMinutes(e))}</time><span class="tag">${stageNames[e.stage]}</span></div><p>${esc(e.body)}</p>${e.delta?impactRow(e):''}</article>`).join('')}</div>`;
 const collection=collect41(r,'arc',o.id);
 const title=o.arc==='wish'?'心愿进度':'约定进度';
 const related=prev?btn('缘起 · '+trim(prev.origin.title,18),'trace','flow','link',o.related):'';
 const known=people.map(cid=>{
  const k=line.holders.get(cid),beat=line.events.find(v=>v.id===k.evidence);
  return `<div class="miniKnown">${ava(who(cid))}<span>${esc(getLabel(cid))}</span><small>${participantStage(beat,cid)}</small></div>`
 }).join('');
 show(title,`<div class="vowbanner"><div><span>${esc(planState(r,line))}</span><h3>${esc(o.subject)}</h3>${o.deadline?'<p>'+atMinute(whenDue(o))+'</p>':''}</div></div>
 <div class="arcnext">${hint}</div>
 <details class="fold41"><summary>知情进度 · ${people.length} 人</summary><div class="planKnows">${known}</div></details>
 <div class="formbar arcform"><b>事情的经过</b>${collection}</div>${related}${chain}`,
 btn(atDesk41()?'返回列表':'关闭','close',atDesk41()?'back':'','btn')+action,'medium planbox arcbox')
};
actions.arcMove=stage=>{
 const {r,line}=currentArc;if(r!==activeRoom())return;
 const helper=$('#helpChoice',modal)?.value||'';
 if(stage==='choose')stage=helper?'aid':'step';
 completedMemory(advanceArc(r,line.origin.id,stage,helper))
};
actions.untilDue=id=>{
 const r=activeRoom(),l=incident(r,id);
 if(!l||stageOf(l)!=='vow'||onHold(r,l))return;
 const n=Math.max(10,whenDue(l.origin)-worldMinutes(r));
 if(n>168*60)return toast('请检查约定时间');
 modal.close();pauseClock(false);advanceClock(n,{exact:true});
 if(shouldDecide(r))return;
 const active=incident(r,id);
 actions.planInfo(id);toast('已推进 '+spanMinutes(n)+' · '+planState(r,active))
};
