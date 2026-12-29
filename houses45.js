'use strict';
// World-specific focus stays out of the save. The graph and relationship list
// always show the same slice, even when there are dozens of organisations.
const houseMap45=(()=>{
 const views=new WeakMap(),perPage=6;
 const hues={'同盟':'#84dfc3','友好':'#99c9ff','中立':'#babbcf','竞争':'#ffd095','敌对':'#ff9aaa'};
 const positions=[
  [[50,50]],
  [[24,50],[76,50]],
  [[50,24],[22,76],[78,76]],
  [[50,54],[50,16],[83,81],[17,81]],
  [[50,50],[21,19],[79,19],[79,81],[21,81]],
  [[50,51],[50,16],[84,43],[76,83],[24,83],[16,43]],
  [[50,50],[26,16],[74,16],[84,50],[74,84],[26,84],[16,50]]
 ];
 const emblems={
  国家:'<path d="m3 7 5 4 4-7 4 7 5-4-2 10H5L3 7Zm3 13h12m-6-9v2"/>',
  家族:'<path d="M12 21V8m-4 12 4-3 4 3M12 14l-5-4m5 4 5-4"/><path d="M8 15c-7 1-7-8-2-9a6 6 0 0 1 12 0c5 1 5 10-2 9"/>',
  组织:'<path d="m12 2 8 4v6q0 6-8 10-8-4-8-10V6z"/><path d="m12 6 2 5-2 5-2-5zM7 11h3m4 0h3"/>',
  学院:'<path d="M12 7Q8 4 3 5v13q5-1 9 2 4-3 9-2V5q-5-1-9 2Zm0 0v13M6 9l3 1m-3 3 3 1m9-5-3 1m3 3-3 1"/>',
  宗门:'<path d="m2 18 6-10 4 6 4-9 6 13ZM8 18l4-4m0 0 3 4M8 2v4M6 4h4"/>',
  公会:'<path d="m3 4 9 3 9-3-1 10-8 7-8-7zM4 8l8 7 8-7M8 4l4-2 4 2"/>',
  社团:'<path d="M12 12C-2 13 5 0 12 12c-8-12 8-12 0 0 7-12 14 1 0 0 13 1 7 14 0 0 8 14-8 14 0 0-7 14-13 1 0 0z"/>',
  公司:'<path d="M3 21h18M5 21V5l10-3v19m0-13 5 2v11M9 7h2m-2 4h2m-2 4h2"/>',
  帮派:'<path d="m3 3 4 1 12 15m2-16-4 1L5 19m-2-4 6 5m12-5-6 5M4 7l8 9 8-9"/>',
  军团:'<path d="M12 2v19m-4 0h8M2 5l10 4 10-4-4 7-6 2-6-2zm3 10 7 3 7-3"/>',
  教团:'<path d="m12 2 2 7 7 3-7 3-2 7-2-7-7-3 7-3zM6 6l1 1m11-1-1 1M6 18l1-1m11 1-1-1"/>',
  阵营:'<path d="M5 21V3m0 2c6-6 9 4 16 0l-3 5 3 4c-7 4-10-6-16 0"/>'
 };
 const tint=f=>/^#[a-f0-9]{6}$/i.test(f.color)?f.color:'#bca6fa';
 const sign=n=>n>0?'+'+n:String(n);
 const emblem=f=>`<i class="hmBadge45" style="--ink45:${tint(f)}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${Object.hasOwn(emblems,f.kind)?emblems[f.kind]:emblems.组织}</svg></i>`;
 function stateFor(){
  if(!views.has(w))views.set(w,{focus:'',offset:0,history:6});
  return views.get(w)
 }
 function select(id){
  const s=stateFor();s.focus=id;s.offset=0;s.history=6
 }
 function refresh(key){
  if(page!=='net'||!isAuthor())return;
  const panel=$('#housesChart45');if(!panel)return;
  panel.outerHTML=pageView();
  if(key)$('#housesChart45 '+key)?.focus?.({preventScroll:true})
 }
 changes.hmFocus45=el=>{if(isAuthor()){select(el.value);refresh('[data-change="hmFocus45"]')}};
 changes.hmRoom45=el=>{
  if(!isAuthor())return;
  const s=stateFor();s.room=el.value;s.offset=0;s.history=6;
  refresh('[data-change="hmRoom45"]')
 };
 actions.hmSelect45=id=>{if(isAuthor()){select(id);refresh('[data-change="hmFocus45"]')}};
 actions.hmGroup45=k=>{
  if(!isAuthor()||!['prev','next'].includes(k))return;
  const s=stateFor();s.offset+=k==='prev'?-1:1;refresh('[data-act="hmGroup45"][data-id="'+k+'"]')
 };
 actions.hmMore45=()=>{
  if(!isAuthor())return;
  const s=stateFor();s.history+=12;
  const f=houses45().find(v=>v.id===s.focus),r=w.spaces?.find(v=>v.id===s.viewRoom);
  const panel=$('#hmHistory45');if(panel&&f&&r)panel.innerHTML=historyFor(f,r,s.history)
 };
 function emptyView(){
  const sample=w.chars.length>=2;
  const flags=['学院','国家','家族'].map((kind,i)=>emblem({kind,color:['#90ded9','#f4cc91','#c2a6fa'][i]})).join('');
  return `<section class="panel hmEmpty45"><div>${flags}</div><h2>还没有势力</h2>
   <p>创建家族、学院或阵营，为成员安排职务。两个势力之间可以结盟，也可以彼此敌对。</p>
   ${sample?btn('载入示例势力','seed45','spark','btn soft')+'<small>会用这个世界现有的角色建立示例势力。</small>':''}</section>`
 }
 // Keep the selected space readable even when several start with the same name.
 const picker=(key,title,text,list)=>`<label class="hmPicker45"><span>${title}</span><span><b aria-hidden="true">${esc(text)}</b>${I('down',15)}
  <select data-change="${key}" aria-label="${title}">${list}</select></span></label>`;
 function controls(groups,f,r){
  const choose=picker('hmFocus45','聚焦势力',f.name,groups.map(g=>opt(g.id,g.name,f.id)).join(''));
  const room=w.spaces?.length?picker('hmRoom45','查看进度',r?r.name:'初始设定',opt('','初始设定',r?.id||'')+w.spaces.map(v=>opt(v.id,v.name,r?.id)).join('')):'';
  return `<div class="hmControls45">${choose}${room}</div>`
 }
 function diagram(f,rows){
  const points=positions[rows.length],start=points[0];
  const connectors=rows.map(({p},i)=>{
   const [x,y]=points[i+1],line=hues[p.stance],dash=p.score<=-20?'stroke-dasharray="6 4"':Math.abs(p.score)<20?'stroke-dasharray="2 5"':'';
   return `<line x1="${start[0]}%" y1="${start[1]}%" x2="${x}%" y2="${y}%" stroke="${line}" stroke-width="${Math.abs(p.score)>=60?2.5:1.5}" ${dash}/>`
  }).join('');
  const node=(house,i,p)=>{
   const [x,y]=points[i],label=p?p.stance:'聚焦中';
   const content=emblem(house)+'<b>'+esc(house.name)+'</b><small style="color:'+(p?hues[label]:'var(--gold)')+'">'+label+'</small>';
   const tag=i?'button':'div',attrs=i?`type="button" data-act="hmSelect45" data-id="${esc(house.id)}" aria-label="聚焦${esc(house.name)} · ${label}"`:'';
   return `<${tag} ${attrs} style="left:${x}%;top:${y}%" class="hmMark45${i?'':' hmCore45'}" title="${esc(house.name)} · ${label}">${content}</${tag}>`
  };
  return `<div class="hmOrbit45 hmSize${rows.length}"><div class="hmCompass45" aria-hidden="true"></div>
    <svg width="100%" height="100%" aria-hidden="true">${connectors}</svg>
    ${node(f,0)}${rows.map(({g,p},i)=>node(g,i+1,p)).join('')}</div>`
 }
 function relationList(f,rows,r){
  if(!rows.length)return '<p class="hmMuted45">再创建一个势力，就能设置彼此的关系。</p>';
  const legend=Object.entries(hues).map(([name,color])=>`<span style="--stance45:${color}">${name}</span>`).join('');
  const list=rows.map(({g,p})=>{
   const delta=p.score-p.base,score=hideFeelings()?'':' '+sign(p.score);
   const change=delta&&!hideFeelings()?'<small>初始 '+sign(p.base)+' → 当前 '+sign(p.score)+'</small>':'';
   return `<button class="hmPact45" type="button" data-act="editPact45" data-id="${esc(f.id)}" data-other="${esc(g.id)}" title="编辑初始关系">
     <i style="background:${tint(g)}"></i><span><b>${esc(g.name)}</b>${p.note?'<small>'+esc(p.note)+'</small>':''}${change}</span>
     <strong style="color:${hues[p.stance]}">${p.stance}${score}</strong>${I('edit',16)}</button>`
  }).join('');
  return `<div class="hmLegend45">${legend}</div><div class="hmHeading45"><h3>对外关系</h3><small>${r?'点选可调整初始关系':'点选可编辑'}</small></div>${list}`
 }
 function detailsFor(f,roster,r){
  const desc=f.desc?`<details class="hmDesc45"><summary>势力简介</summary><p>${esc(f.desc)}</p></details>`:'';
  const members=roster.map(m=>{
   const c=who(m.id);if(!c)return '';
   const diff=m.loyalty-m.base;
   const amount=hideFeelings()?'':`<div class="hmLoyal45"><small>忠诚</small><b>${m.loyalty}</b>${diff?'<em class="'+(diff<0?'hmMinus45':'')+'">'+sign(diff)+'</em>':''}</div>`;
   return `<li>${ava(c)}<div><b>${esc(c.name)}</b><small>${esc(m.role||'成员')}${m.hidden?'<i>隐秘身份</i>':''}</small></div>${amount}</li>`
  });
  const remaining=members.length>6?`<details class="hmDesc45"><summary>其余 ${members.length-6} 位成员</summary><ul>${members.slice(6).join('')}</ul></details>`:'';
  return `<section class="panel hmSheet45">
   <div class="hmBanner45" style="--ink45:${tint(f)}">${emblem(f)}<div><small>${esc(f.kind)}${f.auto===false?' · 已关闭自动事件':''}</small><h2>${esc(f.name)}</h2></div>${ib('编辑势力','editHouse45','edit',f.id)}</div>
   <div class="hmInner45">${f.goal?'<div class="hmGoal45"><small>共同目标</small><p>'+esc(f.goal)+'</p></div>':''}${desc}
   <div class="hmHeading45"><h3>成员 <span class="count">${roster.length}</span></h3>${btn('管理成员','editRoster45','users','link',f.id)}</div>
   ${members.length?'<ul>'+members.slice(0,6).join('')+'</ul>'+remaining:'<p class="hmMuted45">还没有成员，添加角色并分配职务。</p>'}
   ${r?'<div id="hmHistory45">'+historyFor(f,r,stateFor().history)+'</div>':''}</div></section>`
 }
 function historyFor(f,r,limit){
  const entries=r.log.filter(l=>l.house45===f.id||l.other45===f.id);
  const body=entries.slice(0,limit).map(l=>{
   const changes=[];
   if(!hideFeelings()){
    if(l.turn45)changes.push('关系 '+sign(l.turn45));
    if(l.devotion45&&l.house45===f.id)changes.push((l.na||'成员')+'的忠诚 '+sign(l.devotion45));
    if(l.duty45&&(l.other45||l.house45)===f.id)changes.push((l.nb||'成员')+'的忠诚 '+sign(l.duty45))
   }
   return `<details><summary><small>${esc(atMinute(worldMinutes(l)))}</small><b>${esc(l.title)}</b>${changes.length?'<span>'+esc(changes.join(' · '))+'</span>':''}${I('down',16)}</summary><p>${esc(l.body||l.summary)}</p></details>`
  }).join('');
  return `<div class="hmHeading45"><h3>势力纪事 <span class="count">${entries.length}</span></h3><small>${esc(atMinute(worldMinutes(r)))}</small></div>
   ${body||'<p class="hmMuted45">这个空间尚未发生相关事件。</p>'}
   ${entries.length>limit?btn('更多纪事','hmMore45','down','link'):''}`
 }
 function pageView(){
  if(!isAuthor())return '';
  const groups=houses45();if(!groups.length)return emptyView();
  const s=stateFor(),f=groups.find(g=>g.id===s.focus)||groups[0];
  if(f.id!==s.focus)select(f.id);
  const active=activeRoom();
  if(s.room&&!w.spaces?.some(r=>r.id===s.room))delete s.room;
  s.viewRoom=s.room??(active?.log.some(l=>l.house45)?active.id:'');
  const room=w.spaces?.find(r=>r.id===s.viewRoom)||null;
  const roster=roster45(f,room),pages=Math.max(1,Math.ceil((groups.length-1)/perPage));
  s.offset=(s.offset+pages)%pages;
  const rows=groups.filter(g=>g!==f).slice(s.offset*perPage,(s.offset+1)*perPage).map(g=>({g,p:pact45(f.id,g.id,room)}));
  const pager=pages>1?`<div class="hmPages45">${ib('上一组','hmGroup45','back','prev')}<span>${s.offset+1} / ${pages}</span>${ib('下一组','hmGroup45','calAhead','next')}</div>`:'';
  return `<div id="housesChart45"><section class="panel hmGalaxy45">
   ${controls(groups,f,room)}
   <div class="hmCaption45"><small>共 ${groups.length} 个势力${rows.length?'　·　点徽记切换焦点':''}</small>${pager}</div>
   ${diagram(f,rows)}${relationList(f,rows,room)}
   </section>${detailsFor(f,roster,room)}</div>`
 }
 return {select,pageView}
})();
function housesPage45(){return houseMap45.pageView()}
function selectHouse45(id){houseMap45.select(id)}
