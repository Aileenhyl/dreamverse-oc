'use strict';
Object.assign(paths,{
 thought:'<path d="M8 17c-3 0-5.5-2.2-5.5-5.5 0-2.4 1.6-4.4 4-5A5.8 5.8 0 0 1 17 6a5.3 5.3 0 0 1-.3 10.6H12"/><circle cx="9" cy="19" r="1.3"/><path d="M5 22h.1"/>',
 rise:'<path d="M3 19l7-7 4 3 7-10m-7 0h7v7"/>'
});
function viewSwitch(){
 return `<button class="modeBtn ${isAuthor()?'':'watching'}" data-act="viewMode" aria-label="切换视角" title="${isAuthor()?'上帝视角':'观察视角'}">${I('eye',18)}<span>${isAuthor()?'视角':'观察中'}</span></button>`
}
actions.viewMode=()=>{
 const choice=(author,icon,title,desc)=>`<button type="button" class="chooseMode ${isAuthor()===author?'chosen':''}" data-act="applyMode" data-id="${author?'author':'watch'}" aria-pressed="${author===isAuthor()}">${I(icon,23)}<div><b>${title}</b><p>${desc}</p></div>${isAuthor()===author?I('check',18):''}</button>`;
 show('切换视角',`<p class="modeWorld">${esc(w.name)}</p>
 ${choice(true,'spark','上帝视角','读心声、日记与秘密，查看双方的关系变化，决定下一段剧情。')}
 ${choice(false,'eye','观察视角','看角色的动作和对白，猜一猜他们在想什么。私下事件、真实感受和作者稿件会隐藏。')}
 <p class="sub">视角只影响这个世界的展示。角色仍会各自记忆和成长，你随时可以切回来。${aiBusy?'切换将停止当前本机演绎。':''}</p>`,btn('取消','close'),'medium modeDialog')
};
actions.applyMode=key=>{
 const observe=key==='watch';
 if(observe!==!isAuthor()){
  if(observe)stopModel();
  w.observer=observe;cardQuery='';graphFocus='';graphPage=0;selectedDay='all';eventLimit=8;save()
 }
 modal.close();render();toast(observe?'已切换到观察视角':'已切换到上帝视角')
};
function currentExpression(r,p){
 const recent=isAuthor()?p.last:p.history.findLast(x=>x.id!==x.l.ear&&visibleScene(x.l));
 return recent&&r.time-recent.l.time<=5?recent.surface:'平静'
}
function listenStrip(r,l,top){
 const rows=innerIndex(r).events.get(l.id)||[];
 if(!rows.length)return '';
 const group=rows.slice(0,4).map(row=>ava(who(row.id))).join('');
 return `<button class="soulLink" data-act="hearEvent" data-id="${l.id}"><span>${group}</span>${top?'听听此刻的心声':'回看心声'}${I('next',13)}</button>`
}
actions.hearEvent=id=>{
 if(!isAuthor())return;
 const r=activeRoom(),l=eventById(id),rows=innerIndex(r).events.get(id)||[];
 if(!l||!rows.length)return;
 const items=rows.map(row=>`<article class="innerPair">
 <div class="innerHeading">${ava(who(row.id))}<b>${esc(getLabel(row.id))}</b>${btn('个人心声','readMoment','rise','link',row.id)}</div>
 ${revealVoice(row)}</article>`).join('');
 actions.readMoment=cid=>{
  journal={r,id:cid,tab:'心声',day:null,cursor:id,limit:12,source:id};showNotebook()
 };
 show('此刻的心声',`<div class="atEvent"><small>${esc(l.place||r.name)} · ${atMinute(worldMinutes(l))}</small><h3>${esc(l.title)}</h3></div>
 ${items}<p class="sub">只有亲历、目击或听到这件事的人才会留下心声。其他人只能观察到各自看见的动作与对白。</p>`,btn('完成','close','check','btn primary'),'medium soulCompare')
};
function revealVoice(row){
 return `<div class="soulWords">
 <div class="twoFaces"><span>${I('eye',15)} 表现 <b>${esc(row.surface)}</b></span>
 <span>${I('thought',16)} 内心 <b>${esc(row.feeling)}</b></span></div>
 <p class="surfaceMove">${esc(row.gesture)}</p><blockquote>${esc(row.thought)}</blockquote>
 </div>`
}
function mindScale(values,e){
 const hidden=hideFeelings();
 return `<div class="mindScale ${hidden?'numbersOff':''}">${psycheKeys.map((k,i)=>{
  const score=values[i],change=e?.delta[i]||0;
  const text=score>=80?'很高':score>=60?'偏高':score>=40?'平稳':score>=20?'偏低':'很低';
  return `<div class="mindCell" style="--tone:${psycheColors[i]}">
   <div><span>${k}</span>${!hidden&&change?`<small>${change>0?'+':''}${change}</small>`:''}<b>${hidden?text:score}</b></div>
   ${hidden?'':`<div class="mindTrack"><i style="width:${score}%"></i></div>`}</div>`
 }).join('')}</div>`
}
function growthHistory(p){
 const hidden=hideFeelings();
 const limits=[...p.pins].filter(i=>personaAxes[i]).map(i=>personaAxes[i]);
 const merged=personaAxes.flatMap((label,i)=>{
  const start=p.initial[i],now=p.traits[i],more=now>start;
  if(now===start)return [];
  const direction=profiles[i].split('|')[more?1:0];
  return [`<div class="growthDelta"><b>${label}</b><span>更${direction}</span>${hidden?'':`<small>${start} → ${now}</small>`}</div>`]
 }).join('');
 const recs=p.growth.slice(-8).reverse().map(rec=>{
  const labels=profiles[rec.index].split('|');
  return `<article class="entry"><div class="logmeta"><time>${atMinute(worldMinutes(rec.l))}</time><span>${esc(trim(rec.l.title,16))}</span></div>
  <h4>${personaAxes[rec.index]} · 更${labels[rec.step>0?1:0]}${hidden?'':'　'+rec.prev+' → '+rec.next}</h4>
  <p>${rec.reason}</p></article>`
 }).join('');
 const fixed=p.mode==='固定型';
 return `<section class="innerGrowth">
 <div class="soulHeading"><h3>${I('rise',18)}性格成长</h3><span>${p.mode}</span></div>
 ${merged||`<p class="soulHint">${fixed?'这位角色的性格保持初始设定，经历仍会影响心情。':p.growth.length?'经历过一些起伏，目前回到了起初的倾向。':'性格尚未改变。'+(p.mode==='自由成长型'?'重要事件可能带来转折。':'相似的经历反复发生后，性格会逐渐改变。')}</p>`}
 ${!fixed&&limits.length?`<p class="soulHint">${I('lock',13)} 保持设定 · ${limits.join('、')}</p>`:''}
 ${recs?`<details><summary>近期转折 · ${Math.min(8,p.growth.length)} 次</summary><div class="thread">${recs}</div></details>`:''}
 </section>`
}
function insidePage(r,id,p){
 const arr=p.history;
 let i=journal.cursor?arr.findIndex(row=>row.l.id===journal.cursor):-1;
 if(i<0)i=arr.length-1;
 const row=arr[i],l=row?.l;
 const hereNow=i===arr.length-1;
 const when=row?`<div class="momentNav">${btn('','olderMoment','back','iconbtn','',`title="更早的心声" aria-label="更早的心声" ${i===0?'disabled':''}`)}
 <select data-change="soulCursor" aria-label="回看心声">${arr.slice().reverse().map((v,j)=>opt(v.l.id,(j===0?'最近 · ':'')+atMinute(worldMinutes(v.l))+' · '+(v.l.ear===id?'只听清了半句':trim(v.l.title,24)),l.id)).join('')}</select>
 ${btn('','laterMoment','next','iconbtn','',`title="下一则心声" aria-label="下一则心声" ${hereNow?'disabled':''}`)}</div>`:'';
 const account=row?`<div class="soulFocus">${revealVoice(row)}${!l.inner?'<small class="legacyNote">根据旧版纪事回看</small>':''}</div>`:
 '<div class="noteempty">'+I('thought',26)+'<p>还没有留下心声。</p><small>让时间往前走一会儿，看看会遇见谁。</small></div>';
 const justNow=hereNow&&row&&worldMinutes(r)===worldMinutes(l);
 return when+account+`<div class="soulHeading"><h3>${hereNow?'当前心境':'当时的心境'}</h3><span>${atMinute(worldMinutes(hereNow?r:l))}</span></div>`+
 mindScale(hereNow?p.mind:row.after,hereNow&&!justNow?null:row)+
 `<p class="soulHint">${!hideFeelings()&&(!hereNow||justNow)?'增减数字表示这件事带来的变化。':''}心情会随时间慢慢平复。</p>`+
 (hereNow?growthHistory(p):btn('回到此刻 · 查看成长','latestMoment','rise','link'))
}
function moveMoment(n){
 const a=psyche(journal.r,journal.id).history;
 const i=journal.cursor?a.findIndex(x=>x.l.id===journal.cursor):a.length-1;
 journal.cursor=a[i+n]?.l.id||'';showNotebook()
}
actions.olderMoment=()=>moveMoment(-1);
actions.laterMoment=()=>moveMoment(1);
actions.latestMoment=()=>{journal.cursor='';showNotebook()};
changes.soulCursor=e=>{journal.cursor=e.value;showNotebook()};
const visibleScene=l=>!l.kind&&!l.arc&&!l.sealed&&(!l.manual||!!l.crowd);
function outsideMoves(r,l){
 const rows=innerIndex(r).events.get(l.id)||[];
 return rows.filter(x=>x.id!==l.ear).map(x=>x.gesture).join(' ')
}
function outsideStory(r,l){
 // Only a first encounter's public opening and spoken lines are shown.
 // Never interpolate memory facts, alternate versions, private wishes or intent.
 const speech=l.body.slice(l.summary.length).match(/“[^”\n]{1,130}”/g)||[];
 const spoken=speech.slice(0,3).join('\n');
 return `<article class="entry publicEvent"><div class="logmeta"><time>${atMinute(worldMinutes(l))}</time>${esc([l.na,l.nb,l.nc].filter(Boolean).join('、'))}</div>
 <p>${esc(l.summary)}${spoken?'\n\n'+esc(spoken):''}</p><p class="outMoves">${esc(outsideMoves(r,l))}</p></article>`
}
function streetLog(r){
 const all=r.log.filter(visibleScene);
 const days=[...new Set(all.map(l=>getDay(l.time)))];
 const entries=all.filter(l=>selectedDay==='all'||getDay(l.time)===Number(selectedDay));
 return `<section class="panel logpanel"><div class="formbar"><h3>看见的片段</h3>
 <select aria-label="按天查看" data-change="logDay"><option value="all">全部日期</option>${days.map(d=>opt(String(d),'第 '+d+' 天',selectedDay)).join('')}</select></div>
 <div class="thread">${entries.slice(0,eventLimit).map(l=>outsideStory(r,l)).join('')||'<p class="sub">还没碰见什么人。推进一会儿，或投放一件公开事件。</p>'}</div>
 ${eventLimit<entries.length?btn('查看更早的片段','moreEvents','down','btn widebtn'):''}</section>`
}
function onlookerCard(id){
 const r=activeRoom();if(!r||!who(id))return;
 const rows=r.log.filter(l=>visibleScene(l)&&l.ear!==id&&innerCast(l).includes(id)).slice(0,8);
 show('最近的言行',`<div class="membanner">${ava(who(id))}<div><h3>${esc(getLabel(id))}</h3><p>${esc(r.name)} · ${esc(currentExpression(r,psyche(r,id)))}</p></div></div>
 <div class="thread">${rows.map(l=>outsideStory(r,l)).join('')||'<p class="sub">还没有看见这个人的公开活动。</p>'}</div>`,btn('切换视角','viewMode','eye','btn soft'),'medium notebook')
}
function observeNotice(){
 return `<div class="watchNote">${I('eye',17)}<span>观察中 · 只看公开言行，私下的故事仍在继续。</span>${btn('切换视角','viewMode','','link')}</div>`
}
function publicRelations(){
 const r=graphSpace(),title=innerTitle('关系图谱',btn('切换视角','viewMode','eye','btn soft'));
 if(!r)return title+empty('net','进入自由空间后，可以从这里回看两个人的公开互动。',btn('自由空间','go','planet','btn primary','space'));
 const pairs=new Map();
 for(const l of r.log){
  if(!visibleScene(l)||!who(l.a)||!who(l.b))continue;
  const key=[l.a,l.b].sort().join(',');
  const pair=pairs.get(key)||{a:l.a,b:l.b,events:[],key};pair.events.push(l);pairs.set(key,pair)
 }
 const choices=[...pairs.values()];
 actions.sightings=key=>{
  if(isAuthor())return;
  const pair=pairs.get(key);if(!pair)return;
  show('一起出现的场合',`<div class="thread">${pair.events.slice(0,12).map(l=>outsideStory(r,l)).join('')}</div>`,btn('完成','close'),'medium notebook')
 };
 return title+`<div class="watchNetwork"><h3>公开互动</h3><select aria-label="查看空间" data-change="graphRoom">${w.spaces.map(x=>opt(x.id,x.name,r.id)).join('')}</select></div>
 <p class="sub">观察视角只记录两个人一起出现过的场合。点开看看他们说过什么。</p>
 <div class="publicPairs">${choices.map(o=>`<button class="panel publicPair" data-act="sightings" data-id="${o.key}"><div class="pair">${ava(who(o.a))}${ava(who(o.b))}</div><b>${esc(getLabel(o.a))} 与 ${esc(getLabel(o.b))}</b><span>${o.events.length} 次</span>${I('next',15)}</button>`).join('')}</div>
 ${!choices.length?empty('net','还没有观察到公开互动。',btn('进入空间','enterGraphSpace','planet','btn soft')):''}`
}
function publicIntervention(){
 const r=activeRoom();
 const list='<option value="">随机</option>'+personOpts(r.cast,'');
 show('投放公开事件',`<form id="editor"><div class="two"><label class="field">发起角色<select name="a">${list}</select></label><label class="field">互动对象<select name="b">${list}</select></label></div>
 <div class="two"><label class="field">事件类型<select name="tag">${tagList.map((v,i)=>opt(v,tags[i])).join('')}</select></label><label class="field">天气<select name="weather">${opts(weatherTypes,r.weather)}</select></label></div>
 <label class="field">发生了什么？<textarea name="text" rows="3" maxlength="500" required></textarea></label>
 <input type="hidden" name="visibility" value="all"><p class="sub">观察视角投放的事件对所有在场角色公开。</p></form>`,btn('取消','close')+btn('投放并推进 1 小时','triggerEvent','wand','btn primary'))
}
