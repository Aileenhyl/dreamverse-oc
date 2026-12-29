'use strict';
// The original world's existing id anchors a family. A fork writes one new
// record, never another copy of a possibly large source or a shared room.
Object.assign(paths,{
 branch44:'<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M6 8v8M6 16c0-7 12-1 12-8"/>',
 orbit44:'<circle cx="9" cy="10" r="6.8"/><circle cx="15" cy="14" r="6.8"/><path d="M19 1v4m-2-2h4M4 18v4m-2-2h4"/>',
 split44:'<path d="M12 3v18M8 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4M16 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4"/>'
});
const groupKey44=o=>o.group44||o.id;
function family44(o=w){return state.worlds.filter(v=>groupKey44(v)===groupKey44(o)).reverse()}
function inWorld44(o,fn){
 const previous=w;try{w=o;return fn()}finally{w=previous}
}
function mainOf44(group){
 // Promotion changes just one record. In a partial import (or after
 // deletion) the last remaining main wins, then the oldest surviving line.
 return group.reduce((a,b)=>(b.primary44||0)>(a.primary44||0)?b:a)
}
function mainLine44(o=w){return mainOf44(family44(o))}
function detach44(o){
 for(const key of ['group44','parent44','origin44','kind44','fork44','note44','primary44','ending44'])delete o[key]
}
function validMirror44(o,id){
 if('primary44'in o&&(!Number.isSafeInteger(o.primary44)||o.primary44<0||o.primary44>1e14))return false;
 if(['origin44','ending44','note44','fork44'].some(k=>k in o&&typeof o[k]!=='string'))return false;
 if(!('group44'in o))return !('parent44'in o||'kind44'in o);
 return id(o.group44)&&o.group44!==o.id&&id(o.parent44)&&o.parent44!==o.id&&['if','au'].includes(o.kind44)
}
function validForest44(worlds){
 const byId=new Map(worlds.map(o=>[o.id,o])),seen=new Set();
 for(const o of worlds){
  if(o.group44&&byId.get(o.group44)?.group44)return false;
  const chain=new Set();let n=o;
  while(n&&!seen.has(n.id)){
   if(chain.has(n.id))return false;
   chain.add(n.id);
   const p=byId.get(n.parent44);
   if(p&&groupKey44(n)!==groupKey44(p))return false;
   n=p
  }
  for(const id of chain)seen.add(id)
 }
 return true
}
function remap44(selected){
 // Give absent ancestors private ids too. Importing a bundle twice must not
 // connect it to itself or silently change the original's chosen main.
 const ids=new Map(),rekey=id=>{if(!ids.has(id))ids.set(id,uid());return ids.get(id)};
 return selected.map(o=>{
  const copy={...o,id:rekey(o.id)};
  if(o.group44){copy.group44=rekey(o.group44);copy.parent44=rekey(o.parent44)}
  return copy
 })
}
function gallery44(){
 const groups=new Map(),labels=new Map();
 for(const o of state.worlds){
  const key=groupKey44(o);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(o)
 }
 for(const group of groups.values()){
  const main=mainOf44(group.slice().reverse()),linked=group.length>1;
  const tag=o=>!linked&&!o.kind44?'':o===main?'主线':o.kind44==='if'?'IF':o.kind44==='au'?'AU':'原线';
  labels.set(main,tag(main));
  for(const o of group)if(o!==main)labels.set(o,tag(o))
 }
 return labels
}
function removalNote44(o){
 const family=family44(o);
 if(family.length<2)return '';
 const rest=family.filter(v=>v!==o);
 return '其他世界线会独立保留。'+(o===mainOf44(family)?'「'+mainOf44(rest).name+'」会成为主线。':'')
}
const allowed44=()=>page!=='home'&&w&&fullChronicle()&&!player39(activeRoom());
const mirrorButton44=()=>allowed44()?btn('世界线','mirror44','branch44','openMirror44'):'';
const eventBranch44=(r,l)=>allowed44()?btn('从此分支','eventFork44','branch44','link',l.id,'data-room="'+esc(r.id)+'"'):'';
actions.eventFork44=(id,el)=>{
 if(!allowed44())return;
 const r=w.spaces?.find(r=>r.id===el.dataset.room);
 if(!r?.log.some(l=>l.id===id))return toast('找不到这条纪事');
 openIF44(w,{roomId:r.id,eventId:id})
};
actions.branchType44=id=>branchDialog44(id,false);
function branchDialog44(id,choice){
 if(!allowed44())return;
 const n=activeRoom()?.nodes?.find(n=>n.id===id);if(!n)return;
 show('从这里分支','<p class="yearMeta">'+esc(n.name)+'　·　'+esc(atMinute(worldMinutes(n.body)))+'</p><div class="choices44">'+
 choice44('branchNode44','branch44','新建 IF 线','独立的世界，可单独修改档案、关系和故事。',id)+
 choice44(choice?'loomRoom44':'yearRestore','layers','另开空间','在这个世界中继续，共用角色档案、历法和故事集。',id)+'</div>',choice?btn('取消','close'):btn('返回存档','checkpoints'),'medium')
}
actions.branchNode44=id=>{
 const r=activeRoom();if(allowed44()&&r?.nodes?.some(n=>n.id===id))openIF44(w,{roomId:r.id,nodeId:id})
};
function choice44(action,icon,title,description,id=''){
 return `<button type="button" data-act="${action}" data-id="${esc(id)}"><i>${I(icon,24)}</i><div><b>${esc(title)}</b><span>${esc(description)}</span></div>${I('next',16)}</button>`
}
let saving44=false;
async function commitMirror44(src,copy,{kind,source='',note=''}){
 if(saving44||!allowed44()||w!==src||!state.worlds.includes(src)||src===copy||!['if','au'].includes(kind))return;
 if(!copy.name?.trim())return toast('请给世界线取个名字');
 if(state.worlds.some(o=>o.name===copy.name.trim()))return toast('已有同名世界，请换个名字');
 const o=copy;detach44(o);
 Object.assign(o,{id:uid(),name:o.name.trim(),group44:groupKey44(src),parent44:src.id,origin44:src.name,kind44:kind,fork44:source,note44:note,observer:false});
 if(!validBackup(backupFor([o]))&&!validBackup(JSON.parse(JSON.stringify(backupFor([o])))))return toast('分支数据不完整，原世界已保留。请检查设定或换一个节点。');
 const form=$('#modalTitle',modal);
 // Do not announce success until IndexedDB has committed, including on a
 // device near its quota. Failed writes leave the creation form intact.
 if(db){
  saving44=true;
  try{
   o.rev=1;o.order=Math.max(0,...state.worlds.map(v=>v.order||0))+1;o.updated=Date.now();
   await new Promise((resolve,reject)=>{
    const tx=db.transaction('data','readwrite');
    tx.oncomplete=resolve;tx.onabort=reject;
    tx.objectStore('data').add(o,dbKey+o.id)
   })
  }catch{return toast('无法保存新世界线，请检查浏览器存储空间。原世界未改动。')}
  finally{saving44=false}
  state.worlds.unshift(o);worldQuery='';homeTop=0;syncChannel?.postMessage(o.id)
 }else{addWorld(o,false);saveState='尚未保存'}
 if(w===src&&modal.open&&form===$('#modalTitle',modal))drawMirror44(o.id);
 else if(page==='home'&&!modal.open)render();
 toast(db?'已新建「'+o.name+'」':'仅本次可用，请导出存档以保留分支');
 return o
}


// Depth-first order keeps siblings together. Only draw the last few guide
// columns at high depths, so any generation can still be read on a phone.
function tree44(group,main,chosen){
 const kids=new Map(),ids=new Set(group.map(v=>v.id)),rows=[];
 for(const o of group){
  const parent=ids.has(o.parent44)?o.parent44:'';
  if(!kids.has(parent))kids.set(parent,[]);
  kids.get(parent).push(o)
 }
 const stack=[],seen=new Set();
 function descend(key,lines,depth){
  const list=kids.get(key)||[];
  for(let j=list.length-1;j>=0;j--)stack.push({o:list[j],lines,depth,last:j===list.length-1})
 }
 descend('',[],0);
 while(stack.length){
  const {o,lines,depth,last}=stack.pop();
  if(seen.has(o.id))continue;
  seen.add(o.id);
  const chain=lines.map((through,i)=>i===lines.length-1?'<i class="bend44'+(last?' last44':'')+'"></i>':'<i class="'+(through?'through44':'')+'"></i>').join('');
  const type=o.kind44==='if'?'IF':o.kind44==='au'?'AU':'起点';
  rows.push(`<div class="limb44">${chain}<button class="leaf44" type="button" data-act="selectMirror44" data-id="${esc(o.id)}" aria-pressed="${o===chosen}">
   <span class="sigil44 ${o.kind44==='au'?'alt44':''}">${depth>5?'+'+(depth-5)+' · ':''}${type}</span><span><b>${esc(o.name)}</b><small>${o===main?'<strong>主线</strong>':''}${o===w?'<em>当前</em>':''}${o.observer?'观察中':esc(o.fork44||o.kind||'原世界')}</small></span>${o===chosen?I('diamond',14):''}</button></div>`);
  descend(o.id,[...lines.slice(-4),!last],depth+1)
 }
 return rows.join('')
}
function header44(o,main){
 const current=o===w,info=[current?'当前世界':'',main===o?'主世界线':'',o.observer?'观察中':o.ending44?'已写结局':''].filter(Boolean);
 return `<div class="sky44">${img(o.cover)}<div><small>${I('diamond',14)}${esc(info.join(' · ')||(o.kind44==='au'?'AU 世界':o.kind44==='if'?'IF 世界线':'原世界'))}</small>
 <h3>${esc(o.name)}</h3><p>${o.chars.length} 位角色　·　${o.spaces?.length||0} 个空间　·　${o.stories.length} 篇故事</p></div></div>`
}
function detail44(o,group,main){
 const parent=group.find(v=>v.id===o.parent44);
 const back=o.parent44?(parent?'分自「'+parent.name+'」':'来自「'+(o.origin44||'原世界')+'」 · 来源未在本地'):'';
 const line=(label,value)=>value?`<div class="trace44"><small>${label}</small><p>${esc(value)}</p></div>`:'';
 const summary=(label,value)=>!value?'':value.length<94?line(label,value):`<details class="trace44"><summary>${label} · 展开全文</summary><p>${esc(value)}</p></details>`;
 const primary=main!==o?btn('设为主线','promote44','star','link',o.id):'';
 const compare=!o.observer&&group.some(a=>a!==o&&!a.observer)?btn('命运对比','compare44','split44',o===w?'btn primary':'btn',o.id):'';
 const enter=w!==o?btn('进入这条线','enter44','next','btn primary',o.id):'';
 return `<div class="selected44">${header44(o,main)}
 <div class="about44">
 ${o.observer?'<p class="quiet44">这条线正在观察中。进入并切回上帝视角，可查看分歧和结局。</p>':
 line('起点',[back,o.fork44].filter(Boolean).join(' · '))+summary(o.kind44==='au'?'设定':'分歧',o.note44)+summary('结局',o.ending44)}
 <div class="options44">${o===w?btn(o.ending44?'编辑结局':'记录结局','ending44','feather','link'):''}${primary}</div>
 <div class="launch44">${compare}${enter}</div></div></div>`
}
function drawMirror44(id){
 if(!allowed44())return;
 const group=family44(),o=group.find(v=>v.id===id)||w,main=mainOf44(group);
 const solo=group.length===1;
 const make=`<div class="choices44">
  ${choice44('if44','branch44','新建 IF 线','从此刻或过去，走向另一种结局。')}
  ${choice44('au44','orbit44','AU 转换','换个身份，让熟悉的人重新相遇。')}
 </div>`;
 const body=solo?`${header44(o,main)}${make}<p class="quiet44">新世界线会出现在「我的世界」。角色档案、记忆、关系和故事各自保存，改动只影响所在的世界线。</p>
 <div class="options44">${btn(o.ending44?'编辑结局':'记录结局','ending44','feather','link')}</div>${o.ending44?'<p class="quiet44">'+esc(o.ending44)+'</p>':''}`:
 `<div class="origin44"><span>从「${esc(w.name)}」出发</span><div>${btn('新建 IF 线','if44','branch44','btn soft')}${btn('AU 转换','au44','orbit44','btn soft')}</div></div>
 <div class="split44"><section><div class="treeTitle44"><h3>世界线树 <span>${group.length}</span></h3>${btn('打包导出','familyExport44','download','link')}</div>
 <div class="tree44">${tree44(group,main,o)}</div></section>${detail44(o,group,main)}</div>`;
 show('世界线',body,'',solo?'medium mirror44 solo44':'wide mirror44');
 if(!solo){
  const list=$('.tree44',modal),active=$('.leaf44[aria-pressed=true]',modal);
  if(list&&active&&list.scrollHeight>list.clientHeight)list.scrollTop=active.offsetTop-(list.clientHeight-active.offsetHeight)/2
 }
}
actions.mirror44=()=>{
 if(!allowed44())return;
 if(page==='books')flushWriter41();
 drawMirror44(w.id)
};
actions.selectMirror44=id=>{
 if(!allowed44())return;
 const group=family44(),o=group.find(v=>v.id===id);
 if(!o)return actions.mirror44();
 $$('.tree44 button',modal).forEach(b=>{
  const active=b.dataset.id===id;
  if(b.getAttribute('aria-pressed')===String(active))return;
  b.setAttribute('aria-pressed',String(active));
  if(active)b.insertAdjacentHTML('beforeend',I('diamond',14));else b.querySelector('svg')?.remove()
 });
 $('.selected44',modal).outerHTML=detail44(o,group,mainOf44(group))
};
actions.enter44=id=>{
 if(!allowed44())return;
 const o=family44().find(v=>v.id===id);
 if(!o)return actions.mirror44();
 if(o!==w){if(page==='books')leaveWriter41();if(page==='studio')closeStage40();switchWorld(o)}
};
actions.promote44=id=>{
 if(!allowed44())return;
 const group=family44(),o=group.find(v=>v.id===id),main=mainOf44(group);
 if(!o||o===main)return actions.mirror44();
 o.primary44=(main.primary44||0)+1;
 save(o);drawMirror44(id);toast('「'+o.name+'」已设为主线，首页默认排在同组最前')
};
actions.ending44=()=>{
 if(!allowed44())return;
 show('记录结局',`<form id="editor">${field(w.name,'ending44',w,'他们最后去了哪里？',6,3000)}</form><p class="sub">由作者记录这条线的结局，也会显示在命运对比中。仍然可以继续演绎，留空保存即可清除。角色不会自动得知结局。</p>`,
 btn('返回','mirror44')+btn('保存结局','saveEnding44','check','btn primary',w.id),'medium')
};
actions.saveEnding44=id=>{
 if(!allowed44()||w.id!==id)return;
 const fields=formVals();if(!fields)return;
 if(fields.ending44)w.ending44=fields.ending44;else delete w.ending44;
 save();actions.mirror44();toast(w.ending44?'结局已保存':'已清除结局')
};
actions.familyExport44=()=>{
 if(!allowed44())return;
 const group=family44(),main=mainOf44(group);
 dl('造梦纪-'+main.name+'-世界线.json',JSON.stringify(backupFor(group.reverse())),'application/json');
 toast('已导出同组的 '+group.length+' 条世界线')
};
