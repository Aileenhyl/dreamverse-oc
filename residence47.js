'use strict';
const residence47=(()=>{
 Object.assign(paths,{
  roof47:'<path d="M2.5 11.5 12 3l9.5 8.5M5 10v10h14V10m-9 10v-5a2 2 0 0 1 4 0v5M15 5h3V8"/>',
  lounge47:'<path d="M5 10V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 17v2m18-2v2M2 12a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z"/>',
  bed47:'<path d="M3 18V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v11M3 11h18a1 1 0 0 1 1 1v4H2v-4a1 1 0 0 1 1-1Zm3 0V9a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2m2 0V9a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/>',
  study47:'<path d="M3 4h5v16H3zm5 2h5v14H8zm6 1 4-1 3 13-4 1zM5 8h1m4 8h1"/>',
  kitchen47:'<path d="M5 10h14v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zm0 3H2m17 0h3M7 7h10M8 5 7 3m5 2V2m4 3 1-2"/>',
  yard47:'<path d="M3 20h18M9 20v-9l-2-2m2 5 2-2m8 8v-4m0 1a3 3 0 1 0-3-3 3 3 0 0 0 3 3Zm-7-1a4 4 0 0 0 1.6-7.7 4.7 4.7 0 0 0-9.2 0A4 4 0 0 0 6 16"/>',
  dining47:'<circle cx="12" cy="12" r="5"/><path d="M3 4v5a1 1 0 0 0 2 0V4m-1 6v10m16 0V4c-2 1-2 5-2 8h2"/>',
  bath47:'<path d="M2 12h20m-2 0v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-2m3 7-1 2m11-2 1 2M6 12V5a2 2 0 1 1 4 0M8 6h4"/>',
  balcony47:'<path d="M3 13h18M2 20h20m-18 0v-7m4 7v-7m4 7v-7m4 7v-7m4 7v-7M6 9a6 6 0 0 1 12 0m-6-6v6"/>',
  atelier47:'<path d="m4 20 10-10m2-2 1 1a4 4 0 0 0 4-5l-3 3-2-2 3-3a4 4 0 0 0-5 5Zm-3 7 6 6m-9-11L4 3 2 5l6 6"/>',
  door47:'<path d="M3 21h18M5 21V4h12v17m-11 0L13 19V2L6 4M10 12v1"/>',
  housePin47:'<path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>'
 });
 const icon=kind=>({客厅:'lounge47',卧室:'bed47',书房:'study47',厨房:'kitchen47',庭院:'yard47',餐厅:'dining47',浴室:'bath47',露台:'balcony47',工坊:'atelier47'})[kind]||'door47';
 const opening=`<svg class="resArch47" aria-hidden="true" viewBox="0 0 246 146">
  <defs>
   <linearGradient id="resNight47" x2="0" y2="1"><stop stop-color="#7061ba" stop-opacity=".44"/><stop offset="1" stop-color="#43376f" stop-opacity=".12"/></linearGradient>
   <radialGradient id="resGlow47"><stop stop-color="#ffc16c" stop-opacity=".24"/><stop offset="1" stop-color="#f3aa61" stop-opacity="0"/></radialGradient>
  </defs>
  <path d="M47 122V88a76 76 0 1 1 152 0v34Z" fill="url(#resNight47)" stroke="#b7a1ef" stroke-opacity=".32"/>
  <path d="M41 88a82 82 0 0 1 164 0" stroke="#b7a1ef" stroke-opacity=".35" stroke-dasharray="2 4" fill="none"/>
  <path d="M41 119v-29m164 29v-29" stroke="#b7a1ef" stroke-opacity=".32"/>
  <path fill="#f7dbad" d="M145 25a15 15 0 1 1-19 23 17 17 0 0 0 19-23M85 41l1.8 5 5 2-5 1.6-1.8 5-2-5-5-1.6 5-2Zm90 18 1 3 3 1-3 .9-1 3-1-3-3-.9 3-1Z"/>
  <g fill="#dcccff"><circle cx="114" cy="32" r="1"/><circle cx="188" cy="81" r="1.4"/><circle cx="61" cy="79" r="1"/><circle cx="71" cy="65" r="1"/><circle cx="165" cy="48" r="1.2"/><circle cx="97" cy="36" r="1.2"/></g>
  <path d="m20 122 7-16-5 2 6-15-4 2 8-21 8 21-4-2 6 15-5-2 8 16m148 0 8-21-4 1 6-15-3 2 7-20 8 20-3-2 6 15-4-1 9 21" fill="#423d68"/>
  <path fill="#2f2a51" d="m75 122 13-30 32-35 27 27h27v38Zm-51 0 51-31 21 18 24-9 18 2 34-15 52 35"/>
  <g stroke="#b7a1ef" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" fill="#262344">
   <path d="M122 77V60h-9v17m12 3h36l19 18h-54m0 0h47v24h-48M82 86l25-26 25 26v36H82Z"/>
   <path d="m73 90 34-36 34 36-4 4-30-31-30 31Z" fill="#483e7e"/>
   <path d="M34 122h174m-190 0h9m189 0h12M69 128h108m-72 6h36" fill="none" opacity=".6"/>
  </g>
  <ellipse fill="url(#resGlow47)" cx="109" cy="111" rx="46" ry="30"/>
  <g fill="#ffda9c"><path d="M100 122v-17a7 7 0 0 1 14 0v17Z"/><circle cx="107" cy="84" r="5"/><path d="M143 104h8v9h-8Zm14 0h8v9h-8Z"/></g>
  <path d="M107 79v10m-5-5h10m31 24h22m-18-4v9m14-9v9m-54-15v24" fill="none" stroke="#49345e"/>
 </svg>`;
 const active=()=>{
  const r=activeRoom();
  return r&&canHome47(r)?r:null
 };
 const current=(r,id)=>home47(r,id||ui47(r).house);
 const cash=(r,n)=>esc(money46(r,n));
 const cost=(r,h)=>h.price?modes47[h.mode]+' · '+cash(r,h.price)+(h.mode==='rent'?' / 天':''):'自建 · 免费';
 const label=(h,id)=>h.mode==='rent'&&h.owner===id?'承租人':h.owner===id?'屋主':'';
 const castOf=(r,h)=>[...new Set([...r.cast,...(h?.members||[]).map(m=>m.id)])].filter(who);
 const fresh=(r,h)=>castOf(r,h).filter(id=>{
  const old=dwelling47(r,id);
  return !old||old.id===h?.id||old.owner!==id
 });
 function residents(r,h){
  if(!h.members.length)return '<p class="resHint47">这里还没有住户。打开「管理住宅」安排入住。</p>';
  return h.members.map(m=>{
   const owner=label(h,m.id);
   return `<div>${ava(who(m.id))}<span><b>${esc(getLabel(m.id))}</b>
    <small>${esc(owner||m.relation||'同住')}${!r.cast.includes(m.id)?' · 离场':''}</small></span></div>`
  }).join('')
 }
 function roomPlan(h,selected,placed){
  const rooms=h.rooms.map(q=>{
   const count=placed.get(q.id)?.length||0,colour=roomKinds47.indexOf(q.kind)%4;
   return `<button type="button" class="resTile47 toneR47-${colour}" data-act="resPick47" data-id="${esc(q.id)}"
    aria-label="查看房间「${esc(q.name)}」" aria-pressed="${selected.id===q.id}">
    <span class="resTileArt47">${I(icon(q.kind),23)}</span><span class="resCaption47"><b>${esc(q.name)}</b>
    <small>${esc(privacy47[q.privacy])}${count?' · '+count+' 件':''}</small></span></button>`
  }).join('');
  return `<div class="resPlan47">
   <div class="resRow47"><h3>房间 <small>${h.rooms.length}</small></h3>${btn('添加房间','resRoom47','plus','link')}</div>
   <div class="resGrid47" role="group" aria-label="选择房间">${rooms}</div></div>`
 }
 function focused(r,h,q,items){
  const host=q.host||h.owner;
  const door=q.privacy==='open'?'所有人都可以直接进入。':q.privacy==='family'?'住户可以直接进入。':'来访前需先敲门。';
  const exceptions=q.privacy!=='open'&&q.allowed.length?q.allowed.map(id=>esc(getLabel(id))).join('、'):'';
  const contents=items.map(x=>`<li>${I(decorIcon47(x),16)}<span>${esc(x.name)}</span>${x.spot47?'<small>'+esc(x.spot47)+'</small>':''}</li>`).join('');
  return `<div class="resFocus47" aria-live="polite">
   <div class="resRow47"><h3>${I(icon(q.kind),21)}${esc(q.name)}${q.kind===q.name?'':'<small>'+esc(q.kind)+'</small>'}</h3>
    ${btn('房间设置','resRoom47','settings','link',q.id)}</div>
   <div class="resDoor47"><span>${I('door47',17)}${host?'房间主人 · '+esc(getLabel(host)):'暂未指定主人'}</span>
    <p>${door}${exceptions?'也允许 '+exceptions+' 直接进入。':''}</p>
   </div>
   ${contents?'<ul class="resContents47">'+contents+'</ul>':'<p class="resNone47">还没有摆放家具和物品</p>'}
   <div class="resActs47">${btn('布置房间','furniture47','sofa47','btn soft',q.id)}${btn('来访与日常','visit47','users','btn primary',q.id)}</div>
  </div>`
 }
 function view(r){
  if(!canHome47(r))return '';
  const houses=homes47(r),v=ui47(r),h=current(r);
  const add=btn('新建住宅','resEdit47','plus','btn '+(h?'soft':'primary'));
  if(!h)return `<section class="residence47 resEmpty47">${opening}<h2>给角色安一个家</h2>
   <p>安排住户和房间，让他们在同一屋檐下相遇。${r.econ46?'可以自建、买房或租住。':'现在就能免费自建，开启收支后还可以购房或租住。'}</p>${add}</section>`;
  const q=h.rooms.find(o=>o.id===v.room)||h.rooms[0];
  const site=r.map?.places.find(p=>p.id===h.site);
  const selector=houses.length>1?`<select aria-label="切换住宅" data-change="resSelect47">${houses.map(o=>opt(o.id,o.name,h.id)).join('')}</select>`:`<h2>${esc(h.name)}</h2>`;
  const placed=new Map();
  for(const x of itemList(r))if(x.room47){
   if(!placed.has(x.room47))placed.set(x.room47,[]);
   placed.get(x.room47).push(x)
  }
  const debt=h.debt?`<div class="resDebt47">${I('info',17)}<span>待补房租 ${cash(r,h.debt)}</span>${btn('补交房租','resDebt47','','btn soft',h.id)}</div>`:'';
  return `<section class="residence47">
   <div class="resHeader47"><div class="resTitle47">${I('roof47',24)}${selector}</div>
    <div>${btn('管理住宅','resEdit47','edit','link',h.id)}${add}</div>
   </div>
   <div class="resMeta47"><span>${cost(r,h)}</span>
    ${r.map?'<span>'+I('housePin47',15)+esc(site?.name||'未绑定地点')+'</span>':''}
    <span>${h.auto?'自主日常已开启':'自主日常已关闭'}</span></div>
   ${debt}
   <div class="resMembers47">${residents(r,h)}</div>
   <div class="resRooms47">${roomPlan(h,q,placed)}${focused(r,h,q,placed.get(q.id)||[])}</div>
   ${homeHistory47(r,h)}
  </section>`
 }
 changes.resSelect47=el=>{
  const r=active();
  if(r&&home47(r,el.value)){
   select47(r,el.value);
   $('[data-change=resSelect47]')?.focus?.({preventScroll:true})
  }
 };
 actions.resPick47=id=>{
  const r=active(),h=r&&current(r);
  if(h?.rooms.some(q=>q.id===id)){
   select47(r,h.id,id);
   $('.resTile47[aria-pressed=true]')?.focus?.({preventScroll:true})
  }
 };
 actions.resDebt47=id=>{
  const r=active(),h=r&&home47(r,id);
  if(!h?.debt)return;
  const a=account46(r,h.owner);
  if(!a)return toast('请先在「管理住宅」里指定承租人');
  const n=Math.min(a.balance,h.debt,cap46);
  if(!n)return toast('余额不足，暂时无法补交');
  confirmDo('补交房租？',getLabel(h.owner)+'将为「'+h.name+'」支付 '+money46(r,n)+'，余额将变为 '+money46(r,a.balance-n)+'。'+(n<h.debt?'剩余欠租 '+money46(r,h.debt-n)+'。':'本次可以结清欠租。'),()=>{
   if(active()!==r||h!==home47(r,id)||a.id!==h.owner||n!==Math.min(account46(r,a.id)?.balance,h.debt,cap46))return toast('账目已变，请重新确认');
   finishHome47(r,payDebt47(r,id))
  },'确认补交')
 };

 // The owner is always a resident. Other residents may be in the cast or
 // temporarily away, and can be moved between homes without losing a role.
 const hint=text=>'<p class="resHint47">'+text+'</p>';
 const options=(pairs,value)=>pairs.map(([k,v])=>opt(k,v,value)).join('');
 const select=(name,text,body,attrs='')=>`<label class="field">${esc(text)}<select name="${name}" ${attrs}>${body}</select></label>`;
 const chargeLabel=(r,k)=>({built:'建造费',buy:'购房款',rent:'每日房租'})[k]+'（'+(r.econ46?.unit||'免费')+'）';
 function residentsEditor(r,h,owner){
  const current=new Map(h?.members.map(m=>[m.id,m]));
  const members=castOf(r,h).map(id=>{
   const o=dwelling47(r,id),prior=o&&o!==h?o:null;
   const me=current.get(id),isOwner=owner===id,blocked=prior?.owner===id;
   const info=blocked?'「'+prior.name+'」负责人，需先转交或移除原住宅':prior?'从「'+prior.name+'」搬入':!r.cast.includes(id)?'暂时离场':'';
   const linked=!!me||isOwner;
   return `<div class="resOccupant47" data-occupant="${esc(id)}" ${isOwner?'data-primary':''}>
    <label>${ava(who(id))}<span><b>${esc(getLabel(id))}</b>${info?'<small>'+esc(info)+'</small>':''}</span>
     <input type="checkbox" aria-label="${esc('住户 '+getLabel(id))}" name="join_${esc(id)}" ${linked?'checked':''} ${isOwner||blocked?'disabled':''} data-user="${me?'1':'0'}" data-change="resCheck47">
    </label>
    <input class="textin" list="resRoles47" maxlength="16" name="role_${esc(id)}" aria-label="${esc(getLabel(id)+'的同住关系')}" placeholder="同住关系" value="${esc(me?.relation||'')}" ${linked&&!isOwner?'':'hidden'}>
    <small ${isOwner?'':'hidden'}>负责人</small>
   </div>`
  }).join('');
  return `<div class="resGroup47"><h3>选择住户</h3>
   ${hint('勾选后可以填写同住关系，如家人、室友、师徒。每人仅在一处居住，搬入后会离开原住宅。')}
   ${choiceList('resRoles47',['室友','家人','伴侣','师徒','朋友','同门','同事','同学'])}
   <div class="resJoin47">${members}</div></div>`
 }
 function resRole(row,owner){
  const input=$('input[type=checkbox]',row),primary=row.dataset.occupant===owner;
  if(primary||row.hasAttribute('data-primary')){
   row.toggleAttribute('data-primary',primary);
   input.disabled=primary;
   input.checked=primary||input.dataset.user==='1'
  }
  $('input.textin',row).hidden=primary||!input.checked;
  $(':scope > small',row).hidden=!primary
 }
 changes.resCheck47=el=>{
  el.dataset.user=el.checked?'1':'0';
  resRole(el.closest('.resOccupant47'),el.form.elements.owner.value)
 };
 function budget(r,owner,mode,price){
  if(!r.econ46)return '当前可免费自建住宅。「开启收支」后可购房或租住。';
  const row=account46(r,owner),note=mode==='rent'?'立即支付首日房租。今后每天零点扣租，欠租需另行补交。承租人离场或暂停结算时不扣租。':
   mode==='built'?'建造费可设为 0，费用仅在建成时扣除。':'房款由屋主一次付清。';
  if(!row||!Number.isSafeInteger(price)||price<0)return note;
  const after=row.balance-price;
  return note+`<span class="resPayment47">${esc(getLabel(owner))} · 余额 ${cash(r,row.balance)} <b class="${after<0?'purseLess46':''}">${after<0?'还差 '+cash(r,-after):'支付后 '+cash(r,after)}</b></span>`
 }
 function quote(form){
  const r=active(),out=$('#resBudget47',form);if(!r||!out)return;
  const {mode,owner,price}=form.elements;
  const n=Number(price.value);
  out.innerHTML=budget(r,owner.value,mode.value,n);
  $('#resCostLabel47',form).textContent=chargeLabel(r,mode.value);
  price.min=mode.value==='built'?'0':'1'
 }
 changes.resOwner47=el=>{
  for(const row of $$('.resOccupant47',el.form))resRole(row,el.value);
  quote(el.form)
 };
 changes.resMode47=el=>{
  const price=el.form.elements.price;
  price.dataset[el.dataset.prev]=price.value;
  price.value=price.dataset[el.value]??({built:'0',rent:'5',buy:'100'})[el.value];
  el.dataset.prev=el.value;
  quote(el.form)
 };
 inputs.resPrice47=el=>quote(el.form);
 function costEditor(r,owner){
  const modes=Object.entries(modes47).map(([k,s])=>`<option value="${k}" ${!r.econ46&&k!=='built'?'disabled':''}>${s}</option>`).join('');
  return `<div class="two">
   ${select('mode','取得方式',modes,'data-change="resMode47" data-prev="built"')}
   <label class="field"><span id="resCostLabel47">${esc(chargeLabel(r,'built'))}</span>
    <input type="number" name="price" inputmode="numeric" min="0" max="9999999" step="1" required value="0" data-input="resPrice47" ${r.econ46?'':'readonly'}></label></div>
   <div class="resBill47" id="resBudget47" aria-live="polite">${budget(r,owner,'built',0)}</div>`
 }
 const layouts=[['small','小居 · 客厅、卧室'],['standard','日常 · 客厅、卧室、厨房、书房'],['yard','庭院 · 在日常户型上增设庭院和餐厅']];
 actions.resEdit47=(id='')=>{
  const r=active();if(!r)return;
  const h=id?home47(r,id):null;
  if(id&&!h)return toast('这处住宅已经移除');
  const ids=fresh(r,h);
  if(!ids.length&&!h)return toast(r.cast.length?'每人只能负责一处住宅。请先转交现有住宅，或让新角色进入空间。':'请先让角色进入空间');
  const owner=h&&ids.includes(h.owner)?h.owner:ids.find(i=>!dwelling47(r,i))||ids[0]||'';
  const ownerSelect=ids.length?select('owner','住宅负责人',personOpts(ids,owner),'data-change="resOwner47"'):'<p class="resHint47">暂时没有可担任负责人的角色。</p>';
  const site=h?.site||'';
  const siteSelect=r.map?select('site','住宅地点',opt('','不绑定地点',site)+r.map.places.map(p=>opt(p.id,p.name,site)).join(''))+hint('绑定后，角色要到达这里才能互动。未绑定时，双方在地图上的同一地点即可互动。'):'';
  const fixed=h?`<p class="resBill47">${cost(r,h)}${h.mode==='rent'?'，由承租人支付。'+(h.debt?'尚欠 '+cash(r,h.debt)+'。':''):'。'}取得方式和金额已固定。</p>`:'';
  const price=h?fixed:costEditor(r,owner);
  const name=field('住宅名称 *','name',h||{},'如 月桂小筑',0,32,'required');
  const layout=h?'':select('layout','初始户型',options(layouts,'standard'));
  const del=h?ib(h.mode==='rent'?'退租':'移除住宅','resRemove47','trash',h.id,'iconbtn erase'):'';
  show(h?'管理住宅':'新建住宅',`<form id="editor">
    <div class="two resName47">${name}${ownerSelect}</div>
    ${price}${layout}${siteSelect}
    <label class="checkline"><input type="checkbox" name="auto" ${h&&!h.auto?'':'checked'}>允许住户自行触发日常互动</label>
    ${residentsEditor(r,h,owner)}
   </form>`,del+'<div class="spacer"></div>'+btn('取消','close')+btn(h?'保存住宅':'确认新建','resSave47','check','btn primary',id,ids.length?'':'disabled'),'medium resDialog47')
 };
 actions.resSave47=(id='')=>{
  const r=active();if(!r)return;
  const h=id?home47(r,id):null;if(id&&!h)return;
  const f=formVals();if(!f)return;
  const members=castOf(r,h).filter(x=>x===f.owner||f['join_'+x]).map(x=>({id:x,relation:f['role_'+x]||'同住'}));
  const data={name:f.name,owner:f.owner,mode:h?.mode||f.mode,price:h?.price??Number(f.price),site:f.site||'',layout:f.layout||'standard',auto:!!f.auto,members};
  finishHome47(r,saveHome47(r,id,data))
 };
 actions.resRemove47=id=>{
  const r=active(),h=r&&home47(r,id);if(!h)return;
  const end=h.mode==='rent'?'退租':'移除住宅';
  confirmDo(end+'？','「'+h.name+'」的住户都将搬离，摆放的物品会收回。已付费用不会退回，过往纪事仍会保留。',()=>{
   if(active()===r&&home47(r,id)===h)finishHome47(r,removeHome47(r,id))
  },'确认'+end)
 };

 const rule={
  open:'所有人都可以直接进入。',
  family:'住户可直接进入，其他人需要敲门或等候邀请。',
  ask:'除房间主人和指定角色，其他人都需要敲门或等候邀请。'
 };
 function roomHelper(form){
  const privacy=form.elements.privacy.value,host=form.elements.host.value||form.dataset.primary;
  $('#resRule47',form).textContent=rule[privacy];
  const allow=$('#resAllow47',form);
  allow.hidden=privacy==='open';
  let enabled=0;
  for(const row of $$('[data-guest]',allow)){
   row.hidden=row.dataset.guest===host||privacy==='family'&&row.hasAttribute('data-resident');
   row.querySelector('input').disabled=row.hidden||allow.hidden;
   if(!row.hidden)enabled++
  }
  $('.resNoGuest47',allow).hidden=!!enabled
 }
 changes.resRule47=el=>roomHelper(el.form);
 function roomName(h,kind){
  const used=new Set(h.rooms.map(q=>q.name));
  let name=kind,i=1;
  while(used.has(name))name=kind+' '+(++i);
  return name
 }
 changes.resKind47=el=>{
  const form=el.form,name=form.elements.namedItem('name');
  const r=active(),h=r&&current(r);if(!h)return;
  const suggested=roomName(h,el.value);
  if(!name.value||name.value===el.dataset.last)name.value=suggested;
  el.dataset.last=suggested;
  if(!form.dataset.editing){
   form.elements.privacy.value=['卧室','浴室'].includes(el.value)?'ask':el.value==='庭院'?'open':'family';
   roomHelper(form)
  }
 };
 function allowed(r,h,q){
  const ids=[...new Set([...castOf(r,h),...q.allowed.filter(who)])],members=h.members.map(m=>m.id);
  const host=q.host||h.owner;
  const guests=ids.filter(id=>id!==host&&(q.privacy!=='family'||!members.includes(id)));
  const checks=ids.map(id=>{
   const hidden=!guests.includes(id),disabled=hidden||q.privacy==='open';
   return `<label class="resGuest47" data-guest="${esc(id)}" ${members.includes(id)?'data-resident':''} ${hidden?'hidden':''}>
   <input type="checkbox" name="allow_${esc(id)}" ${disabled?'disabled':''} ${q.allowed.includes(id)?'checked':''}>${ava(who(id))}<span>${esc(getLabel(id))}</span></label>`
  }).join('');
  return `<div class="resGroup47" id="resAllow47" ${q.privacy==='open'?'hidden':''}><h3>额外允许直接进入</h3>
   <div class="resGuestGrid47">${checks}</div><p class="resHint47 resNoGuest47" ${guests.length?'hidden':''}>没有其他可选的角色</p></div>`
 }
 actions.resRoom47=(id='')=>{
  const r=active(),h=r&&current(r);if(!h)return;
  const kind=roomKinds47.find(k=>!h.rooms.some(q=>q.kind===k))||'其他';
  const q=id?h.rooms.find(x=>x.id===id):{kind,name:roomName(h,kind),host:'',privacy:['卧室','浴室'].includes(kind)?'ask':kind==='庭院'?'open':'family',allowed:[]};
  if(!q)return;
  const members=h.members.map(m=>m.id).filter(who);
  const attrs='data-change="resRule47"';
  const host=opt('',h.owner?'跟随住宅负责人 · '+getLabel(h.owner):'未指定',q.host)+personOpts(members,q.host);
  const del=id&&h.rooms.length>1?ib('移除房间','resRemoveRoom47','trash',id,'iconbtn erase'):'';
  const attr='data-home="'+esc(h.id)+'"';
  show(id?'房间设置':'添加房间',`<form id="editor" data-primary="${esc(h.owner)}" data-editing="${esc(id)}">
   <div class="two">${field('房间名称 *','name',q,'如 朝南卧室',0,20,'required')}
    ${select('kind','房间类型',opts(roomKinds47,q.kind),'data-change="resKind47" data-last="'+esc(id?q.kind:q.name)+'"')}</div>
   ${select('host','房间主人',host,attrs)}
   ${select('privacy','进入权限',options(Object.entries(privacy47),q.privacy),attrs)}
   <p class="resHint47" id="resRule47">${rule[q.privacy]}</p>${allowed(r,h,q)}
   </form>`,del+'<div class="spacer"></div>'+btn('取消','close')+btn(id?'保存设置':'确认添加','resSaveRoom47','check','btn primary',id,attr),'medium resDialog47')
 };
 actions.resSaveRoom47=(id,el)=>{
  const r=active(),h=r&&current(r);if(!h||h.id!==el.dataset.home)return;
  const q=id&&h.rooms.find(o=>o.id===id);
  if(id&&!q)return;
  const f=formVals();if(!f)return;
  const ids=[...new Set([...castOf(r,h),...(q?.allowed||[])])];
  const allowed=f.privacy==='open'?[]:ids.filter(cid=>f['allow_'+cid]&&who(cid));
  finishHome47(r,saveRoom47(r,h.id,id,{name:f.name,kind:f.kind,host:f.host,privacy:f.privacy,allowed}))
 };
 actions.resRemoveRoom47=id=>{
  const r=active(),h=r&&current(r),q=h?.rooms.find(room=>room.id===id);
  if(!q||h.rooms.length<2)return;
  confirmDo('移除房间？','「'+q.name+'」里摆放的物品会收回，已经发生的纪事将保留。',()=>{
   if(active()===r&&current(r)===h)finishHome47(r,removeRoom47(r,h.id,id))
  },'确认移除')
 };
 return Object.assign(view,{icon})
})();
