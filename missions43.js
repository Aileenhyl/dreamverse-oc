'use strict';
// The assignment and the referee's reasoning stay in this room's private ledger.
// Only actions that really occurred reach the participants' personal memories.
paths.mission43='<path d="M12 3l8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6z"/><circle cx="12" cy="10.5" r="2"/><path d="M12 13v2"/>';
const missionKinds43={solo:'独自行动',ask:'争取回应',probe:'试探对方',aid:'暗中协助',block:'设法阻止'};
const missionStates43={new:'尚未行动',set:'准备就绪',played:'已介入',won:'已达成',lost:'未达成',late:'已超时'};
const missions43=r=>r?.missions43||[];
const missionLink43=t=>t.kind==='aid'||t.kind==='block';
const missionOpen43=t=>['new','set','played'].includes(t.state);
const missionActive43=m=>m.tasks.some(missionOpen43);
const missionCount43=r=>missions43(r).filter(missionActive43).length;
const missionBy43=(r,id)=>missions43(r).find(m=>m.id===id);
const missionParent43=(m,t)=>missionLink43(t)&&m.tasks.find(q=>q.id===t.target);
const missionOther43=(m,t)=>missionParent43(m,t)?.actor||t.target;
const missionRoom43=()=>{const r=lineHost();return r&&!player39(r)?r:null};
function validMissions43(r,id){
 if(!('missions43'in r))return true;
 const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
 const text=(s,n,empty=false)=>typeof s==='string'&&s.length<=n&&(empty||!!s.trim());
 const time=n=>Number.isSafeInteger(n)&&n>=0;
 const unique=rows=>Array.isArray(rows)&&new Set(rows.map(x=>x?.id)).size===rows.length;
 return unique(r.missions43)&&r.missions43.every(m=>{
  if(!exact(m,['id','title','start','due','paused','last','tasks','history'])||!id(m.id)||!text(m.title,80)||
   !time(m.start)||!time(m.due)||(m.due!==0&&m.due<=m.start)||!time(m.last)||m.last<m.start||
   (m.paused!==-1&&(!time(m.paused)||m.paused<m.start))||!unique(m.tasks)||!m.tasks.length||!Array.isArray(m.history))return false;
  const byId=new Map(m.tasks.map(t=>[t?.id,t]));
  return m.tasks.every(t=>{
   if(!exact(t,['id','actor','kind','target','aim','signal','cue','state','held'])||!id(t.id)||!id(t.actor)||
    typeof t.kind!=='string'||!Object.hasOwn(missionKinds43,t.kind)||typeof t.state!=='string'||!Object.hasOwn(missionStates43,t.state)||
    typeof t.held!=='boolean'||!text(t.aim,500)||!text(t.cue,80,true)||!text(t.signal,240,true))return false;
   if(missionLink43(t)){
    const q=byId.get(t.target);
    return id(t.target)&&q&&!missionLink43(q)&&q.actor!==t.actor&&t.state!=='set'&&(!missionOpen43(t)||missionOpen43(q))
   }
   return t.state!=='played'&&(t.kind==='solo'?t.target==='':id(t.target)&&t.target!==t.actor)
  })&&m.history.every(h=>exact(h,['at','task','detail','event'])&&time(h.at)&&h.at>=m.start&&(h.task===''||byId.has(h.task))&&text(h.detail,1200)&&(h.event===''||id(h.event)))
 })
}
function missionNote43(r,m,t,detail,event=''){
 m.history.unshift({at:worldMinutes(r),task:t?.id||'',detail:trim(detail,1100),event})
}
function missionFinish43(r,m,t,state,reason){
 t.state=state;t.held=false;
 missionNote43(r,m,t,missionStates43[state]+' · '+reason);
 // An intervention only counts if it took place before the target's decision.
 if(missionLink43(t))return;
 for(const q of m.tasks){
  if(!missionLink43(q)||q.target!==t.id||!missionOpen43(q))continue;
  const played=q.state==='played',match=(state==='won')===(q.kind==='aid');
  q.state=played&&match?'won':state==='late'&&!played?'late':'lost';q.held=false;
  missionNote43(r,m,q,missionStates43[q.state]+' · '+(played?'所涉任务'+missionStates43[state]:'未能在对方定局前介入'))
 }
}
function expireMissions43(r){
 const now=worldMinutes(r);
 for(const m of missions43(r))if(m.paused<0&&m.due&&now>=m.due&&missionActive43(m)){
  for(const t of m.tasks)if(!missionLink43(t)&&missionOpen43(t))missionFinish43(r,m,t,'late','期限已过')
 }
}
function missionGate43(r,m,t,frozen){
 if(!missionOpen43(t))return '';
 if(m.paused>=0)return '整组暂停中';
 if(t.held)return '这一项已暂停';
 if(t.state==='played')return '等待所涉任务的结果';
 const linked=missionParent43(m,t),a=t.actor,b=missionOther43(m,t);
 if(!here(r,a)||b&&!here(r,b))return '等待角色回到空间';
 if(linked?.held)return '对方的任务已暂停';
 if(t.cue&&!Array.from(mindOf(r,a).known.values()).some(k=>k.statement?.includes(t.cue)))return '等待本人得知「'+t.cue+'」';
 if(frozen?.has(a)||a===player39(r)||!keepsakePresent(r,a))return '等待行动者醒来或抵达';
 if(linked&&linked.state==='new')return '等对方开始准备';
 if(!linked&&t.state==='new')return '';
 if(b&&(b===player39(r)||frozen?.has(b)||!keepsakePresent(r,b)||!canMeet(r,a,b)))return '等待与'+getLabel(b)+'同地相遇';
 return ''
}
function missionOdds43(r,m,t){
 const a=t.actor,b=missionOther43(m,t),c=who(a),{traits,mind}=psyche(r,a);
 const reasons=[],adjust=(value,label)=>{if(value)reasons.push(label);return value};
 let odds=61+(traits[t.kind==='block'?9:t.kind==='aid'?10:t.kind==='probe'?1:4]-50)/5+(mind[4]-mind[1])/7;
 if(getPerson(r,a).energy<25)odds+=adjust(-14,'精力不足');
 if(b){
  const trust=trustOf(r,b,a);
  if(trust>=65)odds+=adjust(13,'对方信任行动者');
  if(trust<35)odds+=adjust(-15,'对方心存戒备')
 }
 const plans=intentSet(r,c).filter(p=>!p.row?.pause&&!(p.row?.stage>=4));
 const same=plans.some(p=>p.subject===t.aim||intentMatch(p.subject,t.aim)==='共同目标');
 if(same)odds+=adjust(14,'符合个人计划');
 else if(plans.some(p=>p.row?.lift||intentMatch(p.subject,t.aim)==='利益冲突'))odds+=adjust(-13,'另有牵挂');
 const blockers=m.tasks.filter(q=>missionLink43(q)&&q.target===t.id&&q.state==='played');
 for(const q of blockers)odds+=adjust(q.kind==='aid'?29:-34,q.kind==='aid'?'有人协助':'受到阻挠');
 if(t.cue)odds+=adjust(8,'掌握指定线索');
 return {odds:maxMin(Math.round(odds),5,95),reason:[...new Set(reasons)].join('、')||'根据性格和当前心境判断'}
}
function missionAct43(r,m,t){
 const a=t.actor,linked=missionLink43(t),prep=!linked&&t.state==='new',b=prep?'':missionOther43(m,t),n=getLabel(a),v=b?getLabel(b):'';
 let l;
 if(prep){
  const detail=pick(['把想做的事在心里过了一遍，悄悄留意起周围的动静。','避开人群，找了个安静的地方，重新想了一遍行动顺序。','耐心等了一会儿，终于拿定了主意。']);
  l=weaveEvent(r,{a,title:'一个人的准备',summary:n+detail,tag:'mystery'});
  if(!l)return;
  t.state='set';
  missionNote43(r,m,t,t.cue?'已从自己的记忆中找到线索，准备行动。':'已做好准备。',l.id)
 }else{
  const {odds,reason}=missionOdds43(r,m,t),win=Math.random()*100<odds;
  const [title,act,ending]={
   solo:['只差一步','趁四周安静，把预想的步骤一一试过。',win?'最后一步也顺利完成。':'情况有变，只能就此作罢。'],
   ask:['等待答复','找到'+v+'，把自己的请求递了过去。',v+(win?'考虑片刻，终于点头。':'斟酌了许久，还是摇了摇头。')],
   probe:['话里有话','留意着'+v+'的神色，试着探一探口风。',win?v+'无意间流露了些许迟疑。':v+'没有露出半点破绽。'],
   aid:['一个眼神','朝旁边让开一步，为'+v+'留出空隙。',win?v+'心领神会，趁机靠了过去。':v+'没能抓住这个机会。'],
   block:['突如其来的打岔','忽然上前，挡住了'+v+'的视线。',v+(win?'不得不停下来。':'不动声色地从旁绕了过去。')]
  }[t.kind];
  const summary=t.signal?n+endMark(t.signal):n+act;
  const delta=t.kind==='block'?-4:win?3:-1;
  l=weaveEvent(r,{a,b,title,summary,ending,tag:t.kind==='block'?'conflict':t.kind==='aid'?'care':t.kind==='probe'?'mystery':'calm',delta});
  if(!l)return;
  const detail=summary+ending+' '+reason+'。'+(l.delta?' '+n+'对'+v+'的信任'+(l.delta>0?'有所增加。':'有所下降。'):'');
  missionNote43(r,m,t,detail,l.id);
  if(linked&&win)t.state='played';
  else missionFinish43(r,m,t,win?'won':'lost',linked?'介入未奏效':'已完成本次尝试')
 }
 m.last=worldMinutes(r);
 return l
}
function missionTick43(r,frozen){
 if(!r?.missions43?.length||r.minute)return;
 expireMissions43(r);
 if(waitingLine(r)||r.cast.length<2)return;
 const now=worldMinutes(r);
 // Rotate through groups, one private action per hour. A helper or rival
 // needs to meet the actor before the latter acts, not after the fact.
 // Creating a new group this hour does not count as having acted.
 if(missions43(r).some(m=>m.last===now&&m.start<now))return;
 const pool=missions43(r).filter(m=>m.paused<0&&m.last<now&&missionActive43(m)).sort((a,b)=>a.last-b.last);
 for(const m of pool){
  const ready=m.tasks.filter(t=>missionOpen43(t)&&!missionGate43(r,m,t,frozen));
  const t=ready.find(missionLink43)||ready.find(q=>q.state==='new')||ready[0];
  if(t)return missionAct43(r,m,t)
 }
}


function missionDeadline43(m){
 return m.paused>=0?(m.due?'暂停 · 还剩 '+spanMinutes(Math.max(0,m.due-m.paused)):'已暂停'):m.due?atMinute(m.due)+' 截止':'不限时'
}
function missionDesk43(r){
 if(r!==missionRoom43())return '';
 const list=missions43(r),v=deskView41(r),ids=[...new Set(list.flatMap(m=>m.tasks.map(t=>t.actor)))];
 const by=ids.includes(v.missionActor)?v.missionActor:'';
 const shown=list.filter(m=>!by||m.tasks.some(t=>t.actor===by));
 const open=shown.filter(missionActive43),past=shown.filter(m=>!missionActive43(m));
 const started=`<header><div><h3>秘密任务</h3><p>同一角色可接多项任务。只有上帝视角能看见完整安排。</p></div>
 <div class="tools41">${btn('新建任务','missionNew43','plus','btn soft','',r.cast.length?'':'disabled')}</div></header>`;
 const example=`<div class="m43sample">${I('mission43',28)}<div><b>试写 · 临别晚宴</b><p>有人要在散席前取得回应，有人想打断谈话。为每个人分配不同的目的，看看谁能如愿。</p></div>${btn('套用示例','missionNew43','spark','btn','example',r.cast.length<2?'disabled':'')}</div>`;
 if(!list.length)return started+example+(r.cast.length<2?'<p class="sub">至少需要两位在场角色才能套用示例并推进时间。</p>':'');
 const row=m=>{
  const cast=[...new Set(m.tasks.map(t=>t.actor))],live=missionActive43(m),n=m.tasks.length;
  const result=m.tasks.filter(t=>t.state==='won').length,progress=m.tasks.filter(t=>!missionOpen43(t)).length;
  const note=live?missionDeadline43(m):'已结束 · '+result+' 项达成';
  return `<button type="button" class="m43entry" data-act="missionRead43" data-id="${esc(m.id)}">
  <span class="m43icons">${cast.slice(0,2).map(id=>ava(who(id))).join('')||I('mission43')}</span>
  <span><b>${esc(m.title)}</b><small>${cast.length} 人 · ${n} 项任务 · ${esc(note)}</small></span>
  <span class="m43num">${live?progress+' / '+n:'复盘'}${I('next',15)}</span></button>`
 };
 return started+`<div class="m43filter"><label>行动者<select data-change="missionActor43">${opt('','全部角色',by)}${personOpts(ids,by)}</select></label>${btn('套用示例','missionNew43','spark','link','example',r.cast.length<2?'disabled':'')}</div>
 ${deskRows41(v,'missions',open,row)||deskEmpty41('mission43','暂无进行中的任务')}
 ${past.length?`<details class="fold41" ${!open.length?'open':''}><summary>已结束 · ${past.length} 组</summary>${past.map(row).join('')}</details>`:''}`
}
changes.missionActor43=el=>{
 const r=missionRoom43();if(!r)return;
 deskView41(r).missionActor=el.value;
 refreshDesk41(r,'[data-change="missionActor43"]')
};
function missionCard43(r,m,t,i){
 const c=who(t.actor),linked=missionParent43(m,t),other=missionOther43(m,t);
 const tag=missionKinds43[t.kind]+(other?' · '+getLabel(other):'')+(linked?' 的第 '+(m.tasks.indexOf(linked)+1)+' 项':'');
 const pending=missionOpen43(t),gate=missionGate43(r,m,t);
 const status=pending?(t.held?'已暂停':gate&&t.state!=='played'?'等待中':missionStates43[t.state]):missionStates43[t.state];
 const candidate=t.state==='played'?null:!gate?(t.state==='new'&&!linked?'下一步 · 做准备':'下一步 · 尝试行动'):null;
 const op=(label,act)=>btn(label,act,'','link',m.id,'data-task="'+esc(t.id)+'"');
 const actions=pending?`<div class="m43ops">${t.state!=='played'?op(t.held?'恢复此项':'暂停此项','missionHold43'):''}${op('手动判定','missionJudge43')}</div>`:'';
 return `<article class="m43card" data-task-card="${esc(t.id)}">
 <header>${ava(c)}<div><b>${i+1}. ${esc(getLabel(t.actor))}</b><small>${esc(tag)}</small></div><span class="m43badge ${t.state}">${status}</span></header>
 <p>${esc(t.aim)}</p>${t.signal?'<small>现场动作 · '+esc(t.signal)+'</small>':''}
 ${t.cue&&!gate.includes('等待本人')?'<small>记忆条件 · '+esc(t.cue)+'</small>':''}
 ${pending?`<small class="m43gate">${esc(gate||candidate)}</small>`:''}${actions}</article>`
}
actions.missionRead43=id=>{
 const r=missionRoom43(),m=missionBy43(r,id);if(!m)return;
 const live=missionActive43(m),won=m.tasks.filter(t=>t.state==='won').length;
 const left=m.tasks.filter(missionOpen43).length;
 const rows=m.history.map(h=>{
  const task=m.tasks.find(q=>q.id===h.task),label=task?getLabel(task.actor)+' · 第 '+(m.tasks.indexOf(task)+1)+' 项':'整组';
  return `<li><small>${esc(atMinute(h.at))} · ${esc(label)}</small><p>${esc(h.detail)}</p></li>`
 }).join('');
 const toggle=live?btn(m.paused>=0?'恢复整组':'暂停整组','missionPause43',m.paused>=0?'run':'pause','btn soft',m.id):'';
 show(m.title,`<div class="m43summary"><b>${won} 项达成 · ${live?left+' 项待定':m.tasks.length-won+' 项未达成'}</b><small>${live?esc(missionDeadline43(m)):'结束于 '+esc(atMinute(m.history[0]?.at??m.start))}</small></div>
 ${live?'<p class="m43help">推进空间时间，角色会在整点尝试行动。需要互动的角色必须同地。暂停单项仍会计时，暂停整组可冻结期限。</p>':''}
 <section class="m43cards">${m.tasks.map((t,i)=>missionCard43(r,m,t,i)).join('')}</section>
 <h3 class="labelhead">行动复盘</h3>${rows?'<ol class="m43history">'+rows+'</ol>':'<p class="m43help">尚未行动，推进时间后可在此查看过程。</p>'}`,
 btn('返回列表','weaveHub','back')+toggle,'medium m43panel')
};
function missionChange43(id,el,fn){
 const r=missionRoom43(),m=missionBy43(r,id);if(!m||!missionActive43(m))return;
 const t=m.tasks.find(q=>q.id===el?.dataset.task);
 const top=$('.mbody',modal)?.scrollTop||0;
 if(fn(r,m,t)===false)return;
 if(!missionActive43(m))m.paused=-1;
 save();if(atDesk41())refreshDesk41(r);
 actions.missionRead43(id);$('.mbody',modal).scrollTop=top
}
actions.missionPause43=(id,el)=>missionChange43(id,el,(r,m)=>{
 if(m.paused>=0){
  if(m.due)m.due+=worldMinutes(r)-m.paused;
  m.paused=-1;missionNote43(r,m,null,'恢复行动。')
 }else{
  m.paused=worldMinutes(r);missionNote43(r,m,null,'整组暂停，期限冻结。')
 }
});
actions.missionHold43=(id,el)=>missionChange43(id,el,(r,m,t)=>{
 if(!t||!missionOpen43(t)||t.state==='played')return false;
 t.held=!t.held;missionNote43(r,m,t,t.held?'暂停这一项。':'恢复这一项。')
});
actions.missionJudge43=(id,el)=>{
 const r=missionRoom43(),m=missionBy43(r,id),t=m?.tasks.find(q=>q.id===el.dataset.task);if(!t||!missionOpen43(t))return;
 const choice=(k,label)=>btn(label,'missionVerdict43','','btn'+(k==='won'?' primary':''),id,'data-task="'+esc(t.id)+'" data-result="'+k+'"');
 show('手动判定',`<div class="m43summary"><b>${esc(getLabel(t.actor))}</b><p>${esc(t.aim)}</p></div>
 <p class="m43help">直接确定这一项的结果，同时结算以它为目标的协助和阻止任务。不会代替角色行动、修改信任或写入记忆。判定后无法撤回。</p>`,
 btn('取消','missionRead43','','btn',id)+choice('lost','未达成')+choice('won','已达成'),'medium m43panel')
};
actions.missionVerdict43=(id,el)=>missionChange43(id,el,(r,m,t)=>{
 const result=el.dataset.result;
 if(!t||!missionOpen43(t)||!['won','lost'].includes(result))return false;
 missionFinish43(r,m,t,result,'作者手动判定')
});


// Keep row IDs stable so the helper of a selected task cannot silently
// switch objectives after an actor is changed or a different row removed.
const missionDurations43=[6,12,24,72,168,720,0];
let missionDraft43;
function missionRow43(actor,kind='solo',target='',aim='',signal=''){
 return {id:uid(),actor,kind,target,aim,signal,cue:'',state:'new',held:false}
}
function missionDinner43(r){
 const [a,b,c,d,e]=r.cast;
 const first=missionRow43(a,'ask',b,'在散席前请'+getLabel(b)+'答应明天再见。','悄悄将一张写好时间的纸条递了过去。');
 const tasks=[first,missionRow43(b,'solo','','把即将远行的消息瞒到散席。','趁大家不注意，收起了手边的车票。')];
 if(c)tasks.push(missionRow43(c,'block',first.id,'设法打断两个人的谈话。','忽然走到桌前，请人一起帮忙换座。'));
 if(d)tasks.push(missionRow43(d,'probe',c,'弄清'+getLabel(c)+'为什么有些反常。','趁着端甜点的工夫，试着问了一句。'));
 if(e)tasks.push(missionRow43(e,'aid',first.id,'为'+getLabel(a)+'争取单独说话的机会。','把挤在门口的客人引到了另一边。'));
 return {r,title:'临别晚宴',hours:24,tasks}
}
function missionTarget43(d,t){
 if(t.kind==='solo')return '';
 const link=missionLink43(t);
 const targets=link?d.tasks.filter(q=>!missionLink43(q)&&q.actor!==t.actor).map(q=>[q.id,'第 '+(d.tasks.indexOf(q)+1)+' 项 · '+getLabel(q.actor)]):d.r.cast.filter(id=>id!==t.actor).map(id=>[id,getLabel(id)]);
 return `<label class="field">${link?(t.kind==='aid'?'协助哪一项':'阻止哪一项'):'互动对象'}
 <select name="target-${t.id}" required>${opt('',targets.length?'请选择':link?'需先给另一人安排普通任务':'需要另一位角色',!targets.some(([id])=>id===t.target)?'':t.target)}${targets.map(([id,label])=>opt(id,label,t.target)).join('')}</select></label>`
}
function missionEditRow43(d,t,i){
 const person=who(t.actor),secret=person?.intentSecret?.trim();
 const selector=(label,k,opts)=>`<label class="field">${label}<select name="${k}-${t.id}" data-id="${t.id}" data-change="missionField43">${opts}</select></label>`;
 const profile=secret?btn('填入秘密计划','missionProfile43','','link',t.id):'';
 return `<article class="m43assign" id="row-${t.id}"><header>${ava(person)}<b>第 ${i+1} 项</b>${profile}${d.tasks.length>1?ib('移除第 '+(i+1)+' 项','missionRemove43','minus',t.id):''}</header>
 <div class="m43fields">${selector('行动者','actor',personOpts(d.r.cast,t.actor))}
 ${selector('行动方式','kind',Object.entries(missionKinds43).map(([k,n])=>opt(k,n,t.kind)).join(''))}
 ${missionTarget43(d,t)}</div>
 ${field('秘密目的','aim-'+t.id,{['aim-'+t.id]:t.aim},'只有行动者知道自己要做什么',2,500,'required')}
 <details ${t.signal||t.cue?'open':''}><summary>现场动作与记忆条件</summary>
 ${field('现场动作 · 参与者可见','signal-'+t.id,{['signal-'+t.id]:t.signal},'如 递出一张纸条。留空由角色自行演出',0,240)}
 ${field('本人记忆须包含','cue-'+t.id,{['cue-'+t.id]:t.cue},'可选，如「怀表」。按原文匹配，听说也算',0,80)}
 </details></article>`
}
function redrawMission43(d,focus){
 const area=$('.mbody',modal),scroll=area?.scrollTop||0;
 $('#missionRows43',modal).innerHTML=d.tasks.map((q,i)=>missionEditRow43(d,q,i)).join('');
 if(area)area.scrollTop=scroll;
 const target=focus&&$('[name="'+focus+'"]',modal);
 if(target)target.focus({preventScroll:false})
}
function readMissionDraft43(){
 const d=missionDraft43;if(!d||d.r!==missionRoom43()||!$('#missionRows43',modal))return;
 const data=new FormData($('#editor',modal));
 d.title=data.get('title');d.hours=Number(data.get('hours'));
 for(const t of d.tasks)for(const k of ['actor','kind','target','aim','signal','cue'])t[k]=data.get(k+'-'+t.id)||'';
 return d
}
actions.missionNew43=id=>{
 const r=missionRoom43();if(!r||!r.cast.length)return;
 const actor=deskView41(r).missionActor;
 const d=missionDraft43=id==='example'&&r.cast.length>=2?missionDinner43(r):
 {r,title:'',hours:72,tasks:[missionRow43(r.cast.includes(actor)?actor:r.cast[0])]};
 show('安排秘密任务',`<form id="editor" class="m43form">
 <div class="m43heading">${field('事件名称 · 仅作者可见','title',d,'如 临别晚宴',0,80,'required')}
 <label class="field">行动期限<select name="hours">${missionDurations43.map(h=>opt(h,h>=24?h/24+' 天':h?h+' 小时':'不限时',d.hours)).join('')}</select></label></div>
 <p class="m43help">同一个人可接多项任务。每个整点最多行动一项，按行动方式和现场条件判定。目的原文不会写入纪事。协助或阻止需在对方定局前介入。</p>
 <div id="missionRows43">${d.tasks.map((q,i)=>missionEditRow43(d,q,i)).join('')}</div>
 </form>`,btn('添加任务','missionAdd43','plus','link')+btn('取消','weaveHub')+btn('开始任务','missionStart43','check','btn primary'),'medium m43panel')
};
actions.missionAdd43=()=>{
 const d=readMissionDraft43();if(!d)return;
 const t=missionRow43(d.r.cast.find(a=>!d.tasks.some(q=>q.actor===a))||d.tasks.at(-1).actor);
 d.tasks.push(t);redrawMission43(d,'aim-'+t.id)
};
actions.missionRemove43=id=>{
 const d=readMissionDraft43();if(!d||d.tasks.length<2)return;
 d.tasks=d.tasks.filter(t=>t.id!==id);redrawMission43(d)
};
changes.missionField43=el=>{
 const d=readMissionDraft43();if(!d)return;
 redrawMission43(d,el.name)
};
actions.missionProfile43=id=>{
 const d=readMissionDraft43(),t=d?.tasks.find(q=>q.id===id),text=t&&who(t.actor)?.intentSecret?.trim();
 if(!text)return;
 const input=$('[name="aim-'+id+'"]',modal);
 if(input.value.trim()&&input.value.trim()!==text)return toast('先清空秘密目的，再填入档案里的秘密计划。');
 input.value=text;input.focus()
};
function createMission43(d){
 const {r,tasks,hours}=d;
 if(!missionDurations43.includes(hours)||!tasks.length)return;
 const start=worldMinutes(r),m={id:uid(),title:d.title.trim(),start,due:hours?start+hours*60:0,last:start,paused:-1,tasks,history:[]};
 const seen=new Set();
 if(!m.title)return toast('请写下这组任务的名称');
 for(const t of tasks){
  for(const k of ['aim','signal','cue'])t[k]=t[k].trim();
  const label='第 '+(tasks.indexOf(t)+1)+' 项';
  if(!t.aim)return toast(label+'需要填写秘密目的');
  if(!here(r,t.actor))return toast(label+'的行动者不在空间');
  if(seen.has(t.actor+' '+t.aim))return toast('同一人的秘密目的重复，请修改'+label);
  seen.add(t.actor+' '+t.aim);
  if(t.kind==='solo')t.target='';
  else if(missionLink43(t)){
   const q=missionParent43(m,t);
   if(!q||q.actor===t.actor||missionLink43(q))return toast(label+'需选择另一人的普通任务')
  }else if(!here(r,t.target)||t.actor===t.target)return toast(label+'需要选择互动对象')
 }
 if(!validMissions43({missions43:[m]},s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(s)))return toast('请检查任务内容和时间');
 (r.missions43||(r.missions43=[])).unshift(m);return m
}
actions.missionStart43=()=>{
 if(!$('#editor',modal).reportValidity())return;
 const d=readMissionDraft43();if(!d)return;
 const m=createMission43(d);if(!m)return;
 missionDraft43=null;deskView41(d.r).missionActor='';
 save();actions.weaveHub();toast('秘密任务已分配，推进时间后开始行动')
};

// Show the player only the instructions meant for the role they're playing.
// A scenario title, a rival's plan or the trigger text could reveal a secret.
function personalMissions43(r){
 const a=player39(r);
 if(!a||!isAuthor())return '';
 const list=missions43(r).flatMap(m=>m.tasks.filter(t=>t.actor===a&&missionOpen43(t)).map(t=>{
  const status=t.held?'此项已暂停':missionStates43[t.state];
  return `<article class="entry"><h4>${esc(t.aim)}</h4><p>${status} · ${esc(missionDeadline43(m))}</p></article>`
 }));
 if(!list.length)return '';
 return `<h3 class="labelhead">我的秘密任务 · ${list.length}</h3><p class="sub">扮演期间，角色不会替你执行任务，期限仍会流逝。退出扮演后可继续自动推进，或在秘密任务中手动判定结果。</p>${list.join('')}<h3 class="labelhead">心愿与约定</h3>`
}
