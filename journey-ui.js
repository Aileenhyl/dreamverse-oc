'use strict';
Object.assign(paths,{
 roam:'<path d="m2 5 6-3 8 3 6-3v17l-6 3-8-3-6 3zM8 2v17M16 5v17"/>',
 trail:'<circle cx="12" cy="12" r="8"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4zM12 1v3M12 20v3M1 12h3M20 12h3"/>'
});
let footView='';
const preferredMap=()=>({modern:'city',eastern:'east',sky:'fantasy',cyber:'future'}[w.theme]||'campus');
const presetTitle=k=>k==='blank'?'新地图':mapThemes[k];
function suggestedName(name){
 let n=2,next=name;
 while(w.spaces?.some(r=>r.name===next))next=name+' '+n++;
 return next
}
function defaultSpace(){
 const template=preferredMap();
 return {...buildSetup(),name:suggestedName(presetTitle(template)),template}
}
function currentFootView(r){
 if(!['log','follow','map','plans','living'].includes(footView)||['living','plans'].includes(footView)&&!isAuthor()){
  footView='log';restoreSection40(r,'log')
 }
 return footView
}
function setFootView(view,cid='',placeId=''){
 const r=activeRoom();if(!r||['living','plans','items'].includes(view)&&!isAuthor())return;
 if(view==='items'){ui46(r).tab='items';view='living'}
 if(view===footView&&!cid&&!placeId){render();return}
 pauseClock(false);
 saveSection40(r);
 if(view==='map'&&placeId)atlasFocus(r,placeId);
 restoreSection40(r,view,cid,placeId);footView=view;
 render()
}
actions.journeyTab=v=>setFootView(v);
const journeyArt={city:'modern',campus:'gallery',east:'eastern',fantasy:'sky',waste:'cyber',future:'cyber',palace:'inn',island:'cafe',blank:'diary'};
function themeGrid(selected,act){
 return `<div class="walkGrid">${Object.entries(mapThemes).map(([key,name])=>{
 const pick=key===selected,spots=atlasSeeds[key],detail=spots?[spots[0][0],spots[3][0],spots[7][0]].join(' · '):'从一个起点开始，自由连接地点';
 return `<button type="button" data-act="${act}" data-id="${key}" class="walkPreset ${key}${pick?' picked':''}" aria-pressed="${pick}"><img src="${art(journeyArt[key])}" alt=""><div><b>${name}</b><span>${esc(detail)}</span></div>${pick?I('check',18):''}</button>`
 }).join('')}</div>`
}
function chooseAtlas(r,k=preferredMap()){
 show('为「'+r.name+'」启用地图',`<p class="sub">已有纪事和记忆会保留。角色从同一个起点出发，之后按各自的作息前往不同地点。每张地图都可以编辑。</p>
 <div id="atlasChoices">${themeGrid(k,'chooseLand')}</div>
 <p class="sub">这会将当前空间升级为地图模式。也可以另建一个独立空间，保留当前的单场景。</p>`,btn('取消','close')+btn('启用地图','openLand','roam','btn primary',k),'wide landPicker')
}
actions.chooseLand=k=>{
 $('#atlasChoices').innerHTML=themeGrid(k,'chooseLand');
 $('[data-act="openLand"]',modal).dataset.id=k
};
actions.openLand=k=>{
 const r=activeRoom();if(!isAuthor()||r.map||!Object.hasOwn(mapThemes,k))return;
 r.map=makeAtlas(k,r.name);ensureLife(r);modal.close();save();setFootView('map');toast('已启用地图 · 原有纪事和角色记忆已保留')
};
actions.spatialMode=key=>{
 if((key==='map')!==!!spaceSetup.template)actions.spatialTheme(key==='single'?'':preferredMap())
};
actions.spatialTheme=k=>{
 const f=spaceSetup,old=f.template?presetTitle(f.template):venues[f.venue].name;
 if(!f.name||f.name===old||!f.id&&f.name===suggestedName(old))f.name=suggestedName(k?presetTitle(k):venues[f.venue].name);
 f.template=k;modal.close();render()
};
function journeyControls(r){
 const off=r.cast.length<2?'disabled':'';
 const play=clockTimer?'暂停':'自动运行';
 return `<div class="group40">
 ${btn(play,'run',clockTimer?'pause':'run','auto40','',off)}
 ${btn(speed+'×','simSpeed','','rate40','','title="切换运行速度" aria-label="切换运行速度，当前 '+speed+' 倍"')}</div>
 <div class="group40">${btn('推进 1 小时','walkTime','clock','advance40','60',off)}
 ${ib('更多时间选项','clock40','down','','moreTime40')}</div>`
}
function journeyHeader(r,view){
 const selector=[['log','纪事','book'],['follow','角色','users'],['map','地图','roam']];
 if(isAuthor())selector.push(['living','生活','life46'],['plans','未完的事','weave']);
 const pending=isAuthor()&&view!=='follow'&&waitingLine(r);
 return `<div class="banner40">
 <img class="scenery40" src="${roomArt40(r)}" alt="">
 <div class="top40"><h1><button type="button" title="切换或新建空间" data-act="rooms"><span>${esc(r.name)}</span>${I('down',20)}</button></h1>
 <div class="actions40">${btn('扮演','choose39','moon','btn glass')}${ib('调整空间','setupRoom','sliders',r.id,'btn glass adjust40')}</div></div>
 ${roomDate40(r)}
 <div class="bottom40"><div class="roomclock"><p>${clockTimer?'自动运行中 · 每 '+(6/speed)+' 秒推进 1 小时':'时间已暂停'}　·　${r.cast.length} 人在场</p></div>
 <div id="simControls">${controlButtons(r)}</div></div>
 </div>
 <div id="walkViews" role="group" aria-label="空间内容">${selector.map(([key,name,icon])=>btn(name,'journeyTab',icon,'section40'+(key==='plans'&&pending?' pending40':''),key,'aria-pressed="'+(view===key)+'"')).join('')}</div>
 ${r.cast.length<2?'<p class="errorinfo">当前不足两人。请在「调整空间」中添加角色后继续。</p>':''}`
}
function meetOptions(r,ids,chosen,withId=''){
 if(!r.map)return personOpts(ids,chosen);
 const list=ids.map(id=>{
  const p=getPerson(r,id),name=siteFor(r,id)?.name||'途中';
  const disabled=!canJoin(r,id)||withId&&!canMeet(r,withId,id);
  return `<option value="${id}" ${!disabled&&chosen===id?'selected':''} ${disabled?'disabled':''}>${esc(getLabel(id)+' · '+name+(p.asleep?'（睡眠）':''))}</option>`
 });
 return list.join('')
}
function mapPairFields(r,site,a='',b=''){
 const ids=onSite(r,site);
 const options=val=>'<option value="">随机</option>'+personOpts(ids,val);
 return `<div class="two"><label class="field">发起角色<select name="a">${options(a)}</select></label><label class="field">互动对象<select name="b">${options(b)}</select></label></div>`
}
function mapIntervention(r){
 const groups=availableGroups(r),sites=groups.map(g=>siteFor(r,g[0]));
 if(!groups.length)return show('投放事件',`<p class="sub">目前没有两位清醒的角色在同一地点。可以先在地图里安排他们碰面，或让时间继续向前。</p>`,btn('知道了','close'),'medium');
 const site=sites.find(x=>x.id===atlasState(r).focus)?.id||sites[0].id;
 const heading=eventOptions40(r);
 show(isAuthor()?'投放事件':'投放公开事件',`<form id="editor">${heading}
 <label class="field">发生地点<select name="site" data-change="stageSite">${sites.map((p,i)=>opt(p.id,p.name+' · '+groups[i].length+' 人可互动',site)).join('')}</select></label>
 <div id="onSitePair">${mapPairFields(r,site)}</div>
 <div class="two"><label class="field">事件类型<select name="tag">${tagList.map((v,i)=>opt(v,tags[i])).join('')}</select></label><label class="field">天气<select name="weather">${opts(weatherTypes,r.weather)}</select></label></div>
 ${isAuthor()?`<label class="field">谁会知道？<select data-change="stageHear" name="visibility"><option value="pair">两人亲历 · 之后可以转述</option><option value="all">公开 · 此刻在此地的清醒角色</option><option value="spill">隔墙有耳 · 邻近地点听到片段</option><option value="sealed">约定保密 · 仅限两人</option></select></label>`:'<input type="hidden" name="visibility" value="all">'}
 <div class="formbar"><label for="incidentInput">发生了什么？</label>${btn('随机灵感','eventIdea','dice','link')}</div>
 <textarea name="text" id="incidentInput" rows="3" maxlength="500" required placeholder="例如，窗外忽然传来急促的敲门声。"></textarea>
 ${isAuthor()?`<div id="falseVersion">${field('别人可能听成什么？（可选）','alternative',{},'例如，有人在门口留下了一封告白信。',2,240)}</div>
 <div id="spillFields" hidden>${field('传到附近的半句话','spill',{},'例如，别让他知道',0,45)}<p class="sub" id="earHint"></p></div>`:'<p class="sub">只有当前在这个地点的清醒角色会知道这件事。</p>'}</form>`,btn('取消','close')+btn('投放并推进 1 小时','triggerEvent','wand','btn primary'))
}
changes.stageSite=e=>{$('#onSitePair').innerHTML=mapPairFields(activeRoom(),e.value);changes.stageHear()};
changes.stageHear=()=>{
 if(!isAuthor())return;
 const f=$('#editor').elements,spill=f.visibility.value==='spill';
 $('#falseVersion').hidden=f.visibility.value!=='pair';$('#spillFields').hidden=!spill;
 if(spill){
  const ids=nearbyListeners(activeRoom(),f.site.value);
  $('#earHint').textContent=ids.length?'相邻地点中有 '+ids.length+' 位可能听见，随机一人会记住这半句。':'相邻的 20 分钟路程内暂时没有清醒的角色。'
 }
};
function restoreMapForm(d){
 const f=$('#editor').elements;f.site.value=d.site;changes.stageSite(f.site);f.a.value=d.a;f.b.value=d.b
}
function checkMapEvent(r,f){
 if(!availableCast(r,f).length){toast('请选择同一地点的两位角色');return false}
 if(f.visibility==='spill'){
  if(!f.spill||!nearbyListeners(r,f.site).length){toast('请填写片段，并确认邻近地点有人能听见。');return false}
 }else delete f.spill;
 if(f.visibility!=='pair')delete f.alternative;
 return true
}
