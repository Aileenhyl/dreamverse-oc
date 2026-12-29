'use strict';
// Each world keeps its own drafts, separate from stories and the AI studio.
// A revision owns its text and cast until the author explicitly confirms it.
let writer41=null;
const canWrite41=()=>page==='books'&&!!w&&authorStudio();
const writing41=()=>canWrite41()&&writer41?.world===w?writer41.draft:null;
const manuscripts41=()=>w.manuscripts41||[];
const original41=d=>d.source&&w.stories.find(s=>s.id===d.source&&s.engine==='自创');
// Existing published text keeps its current category, including after a manual reclassification.
// Drafts made in V4.1 may not yet have a destination. Ask on preview in that case only.
const writerGroup41=d=>original41(d)?.canon??d.canon;
const groupLabel41=canon=>canon===true?'正史':canon===false?'番外':'';
const byline41=d=>d.cast.map((id,i)=>who(id)?.name||d.names[i]||'已删除角色');
function validWriter41(list,id){
 if(!Array.isArray(list))return false;
 const seen=new Set(),sources=new Set();
 return list.every(d=>{
  if(!d||!id(d.id)||seen.has(d.id)||Object.keys(d).some(k=>!['id','source','title','body','cast','names','time','canon'].includes(k)))return false;
  if('canon' in d&&typeof d.canon!=='boolean')return false;
  if(d.source!==''&&(!id(d.source)||sources.has(d.source)))return false;
  seen.add(d.id);if(d.source)sources.add(d.source);
  return typeof d.title==='string'&&typeof d.body==='string'&&Number.isFinite(d.time)&&Math.abs(d.time)<=8640000000000000&&
    Array.isArray(d.cast)&&d.cast.every(id)&&new Set(d.cast).size===d.cast.length&&
    Array.isArray(d.names)&&d.cast.length===d.names.length&&d.names.every(n=>typeof n==='string')
 })
}
function wordCount41(text){
 let n=0;for(const c of text)if(!/\s/u.test(c))n++;
 return n.toLocaleString('zh-CN')+' 字'
}
function writerTools41(){
 if(!canWrite41())return '';
 const n=manuscripts41().length,section=bookMode==='正史'||bookMode==='番外';
 const write=section?btn('写'+bookMode,'newStory41','feather','btn primary'):'';
 const draft=n?btn('草稿箱 '+n,'drafts41','archive'):'';
 const hint=!section&&!draft&&w.stories.length?'<span class="writeHint411">选「正史」或「番外」开始写作</span>':'';
 return '<div class="writerTools41">'+hint+draft+write+'</div>'
}
function statusWriter41(){
 if(saveState==='尚未保存')return '保存失败，请导出备份';
 if(writer41.dirty)return '正在保存…';
 return '草稿自动保存在当前浏览器'
}
function flushWriter41(){
 if(!writer41?.dirty)return;
 clearTimeout(writer41.timer);
 writer41.dirty=false;
 save(writer41.world);
 const status=$('#writerStatus41');
 if(status&&writing41())status.textContent=statusWriter41()
}
function leaveWriter41(){
 flushWriter41();writer41=null
}
window.addEventListener('pagehide',flushWriter41);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushWriter41()});
function markWriter41(){
 const d=writing41();if(!d)return;
 if(!manuscripts41().includes(d)){
  if(!d.title.trim()&&!d.body.trim()&&!d.cast.length)return;
  (w.manuscripts41??=[]).push(d)
 }
 d.time=Date.now();
 // Also persist during continuous typing, even if the author never pauses.
 if(writer41.dirty)return;
 writer41.dirty=true;
 writer41.timer=setTimeout(flushWriter41,700);
 const status=$('#writerStatus41');if(status)status.textContent=statusWriter41()
}
function openWriter41(d,focusTitle=false){
 if(!canWrite41())return;
 leaveWriter41();modal.close();
 writer41={world:w,draft:d,dirty:false};
 render();window.scrollTo(0,0);
 if(focusTitle)$('#writerTitle41')?.focus?.({preventScroll:true})
}
function newManuscript41(s){
 const cast=[...new Set(s?.cast||[])];
 return {id:uid(),source:s?.id||'',title:s?.title||'',body:s?.body||'',cast,
  names:cast.map(id=>who(id)?.name||s.names[s.cast.indexOf(id)]||'已删除角色'),time:Date.now()}
}
actions.newStory41=()=>{
 if(!canWrite41()||!['正史','番外'].includes(bookMode))return;
 openWriter41({...newManuscript41(),canon:bookMode==='正史'},true)
};
actions.editStory41=id=>{
 if(!canWrite41())return;
 const s=findStory(id);if(s?.engine!=='自创')return;
 const d=manuscripts41().find(m=>m.source===id);
 openWriter41(d||newManuscript41(s));
 if(d)toast('已打开上次的修改稿，原文仍保留在故事集')
};
actions.backWriter41=()=>{
 if(!writing41())return;
 leaveWriter41();render();window.scrollTo(0,0)
};
actions.keepWriter41=()=>{
 const d=writing41();if(!d)return;
 if(!d.title.trim()&&!d.body.trim()&&!d.cast.length)return toast('先写下标题或正文吧');
 markWriter41();flushWriter41();
 if(saveState!=='尚未保存')toast('已存入草稿箱')
};
document.addEventListener('keydown',e=>{
 if(!writing41()||modal.open||confirmBox.open||e.isComposing||e.shiftKey||e.altKey)return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){
  e.preventDefault();if(!e.repeat)actions.keepWriter41()
 }
});
actions.drafts41=()=>{
 if(!canWrite41())return;
 const drafts=[...manuscripts41()].sort((a,b)=>b.time-a.time);
 const rows=drafts.map(d=>`<article class="draftRow41">
  <button type="button" data-act="resumeWriter41" data-id="${esc(d.id)}">
   <strong>${esc(d.title.trim()||'未命名故事')}</strong>
   <span>${esc(trim(d.body.trim(),70)||'还没有正文')}</span>
   <small>${groupLabel41(writerGroup41(d))||'未选分类'} · ${original41(d)?'修改稿 · ':''}${wordCount41(d.body)} · ${new Date(d.time).toLocaleString('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</small>
  </button>${ib('删除草稿','deleteWriter41','trash',d.id,'iconbtn erase')}
 </article>`).join('');
 show('草稿箱',rows||'<p class="sub">这里还没有草稿。</p>','','medium')
};
actions.resumeWriter41=id=>{
 if(!canWrite41())return;
 const d=manuscripts41().find(m=>m.id===id);if(d)openWriter41(d)
};
actions.deleteWriter41=id=>{
 if(!canWrite41())return;
 const d=manuscripts41().find(m=>m.id===id);if(!d)return;
 confirmDo('删除这份草稿？','《'+(d.title.trim()||'未命名故事')+'》的草稿将永久删除。已收录的故事不受影响。',()=>{
  if(!canWrite41()||!manuscripts41().includes(d))return;
  w.manuscripts41=manuscripts41().filter(m=>m!==d);
  save();render();if(manuscripts41().length)actions.drafts41();else modal.close()
 })
};
function writerCast41(d){
 const names=byline41(d);
 if(!names.length&&!w.chars.length)return '<span class="solo41">未指定角色</span>';
 return `<button type="button" class="writerCast41" data-act="chooseCast41">${I('users',17)}<span>${esc(names.join('、')||'添加出场角色（可选）')}</span>${I(names.length?'edit':'plus',15)}</button>`
}
actions.chooseCast41=()=>{
 const d=writing41();if(!d)return;
 const missing=d.cast.flatMap((id,i)=>who(id)?[]:[{id,name:d.names[i]}]);
 const choices=[...w.chars,...missing].map(c=>`<label><input type="checkbox" value="${esc(c.id)}" ${d.cast.includes(c.id)?'checked':''}>
  ${who(c.id)?ava(c):I('user',22)}<span>${esc(c.name)}${who(c.id)?'':'（已删除）'}</span></label>`).join('');
 show('出场角色','<p class="writerNote41">可多选，也可以不指定出场角色。</p><div class="castPicker41">'+choices+'</div>',
  btn('取消','close')+btn('确定','applyCast41','','btn primary'))
};
actions.applyCast41=()=>{
 const d=writing41();if(!d)return;
 const cast=$$('.castPicker41 input:checked',modal).map(el=>el.value);
 const names=cast.map(id=>who(id)?.name||d.names[d.cast.indexOf(id)]||'已删除角色');
 d.cast=cast;d.names=names;modal.close();
 $('#writerActors41').innerHTML=writerCast41(d);markWriter41()
};
function writerPage41(){
 const d=writing41();if(!d)return '';
 const original=original41(d),section=groupLabel41(writerGroup41(d));
 return `<section class="writer41">
 <div class="writerBar41">${btn('返回故事集','backWriter41','back','link')}
  <div class="spacer"></div>${btn('保存草稿','keepWriter41','save')}${btn(original?'预览修改':'预览收录','previewWriter41','book','btn primary')}
 </div>
 <div class="writerSheet41 panel">
  <h1>${I('feather',19)}${original?'修改'+(section||'正文'):section?'写'+section:'继续写作'}</h1>
  ${original?'<p class="writerNote41">确认更新前，故事集会保留原文。</p>':d.source?'<p class="writerNote41">原故事已删除，这份草稿可作为新故事收录。</p>':''}
  <input id="writerTitle41" aria-label="故事标题" placeholder="故事标题" data-input="writerTitle41" value="${esc(d.title)}" autocomplete="off">
  <div id="writerActors41">${writerCast41(d)}</div>
  <textarea id="writerBody41" class="prose" aria-label="故事正文" data-input="writerBody41" placeholder="在这里写下故事的第一句……">
${esc(d.body)}</textarea>
  <footer><span>${I('cloud',16)}<span id="writerStatus41" role="status">${statusWriter41()}</span></span><span id="writerCount41">${wordCount41(d.body)}</span></footer>
 </div></section>`
}
inputs.writerTitle41=el=>{
 const d=writing41();if(!d)return;
 d.title=el.value;markWriter41()
};
inputs.writerBody41=el=>{
 const d=writing41();if(!d)return;
 d.body=el.value;$('#writerCount41').textContent=wordCount41(d.body);markWriter41()
};
function readyWriter41(d){
 if(!d)return false;
 if(!d.title.trim()){toast('请填写故事标题');$('#writerTitle41')?.focus?.();return false}
 if(!d.body.trim()){toast('请写下故事正文');$('#writerBody41')?.focus?.();return false}
 return true
}
actions.previewWriter41=()=>{
 const d=writing41();if(!readyWriter41(d))return;
 flushWriter41();
 const original=original41(d),target=writerGroup41(d),section=groupLabel41(target);
 const accept=(mode,label)=>btn(label,'publishWriter41','',mode==='extra'&&!section?'btn':'btn primary',mode);
 const foot=btn('返回修改','close')+'<div class="spacer"></div>'+(original?
  btn('确认更新原文','publishWriter41','check','btn primary','update'):
  (target!==true?accept('extra','存为番外'):'')+(target!==false?accept('canon','写入正史'):''));
 const note=original?'确认后将替换原文，保留原来的分类和收藏状态。已写回的事实不会跟随修改。':
  (section?'将收录到「'+section+'」。':'这份旧草稿尚未分类，请选择正史或番外。')+'正文不会自动写入角色记忆。正史收录后可在故事里点「写回自由空间」。';
 show('预览'+(section||'故事'),`<p class="writerNote41">${note}</p><h3>${esc(d.title.trim())}</h3>
  <div class="storymeta">${esc(byline41(d).join('、')||'未指定角色')} · ${wordCount41(d.body)}</div>
  <div class="prose">${esc(d.body)}</div>`,foot,'medium writerPreview41')
};
actions.publishWriter41=mode=>{
 const d=writing41();if(!readyWriter41(d))return;
 const original=original41(d);
 if(original?mode!=='update':!['canon','extra'].includes(mode))return;
 if(!original&&typeof d.canon==='boolean'&&d.canon!==(mode==='canon'))return;
 const changes={title:d.title.trim(),body:d.body,cast:[...d.cast],names:byline41(d)};
 if(original)Object.assign(original,changes);
 else w.stories.unshift({...changes,id:uid(),event:'',canon:mode==='canon',fav:false,mood:'自然',engine:'自创',time:Date.now()});
 clearTimeout(writer41.timer);writer41=null;
 w.manuscripts41=manuscripts41().filter(m=>m!==d);
 bookMode=groupLabel41(original?.canon??(mode==='canon'));bookQuery='';resetBookDates();
 modal.close();save();render();window.scrollTo(0,0);
 if(saveState!=='尚未保存')toast(original?'已更新原文':mode==='canon'?'已收录正史 · 打开故事可写回自由空间':'已存为番外')
};
