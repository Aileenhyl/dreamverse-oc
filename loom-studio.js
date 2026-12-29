'use strict';
// A whole chronicle is an author document. Rehearsals rebuild context from
// witnessed incidents, including when the author marks a collection as canon.
function linePicker(d,r){
 const existing=new Set(r.log.flatMap(l=>[l.lineId,l.crossId]));
 const choices=storyLines(r).filter(t=>existing.has(t.id));
 if(!choices.length)return '';
 return `<label class="loomPicker">剧情线<select aria-label="选择剧情线" data-change="focusLine">${opt('','全部事件',d.focusLine)}${choices.map(t=>opt(t.id,t.title+' · '+phaseTag(t),d.focusLine)).join('')}</select></label>`
}
changes.focusLine=e=>editDraft(d=>{d.focusLine=e.value;d.memoryRef='';refreshRecall()});
function lineRecall(r,d){
 const t=getLine(r,d.focusLine);
 if(!t)return;
 for(const e of lineEntries(r,t)){
  if(d.memoryRef&&e.id!==d.memoryRef)continue;
  const l=incident(r,e.id);
  if(l&&d.cast.some(k=>l.holders.has(k)))return l
 }
}
function weavePassage({r,line,know,out}){
 const o=line.origin,c=know[0].c,other=know[1]?.c;
 if(out.length)return c.name+'顿了顿。'+out[0].c.name+'没有经历过那件事，见状也跟着停了下来。'+c.name+'把想说的话又压了回去，只朝来路望了一眼。';
 const fact=trim(know[0].k.statement,230);
 const recall=c.name+'还记得'+(o.place?'那回在'+o.place:'那天')+'的情形。'+endMark(fact);
 if(!other)return recall+'\n\n'+c.name+(o.truthTo?'这才明白，自己起初想错了多少事。':o.beat==='echo'?'静静坐了一会儿，终于把这一页翻了过去。':'在心里把那一幕过了一遍，有个细节怎么也忘不掉。');
 const careful=stageBond(r,other,c).cool||o.delta<0;
 const words=characterLine(other,c,careful?'nervous':'calm',o.decision==='tell'?(other.id===o.b?'那天你跟我说的话，我一直记着。':'我那天说的每一句话，都是真的。'):careful?'上次的事，还是先说清楚吧。':o.beat==='echo'?'你看，都过去这么久了。':'上回没来得及问，后来呢？');
 return recall+'\n\n'+(words?'“'+words+'”':'')+other.name+(careful?'留在了原地，等对方先开口。':'看了过来，这一次并没有急着离开。')
}
function weavePrompt(mem){
 const {line,know,out}=mem;
 if(out.length)return know.map(p=>p.c.name).join('、')+'经历过一件私事。'+out.map(p=>p.c.name).join('、')+'不知情。仅描写知情者保留或迟疑的动作，禁止补写这件事的内容。';
 return '以下仅为在场角色共同经历的片段，不推断隐情或其他人知道什么。'+trim(knownFact(line.origin),340)
}
actions.lineWrite=id=>{
 const r=lineHost(),t=getLine(r,id);if(!t)return;
 const latest=lineEntries(r,t)[0];if(!latest)return;
 const cast=[latest.a,latest.b].filter(k=>k&&who(k));
 if(!cast.length)return toast('当时的角色已不在这个世界');
 newDraft(cast,null,{memorySpace:r.id,memoryRef:latest.id,focusLine:id,event:cast.length>1?'再见面时，两个人都想起了那天的事。':'隔了几天，一个熟悉的细节又浮上心头。'})
};
actions.lineCollect=id=>{
 const r=lineHost(),t=getLine(r,id);if(!t)return;
 const items=lineEntries(r,t),latest=items[0];if(!latest)return;
 const found=w.stories.find(s=>s.lineId===id&&s.spaceId===r.id&&s.lineEnd===latest.id);
 if(found)return actions.read(found.id);
 const cast=[...new Set(items.flatMap(l=>[l.a,l.b]).filter(Boolean))];
 const body=items.reverse().map(l=>atMinute(worldMinutes(l))+'　'+l.place+'　·　'+l.title+'\n'+[l.na,l.nb].filter(Boolean).join('、')+(l.decision?'　·　'+loomRoutes[l.decision]:'')+'\n\n'+l.body).join('\n\n＊　＊　＊\n\n');
 const s={id:uid(),storyDay:roomDay(latest),spaceId:r.id,lineId:id,lineEnd:latest.id,originId:'',title:t.title,body,cast,names:cast.map(k=>getLabel(k)),event:'',canon:false,mood:'自然',engine:'剧情线',time:Date.now(),fav:false};
 w.stories.unshift(s);loomRefresh();actions.read(s.id);toast('已按时间顺序收入故事集')
};
function lineBookOptions(){
 const list=new Map();
 for(const s of w.stories){
  if(!s.lineId)continue;
  const r=w.spaces?.find(v=>v.id===s.spaceId),t=getLine(r,s.lineId);
  list.set(s.spaceId+'/'+s.lineId,(r?.name||'旧空间')+' · '+(t?.title||s.title))
 }
 return [...list]
}
function storyLineLink(s){
 if(!s.lineId)return '';
 const r=w.spaces?.find(v=>v.id===s.spaceId),t=getLine(r,s.lineId);
 return t?btn(t.title+' · 查看剧情线','pairLine','weave','link',s.lineId,'data-room="'+esc(r.id)+'"'):''
}
function lineShelf(){
 const rooms=(w.spaces||[]).filter(r=>r.lines?.length);
 if(!rooms.length)return '';
 return `<details class="loomShelf"><summary>${I('weave',17)} 各空间的剧情线 <span class="count">${rooms.reduce((n,r)=>n+r.lines.length,0)}</span></summary>${rooms.map(r=>`<h4>${esc(r.name)}</h4>${r.lines.map(t=>btn(t.title+' · '+phaseTag(t),'pairLine','weave','loomLink',t.id,'data-room="'+esc(r.id)+'"')).join('')}`).join('')}</details>`
}
// Only script-generated speech is styled. Never transform authored directions.
function weaveSpeech(c,other,tag,s){
 return s.replace(/“([^”]+)”/g,(_,words)=>{
  const line=characterLine(c,other,tag,words);
  return line?'“'+line+'”':''
 })
}
function templateSpeech(s,a,b,tag){
 return s.replace(/“([^”]+)”/g,(whole,words,start)=>{
  const before=s.slice(0,start),after=s.slice(start+whole.length);
  const k=['A','B'].find(k=>after.startsWith('{'+k+'}')||new RegExp('\\{'+k+'\\}[^，。！？“”]{0,12}(?:说|道|问|答|笑|喊|叫|应|嘀咕|低语)[：，]?$').test(before));
  if(!k)return whole;
  return weaveSpeech(k==='A'?a:b,k==='A'?b:a,tag,whole)
 })
}
