'use strict';
const manage45=()=>page==='net'&&isAuthor()&&graphMode==='势力关系';
const crest45=f=>`<i class="seal45" style="--seal:${f.color}">${I('crest45',22)}</i>`;
const signed45=n=>n>0?'+'+n:String(n);
const faith45=n=>n>=85?'坚定':n>=60?'认同':n>=35?'犹豫':'疏离';
function civicImpact45(l){
 if(!l.house45||!fullChronicle()||hideFeelings())return '';
 const rows=[[l.other45?'势力关系':'',l.turn45],[l.na+'的忠诚',l.devotion45],[l.nb+'的忠诚',l.duty45]];
 return '<div class="civicImpact45">'+rows.filter(([,n])=>n).map(([label,n])=>`<span>${esc(label)} <b class="${n<0?'loss45':''}">${signed45(n)}</b></span>`).join('')+'</div>'
}
function affiliationCard45(c,author,r){
 const canSee=author&&fullChronicle()&&!player39(r);
 const list=affiliations45(c.id,r).filter(({m})=>canSee||!m.hidden);
 if(!list.length)return '';
 const data=list.map(({f,m})=>`<div>${crest45(f)}
  <div><b>${esc(f.name)}</b> <span>${esc(m.role||'成员')}</span>${m.hidden?'<em>隐秘身份</em>':''}</div>
  ${canSee&&!hideFeelings()?'<small>忠诚 '+m.loyalty+'</small>':''}</div>`).join('');
 return `<section class="myHouses45"><small>所属势力${canSee&&r&&!hideFeelings()?' · '+esc(r.name):''}</small>${data}</section>`
}
function affiliationFields45(c){
 if(!houses45().length||!fullChronicle()||player39(activeRoom()))return '';
 const list=affiliations45(c.id);
 return `<details class="joinList45"><summary>所属势力${list.length?' · '+list.length:''}</summary>
 <input type="hidden" name="roster45" value="1">${membershipRows45(null,c)}</details>`
}
// One editor is used from either side of an affiliation. The key is always
// the stable id of the opposite record, so reordering never moves a role.
function membershipRows45(f,c){
 const list=f?w.chars:houses45();
 if(!list.length)return '<p class="sub">还没有角色。创建角色后，可在档案中加入这个势力。</p>';
 const lines=list.map(item=>{
  const id=item.id,whoId=f?id:c?.id,group=f||item;
  const m=group.members.find(v=>v.id===whoId),n=m?.loyalty??70;
  const sub=f?item.role:item.kind;
  return `<div class="seat45" data-find="${esc([item.name,sub,m?.role].join(' ').toLowerCase())}">
  <label class="seatCheck45">${f?ava(item):crest45(item)}<span><b>${esc(item.name)}</b>${sub?'<small>'+esc(sub)+'</small>':''}</span>
  <input aria-label="${esc((f?'加入成员 ':'加入势力 ')+item.name)}" type="checkbox" name="join45_${id}" data-change="join45" ${m?'checked':''}></label>
  <div class="seatBody45">
   <label class="field">职位或身份<input type="text" aria-label="${esc(item.name)}的身份" placeholder="如 家主、长老、见习生" maxlength="36" name="rank45_${id}" value="${esc(m?.role||'')}"></label>
   <div class="loyalty45"><label>初始忠诚 <output>${faith45(n)} · ${n}</output><input type="range" min="0" max="100" step="1" name="loyal45_${id}" value="${n}" aria-label="${esc(item.name)}的初始忠诚" data-input="loyal45"></label></div>
   <label class="checkline"><input type="checkbox" aria-label="${esc(item.name)}的隐秘身份" name="hidden45_${id}" ${m?.hidden?'checked':''}>隐秘身份</label>
  </div></div>`
 });
 const total=f?f.members.length:affiliations45(c?.id).length;
 return `<div class="seats45"><div class="seatHead45"><b>${f?'选择成员':'选择势力'}</b><span>已选 ${total} / ${list.length}</span></div>
 ${list.length>6?search('rosterSearch45',f?'搜索角色或身份':'搜索势力或类型',''):''}
 <p class="rosterHint45">可多选。隐秘身份仅作者可见，不参与自动互动和对戏。已发生的纪事会保留。</p>
 ${lines.join('')}<p class="sub" hidden data-empty45>没有匹配项，试试其他关键词。</p></div>`
}
changes.join45=el=>{
 const p=el.closest('.seats45');
 $('.seatHead45 span',p).textContent='已选 '+$$('[data-change="join45"]:checked',p).length+' / '+$$('.seat45',p).length
};
inputs.loyal45=el=>{$('output',el.closest('label')).textContent=faith45(+el.value)+' · '+el.value};
inputs.rosterSearch45=el=>{
 const q=el.value.trim().toLowerCase(),p=el.closest('.seats45'),seats=$$('.seat45',p);
 for(const seat of seats)seat.hidden=!seat.dataset.find.includes(q);
 $('[data-empty45]',p).hidden=seats.some(seat=>!seat.hidden)
};
function readMember45(fields,k,id){
 if(!fields['join45_'+k])return;
 const role=(fields['rank45_'+k]||'').trim(),loyalty=Number(fields['loyal45_'+k]??70);
 if(role.length>36||!Number.isInteger(loyalty)||loyalty<0||loyalty>100)return false;
 return {id,role,loyalty,hidden:!!fields['hidden45_'+k]}
}
function readAffiliations45(c,fields){
 if(!fields.roster45)return;
 const updated=houses45().map(f=>{
  const m=readMember45(fields,f.id,c.id),members=f.members.filter(v=>v.id!==c.id);
  if(m===false)return false;
  if(m){
   const i=f.members.findIndex(v=>v.id===c.id);
   if(i<0)members.push(m);else members.splice(i,0,m)
  }
  return {...f,members}
 });
 if(updated.includes(false)){toast('请检查职位和忠诚度');return false}
 for(const k of Object.keys(fields))if(k==='roster45'||/^(?:join|rank|loyal|hidden)45_/.test(k))delete fields[k];
 return updated
}
function readRoster45(fields){
 const list=w.chars.map(c=>readMember45(fields,c.id,c.id));
 if(list.includes(false)){toast('请检查职位和忠诚度');return false}
 return list.filter(Boolean)
}
function saveHouses45(groups,pacts,focus,msg){
 if(!manage45())return;
 if(!validHouses45({...w,houses45:groups,pacts45:pacts},v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,60}$/.test(v)))return toast('请检查势力名称、成员及关系设定');
 w.houses45=groups;w.pacts45=pacts;
 selectHouse45(focus);save();modal.close();render();toast(msg)
}
const commitRoster45=(f,roster)=>saveHouses45(houses45().map(v=>v===f?{...v,members:roster}:v),w.pacts45||[],f.id,'成员已保存');
actions.editRoster45=id=>{
 const f=house45(id);if(!manage45()||!f)return;
 show('管理成员',`<form id="editor"><div class="houseName45">${crest45(f)}<b>${esc(f.name)}</b></div>${membershipRows45(f)}</form>`,
 btn('取消','close')+btn('保存成员','saveRoster45','check','btn primary',id),'medium charter45')
};
actions.saveRoster45=id=>{
 const f=house45(id);if(!manage45()||!f)return;
 const fields=formVals();if(!fields)return;
 const roster=readRoster45(fields);if(roster)commitRoster45(f,roster)
};
actions.editHouse45=id=>{
 if(!manage45())return;
 const f=id?house45(id):{name:'',kind:'组织',color:colors45[houses45().length%colors45.length],members:[]};
 if(!f)return;
 const palette=colors45.includes(f.color)?colors45:[f.color,...colors45];
 const colors=palette.map(color=>`<label style="--swatch:${color}" title="${shades45[colors45.indexOf(color)]||'原色'}"><input type="radio" name="color" value="${color}" aria-label="${shades45[colors45.indexOf(color)]||'原色'}" ${color===f.color?'checked':''}>${I('check',16)}</label>`).join('');
 show(id?'编辑势力':'创建势力',`<form id="editor">
 <div class="houseFields45">${field('势力名称 *','name',f,'如 白塔议会',0,40,'required')}
 ${field('类型','kind',f,'选择或自定义',0,20,'list="houseKinds45" autocomplete="off"')}${choiceList('houseKinds45',houseKinds45)}</div>
 <div class="palette45"><span>徽记颜色</span><div>${colors}</div></div>
 ${field('共同目标 · 公开','goal',f,'如 在星核耗尽前，找到能接纳所有人的新岛',2,180)}
 ${field('势力简介 · 仅作者可见','desc',f,'创立经过、内部派系、秘密与禁忌…',3,1600)}
 <label class="checkline toggleHouse45"><input type="checkbox" name="auto" ${f.auto===false?'':'checked'}>在自由空间自动触发势力事件</label>
 ${!id&&w.chars.length?'<details class="joinList45"><summary>添加成员（可选）</summary>'+membershipRows45(f)+'</details>':''}
 </form>`,(id?ib('删除势力','removeHouse45','trash',id,'iconbtn erase'):'')+'<div class="spacer"></div>'+btn('取消','close')+btn(id?'保存设定':'确认创建','saveHouse45','check','btn primary',id),'medium charter45')
};
actions.saveHouse45=id=>{
 if(!manage45())return;
 const old=id&&house45(id);if(id&&!old)return;
 const fields=formVals();if(!fields)return;
 const name=fields.name.trim();
 if(!name)return toast('请填写名称');
 if(houses45().some(v=>v.id!==id&&v.name===name))return toast('该名称已被占用，请换一个名称');
 const members=old?old.members:readRoster45(fields);if(!members)return;
 const f={id:id||uid(),name,kind:fields.kind||'组织',goal:fields.goal||'',desc:fields.desc||'',color:fields.color||old?.color||colors45[0],auto:!!fields.auto,members};
 saveHouses45(old?houses45().map(v=>v===old?f:v):[...houses45(),f],w.pacts45||[],f.id,(old?'已保存':'已创建')+'「'+name+'」')
};
actions.removeHouse45=id=>{
 const f=house45(id);if(!manage45()||!f)return;
 confirmDo('删除「'+f.name+'」？','会移除这个势力的成员身份和对外关系。角色、已经发生的纪事、记忆和其他世界线都会保留。',()=>{
  const list=houses45().filter(v=>v.id!==id);
  saveHouses45(list,(w.pacts45||[]).filter(v=>v.a!==id&&v.b!==id),list[0]?.id||'','势力已删除')
 })
};


const stances45=[[-80,'敌对'],[-40,'竞争'],[0,'中立'],[40,'友好'],[80,'同盟']];
const flagTitle45=f=>`<div class="houseName45">${crest45(f)}<b>${esc(f.name)}</b></div>`;
actions.editPact45=(id,el)=>{
 if(!manage45())return;
 const a=house45(id),b=house45(el?.dataset?.other);
 if(!a||!b||a===b)return;
 const p=pact45(a.id,b.id);
 const options=stances45.map(([n,label])=>btn(label,'stance45','','stance45',n,'aria-pressed="'+(p.stance===label)+'"')).join('');
 show('势力关系',`<form id="editor">
 <div class="pactHeadline45">${flagTitle45(a)}${I('swap',20)}${flagTitle45(b)}</div>
 <div class="seatHead45"><b>初始立场</b><output id="pactMark45">${p.stance} · ${signed45(p.score)}</output></div>
 <div class="stanceChoices45">${options}</div>
 <input type="range" id="pactScore45" aria-label="初始关系分值" name="score" min="-100" max="100" step="1" value="${p.score}" data-input="pactScore45">
 <p class="rosterHint45">两个势力共用这一立场。调整后，各空间会从新的起点重新计算已发生事件的影响。</p>
 ${field('关系缘由 · 仅作者可见','note',p,'如 上一次谈判时，两家都没能兑现承诺',3,500)}
 </form>`,btn('取消','close')+btn('保存关系','savePact45','check','btn primary',a.id,'data-other="'+esc(b.id)+'"'),'medium charter45')
};
inputs.pactScore45=el=>{
 const score=+el.value,value=stance45(score);
 $('#pactMark45',modal).textContent=value+' · '+signed45(score);
 for(const button of $$('.stance45',modal))button.setAttribute('aria-pressed',String(button.textContent===value))
};
actions.stance45=k=>{
 const input=$('#pactScore45',modal);if(!input)return;
 input.value=k;inputs.pactScore45(input)
};
actions.savePact45=(a,el)=>{
 const b=el.dataset.other;if(!manage45()||!house45(a)||!house45(b)||a===b)return;
 const fields=formVals();if(!fields)return;
 const score=Number(fields.score),note=fields.note||'';
 if(!Number.isInteger(score)||Math.abs(score)>100)return toast('关系分值需在 -100 到 100 之间');
 const pacts=(w.pacts45||[]).filter(p=>pairKey45(p.a,p.b)!==pairKey45(a,b));
 if(score||note)pacts.push({a,b,score,note});
 saveHouses45(houses45(),pacts,a,'初始立场已设为'+stance45(score))
};

function proposedHouses45(o=w){
 const sets={
  sky:[['白塔议会','组织','守住七座浮岛，让星核继续发光','星语祭司','守塔人'],['远航同盟','阵营','带领岛民找到云海之外的新家','护航人','领航员'],['暮林学院','学院','找出不必舍弃记忆也能读懂星辰的办法','研究员','药师']],
  modern:[['潮汐剧团','社团','在剧场关门前完成最后一场公演','舞台监督','演员'],['新港商会','组织','在雨季前完成海堤改造','项目代表','设计师'],['旧城档案馆','组织','为街坊保存消失前的老城记忆','征集员','馆员']],
  eastern:[['听雪阁','宗门','封住雪山深处的裂隙','护法','弟子'],['云泽沈氏','家族','寻回封存在山中的族谱','执事','族人'],['怀玉书院','学院','查明一百年前封山的真相','先生','学子']],
  cyber:[['零时议会','组织','让下层街区重新通电','监察员','工程师'],['长夜集团','公司','把有限的电力优先交给核心区','谈判代表','安保员'],['街区互助会','阵营','在下一次停电前疏散所有伤员','联络员','志愿者']]
 };
 const set=Object.hasOwn(sets,o.theme)?sets[o.theme]:sets.sky;
 const size=Math.min(o.chars.length,3);
 const groups=set.slice(0,size).map(([name,kind,goal],i)=>({name,kind,goal,id:uid(),desc:'',color:colors45[[0,2,1][i]],auto:true,members:[]}));
 o.chars.slice(0,8).forEach((c,i)=>{
  const j=i<size?i:o.theme==='sky'&&i===3?2:(i-size)%size;
  const f=groups[j];
  const rank=f.members.length?set[j][4]:set[j][3];
  f.members.push({id:c.id,role:c.role||rank,loyalty:[85,74,66,81,57][i%5],hidden:false})
 });
 const pacts=[];
 for(const [a,b,score] of [[0,1,-68],[0,2,72],[1,2,-30]])if(groups[b])pacts.push({a:groups[a].id,b:groups[b].id,score,note:''});
 return {groups,pacts}
}
let sample45=null;
actions.seed45=()=>{
 if(!manage45()||houses45().length||w.chars.length<2)return;
 const {groups,pacts}=proposedHouses45();
 sample45={world:w,groups,pacts};
 const cards=groups.map(f=>`<article>${flagTitle45(f)}<p>${esc(f.goal)}</p><div class="seedMembers45">${f.members.map(m=>'<span>'+ava(who(m.id))+esc(getLabel(m.id))+'</span>').join('')}</div></article>`).join('');
 show('载入示例势力',`<p class="rosterHint45">从现有角色中选出 ${Math.min(8,w.chars.length)} 人。以下设定可以修改，原有角色档案、私人关系和过去的纪事都会保留。</p><div class="samples45">${cards}</div>
 <p class="rosterHint45">「${esc(groups[0].name)}」与「${esc(groups[1].name)}」彼此敌对。两方成员碰面时，是遵从立场，还是相信旧友？</p>`,
 btn('取消','close')+btn('确认载入','applySeed45','check','btn primary'),'medium charter45')
};
actions.applySeed45=()=>{
 if(!manage45()||!sample45||sample45.world!==w||houses45().length)return;
 const {groups,pacts}=sample45;sample45=null;
 saveHouses45(groups,pacts,groups[0].id,'已载入 '+groups.length+' 个示例势力')
};
modal.addEventListener('close',()=>{if(!modal.open)sample45=null});
