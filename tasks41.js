'use strict';
// The section, filters and list limits belong to this room's view only.
const deskNames41={lines:['剧情线','weave','条未完结'],actors:['角色计划','trail','人有计划'],missions:['秘密任务','mission43','组进行中'],promises:['心愿与约定','knot','件进行中'],rumors:['待澄清','flow','条传言']};
const atDesk41=()=>page==='space'&&footView==='plans'&&!!lineHost();
function deskView41(r){
 const view=roomState40(r);
 return view.desk||(view.desk={key:'lines',owner:'*',itemStatus:'*',limit:{},finished:false})
}
function deskBody41(r){
 const v=deskView41(r),key=v.key,lines=openLines(r),arcs=activeThreads(r);
 const actors=r.cast.map(who).filter(Boolean).map(c=>planOverview42(r,c));
 const rumors=pendingRepairs(r).sort((a,b)=>lastBeat(b).time-lastBeat(a).time);
 const count={lines:lines.length,actors:actors.filter(a=>a.plans.length).length,missions:missionCount43(r),promises:arcs.length,rumors:rumors.length};
 const nav=Object.entries(deskNames41).map(([k,[label,icon,unit]])=>{
  const mark=(k==='lines'&&waitingLine(r))||(k==='rumors'&&rumors.length);
  return `<button type="button" data-act="desk41" data-id="${k}" aria-pressed="${k===key}" aria-label="${label}，${count[k]} ${unit}">${I(icon,18)}<span>${label}</span><small class="${mark?'alert41':''}">${count[k]}</small></button>`
 }).join('');
 let action='',body='',hint='';
 const disabled=r.cast.length<2?'disabled':'';
 const add=(label,act,id='',cls='btn soft',icon='plus')=>btn(label,act,icon,cls,id,disabled);
 if(key==='missions')body=missionDesk43(r);
 else if(key==='lines'){
  action=v.lineFilter==='stored'?'':add('埋下伏笔','lineNew');
  hint=v.lineFilter==='stored'?'归档后停止推进，过往剧情与角色记忆仍保留。':disabled?'至少需要两位在场角色，才能埋下伏笔。':'空间默认 · '+loomModes[loomMode(r)]+'。点每条线旁的「设置」可单独调整。';
  body=lineList41(r,v,lines)
 }else if(key==='actors'){
  hint=actors.length?'共 '+actors.length+' 位角色，'+count.actors+' 人有计划。点名字查看或添加目标和心愿。':'角色进入空间后，可在这里安排目标。';
  body=deskRows41(v,key,actors,actorRow41)||deskEmpty41('trail','暂无在场角色')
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
 <section class="section41" aria-label="${deskNames41[key][0]}">${key==='missions'?'':`<header><div><h3>${deskNames41[key][0]}</h3><p>${esc(hint)}</p></div>${action?'<div class="tools41">'+action+'</div>':''}</header>`}${body}</section>`
}
function itemList41(r,v,items,all=false){
 if(!items.length)return deskEmpty41('keepsake','这里还没有物品');
 const owners=[...new Set(items.map(x=>x.owner).filter(Boolean))];
 if(v.owner&&v.owner!=='*'&&!owners.includes(v.owner))v.owner='*';
 const holder=[['*','不限'],['','无人持有'],...owners.map(id=>[id,getLabel(id)])];
 const states=[['*','不限'],['borrow','已借出'],['broken','已损坏'],['hidden','已藏匿'],['placed','已摆放'],['carried','随身携带']];
 const query=(v.find47||'').trim().toLowerCase();
 const list=items.filter(x=>(!query||[x.name,x.type,x.description,keepsakePlace(r,x)].some(s=>String(s||'').toLowerCase().includes(query)))&&(v.owner==='*'||v.owner===x.owner)&&
  (v.itemStatus==='*'||(v.itemStatus==='borrow'?x.lender:v.itemStatus==='broken'?x.broken:v.itemStatus==='placed'?x.room47:v.itemStatus==='carried'?x.owner&&!x.room47:x.hidden)))
  .reverse().sort((a,b)=>b.history.at(-1).at-a.history.at(-1).at);
 const select=(label,change,options,value)=>`<label>${label}<select data-change="${change}">${options.map(([k,n])=>opt(k,n,value)).join('')}</select></label>`;
 const filtered=!!query||v.owner!=='*'||v.itemStatus!=='*';
 const bar=`<div class="filter41"><label class="find47">搜索物品<input type="search" class="textin" data-input="itemFind47" placeholder="名称、类型、位置" value="${esc(v.find47||'')}"></label>${select('当前持有人','deskOwner41',holder,v.owner)}${select('物品状态','deskStatus41',states,v.itemStatus)}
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
 const r=lineHost();if(!r)return;
 if(k==='items'){const v=deskView41(r);v.limit.items=(v.limit.items||12)+12;if(atItems47(r))repaintItems47(r);return}
 if(!Object.hasOwn(deskNames41,k)&&!['done','archive','stored'].includes(k))return;
 const v=deskView41(r);v.limit[k]=(v.limit[k]||12)+12;
 refreshDesk41(r)
};
function filterItems41(owner,itemStatus){
 const r=lineHost();if(!r)return;
 const v=deskView41(r);
 v.owner=owner??v.owner;v.itemStatus=itemStatus??v.itemStatus;v.limit.items=12;
 const focus=itemStatus!=null&&owner==null?'[data-change="deskStatus41"]':'[data-change="deskOwner41"]';
 const popup=modal.open&&$('#ksItems',modal);
 if(!popup&&atItems47(r))return repaintItems47(r,focus);
 if(!popup)return refreshDesk41(r,focus);
 popup.innerHTML=itemList41(r,v,itemList(r),true);
 popup.querySelector(focus)?.focus?.({preventScroll:true})
}
changes.deskOwner41=el=>filterItems41(el.value);
changes.deskStatus41=el=>filterItems41(null,el.value);
actions.clearItems41=()=>{const r=lineHost();if(r){deskView41(r).find47='';filterItems41('*','*')}};
const atItems47=r=>!!r&&page==='space'&&!spaceSetup&&footView==='living'&&r===activeRoom()&&ui46(r).tab==='items'&&fullChronicle()&&!player39(r);
function itemsPage47(r){
 const list=itemList(r);
 const hint=list.length?'查看归属、状态和每次转手的记录。':'可以交给角色随身携带，也可以藏起来等待发现。';
 return `<section class="section41 itemsPage47"><header><div><h3>物品与信物</h3><p>${hint}</p></div>
 ${btn('新建物品','keepsakeEdit','plus','btn primary')}</header>
 <div id="inventory47">${itemList41(r,deskView41(r),list)}</div></section>`
}
function repaintItems47(r,focus){
 const popup=modal.open&&$('#ksItems',modal),root=popup||$('#inventory47');
 if(!root)return;
 root.innerHTML=itemList41(r,deskView41(r),itemList(r),!!popup);
 if(focus)root.querySelector(focus)?.focus?.({preventScroll:true})
}
inputs.itemFind47=el=>{
 const r=lineHost();if(!r)return;
 pauseClock();
 const v=deskView41(r);
 v.find47=el.value;v.limit.items=12;
 const list=el.closest('#ksItems, #inventory47');if(!list)return;
 // Preserve the input node, focus and Chinese IME composition.
 const wrap=document.createElement('div');
 wrap.innerHTML=itemList41(r,v,itemList(r),list.id==='ksItems');
 const old=list.querySelector('.filter41'),fresh=wrap.querySelector('.filter41');
 old.lastElementChild.replaceWith(fresh.lastElementChild);
 while(old.nextElementSibling)old.nextElementSibling.remove();
 while(fresh.nextElementSibling)list.append(fresh.nextElementSibling)
};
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
  <span><b>${label}</b><small>${modeHints411[key]}</small>${key==='auto'&&mode!=='auto'&&!pending?.mode42&&pending?.pending==='choice'&&!lineGate(r,pending)?'<em>选此项并保存，角色将立即作出当前选择。</em>':''}</span></label>`;
 const toggle=(key,label)=>`<label class="checkline"><input name="${key}" type="checkbox" ${r[key]===false?'':'checked'}>${label}</label>`;
 show('推进设置',`<form id="editor" class="rules41">
 <fieldset><legend>空间默认模式</legend>
 <p class="sub">只影响选择「跟随空间」的剧情线。已单独设置的剧情线保留原模式。等待你决定时，整个空间的时间会暂停。</p>
 ${Object.entries(loomModes).map(([k,v])=>choice(k,v)).join('')}</fieldset>
 <h3 class="labelhead">角色可以主动做什么</h3>
 ${toggle('autoLines','发现新的剧情线')}${toggle('autoWishes','追寻档案里的心愿')}${toggle('autoPledges','重逢或澄清传言后许下约定')}
 <p class="sub">取消勾选后，已经开始的故事仍会继续。</p></form>`,
 btn('取消','close')+btn('保存设置','saveRules411','check','btn primary',r.id),'medium')
};
actions.saveRules411=id=>{
 const r=lineHost();if(!r||id!==r.id)return;
 const f=formVals();if(!f||!Object.hasOwn(loomModes,f.mode))return;
 const t=waitingLine(r),before=loomMode(r,t);
 r.autoLines=!!f.autoLines;r.autoWishes=!!f.autoWishes;r.autoPledges=!!f.autoPledges;
 r.weaveMode=f.mode;
 syncLineMode42(r,t,before);
 save();actions.weaveHub();toast('推进设置已保存 · '+loomModes[f.mode])
};

function actorRow41({c,plans,label}){
 const active=plans.filter(p=>p.wish&&!p.wish.finished||!p.row?.pause&&p.row?.stage>0&&p.row.stage<4).length;
 const status=!plans.length?'添加计划':plans.some(p=>p.row?.lift)?'已设优先':active?active+' 项进行中':plans.every(p=>p.row?.pause)?'已暂停':'查看计划';
 const preview=plans.length===1?' · '+trim(plans[0].subject,42):'';
 return `<button class="loomRow" data-act="intentBoard" data-id="${esc(c.id)}" type="button">${ava(c)}<div><strong>${esc(c.name)}</strong><small>${esc(label+preview)}</small></div><span>${esc(status)}</span>${I('next',15)}</button>`
}
function actorPlan41(r,id){
 const {c,plans,label}=planOverview42(r,who(id)),profile=intentProfile(c);
 if(!plans.length)return actions.editGoal41(id);
 show(c.name+'的计划',`<div class="goalLead41">${ava(c)}<div><strong>${label}</strong><small>${esc(profile.priority)} · ${esc(profile.urgency)} · 每天至多推进一项目标</small></div></div>
 <section class="intentGroup">${intentGroups42(r,plans)}</section>`,btn('返回列表','close','back')+btn('编辑计划','editGoal41','edit','btn primary',id),'medium goal41')
}
actions.editGoal41=id=>{
 const r=lineHost(),c=who(id);if(!c||!r?.cast.includes(id)||!atDesk41())return;
 show(c.name+'的目标与心愿',`<form id="editor"><p class="intentTip">可添加多项目标和心愿，同步到角色档案。各空间分别记录进度，已开启的心愿会保留。秘密计划只有本人知道。</p>
 ${intentFields41(c)}</form>`,btn('取消',planOverview42(r,c).plans.length?'intentBoard':'close','','btn',id)+btn('保存计划','saveGoal41','check','btn primary',id),'medium goal41')
};
actions.saveGoal41=id=>{
 const r=lineHost(),c=who(id);if(!c||!r?.cast.includes(id)||!atDesk41())return;
 const fields=formVals();if(!fields||!validGoals41(c,fields))return;
 retainGoalKeys42(c);
 Object.assign(c,fields);save();render();
 if(planOverview42(r,c).plans.length)actorPlan41(r,id);else modal.close();
 toast('已同步到角色档案')
};
