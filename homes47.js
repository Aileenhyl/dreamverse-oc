'use strict';
// Households, furnishings, finances and access lists live in the same simulation.
// Static profile edits and other spaces never grant a key to this room.
const modes47={built:'自建',buy:'购买',rent:'租赁'};
const roomKinds47=['客厅','卧室','书房','厨房','庭院','餐厅','浴室','露台','工坊','其他'];
const privacy47={open:'开放',family:'仅住户',ask:'需敲门'};
const visits47={knock:'敲门',refuse:'婉拒来访',invite:'邀请进屋',meal:'共同用餐',chores:'分担家务',wait:'等人回家',talk:'夜谈',move:'搬入新家',leave:'搬离住所',return:'故地重游'};
const homes47=r=>r?.homes47||[];
const home47=(r,id)=>homes47(r).find(h=>h.id===id);
const dwelling47=(r,id)=>homes47(r).find(h=>h.members.some(m=>m.id===id));
const canHome47=r=>canEdit46(r)&&(!r.econ46||ui46(r).tab==='homes');
const homeHere47=(r,h,id)=>!!(here(r,id)&&canJoin(r,id)&&keepsakePresent(r,id)&&(!h.site||siteFor(r,id)?.id===h.site));
const member47=(h,id)=>h.members.some(m=>m.id===id);
function mayEnter47(h,q,id){
 return !!id&&(q.privacy==='open'||(q.host||h.owner)===id||q.allowed.includes(id)||q.privacy==='family'&&member47(h,id))
}
function ui47(r){
 const v=ui46(r),state=v.residence47||(v.residence47={house:'',room:''});
 const h=home47(r,state.house)||homes47(r)[0];
 state.house=h?.id||'';
 if(!h?.rooms.some(q=>q.id===state.room))state.room=h?.rooms[0]?.id||'';
 return state
}
function select47(r,hid,rid=''){
 if(!canHome47(r))return;
 pauseClock(false);Object.assign(ui47(r),{house:hid,room:rid});render()
}
function finishHome47(r,result){
 if(!result?.ok)return toast(result?.error||'请检查住宅设置');
 const state=ui47(r);
 if(result.home)state.house=result.home.id;
 if(result.room)state.room=result.room.id;
 refresh46(r);toast(result.message||'已保存住宅设置')
}
function defaultRooms47(layout){
 const names=roomKinds47.slice(0,({small:2,standard:4,yard:6})[layout]||4);
 return names.map((kind,i)=>({id:uid(),name:kind,kind,host:'',privacy:i===0?'open':i===1?'ask':'family',allowed:[]}))
}
function property46(r,id){
 return homes47(r).reduce((n,h)=>n+(h.owner===id&&h.mode!=='rent'?h.price:0),0)
}
function homeExpense47(r,id){
 return homes47(r).reduce((n,h)=>n+(h.owner===id&&h.mode==='rent'?h.price+h.debt:0),0)
}
function payRent47(r){
 if(!r.econ46||r.econ46.freeze)return;
 for(const h of homes47(r)){
  if(h.mode!=='rent'||!h.owner||!r.cast.includes(h.owner))continue;
  const account=account46(r,h.owner);if(!account)continue;
  const paid=Math.min(account.balance,h.price);
  h.debt+=h.price-paid;
  if(paid)post46(r,'rent',paid,h.name+' · 日租'+(paid<h.price?'（本日欠租 '+(h.price-paid)+'）':''),{from:h.owner})
 }
}
function payDebt47(r,id){
 const h=home47(r,id);
 if(!canHome47(r)||!h?.debt||!h.owner)return bad46('没有需要补交的租金');
 const paid=Math.min(account46(r,h.owner)?.balance||0,h.debt,cap46);
 if(!paid)return bad46('余额不足，请稍后再试');
 post46(r,'rent',paid,h.name+' · 补交房租',{from:h.owner});h.debt-=paid;
 return {ok:true,home:h,message:'已补交 '+money46(r,paid)}
}
// An item on display stays the property of its original owner. Moving out
// or losing permission returns it without making a second physical copy.
function pack47(r,h,id='',only=''){
 const rooms=new Set(h.rooms.map(q=>q.id));
 for(const x of itemList(r)){
  if(!rooms.has(x.room47)||id&&x.owner!==id||only&&x.room47!==only)continue;
  const room=h.rooms.find(q=>q.id===x.room47);
  if(!id&&member47(h,x.owner)&&mayEnter47(h,room,x.owner))continue;
  noteKeepsake(r,x,'收回 · 从「'+h.name+' · '+room.name+'」交还'+getLabel(x.owner));
  release47(r,x)
 }
}
function detach47(r,h,id){
 pack47(r,h,id);
 h.members=h.members.filter(m=>m.id!==id);
 if(!h.past.includes(id))h.past.push(id);
 if(h.owner===id)h.owner=h.members[0]?.id||'';
 for(const q of h.rooms){
  if(q.host===id)q.host='';
  q.allowed=q.allowed.filter(k=>k!==id)
 }
}
function forgetHouse47(r,id){
 for(const h of homes47(r)){
  if(member47(h,id))detach47(r,h,id);
  h.past=h.past.filter(v=>v!==id);
  for(const q of h.rooms)q.allowed=q.allowed.filter(v=>v!==id);
  pack47(r,h)
 }
}
function saveHome47(r,id,data){
 if(!canHome47(r))return bad46('请在当前空间管理住宅');
 const old=home47(r,id),{name,owner,site='',members,auto=true,layout='standard'}=data;
 if(id&&!old)return bad46('找不到这处住所');
 const mode=old?.mode||data.mode,price=old?.price??num46(data.price??0);
 if(!str46(name,32)||!Object.hasOwn(modes47,mode)||!int46(price,mode==='built'?0:1)||!['small','standard','yard'].includes(layout))return bad46('请检查住宅名称、户型和金额');
 if(homes47(r).some(h=>h.id!==id&&h.name===name.trim()))return bad46('这个住宅名称已经使用过了');
 if(site&&!r.map?.places.some(p=>p.id===site))return bad46('指定的地点已不存在');
 const eligible=k=>who(k)&&(r.cast.includes(k)||!!old&&member47(old,k));
 if(!eligible(owner)||!Array.isArray(members))return bad46('请选择屋主或承租人');
 if(old?.debt&&old.owner&&old.owner!==owner)return bad46('请先结清欠租，再变更承租人');
 const roster=[],moving=new Map(),seen=new Set();
 for(const m of members){
  if(!eligible(m.id)||seen.has(m.id)||!str46(m.relation||'',16,true))return bad46('请检查住户和关系名称');
  seen.add(m.id);roster.push({id:m.id,relation:m.relation?.trim()||'同住'})
 }
 if(!seen.has(owner))roster.unshift({id:owner,relation:'同住'});
 for(const m of roster){
  const previous=dwelling47(r,m.id);
  if(previous&&previous!==old&&previous.owner===m.id)return bad46(getLabel(m.id)+'须先转让或移除原来的住所');
  if(!old||!member47(old,m.id))moving.set(m.id,previous)
 }
 const leaving=(old?.members||[]).filter(m=>!roster.some(v=>v.id===m.id));
 if((leaving.length||moving.size)&&shouldDecide(r))return bad46('请先处理当前剧情抉择，再安排搬家');
 if(!old&&price){
  const a=account46(r,owner);
  if(!a)return bad46('请先开启收支，或选择零花费自建');
  if(a.balance<price)return bad46(getLabel(owner)+'余额不足，还差 '+money46(r,price-a.balance))
 }
 // All validation precedes any cash, inventory or resident changes.
 const h=old||{id:uid(),mode,price,debt:0,rooms:defaultRooms47(layout),members:[],past:[]};
 if(!old){
  if(price)post46(r,mode==='rent'?'rent':'home',price,name.trim()+' · '+(mode==='rent'?'首日租金':modes47[mode]),{from:owner});
  (r.homes47||(r.homes47=[])).push(h)
 }
 for(const m of leaving){
  residenceMemory47(r,h,'leave',m.id);detach47(r,h,m.id)
 }
 for(const [cid,previous] of moving)if(previous){
  residenceMemory47(r,previous,'leave',cid);detach47(r,previous,cid);pack47(r,previous)
 }
 Object.assign(h,{name:name.trim(),owner,members:roster,site,auto:!!auto});
 h.past=h.past.filter(cid=>!member47(h,cid));pack47(r,h);
 for(const [cid,previous] of moving)residenceMemory47(r,h,'move',cid,previous?.name||'');
 return {ok:true,home:h,message:old?'已更新「'+h.name+'」':'已入住「'+h.name+'」'}
}
function saveRoom47(r,hid,id,data){
 const h=home47(r,hid);
 if(!canHome47(r)||!h)return bad46('请重新选择住宅');
 const old=h.rooms.find(q=>q.id===id);
 if(id&&!old)return bad46('房间已不存在');
 const {name,kind,host='',privacy,allowed=[]}=data;
 if(!str46(name,20)||!roomKinds47.includes(kind)||!Object.hasOwn(privacy47,privacy))return bad46('请检查房间名称、类型和进入权限');
 if(h.rooms.some(q=>q!==old&&q.name===name.trim()))return bad46('这处住宅已有同名房间');
 if(host&&!member47(h,host))return bad46('房间主人应是这处住宅的住户');
 if(!Array.isArray(allowed)||!allowed.every(who))return bad46('请重新选择允许进入的人');
 const q=old||{id:uid()};
 Object.assign(q,{name:name.trim(),kind,host,privacy,allowed:privacy==='open'?[]:[...new Set(allowed)]});
 if(!old)h.rooms.push(q);else pack47(r,h,'',id);
 return {ok:true,home:h,room:q,message:'已保存「'+q.name+'」'}
}
function removeRoom47(r,hid,rid){
 const h=home47(r,hid);
 if(!canHome47(r)||!h?.rooms.some(q=>q.id===rid))return bad46('请重新选择房间');
 if(h.rooms.length===1)return bad46('至少保留一个房间');
 clearRoom47(r,rid);h.rooms=h.rooms.filter(q=>q.id!==rid);
 return {ok:true,home:h,room:h.rooms[0],message:'房间已移除，物品已交还各自的主人'}
}
function removeHome47(r,hid){
 const h=home47(r,hid);
 if(!canHome47(r)||!h)return bad46('请重新选择住宅');
 if(h.debt)return bad46('请先结清房租');
 if(shouldDecide(r))return bad46('请先处理当前剧情抉择');
 for(const m of h.members)residenceMemory47(r,h,'leave',m.id);
 for(const q of h.rooms)clearRoom47(r,q.id);
 r.homes47=r.homes47.filter(h=>h.id!==hid);
 return {ok:true,message:h.mode==='rent'?'已退租，物品已交还各自的主人':'已移除住宅，物品已交还各自的主人'}
}

const solitary47=['move','leave','return'];
const door47=['knock','refuse','invite'];
function canScene47(r,h,q,kind,a,b){
 if(!h||!q||!h.rooms.includes(q)||!homes47(r).includes(h)||!Object.hasOwn(visits47,kind)||shouldDecide(r)||player39(r))return false;
 if(!homeHere47(r,h,a))return false;
 if(solitary47.includes(kind))return !b&&(kind==='return'?h.past.includes(a)&&q.privacy==='open':member47(h,a));
 if(!b||b===a||!homeHere47(r,h,b)||!canMeet(r,a,b))return false;
 if(door47.includes(kind))return (q.host||h.owner)===a;
 if(![a,b].every(id=>member47(h,id)&&mayEnter47(h,q,id)))return false;
 if(kind==='meal'&&[a,b].some(id=>getPerson(r,id).bodyNoFood||/无需进食|不进食|禁食/.test([who(id).locks,who(id).intentLimit].join(' '))))return false;
 if(kind==='talk'&&r.time%24>=5&&r.time%24<20)return false;
 return true
}
function homeScene47(r,{home,room,kind,a,b='',previous='',auto=false}){
 if(!canScene47(r,home,room,kind,a,b)||auto&&(!home.auto||solitary47.includes(kind)||door47.includes(kind)))return;
 const prose=householdScene47(r,{home,room,kind,a,b,previous,auto});
 const l=weaveEvent(r,{...prose,a,b,home47:home.id,room47:room.id,action47:kind,homeName47:kind==='refuse'?'':home.name,auto47:auto});
 if(l&&r.bodyOn!==false&&kind==='meal')for(const id of [a,b]){
  const p=bodyDefaults39(getPerson(r,id));bodyNote39(r,p,'和同住的人一起吃了顿饭。');
  bodyValue39(p,'bodyHunger',-38);bodyValue39(p,'bodyFull',41);bodyValue39(p,'bodyEase',6)
 }
 return l
}
function residenceMemory47(r,home,kind,a,previous=''){
 const room=home.rooms.find(q=>mayEnter47(home,q,a))||home.rooms[0];
 return homeScene47(r,{home,room,kind,a,previous})
}
function validHomeEvent47(l,id){
 const keys=['home47','room47','homeName47','action47','auto47'];
 if(l.weave!=='household')return !keys.some(k=>k in l);
 const k=l.action47;
 return id(l.home47)&&id(l.room47)&&Object.hasOwn(visits47,k)&&typeof l.auto47==='boolean'&&
  (!l.auto47||!solitary47.includes(k)&&!door47.includes(k))&&
  (k==='refuse'?l.homeName47==='':str46(l.homeName47,32))&&
  (solitary47.includes(k)?l.b==='':id(l.b)&&l.a!==l.b)
}
function validResidences47(r,id,has){
 if(!('homes47'in r))return true;
 const unique=new Set(),residents=new Set(),names=new Set();
 const take=k=>id(k)&&!unique.has(k)&&!!unique.add(k);
 const exact=(x,s)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>s.split(' ').includes(k));
 const actor=k=>id(k)&&(!has||has(k));
 const roster=xs=>Array.isArray(xs)&&xs.every(actor)&&new Set(xs).size===xs.length;
 if(!Array.isArray(r.homes47))return false;
 for(const h of r.homes47){
  if(!exact(h,'id mode price debt rooms members past name owner site auto')||!take(h.id)||!str46(h.name,32)||names.has(h.name)||
   !Object.hasOwn(modes47,h.mode)||!int46(h.price,h.mode==='built'?0:1)||h.price&&!r.econ46||
   !int46(h.debt,0,h.mode==='rent'?Number.MAX_SAFE_INTEGER:0)||typeof h.auto!=='boolean'||
   h.site!==''&&(!id(h.site)||!Array.isArray(r.map?.places)||!r.map.places.some(p=>p?.id===h.site))||!roster(h.past)||
   !Array.isArray(h.members)||!Array.isArray(h.rooms)||!h.rooms.length)return false;
  names.add(h.name);
  for(const m of h.members){
   if(!exact(m,'id relation')||!actor(m.id)||residents.has(m.id)||!str46(m.relation,16)||h.past.includes(m.id))return false;
   residents.add(m.id)
  }
  if(h.members.length?!member47(h,h.owner):h.owner!=='')return false;
  const labels=new Set();
  for(const q of h.rooms){
   if(!exact(q,'id name kind host privacy allowed')||!take(q.id)||!str46(q.name,20)||labels.has(q.name)||
     !roomKinds47.includes(q.kind)||!Object.hasOwn(privacy47,q.privacy)||q.host!==''&&!member47(h,q.host)||
     !roster(q.allowed)||q.privacy==='open'&&q.allowed.length)return false;
   labels.add(q.name)
  }
 }
 if(Array.isArray(r.items))for(const x of r.items)if(x?.room47){
  const p=placement47(r,x);
  if(!p||!member47(p.h,x.owner)||!mayEnter47(p.h,p.room,x.owner))return false
 }
 return true
}
function homeHistory47(r,h){
 const events=r.log.filter(l=>l.home47===h.id).slice(0,8);
 if(!events.length)return '';
 return `<section class="past47"><h3>最近的回忆</h3>${events.map((l,i)=>`<details ${!i?'open':''}><summary><b>${esc(visits47[l.action47])}</b><span>${esc([l.na,l.nb].filter(Boolean).join('、'))}</span><small>${esc(atMinute(worldMinutes(l)))}</small></summary><p>${esc(l.body)}</p></details>`).join('')}</section>`
}

// Keep a visit in the selected room. An invitation expires with this scene.
(()=>{
 const locate=rid=>{
  const r=activeRoom();if(!r||!canHome47(r))return;
  const h=homes47(r).find(x=>x.rooms.some(q=>q.id===rid));
  if(h)return {r,h,q:h.rooms.find(q=>q.id===rid)}
 };
 const labels={knock:'敲门来访',invite:'邀请进屋',meal:'共同用餐',chores:'分担家务',wait:'等人回家',talk:'深夜谈心',return:'故地重游'};
 function cast(r,h,q,kind){
  const solo=kind==='return',door=door47.includes(kind);
  const leads=solo?h.past:door?[q.host||h.owner]:h.members.map(m=>m.id);
  const pairs=new Map();
  for(const a of leads){
   const available=solo?['']:door?r.cast:leads;
   const guests=available.filter(b=>canScene47(r,h,q,kind,a,b));
   if(guests.length)pairs.set(a,guests)
  }
  return pairs
 }
 const choose=(key,label,ids,value)=>`<label class="field">${esc(label)}<select name="${key}" data-change="visitForm47">${ids.map(id=>opt(id,getLabel(id),value)).join('')}</select></label>`;
 function entry({r,h,q},kind,a,b,reply){
  const door=door47.includes(kind),solo=kind==='return',knocking=kind==='knock';
  const pairs=cast(r,h,q,kind);
  if(!pairs.has(a))a=pairs.keys().next().value;
  const guest=pairs.get(a);
  let tip=door?'主人和来客需要在同一地点，且两人都能参与互动。':solo?'曾在这里住过的人可以回到开放房间。':'需要两位能进入房间、在同一地点且清醒的住户。';
  if(kind==='meal')tip+=' 两人都需要能进食。';
  if(kind==='talk'&&r.time%24>=5&&r.time%24<20)tip='夜谈时间为晚上八点至次日清晨五点。';
  const anchor=r.map?.places.find(p=>p.id===h.site);
  if(anchor)tip+=' 住宅地点为「'+anchor.name+'」。';
  const author=knocking?'应门人':door?'邀请人':kind==='wait'?'等候的人':solo?'重访的人':'发起人';
  const replyField=`<label class="field">敲门后<select name="reply">${[['auto','由角色决定'],['allow','同意进门'],['deny','婉拒来访']].map(([k,label])=>opt(k,label,reply)).join('')}</select></label>`;
  return `<p class="visitHere47">${I('roof47',17)}${esc(h.name)} · ${esc(q.name)}　${privacy47[q.privacy]}</p>
   <label class="field">情节<select name="kind" data-change="visitForm47">${Object.entries(labels).filter(([k])=>k!=='return'||h.past.length).map(([k,v])=>opt(k,v,kind)).join('')}</select></label>
   ${!guest?'':`<div class="${solo?'':'two'}">${choose('a',author,[...pairs.keys()],a)}${solo?'':choose('b',door?'来客':kind==='wait'?'归家的人':'一起参与',guest,b)}</div>${knocking?replyField:''}`}
   <p class="visitHint47" role="status">${esc(!guest?tip:door?'本次进门不会改变长期权限。若被婉拒，来客只记得门外的对话。':'按当前时间记入纪事，只有参与者会记得这次经历。')}</p>`
 }
 actions.visit47=rid=>{
  const ctx=locate(rid);if(!ctx)return;
  const {r,h,q}=ctx;
  if(shouldDecide(r))return toast('请先处理当前剧情抉择');
  const kind=Object.keys(labels).find(k=>cast(r,h,q,k).size)||'knock';
  show('来访与日常',`<form id="editor" data-room="${esc(rid)}">${entry(ctx,kind)}</form>`,
   btn('取消','close')+btn('开始演绎','visitPlay47','play','btn primary',rid,cast(r,h,q,kind).size?'':'disabled'),'medium visit47')
 };
 changes.visitForm47=el=>{
  const form=el.form,ctx=locate(form.dataset.room);if(!ctx)return;
  const {kind,a,b,reply}=Object.fromEntries(new FormData(form));
  const name=el.name;
  form.innerHTML=entry(ctx,kind,a,b,reply);
  $('[data-act="visitPlay47"]',modal).disabled=!form.elements.a;
  form.elements[name]?.focus({preventScroll:true})
 };
 actions.visitPlay47=rid=>{
  const ctx=locate(rid),data=formVals();if(!ctx||!data)return;
  const {r,h,q}=ctx,{a,b='',reply}=data;
  let kind=data.kind;
  if(!Object.hasOwn(labels,kind)||!canScene47(r,h,q,kind,a,b))return toast('暂时无法相遇，请检查地点、时间和房间权限');
  if(kind==='knock'&&(reply==='deny'||reply==='auto'&&!mayEnter47(h,q,b)&&trustOf(r,a,b)<55))kind='refuse';
  const scene=homeScene47(r,{home:h,room:q,kind,a,b});if(!scene)return;
  refresh46(r);
  show(scene.title,`<p class="visitHere47">${esc(atMinute(worldMinutes(scene)))}　${esc(visits47[kind])}</p><p class="visitProse47">${esc(scene.body)}</p><p class="visitHint47">已写入纪事和参与者的记忆。</p>`,btn('完成','close','check','btn primary'),'medium visit47')
 }
})();
