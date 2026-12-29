'use strict';
// The section, filters and list limits belong to this room's view only.
const deskNames41={lines:['剧情线','weave','条未完结'],actors:['角色计划','trail','人有目标'],items:['物品与信物','keepsake','件物品'],promises:['心愿与约定','knot','件进行中'],rumors:['待澄清','flow','条传言']};
const atDesk41=()=>page==='space'&&footView==='plans'&&!!lineHost();
function deskView41(r){
 const view=roomState40(r);
 return view.desk||(view.desk={key:'lines',owner:'*',itemStatus:'*',limit:{},finished:false})
}
function deskBody41(r){
 const v=deskView41(r),key=v.key,lines=openLines(r),arcs=activeThreads(r),items=itemList(r);
 const actors=r.cast.map(who).filter(Boolean).map(c=>({c,plans:intentSet(r,c)}));
 const rumors=pendingRepairs(r).sort((a,b)=>lastBeat(b).time-lastBeat(a).time);
 const count={lines:lines.length,actors:actors.filter(a=>a.plans.length).length,items:items.length,promises:arcs.length,rumors:rumors.length};
 const nav=Object.entries(deskNames41).map(([k,[label,icon,unit]])=>{
  const mark=(k==='lines'&&waitingLine(r))||(k==='rumors'&&rumors.length);
  return `<button type="button" data-act="desk41" data-id="${k}" aria-pressed="${k===key}" aria-label="${label}，${count[k]} ${unit}">${I(icon,18)}<span>${label}</span><small class="${mark?'alert41':''}">${count[k]}</small></button>`
 }).join('');
 let action='',body='',hint='';
 const disabled=r.cast.length<2?'disabled':'';
 const add=(label,act,id='',cls='btn soft',icon='plus')=>btn(label,act,icon,cls,id,disabled);
 if(key==='lines'){
  action=add('埋下伏笔','lineNew');
  hint=disabled?'至少需要两位在场角色，才能埋下伏笔。':lines.length?lines.length+' 条未完结 · '+loomModes[loomMode(r)]:'写下一条线索，让角色自己调查。';
  body=lineList41(r,v,lines)
 }else if(key==='actors'){
  hint=actors.length?'共 '+actors.length+' 位角色，'+count.actors+' 人有目标。点名字查看进度或编辑计划。':'角色进入空间后，可在这里安排目标。';
  body=deskRows41(v,key,actors,actorRow41)||deskEmpty41('trail','暂无在场角色')
 }else if(key==='items'){
  action=btn('新建物品','keepsakeEdit','plus','btn soft');
  hint=items.length?'查看物品归属、使用方式和流转记录。':'可以交给一位角色，也可以藏在某个地点。';
  body=itemList41(r,v,items)
 }else if(key==='promises'){
  action=add('写下心愿','newPlan','wish','btn','star')+add('许下约定','newPlan','pledge','btn soft','knot');
  hint=disabled?'请先让至少两位角色进入空间。':'心愿从一个人开始，约定需要两个人一起许下。';
  body=deskRows41(v,key,arcs,l=>planCard(r,l))||deskEmpty41('knot','暂无进行中的心愿或约定');
  const done=arcLines(r).filter(finished);
  if(done.length)body+=`<details class="fold41" data-log40="finished41" ${v.finished?'open':''}><summary>已完成的心愿与约定 · ${done.length}</summary>${deskRows41(v,'done',done,l=>planCard(r,l))}</details>`
 }else{
  hint='先看谁听信了传言，再安排核实或澄清。';
  body=deskRows41(v,key,rumors,l=>planCard(r,l))||deskEmpty41('flow','在场角色没有误信的传言')
 }
 return `<div class="rail41" role="group" aria-label="未完的事分类">${nav}${btn('推进设置','deskOptions41','settings','options41')}</div>
 <section class="section41" aria-label="${deskNames41[key][0]}"><header><div><h3>${deskNames41[key][0]}</h3><p>${esc(hint)}</p></div>${action?'<div class="tools41">'+action+'</div>':''}</header>${body}</section>`
}
function lineList41(r,v,lines){
 const done=storyLines(r).filter(t=>t.closed);
 lines.sort((a,b)=>Number(!!b.pending)-Number(!!a.pending)||Number(!!a.paused)-Number(!!b.paused));
 const tie=tiePending(r);
 let body=tie?`<div class="bond41">关系抉择 ${tie}</div>`:'';
 body+=deskRows41(v,'lines',lines,t=>lineListRow(r,t));
 if(!lines.length&&r.cast.length>=2&&!storyLines(r).some(t=>t.origin==='银色怀表')){
  body+=`<div class="loomSample">${I('clock',24)}<div><b>试演 · 银色怀表</b><p>表针停了十年，表盖内侧却在今天浮现出一个名字。</p><small>将在本空间添加怀表和剧情线${!r.weaveMode?'，并开启关键抉择':''}。</small></div>${btn('开始试演','lineSample','spark','btn')}</div>`
 }else if(!lines.length)body+=deskEmpty41('weave','暂无进行中的剧情线');
 if(done.length)body+=`<details class="fold41" data-log40="archive" ${roomState40(r).archiveOpen?'open':''}><summary>已完结的剧情线 · ${done.length}</summary>${deskRows41(v,'archive',done,t=>lineListRow(r,t))}</details>`;
 return body
}
function itemList41(r,v,items,all=false){
 if(!items.length)return deskEmpty41('keepsake','这里还没有物品');
 const owners=[...new Set(items.map(x=>x.owner).filter(Boolean))];
 if(v.owner&&v.owner!=='*'&&!owners.includes(v.owner))v.owner='*';
 const holder=[['*','不限'],['','无人持有'],...owners.map(id=>[id,getLabel(id)])];
 const states=[['*','不限'],['borrow','已借出'],['broken','已损坏'],['hidden','已藏匿']];
 const list=items.filter(x=>(v.owner==='*'||v.owner===x.owner)&&
  (v.itemStatus==='*'||(v.itemStatus==='borrow'?x.lender:v.itemStatus==='broken'?x.broken:x.hidden)))
  .reverse().sort((a,b)=>b.history.at(-1).at-a.history.at(-1).at);
 const select=(label,change,options,value)=>`<label>${label}<select data-change="${change}">${options.map(([k,n])=>opt(k,n,value)).join('')}</select></label>`;
 const filtered=v.owner!=='*'||v.itemStatus!=='*';
 const bar=`<div class="filter41">${select('当前持有人','deskOwner41',holder,v.owner)}${select('物品状态','deskStatus41',states,v.itemStatus)}
 <div><small role="status">${filtered?list.length+' / ':'共 '}${items.length} 件</small>${filtered?btn('清空筛选','clearItems41','','link'):''}</div></div>`;
 const row=x=>keepsakeRow(r,x);
 return bar+(!list.length?deskEmpty41('keepsake','没有符合条件的物品'):all?list.map(row).join(''):deskRows41(v,'items',list,row))
}
function loomBoard40(r){
 return r===lineHost()?'<div class="desk41" id="desk41">'+deskBody41(r)+'</div>':''
}
function deskEmpty41(icon,label){return `<div class="empty41">${I(icon,26)}<span>${label}</span></div>`}
function deskRows41(v,k,rows,fn){
 if(!rows.length)return '';
 const n=v.limit[k]||12;
 return '<div class="rows41">'+rows.slice(0,n).map(fn).join('')+'</div>'+(rows.length>n?btn('显示更多 · 还有 '+(rows.length-n)+' 条','deskMore41','down','link',k):'')
}
function refreshDesk41(r,focus=''){
 const host=$('#desk41');
 if(!host)return;
 host.innerHTML=deskBody41(r);
 if(focus)host.querySelector(focus)?.focus?.({preventScroll:true})
}
actions.desk41=k=>{
 const r=lineHost();if(!r||!Object.hasOwn(deskNames41,k))return;
 deskView41(r).key=k;
 refreshDesk41(r,'.rail41 [aria-pressed="true"]')
};
actions.deskMore41=k=>{
 const r=lineHost();if(!r||(!Object.hasOwn(deskNames41,k)&&!['done','archive'].includes(k)))return;
 const v=deskView41(r);v.limit[k]=(v.limit[k]||12)+12;
 refreshDesk41(r)
};
function filterItems41(owner,itemStatus){
 const r=lineHost();if(!r)return;
 const v=deskView41(r);
 v.owner=owner??v.owner;v.itemStatus=itemStatus??v.itemStatus;v.limit.items=12;
 const focus=itemStatus!=null&&owner==null?'[data-change="deskStatus41"]':'[data-change="deskOwner41"]';
 const popup=modal.open&&$('#ksItems',modal);
 if(!popup)return refreshDesk41(r,focus);
 popup.innerHTML=itemList41(r,v,itemList(r),true);
 popup.querySelector(focus)?.focus?.({preventScroll:true})
}
changes.deskOwner41=el=>filterItems41(el.value);
changes.deskStatus41=el=>filterItems41(null,el.value);
actions.clearItems41=()=>filterItems41('*','*');
const modeHints411={
 auto:'角色自行调查和选择。关键抉择前会留下时间节点，可以回头另开分支。',
 key:'平时自动推进，遇到关键选择时暂停。你可以指定回应，也能交给角色。',
 director:'每一幕开始前等你安排。可以按计划推进、暂缓一天，或加一场戏。'
};
actions.deskOptions41=()=>{
 const r=lineHost();if(!r)return;
 const mode=loomMode(r),pending=waitingLine(r);
 const choice=(key,label)=>`<label class="mode411">
  <input type="radio" name="mode" value="${key}" ${mode===key?'checked':''}>
  <span><b>${label}</b><small>${modeHints411[key]}</small>${key==='auto'&&pending?.pending==='choice'&&!lineGate(r,pending)?'<em>选此项并保存，角色将立即作出当前选择。</em>':''}</span></label>`;
 const toggle=(key,label)=>`<label class="checkline"><input name="${key}" type="checkbox" ${r[key]===false?'':'checked'}>${label}</label>`;
 show('推进设置',`<form id="editor" class="rules41">
 <fieldset><legend>剧情控制模式</legend>
 <p class="sub">仅控制本空间的剧情线。等待你决定时，整个空间的时间会暂停。</p>
 ${Object.entries(loomModes).map(([k,v])=>choice(k,v)).join('')}</fieldset>
 <h3 class="labelhead">角色可以主动做什么</h3>
 ${toggle('autoLines','发现新的剧情线')}${toggle('autoWishes','追寻档案里的心愿')}${toggle('autoPledges','重逢或澄清传言后许下约定')}
 <p class="sub">取消勾选后，已经开始的故事仍会继续。</p></form>`,
 btn('取消','close')+btn('保存设置','saveRules411','check','btn primary',r.id),'medium')
};
actions.saveRules411=id=>{
 const r=lineHost();if(!r||id!==r.id)return;
 const f=formVals();if(!f||!Object.hasOwn(loomModes,f.mode))return;
 const t=waitingLine(r);
 r.autoLines=!!f.autoLines;r.autoWishes=!!f.autoWishes;r.autoPledges=!!f.autoPledges;
 r.weaveMode=f.mode;
 if(t?.pending==='step'&&f.mode!=='director')t.pending='';
 if(t?.pending==='choice'&&f.mode==='auto'&&!lineGate(r,t))chooseRoute(r,t,'auto');
 save();actions.weaveHub();toast('推进设置已保存 · '+loomModes[f.mode])
};

function actorRow41({c,plans}){
 const plan=plans.find(p=>p.row?.lift)||plans.find(p=>!p.legacy&&!p.row?.pause&&(p.row?.stage||0)<4)||plans[0];
 const status=plan?plan.row?.pause?'已暂停':plan.row?.lift?'优先行动':plan.legacy&&!plan.row?.stage?'档案心愿':intentStates[plan.row?.stage||0]:'添加计划';
 const summary=plan?(plan.legacy?'心愿':intentSlots[plan.slot])+' · '+trim(plan.subject,46):'还没有目标，点此填写';
 return `<button class="loomRow" data-act="intentBoard" data-id="${esc(c.id)}" type="button">${ava(c)}<div><strong>${esc(c.name)}${plans.length>1?' · '+plans.length+' 项':''}</strong><small>${esc(summary)}</small></div><span>${esc(status)}</span>${I('next',15)}</button>`
}
function actorPlan41(r,id){
 const c=who(id),plans=intentSet(r,c),profile=intentProfile(c);
 if(!plans.length)return actions.editGoal41(id);
 const info=[profile.priority,profile.urgency].join(' · ');
 show(c.name+'的计划',`<div class="goalLead41">${ava(c)}<div><strong>${esc(info)}</strong><small>每天至多推进一次，休息、赶路或有手动行程时暂缓。</small></div></div>
 <section class="intentGroup">${plans.map(p=>intentCard(r,p)).join('')}</section>`,btn('返回列表','close','back')+btn('编辑计划','editGoal41','edit','btn primary',id),'medium goal41')
}
actions.editGoal41=id=>{
 const r=lineHost(),c=who(id);if(!c||!r?.cast.includes(id)||!atDesk41())return;
 const note=c.goal?'未填长期目标时，会显示档案心愿「'+trim(c.goal,48)+'」。':'秘密计划只有本人知道。';
 show(c.name+'的目标',`<form id="editor"><p class="sub">这里会同步修改角色档案，各空间单独记录进度。${esc(note)}</p>
 ${intentFields41(c)}</form>`,btn('取消',intentSet(r,c).length?'intentBoard':'close','','btn',id)+btn('保存计划','saveGoal41','check','btn primary',id),'medium goal41')
};
actions.saveGoal41=id=>{
 const r=lineHost(),c=who(id);if(!c||!r?.cast.includes(id)||!atDesk41())return;
 const fields=formVals();if(!fields||!validGoals41(c,fields))return;
 Object.assign(c,fields);save();render();
 if(intentSet(r,c).length)actorPlan41(r,id);else modal.close();
 toast('已同步到角色档案')
};
