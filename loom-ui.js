'use strict';
Object.assign(paths,{
 weave:'<path d="M5 5h4l6 14h4M5 19h4L15 5h4"/><circle cx="3.5" cy="5" r="1.5"/><circle cx="3.5" cy="19" r="1.5"/><circle cx="20.5" cy="5" r="1.5"/><circle cx="20.5" cy="19" r="1.5"/>',
 choice:'<path d="M12 21v-8L4 5m8 8 8-8M4 11V5h6m4 0h6v6"/>'
});
function planBar(r){
 const active=activeThreads(r),rumors=pendingRepairs(r),old=active[0]||rumors[0],o=old?.origin;
 const pending=waitingLine(r),lines=openLines(r),t=pending||lines.find(t=>!t.paused),n=active.length+rumors.length+lines.length;
 const status=t?(pending?'等待决定':loomStages[t.phase]):o?(o.arc?getLabel(o.a,o.na)+' · '+planState(r,old):'有人误信'):loomModes[loomMode(r)];
 const detail=t?t.title:o?eventName(o):'埋下伏笔，让故事延续到明天';
 return `<section class="panel planbar ${pending?'loomPending':''}"><button class="plansummary" data-act="weaveHub"><i>${I(pending?'choice':'sand',21)}</i><div><strong>未完的事</strong><span class="count">${n}</span></div></button>
 <button class="nextplan" data-act="${t?pending?'lineDecide':'lineView':o?(o.arc?'planInfo':'trace'):'weaveHub'}" data-id="${t?.id||o?.id||''}"><span>${esc(status)}</span><b>${esc(trim(detail,30))}</b></button>
 <div class="planlinks">${btn('查看全部','weaveHub','','link')}${pending?btn('做决定','lineDecide','choice','btn soft',t.id):btn('埋伏笔','lineNew','plus','btn soft')}</div></section>`
}
const lineHost=()=>fullChronicle()?activeRoom():null;
const phaseTag=t=>t.paused?'已暂停':t.pending?t.pending==='choice'?'等待抉择':'等待导演':loomStages[t.phase];
function lineListRow(r,t){
 const focus=t.pending?'loomGold':t.closed?'loomQuiet':'';
 const last=t.lastId&&r.log.find(l=>l.id===t.lastId);
 return `<button type="button" class="loomRow ${focus}" data-act="lineView" data-id="${esc(t.id)}"><div class="loomPortrait">${ava(who(t.actor))}${ava(who(t.keeper))}</div><div><strong>${esc(t.title)}</strong><small>${esc(trim(last?.title||t.surface,42))} · ${t.steps} 段</small></div><span>${phaseTag(t)}</span>${I('next',15)}</button>`
}
function eventLoomButton(r,l){
 if(!fullChronicle())return '';
 if(l.lineId)return btn('剧情线','lineView','weave','link',l.lineId);
 if(l.itemId&&keepsakeById(r,l.itemId))return btn('物品档案','keepsake','keepsake','link',l.itemId);
 if(l.goalId)return btn('行动计划','intentBoard','star','link',l.a);
 return here(r,l.a)?btn('埋下伏笔','lineFrom','weave','link',l.id):''
}
function lineTools(r){
 const tab=(a,n,i,s)=>`<button type="button" data-act="${a}">${I(i,19)}<span>${n}<small>${esc(s)}</small></span>${I('next',15)}</button>`;
 return `<div class="loomTools">${tab('intentBoard','角色计划','trail','目标与取舍')}${tab('keepsakes','物品与信物','keepsake',itemList(r).length+' 件物品')}${tab('promiseBoard','心愿与约定','knot',pendingRepairs(r).length+' 条传言待澄清')}</div>`
}
function loomHero(r){
 const mode=loomMode(r),n=openLines(r).length;
 const text={auto:'角色自行调查与抉择，重要决定前会留下时间节点。',key:'遇到关键决定时暂停。你可以亲自选择，或让角色决定。',director:'每一步都会等待你的安排。可加入自定义行动，改变剧情走向。'};
 return `<section class="loomHero"><div class="loomMode"><div><small>${esc(trim(r.name,18))}　·　${shortDate(roomDay(r))}</small><h3>${n?'还有 '+n+' 条剧情线未完结':'故事从一条线索开始'}</h3></div>
 <select data-change="loomMode" aria-label="剧情控制模式">${Object.entries(loomModes).map(([k,v])=>opt(k,v,mode)).join('')}</select></div><p>${text[mode]}</p></section>`
}
function loomRefresh(){save();if(page==='space'||page==='books'||page==='cast')render()}
actions.plans=actions.weaveHub=()=>{
 const r=lineHost();if(!r)return;
 const list=openLines(r),done=storyLines(r).filter(t=>t.closed),ready=r.cast.length>=2;
 const archive=done.length?`<details class="loomArchive"><summary>已完结的剧情线 · ${done.length}</summary>${done.map(t=>lineListRow(r,t)).join('')}</details>`:'';
 const sample=!storyLines(r).some(t=>t.origin==='银色怀表');
 const draft=sample?`<div class="loomSample">${I('clock',25)}<div><b>银色怀表</b><p>表针停了十年。直到今天，表盖内侧才浮现出一个名字。<br>试演会在当前空间加入怀表和剧情线。${!r.weaveMode?'将开启关键抉择。':''}</p></div>${btn('试演这条线','lineSample','spark','btn soft','',''+(ready?'':'disabled'))}</div>`:'';
 show('未完的事',loomHero(r)+lineTools(r)+`<div class="loomSection"><h3>剧情线 <small>${list.length}</small></h3>${btn('埋下伏笔','lineNew','plus','link','',''+(ready?'':'disabled'))}</div>
 ${list.sort((a,b)=>!!b.pending-!!a.pending).map(t=>lineListRow(r,t)).join('')}
 ${draft}${archive}
 <label class="checkline loomAuto"><input data-change="autoLines" type="checkbox" ${r.autoLines===false?'':'checked'}>允许角色自行发现新的剧情线</label>
 <p class="loomHint">关闭后，已有线索还会继续发展。角色只记住亲身经历和真正得知的内容。</p>`,
 btn('写下心愿','newPlan','star','btn','wish',ready?'':'disabled')+btn('许下约定','newPlan','knot','btn soft','pledge',ready?'':'disabled')+btn('返回空间','close','check','btn primary'),'medium loomPanel')
};
changes.autoLines=e=>{const r=lineHost();if(r){r.autoLines=e.checked;save();toast(r.autoLines?'已开启自主发现':'将继续已有剧情线')}};
changes.loomMode=e=>{
 const r=lineHost();if(!r||!Object.hasOwn(loomModes,e.value))return;
 r.weaveMode=e.value;
 const t=waitingLine(r);
 if(t&&t.pending==='step'&&e.value!=='director')t.pending='';
 if(t&&t.pending==='choice'&&e.value==='auto'&&!lineGate(r,t))chooseRoute(r,t,'auto');
 loomRefresh();actions.weaveHub()
};
actions.lineSample=()=>{
 const r=lineHost();if(!r||r.cast.length<2||storyLines(r).some(t=>t.origin==='银色怀表'))return;
 if(waitingLine(r))return showDecision(r,waitingLine(r));
 const [actor,keeper]=r.cast;
 const surface='停摆十年的怀表，表盖内侧浮出了一个熟悉的名字。';
 const truth='那是当年修表人的署名。有人在表盖里封了一封信，约定十年后才许拆开。';
 const item=makeKeepsake(r,{name:'银色怀表',owner:actor,type:'家族遗物',origin:'十年前留下的旧表',description:'表针停在清晨六点。',worth:'极高',secret:truth});
 if(!item)return;
 const t=createLine(r,{title:'银色怀表',actor,keeper,origin:'银色怀表',itemId:item.id,surface,truth,accident:r.cast.length>2});
 if(!r.weaveMode)r.weaveMode='key';
 advanceLine(r,t,loomMode(r)!=='director');loomRefresh();actions.lineView(t.id)
};
let lineEditing;
actions.lineFrom=id=>openLineForm({source:id});
actions.lineNew=()=>openLineForm({});
actions.lineItem=id=>openLineForm({itemId:id});
actions.lineEdit=id=>{const t=getLine(lineHost(),id);if(t&&!t.steps)openLineForm(t)};
function openLineForm(data){
 const r=lineHost();if(!r)return;
 if(r.cast.length<2)return toast('请先在空间加入两位角色');
 const from=data.source&&r.log.find(l=>l.id===data.source),x=keepsakeById(r,data.itemId);
 const a=data.actor||from?.a||(x&&r.cast.includes(x.owner)?x.owner:r.cast[0]),b=data.keeper??r.cast.find(id=>id!==a);
 const d=dateAt(data.earliest??roomDay(r));
 const info={title:data.title||from?.title||(x?'关于'+x.name:''),surface:data.surface||from?.summary||x?.description||'',truth:data.truth||x?.secret||'',trigger:data.trigger||'',threshold:data.threshold??60,yr:d.year,mo:d.month,dy:d.day};
 lineEditing={r,data};
 const options=(list,chosen)=>list.map(([k,v])=>opt(k,v,chosen)).join('');
 const gateList=[['auto','到达时间、地点且接触物品'],['confirm','由我确认触发'],['evidence','个人记忆出现关键词'],['trust','对知情人的信任达到条件'],['related','另一条剧情线已揭晓']];
 const gate=data.gate||'auto';
 show(data.id?'调整伏笔':'埋下伏笔',`<form id="editor" class="loomForm">
 <div class="loomSection"><small>仅上帝视角可查看完整设定</small>${btn('随机灵感','lineIdea','dice','link')}</div>
 ${field('剧情线名称 *','title',info,'例如，银色怀表',0,60,'required')}
 ${field('表面线索 *','surface',info,'角色最早能够察觉的异常',2,1000,'required')}
 ${field('背后的真相 *','truth',info,'只有知情人一开始知道，调查者需要自己发现',2,1000,'required')}
 <div class="two"><label class="field">调查者<select name="actor" data-change="lineCast">${personOpts(r.cast,a)}</select></label>
 <label class="field">关键知情人<select name="keeper" data-change="lineKeeper">${opt('','无人知情 · 独立调查',b)}${personOpts(r.cast.filter(id=>id!==a),b)}</select></label></div>
 <details class="loomExtras"><summary>其他知情人</summary><div class="loomAware">${r.cast.map(id=>`<label class="checkline" data-aware="${id}" ${[a,b].includes(id)?'hidden':''}><input type="checkbox" value="${id}" name="lineAware" ${(data.initial||'').split(',').includes(id)?'checked':''}>${esc(getLabel(id))}</label>`).join('')}</div></details>
 <h3 class="labelhead">触发条件</h3>
 <div class="two"><label class="field">触发地点<select name="site">${opt('','不限地点',data.site)}${options((r.map?.places||[]).map(p=>[p.id,p.name]),data.site)}</select></label>
 <label class="field">关联物品<select name="itemId">${opt('','不需要物品',data.itemId)}${options(itemList(r).map(v=>[v.id,v.name+' · '+(v.owner?getLabel(v.owner):keepsakePlace(r,v))]),data.itemId)}</select></label></div>
 <p class="loomHint">若指定物品，调查者需持有它，或抵达能看到这件无主物品的地点。</p>
 <div class="loomDates">${field('最早年份','yr',info,'年',0,9,'required')}${field('月','mo',info,'月',0,2,'required')}${field('日','dy',info,'日',0,2,'required')}</div>
 <label class="field">如何触发<select name="gate" data-change="lineGate">${options(gateList,gate)}</select></label>
 <div data-gates="confirm evidence" ${['confirm','evidence'].includes(gate)?'':'hidden'}>${field('触发说明 / 记忆关键词','trigger',info,'例如，发现刻字。关键词按原文匹配',0,160)}</div>
 <div data-gates="trust" ${gate==='trust'?'':'hidden'}>${field('信任值（0 至 100）','threshold',info,'60',0,3)}</div>
 <div data-gates="related" ${gate==='related'?'':'hidden'}><label class="field">前置剧情线<select name="tie">${opt('','请选择',data.tie)}${options(storyLines(r).filter(t=>t.id!==data.id).map(t=>[t.id,t.title]),data.tie)}</select></label></div>
 <label class="checkline"><input type="checkbox" name="accident" ${data.accident?'checked':''}>允许同地的其他人意外听见表面线索</label>
 <label class="checkline"><input type="checkbox" name="intact" ${data.intact?'checked':''}>关联物品需要完好才能触发</label>
 </form>`,btn('取消','weaveHub')+btn(data.id?'保存修改':'埋下伏笔','lineSave','check','btn primary'),'medium loomPanel')
}
changes.lineGate=e=>{for(const v of $$('[data-gates]',modal))v.hidden=!v.dataset.gates.split(' ').includes(e.value)};
changes.lineKeeper=()=>{
 const a=$('[name=actor]',modal).value,b=$('[name=keeper]',modal).value;
 for(const v of $$('[data-aware]',modal))v.hidden=[a,b].includes(v.dataset.aware)
};
changes.lineCast=e=>{
 const r=lineHost(),picker=$('[name=keeper]',modal),ids=r.cast.filter(id=>id!==e.value),b=picker.value===e.value?ids[0]:picker.value;
 picker.innerHTML=opt('','无人知情 · 独立调查',b)+personOpts(ids,b);changes.lineKeeper()
};
actions.lineIdea=()=>{
 const r=lineHost(),seed=loomSeed(r,$('[name=actor]',modal).value,$('[name=keeper]',modal).value);
 if(seed)for(const k of ['title','surface','truth'])$('[name='+k+']',modal).value=seed[k]
};
actions.lineSave=()=>{
 const f=formVals(),r=lineHost();if(!f||!r||r!==lineEditing.r)return;
 const data=lineEditing.data,earliest=dayOf(+f.yr,+f.mo,+f.dy),threshold=+f.threshold;
 if(!f.title||!f.surface||!f.truth)return toast('请填写剧情名称、表面线索和真相');
 if(earliest===null||!Number.isSafeInteger(earliest)||earliest<0)return toast('请按世界历法填写开篇以后的有效日期');
 if(f.gate==='evidence'&&!f.trigger)return toast('请填写用于匹配个人记忆的关键词');
 if(f.gate==='trust'&&(!f.keeper||!Number.isInteger(threshold)||threshold<0||threshold>100))return toast('请选择知情人并填写 0 至 100 的信任值');
 if(f.gate==='related'&&!getLine(r,f.tie))return toast('请选择一条前置剧情线');
 if(f.gate==='related'){
  let prev=getLine(r,f.tie);
  const seen=new Set();
  while(prev){if(seen.has(prev.id)||prev.id===data.id)return toast('前置剧情不能循环依赖');seen.add(prev.id);prev=getLine(r,prev.tie)}
 }
 if(data.source&&!mindOf(r,f.actor).history.some(x=>x.event.id===data.source))return toast('调查者必须亲历或听说原事件');
 const aware=$$('[name=lineAware]:checked',modal).map(el=>el.value).filter(id=>![f.actor,f.keeper].includes(id)).join(',');
 const t=createLine(r,{...f,earliest,aware,threshold:f.gate==='trust'?threshold:60,tie:f.gate==='related'?f.tie:'',trigger:['confirm','evidence'].includes(f.gate)?f.trigger:'',source:data.source,origin:data.origin||'作者伏笔',goal:data.goal});
 if(!t)return toast('请检查参与角色');
 t.intact=!!f.intact;
 if(data.id){r.lines.splice(r.lines.indexOf(data),1);t.id=data.id}
 if(!waitingLine(r))advanceLine(r,t);
 loomRefresh();actions.lineView(t.id)
};

function lineNetwork(r,t){
 const aware=truthHolders(t);
 return `<div class="loomAwareList">${r.cast.map(id=>{
  const saw=mindOf(r,id).history.some(({event:l})=>l.lineId===t.id||l.crossId===t.id);
  const known=aware.includes(id);
  return `<span class="${known?'knows':saw?'clued':''}">${ava(who(id))}<b>${esc(getLabel(id))}</b>${known?'知道真相':saw?'接触过线索':'尚不知情'}</span>`
 }).join('')}</div>`
}
function lineHistory(r,t,events= lineEntries(r,t)){
 return `<section class="loomTrail">${events.map(l=>`<article><small>${atMinute(worldMinutes(l))} · ${esc(l.place)}　${[l.na,l.nb].filter(Boolean).map(esc).join('、')}</small><details ${l===events[0]?'open':''}><summary><span>${esc(loomBeats[l.beat]||'进展')}</span>${esc(l.title)}</summary><p>${esc(l.body)}</p>${impactRow(l)}${btn('查看心声','calendarEvent','thought','link',l.id,'data-room="'+esc(r.id)+'"')}</details></article>`).join('')||'<p class="sub">等待第一条线索出现。</p>'}</section>`
}
function lineFacts(r,t){
 const item=keepsakeById(r,t.itemId),site=r.map?.places.find(p=>p.id===t.site),tie=getLine(r,t.tie);
 const gate=[site?.name,item?.name,t.intact&&item&&'完好',t.threshold&&t.gate==='trust'?'信任 ≥ '+t.threshold:'',t.trigger,tie?'待「'+tie.title+'」揭晓':'',t.accident?'允许意外发现':''].filter(Boolean).join(' · ');
 return `<div class="loomLead"><div><small>${esc(t.origin)}　·　${phaseTag(t)}</small><strong>${esc(getLabel(t.actor))}${t.keeper?'　与　'+esc(getLabel(t.keeper)):''}</strong></div><div class="loomPortrait">${ava(who(t.actor))}${ava(who(t.keeper))}</div></div>
 <p class="loomClue">${esc(t.surface)}</p>
 <details class="loomExtras"><summary>伏笔设定与知情范围</summary>
 <small>最早 ${esc(dateLabel(t.earliest))}${gate?'　·　'+esc(gate):''}</small>
 ${t.goal?infoPair('调查动机',t.goal):''}${infoPair('真相',t.truth)}${lineNetwork(r,t)}
 <div class="loomActions">${item?btn('查看'+trim(item.name,15),'keepsake','keepsake','link',item.id):''}${!t.steps?btn('调整伏笔','lineEdit','edit','link',t.id):''}${t.source?btn('最初的纪事','calendarEvent','book','link',t.source):''}</div></details>`
}
function lineNext(r,t){
 const pending=waitingLine(r);
 if(t.closed)return '<p class="loomHint">这条故事已完结，过往经历仍会留在角色的记忆中。</p>';
 const gate=lineGate(r,t),other=pending&&pending!==t;
 const label=t.pending==='choice'?'做决定':t.pending?'安排下一步':'现在推进';
 const manual=t.gate==='confirm'&&!t.confirmed&&t.next==='seed';
 const advance=manual?btn('确认条件已满足','lineConfirm','check','btn soft',t.id):btn(label,'lineStep','next','btn primary',t.id,gate||other?'disabled':'');
 return `<div class="loomNext"><div><small>${t.paused?'暂停中':other?'另有抉择等待处理':!t.pending&&t.due<=worldMinutes(r)?'接下来':'下一步'}</small><b>${esc(lineWait(r,t))}</b>${manual?'<p>'+esc(t.trigger||'由你决定何时触发')+'</p>':''}</div>
 ${!t.paused?advance:''}</div><div class="loomActions">${btn(t.paused?'恢复发展':'暂停此线','linePause',t.paused?'run':'pause','link',t.id)}
 ${loomMode(r)==='director'&&!other&&!t.paused&&!t.pending?btn('指定行动','lineDirect','wand','link',t.id):''}
 ${page==='space'&&!pending?btn('时间跳跃','timeJump','calendar','link'):''}${t.steps?'':btn('移除伏笔','lineRemove','trash','link',t.id)}</div>`
}
actions.lineView=id=>{
 const r=lineHost(),t=getLine(r,id);if(!t)return;
 const rows=lineEntries(r,t);
 const related=t.links.split(',').map(k=>getLine(r,k)).filter(Boolean);
 const node=r.nodes?.find(n=>n.kind==='choice'&&getLine(n.body,id)?.pending==='choice');
 const links=related.map(u=>btn('与「'+trim(u.title,21)+'」交织','lineView','weave','link',u.id)).join('');
 show(t.title,lineFacts(r,t)+lineNext(r,t)+`<div class="loomActions">${links}${node?btn('回到抉择前 · 另开分支','loomFork','choice','link',node.id):''}</div>
 <div class="loomSection"><h3>剧情经过 <small>${rows.length}</small></h3>${rows.length?btn('整条存为番外','lineCollect','bookmark','link',id):''}</div>
 ${lineHistory(r,t,rows)}`,btn('未完的事','weaveHub','back')+(rows.length?btn('带入演绎','lineWrite','feather','btn primary',id):btn('返回空间','close','check','btn soft')),'medium loomPanel')
};
actions.lineRemove=id=>{
 const r=lineHost(),t=getLine(r,id);if(!t||t.steps)return;
 if(storyLines(r).some(u=>u.tie===id))return toast('请先取消其他伏笔对这条线的依赖');
 confirmDo('移除伏笔？','「'+t.title+'」还未触发。相关物品会保留。',()=>{
  r.lines=r.lines.filter(u=>u!==t);loomRefresh();actions.weaveHub()
 },'移除')
};
actions.linePause=id=>{
 const r=lineHost(),t=getLine(r,id);if(!t||t.closed)return;
 t.paused=!t.paused;
 if(t.paused)t.pending='';
 loomRefresh();actions.lineView(id)
};
actions.lineConfirm=id=>{
 const r=lineHost(),t=getLine(r,id);if(!t||t.gate!=='confirm')return;
 t.confirmed=true;loomRefresh();actions.lineView(id)
};
function afterLine(r,t){
 loomRefresh();
 if(shouldDecide(r))return showDecision(r,waitingLine(r));
 actions.lineView(t.id)
}
actions.lineStep=id=>{
 const r=lineHost(),t=getLine(r,id);
 if(!t||lineGate(r,t))return;
 if(waitingLine(r))return showDecision(r,waitingLine(r));
 advanceLine(r,t,true);afterLine(r,t)
};
actions.lineDecide=()=>{const r=lineHost();if(r&&waitingLine(r))showDecision(r,waitingLine(r))};
actions.loomFork=id=>{
 const r=lineHost();
 if(!r||!r.nodes?.some(n=>n.id===id))return;
 if(page!=='space')navigate('space');
 actions.yearRestore(id);
 if(waitingLine(activeRoom()))actions.lineDecide()
};
function showDecision(r,t){
 if(!t||r!==activeRoom())return;
 pauseClock(false);
 if(!fullChronicle())return show('剧情等待决定','<p class="sub">时间已暂停。切回上帝视角可查看详情和选择，也可以交给角色自行推进这一步。</p>',btn('交给角色','unseenBeat','spark')+btn('切回上帝视角','authorBeat','eye','btn primary'));
 if(!t.pending||lineGate(r,t)){
  t.pending='';save();return actions.lineView(t.id)
 }
 if(t.pending==='step')return actions.lineDirect(t.id);
 const whoDecides=t.keeper,scene=r.log.find(l=>l.id===t.lastId);
 const choices=loomChoices(r,t,whoDecides,t.actor);
 const pickButton=({id,label},i)=>`<button type="button" class="loomChoice" data-act="resolveLine" data-id="${id}"><i>${'ABCD'[i]}</i><span>${esc(label)}</span>${I('next',15)}</button>`;
 show('关键抉择',`<div class="loomLead"><div><small>${esc(t.title)} · ${esc(shortDate(roomDay(r)))}</small><strong>${esc(getLabel(whoDecides))}会怎样回答？</strong></div>${ava(who(whoDecides))}</div>
 <div class="loomPassage">${esc(scene?.body||t.surface)}</div>
 <details class="loomExtras"><summary>查看当事人掌握的真相</summary><p>${esc(t.truth)}</p></details>
 <div class="loomChoices">${choices.map(pickButton).join('')}</div>
 <details class="loomExtras"><summary>自定义回应</summary>
 <textarea id="lineCustom" maxlength="800" rows="3" placeholder="写下这个角色此刻的对白或行动"></textarea>
 <p class="loomHint">自定义回应只记录当下的行动。如需正式揭晓真相，请选坦白。</p>${btn('采用这段回应','resolveLine','feather','btn soft','custom')}</details>
 <p class="loomHint">已创建抉择前的时间节点。之后可以从剧情线详情另开一个分支。</p>`,
 btn('稍后决定','close')+btn('让角色自己决定','resolveLine','spark','btn primary','auto'),'medium loomPanel')
}
actions.authorBeat=()=>{
 const r=activeRoom();if(!r||!waitingLine(r))return;
 footView='log';resetFootFilters();actions.applyMode('author');showDecision(r,waitingLine(r))
};
actions.unseenBeat=()=>{
 const r=activeRoom(),t=waitingLine(r);
 if(!r||!t||fullChronicle())return;
 const choice=t.pending==='choice';
 t.pending='';if(!lineGate(r,t)){
  if(choice)chooseRoute(r,t,'auto');
  else advanceLine(r,t,true)
 }
 modal.close();loomRefresh();
 if(waitingLine(r))return showDecision(r,waitingLine(r));
 toast('已交给角色决定')
};
actions.resolveLine=k=>{
 const r=lineHost();if(!r)return;
 const t=waitingLine(r);if(!t||t.pending!=='choice')return;
 const custom=k==='custom'?$('#lineCustom',modal)?.value.trim()||'':'';
 if(k==='custom'&&!custom)return toast('请先写下自定义回应');
 const l=chooseRoute(r,t,k,custom);if(!l)return toast('角色需要当面作出决定');
 afterLine(r,t)
};
const directAllowed=(r,t)=>!!r&&!!t&&!t.paused&&!t.closed&&t.pending!=='choice'&&loomMode(r)==='director'&&(!waitingLine(r)||waitingLine(r)===t);
actions.lineDirect=id=>{
 const r=lineHost(),t=getLine(r,id);if(!directAllowed(r,t))return;
 const next=nextLineScene(r,t);
 const others=r.cast.filter(k=>k!==t.actor&&keepsakePresent(r,k)&&canMeet(r,k,t.actor));
 show('导演安排',`<div class="loomLead"><div><small>${esc(t.title)} · ${phaseTag(t)}</small><strong>下一步 · ${esc(loomBeats[next.beat])}</strong></div>${ava(who(t.actor))}</div>
 <p class="loomClue">${esc(t.surface)}</p><p class="loomHint">${esc(lineWait(r,t))}。按计划推进会立即演出这一幕，暂缓则让这条线等待一天。</p>
 <div class="loomActions">${btn('按计划推进','allowBeat','next','btn primary',t.id,lineGate(r,t)?'disabled':'')}${btn('暂缓一天','delayBeat','clock','btn',t.id)}</div>
 <h3 class="labelhead">加一场戏</h3><p class="loomHint">指定${esc(getLabel(t.actor))}此刻的行动和结果。仅同地角色参与，不会直接改变物品归属或跳过揭晓条件。</p>
 <form id="editor"><label class="field">一起出场的人<select name="b">${opt('','独自行动','')}${personOpts(others,'')}</select></label>
 ${field('行动与结果','direction',{},'例如，决定先向老师求证，暂时不告诉同伴。',3,800,'required')}
 <label class="field">对方的回应<select name="effect"><option value="0">保持原样</option><option value="3">坦诚合作，信任增加</option><option value="-3">拒绝合作，信任降低</option></select></label></form>`,
 btn('返回剧情线','lineView','back','btn',t.id)+btn('记录行动','addDirection','feather','btn soft',t.id),'medium loomPanel')
};
actions.delayBeat=id=>{
 const r=lineHost(),t=getLine(r,id);if(!t)return;
 t.due=worldMinutes(r)+1440;t.pending='';loomRefresh();actions.lineView(id)
};
actions.allowBeat=id=>{
 const r=lineHost(),t=getLine(r,id);if(!directAllowed(r,t)||lineGate(r,t))return;
 t.pending='';advanceLine(r,t,true);afterLine(r,t)
};
actions.addDirection=id=>{
 const r=lineHost(),t=getLine(r,id),f=formVals();if(!directAllowed(r,t)||!f?.direction)return;
 if(t.next==='seed'&&lineGate(r,t))return toast(lineGate(r,t));
 const l=weaveEvent(r,{lineId:id,beat:'direction',a:t.actor,b:f.b,title:trim(f.direction,24),summary:f.direction,ending:f.b?getLabel(f.b)+(+f.effect<0?'没有同意这一次的提议。':+f.effect>0?'愿意一起试试。':'记下了这件事。'):'',tag:+f.effect<0?'conflict':'calm',delta:+f.effect,causeId:t.lastId});
 if(!l)return toast('行动需要角色清醒并且同处一地');
 t.steps++;t.last=worldMinutes(r);t.lastId=l.id;t.pending='';t.due=t.last+360;
 loomRefresh();actions.lineView(id)
};
function relationLines(r,a,b){
 if(!r||!fullChronicle())return '';
 const related=storyLines(r).filter(t=>[t.actor,t.keeper,t.helper].includes(a)&&[t.actor,t.keeper,t.helper].includes(b));
 if(!related.length)return '';
 return `<details class="loomExtras"><summary>关联剧情线 · ${related.length}</summary>${related.map(t=>`<button class="loomLink" data-act="pairLine" data-id="${t.id}" data-room="${r.id}">${I('weave',15)}${esc(t.title)} · ${phaseTag(t)}${I('next',15)}</button>`).join('')}</details>`
}
actions.pairLine=(id,el)=>{
 const r=w.spaces.find(v=>v.id===el.dataset.room),t=getLine(r,id);if(!fullChronicle()||!t)return;
 if(r===activeRoom())return actions.lineView(id);
 show(t.title,lineFacts(r,t).split('<div class="loomActions">')[0]+'</details>'+lineHistory(r,t),btn('关闭','close'),'medium loomPanel')
};
function reportLines(r,events){
 const ids=new Set(events.flatMap(l=>[l.lineId,l.crossId]).filter(Boolean));
 if(!ids.size)return '';
 return `<div class="loomReport"><b>${ids.size} 条剧情线有进展</b>${Array.from(ids).map(id=>getLine(r,id)).filter(Boolean).slice(0,6).map(t=>btn(trim(t.title,25),'lineView','weave','link',t.id)).join('')}</div>`
}
