'use strict';
let cardQuery='',cardMode='全部',bookMode='全部',bookQuery='';
const rowTitle=(title,amount='')=>`<div class="sectionname">${I('diamond',21)}<h2>${esc(title)}</h2>${amount!==''?'<span class="count">'+amount+'</span>':''}</div>`;
const empty=(n,t,a='')=>`<div class="empty panel">${I(n,36)}<p>${esc(t)}</p>${a}</div>`;
function applyPrefs(){document.body.classList.toggle('reduce',!!state.reduce);document.documentElement.style.setProperty('--read-size',state.font+'px')}
function cards(arr,cls=''){
 return `<div class="cards ${cls}">${arr.map(c=>`<article class="portrait">
 <button class="pbtn" data-act="char" data-id="${c.id}">${ava(c,'pic')}
 <div class="ptext"><h3>${esc(c.name)}</h3><span>${esc(c.role||c.race||'角色')}</span></div>
 </button>${ib(c.fav?'取消收藏':'收藏角色','favorite','star',c.id,'iconbtn favorite'+(c.fav?' lit':''))}
 </article>`).join('')}</div>`
}
const toggles=(labels,chosen,act)=>'<div class="toggles">'+labels.map(s=>btn(s,act,s==='已收藏'?'star':'','option'+(chosen===s?' chosen':''),s)).join('')+'</div>';
const search=(key,text,val)=>`<label class="search">${I('search')}<input type="search" data-input="${key}" aria-label="${text}" value="${esc(val)}" placeholder="${text}"></label>`;
function charResults(){
 const filtered=w.chars.filter(c=>(cardMode==='全部'||c.fav)&&(isAuthor()?[c.name,c.role,c.race,c.personality,c.alias]:[c.name,c.role,c.race]).join(' ').toLowerCase().includes(cardQuery.toLowerCase()));
 return filtered.length?cards(filtered):empty('users',w.chars.length?'没有符合条件的角色':'还没有角色，试着创建一位吧。')
}
function castPage(){
 return castHeader()+innerTitle('角色档案',btn('创建角色','editChar','plus','btn primary'))+`<div class="filterbar">${toggles(['全部','已收藏'],cardMode,'cardMode')}${search('charQuery',isAuthor()?'搜索姓名、身份或性格':'搜索姓名、身份或种族',cardQuery)}</div><div id="cardResults">${charResults()}</div>`;
}
inputs.charQuery=el=>{cardQuery=el.value;$('#cardResults').innerHTML=charResults()};
actions.cardMode=mode=>{cardMode=mode;render()};
actions.favorite=id=>{let c=who(id);c.fav=!c.fav;save();render();toast(c.fav?'已收藏 '+c.name:'已取消收藏')};
actions.go=target=>{if(target==='home'&&history.state?.id&&page!=='home'){history.back();return}navigate(target)};
const tabs={cast:['users','角色档案'],net:['net','关系图谱'],space:['planet','自由空间'],studio:['feather','剧情演绎'],books:['book','故事集']};
Object.assign(paths,{
  cloud:'<path d="M7 19a5 5 0 0 1-1-10 6.5 6.5 0 0 1 12.7.8A4.6 4.6 0 0 1 18 19M9 15l2 2 5-5"/>',
  petals:'<path d="M12 9C5 0 19 0 12 9M15 11c7-9 12 4 0 0M14 14c11 4 0 12 0 0M10 14C10 26-1 18 10 14M9 11c-12 4-7-9 0 0"/><circle cx="12" cy="12" r="1.6"/>',
  mountain:'<path d="m2 19 8-14 8 14H2Zm12-8 2-4 6 12h-4M6 12l4 2 2-3 3 3"/><circle cx="18" cy="4" r="1.8"/>',
  box:'<path d="M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  back:'<path d="m15 5-7 7 7 7"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  run:'<path d="M6 4v16l13-8z" fill="currentColor"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  next:'<path d="m4 5 10 7-10 7zM19 5v14"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon:'<path d="M19 16A9 9 0 0 1 9 4a9 9 0 1 0 10 12Z"/><path d="M17 2v8m-4-4h8"/>'
});
const innerTitle=(title,buttons='')=>`<div class="pagehead"><h1>${title}</h1><div class="row">${buttons}</div></div>`;
const castHeader=()=>`<div class="castbanner">${img(w.cover)}<div><h2>${esc(w.name)}</h2><p>${esc(w.desc||[w.kind,w.era].filter(Boolean).join(' · '))}</p></div></div>`;
let worldQuery='',sortMode='默认顺序',homeTop=0;
const whichWorld=id=>state.worlds.find(o=>o.id===id);
function navigate(target,viaBack=false){
 if(page==='books')leaveWriter41();
 if(page==='studio'&&(viaBack||target!=='studio'))closeStage40();
 if(session39&&(viaBack||target!=='space'))release39();
 if(modal.open)modal.close();
 if(confirmBox.open)confirmBox.close();
 if(page==='space'&&target!=='space')pauseClock(false);
 if(page==='home'&&target!=='home')homeTop=window.scrollY;
 const entering=page==='home'&&target!=='home';if(target==='home'&&state.worlds.length<=5)worldQuery='';
 page=target;cardQuery='';cardMode='全部';bookMode='全部';bookQuery='';resetBookDates();
 if(target!=='home'){
  state.current=w.id;
  if(w.openPage!==page){w.openPage=page;save()}
 }
 if(!viaBack){
   if(entering)history.pushState({id:w.id,tab:page},'','');
   else if(page!=='home')history.replaceState({id:w.id,tab:page},'','');
   else history.replaceState({home:true},'','');
 }
 render();window.scrollTo(0,target==='home'?homeTop:0);
}
window.addEventListener('popstate',e=>{
 if(!state)return;
 const o=whichWorld(e.state?.id);
 if(o){if(o!==w)stopModel();w=o;graphMode='';graphRoom='';graphFocus='';resetSpaceView()}
 navigate(o&&Object.hasOwn(tabs,e.state?.tab)?e.state.tab:'home',true)
});
function render(){
 syncStage40();
 document.body.classList.toggle('inPlay39',!!player39(activeRoom()));
 if(player39(activeRoom()))return renderPlay39();
 if(typeof moodShowcase!=='undefined'&&moodShowcase.active&&page==='home')return moodShow();
 document.body.classList.remove('moodShow');
 const hub=page==='home';
 document.body.classList.toggle('hub',hub);
 $('#head').innerHTML=hub?`<div class="top wrap">
 <div class="brand"><img src="art/mark.svg" alt=""><span>造梦纪<small>DREAMVERSE</small></span></div>
 <div class="tools"><button data-act="archive" aria-label="存档管理">${I('archive',20)}<span>存档管理</span></button><i></i>${ib('偏好设置','prefs','settings')}</div></div>`:
 `<div class="top wrap workspace">
 <div class="breadcrumb"><button data-act="go" data-id="home" aria-label="我的世界">${I('back',19)}我的世界</button><i>/</i><b>${esc(w.name)}</b></div>
 <nav>${Object.entries(tabs).map(([id,[icon,label]])=>btn(label,'go',icon,'navitem'+(page===id?' active':''),id,page===id?'aria-current="page"':'')).join('')}</nav>
 <div class="worldtools33">${mirrorButton44()}${viewSwitch()}<button class="setworld"  aria-label="世界设定" title="世界设定" data-act="editWorld" data-id="${w.id}">${I('sliders')}<span>世界设定</span></button></div></div>`;
 $app.className=hub?'wrap gallery':'wrap inner';
 $app.innerHTML=({home,cast:castPage,net:network,space:spacePage,studio:studio40,books:books})[page]();
 document.title=hub?'造梦纪 · 我的世界':'造梦纪 · '+tabs[page][1]+' | '+w.name;
}
function home(){
 return `<div class="shelftitle"><div><h1>我的世界</h1><span class="smallstars">${I('diamond',10)}${I('diamond',21)}${I('diamond',9)}</span></div>
 ${btn('创建世界','editWorld','plus','btn primary')}</div>
 ${state.worlds.length>5?`<div class="filterbar">${search('worldQuery','搜索世界名称或题材',worldQuery)}<select class="sort" aria-label="排序方式" data-change="sortWorlds">${opts(['默认顺序','最近编辑','名称排序'],sortMode)}</select></div>`:''}
 <section id="shelf">${galleryCards()}</section>
 <div class="savefoot">${I('cloud',18)}<span id="saveStatus">${saveState==='尚未保存'?'保存失败，请导出存档':'进度自动保存在当前浏览器'}</span></div>`
}
function galleryCards(){
 const labels=gallery44();
 let worlds=[...labels.keys()].filter(o=>[o.name,o.kind,o.desc,labels.get(o)].join(' ').toLowerCase().includes(worldQuery.toLowerCase()));
 if(sortMode==='最近编辑')worlds.sort((a,b)=>(b.updated||0)-(a.updated||0));
 if(sortMode==='名称排序')worlds.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'));
 return worlds.length?`<div class="worldgrid">${worlds.map(o=>{
 let icon=({modern:'petals',eastern:'mountain',cyber:'box',sky:'spark'})[o.theme]||'planet';
 return `<article class="worldcard ${Object.hasOwn(themes,o.theme)?o.theme:'other'}">
 <button class="enter" data-act="pickWorld" data-id="${o.id}" aria-label="进入世界「${esc(o.name)}」">
 <div class="worldart">${img(o.cover)}<span class="genre">${I(icon,17)}${labels.get(o)?'<b class="branchTag44">'+esc(labels.get(o))+'</b>':''}${esc(trim(o.kind||'自定义',labels.get(o)?7:10))}</span>${worldStamp(o)}</div>
 <div class="worldcopy"><h2>${esc(o.name)}</h2>
 <p>${esc(o.desc||o.back||o.era||'这个世界的第一篇故事，等你写下。')}</p>
 <div class="worldstats"><span>${I('users',16)}${o.chars.length} 角色</span><i></i><span>${I('book',16)}${o.stories.length} 故事</span>${o.spaces?.length?'<i></i><span>'+I('planet',16)+o.spaces.length+' 空间</span>':''}</div>
 <div class="worldbottom"><span class="castpile">${o.chars.slice(0,4).map(c=>ava(c)).join('')}${o.chars.length>4?'<em>+'+(o.chars.length-4)+'</em>':''}</span>
 <span class="openlabel">进入世界</span></div></div></button>
 ${ib('管理「'+o.name+'」','worldActions','more',o.id,'iconbtn worldmenu')}
 </article>`
 }).join('')}</div>`:empty('planet',state.worlds.length?'没有找到匹配的世界':'从右上角创建你的第一个世界。');
}
inputs.worldQuery=el=>{worldQuery=el.value;$('#shelf').innerHTML=galleryCards()};
changes.sortWorlds=el=>{sortMode=el.value;$('#shelf').innerHTML=galleryCards()};
actions.worldActions=id=>{
 const o=whichWorld(id);editing=o;
 show(o.name,`<div class="worldtools">${btn('世界设定','editWorld','sliders','toolrow',id)}${btn('导出这个世界','exportWorld','download','toolrow',id)}${btn('复制世界','cloneWorld','copy','toolrow',id)}${btn('删除世界','removeWorld','trash','toolrow erase',id)}</div>`,'','compact')
};
function switchWorld(o){
 if(!o)return;
 if(o!==w)stopModel();pauseClock(false);w=o;graphMode='';graphRoom='';graphFocus='';graphPage=0;resetSpaceView();
 navigate(Object.hasOwn(tabs,w.openPage)?w.openPage:'cast')
}
actions.pickWorld=id=>switchWorld(whichWorld(id));
function addWorld(o,saveNow=true){
 o.updated=Date.now();o.order=Math.max(0,...state.worlds.map(x=>x.order||0))+1;
 delete o.rev;
 state.worlds.unshift(o);
 worldQuery='';homeTop=0;if(saveNow)save(o)
}
actions.cloneWorld=id=>{
 let o=structuredClone(whichWorld(id));detach44(o);o.id=uid();o.name=copyName(o.name,'副本');addWorld(o);navigate('home');toast('已复制为独立世界')
};
function copyName(name,tag){
 let i=1;let next;
 do{next=name.slice(0,22)+'（'+tag+(i===1?'':i)+'）';i++}while(state.worlds.some(o=>o.name===next));return next
}
actions.prefs=()=>show('偏好设置',`
 <div class="settingline"><b>故事字号</b>${toggles(['标准','大字','特大'],({18:'标准',20:'大字',22:'特大'})[state.font],'font')}</div>
 <div class="settingline"><label for="reduce">减少动态效果</label><input id="reduce" type="checkbox" data-change="reduce" ${state.reduce?'checked':''}></div>
 <h3 class="labelhead">造梦纪 V4.8 · 血脉与蜕变</h3>
 <p class="sub">在「关系图谱 → 家谱」创建家族、登记婚姻、添加后代，也可以指定继承人。在「角色档案」点开一名角色，进入「成长与蜕变」管理技能、能力、价值观和外貌变化，记录成长。</p>
 <p class="sub">开始模拟后，以上帝视角打开「自由空间 → 生活 → 物品」，可新建、筛选或收回物品，查看信物的流转记录。在「生活 → 住宅」安排同住、布置房间、接待来客。零花费自建无需开启收支。</p>
 <p class="sub">以上帝视角进入「自由空间 → 生活」，为当前空间开启收支。设置职业、收入和储蓄目标，逛商店或让相遇的角色做交易。每天零点结算在场角色的收入与生活费。商店里的实物会进入「生活 → 物品」。</p>
 <h3 class="labelhead">众生</h3>
 <p class="sub">在「关系图谱 → 势力关系」创建国家、家族、学院或自定义组织，安排成员和对外关系。也可以先载入示例势力。进入「自由空间 → 投放事件 → 势力事件」安排一场会面，或让角色自己行动。回到图谱选择对应的空间，查看立场和忠诚度的变化。</p>
 <h3 class="labelhead">镜像</h3>
 <p class="sub">以上帝视角进入世界，在顶部打开「世界线」。从现在、时间节点或某条纪事新建 IF 线，也可以用「AU 转换」让角色换一种身份重新相遇。选中树上的分支，记录结局、切换主线，或对比同一个人的两段人生。</p>
 <h3 class="labelhead">因果</h3>
 <p class="sub">打开故事集中的正史，点「写回自由空间」，选择谁亲历、谁听说，再决定物品、信任和调查线的变化。也可以在「自由空间 → 未完的事 → 秘密任务」里，为同一场戏的不同角色安排各自的目的。</p>
 <h3 class="labelhead">入梦</h3>
 <p class="sub">进入自由空间，点「扮演」选择自己要扮演的角色。直接交谈、回信、赴约，或者留一点时间给自己。</p>
 ${btn('试演「第九声之前」','intro39','moon','link')}
 <h3 class="labelhead">暗流</h3>
 <p class="sub">在自由空间的「投放事件」中选择「多人剧情」，安排三至六人同场演出。在「关系图谱 → 实时关系」查看社交圈、流言、主观印象和名声，或回顾以往的关系。旧档的印象与圈子从已有纪事推算。</p>
 ${btn('试演「灯塔熄灭之后」','troupeIntro','users','link')}
 <h3 class="labelhead">心潮</h3>
 <p class="sub">在「自由空间」用作者视角点角色，查看心境、心结与情绪回顾。读取旧档时，会根据留存的经历推算新增心境与心结。在「调整空间」中设置心理模拟强度。角色档案可以调整心理特征与锁定项。</p>
 ${btn('试演一场失约','moodDemo','thought','link')}
 <p class="sub">在「自由空间 → 未完的事」里埋下伏笔、安排角色计划和选择剧情模式。选「关键抉择」时，时间跳跃也会停在需要做决定的时刻。</p>
 <p class="sub">在「角色档案」填写目标、说话习惯和生日。「自由空间」里点日期打开日历，也可以跳到下一个节日、保存时间节点、回顾这一年。每个空间的时间独立流逝。</p>
 <p class="sub">快速演绎使用内置情节，本机 AI 需要支持 WebGPU 的设备。你可以在故事集中编辑正史与番外的归属。</p>`,btn('完成','close','check','btn primary'));
actions.font=k=>{state.font=({'标准':18,'大字':20,'特大':22})[k];applyPrefs();savePrefs();actions.prefs()};
changes.reduce=e=>{state.reduce=e.checked;applyPrefs();savePrefs()};
