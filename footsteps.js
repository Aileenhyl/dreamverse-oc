'use strict';
// Filters are session UI state. Neither following someone nor changing filters
// writes a fact to a character's memory.
Object.assign(paths,{
 footPin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
 footPath:'<circle cx="5" cy="17" r="3"/><circle cx="19" cy="7" r="3"/><path d="M8 17h9a2.5 2.5 0 0 0 0-5H7a2.5 2.5 0 0 1 0-5h9"/>'
});
let footFilters={actor:'',site:'',important:false,walks:true};
function resetFootFilters(cid='',placeId=''){
 footFilters={actor:cid,site:placeId,important:false,walks:true};
 selectedDay='all';eventLimit=8
}
function followingActor(r){
 const cast=r.cast.filter(who);
 return cast.includes(footFilters.actor)?footFilters.actor:cast[0]||''
}
function applyFootFilter(key,value){
 pauseClock(false);footFilters[key]=value;eventLimit=8;render()
}
changes.footActor=e=>applyFootFilter('actor',e.value);
changes.footPlace=e=>applyFootFilter('site',e.value);
actions.footImportant=()=>applyFootFilter('important',!footFilters.important);
actions.footWalks=()=>applyFootFilter('walks',!footFilters.walks);
actions.footLocate=site=>{
 if(activeRoom()?.map?.places.some(p=>p.id===site))setFootView('map','',site)
};
actions.footClear=()=>{pauseClock(false);resetFootFilters();render()};
actions.footClearDay=()=>{pauseClock(false);resetFootFilters(followingActor(activeRoom()));render()};
const footDay=n=>String(Math.floor(n/1440)+1);
function footDates(days){
 const opts=[...new Set(days)].sort((a,b)=>Number(b)-Number(a));
 if(!opts.includes(selectedDay))selectedDay='all';
 return `<select aria-label="按天查看" data-change="logDay">${opt('all','全部日期',selectedDay)}${opts.map(d=>opt(d,dateLabel(+d-1),selectedDay)).join('')}</select>`
}
const footPlaceKey=(site,name)=>site||(name?'@'+name:'');
const footActors=(l,author)=>[l.a,l.b,l.c,...(l.crowd||'').split(','),author?l.ear:''].filter(Boolean);
function footEventSites(l,author){
 const here=footPlaceKey(l.site,l.place);
 const sites=[[here,l.place]];
 if(author&&l.ear)sites.push([footPlaceKey(l.earSite,l.earPlace),l.earPlace]);
 if(author&&l.awayPlace)sites.push([footPlaceKey(l.awaySite,l.awayPlace),l.awayPlace]);
 return sites
}
function footSiteFor(l,id){
 if(id===l.ear)return [l.earSite,l.earPlace];
 if(id===l.a&&l.awayPlace)return [l.awaySite,l.awayPlace];
 return [l.site,l.place]
}
function footPin(name){
 return name?`<span class="footPin">${I('footPin',14)}${esc(name)}</span>`:''
}
function footFlag(label,act,key,icon){
 return btn(label,act,icon,'footFlag','',`aria-pressed="${footFilters[key]}"`)
}
function footEmpty(label,act){
 return `<div class="noteempty">${I(act?'sliders':'feather',26)}<p>${esc(label)}</p>${act?btn('清除筛选',act,'refresh','link'):''}</div>`
}
// The public pane never uses the author's branch, title, consequences, or
// inferred motive. Only people actually present can appear in the public list.
function footPublicEntry(r,l){
 const speech=l.body.slice(l.summary.length).match(/“[^”\n]{1,130}”/g)||[];
 const spoken=speech.slice(0,3).join('\n');
 const visible=new Set(footActors(l,false));
 const gestures=(innerIndex(r).events.get(l.id)||[]).filter(x=>visible.has(x.id)).map(x=>x.gesture).join(' ');
 return `<article class="entry publicEvent"><div class="logmeta"><time>${esc(atMinute(worldMinutes(l)))}</time>${footPin(l.place)}${esc((l.ensemble?ensembleNames(l):[l.na,l.nb,l.nc].filter(Boolean)).join('、'))}</div>
 <p>${esc(l.summary)}${spoken?'\n\n'+esc(spoken):''}</p><p class="outMoves">${esc(gestures)}</p></article>`
}
function footAuthorEntry(r,l,first){
 const saved=w.stories.find(s=>s.id===l.storyId);
 const tag=l.ensemble?'群像 · '+ensembleTypes[l.ensemble]:l.tieVerdict?'关系转折':l.tide?'独处':tideTags[l.impulse]?'私下互动':l.weave?(l.beat?loomBeats[l.beat]:l.weave==='item'?'信物':'角色计划'):l.yearKind?yearTags[l.yearKind]:l.kind?memoryKinds[l.kind]:l.motive?motiveNames[l.motive]:l.sealed?'保密':l.manual?'干预':tags[tagList.indexOf(l.tag)];
 const aside=l.ear&&l.fragment?`<p class="footFragment">${I('thought',15)}<span>${esc(getLabel(l.ear))}记得的片段　${esc(l.fragment)}</span></p>`:'';
 const absent=l.awayPlace?`<div class="footAbsent">${I('footPath',15)}${esc(l.na)}当时在${esc(l.awayPlace)}</div>`:'';
 return `<article class="entry" id="evt-${esc(l.id)}">
 <div class="logmeta"><time>${esc(atMinute(worldMinutes(l)))}</time>${footPin(l.place)}<span>${esc(l.weather)}</span><span class="tag ${l.manual?'canon':''}">${esc(tag)}</span>${importantBeat(l)?'<span class="footNotable">'+I('diamond',12)+'重要</span>':''}</div>
 <h4>${esc(l.title)}</h4>${originLink(r,l)}<p class="summaryline">${esc(l.summary)}</p>${absent}${aside}
 ${impactRow(l)}${listenStrip(r,l,first)}${l.ensemble?ensembleLink(r,l):""}
 <details class="entrybody" ${first?'open':''} data-id="${esc(l.id)}"><summary>事件后续</summary>
 <p>${esc(l.body.slice(l.summary.length).trim())}</p>
 <div class="logactions">${saved?btn('已存入故事集','read','book','link',saved.id):btn('存为番外','saveEvent','bookmark','link',l.id)}${eventLoomButton(r,l)}${yearPin(l,r)}${btn('复制','copyEvent','copy','link',l.id)}</div></details>${knowledgeButton(r,l)}</article>`
}
function footLog(r){
 const author=isAuthor(),all=author?r.log:r.log.filter(visibleScene);
 const actors=new Map(r.cast.filter(who).map(id=>[id,getLabel(id)])),places=new Map();
 // A removed place or participant can still be used to find a historical record.
 for(const p of r.map?.places||[])if(author||p.id===footFilters.site)places.set(p.id,p.name);
 for(const l of all){
  for(const id of footActors(l,author)){
   if(!actors.has(id))actors.set(id,getLabel(id,id===l.a?l.na:id===l.b?l.nb:id===l.c?l.nc:'曾经的同伴'))
  }
  for(const [key,label] of footEventSites(l,author))if(key&&label&&!places.has(key))places.set(key,label)
 }
 if(!actors.has(footFilters.actor))footFilters.actor='';
 if(!places.has(footFilters.site))footFilters.site='';
 const day=footDates(all.map(l=>footDay(worldMinutes(l))));
 const {actor,site,important}=footFilters,filtered=actor||site||important||selectedDay!=='all';
 const entries=all.filter(l=>{
  if(selectedDay!=='all'&&footDay(worldMinutes(l))!==selectedDay)return false;
  if(important&&!(author?importantBeat(l):viewBeatKind(l)))return false;
  if(actor&&!footActors(l,author).includes(actor))return false;
  if(!site)return true;
  if(actor)return site===footPlaceKey(...footSiteFor(l,actor));
  return footEventSites(l,author).some(([key])=>key===site)
 });
 const select=(label,key,items,value,any)=>`<select aria-label="${label}" data-change="${key}">${opt('',any,value)}${[...items].map(([id,name])=>opt(id,name,value)).join('')}</select>`;
 const shown=entries.slice(0,eventLimit).map((l,i)=>author?footAuthorEntry(r,l,i===0):footPublicEntry(r,l)).join('');
 const blank=filtered?footEmpty('没有符合这些条件的纪事。','footClear'):footEmpty(author?'还没有留下纪事，推进一会儿时间吧。':'还没有看见公开互动。');
 return `<section class="panel logpanel footLog">
 <div class="footHead"><h3>${author?'空间纪事':'看见的片段'} <span class="count">${entries.length}</span></h3>
 ${filtered&&shown?btn('清除筛选','footClear','refresh','link'):''}</div>
 <div class="footFilters">${day}${select('按角色查看','footActor',actors,actor,'全部角色')}${select('按地点查看','footPlace',places,site,'全部地点')}${footFlag('只看重要','footImportant','important','star')}</div>
 <div class="thread">${shown||blank}</div>${eventLimit<entries.length?btn(author?'查看更早的事件':'查看更早的片段','moreEvents','down','btn widebtn'):''}</section>`
}

// Use each memory snapshot, not the current holder table: a later correction
// must not change what this character believed at the time.
function footMemoryEntry(r,id,row){
 const l=row.event;
 const partial=l.ear===id;
 const e=personalVersion(row,id);
 const note=innerIndex(r).events.get(l.id)?.find(v=>v.id===id&&(!partial||v.code==='fragment'));
 const words=partial&&note?.thought.startsWith(e.body)?note.thought.slice(e.body.length):note?.thought;
 const thought=words?`<div class="footThought"><div>${I('thought',16)}${esc(note.feeling)}${!l.inner?'<small>根据旧版纪事回看</small>':''}</div><blockquote>${esc(words)}</blockquote></div>`:'';
 return `<article class="entry footScene"><div class="logmeta"><time>${esc(atMinute(worldMinutes(l)))}</time>${footPin(footSiteFor(l,id)[1])}<span class="tag">${esc(e.mode)}</span></div>
 <h4>${esc(e.title)}</h4><p>${esc(e.body)}</p>${thought}</article>`
}
function footWalkEntry(r,s){
 const destination=s.toward||r.map?.places.find(p=>p.id===s.to)?.name;
 const line=destination?s.name+' → '+destination:s.name;
 return `<article class="entry footWalk"><div class="logmeta"><time>${esc(atMinute(s.t))}</time><span>${I('footPath',15)} ${esc(line)}</span></div>
 <p>${esc(s.activity)}${s.why?' · '+esc(s.why):''}</p></article>`
}
function footProfile(r,id,cast){
 const p=getPerson(r,id),c=who(id),author=isAuthor();
 const place=site=>r.map?.places.find(p=>p.id===site)?.name;
 const travelling=r.map&&p.to&&!p.at;
 const target=travelling?(author?p.to:''):p.at;
 const name=place(target);
 const location=travelling?(name?'前往'+name:'在路上'):name||r.name;
 const pin=I('footPin',16)+esc(location);
 const here=name?`<button class="footHere" data-act="footLocate" data-id="${esc(target)}" title="在地图上定位" aria-label="在地图上定位${esc(name)}">${pin}${I('down',13)}</button>`:`<div class="footHere">${pin}</div>`;
 const mode=author&&r.map&&p.activity?`<div class="footDoing"><b>${esc(p.activity)}</b>${p.to&&!p.at&&p.eta>worldMinutes(r)?'<small>预计 '+esc(atMinute(p.eta))+' 到达</small>':''}${p.why?'<p>'+esc(p.why)+'</p>':''}</div>`:'';
 const inner=author?`<section class="footMind"><div class="footHead"><h3>当前心境</h3>${btn('心声与日记','participant','thought','link',id)}</div>${mindScale(psyche(r,id).mind,null,{history:psyche(r,id).history})}</section>`:'';
 return `<aside class="panel footProfile">
 <div class="footLead"><button data-act="participant" data-id="${esc(id)}" aria-label="${esc('查看'+c.name+(author?'的心声':'的公开互动'))}">${ava(c)}</button>
 <div><label>跟随角色<select data-change="footActor" aria-label="跟随角色">${personOpts(cast,id)}</select></label>
 ${here}</div></div>
 ${mode}${inner}
 <p class="footPrivacy">${I(author?'feather':'eye',16)}<span>${author?'只记录这个角色的足迹，以及亲历、目击或听来的事。':'观察中 · 只看这个角色参与的公开互动。'}</span></p></aside>`
}
function footFollow(r){
 const cast=r.cast.filter(who),id=followingActor(r);
 if(!id||!getPerson(r,id))return empty('user','空间里还没有可跟随的角色。',btn('调整空间','setupRoom','sliders','btn soft',r.id));
 footFilters.actor=id;
 const author=isAuthor();
 // Do not consult the private journal in observation mode. A remote listener
 // heard a fragment, so cannot appear here as a participant in the full scene.
 const moments=author?mindOf(r,id).history.slice().reverse().map(row=>({t:worldMinutes(row.event),row})):
  r.log.filter(l=>visibleScene(l)&&footActors(l,false).includes(id)).map(l=>({t:worldMinutes(l),public:l}));
 const walks=author?(r.trail||[]).filter(s=>s.id===id).map(walk=>({t:walk.t,walk})):[];
 const dates=footDates([footDay(worldMinutes(r)),...moments.map(x=>footDay(x.t)),...walks.map(x=>footDay(x.t))]);
 const lines=(footFilters.walks?moments.concat(walks):moments)
   .filter(x=>selectedDay==='all'||footDay(x.t)===selectedDay)
   .sort((a,b)=>b.t-a.t);
 const shown=lines.slice(0,eventLimit).map(x=>x.walk?footWalkEntry(r,x.walk):x.public?footPublicEntry(r,x.public):footMemoryEntry(r,id,x.row)).join('');
 const hasFilter=selectedDay!=='all'||(walks.length&&!footFilters.walks);
 const blank=hasFilter?footEmpty('这一段时间没有符合条件的记录。','footClearDay'):footEmpty(author?'还没有新的经历，推进时间看看吧。':'还没有看见这个角色和他人公开互动。');
 return `<div class="footFollow">${footProfile(r,id,cast)}
 <section class="panel logpanel footTimeline"><div class="footHead"><h3>${author?'一路见闻':'公开片段'}</h3>
 <div class="footOptions">${walks.length?footFlag('显示行程','footWalks','walks','footPath'):''}${dates}</div></div>
 <div class="thread">${shown||blank}</div>
 ${eventLimit<lines.length?btn('查看更早的记录','moreEvents','down','btn widebtn'):''}</section></div>`
}
