'use strict';
// The lineage belongs to one world. Each space keeps its own inheritance plans.
// Derived links are rebuilt after edits, so removing a parent also removes
// relationships inferred from that parent. Direct sibling links stand alone.
const lineage48=(()=>{
 const empty={groups:[],ties:[]},get=(o=w)=>o?.family48||empty,cache=new WeakMap();
 const key=(a,b)=>a<b?a+':'+b:b+':'+a;
 const parent=k=>k==='parent'||k==='adopt',pair=k=>k==='marry'||k==='divorced';
 function index(f){
  if(cache.has(f))return cache.get(f);
  const tie=new Map(),up=new Map(),down=new Map(),partner=new Map(),memo=new Map(),siblings=new Map();
  const add=(map,x,y)=>map.set(x,[...(map.get(x)||[]),y]);
  for(const t of f.ties){
   const {a,b,kind:k}=t;
   tie.set(key(a,b),t);
   if(parent(k)){add(up,b,a);add(down,a,b)}
   if(k==='marry'){partner.set(a,b);partner.set(b,a)}
   if(k==='sibling'){add(siblings,a,b);add(siblings,b,a)}
  }
  function ancestors(id){
   if(memo.has(id))return memo.get(id);
   const seen=new Map([[id,0]]);
   for(const [x,n] of seen)for(const y of up.get(x)||[])if(!seen.has(y))seen.set(y,n+1);
   memo.set(id,seen);return seen
  }
  function common(a,b){
   if(!a||!b||a===b)return;
   const p=ancestors(a),q=ancestors(b);
   if(p.has(b))return [p.get(b),0];
   if(q.has(a))return [0,q.get(a)];
   let best=Infinity,m;
   const consider=(x,y)=>{if(x+y<best){m=[x,y];best=x+y}};
   for(const [x,n] of p){
    if(q.has(x))consider(n,q.get(x));
    for(const sibling of siblings.get(x)||[])if(q.has(sibling))consider(n+1,q.get(sibling)+1)
   }
   return m
  }
  const result={tie,partner,up,down,ancestors,common};
  cache.set(f,result);return result
 }
 const age=c=>ageValue(c?.age);
 function problems(f,chars){
  const unique=new Set(),married=new Set(),count=new Map();
  for(const t of f.ties){
   const {a,b,kind:k}=t;
   if(a===b||!chars.has(a)||!chars.has(b))return '请从本世界中选择两位不同的角色';
   if(unique.has(key(a,b)))return '两人已经有直接关系，请在亲属列表里编辑';
   unique.add(key(a,b));
   const x=age(chars.get(a)),y=age(chars.get(b));
   if(parent(k)){
    if(x!==null&&y!==null&&x<=y)return '请核对开篇年龄，家长应比子女年长';
    if(k==='parent'){
     count.set(b,(count.get(b)||0)+1);
     if(count.get(b)>2)return '已有两位生身父母，可另设收养关系'
    }
   }else if(pair(k)){
    if(x!==null&&x<18||y!==null&&y<18)return '登记婚姻需要双方都已成年';
    if(k==='marry'){
     if(married.has(a)||married.has(b))return '其中一人已有配偶，请先处理原婚姻';
     married.add(a);married.add(b)
    }
   }
  }
  const db=index(f),indegree=new Map([...chars.keys()].map(x=>[x,db.up.get(x)?.length||0]));
  const queue=[...chars.keys()].filter(x=>!indegree.get(x));
  for(let i=0;i<queue.length;i++)for(const child of db.down.get(queue[i])||[]){
   const n=indegree.get(child)-1;indegree.set(child,n);if(!n)queue.push(child)
  }
  if(queue.length!==chars.size)return '家谱出现循环，不能成为自己的祖先';
  for(const t of f.ties){
   if(pair(t.kind)&&db.common(t.a,t.b))return '不能与血亲或收养关系的亲属登记婚姻';
   if(t.kind==='sibling'&&(db.ancestors(t.a).has(t.b)||db.ancestors(t.b).has(t.a)))return '直系亲属不能同时登记为兄弟姐妹'
  }
  return ''
 }
 function valid(o,id){
  if(!('family48'in o))return true;
  const f=o.family48,exact=(x,names)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>names.includes(k));
  if(!exact(f,['groups','ties'])||!Array.isArray(f.groups)||!Array.isArray(f.ties)||!Array.isArray(o.chars))return false;
  const used=new Set(),names=new Set(),take=x=>id(x)&&!used.has(x)&&!!used.add(x),str=(v,n)=>typeof v==='string'&&v.length<=n;
  const people=new Map(o.chars.map(c=>[c?.id,c]));
  for(const g of f.groups){
   if(!exact(g,['id','name','members','motto'])||!take(g.id)||!str(g.name,32)||!g.name.trim()||names.has(g.name.trim())||!str(g.motto,200)||
     !Array.isArray(g.members)||new Set(g.members).size!==g.members.length||!g.members.every(k=>id(k)&&people.has(k)))return false;
   names.add(g.name.trim())
  }
  if(!f.ties.every(t=>exact(t,['id','a','b','kind','note'])&&take(t.id)&&id(t.a)&&id(t.b)&&str(t.note,200)&&
   ['parent','adopt','sibling','marry','divorced'].includes(t.kind)))return false;
  return !problems(f,people)
 }
 function label(a,b,o=w){
  if(a===b||!o?.family48)return '';
  const db=index(get(o)),link=db.common(a,b),tie=db.tie.get(key(a,b));
  if(!tie&&!link)return '';
  const A=o.chars.find(c=>c.id===a),B=o.chars.find(c=>c.id===b);
  if(!A||!B)return '';
  const g=(m,f,n)=>B.gender==='男'?m:B.gender==='女'?f:n;
  if(tie){
   if(pair(tie.kind))return tie.kind==='marry'?'配偶':'前配偶';
   if(parent(tie.kind)){
    const adopted=tie.kind==='adopt';
    if(tie.a===b)return adopted?g('养父','养母','养亲'):g('父亲','母亲','家长');
    return adopted?g('养子','养女','养子女'):g('儿子','女儿','子女')
   }
  }
  if(!link)return '';
  const [x,y]=link;
  if(!y)return x===2?g('祖父','祖母','祖辈'):x===3?'曾祖辈':'祖辈 · 上溯 '+x+' 代';
  if(!x)return y===2?g('孙子','孙女','孙辈'):y===3?'曾孙辈':'后代 · 下延 '+y+' 代';
  if(x===1&&y===1){
   if(age(A)===null||age(B)===null||age(A)===age(B))return '兄弟姐妹';
   return age(A)<age(B)?g('哥哥','姐姐','兄弟姐妹'):g('弟弟','妹妹','兄弟姐妹')
  }
  return x===2&&y===1?'父母的手足':x===1&&y===2?'手足的子女':x===2&&y===2?'堂表亲':'旁系亲属'
 }
 const groupNames=id=>get().groups.filter(g=>g.members.includes(id)).map(g=>g.name).join('、');
 function recipients(id){
  if(!who(id)||!w.family48)return [];
  const f=get(),db=index(f),clan=new Set(f.groups.filter(g=>g.members.includes(id)).flatMap(g=>g.members));
  const rank=b=>{
   const t=db.tie.get(key(id,b));
   if(t?.kind==='divorced')return 0;
   if(t?.kind==='marry')return 2;
   if(t&&parent(t.kind))return t.a===id?1:3;
   return db.common(id,b)?4:clan.has(b)?5:0
  };
  return w.chars.map(c=>[c.id,rank(c.id)]).filter(([x,n])=>n&&x!==id).sort((a,b)=>a[1]-b[1]).map(x=>x[0])
 }
 function note(c){
  if(!isAuthor()||!w?.family48||!c)return '';
  const ties=w.chars.map(p=>[p,label(c.id,p.id)]).filter(([,v])=>v&&v!=='前配偶').map(([p,v])=>v+' · '+p.name);
  return infoPair('家族',groupNames(c.id))+infoPair('家谱亲属',ties.join('、'))
 }
 function forget(id){
  const f=get();if(!w.family48)return;
  w.family48={groups:f.groups.map(g=>({...g,members:g.members.filter(x=>x!==id)})),ties:f.ties.filter(t=>t.a!==id&&t.b!==id)}
 }
 const ageOK=(id,age)=>!w?.family48||!problems(get(),new Map(w.chars.map(c=>[c.id,id===c.id?{...c,age}:c])));
 return {get,index,key,parent,pair,problems,valid,label,groupNames,recipients,note,forget,ageOK}
})();
const validFamily48=lineage48.valid,kinLabel48=lineage48.label,familyGroup48=lineage48.groupNames;
const familyNote48=lineage48.note,familyRecipients48=lineage48.recipients,forgetFamily48=lineage48.forget,familyAgeOK48=lineage48.ageOK;
const familyConflict48=(a,b)=>!!(w?.family48&&lineage48.index(w.family48).common(a,b));

Object.assign(paths,{
 rings48:'<circle cx="8.5" cy="14" r="6"/><circle cx="15.5" cy="14" r="6"/><path d="m9 2 3 3 3-3M12 5v2"/>',
 bud48:'<path d="M12 21v-7M12 16C4 16 3 10 3 6c6 0 9 4 9 10Zm0-4C12 6 15 3 21 3c0 5-3 9-9 9Z"/>'
});
const familyPage48=(()=>{
 const {get,index,key,pair,problems,label,groupNames}=lineage48;
 const allowed=()=>page==='net'&&graphMode==='家谱'&&isAuthor(),views=new WeakMap();
 function view(){
  if(!views.has(w))views.set(w,{group:'',focus:''});
  const v=views.get(w),g=get().groups.find(g=>g.id===v.group);
  if(!g)v.group='';
  const cast=g?g.members.map(who).filter(Boolean):w.chars;
  if(!cast.some(c=>c.id===v.focus))v.focus=cast[0]?.id||'';
  return v
 }
 function focus(id){
  const v=view();if(!who(id))return;
  if(!get().groups.find(g=>g.id===v.group)?.members.includes(id))v.group='';
  v.focus=id
 }
 const current=()=>who(view().focus),optsFor=(list,id)=>list.map(c=>opt(c.id,c.name,id)).join('');
 const select=(name,title,options,change='')=>`<label class="field">${title}<select name="${name}" data-change="${change}">${options}</select></label>`;
 const buttons=(act,title,id='',extra='')=>extra+'<div class="spacer"></div>'+btn('取消','close')+btn(title,act,'check','btn primary',id);
 const del=(act,id)=>id?ib('删除记录',act,'trash',id,'iconbtn erase'):'';
 const heading=c=>`<div class="kinIntro48">${ava(c)}<b>${esc(c.name)}</b></div>`;
 function finish(f,msg,id,newOC){
  const chars=new Map(w.chars.map(c=>[c.id,c]));if(newOC)chars.set(newOC.id,newOC);
  const error=problems(f,chars);if(error)return toast(error);
  if(newOC)w.chars.push(newOC);
  w.family48=f;if(id)focus(id);invalidateMinds();invalidateHearts();save();modal.close();render();toast(msg)
 }
 function tree(id){
  const db=index(get()),above=db.up.get(id)||[],below=db.down.get(id)||[],mate=db.partner.get(id);
  const node=i=>`<button type="button" class="kinNode48" aria-pressed="${i===id}" data-act="kinFocus48" data-id="${esc(i)}">${ava(who(i))}<b>${esc(getLabel(i))}</b><small>${i===id?'本人':esc(label(id,i))}</small></button>`;
  const tier=(ids,cls)=>ids.length?`<div class="kinTier48 ${cls}">${ids.map(x=>'<div>'+node(x)+'</div>').join('')}</div>`:'';
  return `<div class="kinTree48">${tier(above,'up48')}<div class="kinStem48">${node(id)}${mate?I('rings48',23)+node(mate):''}</div>${tier(below,'down48')}</div>`
 }
 function related(c){
  const active=[],old=[],db=index(get());
  for(const p of w.chars){
   const k=label(c.id,p.id);if(!k)continue;
   const t=db.tie.get(key(c.id,p.id)),note=t?t.note:'由家谱推算';
   const edit=t?ib('编辑与'+p.name+'的关系',pair(t.kind)?'pair48':'kinEdit48','edit',t.id):'';
   (k==='前配偶'?old:active).push(`<div class="kinRel48"><button type="button" data-act="kinFocus48" data-id="${esc(p.id)}">${ava(p)}<span><b>${esc(p.name)}</b>${note?'<small>'+esc(note)+'</small>':''}</span><em>${esc(k)}</em></button>${edit}</div>`)
  }
  return `<h3>亲属 <small>${active.length}</small></h3><div class="kinScroll48">${active.join('')||'<p class="sub">从一位角色开始。登记父母后，系统会根据家谱推算手足、祖辈等关系。</p>'}${old.length?'<details><summary>过往婚姻 · '+old.length+'</summary>'+old.join('')+'</details>':''}</div>`
 }
 function pageView(){
  if(!allowed())return '';
  const f=get(),v=view(),g=f.groups.find(x=>x.id===v.group),cast=g?g.members.map(who):w.chars,c=current();
  const filter=f.groups.length?`<select aria-label="选择家族" data-change="kinGroup48">${opt('','全部家族',v.group)}${f.groups.map(x=>opt(x.id,x.name,v.group)).join('')}</select>`:'';
  const picker=cast.length?`<label>中心人物<select aria-label="中心人物" data-change="kinCenter48">${optsFor(cast,v.focus)}</select></label>`:'';
  const tools=`<div class="kinTools48">${filter}${picker}${g?btn('编辑家族','editFamily48','edit','link',g.id):''}</div>`;
  if(!c)return `<section class="family48 panel">${tools}<p class="sub">${g?'编辑家族，勾选成员后即可查看家谱。':'创建第一位角色后就能开始编写家谱。'}</p>${w.chars.length?'':btn('创建角色','editChar','plus','btn primary')}</section>`;
  const mate=index(f).partner.get(c.id),tie=mate&&index(f).tie.get(key(c.id,mate));
  const wills=typeof plan48==='function'?(w.spaces||[]).filter(r=>plan48(r,c.id)).map(r=>'<small>'+esc(r.name)+' · 拟传给 '+esc(getLabel(plan48(r,c.id).to))+'</small>').join(''):'';
  return `<section class="family48 panel">${tools}
   ${g?'<div class="kinCrest48">'+I('crest45',22)+'<b>'+esc(g.name)+' · '+cast.length+' 人</b><span>'+esc(g.motto)+'</span></div>':''}
   <div class="kinMain48"><div class="kinChart48">${tree(c.id)}<small>点按人物，查看以其为中心的家谱</small></div>
   <div class="kinSide48"><h2>${esc(c.name)}</h2><small>${esc(groupNames(c.id))}</small>
   <div class="kinActs48">${btn('添加亲属','kinEdit48','users','btn soft')}${btn(mate?'管理婚姻':'登记婚姻','pair48','rings48','btn soft',tie?.id||'')}${btn('添加后代','addDesc48','bud48','btn soft')}${btn('安排传承','bequest48','keepsake','btn soft',c.id)}</div>
   ${wills}${related(c)}</div></div></section>`
 }
 actions.kinFocus48=id=>{if(allowed()){focus(id);render()}};
 changes.kinCenter48=el=>actions.kinFocus48(el.value);
 changes.kinGroup48=el=>{if(allowed()){view().group=el.value;render()}};
 actions.editFamily48=(id='')=>{
  if(!allowed())return;
  const g=get().groups.find(x=>x.id===id)||{members:[view().focus]};
  show(id?'编辑家族':'创建家族',`<form id="editor">
  ${field('家族名称 *','name',g,'如 星河一族',0,32,'required')}
  ${field('家训或来历','motto',g,'写下这个家族的故事',2,200)}
  <b>家族成员</b><p class="sub">一人可以加入多个家族。亲属与婚姻可在家谱中单独登记。</p>
  <div class="kinRoster48">${w.chars.map(c=>`<label><input type="checkbox" name="join_${esc(c.id)}" ${g.members.includes(c.id)?'checked':''}>${ava(c)}${esc(c.name)}</label>`).join('')}</div></form>`,
  buttons('saveFamily48',id?'保存家族':'确认创建',id,del('removeFamily48',id)),'medium')
 };
 actions.saveFamily48=(id='')=>{
  if(!allowed())return;
  const f=get(),data=formVals();if(!data)return;
  if(f.groups.some(g=>g.name===data.name&&id!==g.id))return toast('这个家族名称已经使用过了');
  const g={id:id||uid(),name:data.name,motto:data.motto||'',members:w.chars.filter(c=>data['join_'+c.id]).map(c=>c.id)};
  view().group=g.id;
  finish({...f,groups:id?f.groups.map(x=>x.id===id?g:x):f.groups.concat(g)},id?'家族已更新':'已创建家族')
 };
 actions.removeFamily48=id=>{
  const f=get();if(!allowed())return;
  confirmDo('删除家族？','只删除这个家族，所有角色档案、亲属与婚姻记录都会保留。',()=>{
   if(allowed()&&f===get())finish({...f,groups:f.groups.filter(g=>g.id!==id)},'已删除家族')
  })
 };
 const byId=id=>get().ties.find(t=>t.id===id);
 const others=(c,t)=>w.chars.filter(p=>p!==c&&(!index(get()).tie.has(key(p.id,c.id))||t&&[t.a,t.b].includes(p.id)));
 const update=t=>{
  const f=get();
  finish({...f,ties:f.ties.filter(x=>x.id!==t.id).concat(t)},'已更新家谱')
 };
 const peer=(c,t)=>t?.a===c.id?t.b:t?.a;
 const noChoice=msg=>show('暂无可选角色','<p class="sub">'+msg+'</p>',btn('知道了','close'));
 const note=t=>field('关系记事','note',t||{},'仅在家谱中显示',2,200);
 const types={above:'对方是家长',below:'对方是子女',aboveAdopt:'对方是养亲',belowAdopt:'对方是养子女',sibling:'兄弟姐妹'};
 actions.kinEdit48=(id='')=>{
  if(!allowed())return;
  const c=current(),t=byId(id),list=others(c,t);
  if(!list.length)return noChoice('请先创建其他角色，或从亲属列表中编辑已有的关系。');
  const chosen=t?.kind==='sibling'?'sibling':(t?.a===c.id?'below':'above')+(t?.kind==='adopt'?'Adopt':'');
  show(t?'编辑亲属':'添加亲属',`<form id="editor">${heading(c)}
   ${select('person','亲属',optsFor(list,peer(c,t)))}${select('kind','关系',Object.entries(types).map(([k,v])=>opt(k,v,chosen)).join(''))}
   ${note(t)}</form>`,buttons('saveKin48','保存关系',id,del('dropTie48',id)),'medium')
 };
 actions.saveKin48=(id='')=>{
  if(!allowed())return;
  const f=formVals();if(!f||!Object.hasOwn(types,f.kind))return;
  const self=current().id,above=f.kind.startsWith('above');
  update({id:id||uid(),a:above?f.person:self,b:above?self:f.person,kind:f.kind==='sibling'?'sibling':f.kind.endsWith('Adopt')?'adopt':'parent',note:f.note||''})
 };
 actions.dropTie48=id=>{
  if(!allowed())return;
  const f=get();
  confirmDo('删除关系记录？','已有角色与自由空间的纪事会保留，家谱会重新推算亲属关系。',()=>{
   if(allowed()&&f===get())finish({...f,ties:f.ties.filter(t=>t.id!==id)},'关系已移除')
  })
 };
 const canPair=(a,b)=>a&&b&&a!==b&&isOfAge(a)&&isOfAge(b)&&!index(get()).partner.has(a.id)&&!index(get()).partner.has(b.id)&&
  !familyConflict48(a.id,b.id)&&!bondLimits(a.id,b.id).has('love')&&!bondLimits(b.id,a.id).has('love');
 actions.pair48=(id='')=>{
  if(!allowed())return;
  const c=current(),t=byId(id),list=others(c,t).filter(x=>t?x.id===peer(c,t):canPair(c,x));
  if(!list.length)return noChoice('请确认两位角色的开篇年龄均为已成年，双方未婚，且没有亲属或情感限制。解除过婚姻的两人可在过往婚姻中重新登记。');
  const manage=t?btn(t.kind==='marry'?'解除婚姻':'重新登记','changePair48','','link',id):'';
  show(t?'管理婚姻':'登记婚姻',`<form id="editor">${heading(c)}${select('person','配偶',optsFor(list,peer(c,t)))}${note(t)}<p class="sub">婚姻记录属于本世界，保留各空间独立的情感和经历。</p></form>`,
   buttons('savePair48',t?'保存':'确认登记',id,del('dropTie48',id)+manage),'medium')
 };
 actions.savePair48=(id='')=>{
  if(!allowed())return;
  const f=formVals(),t=byId(id),c=current();if(!f)return;
  if(!t&&!canPair(c,who(f.person)))return toast('双方目前无法登记婚姻');
  update({id:id||uid(),a:c.id,b:f.person,kind:t?.kind||'marry',note:f.note||''})
 };
 actions.changePair48=id=>{
  const t=byId(id);if(!allowed()||!t)return;
  const end=t.kind==='marry',name=end?'解除婚姻':'重新登记';
  if(!end&&!canPair(who(t.a),who(t.b)))return toast('双方目前无法重新登记婚姻');
  confirmDo(name+'？','保留婚姻记事和子女关系，已有空间的纪事不会改变。',()=>{
   if(allowed()&&byId(id)===t)update({...t,kind:end?'divorced':'marry'})
  },'确认'+name)
 };
 const otherParents=c=>w.chars.filter(x=>x!==c&&!familyConflict48(c.id,x.id)&&!familyBond(initialEdge(c.id,x.id))&&!familyBond(initialEdge(x.id,c.id)));
 function preview(c,second){
  const parents=[c,who(second)].filter(Boolean),axes=parents.map(baseTraits);
  const traits=profiles.map((_,i)=>Math.round(axes.reduce((v,p)=>v+p[i],0)/axes.length));
  const race=[...new Set(parents.map(p=>p.race).filter(Boolean))].join('、').slice(0,30);
  const look=parents.map(p=>typeof growthLook48==='function'?growthLook48(p,null):p.look).filter(Boolean)
    .map(s=>s.split(/[，。；、\n]/)[0].slice(0,32)).join('，');
  return {traits,race,look,personality:personaHighlights(traits)}
 }
 function suggestion(c,second,adopt=false){
  const q=preview(c,second);
  return `<label class="checkline"><input type="checkbox" name="temper" checked>参考家长的性格倾向</label><small>${esc(q.personality)}</small>
   <label class="checkline"><input type="checkbox" name="appearance" ${q.look||q.race?adopt?'':'checked':'disabled'}>参考种族与外貌</label>
   <small>${esc([q.race,q.look].filter(Boolean).join(' · ')||'暂无可以参考的外貌或种族')}</small>`
 }
 actions.addDesc48=()=>{
  if(!allowed())return;
  const c=current(),list=others(c),parents=otherParents(c),groups=get().groups;
  const mate=index(get()).partner.get(c.id),g=view().group||groups.find(x=>x.members.includes(c.id))?.id||'';
  const groupField=groups.length?select('group','加入家族',opt('','暂不加入',g)+groups.map(x=>opt(x.id,x.name,g)).join('')):'';
  const source=opt('new','创建新角色')+(list.length?opt('existing','已有角色'):'');
  show('添加后代',`<form id="editor">${heading(c)}
   <div class="two">${select('source','后代来源',source,'descMode48')}${select('kin','关系',opt('parent','亲生子女')+opt('adopt','养子女'),'descParent48')}</div>
   ${select('second','另一位家长（选填）',opt('','仅登记一位',mate)+optsFor(parents,mate),'descParent48')}
   <fieldset id="kinExisting48" hidden disabled>${select('child','选择子女',optsFor(list))}</fieldset>
   <fieldset id="kinCreate48">
    <div class="three">${field('姓名 *','name',{},'后代姓名',0,26,'required')}${field('开篇年龄','age',{age:'0'},'可填未知',0,20)}${field('性别','gender',{},'可自定义',0,15,'list="kinGenders48"')}</div>
    ${choiceList('kinGenders48',['男','女','非二元','未知'])}
    <label class="checkline"><input type="checkbox" name="birthday" checked>用故事开篇月日作为生日，随时间成长</label>
    <div id="kinPreview48">${suggestion(c,mate)}</div>
    <p class="sub">可在角色档案中继续修改。新角色加入当前世界，在「调整空间」勾选后才进入自由空间。</p>
   </fieldset>${groupField}</form>`,buttons('saveDesc48','确认添加'),'medium kinModal48')
 };
 changes.descMode48=el=>{
  const existing=el.value==='existing';
  for(const [q,off] of [['#kinExisting48',!existing],['#kinCreate48',existing]]){
   const row=$(q,el.form);row.hidden=off;row.disabled=off
  }
 };
 changes.descParent48=el=>{
  const f=el.form;
  $('#kinPreview48',f).innerHTML=suggestion(current(),f.elements.second.value,f.elements.kin.value==='adopt')
 };
 actions.saveDesc48=()=>{
  if(!allowed())return;
  const data=formVals(),c=current();if(!data||!c)return;
  const f=get(),{source,second,group,kin}=data,p=who(second),existing=source==='existing';
  if(!['parent','adopt'].includes(kin)||!['new','existing'].includes(source)||second&&!otherParents(c).includes(p))return toast('请重新选择家长');
  if(group&&!f.groups.some(g=>g.id===group))return toast('请选择现有家族');
  let child=existing?who(data.child):null;
  if(existing&&!child)return toast('请选择已有角色');
  if(!existing){
   const {name,age='',gender=''}=data;
   if(!name||name.length>26||age.length>20||gender.length>15||/^-[0-9]/.test(age))return toast('请检查姓名与年龄');
   const q=preview(c,second);
   child={id:uid(),name,age,gender,role:'',fav:false,pic:String(w.chars.length%8+1),
    traits:data.temper?q.traits:profiles.map(()=>50),personality:data.temper?q.personality:'',
    race:data.appearance?q.race:'',look:data.appearance?q.look:'',special:'',goal:'',quote:'',secret:'',locks:'',past:''};
   if(data.birthday){const date=dateAt(0);Object.assign(child,{birthMonth:String(date.month),birthDay:String(date.day),birthPrivacy:'公开',ageMode:'自然成长'})}
  }
  const add=[c,p].filter(Boolean).map(a=>({id:uid(),kind:kin,a:a.id,b:child.id,note:''}));
  const groups=f.groups.map(g=>g.id===group&&!g.members.includes(child.id)?{...g,members:g.members.concat(child.id)}:g);
  finish({groups,ties:f.ties.concat(add)},'已为「'+child.name+'」登记家谱',child.id,existing?null:child)
 };
 return pageView
})();
