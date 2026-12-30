'use strict';
let graphFocus='',graphPage=0;
function network(){
 if(!isAuthor())return publicRelations();
 if(!who(graphFocus))graphFocus='';
 const all=w.rels.filter(r=>!graphFocus||r.a===graphFocus||r.b===graphFocus);
 if(graphMode==='家谱')return innerTitle('关系图谱',btn('创建家族','editFamily48','plus','btn primary'))+graphTools(false)+familyPage48();
 if(graphMode==='势力关系')return innerTitle('关系图谱',btn('创建势力','editHouse45','plus','btn primary'))+graphTools(false)+housesPage45();
 const live=(graphMode||'初始关系')==='实时关系';
 const top=innerTitle('关系图谱',w.chars.length<2||live?'':btn('添加关系','editRel','plus','btn primary'))+graphTools(live);
 if(w.chars.length<2)return top+empty('net','创建至少两位角色，就能为他们建立关系。',btn('创建角色','editChar','plus','btn primary'));
 if(live)return liveGraph(top);
 const chars=graphFocus?[who(graphFocus),...w.chars.filter(c=>c.id!==graphFocus&&all.some(r=>r.a===c.id||r.b===c.id))]:w.chars;
 const pages=Math.ceil((chars.length-(graphFocus?1:0))/(graphFocus?8:9))||1;
 graphPage=Math.min(pages-1,graphPage);
 const nodes=graphFocus?[chars[0],...chars.slice(1+graphPage*8,9+graphPage*8)]:chars.slice(graphPage*9,graphPage*9+9);
 const positions=nodes.map((c,i)=>{
 let count=nodes.length-(graphFocus?1:0),a=(i-(graphFocus?1:0))*2*Math.PI/count-(count===2?0:Math.PI/2);
 let center=nodes.length===1||(graphFocus&&!i);
 return {c,x:320+(center?0:235*Math.cos(a)),y:270+(center?0:198*Math.sin(a))}
 });
 const colors=['#b7a0ff','#edadbb','#84cfe9','#efc489','#78dcc5','#c093ee'];
 let edges=all.map((r,i)=>{
 let p=positions.find(t=>t.c.id===r.a),q=positions.find(t=>t.c.id===r.b);
 if(!p||!q)return '';
 let a=Math.atan2(q.y-p.y,q.x-p.x),dx=Math.cos(a),dy=Math.sin(a);
 let k=all.find(s=>s.a===r.b&&s.b===r.a)?34:0;
 let x=(p.x+q.x)/2-k*dy,y=(p.y+q.y)/2+k*dx;
 let color=colors[i%colors.length];
 return `<g data-act="editRel" data-id="${r.id}" style="cursor:pointer">
 <path stroke="${color}" d="M${p.x+dx*40} ${p.y+dy*40} Q${x-k*dy} ${y+k*dx} ${q.x-dx*48} ${q.y-dy*48}" fill="none" stroke-width="2" marker-end="url(#end${i%6})"/>
 <rect x="${x-42}" y="${y-15}" width="84" height="30" fill="#1b1936" rx="15" stroke="${color}" stroke-opacity=".7"/>
 <text x="${x}" y="${y+5}" fill="${color}" font-size="15" text-anchor="middle">${esc(trim(r.label,4))}</text></g>`
 }).join('');
 return top+`<div class="netlayout">
 <div class="panel graph"><div class="graphbar"><select data-change="focus" aria-label="聚焦角色"><option value="">全部角色</option>${personOptions(graphFocus)}</select>
 ${pages>1?btn('换一组 '+(graphPage+1)+'/'+pages,'cycleGraph','refresh','link',pages):'<span>点击头像聚焦关系</span>'}</div>
 <div class="chart"><svg viewBox="0 0 640 552" width="100%"><defs>${colors.map((c,i)=>'<marker id="end'+i+'" markerWidth="7" markerHeight="7" refX="4" refY="3" orient="auto"><path fill="'+c+'" d="M0 0L6 3L0 6Z"/></marker>').join('')}</defs>
 <circle cx="320" cy="270" r="212" fill="none" stroke="#ddd3ff28" stroke-dasharray="3 8"/>
 <circle cx="320" cy="270" r="134" fill="none" stroke="#ddd3ff18"/>${edges}</svg>
 ${positions.map(({c,x,y})=>`<button class="node ${graphFocus===c.id?'focused':''}" data-act="focus" data-id="${c.id}" style="left:${x/6.4}%;top:${y/5.52}%">${ava(c)}<b>${esc(trim(c.name,7))}</b></button>`).join('')}</div></div>
 <div class="panel relations"><h3>人物关系 <span class="count">${all.length}</span></h3>
 ${all.map(r=>`<button class="rel" data-act="editRel" data-id="${r.id}"><div class="pair">${ava(who(r.a))}${ava(who(r.b))}</div><div class="reldesc"><b>${esc(who(r.a).name)} 对 ${esc(who(r.b).name)}</b><span>${esc(r.label)}${r.fixedTie?' · 已锁定':''}${hideFeelings()?"":" · 信任 "+r.trust}${r.boundary&&r.boundary!=="free"&&Object.hasOwn(bondRules,r.boundary)?" · "+bondRules[r.boundary]:""}</span></div>${I('edit',16)}</button>`).join('')||'<p class="sub">还没有关系。可以为同一对角色分别设置双方的想法。</p>'}
 </div></div>`
}
const personOptions=id=>w.chars.map(c=>`<option value="${c.id}" ${c.id===id?'selected':''}>${esc(c.name)}</option>`).join('');
actions.cycleGraph=n=>{graphPage=(graphPage+1)%Number(n);render()};
actions.focus=id=>{graphFocus=graphFocus===id?'':id;graphPage=0;render()};
changes.focus=el=>actions.focus(el.value);
actions.editRel=id=>{
 const r=w.rels.find(r=>r.id===id)||{a:graphFocus||w.chars[0].id,b:w.chars.find(c=>c.id!==(graphFocus||w.chars[0].id)).id,trust:50};
 show(id?'编辑关系':'添加关系',`<form id="editor">
 <div class="relfields"><label class="field">发起角色<select name="a">${personOptions(r.a)}</select></label>${ib('交换方向','swap','swap')}<label class="field">对方<select name="b">${personOptions(r.b)}</select></label></div>
 ${field('前者对后者的关系 *','label',r,'选择或自定义，如 暗恋',0,25,'required list="rels"')}
 ${choiceList('rels',['挚友','知己','患难之交','恋人','暧昧','前任','旧友','救命恩人','精神依靠','利益伙伴','秘密同盟','亦敌亦友','竞争对手','暗恋','爱慕','守护','同伴','亲人','仅限友情','宿敌','师徒','对手','怀疑','敌对','陌生人','信赖','戒备'])}
 <label class="field">初始信任 ${hideFeelings()?'<small>从左到右逐渐增强</small>':`<output id="trustValue">${r.trust}</output> / 100`}<input type="range" name="trust" value="${r.trust}" data-input="trust"></label>
 ${field('关系细节','note',r,'过去发生了什么？有什么没有说出口的事？',3,600)}
 <label class="checkline"><input type="checkbox" id="fixedTie" ${r.fixedTie?'checked':''}> 锁定此方向的关系与数值</label>
 <p class="sub">保留原设，期间的相处仍会写入记忆。反方向可以独立发展。</p>
 ${boundaryForm(r)}
 ${id?'':'<label class="checkline"><input type="checkbox" id="mutual"> 同时添加相同的反向关系</label>'}
 </form>`,(id?ib('删除关系','removeRel','trash',id,'iconbtn erase'):'')+'<div class="spacer"></div>'+btn('取消','close')+btn('保存关系','saveRel','check','btn primary',id));
};
inputs.trust=el=>{if($('#trustValue'))$('#trustValue').textContent=el.value};
actions.swap=()=>{let a=$('[name=a]'),b=$('[name=b]');[a.value,b.value]=[b.value,a.value]};
actions.saveRel=id=>{
 let f=formVals();if(!f)return;
 if(f.a===f.b||!f.label){toast('请选择不同角色并填写关系');return}
 f.fixedTie=!!$("#fixedTie")?.checked;f.noFeel=collectLimits();f.trust=+f.trust;const rels=[{id:id||uid(),...f}];
 if($('#mutual')?.checked)rels.push({...f,id:uid(),a:f.b,b:f.a});
 if(rels.some(n=>w.rels.some(r=>r.id!==n.id&&r.a===n.a&&r.b===n.b))){toast('该方向已有关系，请直接编辑，或取消反向添加');return}
 w.rels=w.rels.filter(r=>r.id!==id).concat(rels);
 invalidateHearts();graphFocus=graphFocus?f.a:'';save();modal.close();render();toast('关系已保存')
};
actions.removeRel=id=>confirmDo('解除这条关系？','只删除这个方向的关系。',()=>{w.rels=w.rels.filter(r=>r.id!==id);invalidateHearts();save();modal.close();render()});
