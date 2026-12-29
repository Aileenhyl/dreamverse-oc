'use strict';
// A written fact is not a meeting. Its only optional relationship effect is
// the one directed trust change explicitly selected in the author's preview.
bondCauses.canon43='正史中的经历';
function validTrustEffect43(l,id,known){
 if(!Array.isArray(l.shifts)||l.shifts.length>1)return false;
 if(!l.shifts.length)return true;
 const row=l.shifts[0];
 return Array.isArray(row)&&row.length===11&&id(row[0])&&id(row[1])&&row[0]!==row[1]&&new Set(known).has(row[0])&&
  row[2]==='canon43'&&Number.isInteger(row[4])&&row[4]!==0&&Math.abs(row[4])<=100&&
  row.slice(3).every((v,i)=>i===1||v===0)
}
function effectKnown43(r,witnesses=[],heard=[]){
 return [...new Set([...witnesses,...heard])].filter(k=>here(r,k))
}
function effectTrust43(r,a,b,direction,points){
 if(!here(r,a)||!here(r,b)||a===b)return {error:'请选择两位不同的角色。'};
 if(initialEdge(a,b)?.fixedTie||bondLimits(a,b,r).has('trust'))return {error:'这个方向的信任已锁定，请更换角色或取消调整。'};
 if(!['up','down'].includes(direction)||!/^\d{1,3}$/.test(points)||+points<1||+points>100)return {error:'请填写 1 至 100 的整数。'};
 const before=trustOf(r,a,b),after=maxMin(before+(direction==='up'?1:-1)*Number(points));
 if(after===before)return {error:'信任已达到边界，请更换方向或取消调整。'};
 const values=hideFeelings()?(after>before?'上升':'下降'):before+' → '+after;
 return {data:{a,b,before,after},label:getLabel(a)+' 对 '+getLabel(b)+' 的信任 '+values}
}
function effectPeople43(ids,value,optional=false){
 const list=optional?opt('','无人知情',value):ids.length?'':opt('','请先选择知情人','');
 return list+personOpts(ids,value)
}
function effectsForm43(r,d={}){
 const known=effectKnown43(r,d.witnesses,d.heard),crew=r.cast.filter(k=>here(r,k));
 const select=(label,name,options,change='')=>`<label class="field">${label}<select name="${name}" ${change?'data-change="'+change+'"':''}>${options}</select></label>`;
 const check=(name,label)=>`<label class="checkline"><input type="checkbox" name="${name}" ${d[name]?'checked':''}>${label}</label>`;
 const numeric=(name,label,value)=>`<label class="field">${label}<input inputmode="numeric" name="${name}" value="${esc(d[name]??value)}" data-input="efPreview43" autocomplete="off" maxlength="4"></label>`;
 const options=(map,current)=>Object.entries(map).map(([id,label])=>opt(id,label,current)).join('');
 const pair=(a,b)=>`<div class="efPair43">${a}${b}</div>`;
 const group=(name,label,fields,icon)=>`<div class="efBlock43"><label class="efHead43"><input type="checkbox" name="${name}" ${d[name]?'checked':''}>${I(icon,17)}${label}</label><div class="efFields43">${fields}</div></div>`;
 const actor=known.includes(d.efActor)?d.efActor:known[0],from=known.includes(d.efFrom)?d.efFrom:known[0];
 const targets=[...new Set([...known,...crew])].filter(k=>k!==from);
 const to=targets.includes(d.efTo)?d.efTo:targets[0];
 const preview=effectTrust43(r,from,to,d.efDirection||'up',d.efDelta??5);
 const item=field('物品名称','efName',d,'例如，母亲留下的信',0,42)+
  pair(select('持有人','efOwner',effectPeople43(known,d.efOwner)),select('物品类型','efType',opts(keepsakeTypes,d.efType||keepsakeTypes[0])));
 const trust=pair(select('谁的信任','efFrom',effectPeople43(known,from),'efFrom43'),select('对谁','efTo',personOpts(targets,to),'efPreview43'))+
  pair(select('变化方向','efDirection',options({up:'增加',down:'减少'},d.efDirection||'up'),'efPreview43'),numeric('efDelta','调整点数（1–100）',5))+
  `<output class="efHint43" id="efTrust43" aria-live="polite">${esc(preview.label||preview.error)}</output><p>只改变前者的信任，对方不会因此得知这件事。</p>`;
 const line=field('剧情线名称','efTitle',d,'例如，灯塔的来信',0,60)+
  pair(select('调查者','efActor',effectPeople43(known,actor),'efActor43'),select('知道真相的人','efKeeper',effectPeople43(known.filter(k=>k!==actor),d.efKeeper,true)))+
  field('表面线索','efClue',d,'调查者最先发现了什么？',2,1000)+field('背后的真相','efTruth',d,'最初只有指定知情人才知道',2,1000)+
  pair(select('分类','efCategory',options(lineCategories42,d.efCategory||'side')),select('推进模式','efMode',options({'':'跟随空间（'+loomModes[loomMode(r)]+'）',...loomModes},d.efMode||'')))+
  pair(numeric('efDays','推迟天数（0–3650）',0),select('触发条件','efGate',options({auto:'到期后自动触发',confirm:'到期后由我确认'},d.efGate||'auto')))+
  `<output class="efHint43" id="efDate43" aria-live="polite">${esc(effectDate43(r,d.efDays??0))}</output>
  <div class="efNeeds43">${check('efRequireItem','调查者需持有上面新增的物品')}</div>`;
 return `<section class="effects43" data-room="${esc(r.id)}" aria-label="其他影响">
 <h3>其他影响 <small>可多选</small></h3>
 ${group('efItem','新增物品',item,'keepsake')}
 ${group('efTrust','调整单向信任',trust,'net')}
 ${group('efLine','埋下剧情线',line,'weave')}
 </section>`
}
function effectDate43(r,value){
 return /^\d{1,4}$/.test(value)&&+value<=3650?'最早可在 '+dateLabel(roomDay(r)+Number(value))+' 触发。':'请填写 0 至 3650 的整数。'
}
function effectPreview43(box,r){
 const read=name=>$('[name="'+name+'"]',box).value;
 const preview=effectTrust43(r,read('efFrom'),read('efTo'),read('efDirection'),read('efDelta').trim());
 $('#efTrust43',box).textContent=preview.label||preview.error;
 $('#efDate43',box).textContent=effectDate43(r,read('efDays').trim())
}
function syncEffects43(r,witnesses,heard){
 const box=$('.effects43',modal);if(!box||box.dataset.room!==r.id)return;
 const known=effectKnown43(r,witnesses,heard);
 const refresh=(name,ids,optional=false)=>{
  const el=$('[name="'+name+'"]',box);
  el.innerHTML=effectPeople43(ids,el.value,optional);
  return el.value
 };
 refresh('efOwner',known);
 const from=refresh('efFrom',known),actor=refresh('efActor',known);
 refresh('efKeeper',known.filter(id=>id!==actor),true);
 const targets=[...new Set([...known,...r.cast.filter(id=>here(r,id))])].filter(id=>id!==from);
 const to=$('[name="efTo"]',box);
 to.innerHTML=personOpts(targets,to.value);
 effectPreview43(box,r)
}
inputs.efPreview43=changes.efPreview43=changes.efFrom43=changes.efActor43=el=>{
 const box=el.closest('.effects43'),r=w.spaces?.find(x=>x.id===box?.dataset.room);
 if(!box||!r)return;
 if(el.name==='efFrom'||el.name==='efActor'){
  const known=Array.from($('[name="efFrom"]',box).options).map(o=>o.value).filter(Boolean);
  syncEffects43(r,known,[])
 }else effectPreview43(box,r)
};

// Select only explicitly enabled consequences. Defaults and dates are
// resolved here, never by advancing the target space during the preview.
function parseEffects43(r,form,witnesses,heard){
 const known=effectKnown43(r,witnesses,heard),data={},summary=[];
 if(form.efItem){
  const name=(form.efName||'').trim(),owner=form.efOwner,type=form.efType||keepsakeTypes[0];
  if(!name||name.length>42)return {error:'请填写不超过 42 字的物品名称。'};
  if(!known.includes(owner))return {error:'请从亲历或听说的角色中选择持有人。'};
  if(!keepsakeTypes.includes(type))return {error:'请选择物品类型。'};
  data.item={name,owner,type};
  const duplicate=itemList(r).some(x=>x.name===name);
  summary.push(getLabel(owner)+' 获得「'+name+'」 · '+type+(duplicate?'（新建一件同名物品）':''))
 }
 if(form.efTrust){
  if(!known.includes(form.efFrom))return {error:'请从亲历或听说的角色中选择信任发生变化的人。'};
  const t=effectTrust43(r,form.efFrom,form.efTo,form.efDirection,form.efDelta);
  if(t.error)return {error:t.error};
  data.trust=t.data;summary.push(t.label)
 }
 if(form.efLine){
  const actor=form.efActor,keeper=form.efKeeper||'',title=(form.efTitle||'').trim(),surface=(form.efClue||'').trim(),truth=(form.efTruth||'').trim();
  if(!title||!surface||!truth||title.length>60||surface.length>1000||truth.length>1000)return {error:'请填写剧情线名称、表面线索和背后的真相。'};
  if(!known.includes(actor)||keeper&&(!known.includes(keeper)||actor===keeper))return {error:'调查者与知情人需是两位不同的角色，均已亲历或听说这件事。'};
  const days=form.efDays??'0',gate=form.efGate||'auto',category42=form.efCategory||'side',mode42=form.efMode||'';
  if(!/^\d{1,4}$/.test(days)||+days>3650)return {error:'请填写 0 至 3650 天的整数。'};
  if(!['auto','confirm'].includes(gate)||!Object.hasOwn(lineCategories42,category42)||mode42&&!Object.hasOwn(loomModes,mode42))return {error:'请检查剧情线分类、推进模式和触发条件。'};
  const earliest=roomDay(r)+Number(days),needsItem=!!(data.item&&form.efRequireItem);
  data.line={title,surface,truth,actor,keeper,category42,mode42,earliest,gate,needsItem};
  summary.push(lineCategories42[category42]+'「'+title+'」 · '+getLabel(actor)+' 调查 · '+modeLabel42(r,data.line),
   '最早 '+dateLabel(earliest)+'，'+(gate==='confirm'?'等你确认':'满足条件后触发')+(needsItem?'，需持有「'+data.item.name+'」':''),
   '表面线索 · '+surface,
   (keeper?getLabel(keeper)+' 已知的真相':'暂时无人知晓的真相')+' · '+truth)
 }
 return {data,summary}
}
// Apply only on the staged clone after appendFact43, before persistence.
function commitEffects43(r,data,factId,storyId){
 const fact=r.log.find(l=>l.id===factId&&l.fact43&&l.storyId===storyId);
 if(!fact||fact.shifts.length||fact.effects43)throw Error('请重新核对这段正史。');
 const known=new Set(fact.crowd.split(',').filter(id=>here(r,id)));
 const {item,trust,line}=data;
 if(item&&!known.has(item.owner)||line&&(!known.has(line.actor)||line.keeper&&!known.has(line.keeper)||line.needsItem&&!item))throw Error('参与角色已改变，请重新选择。');
 if(trust){
  const {a,b,before,after}=trust,delta=after-before;
  const now=effectTrust43(r,a,b,delta>0?'up':'down',Math.abs(delta));
  if(!known.has(a)||now.data?.before!==before||now.data?.after!==after)throw Error('信任状态已改变，请重新预览。');
  setTrust(r,a,b,after);
  fact.shifts.push([a,b,'canon43',0,delta,0,0,0,0,0,0]);
  bondBooks.delete(r)
 }
 let itemId='',lineId='';
 if(item){
  const x=makeKeepsake(r,{...item,origin:'正史记忆'});
  if(!x)throw Error('无法创建物品，请检查持有人。');
  x.history[0].event=factId;itemId=x.id
 }
 if(line){
  const t=createLine(r,{...line,source:factId,origin:'正史记忆',itemId:line.needsItem?itemId:''});
  if(!t)throw Error('无法创建剧情线，请检查调查者与知情人。');
  lineId=t.id
 }
 return {itemId,lineId}
}
