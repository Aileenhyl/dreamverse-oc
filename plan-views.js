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
function personalPlans(r,id){
 const rows=arcLines(r).filter(line=>line.holders.has(id)).slice(0,8);
 if(!rows.length)return '';
 return '<div class="personArcs"><b>我记得的心愿与约定</b>'+rows.map(l=>{
  const o=l.origin,k=l.holders.get(id),beat=l.events.find(e=>e.id===k.evidence);
  const flag=participantStage(beat,id);
  return `<div>${I(planSymbol(o),16)}<span>${esc(o.subject)}</span><small>${flag}</small></div>`
 }).join('')+'</div>'
}
function activeThreads(r){
 const next=l=>l.origin.deadline||Infinity;
 return arcLines(r).filter(l=>!finished(l)).sort((a,b)=>Number(!!onHold(r,a))-Number(!!onHold(r,b))||next(a)-next(b))
}
function planBar(r){
 const active=activeThreads(r),rumors=pendingRepairs(r),first=active[0]||rumors[0],o=first?.origin;
 const status=o?.arc?getLabel(o.a,o.na)+' · '+planState(r,first):o?'有人误信':'';
 const detail=o?trim(eventName(o),24):'让角色许下约定，或追寻自己的心愿';
 const disabled=r.cast.length<2?'disabled':'';
 return `<section class="panel planbar"><button class="plansummary" data-act="plans"><i>${I('sand',21)}</i><div><strong>未完的事</strong><span class="count">${active.length+rumors.length}</span></div></button>
 <button class="nextplan" data-act="${o?(o.arc?'planInfo':'trace'):'plans'}" data-id="${o?.id||''}">${o?'<span>'+esc(status)+'</span>':''}<b>${esc(detail)}</b></button>
 <div class="planlinks">${btn('查看全部','plans','','link')}${btn('新建','newPlan','plus','btn soft','pledge',disabled)}</div></section>`
}
let planFilter='进行中',planLimit=14;
function planCard(r,line){
 const o=line.origin,a=who(o.a),b=who(o.b||allyOf(line));
 const names=[getLabel(o.a,o.na),o.b?getLabel(o.b,o.nb):b?.name].filter(Boolean);
 const status=o.arc?planState(r,line):r.cast.filter(id=>line.holders.get(id)?.incorrect).length+' 人误信';
 const risk=!o.arc||stageOf(line)==='missed';
 return `<button type="button" class="planrow" data-act="${o.arc?'planInfo':'trace'}" data-id="${o.id}">
 <div class="planportraits">${ava(a)}${ava(b)}</div><div><strong>${esc(trim(eventName(o),50))}</strong>
 <small>${o.arc?planType(o):'误会'} · ${esc(names.join('、'))}</small></div><span class="tag ${risk?'canon':''}">${esc(status)}</span></button>`
}
function board(){
 const r=activeRoom(),arcs=activeThreads(r),old=arcLines(r).filter(finished),rumors=pendingRepairs(r).sort((a,b)=>lastBeat(b).time-lastBeat(a).time);
 const all=planFilter==='已完成'?old:planFilter==='待澄清'?rumors:arcs;
 const possible=futureLead(r),disabled=r.cast.length<2?'disabled':'';
 const idea=possible&&planFilter==='进行中'?`<button type="button" class="wishidea" data-act="newPlan" data-id="wish" data-who="${possible}" ${disabled}>${ava(who(possible))}<div><small>来自${esc(getLabel(possible))}的档案</small><b>${esc(trim(who(possible).goal,40))}</b></div>${I('plus',18)}</button>`:'';
 const message=planFilter==='已完成'?'走完的心愿与约定会收在这里。':planFilter==='待澄清'?'目前没有在场角色误信传言。':'这里还没有未完成的心愿或约定。';
 show('未完的事',`<div class="vowbanner"><div><span>${esc(trim(r.name,16))}</span><h3>${arcs.length} 件牵挂</h3><p>${rumors.length} 件误会待澄清</p></div></div>
 <div class="plantabs">${toggles(['进行中','待澄清','已完成'],planFilter,'planFilter')}</div>
 ${all.length?all.slice(0,planLimit).map(l=>planCard(r,l)).join(''):'<p class="sub">'+message+'</p>'}
 ${all.length>planLimit?btn('显示更多','planMore','down','btn widebtn'):''}
 ${idea}
 <label class="checkline planCheck"><input type="checkbox" data-change="autoWishes" ${r.autoWishes!==false?'checked':''}>角色可主动追寻档案中的心愿</label>
 <label class="checkline planCheck"><input type="checkbox" data-change="autoPledges" ${r.autoPledges!==false?'checked':''}>重逢或澄清传言后，角色可以主动立约</label>
 <p class="sub planhint">每天中午和午夜，角色有机会开始新心愿，并可能向信任的人求助。关闭后，已有的心愿和约定仍会继续。</p>`,
 btn('写下心愿','newPlan','star','btn','wish',disabled)+btn('许下约定','newPlan','knot','btn primary','pledge',disabled),'medium planbox')
}
actions.plans=()=>{planFilter='进行中';planLimit=14;board()};
actions.planFilter=key=>{planFilter=key;planLimit=14;board()};
actions.planMore=()=>{const y=$('.mbody',modal).scrollTop;planLimit+=14;board();$('.mbody',modal).scrollTop=y};
changes.autoPledges=e=>{activeRoom().autoPledges=e.checked;save();toast(e.checked?'角色可以主动立约':'已关闭主动立约')};
changes.autoWishes=e=>{activeRoom().autoWishes=e.checked;save();toast(e.checked?'角色将主动追寻心愿':'已关闭自动开启新心愿')};
let planEditor;
actions.newPlan=(type,el)=>{
 const r=activeRoom();if(r.cast.length<2)return toast('请先让至少两位角色进入空间');
 const id=el?.dataset.who||futureLead(r)||r.cast[0];
 planEditor={r,a:id,b:r.cast.find(x=>x!==id),type,pledge:'',wish:who(id).goal||'',hours:12,plan:'auto',from:''};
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
  if(eligible.length&&!eligible.includes(f.a)){f.a=eligible[0];if(isWish&&!f.wish)f.wish=who(f.a).goal||''}
 }
 const linked=f.from?incident(r,f.from):null;
 const modes=[['auto','由角色决定'],['keep',f.r.map?'如期到场则兑现':'按时兑现'],['miss','错过约定']];
 const desc=isWish?'心愿只写进本人的记忆。需要帮手时，你可以从这段心愿的进度中指定一位知情人。':f.r.map?'请在同一地点许下约定，届时双方需回到这里。路途、作息或临时改道都可能让他们错过彼此。':'到期时，性格、精力和信任会影响选择。若有人离场，重逢时再处理逾期的约定。';
 const group=linked?`<div class="smallref">${I('flow',16)}缘起 · ${esc(linked.origin.title)}　仅可选择知情人</div>`:toggles(['约定','心愿'],isWish?'心愿':'约定','switchPlan');
 show('新建'+(isWish?'心愿':'约定'),`<form id="editor" class="planform">${group}
 <div class="${isWish?'singlefield':'two'}"><label class="field">${isWish?'谁的心愿':'承诺人'}<select name="a" data-change="planActor">${meetOptions(f.r,members,f.a)}</select></label>
 ${isWish?'':`<label class="field">向谁承诺<select name="b">${meetOptions(f.r,members.filter(cid=>cid!==f.a),f.b,f.a)}</select></label>`}</div>
 ${field(isWish?'想做的事':'约定的内容','subject',{subject:f[f.type]},isWish?'例如，找回遗失的航海日志':'例如，日落前把修好的星图交还给对方',3,isWish?600:500,'required')}
 ${isWish?'':`<div class="two"><label class="field">多久后兑现<select data-change="planHours" name="hours">${[1,3,6,12,24,48,72,168].map(n=>opt(n,n<24?n+' 小时':n/24+' 天',Number(f.hours))).join('')}</select></label><label class="field">到期结果<select name="plan">${modes.map(([k,v])=>opt(k,v,f.plan)).join('')}</select></label></div>
 <div class="timerline">${I('clock',17)}<span id="dueTime">${deadlineText(f)}</span></div>`}
 <p class="sub planhint">${desc}</p></form>`,
 btn('取消','close')+btn(isWish?'开始追寻 · 1 小时':'许下约定 · 1 小时','createPlan',isWish?'star':'knot','btn primary'),'medium planbox')
}
actions.switchPlan=label=>{
 const f=planEditor,type=label==='心愿'?'wish':'pledge';
 if(type===f.type)return;
 const raw=new FormData($('#editor'));f[f.type]=raw.get('subject');
 for(const k of ['a','b','hours','plan'])if(raw.has(k))f[k]=raw.get(k);
 f.type=type;renderPlanEditor()
};
changes.planActor=e=>{
 const f=planEditor;f.a=e.value;
 if(f.type==='wish'){
  f.wish=who(f.a).goal||'';$('[name=subject]',modal).value=f.wish
 }else{
  const sel=$('[name=b]',modal);
  sel.innerHTML=meetOptions(f.r,planMembers(f).filter(id=>id!==e.value),sel.value,e.value)
 }
};
changes.planHours=e=>{planEditor.hours=Number(e.value);$('#dueTime').textContent=deadlineText(planEditor)};
actions.createPlan=()=>{
 const f=formVals();if(!f)return;
 const {r,type,from}=planEditor;
 if(r!==activeRoom()||!f.subject)return toast('请填写内容');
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
 const o=line.origin,last=lastBeat(line),[hint,action]=planControls(r,line);
 const people=[...line.holders.keys()].filter(who);
 const prev=o.related&&incident(r,o.related);
 const chain=`<div class="planhistory">${line.events.slice().reverse().map(e=>`<article class="entry"><div class="logmeta"><time>${atMinute(worldMinutes(e))}</time><span class="tag">${stageNames[e.stage]}</span></div><p>${esc(e.body)}</p>${e.delta?impactRow(e):''}</article>`).join('')}</div>`;
 const archiveId=w.stories.find(s=>s.arcEnd===last.id)?.id;
 const collection=archiveId?btn('已存入故事集','read','book','link',archiveId):btn('整段存为番外','arcSave','bookmark','link');
 const title=o.arc==='wish'?'心愿进度':'约定进度';
 const related=prev?btn('缘起 · '+trim(prev.origin.title,18),'trace','flow','link',o.related):'';
 const known=people.map(cid=>{
  const k=line.holders.get(cid),beat=line.events.find(v=>v.id===k.evidence);
  return `<div class="miniKnown">${ava(who(cid))}<span>${esc(getLabel(cid))}</span><small>${participantStage(beat,cid)}</small></div>`
 }).join('');
 show(title,`<div class="vowbanner"><div><span>${esc(planState(r,line))}</span><h3>${esc(o.subject)}</h3>${o.deadline?'<p>'+atMinute(whenDue(o))+'</p>':''}</div></div>
 <div class="planKnows">${known}</div><div class="arcnext">${hint}</div>
 <div class="formbar arcform"><b>事情的经过</b>${collection}</div>${related}${chain}`,
 btn('全部','plans','','btn')+(people.length?btn('带入演绎','arcWrite','feather','btn soft'):'')+action,'medium planbox arcbox')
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
 const active=incident(r,id);
 actions.planInfo(id);toast('已推进 '+spanMinutes(n)+' · '+planState(r,active))
};
actions.arcSave=()=>{
 const {r,line}=currentArc,last=lastBeat(line);
 if(r!==activeRoom()||w.stories.some(s=>s.arcEnd===last.id))return;
 const o=line.origin,cast=[...line.holders.keys()].filter(who);
 const title=trim(o.subject,45)+' · '+planType(o);
 const body=line.events.map(e=>atMinute(worldMinutes(e))+'　'+e.title+'\n\n'+e.body).join('\n\n');
 const s={id:uid(),storyDay:roomDay(last),title,cast,names:cast.map(id=>getLabel(id)),body,spaceId:r.id,originId:o.id,arcEnd:last.id,event:o.subject,canon:false,mood:'自由空间',engine:'自由空间',time:Date.now(),fav:false};
 w.stories.unshift(s);save();render();actions.planInfo(o.id);toast('已把截至此刻的经过存进故事集')
};

actions.arcWrite=()=>{
 const {r,line}=currentArc,o=line.origin,cast=[...line.holders.keys()].filter(who);
 if(cast.length)newDraft(cast,null,{memorySpace:r.id,memoryRef:o.id,event:cast.length===1?'夜深了，'+getLabel(cast[0])+'又翻开那本随身携带的笔记。':'后来，他们又在'+r.name+'相遇了。'})
};

