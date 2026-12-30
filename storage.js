'use strict';
const dbKey='v2.world.',prefKey='v2.settings';
let syncChannel;
function newLibrary(old){
 const worlds=old?.worlds?.length?old.worlds:[seedBirthdays(structuredClone(seedWorld))];
 if(!old||(worlds.length===1&&worlds[0].id==='sky'&&worlds[0].name==='星落群岛'&&worlds[0].chars.length===5&&worlds[0].stories.length===2)){
  for(const o of structuredClone(extraSeeds)){
   seedBirthdays(o);o.id='demo-'+o.theme;o.stories.forEach(s=>s.time=Date.now()-86400000);worlds.push(o)
  }
 }
 worlds.forEach((o,i)=>{o.order=worlds.length-i;o.rev=1});
 return {current:old?.current||worlds[0].id,worlds,font:old?.font||18,reduce:!!old?.reduce}
}
const byOrder=(a,b)=>(b.order||0)-(a.order||0);
const dbPrefs=()=>({font:state.font,reduce:!!state.reduce});
function connect(){return new Promise((ok,no)=>{
 const req=indexedDB.open('dreamverse.v1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('data');
 req.onerror=req.onblocked=no;req.onsuccess=()=>{
 db=req.result;
 const tr=db.transaction('data','readwrite'),s=tr.objectStore('data'),p=s.get(prefKey);
 let data;
 p.onsuccess=()=>{
 if(p.result){
  const items=s.getAll(IDBKeyRange.bound(dbKey,dbKey+'\uffff'));
  items.onsuccess=()=>{const worlds=items.result.sort(byOrder);data={...p.result,worlds,current:worlds[0]?.id||''}}
 }else{
  const v1=s.get('worlds');v1.onsuccess=()=>{data=newLibrary(v1.result);
    s.put({font:data.font,reduce:data.reduce},prefKey);
    for(const o of data.worlds)s.put(o,dbKey+o.id)
   }
 }
 };
 tr.oncomplete=()=>ok(data);tr.onabort=no
 }
})}
function saveFailed(){
 saveState='尚未保存';if($('#saveStatus'))$('#saveStatus').textContent='保存失败，请尽快导出备份';
 toast('浏览器无法保存，请回首页导出备份。')
}
function savePrefs(){try{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(dbPrefs(),prefKey);tx.onabort=saveFailed}catch{saveFailed()}}
function save(o=w){
 if(!o)return;
 if(!db)return saveFailed();
 try{
 o.updated=Date.now();let previous=o.rev||0;
 o.rev=previous+1;
 let serial=structuredClone(o);
 const tx=db.transaction('data','readwrite'),store=tx.objectStore('data');
 const key=dbKey+o.id;const check=store.get(key);let conflict=false;
 check.onsuccess=()=>{
 if((check.result?.rev||0)!==previous){
   conflict=true;
   if(o.id!==serial.id)return;
   detach44(o);o.id=uid();o.name=copyName(o.name,'冲突副本');o.rev=1;
   if(check.result)state.worlds.push(check.result);
   store.put(o,dbKey+o.id)
 }else store.put(serial,key)
 };
 tx.oncomplete=()=>{
 saveState='已自动保存';
 if(conflict){toast('检测到其他标签页的修改，已另存为副本');render()}
 syncChannel?.postMessage(o.id)
 };
 tx.onabort=saveFailed
 }catch{saveFailed()}
}
function eraseSlot(id){
 if(!db)return;
 const tx=db.transaction('data','readwrite');tx.objectStore('data').delete(dbKey+id);
 tx.oncomplete=()=>syncChannel?.postMessage(id);tx.onabort=saveFailed
}
async function init(){
 let seed=8765,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 $('#stars').innerHTML=Array.from({length:205},()=>'<i style="left:'+100*rand()+'%;top:'+100*rand()+'%;opacity:'+(0.14+rand()*.58)+'"></i>').join('');
 try{
  state=await connect();
  if(typeof BroadcastChannel==='function'){
   syncChannel=new BroadcastChannel('dreamverse-v2');
   syncChannel.onmessage=({data:id})=>{
    if(typeof id!=='string'||!db)return;
    const req=db.transaction('data').objectStore('data').get(dbKey+id);
    req.onsuccess=()=>{
     const existing=whichWorld(id);
     if((page!=='home'&&id===w?.id)||(modal.open&&existing===editing))return;
     if(existing&&req.result&&req.result.rev<=existing.rev)return;
     state.worlds=state.worlds.filter(o=>o.id!==id);
     if(req.result)state.worlds.push(req.result);
     state.worlds.sort(byOrder);
     if(page==='home'){w=state.worlds[0];if(!modal.open)render()}
    }
   }
  }
 }catch{db=null;state=newLibrary();saveFailed()}
 w=whichWorld(state.current)||state.worlds[0];applyPrefs();navigate('home');
 if(typeof location!=='undefined'&&location.hash==='#undercurrent')actions.troupeIntro();
 if(typeof location!=='undefined'&&location.hash==='#play')actions.intro39();
 if(typeof location!=='undefined'&&location.hash==='#stage')actions.trial40()
}
document.addEventListener('DOMContentLoaded',init);
function backupFor(worlds){return {format:'dreamverse-4.8',...dbPrefs(),worlds,current:worlds[0].id}}
actions.exportWorld=id=>{
 const o=whichWorld(id);dl('造梦纪-'+o.name+'.json',JSON.stringify(backupFor([o])),'application/json');modal.close();toast('已导出「'+o.name+'」')
};
actions.export=()=>{if(state.worlds.length)dl('造梦纪-全部世界-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(backupFor(state.worlds)),'application/json')};
actions.archive=()=>show('存档管理',`
 <div class="saveinfo">${I('save',26)}<div><b>${saveState} · 当前浏览器</b><p>${state.worlds.length} 个世界　${state.worlds.reduce((s,o)=>s+o.chars.length,0)} 位角色　${state.worlds.reduce((s,o)=>s+o.stories.length,0)} 篇故事</p></div></div>
 <p class="sub">支持 V1.0 至 V4.8 的 JSON 存档。家谱与成长档案随世界导出，传承安排和交接记录按空间保存。住宅、房间权限、家具摆放、职业、资产、账本和商店按空间保存。势力设定、成员与各空间的势力事件会一起保存。一起导入的世界线会保留分支关系，与现有世界分开。正史、番外和未收录的草稿会一同备份。写回记录、秘密任务和知情范围随各空间保存。逐句对戏与整段演绎的草稿独立保存。扮演对话、身体状态与通讯记录会随世界备份，外部 AI 密钥不写入存档。社交设置和群像纪事会一起保存。旧档保留原有心声和六项心境，其余心境与心结由过往经历推算。心理特征、模拟设置、剧情线、伏笔、抉择、物品、角色计划、历法、生日、时间节点、地图、行踪、作息、心声、成长、羁绊、记忆、约定与心愿随空间一起备份。每个世界单独保存，导入时会保留已有世界。换浏览器或清除数据前请先导出备份。</p>
 <div class="archbtns">${btn('导入存档','import','upload','btn primary')}${state.worlds.length?btn('导出全部','export','download'):''}</div>
 ${state.worlds.length?'<h3 class="labelhead">单独导出</h3>':''}
 ${state.worlds.map(o=>`<button class="worldpick single" data-act="exportWorld" data-id="${o.id}">${img(o.cover)}<div><b>${esc(o.name)}</b><small>${o.chars.length} 位角色 · ${o.stories.length} 篇故事</small></div>${I('download')}</button>`).join('')}
 <details><summary>恢复示例世界</summary>${[seedWorld,...extraSeeds].map((o,i)=>btn(o.name,'restoreDemo','plus','btn soft demo',i)).join('')}</details>`);
actions.restoreDemo=i=>{const o=seedBirthdays(structuredClone([seedWorld,...extraSeeds][i]));o.id=uid();if(state.worlds.some(m=>m.name===o.name))o.name=copyName(o.name,'副本');o.stories.forEach(s=>s.time=Date.now());addWorld(o);navigate('home');toast('已恢复 '+o.name)};
actions.import=()=>$('#restore').click();
function validBackup(data){
 if(!['dreamverse-1','dreamverse-2','dreamverse-3','dreamverse-3.1','dreamverse-3.2','dreamverse-3.3','dreamverse-3.4','dreamverse-3.5','dreamverse-3.6','dreamverse-3.7','dreamverse-3.8','dreamverse-3.9','dreamverse-4.0','dreamverse-4.1','dreamverse-4.1.1','dreamverse-4.2','dreamverse-4.3','dreamverse-4.4','dreamverse-4.5','dreamverse-4.6','dreamverse-4.7','dreamverse-4.8'].includes(data?.format)||!Array.isArray(data.worlds)||!data.worlds.length)return false;
 const str=v=>typeof v==='string',id=v=>str(v)&&/^[a-zA-Z0-9_-]{1,60}$/.test(v)&&!['constructor','prototype','__proto__'].includes(v);
 const list=(arr,f)=>Array.isArray(arr)&&arr.every(o=>o&&id(o.id)&&f(o))&&new Set(arr.map(o=>o.id)).size===arr.length;
 const plain=o=>Object.entries(o).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&['string','number','boolean'].includes(typeof v));
 const named=o=>str(o.name)&&o.name.trim();
 const ids=arr=>Array.isArray(arr)&&arr.every(id);
 return list(data.worlds,o=>{
 if(!validMirror44(o,id)||!validHouses45(o,id))return false;
 const {chars,rels,stories,draft,stage40,spaces,calendar,manuscripts41,houses45,pacts45,family48,...fields}=o;
 if(manuscripts41!==undefined&&!validWriter41(manuscripts41,id))return false;
 if(stage40!==undefined&&!validStage40(stage40,id))return false;
 if(calendar!==undefined&&!validCalendar(calendar,id))return false;
 if(!plain(fields)||!named(o)||!str(o.cover)||!list(chars,c=>{const {traits,growth48,...rest}=c;return named(c)&&plain(rest)&&(growth48===undefined||validGrowth48(c,id))&&validTemper(c)&&validIntent(c,id)&&validHabits(c,id)&&validAge(c,id,o)&&Array.isArray(traits)&&[4,12].includes(traits.length)&&traits.every(n=>Number.isInteger(n)&&n>=0&&n<=100)}))return false;
 if(family48!==undefined&&!validFamily48(o,id))return false;
 const has=x=>chars.some(c=>c.id===x);
 if(!list(rels,r=>plain(r)&&(!('fixedTie'in r)||typeof r.fixedTie==='boolean')&&str(r.label)&&has(r.a)&&has(r.b)&&Number.isFinite(r.trust)))return false;
 if(!list(stories,s=>{let {names,cast,...rest}=s;return plain(rest)&&(!('bound43' in s)||typeof s.bound43==='boolean')&&Array.isArray(names)&&names.every(str)&&ids(cast)&&str(s.body)&&str(s.title)&&Number.isFinite(s.time)}))return false;
 if(draft){let {cast,...rest}=draft;if(!plain(rest)||!ids(cast)||!str(draft.body)||!str(draft.event)||!str(draft.title)||!str(draft.mood)||!str(draft.mode))return false}
 const validRoom=(r,nested=false)=>{
  const {cast,log,people,bonds,map,trail,nodes,items,lines,intentions,post39,missions43,econ46,homes47,wills48,...meta}=r;
  if(!validWills48(r,id,nested?null:has)||!validResidences47(r,id,nested?null:has)||!validEconomy46(r,id,nested)||!validMissions43(r,id)||!validBody39(r)||!validMail39(r,id)||!validPlayRoom39(r,id))return false;
  if(!validSocial(r,id)||!validHeartRoom(r)||!validFeastRoom(r,id)||!validWeave(r,id)||!validItems(r,id)||!validIntentions(r,id))return false;
  if(nodes!==undefined&&(nested||!list(nodes,n=>validNode(n,r,id)&&validRoom({...n.body,log:[]},true))))return false;
  if((map!==undefined&&!validAtlas(map,id))||!validClock(r)||!validTrail(r,id)||('stopAt' in r&&!str(r.stopAt)))return false;
  return named(r)&&plain(meta)&&ids(cast)&&(nested||cast.every(has))&&Number.isSafeInteger(r.time)&&r.time>=0&&Object.hasOwn(venues,r.venue)&&Object.hasOwn(styles,r.style)&&weatherTypes.includes(r.weather)&&Array.isArray(people)&&people.every(p=>plain(p)&&id(p.id)&&str(p.mood)&&Number.isFinite(p.energy))&&Array.isArray(bonds)&&bonds.every(b=>plain(b)&&id(b.a)&&id(b.b)&&Number.isFinite(b.trust))&&list(log,l=>{const {shifts,inner,...record}=l;return validLegacyEvent48(l,id)&&validHomeEvent47(l,id)&&validCommerce46(l,id)&&validCouncil45(l,id)&&validFact43(l,id)&&validReceipt43(l,id)&&validPlayEvent39(l,id)&&validSocialEvent(l,id)&&validHeartEvent(l,id)&&validWeaveEvent(l,id)&&validFootEvent(l,id)&&(!('yearPin' in l)||typeof l.yearPin==='boolean')&&plain(record)&&validInnerRows(l,id)&&validShifts(l,id)&&id(l.a)&&(id(l.b)||(l.b===''&&(l.fact43===true||l.arc==='wish'||!!l.weave||!!l.tieVerdict)))&&validPlanEvent(l,id)&&str(l.title)&&str(l.body)&&str(l.summary)&&Number.isInteger(l.time)&&Number.isFinite(l.delta)&&Number.isFinite(l.trust)&&str(l.na)&&str(l.nb)&&(!l.c||id(l.c))&&(!l.ref||id(l.ref))&&(!l.impulse||(Object.hasOwn(impulseStories,l.impulse)&&str(l.impulse)))&&(!l.kind||Object.hasOwn(memoryKinds,l.kind))&&(!l.crowd||(str(l.crowd)&&ids(l.crowd.split(','))))&&['claim','alternative','fact','outcome','place'].every(k=>!(k in l)||str(l[k]))&&(l.kind!=='confide'||!!l.fact)&&(!['pass','distort'].includes(l.kind)||!!l.claim)})
 };
 if(spaces&&!list(spaces,r=>validRoom(r)))return false;
 return true
 })&&validForest44(data.worlds)
}
$('#restore').onchange=async e=>{
 let file=e.target.files[0];if(!file)return;e.target.value='';
 try{let data=JSON.parse(await file.text());if(!validBackup(data))throw Error();
 show('读取存档',`<p class="sub">勾选一起导入的世界。分支只连接本次选中的世界，同名世界会另存一份。</p>${data.worlds.map((o,i)=>`<label class="checkline restoreline"><input type="checkbox" value="${i}" checked>${img(o.cover)}<span>${esc(o.name)}<small>${o.chars.length} 位角色 · ${o.stories.length} 篇故事</small></span></label>`).join('')}`,btn('取消','close')+btn('确认导入','loadSelected','upload','btn primary'));
 actions.loadSelected=()=>{
  const selected=$$('.restoreline input:checked',modal);
  if(!selected.length)return toast('请至少选择一个世界');
  remap44(selected.map(input=>data.worlds[input.value])).reverse().forEach(o=>{
   if(state.worlds.some(v=>v.name===o.name))o.name=copyName(o.name,'导入');
   addWorld(o)
  });
  delete actions.loadSelected;navigate('home');toast('已导入 '+selected.length+' 个世界')
 }
 }catch{toast('无法读取存档，请使用造梦纪导出的 JSON 文件')}
};
