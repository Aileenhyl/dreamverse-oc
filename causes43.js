'use strict';
// The source text can be edited later. The accepted excerpt, its readers and
// the effects confirmed at this point in time live in the room's event log.
function validReceipt43(l,id){
 if(!l.fact43)return true;
 if(!('title43'in l)&&!('effects43'in l))return true;
 if(typeof l.title43!=='string'||typeof l.effects43!=='string'||l.effects43.length>100000)return false;
 try{
  const data=JSON.parse(l.effects43);
  return data&&Object.keys(data).length===3&&['itemId','lineId'].every(k=>data[k]===''||id(data[k]))&&
   Array.isArray(data.summary)&&data.summary.length<=10&&data.summary.every(s=>typeof s==='string'&&!!s.trim())
 }catch{return false}
}
function receiptBody43(r,l){
 if(!fullChronicle()||!l.fact43)return '';
 const {summary,itemId,lineId}=JSON.parse(l.effects43||'{"summary":[]}');
 const item=itemId&&keepsakeById(r,itemId),line=lineId&&getLine(r,lineId);
 const names=v=>v.split(',').map(k=>getLabel(k)).join('、');
 const row=(label,value)=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`;
 return `<dl class="factReceipt43">${row('亲历',names(l.witnesses43))}
 ${l.heard43?row('听说',names(l.heard43)+'（由'+getLabel(l.source43,l.na)+'告知）'):''}
 ${summary.length?row('当时的影响',summary.join('\n')):''}
 ${item?row('物品现状',item.name+' · '+(item.owner?getLabel(item.owner)+'持有':'无人持有')+(item.broken?' · 已损坏':'')):''}
 ${line?row('剧情进展',line.title+' · '+(line.closed&&!line.archived42?'已完结':phaseTag(line))+' · '+line.steps+' 段'):''}</dl>`
}
function entryFact43(r,l,first){
 if(!fullChronicle())return '';
 const when=atMinute(worldMinutes(l)),open=roomState40(r).expanded.get(l.id)??first;
 return `<article class="entry logEntry40 factLog43" id="evt-${esc(l.id)}">
 <aside class="stamp40"><time>${esc(when.slice(-5))}</time><span>${esc(when.slice(0,-6))}</span>${footPin(l.place)}</aside>
 <div class="words40"><div class="byline40"><div class="actors40">${l.witnesses43.split(',').filter(who).slice(0,4).map(k=>ava(who(k))).join('')}</div>
 <span>${I('book',15)} 正史写回</span><small>${l.crowd.split(',').length} 人知情</small></div>
 <h4>${esc(l.title43||l.title)}</h4><p class="summaryline">${esc(l.fact)}</p>
 <details class="entrybody" ${open?'open':''} data-id="${esc(l.id)}" data-log40="${esc(l.id)}" data-initial="${open}">
 <summary><span>知情人与后续影响</span>${I('down',15)}</summary>${receiptBody43(r,l)}
 <div class="logactions actionsLog40">${eventBranch44(r,l)}${btn('复制事实','copyEvent','copy','link',l.id)}</div></details></div></article>`
}
function storyImpact43(s){
 if(!fullChronicle()||page!=='books'||!s.canon&&!s.bound43)return '';
 const spaces=w.spaces||[];
 const rows=s.bound43?spaces.flatMap(r=>r.log.filter(l=>l.fact43&&l.storyId===s.id).map(l=>({r,l}))):[];
 const available=spaces.some(r=>r.cast.some(k=>here(r,k)));
 const label=rows.length?'再写一条':'写回自由空间';
 const hint=available?'选择要写入的事实和知情人。':'请先在自由空间开启一场模拟，再来选择知情人。';
 const action=s.canon?`<div class="applyLine43"><span>${esc(hint)}</span>${available?btn(label,'writeback43','feather','btn soft',s.id):''}</div>`:'';
 const log=rows.length?`<details><summary>写回记录 · ${rows.length}</summary><p>原文修改或改为番外后，已生效的事实仍会保留。</p>
 ${rows.map(({r,l})=>`<article><b>${esc(r.name)} · ${esc(atMinute(worldMinutes(l)))}</b><p>${esc(l.fact)}</p>${receiptBody43(r,l)}</article>`).join('')}</details>`:'';
 return action||log?`<div class="storyImpact43">${action}${log}</div>`:''
}
// Only one source and one space can be edited in the open reader. Changes to
// either invalidate the preview. A repeat click cannot replay a saved effect.
let writeSession43=null;
modal.addEventListener('close',()=>{if(!modal.open)writeSession43=null});
function currentWrite43(x){
 return !!x&&x.world===w&&page==='books'&&fullChronicle()&&x.s.canon&&findStory(x.s.id)===x.s&&
  x.title===x.s.title&&x.body===x.s.body&&w.spaces?.includes(x.r)&&!player39(x.r)
}
const castForFact43=r=>r.cast.filter(id=>here(r,id));
const namesFor43=ids=>ids.map(id=>getLabel(id)).join('、');
function excerpts43(body){
 const parts=[];
 for(const t of body.split(/\n+|(?<=[。？！!?])(?=[^”」』])/u)){
  const clean=t.trim();if(!clean)continue;
  for(let a=0;a<clean.length;a+=2000)parts.push(clean.slice(a,a+2000))
 }
 return parts
}
function beginWrite43(s,r){
 const parts=excerpts43(s.body);
 const original=s.spaceId===r.id&&['自由空间','剧情线'].includes(s.engine);
 const text=original?'':parts[0]||'';
 return {s,r,world:w,title:s.title,body:s.body,parts,limit:8,form:{text43:text},preview:null}
}
actions.writeback43=id=>{
 const s=findStory(id);if(!s?.canon||!fullChronicle()||page!=='books')return;
 const rooms=(w.spaces||[]).filter(r=>castForFact43(r).length);
 const r=rooms.find(o=>o.id===s.spaceId)||rooms.find(o=>o===activeRoom())||rooms[0];
 if(!r)return toast('请先在自由空间开启一场模拟');
 writeSession43=beginWrite43(s,r);
 showWrite43()
};
function extractList43(x){
 const more=x.parts.length-x.limit;
 return x.parts.slice(0,x.limit).map((p,i)=>btn(p,'extract43','','quote43',i)).join('')+(more>0?btn('更多原文 · 还剩 '+more+' 句','moreExtract43','down','link'):'')
}
function awareness43(r,f){
 const cast=castForFact43(r);
 return {witnesses:cast.filter(id=>f['know43_'+id]==='direct'),heard:cast.filter(id=>f['know43_'+id]==='heard'),unaware:cast.filter(id=>!['direct','heard'].includes(f['know43_'+id]))}
}
function sourceSelect43(ids,selected){
 return (ids.length?'':opt('','请先选择亲历者',''))+personOpts(ids,selected)
}
function showWrite43(){
 const x=writeSession43;if(!currentWrite43(x))return toast('请重新打开这篇正史');
 const {s,r,form:f}=x;
 const {witnesses,heard}=awareness43(r,f);
 const options=(w.spaces||[]).filter(o=>castForFact43(o).length).map(o=>opt(o.id,o.name+(o.id===w.spaceId?' · 当前':''),r.id)).join('');
 const people=castForFact43(r).map(k=>{
  const name='know43_'+k,mode=f[name]||'none';
  return `<div class="knower43">${ava(who(k))}<b>${esc(getLabel(k))}</b>
  <div class="modes43" role="group" aria-label="${esc(getLabel(k))}的知情方式">
  ${[['direct','亲历'],['heard','听说'],['none','不知情']].map(([val,label])=>`<label><input type="radio" data-change="knowing43" name="${esc(name)}" value="${val}" ${mode===val?'checked':''} aria-label="${esc(getLabel(k))} · ${label}"><span>${label}</span></label>`).join('')}</div></div>`
 }).join('');
 const source=s.spaceId===r.id&&['自由空间','剧情线'].includes(s.engine);
 const previous=r.log.filter(l=>l.fact43&&l.storyId===s.id);
 show('写回自由空间',`<form id="editor" class="bind43">
 <div class="writeTitle43"><small>正史</small><b>${esc(s.title)}</b></div>
 <label class="field">生效空间<select name="room43" data-change="target43">${options}</select></label>
 <p class="timeNote43">${I('clock',14)} ${esc(atMinute(worldMinutes(r)))} · 按该空间的当前时间记录</p>
 ${source?'<p class="note43">这篇故事来自本空间，原来的经历已保留。请只补充新的事实。</p>':''}
 ${previous.length?`<details class="before43"><summary>本空间已写回 ${previous.length} 条</summary>${previous.map(l=>'<p>'+esc(l.fact)+'</p>').join('')}</details>`:''}
 <h3>采纳的事实</h3>
 <details class="extract43"><summary>${I('book',16)} 从原文选一句</summary><div id="excerpts43">${extractList43(x)}</div></details>
 <textarea aria-label="采纳的事实" name="text43" maxlength="2000" rows="3" placeholder="例如，伊芙琳在旧灯塔找到一封没有署名的信。" required>${esc(f.text43)}</textarea>
 <p>可以改写。所有知情人都会记住这段内容，有不同知情范围时请分开写。</p>
 <h3>谁知道这件事</h3><p>至少一位亲历者。未选中的人不会获得这段记忆。</p>
 <div class="knowers43">${people}</div>
 <label class="field source43" ${heard.length?'':'hidden'}>由哪位亲历者转告<select name="source43">${sourceSelect43(witnesses,f.source43)}</select></label>
 ${effectsForm43(r,{...f,witnesses,heard})}</form>`,btn('返回故事','read','back','btn',s.id)+btn('预览影响','reviewFact43','eye','btn primary',s.id),'medium bindDialog43')
}
actions.moreExtract43=()=>{
 const x=writeSession43;if(!currentWrite43(x))return;
 x.limit+=12;$('#excerpts43',modal).innerHTML=extractList43(x)
};
actions.extract43=i=>{
 const x=writeSession43;if(!currentWrite43(x)||!x.parts[i])return;
 const field=$('[name=text43]',modal);field.value=x.parts[i];$('.extract43',modal).open=false;field.focus()
};
changes.target43=el=>{
 const x=writeSession43;if(!currentWrite43(x))return;
 const r=w.spaces.find(o=>o.id===el.value);if(!r||!castForFact43(r).length||r===x.r)return;
 const text=$('[name=text43]',modal).value;
 writeSession43=beginWrite43(x.s,r);
 writeSession43.form.text43=text;
 showWrite43();toast('已切换空间，请重新选择知情人和影响')
};
changes.knowing43=()=>{
 const x=writeSession43;if(!currentWrite43(x))return;
 const {witnesses,heard}=awareness43(x.r,Object.fromEntries(new FormData($('#editor',modal))));
 const select=$('[name=source43]',modal);
 select.innerHTML=sourceSelect43(witnesses,select.value);select.closest('label').hidden=!heard.length;
 syncEffects43(x.r,witnesses,heard)
};
function factDraft43(x,f){
 if(!currentWrite43(x)||f.room43!==x.r.id)return {error:'空间已切换，请重新打开这篇故事。'};
 const {s,r}=x,text=f.text43?.trim();
 if(!text||text.length>2000)return {error:'请写下一条不超过 2000 字的事实。'};
 const normalized=t=>t.replace(/\s+/g,'').replace(/[。！？.!?]+$/,'');
 const same=t=>t&&normalized(t)===normalized(text);
 if(!normalized(text))return {error:'请写下具体发生的事。'};
 if(r.log.some(l=>l.fact43&&same(l.fact)))return {error:'这个空间已经写入过相同的事实，请查看写回记录。'};
 if(s.spaceId===r.id&&['自由空间','剧情线'].includes(s.engine)&&r.log.some(l=>
  (l.id===s.sourceEvent||l.storyId===s.id||s.lineId&&l.lineId===s.lineId||s.arcEnd&&(l.id===s.originId||l.ref===s.originId))&&
  [l.body,l.summary,l.fact].some(same)))return {error:'这段经历已在原空间发生，请只补充新的事实。'};
 const {witnesses,heard,unaware}=awareness43(r,f);
 if(!witnesses.length)return {error:'请选择至少一位亲历者。'};
 const source=heard.length?f.source43:'';
 if(heard.length&&!witnesses.includes(source))return {error:'请选择由哪位亲历者转告。'};
 const {error,data,summary}=parseEffects43(r,f,witnesses,heard);
 if(error)return {error};
 return {now:worldMinutes(r),count:r.log.length,head:r.log[0]?.id||'',text,storyId:s.id,witnesses,heard,source,unaware,data,summary}
}
actions.reviewFact43=id=>{
 const x=writeSession43;if(!currentWrite43(x)||id!==x.s.id)return;
 const f=formVals();if(!f)return;
 const p=factDraft43(x,f);
 if(p.error)return toast(p.error);
 x.form=f;x.preview=p;
 const list=(label,ids)=>ids.length?`<div><dt>${label}</dt><dd>${esc(namesFor43(ids))}</dd></div>`:'';
 const effects=p.summary.length?`<h3>同时生效</h3><ul>${p.summary.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'';
 show('预览影响',`<div class="bind43 review43"><div class="writeTitle43"><small>${I('planet',15)} 生效空间</small><b>${esc(x.r.name)}</b></div>
 <p>${esc(atMinute(p.now))} · 仅在此空间生效</p>
 <h3>《${esc(x.s.title)}》</h3><blockquote>${esc(p.text)}</blockquote>
 <dl class="factReceipt43">${list('亲历',p.witnesses)}${p.heard.length?list('听说',p.heard)+'<div><dt>转告人</dt><dd>'+esc(getLabel(p.source))+'</dd></div>':''}${list('不知情',p.unaware)}</dl>${effects}
 <p class="caution43">确认后先保存写回前的时间节点，再写入事实，不推进时钟。以后修改原文、改为番外或删除故事，已生效的记忆和影响仍会保留。</p></div>`,
 btn('返回修改','reviseFact43','back','btn',id)+btn('确认写回','applyFact43','check','btn primary',id),'medium bindDialog43')
};
actions.reviseFact43=id=>{
 const x=writeSession43;if(!currentWrite43(x)||!x.preview||id!==x.s.id)return;
 x.preview=null;showWrite43()
};
function stageFact43(x,p){
 // Stage all effects on a detached room. Prior events are immutable and
 // shared with the old room until the single successful swap below.
 const {r,s}=x,{log,nodes,...rest}=r;
 const next=structuredClone(rest);
 next.log=log.slice();next.nodes=nodes?.slice()||[];
 takeNode(next,'turn','写回前 · '+trim(s.title,32));
 const l=appendFact43(next,{...p,id:uid()});
 if(!l)throw Error('未能写入事实，请重新核对知情人。');
 const refs=commitEffects43(next,p.data,l.id,s.id);
 l.title43=s.title;
 l.effects43=JSON.stringify({summary:p.summary,...refs});
 const safe=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(id)&&!['constructor','prototype','__proto__'].includes(id);
 if(!validFact43(l,safe)||!validReceipt43(l,safe)||!validShifts(l,safe)||!validItems(next,safe)||!validWeave(next,safe))
  throw Error('未能保存这些变化，请检查物品、信任和剧情线设置。');
 return {next,l}
}
actions.applyFact43=id=>{
 const x=writeSession43;
 if(!x?.preview||id!==x.s.id)return;
 if(!currentWrite43(x))return toast('故事或空间已更改，请重新打开正史。');
 const p=factDraft43(x,x.form);
 if(p.error)return toast(p.error);
 if(JSON.stringify(p)!==JSON.stringify(x.preview))return toast('影响已变化，请返回重新预览。');
 let result;
 try{result=stageFact43(x,p)}catch(e){return toast(e.message||'写回失败，空间没有改变。')}
 const {next,l}=result;
 w.spaces[w.spaces.indexOf(x.r)]=next;
 x.s.bound43=true;writeSession43=null;
 save();render();
 show('已写回自由空间',`<div class="bind43 review43"><div class="writeTitle43"><small>${I('check',16)} 已生效</small><b>${esc(next.name)}</b></div>
 <blockquote>${esc(l.fact)}</blockquote>${receiptBody43(next,l)}
 <p>写回记录保存在这篇故事和空间纪事中。要比较不同走向，可从「世界日历 → 时间存档」里的写回前节点另开分支。</p></div>`,
 btn('返回故事','read','back','btn',id)+btn('完成','close','check','btn primary'),'medium bindDialog43')
};
