'use strict';
paths.pin42='<path d="m14 3 7 7-4 1-4 4-1 5-8-8 5-1 4-4zM4 20l4-4"/>';
paths.archive42='<path d="M3 4h18v4H3zM5 8v12h14V8m-9 4h4"/>';
const modeLabel42=(r,t)=>(t.mode42?'独立':'随空间')+' · '+loomModes[loomMode(r,t)];
const visibleLine42=(t,k)=>k==='all'||lineCategory42(t)===k;
function sortLines42(a,b){
 return Number(!!b.pending)-Number(!!a.pending)||Number(!!b.pinned42)-Number(!!a.pinned42)||Number(a.paused)-Number(b.paused)
}
function lineList41(r,v,lines){
 const all=storyLines(r),stored=all.filter(t=>t.archived42),done=all.filter(t=>t.closed&&!t.archived42);
 const k=v.lineFilter||'all',archive=k==='stored',pending=waitingLine(r),tie=tiePending(r);
 const rows=archive?stored:lines.filter(t=>visibleLine42(t,k)).sort(sortLines42);
 const past=done.filter(t=>visibleLine42(t,k)).sort(sortLines42);
 const filter=(key,label,n)=>`<button type="button" data-act="filterLines42" data-id="${key}" aria-pressed="${k===key}">${label}<small>${n}</small></button>`;
 const categories=Object.entries(lineCategories42).map(([key,label])=>filter(key,label,lines.filter(t=>visibleLine42(t,key)).length)).join('');
 let body=`<div class="filters42" role="group" aria-label="剧情线分类">${filter('all','全部',lines.length)}${categories}${filter('stored','已归档',stored.length)}</div>`;
 if(tie)body+=`<div class="bond41">关系抉择 ${tie}</div>`;
 if(pending&&!rows.includes(pending))body+=`<div class="wait42"><span>「${esc(trim(pending.title,24))}」${phaseTag(pending)}</span>${btn('去处理','lineDecide','next','link')}</div>`;
 if(rows.length)body+=deskRows41(v,archive?'stored':'lines',rows,t=>lineListRow(r,t));
 else if(!lines.length&&k==='all'&&r.cast.length>=2&&!all.some(t=>t.origin==='银色怀表')){
  body+=`<div class="loomSample">${I('clock',24)}<div><b>试演 · 银色怀表</b><p>表针停了十年，表盖内侧却在今天浮现出一个名字。</p><small>将在本空间添加怀表和剧情线${!r.weaveMode?'，本条采用关键抉择':''}。</small></div>${btn('开始试演','lineSample','spark','btn')}</div>`
 }else body+=deskEmpty41(archive?'archive42':'weave',archive?'尚未归档剧情线':'暂无进行中的'+(lineCategories42[k]||'剧情线'));
 if(past.length)body+=`<details class="fold41" data-log40="archive" ${roomState40(r).archiveOpen?'open':''}><summary>已完结的剧情线 · ${past.length}</summary>${deskRows41(v,'archive',past,t=>lineListRow(r,t))}</details>`;
 return body
}
function lineListRow(r,t){
 const last=t.lastId&&r.log.find(l=>l.id===t.lastId);
 const info=t.archived42||t.closed||t.paused?last?.title||t.surface:lineWait(r,t);
 const progress=t.archived42?(t.closed?'已完结':t.paused?'已暂停':'已归档'):t.closed?'已完结':phaseTag(t);
 const pin=t.pinned42?'取消置顶':'置顶';
 return `<div class="thread42 ${t.pending?'waiting42':''}">
 <button type="button" class="read42" data-act="lineView" data-id="${esc(t.id)}">
 <span class="loomPortrait">${ava(who(t.actor))}${ava(who(t.keeper))}</span>
 <span class="text42"><span class="head42"><strong>${esc(t.title)}</strong><em>${progress}</em></span>
 <small class="meta42"><b class="${lineCategory42(t)}42">${lineCategories42[lineCategory42(t)]}</b>${modeLabel42(r,t)} · ${t.steps} 段</small>
 <small class="hint42">${esc(trim(info,55))}</small></span></button>
 <div class="tools42">${t.archived42?btn('还原','archiveLine42','','link',t.id):btn('','pinLine42','pin42','togglePin42',t.id,`aria-pressed="${!!t.pinned42}" title="${pin}" aria-label="${pin}「${esc(t.title)}」"`)}
 ${btn('设置','lineSettings42','','link',t.id,`aria-label="设置「${esc(t.title)}」" data-return="list"`)}</div></div>`
}
actions.filterLines42=k=>{
 const r=lineHost();if(!r||!['all','stored',...Object.keys(lineCategories42)].includes(k))return;
 const v=deskView41(r);v.lineFilter=k;v.limit.lines=v.limit.archive=v.limit.stored=12;
 refreshDesk41(r,'.filters42 [aria-pressed="true"]')
};
function locateLine42(r,t){
 const v=deskView41(r);
 if(v.lineFilter&&!t.archived42&&!visibleLine42(t,v.lineFilter))v.lineFilter='all'
}
actions.pinLine42=id=>{
 const r=lineHost(),t=getLine(r,id);if(!t||t.archived42)return;
 t.pinned42=!t.pinned42;
 save();refreshDesk41(r);toast(t.pinned42?'已置顶这条剧情线':'已取消置顶')
};
function storeLine42(t,archive){
 t.archived42=archive;
 if(archive)t.pending=''
}
actions.archiveLine42=(id,el)=>{
 const r=lineHost(),t=getLine(r,id);if(!t)return;
 storeLine42(t,!t.archived42);
 const list=el?.closest?.('.thread42');
 loomRefresh();
 if(list){if(modal.open)actions.weaveHub()}else actions.lineView(id);
 toast(t.archived42?'已归档，剧情和记忆均已保留':t.closed?'已还原至已完结的剧情线':t.paused?'已还原，仍处于暂停状态':'已还原至剧情线列表')
};
function lineModeHint42(r,t,mode){
 const warning=t?.pending==='choice'&&loomMode(r,t)!=='auto'&&mode==='auto'&&!lineGate(r,t);
 return esc(modeHints411[mode])+(warning?'<strong>若未暂停或归档，保存后角色会立即作出当前选择。</strong>':'')
}
function lineFields42(r,t){
 const choices=(list,value)=>Object.entries(list).map(([k,n])=>opt(k,n,value)).join('');
 return `<div class="lineFields42"><label class="field">分类<select name="category42">${choices(lineCategories42,lineCategory42(t))}</select></label>
 <label class="field">本线推进模式<select name="mode42" data-change="mode42" data-id="${esc(t.id||'')}">${opt('','跟随空间（'+loomModes[loomMode(r)]+'）',t.mode42||'')}${choices(loomModes,t.mode42)}</select></label></div>
 <p id="modeHint42" aria-live="polite">${lineModeHint42(r,t,loomMode(r,t))}</p>`
}
changes.mode42=el=>{
 const r=lineHost();if(!r)return;
 const t=getLine(r,el.dataset.id);
 $('#modeHint42',modal).innerHTML=lineModeHint42(r,t,el.value||loomMode(r))
};
function lineBar42(r,t){
 return `<div class="lineBar42"><span>${t.pinned42?I('pin42',16):''}${lineCategories42[lineCategory42(t)]} · ${modeLabel42(r,t)}</span>${btn('剧情线设置','lineSettings42','settings','link',t.id)}</div>`
}
actions.lineSettings42=(id,el)=>{
 const r=lineHost(),t=getLine(r,id);if(!t)return;
 const list=el?.dataset?.return==='list';
 const check=(key,label)=>`<label class="checkline"><input type="checkbox" name="${key}" ${t[key]?'checked':''}>${label}</label>`;
 show('剧情线设置',`<form id="editor" class="rules41 settings42">
 <h3>${esc(t.title)}</h3>${lineFields42(r,t)}
 <div class="flags42">${check('pinned42','置顶此线')}${t.closed?'':check('paused','暂停此线')}${check('archived42','归档此线')}</div>
 <p class="sub">暂停后仍在当前列表中。归档后移入「已归档」，随时可还原。两种操作都会停止推进，保留剧情和记忆。</p>
 <input type="hidden" name="from42" value="${list?'list':'detail'}"></form>`,
 btn('取消',list?(atDesk41()?'close':'weaveHub'):'lineView','','btn',id)+btn('保存设置','saveLine42','check','btn primary',id),'medium loomPanel')
};
actions.saveLine42=id=>{
 const r=lineHost(),t=getLine(r,id),f=formVals();
 if(!t||!f||!Object.hasOwn(lineCategories42,f.category42)||f.mode42!==''&&!Object.hasOwn(loomModes,f.mode42))return;
 const before=loomMode(r,t);
 t.mode42=f.mode42;t.category42=f.category42;t.pinned42=!!f.pinned42;
 if(f.from42){
  if(!t.closed)t.paused=!!f.paused;
  storeLine42(t,!!f.archived42);
  if(t.paused)t.pending=''
 }
 syncLineMode42(r,t,before);
 if(!t.archived42)locateLine42(r,t);
 loomRefresh();
 if(f.from42==='list')actions.weaveHub();else actions.lineView(id);
 toast(t.archived42?'已保存至「已归档」':t.paused?'已暂停此线':'已保存 · '+modeLabel42(r,t))
};
