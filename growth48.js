'use strict';
// Stable profile plus event-sourced changes. Never write back the derived score.
const metamorph48=(()=>{
 const tabs={skill:'技能',ability:'能力',value:'价值观',look:'外貌',mark:'成长史'};
 const metrics={skill:'熟练度',ability:'掌控度',value:'优先级'};
 const acts={skill:'练习',ability:'突破',value:'取舍'};
 const info={
  skill:'把练习过的本领写进档案，熟练度会影响角色的行动与对白。',
  ability:'记录异能、天赋或特殊体质，能力的代价与限制始终有效。',
  value:'给信念设置优先级。两难时，角色会先考虑自己更看重的原则。',
  look:'保留最初的外貌。每次变化都可以附上发生时的纪事。',
  mark:'回看成长中的转折。心得仅自己可见。'
 };
 const ideas={
  sky:[['星图绘制','剑术','草药辨识','飞空艇驾驶'],['听见星语','梦境交换','月光共鸣'],['信守承诺','保护同伴','自由选择']],
  modern:[['钢琴','摄影','烘焙','辩论'],['绝对音感','过目不忘','共情'],['诚信','家庭','职业理想']],
  eastern:[['御剑','阵法','炼丹','棋艺'],['灵视','剑意','驭灵'],['师门','苍生','侠义']],
  cyber:[['机械维修','飞行','战术推演'],['机械共鸣','义体同步','夜视'],['生存','真相','人性']]
 };
 const level=(k,v)=>({skill:['初学','入门','熟练','精通','炉火纯青'],ability:['潜藏','初醒','渐稳','自如','随心所用'],value:['不太在意','有所顾虑','重视','看重','核心信念']})[k][Math.min(4,Math.floor(v/20))];
 const itemKind=k=>Object.hasOwn(metrics,k);
 const get=c=>c?.growth48||{items:[],log:[]};
 const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
 const str=(v,n,blank=false)=>typeof v==='string'&&v.length<=n&&(blank||!!v.trim());
 function valid(c,id){
  if(!('growth48'in c))return true;
  const g=c.growth48,seen=new Set(),items=new Map(),names=new Set(),used=new Set();
  const take=k=>id(k)&&!seen.has(k)&&!!seen.add(k);
  if(!exact(g,['items','log'])||!Array.isArray(g.items)||!Array.isArray(g.log))return false;
  for(const v of g.items){
   if(!exact(v,['id','kind','name','desc','bound','score','public','auto'])||!take(v.id)||!itemKind(v.kind)||
    !str(v.name,32)||!str(v.desc,220,true)||!str(v.bound,160,true)||v.kind!=='ability'&&v.bound||
    !Number.isInteger(v.score)||v.score<0||v.score>100||typeof v.public!=='boolean'||typeof v.auto!=='boolean'||v.kind==='value'&&v.auto)return false;
   const key=v.kind+'/'+v.name.trim().toLowerCase();
   if(names.has(key))return false;
   names.add(key);items.set(v.id,v.kind)
  }
  for(const x of g.log){
   if(!exact(x,['id','item','kind','event','delta','title','note'])||!take(x.id)||!Object.hasOwn(tabs,x.kind)||
    x.event!==''&&!id(x.event)||!str(x.title,50)||!str(x.note,500,x.kind!=='look')||!Number.isInteger(x.delta))return false;
   if(itemKind(x.kind)){
    if(items.get(x.item)!==x.kind||!x.delta||Math.abs(x.delta)>50)return false;
    const key=x.item+'/'+x.event;
    if(x.event&&used.has(key))return false;
    if(x.event)used.add(key)
   }else if(x.item!==''||x.delta!==0)return false
  }
  return true
 }
 function prune(copy){
  const keys=new Set((copy.spaces||[]).flatMap(r=>r.log.map(e=>e.id)));
  for(const c of copy.chars)if(c.growth48)c.growth48.log=c.growth48.log.filter(x=>!x.event||keys.has(x.event));
  return copy
 }
 function personal(c,r){
  if(!c||!Array.isArray(r?.log))return [];
  return mindOf(r,c.id).history.filter(({event:l,seen})=>seen.mode==='direct'||seen.mode==='owner'||l.kind==='confide'&&l.b===c.id&&seen.mode==='secret').map(x=>x.event).reverse()
 }
 function exercised(l,c,v){
  if(l.fact43||l.sealed||l.kind||l.mail39||l.ref||l.outcome==='cold')return false;
  const text=[l.title,l.summary,l.body].join('\n');
  if(!text.includes(v.name))return false;
  return text.split(/[。！？\n]/).some(s=>s.includes(v.name)&&s.includes(c.name)&&
   /苦练|勤练|习得|修炼|训练|练习|演练|磨炼|练成|掌握|钻研|研习|成功施展|反复尝试|练了/.test(s)&&
   !/没有|拒绝|从未|不再|没能|不能|放弃|打算|计划|失败|不曾|不想/.test(s))
 }
 function snapshot(c,r){
  const g=get(c),events=g.log.some(x=>x.event)||g.items.some(v=>v.auto)?personal(c,r):[];
  const known=new Map(events.map(l=>[l.id,l])),log=g.log.filter(x=>!x.event||known.has(x.event));
  const rows=g.items.map(v=>{
   const practice=log.filter(x=>x.item===v.id),taken=new Set(practice.map(x=>x.event)),autoLog=[];
   let n=v.score;
   if(v.auto)for(let i=events.length-1;i>=0&&autoLog.length<10&&n<100;i--){
    const l=events[i];
    if(!taken.has(l.id)&&exercised(l,c,v)){
     const delta=Math.min(2,100-n);
     autoLog.push({event:l.id,delta,kind:v.kind,item:v.id,title:'自主练习'});n+=delta
    }
   }
   for(const p of practice)n=Math.max(0,Math.min(100,n+p.delta));
   return {...v,now:n,autoLog,practice}
  });
  const looks=log.filter(x=>x.kind==='look');
  return {rows,known,log,looks,look:looks.at(-1)?.note||c?.look||''}
 }
 const safe=(c,s)=>!s||![...(w?.chars||[]),c].some(p=>[p?.secret,p?.intentSecret].some(k=>k?.trim()&&s.includes(k.trim())));
 const look=(c,r)=>{const s=snapshot(c,r).look;return safe(c,s)?s:''};
 const visible=(c,rows)=>rows.filter(v=>v.public&&[v.name,v.desc,v.bound].every(s=>safe(c,s))&&
  ![c.locks,c.intentLimit].some(s=>s?.includes(v.name)&&/不|没|忌|禁止|绝|拒|无法/.test(s))).sort((a,b)=>b.now-a.now);
 const traits=c=>visible(c,get(c).items.map(v=>({...v,now:v.score}))).filter(v=>v.kind==='ability').map(v=>v.name);
 function prompt(c,r){
  if(!c?.growth48||!isAuthor())return '';
  const s=snapshot(c,r),rows=visible(c,s.rows);
  const brief=Object.keys(metrics).map(k=>rows.filter(x=>x.kind===k).slice(0,3).map(x=>
    tabs[k]+'「'+x.name+'」'+metrics[k]+x.now+(x.desc?'，'+trim(x.desc,40):'')+(x.bound?'，限制为'+x.bound:'')).join('。')).filter(Boolean);
  if(s.look&&safe(c,s.look))brief.push('当前外貌为'+trim(s.look,90));
  return brief.map(endMark).join('')
 }
 function prose(c,r,text,dialogue){
  if(!c?.growth48||!isAuthor()||!text||/不提|别提|说谎|隐藏|保密|秘密|隐私|撒谎|沉默|别说|不许说/.test(text))return '';
  if(dialogue&&(/受伤|救命/.test(text)||silentRole(c)))return '';
  const s=snapshot(c,r),rows=visible(c,s.rows),name=c.name;
  const matches=rows.filter(v=>text.includes(v.name));
  if(!matches.length&&!dialogue&&s.look&&/打扮|外貌|穿着|换装|衣着|模样|打量|造型/.test(text)&&safe(c,s.look))return name+'如今的模样，和先前有些不同。'+endMark(trim(s.look,90));
  const v=matches[0]||(/抉择|选择|犹豫|两难|权衡|取舍|底线|信念|价值观|决定是否|你会怎么选|你最在乎|你最看重/.test(text)&&rows.find(x=>x.kind==='value'&&x.now>=40));
  if(!v)return '';
  const n=v.now,target='「'+v.name+'」';
  if(v.kind==='ability'){
   if(v.bound)return (dialogue?'你问'+v.name+'？有件事得先说清楚。':name+'想到了'+target+'，也记得它的限制。')+endMark(v.bound);
   if(dialogue)return n<40?'我还控制不好'+v.name+'，得小心些。':n<75?'我会试着把握好'+v.name+'的分寸。':'我知道'+v.name+'该用到哪一步。';
   return n<40?name+'对'+target+'还没有十足的把握，决定再等一等。':n<75?name+'暗自确认了'+target+'能做到哪一步，才把握紧的手松开。':name+'已经熟悉'+target+'的分寸，这一次也没有急着出手。'
  }
  if(v.kind==='skill'){
   if(dialogue)return n<40?v.name+'我还在学，能让我慢一点吗？':n<75?v.name+'我练过几回了，想试试。':'说到'+v.name+'，我倒是有点心得。';
   return n<40?name+'把'+target+'的要领从头想了一遍，唯恐漏掉哪一步。':n<75?'练过的'+target+'终于有了用处。'+name+'很快找到了熟悉的节奏。':'说到'+target+'，'+name+'连那些最容易被忽略的细节都记得清清楚楚。'
  }
  const other=matches.find(x=>x!==v&&x.kind==='value');
  if(other&&other.now<n)return dialogue?'真要在这两者之间选，我更在意'+v.name+'。':'在'+target+'与「'+other.name+'」之间，'+name+'心里的天平偏向了前者。';
  if(dialogue)return n>=75?'对我来说，最难割舍的是'+v.name+'。':n>=40?'我也在意'+v.name+'，让我再想想。':v.name+'这件事，眼下我想先放一放。';
  return n>=75?'想到'+target+'，'+name+'原本摇摆的心意渐渐定了下来。':n>=40?name+'斟酌了好一会儿，始终没把'+target+'从心里放下。':name+'也想过'+target+'，只是眼下还有更要紧的事。'
 }
 const cue=(c,r,text)=>prose(c,r,text,false),say=(c,r,text)=>prose(c,r,text,true);

 let panel;
 const eligible=()=>!!w&&isAuthor()&&fullChronicle()&&!player39(activeRoom());
 const ready=()=>eligible()&&panel&&w===panel.world&&who(panel.c.id)===panel.c;
 const room=()=>w.spaces?.find(r=>r.id===panel.room);
 const signed=n=>(n>0?'+':'')+n;
 function card(c){
  if(!eligible())return '';
  const s=snapshot(c,activeRoom());
  const lead=Object.keys(metrics).map(k=>{const n=s.rows.filter(x=>x.kind===k).length;return n?tabs[k]+' '+n:''}).filter(Boolean);
  if(s.log.length)lead.push('变化 '+s.log.length);
  return `<button type="button" class="mtCard48" data-act="growth48" data-return="char" data-id="${esc(c.id)}">
    <span class="mtLeaf48">${I('rise',20)}</span><span><b>成长与蜕变</b><small>${lead.join(' · ')||'技能、能力、价值观与外貌'}</small></span>${I('next',16)}</button>`
 }
 const detail=(label,text)=>text?`<p>${label?'<span class="mtLabel48">'+label+'</span>':''}${esc(text)}</p>`:'';
 const meter=v=>`<div class="mtMeter48"><i style="width:${v.now}%"></i></div>`;
 function skills(s,k){
  const list=s.rows.filter(x=>x.kind===k).sort((a,b)=>b.now-a.now);
  return list.map(v=>`<article class="mtEntry48">
   <div class="mtHead48"><b>${esc(v.name)}</b>${ib('编辑'+v.name,'mtItem48','edit',v.id)}</div>
   <div class="mtLevel48"><span>${metrics[k]}　<b>${v.now}</b> / 100</span><em>${level(k,v.now)}</em></div>${meter(v)}
   ${detail('',v.desc)}${detail('限制与代价',v.bound)}
   <div class="mtBottom48"><small>${v.public?'可用于演绎':'仅作者可见'}${v.auto?' · 自主练习':''}${v.now!==v.score?' · 累计 '+signed(v.now-v.score):''}</small>${btn('记录'+acts[k],'mtPractice48','plus','link',v.id)}</div></article>`).join('')
 }
 function history(s,k){
  const logs=k==='look'?s.looks:s.log;
  const record=(v,i)=>{
   const subject=s.rows.find(x=>x.id===v.item),event=s.known.get(v.event);
   const source=event?atMinute(worldMinutes(event))+' · '+trim(event.title,26):'所有空间';
   return `<article class="mtHistory48"><div class="mtHead48"><b>${esc(v.title)}</b>${v.id?ib('编辑'+v.title,'mtRecord48','edit',v.id):''}</div>
    <small>${k==='look'&&i===0?'当前外貌 · ':''}${esc(subject?subject.name+' '+signed(v.delta):tabs[v.kind])} · ${esc(source)}</small>${detail('',v.note)}</article>`
  };
  const list=logs.slice().reverse().map(record).join('');
  if(k==='look')return list+`<article class="mtHistory48"><b>初始外貌</b>${detail('',panel.c.look||'可在编辑角色中填写初始外貌。')}</article>`;
  const auto=s.rows.flatMap(x=>x.autoLog).sort((a,b)=>worldMinutes(s.known.get(b.event))-worldMinutes(s.known.get(a.event)));
  return list+(auto.length?`<details class="mtAuto48"><summary>自主练习 · ${auto.length} 次</summary>${auto.map(record).join('')}</details>`:'')
 }
 function view(focus=''){
  if(!ready())return;
  const {c,tab:k}=panel,s=snapshot(c,room());
  panel.editing=null;
  const rooms=(w.spaces||[]).filter(r=>r.cast.includes(c.id)||r.people.some(p=>p.id===c.id)||r.id===panel.room);
  const choose=rooms.length?`<select aria-label="查看成长的空间" data-change="mtRoom48">${opt('','仅看档案',panel.room)}${rooms.map(r=>opt(r.id,r.name,panel.room)).join('')}</select>`:'';
  const tabsUI=Object.entries(tabs).map(([key,name])=>btn(name,'mtTab48','','',key,'aria-pressed="'+(key===k)+'"')).join('');
  const add=k==='look'?'记录变化':k==='mark'?'写下转折':'添加'+tabs[k];
  const content=itemKind(k)?skills(s,k):history(s,k);
  const empty=`<div class="mtEmpty48">${I('rise',30)}<b>还没有${k==='mark'?'成长记录':tabs[k]}</b><p>${itemKind(k)?'例如，'+(ideas[w.theme]||ideas.sky)[Object.keys(metrics).indexOf(k)].join('、'):'记录练习、突破、取舍与外貌变化后，也可以在这里回顾。'}</p></div>`;
  const back=panel.fromChar?btn('返回档案','char','back','btn',c.id):btn('完成','close');
  show('成长与蜕变',`<div class="mtInner48">
   <div class="mtPerson48">${ava(c)}<div><b>${esc(c.name)}</b><small>${esc([c.role,ageText(c,room())].filter(Boolean).join(' · '))}</small></div>${choose}</div>
   <div role="group" class="mtTabs48" aria-label="成长分类">${tabsUI}</div>
   <p class="mtHelp48">${info[k]}</p><section class="mtList48" data-kind="${k}">${content||empty}</section></div>`,
    back+'<div class="spacer"></div>'+btn(add,'mtNew48','plus','btn primary',k),'medium mtModal48');
  if(focus)$('[data-id="'+focus+'"]',modal)?.scrollIntoView?.({block:'nearest'})
 }
 actions.growth48=(id,el)=>{
  const c=who(id);if(!eligible()||!c)return;
  const r=activeRoom();
  panel={world:w,c,tab:'skill',fromChar:el?.dataset?.return==='char',room:r?.id||''};view()
 };
 changes.mtRoom48=el=>{if(ready()&&(!el.value||w.spaces?.some(r=>r.id===el.value))){panel.room=el.value;view()}};
 actions.mtTab48=k=>{if(ready()&&Object.hasOwn(tabs,k)){panel.tab=k;view()}};
 actions.mtBack48=()=>view();
 const foot=(id,label)=>(id?ib('删除','mtDelete48','trash',id,'iconbtn erase'):'')+'<div class="spacer"></div>'+btn('取消','mtBack48')+btn(label,'mtSave48','check','btn primary',id);
 const range=(key,min,max,n,label)=>`<label class="mtRange48"><span>${label}<output>${n}</output></span><input aria-label="${label}" name="${key}" type="range" value="${n}" min="${min}" max="${max}" data-input="mtSlide48"></label>`;
 inputs.mtSlide48=el=>{el.parentElement.querySelector('output').textContent=el.value};
 const heading=(c,s)=>`<div class="mtPerson48">${ava(c)}<div><b>${esc(c.name)}</b><small>${esc(s)}</small></div></div>`;
 function itemForm(k,id=''){
  const {c}=panel,item=id?get(c).items.find(x=>x.id===id):{score:50,public:true};
  if(!item)return;
  Object.assign(panel,{editing:id,type:'item',item:'',kind:k});
  const examples=(ideas[w.theme]||ideas.sky)[Object.keys(metrics).indexOf(k)];
  const bound=k==='ability'?field('限制与代价','bound',item,'例如，只有在月光下才能使用',2,160):'';
  const auto=k!=='value'?`<label class="checkline"><input type="checkbox" name="auto" ${item.auto?'checked':''}>根据公开纪事自主练习</label>
   <p class="mtHelp48">亲历的公开情节中，同一句写明姓名、名称和练习动作时，每次增加 2 点，每个空间最多累计 20 点。手动记录同一事件会替代自动加分。</p>`:'';
  show((id?'编辑':'添加')+tabs[k],`<form id="editor" class="mtEditor48">${heading(c,'初始设定适用于本世界所有空间')}
   ${field(tabs[k]+'名称 *','name',item,'例如 '+examples[0],0,32,'required list="mtExamples48"')}${choiceList('mtExamples48',examples)}
   ${range('score',0,100,item.score,'初始'+metrics[k])}${field(k==='value'?'信念与原则':'描述','desc',item,'写下自己的设定',2,220)}${bound}${auto}
   <label class="checkline"><input type="checkbox" name="share" ${item.public?'checked':''}>允许在剧情中公开使用</label>
   <p class="mtHelp48">开启后，名称、描述、限制和当前水平可以影响相关场景的演绎。</p></form>`,
   foot(id,id?'保存修改':'保存'+tabs[k]),'medium mtModal48')
 }
 const eventNote=(key,events)=>{
  const l=events.find(x=>x.id===key);
  return esc(l?'仅在保留这段亲历的空间里生效。 '+trim(l.summary||l.title,95):'未关联的变化对所有空间生效。选择一条纪事，可以让这次变化只随这段亲历保留。')
 };
 function recordForm(k,item='',id=''){
  const {c}=panel,g=get(c),v=g.items.find(x=>x.id===item);
  const data=id?g.log.find(x=>x.id===id):{title:v?v.name+' · '+acts[k]:'',delta:5,event:''};
  if(!data)return;
  Object.assign(panel,{editing:id,type:'log',item,kind:k});
  const title=k==='look'?'记录外貌变化':k==='mark'?'写下转折':'记录'+acts[k];
  const events=personal(c,room());
  const source=events.length?`<label class="field">关联亲历纪事（选填）<select name="event" data-change="mtEvent48">${opt('','不关联 · 所有空间',data.event)}${events.map(x=>opt(x.id,atMinute(worldMinutes(x))+' · '+trim(x.title,35),data.event)).join('')}</select></label>`:'';
  const rate=v?range('delta',-50,50,data.delta,metrics[k]+'变化'):'';
  const summary=k==='look'?'完整新外貌 *':'心得与变化 · 仅作者可见';
  show(id?'编辑成长记录':title,`<form id="editor" class="mtEditor48">${heading(c,v?v.name:tabs[k])}
   ${field('标题 *','title',data,k==='look'?'如 第一次剪短长发':'如 第一次独自远行',0,50,'required')}
   ${rate}${source}<p class="mtHelp48" id="mtEvent48" aria-live="polite">${eventNote(data.event,events)}</p>
   ${field(summary,'note',data,k==='look'?'描写此时的外貌、衣着与标志。':'从这一天起，什么发生了改变？',4,500,k==='look'?'required':'')}
   ${k==='look'?'<p class="mtHelp48">新外貌是公开设定，保留原始档案和旧造型。</p>':''}</form>`,foot(id,'保存记录'),'medium mtModal48')
 }
 changes.mtEvent48=el=>{if(ready())$('#mtEvent48',modal).innerHTML=eventNote(el.value,personal(panel.c,room()))};
 actions.mtNew48=k=>{
  if(!ready()||k!==panel.tab)return;
  if(itemKind(k))itemForm(k);else recordForm(k)
 };
 actions.mtItem48=id=>{if(ready()){const x=get(panel.c).items.find(x=>x.id===id);if(x)itemForm(x.kind,id)}};
 actions.mtPractice48=id=>{if(ready()){const x=get(panel.c).items.find(x=>x.id===id);if(x)recordForm(x.kind,id)}};
 actions.mtRecord48=id=>{if(ready()){const x=get(panel.c).log.find(x=>x.id===id);if(x)recordForm(x.kind,x.item,id)}};
 function apply(g,message,focus=''){
  if(!valid({growth48:g},x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(x)))return toast('请核对名称、记录和数值');
  panel.c.growth48=g;save();render();view(focus);toast(message)
 }
 actions.mtSave48=(id='')=>{
  if(!ready()||panel.editing!==id)return;
  const f=formVals();if(!f)return;
  const {c,type,item,kind:k}=panel,g=structuredClone(get(c)),key=id||uid();
  const arr=type==='item'?g.items:g.log;
  const i=id?arr.findIndex(x=>x.id===id):arr.length;if(i<0)return toast('这条记录已不存在');
  if(type==='item'){
   if(!f.name||g.items.some(v=>v.id!==id&&v.kind===k&&v.name.toLowerCase()===f.name.toLowerCase()))return toast('请填写未重复的名称');
   arr[i]={id:key,kind:k,name:f.name,desc:f.desc||'',bound:k==='ability'?f.bound||'':'',score:Number(f.score),public:!!f.share,auto:k!=='value'&&!!f.auto}
  }else{
   const event=f.event||'',note=f.note||'',delta=item?Number(f.delta):0;
   if(!f.title||k==='look'&&!note)return toast(k==='look'?'请填写标题和完整外貌':'请为这次变化写个标题');
   if(event&&!personal(c,room()).some(e=>e.id===event))return toast('请选择这位角色的亲历纪事');
   if(item){
    if(!Number.isInteger(delta)||!delta||Math.abs(delta)>50)return toast('变化值请填 −50 至 50 的非零整数');
    if(event&&arr.some(v=>v.item===item&&v.event===event&&v.id!==id))return toast('此项已关联这条纪事，可在成长史中修改');
    if(!id){
     const v=snapshot(c,room()).rows.find(x=>x.id===item);if(!v)return;
     const current=v.now-(v.autoLog.find(x=>x.event===event)?.delta||0);
     if(current===100&&delta>0||current===0&&delta<0)return toast('已到达对应的数值边界，请调整变化值')
    }
   }
   arr[i]={id:key,item,kind:k,event,delta,title:f.title,note}
  }
  apply(g,'已保存'+(type==='item'?tabs[k]:'成长记录'),type==='item'||panel.tab==='mark'||k==='look'?key:item)
 };
 actions.mtDelete48=id=>{
  if(!id||!ready()||panel.editing!==id)return;
  const {c,type}=panel,g=get(c);
  confirmDo('删除这项记录？',type==='item'?'相关的手动成长记录也会删除。各空间的原始纪事都会保留。':'相关变化将重新计算。关联的原始纪事会保留。',()=>{
   if(!ready()||panel.c!==c||get(c)!==g||panel.editing!==id)return;
   apply({items:g.items.filter(v=>v.id!==id),log:g.log.filter(x=>x.id!==id&&x.item!==id)},'记录已删除')
  })
 };
 return {valid,prune,card,cue,prompt,say,look,traits,snapshot}
})();
const validGrowth48=metamorph48.valid,pruneGrowth48=metamorph48.prune,growth48Card=metamorph48.card;
const growthCue48=metamorph48.cue,growthSay48=metamorph48.say,growthPrompt48=metamorph48.prompt;
const growthLook48=metamorph48.look,growthTraits48=metamorph48.traits;
