'use strict';
// A collection is a snapshot of a source in one room. A later chapter gets
// a new snapshot, but changing this version's status preserves its ID and text.
function arcStory41(r,line){
 const last=lastBeat(line),o=line.origin,cast=[...line.holders.keys()].filter(who);
 const title=trim(o.subject,45)+' · '+planType(o);
 const body=line.events.map(e=>atMinute(worldMinutes(e))+'　'+e.title+'\n\n'+e.body).join('\n\n');
 return {id:uid(),storyDay:roomDay(last),title,cast,names:cast.map(id=>getLabel(id)),body,spaceId:r.id,originId:o.id,arcEnd:last.id,event:o.subject,canon:false,mood:'自由空间',engine:'自由空间',time:Date.now(),fav:false}
}
function collectionSource41(r,kind,id,entry){
 if(!r||r!==activeRoom()||!fullChronicle())return;
 if(kind==='event'){
  const e=entry||r.log.find(l=>l.id===id);if(!e||e.fact43)return;
  const saved=w.stories.find(s=>s.engine==='自由空间'&&!s.arcEnd&&
   ((s.id===e.storyId&&(!s.spaceId||s.spaceId===r.id))||(s.spaceId===r.id&&s.sourceEvent===id)));
  return {end:id,saved,entry:e,make:()=>eventStory41(r,e)}
 }
 if(kind==='line'){
  const line=getLine(r,id),items=line&&lineEntries(r,line),end=items?.[0]?.id;if(!end)return;
  const saved=w.stories.find(s=>s.spaceId===r.id&&s.lineId===id&&s.lineEnd===end);
  return {end,saved,make:()=>lineStory41(r,line,items)}
 }
 if(kind==='arc'){
  const line=incident(r,id);if(!line?.origin.arc||line.origin.id!==id)return;
  const end=lastBeat(line).id;
  const saved=w.stories.find(s=>s.spaceId===r.id&&s.arcEnd===end);
  return {end,saved,make:()=>arcStory41(r,line)}
 }
}
const collectionTypes41={event:['saveEvent','此事'],line:['lineCollect','整条'],arc:['arcSave','整段']};
function collectionChoices41(kind,id,s){
 const [action,scope]=collectionTypes41[kind];
 const choice=(canon,label)=>{
  const selected=!!s&&!!s.canon===canon;
  return btn(label,action,selected?'check':'','choice41',id,
   'data-as="'+(canon?'canon':'side')+'" aria-pressed="'+selected+'"'+(selected?' disabled':''))
 };
 return (kind==='event'?'':'<small>'+scope+'</small>')+
  choice(true,s?.canon?'已入正史':'写入正史')+choice(false,!s?'存为番外':s.canon?'改为番外':'已存番外')
}
function collect41(r,kind,id,entry){
 const src=collectionSource41(r,kind,id,entry);if(!src)return '';
 return '<span class="collect41" role="group" aria-label="'+collectionTypes41[kind][1]+'收录到故事集" data-room="'+esc(r.id)+'" data-kind="'+kind+'" data-id="'+esc(id)+'" data-end="'+esc(src.end)+'">'+collectionChoices41(kind,id,src.saved)+'</span>'
}
function collectStory41(kind,id,el){
 const r=activeRoom(),src=collectionSource41(r,kind,id);if(!src)return;
 const group=el?.closest?.('.collect41'),mode=el?.dataset?.as;
 if(group&&(group.dataset.room!==r.id||group.dataset.end!==src.end))return toast('经过已更新，请重新打开后收录');
 const canon=mode==='canon';
 if(src.saved&&(!mode||!!src.saved.canon===canon))return;
 if(page==='space')pauseClock();
 const s=src.saved||src.make();
 s.canon=canon;
 if(!src.saved)w.stories.unshift(s);
 if(src.entry)src.entry.storyId=s.id;
 save();
 // Leave the log, expanded details and any open dialog exactly where they are.
 for(const node of $$('.collect41')){
  const d=node.dataset;
  if(d.room===r.id&&d.kind===kind&&d.id===id&&d.end===src.end)node.innerHTML=collectionChoices41(kind,id,s)
 }
 if(page==='books'&&$('#bookResults'))$('#bookResults').innerHTML=bookResults();
 toast(canon?'已写入正史 · 角色知情范围不变':src.saved?'已改为番外':'已存入故事集 · 番外')
}
actions.saveEvent=(id,el)=>collectStory41('event',id,el);
actions.lineCollect=(id,el)=>collectStory41('line',id,el);
actions.arcSave=(id,el)=>collectStory41('arc',id,el);
