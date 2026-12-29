'use strict';
// View preferences are scoped to the actual room in this tab. Switching rooms,
// perspective or archive must not attach a previous room's filters to it.
const roomViews40=new WeakMap();
function roomState40(r){
 let v=roomViews40.get(r);
 if(!v||v.author!==isAuthor()){
  v={author:isAuthor(),expanded:new Map(),filtersOpen:false};
  roomViews40.set(r,v)
 }
 return v
}
function saveSection40(r){
 if(!['log','follow'].includes(footView))return;
 roomState40(r)[footView]={filters:{...footFilters},day:selectedDay,limit:eventLimit}
}
function restoreSection40(r,view,cid,place){
 const s=roomState40(r)[view];
 if(s&&!cid&&!place){
  footFilters={...s.filters};selectedDay=s.day;eventLimit=s.limit
 }else resetFootFilters(cid,place)
}
document.addEventListener('toggle',e=>{
 if(page!=='space'||!e.target.isConnected)return;
 const el=e.target,r=activeRoom();
 if(spaceSetup&&el.matches('.options40'))spaceSetup.optionsOpen=el.open;
 if(!r||spaceSetup||!el.matches('.roomScope40 details[data-log40]'))return;
 const v=roomState40(r),k=el.dataset.log40;
 if(k==='heart')v.heartOpen=el.open;
 else if(k==='archive')v.archiveOpen=el.open;
 else if(k==='finished41')deskView41(r).finished=el.open;
 else if(el.dataset.initial!==String(el.open))v.expanded.set(k,el.open)
},true);

function roomArt40(x){
 const key=x.map?.theme||x.template;
 return key?art(journeyArt[key]):x.venue==='own'?artSrc(w.cover):art(x.venue)
}
function roomCover40(f){
 const mapped=!!f.template,locked=w.spaces?.find(r=>r.id===f.id)?.map;
 const name=mapped?presetTitle(f.template):venues[f.venue].name;
 const text=locked?locked.places.length+' 处地点 · 可在地图中编辑路线':mapped?'角色会按作息出行，在不同地点相遇。':'角色留在同一地点，随时可以互动。';
 return `<section class="location40">
 <div class="cover40"><img src="${roomArt40(f)}" alt=""><div>
 <small>${I(mapped?'roam':'planet',16)}${mapped?'地图探索':'单场景'}</small>
 <h2>${esc(name)}</h2><p>${text}</p>
 ${locked?'':btn(mapped?'更换地图':'更换场景','locations40','swap','btn glass')}
 </div></div>
 ${locked?'':`<div class="mode40">${[['map','地图探索','roam'],['single','单场景','planet']].map(([k,label,icon])=>btn(label,'spatialMode',icon,'',k,'aria-pressed="'+((k==='map')===mapped)+'"')).join('')}</div>`}
 </section>`
}
actions.locations40=()=>{
 const f=spaceSetup;if(!f)return;
 const solo=Object.entries(venues).map(([k,v])=>
 `<button type="button" class="venue ${f.venue===k?'chosen':''}" data-act="venue" data-id="${k}" aria-pressed="${f.venue===k}">
 <img src="${k==='own'?artSrc(w.cover):art(k)}" alt=""><span>${v.name}</span>${f.venue===k?I('check',16):''}</button>`).join('');
 show(f.template?'选择地图':'选择场景',f.template?themeGrid(f.template,'spatialTheme'):`<div class="venuegrid">${solo}</div>`,btn('取消','close'),'wide landPicker')
};
actions.clock40=()=>{
 const r=activeRoom();if(!r)return;
 const wait=r.cast.length<2?'disabled':'';
 const times=[[10,'10 分钟'],[30,'30 分钟'],[60,'1 小时'],[720,'半天'],[1440,'1 天']];
 show('推进时间',`<p class="sub">${esc(r.name)}　·　${esc(atMinute(worldMinutes(r)))}</p>
 <div class="times40">${times.map(([n,t])=>btn(t,'step40','','btn',String(n),wait)).join('')}</div>
 <div class="worldtools">
 ${btn('下一件大事','step40','next','toolrow','beat',wait)}
 ${btn('时间跳跃','timeJump','calendar','toolrow','',wait)}
 ${btn('时间与暂停','clockOptions','sliders','toolrow')}
 </div><p class="sub">「下一件大事」最多推进三天。自动运行满 24 小时或离开空间时会暂停。</p>`,'','medium')
};
actions.step40=n=>{modal.close();if(n==='beat')actions.nextBeat();else actions.walkTime(n)};
function roomDate40(r){
 const i=roomDay(r),d=dateAt(i),night=r.time%24>=19||r.time%24<6;
 let detail='';
 for(let offset=0;offset<=3;offset++){
  const name=festivalsOn(i+offset)[0]?.name||knownBirthdays(r,i+offset).map(c=>c.name+'的生日')[0];
  if(!name)continue;
  detail=`<span class="occasion40">${I('spark',14)}${['今天','明天','后天','3 天后'][offset]} · ${esc(trim(name,18))}</span>`;break
 }
 return `<div class="date40">
 <button data-act="calendar" title="世界日历" aria-label="打开世界日历，${esc(dateLabel(i))}">${I('calendar',17)}${esc(dateLabel(i))}<time>${atMinute(worldMinutes(r)).slice(-5)}</time></button>
 <span>${I(night?'moon':'sun',16)}${esc([d.season,r.weather,d.weekday].join(' · '))}</span>${detail}</div>`
}
function mapSection40(r){
 if(r.map)return atlasView(r);
 return `<section class="panel empty mapEmpty40">${I('roam',34)}<h2>单场景 · ${esc(r.name)}</h2>
 <p>角色目前都在这里。${isAuthor()?'启用地图后，他们会按作息前往不同地点，已有的纪事与记忆会保留。':''}</p>
 ${isAuthor()?btn('启用地图','atlasStart40','plus','btn primary'):''}</section>`
}
actions.atlasStart40=()=>{if(isAuthor()&&!activeRoom()?.map)chooseAtlas(activeRoom())};
function eventOptions40(r){
 return isAuthor()?`<div class="formbar eventType types40"><b>普通事件</b><div class="row">${btn('托付秘密','confide','lock','link')}${ensembleButton(r)}${councilButton45(r)}</div></div>`:''
}
function roomSection40(r,view){
 if(view==='items'&&fullChronicle())return itemsPage47(r);
 if(view==='living'&&fullChronicle())return living46(r);
 if(view==='map')return mapSection40(r);
 if(view==='follow')return footFollow(r);
 if(view==='plans'&&fullChronicle())return `<section class="plans40 panel">${loomBoard40(r)}</section>`;
 return roomLog(r)
}
