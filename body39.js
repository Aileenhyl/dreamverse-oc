'use strict';
// A body is local to one simulation, just like a journey. All saved fields
// are scalar so checkpoints and older, partially populated rooms can coexist.
paths.pulse39='<path d="M2 12h5l3-8 4 16 3-8h5"/>';
const bodyStats39=[
 ['bodyStamina','体力',86,'#82dfbf'],['energy','精力',85,'#94c9fc'],
 ['bodyHunger','饥饿感',18,'#ffc58d'],['bodyThirst','口渴感',14,'#7dd4ef'],
 ['bodySleep','困倦感',9,'#b8aaff'],['bodyHealth','健康度',97,'#8bd8a9'],
 ['bodyFresh','清洁度',85,'#90d9df'],['bodyEase','舒适度',78,'#e4b1f4'],
 ['bodyPain','疼痛感',0,'#fb9dad'],['bodyFull','饱足感',66,'#ebd188']
];
const bodyExtras39=[['bodyFuel','特殊能量','如 灵力',3],['bodyExtraA','自定义属性一','如 魔力',1],['bodyExtraB','自定义属性二','如 机械润滑度',1]];
const bodyFlags39=[['bodyNoFood','无需进食'],['bodyNoWater','无需饮水'],['bodyNoSleep','无需睡眠'],['bodyImmune','不会生病'],['bodyQuick','快速恢复']];
const bodyActs39={
 food:['用餐',30,'food39','bodyNoFood'],water:['饮水',10,'drop39','bodyNoWater'],rest:['小憩',30,'moon'],sleep:['睡一会儿',60,'night39','bodyNoSleep'],
 wash:['洗漱',20,'spark'],nurse:['调养',30,'heart']
};
Object.assign(paths,{
 food39:'<path d="M2 11h20a10 10 0 0 1-20 0Zm6 10h8M8 7c-3-2 2-2 0-5m5 5c-3-2 2-2 0-5m5 5c-3-2 2-2 0-5"/>',
 drop39:'<path d="M12 2c-2 4-7 9-7 13a7 7 0 0 0 14 0c0-4-5-9-7-13ZM8 15q0 3 3 3"/>',
 night39:'<path d="M3 7v13m0-3h18v3m-18-9h16q2 0 2 2v4M7 11V8h4l2 3m1-8h4l-4 4h4"/>'
});
const bodyPlayer39=r=>typeof player39==='function'?player39(r):'';
const bodyBusy39=new WeakMap();
const bodyPresent39=(r,id)=>r?.people&&getPerson(r,id);
function bodyAllowed39(r,id){
 const player=bodyPlayer39(activeRoom());
 return !!(bodyPresent39(r,id)&&who(id)&&(player?r===activeRoom()&&player===id:isAuthor()))
}
function validBody39(r){
 const unit=n=>Number.isFinite(n)&&n>=0&&n<=100,stamp=t=>Number.isSafeInteger(t)&&t>=0;
 return (!('bodyOn'in r)||typeof r.bodyOn==='boolean')&&(!('bodyAt'in r)||stamp(r.bodyAt))&&
  Array.isArray(r.people)&&r.people.every(p=>p&&typeof p==='object'&&
  bodyFlags39.every(([k])=>!(k in p)||typeof p[k]==='boolean')&&
  bodyStats39.every(([k])=>k==='energy'||!(k in p)||unit(p[k]))&&
  (!('bodyStamina'in p)||bodyStats39.every(([k])=>unit(p[k])))&&
  (!('bodyNote'in p)||typeof p.bodyNote==='string'&&p.bodyNote.length<=160)&&
  (!('bodyNoteAt'in p)||stamp(p.bodyNoteAt))&&
  bodyExtras39.every(([k])=>(!(k+'Name'in p)||typeof p[k+'Name']==='string'&&p[k+'Name'].length<=12)&&
   (!(k+'Rate'in p)||unit(p[k+'Rate'])&&p[k+'Rate']<=10)&&(!(k in p)&&!p[k+'Name']||unit(p[k]))))
}
function bodyBegin39(r,f={}){
 r.bodyOn=(f.bodyOn??r.bodyOn)!==false;
 r.bodyAt=worldMinutes(r);
 if(r.bodyOn)for(const p of r.people)if(r.cast.includes(p.id))bodyDefaults39(p)
}
function bodyDefaults39(p){
 for(const [k,,v] of bodyStats39)if(!Number.isFinite(p[k]))p[k]=v;
 for(const [k] of bodyExtras39)if(p[k+'Name']&&!Number.isFinite(p[k]))p[k]=80;
 if(p.bodyNoFood){p.bodyHunger=0;p.bodyFull=100}
 if(p.bodyNoWater)p.bodyThirst=0;
 if(p.bodyNoSleep)p.bodySleep=0;
 return p
}
const bodyValue39=(p,k,n)=>{p[k]=Math.round(maxMin(p[k]+n)*1000)/1000};
const bodyNote39=(r,p,text)=>{p.bodyNote=text;p.bodyNoteAt=worldMinutes(r)};
// Physical strain changes only the *present* reading. Recorded thoughts and
// exact measurements in earlier scenes must not change when a person rests.
function bodyLoad39(p){
 if(!p||p.bodyStamina==null)return 0;
 const deficit=(n,threshold)=>Math.max(0,n-threshold);
 let s=deficit(p.bodyHunger,60)+deficit(p.bodyThirst,58)+deficit(p.bodySleep,62)+
  deficit(40,p.bodyEase)+deficit(30,p.bodyFresh)+deficit(35,p.bodyStamina)+
  deficit(70,p.bodyHealth)+deficit(p.bodyPain,6);
 for(const [k] of bodyExtras39)if(p[k+'Name'])s+=deficit(25,p[k]);
 return Math.min(1,s/105)
}
function bodyWeight39(r,id){
 return !r||r.bodyOn===false||r.isPast?1:1-.55*bodyLoad39(bodyPresent39(r,id))
}
function bodyMind39(r,id,mind){
 if(!r||r.bodyOn===false||r.isPast)return mind;
 const p=bodyPresent39(r,id);
 if(!p||p.bodyStamina==null)return mind;
 const stress=bodyLoad39(p),bonus=p.bodyEase>=84&&p.bodyFull>=45&&stress===0?2:0;
 if(!stress&&!bonus)return mind;
 const out=[...mind];
 for(const [i,n] of [[0,bonus-11*stress],[1,17*stress-bonus],[8,8*stress],[17,-22*stress]])
  if(i<out.length)out[i]=maxMin(out[i]+Math.round(n));
 return out
}
function bodyPhase39(r,p,phase){
 if(r.bodyOn===false)return phase;
 if(phase==='sleep'&&p.bodyNoSleep||phase==='meal'&&p.bodyNoFood)phase='free';
 if(phase!=='sleep'&&!p.bodyNoSleep&&p.bodySleep>=94)return 'sleep';
 if(phase!=='sleep'&&!p.bodyNoFood&&p.bodyHunger>=69)return 'meal';
 return phase
}
function bodyEvent39(r,l){
 // Only direct participants in a physical encounter can be tired or hurt.
 if(r.bodyOn===false||l.mail39)return;
 for(const row of l.inner||[]){
  const p=bodyPresent39(r,row.id);
  if(!p||row.delta[1]<8&&row.after[1]<75)continue;
  bodyDefaults39(p);
  bodyValue39(p,'bodyEase',-Math.min(8,Math.max(2,row.delta[1]*.35)));
  if(row.after[1]>=75)bodyValue39(p,'bodyStamina',-2)
 }
 // A locked relationship need not register a trust change for a meal to count.
 if(l.ensemble==='dinner'||l.offer39==='聚餐'&&l.rp39==='talk'&&l.choice39==='接受'&&l.accept39){
  for(const id of l.ensemble?ensembleIds(l):[l.a,l.b]){
   const p=bodyPresent39(r,id);if(!p)continue;
   bodyDefaults39(p);
   if(!p.bodyNoFood){
    bodyValue39(p,'bodyHunger',-52);bodyValue39(p,'bodyFull',61);
    bodyNote39(r,p,'和同伴吃了点东西，暖意一直留在胃里。')
   }
   if(!p.bodyNoWater)bodyValue39(p,'bodyThirst',-27);
   bodyValue39(p,'bodyEase',7)
  }
  return
 }
 if(l.kind||l.arc||l.weave||l.tieVerdict||l.yearKind||l.sealed&&!l.rp39||l.rp39&&!(l.tag==='care'&&l.delta>0))return;
 if(!['risk','care'].includes(l.tag))return;
 for(const id of [l.a,l.b]){
  const p=bodyPresent39(r,id);if(!p)continue;
  bodyDefaults39(p);
  if(l.tag==='risk'){
   bodyValue39(p,'bodyStamina',-7);
   if(l.outcome==='cold'){
    bodyValue39(p,'bodyHealth',-4);bodyValue39(p,'bodyPain',12);
    bodyNote39(r,p,'一阵奔忙后，有些地方还在隐隐作痛。')
   }
  }else if(l.outcome==='warm'){
   bodyValue39(p,'bodyEase',7);bodyValue39(p,'bodyPain',-3);
   bodyNote39(r,p,'得到了关心，身体也跟着放松了一些。')
  }
 }
}
function bodyTick39(r){
 const now=worldMinutes(r);
 // A pre-3.9 save starts here. Never infer eating habits or injuries from an
 // old journal or backfill a stretch of time spent with simulation disabled.
 const dt=Math.min(60,now-(r.bodyAt??now-10));
 r.bodyAt=now;
 if(r.bodyOn===false||dt<=0)return;
 const player=bodyPlayer39(r),busy=bodyBusy39.get(r);
 for(const id of r.cast){
  const p=bodyPresent39(r,id);
  if(!p)continue;
  bodyDefaults39(p);
  const h=dt/60,manual=busy?.id===id?busy.action:'',auto=!manual&&player!==id;
  const phase=auto&&!r.map?bodyPhase39(r,p,lifePhase((now-dt)%1440,lifeProfile(who(id)))):'';
  const sleep=!p.bodyNoSleep&&(manual==='sleep'||auto&&(r.map?p.asleep:phase==='sleep'));
  const eating=!sleep&&!p.bodyNoFood&&(manual==='food'||auto&&(r.map?p.activity==='用餐':phase==='meal'));
  const resting=sleep||manual==='rest'||manual==='nurse'||auto&&!p.to&&(p.activity==='歇脚'||p.bodyStamina<28||p.energy<17);
  const outside=r.map&&siteFor(r,id)?.type==='户外';
  const cold=(outside||p.to)&&['落雪','大风','小雨','雷暴'].includes(r.weather);
  const walking=!!p.to,rate=p.bodyQuick?1.65:1;
  const v=(key,n)=>bodyValue39(p,key,n*h);
  if(!p.bodyNoFood){
   v('bodyHunger',eating?-154:sleep?2.5:walking?10:7.4);
   v('bodyFull',eating?148:sleep?-4:walking?-16:-12)
  }
  if(!p.bodyNoWater)v('bodyThirst',manual==='water'?-410:eating?-42:sleep?2.4:walking?12:8);
  if(!p.bodyNoSleep)v('bodySleep',sleep?-16*rate:resting?-12*rate:4.9);
  v('bodyFresh',manual==='wash'?245:sleep?-.35:walking?-3.5:-1.8);
  v('bodyStamina',(resting?rate*(manual?39:14):eating?8:walking?-8:-3.2));
  // Energy is the same integer used by existing activities, not a second copy.
  if(resting||eating)p.energy=maxMin(p.energy+Math.round(h*(resting?manual?38:12:9)*rate));
  else if(walking||p.bodySleep>77)p.energy=maxMin(p.energy-Math.round(h*4));
  const sick=!p.bodyImmune&&(p.bodyThirst>88||p.bodyHunger>91||p.bodySleep>92||p.bodyFresh<12);
  v('bodyHealth',manual==='nurse'?rate*36:sick?-2.6:resting?rate*1.9:rate*.13);
  v('bodyPain',manual==='nurse'?-46*rate:sick?1.4:resting?-3*rate:-.5*rate);
  const target=maxMin(94-p.bodyPain*.4-(100-p.bodyFresh)*.19-(cold?20:0)-(walking?8:0)-Math.max(0,p.bodyThirst-42)*.46-Math.max(0,p.bodyHunger-51)*.5,10,98);
  v('bodyEase',(target-p.bodyEase)*.37+(manual==='wash'?35:resting?2:0));
  for(const [k,,,drain] of bodyExtras39){
   if(!p[k+'Name'])continue;
   v(k,manual===k?145*rate:-(p[k+'Rate']??drain)*(sleep?.45:1));
   if(auto&&p[k]<23&&p[k+'Rate']!==0&&!walking&&!sleep){
    bodyValue39(p,k,57);
    bodyNote39(r,p,'停下来补充了'+p[k+'Name']+'。')
   }
  }
  if(!auto||sleep||walking)continue;
  // Map residents look for a meal first. A packed snack prevents starvation
  // if a venue is unreachable or an appointment blocks the normal route.
  if(!p.bodyNoFood&&(eating||p.bodyHunger>=87)&&p.bodyHunger>=42){
   bodyValue39(p,'bodyHunger',-66);bodyValue39(p,'bodyFull',73);
   bodyNote39(r,p,eating?'按平日的习惯用过餐，身上暖和了。':'赶时间，先吃了点随身带的干粮。')
  }
  if(p.bodyThirst>=61){
   bodyValue39(p,'bodyThirst',-55);
   bodyNote39(r,p,'有些口渴，停下来喝了水。')
  }
  if(p.bodyFresh<46||p.bodyFresh<78&&now%1440===480){
   bodyValue39(p,'bodyFresh',55);bodyValue39(p,'bodyEase',5);
   bodyNote39(r,p,'洗漱完，清爽了许多。')
  }
  if((p.bodyPain>39||p.bodyHealth<57)&&now%60===0){
   bodyValue39(p,'bodyHealth',7*rate);bodyValue39(p,'bodyPain',-15*rate);
   bodyNote39(r,p,'留出了一点时间照料自己。')
  }
 }
}
function bodyFeeling39(r,id){
 const p=bodyPresent39(r,id);if(!p||r.bodyOn===false||!bodyAllowed39(r,id))return '';
 if(p.asleep)return '正在睡觉';
 if(p.bodyPain>=35)return '需要调养';
 if(p.bodyHealth<62)return '身体不适';
 if(p.bodyThirst>60)return '有些口渴';
 if(p.bodyHunger>60)return '肚子饿了';
 if(p.bodySleep>62)return '睡意渐浓';
 if(p.bodyStamina<30||p.energy<26)return '需要歇一歇';
 const extra=bodyExtras39.find(([k])=>p[k+'Name']&&p[k]<=25);
 if(extra)return p[extra[0]+'Name']+'不足';
 if(p.bodyFresh<38)return '想洗漱一下';
 if(p.bodyEase<55)return '不太舒服';
 if(p.bodyFull>=80&&!p.bodyNoFood)return '刚吃饱';
 return '精神不错'
}
function bodyPanel39(f){
 return '<details class="tideSettings"><summary>生活模拟 <span>'+(f.bodyOn===false?'暂停':'开启')+'</span></summary><label class="tideOption"><input type="checkbox" data-change="bodyOn39" '+(f.bodyOn===false?'':'checked')+'><span>模拟身体状态<small>饥饿、困倦和疲劳会影响心境与行动。暂停时保留读数，原有作息与互动精力仍会生效。</small><small>角色心声 → 状态 → 身体状态，可设定特殊体质与专属能量。</small></span></label></details>'
}
changes.bodyOn39=el=>{
 if(!spaceSetup)return;
 spaceSetup.bodyOn=el.checked;
 $('summary span',el.closest('details')).textContent=el.checked?'开启':'暂停'
};
function bodyCard39(r,id){
 if(!bodyAllowed39(r,id))return '';
 const p=bodyPresent39(r,id);
 const hint=r.bodyOn===false?'生活模拟已暂停':bodyFeeling39(r,id)+' · 体力 '+Math.round(p.bodyStamina??86)+' · 精力 '+Math.round(p.energy);
 return '<button class="physCard39" type="button" data-act="bodyOpen39" data-id="'+esc(id)+'" data-room="'+esc(r.id)+'">'+I('pulse39',22)+'<span><b>身体状态</b><small>'+esc(hint)+'</small></span>'+I('next',15)+'</button>'
}
let bodyBook39;
function bodyRead39(){
 const r=bodyBook39?.r,id=bodyBook39?.id;
 if(!r||!w?.spaces?.includes(r)||!bodyAllowed39(r,id))return;
 return {r,id,p:getPerson(r,id)}
}
actions.bodyOpen39=(id,el)=>{
 const r=el?.dataset?.room?w.spaces.find(o=>o.id===el.dataset.room):activeRoom();
 if(!r||!bodyAllowed39(r,id))return;
 bodyBook39={r,id,notebook:!!(modal.open&&journal?.r===r&&journal?.id===id&&journal?.tab==='状态'&&el?.dataset?.room&&!bodyPlayer39(r))};bodyShow39()
};
const bodyPaused39=(r,p)=>r.bodyOn===false?'生活模拟已暂停，可在「调整空间」开启。':
 r!==activeRoom()||!r.cast.includes(p.id)?'在当前运行的空间里加入这位角色，便可安排日常行动。':
 p.to?'正在赶路，抵达后再安排休息。':p.asleep?'正在睡觉，醒来后再安排行动。':
 !bodyPlayer39(r)&&shouldDecide(r)?'有一项关键抉择正在等待决定。':r.cast.length<2?'需要至少两位角色参与空间。':'';
function bodyShow39(result=''){
 const entry=bodyRead39();if(!entry)return;
 const {r,id,p}=entry,model=bodyDefaults39({...p}),canEdit=isAuthor()&&!bodyPlayer39(r);
 const extras=bodyExtras39.filter(([k])=>p[k+'Name']);
 const all=[...bodyStats39,...extras.map(([k])=>[k,p[k+'Name'],80,'#f4cb8b'])];
 const neutral=['bodyHunger','bodyThirst','bodySleep','bodyPain'];
 const blocked=bodyPaused39(r,p);
 const rows=all.map(([k,title,,tone])=>{
  const value=Math.round(model[k]);
  const noNeed=p.bodyNoFood&&['bodyHunger','bodyFull'].includes(k)||p.bodyNoWater&&k==='bodyThirst'||p.bodyNoSleep&&k==='bodySleep';
  const alert=!noNeed&&(neutral.includes(k)?value>=65:k!=='bodyFull'&&value<=30);
  return '<div class="mindCell phys39'+(alert?' urgent39':'')+'" style="--tone:'+tone+'"><div><span>'+esc(title)+'</span><b>'+(noNeed?'无需':value)+'</b></div><div class="mindTrack"><i style="width:'+(noNeed?0:value)+'%"></i></div></div>'
 }).join('');
 const note=p.bodyNote?'<div class="physNote39"><time>'+atMinute(p.bodyNoteAt??worldMinutes(r))+'</time> '+esc(p.bodyNote)+'</div>':'';
 const actionList=Object.entries(bodyActs39).filter(([k,x])=>!x[3]||!p[x[3]]);
 for(const [k] of extras)actionList.push([k,['补充'+p[k+'Name'],30,'spark']]);
 const buttons=actionList.map(([k,[caption,m,icon]])=>'<button type="button" data-act="bodyAct39" data-id="'+k+'">'+I(icon,18)+'<span>'+esc(caption)+'</span><small>'+m+' 分钟</small></button>').join('');
 const penalty=Math.round(bodyLoad39(model)*17);
 const signal=penalty?'身体不适使压力上升，主动与人交谈的意愿下降。':'休息、用餐和洗漱能缓解疲惫。';
 const banner='<div class="physHero39">'+ava(who(id))+'<div><b>'+esc(getLabel(id))+'</b><time>'+atMinute(worldMinutes(r))+'</time></div><strong>'+esc(r.bodyOn===false?'已暂停':bodyFeeling39(r,id))+'</strong></div>';
 const attrs=bodyFlags39.filter(([k])=>p[k]).map(([,label])=>label).join(' · ');
 show('身体状态',banner+(attrs?'<p class="physTraits39">'+attrs+'</p>':'')+
  '<div class="mindScale physGrid39">'+rows+'</div>'+
  (r.bodyOn===false?'':'<p class="soulHint">'+signal+' 饱足感消退后，饥饿感还会继续增长。</p>')+note+
  (result?'<div class="physResult39" role="status">'+esc(result)+'</div>':'')+
  (blocked?'<p class="sub">'+blocked+'</p>':'<div class="physActions39">'+buttons+'</div><p class="soulHint">行动会推进整个空间的时间。日常补给不消耗剧情道具。</p>'),
  (canEdit?btn('特殊体质','bodyEdit39','sliders','btn soft'):'')+(bodyBook39.notebook?btn('返回状态','bodyReturn39','back','btn primary'):btn('完成','close','check','btn primary')),'medium physDialog39')
}
actions.bodyAct39=key=>{
 const entry=bodyRead39();if(!entry)return;
 const {r,id,p}=entry,blocked=bodyPaused39(r,p);if(blocked)return toast(blocked);
 if(bodyPlayer39(r)&&session39?.busy)return toast('先等对方说完吧。');
 const extra=bodyExtras39.some(([k])=>k===key&&p[k+'Name']);
 if(!extra&&!Object.hasOwn(bodyActs39,key))return;
 const [label,minutes,,skip]=extra?['补充'+p[key+'Name'],30]:bodyActs39[key];
 if(skip&&p[skip])return;
 const prev=bodyDefaults39({...p}),now=worldMinutes(r),player=bodyPlayer39(r);
 pauseClock(false);
 if(r.map&&p.at){
  const site=siteFor(r,id);
  if(!site||!lifeOpen(site,now+minutes,r))return toast('这里即将关闭，请换个地点再试。');
  if(!player){
   lifeRest(r,p,site,label,'留一点时间照料自己。',minutes,key==='sleep');
   p.lifeManual=now+minutes+1
  }
 }
 bodyBusy39.set(r,{id,action:key});r.bodyAt=now;
 try{
  if(player)roleAdvance39(r,minutes,key==='sleep');
  else runMinutes(r,minutes,{exact:true})
 }finally{
  bodyBusy39.delete(r);
  if(!player&&r.map&&p.at){
   p.lifeManual=0;p.asleep=false;p.stay=worldMinutes(r);p.activity='稍作停留';p.why='刚刚结束了'+label+'。'
  }
 }
 const elapsed=worldMinutes(r)-now;
 const finished=elapsed>=minutes;
 if(elapsed)bodyNote39(r,p,(finished?'完成了':'暂时停下了')+label+'，用了'+spanMinutes(elapsed)+'。');
 save();render();
 if(shouldDecide(r)&&!player)return showDecision(r,waitingLine(r));
 if(!elapsed)return bodyShow39('时间尚未推进，请先处理眼前的事情。');
 const diff=[...bodyStats39.map(([k,n])=>[k,n]),...bodyExtras39.filter(([k])=>p[k+'Name']).map(([k])=>[k,p[k+'Name']])].map(([k,n])=>[Math.round(p[k])-Math.round(prev[k]),n]).filter(([d])=>Math.abs(d)>=1).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));
 const effects=diff.slice(0,3).map(([d,n])=>n+(d>0?' +':' ')+d);
 bodyShow39(effects.join('　')||'身体状态保持平稳。')
};
actions.bodyEdit39=()=>{
 const entry=bodyRead39();if(!entry||bodyPlayer39(entry.r)||!isAuthor())return;
 const {p,id}=entry;
 const flags=bodyFlags39.map(([k,text])=>'<label class="checkline"><input type="checkbox" name="'+k+'" '+(p[k]?'checked':'')+'>'+text+'</label>').join('');
 const fields=bodyExtras39.map(([k,name,tip,rate])=>'<div class="physExtra39">'+field(name,k+'Name',p,tip,0,12)+
  '<label class="field">当前值<input type="number" name="'+k+'" min="0" max="100" step="any" value="'+(p[k]??80)+'" required></label>'+
  '<label class="field">每小时消耗<input type="number" name="'+k+'Rate" min="0" max="10" step="any" value="'+(p[k+'Rate']??rate)+'" required></label></div>').join('');
 show('特殊体质','<form id="editor"><b>'+esc(getLabel(id))+'</b><p class="soulHint">设定只影响本空间。不会生病仍可能受伤。快速恢复会加快休息和调养的效果。</p>'+
  '<div class="physFlags39">'+flags+'</div><p class="soulHint">为需要补充的属性命名，取值 0 至 100。低于 25 时会影响行动意愿。每小时消耗 0 至 10，设为 0 可保持读数。清空名称可移除属性。</p>'+fields+'</form>',
  btn('取消','bodyBack39')+btn('保存体质','bodySave39','check','btn primary'),'medium physDialog39')
};
actions.bodyBack39=()=>bodyShow39();
actions.bodyReturn39=()=>{
 const entry=bodyRead39();
 if(!entry||bodyPlayer39(entry.r)||!isAuthor()||journal?.r!==entry.r||journal?.id!==entry.id)return modal.close();
 showNotebook()
};
actions.bodySave39=()=>{
 const entry=bodyRead39();if(!entry||bodyPlayer39(entry.r)||!isAuthor())return;
 const form=formVals();if(!form)return;
 const names=new Set(bodyStats39.map(([,label])=>label));
 for(const [k] of bodyExtras39){
  const name=form[k+'Name'];if(!name)continue;
  if(names.has(name))return toast('请给每个属性取不同的名称。');
  names.add(name)
 }
 const {p,r}=entry;
 for(const [k] of bodyFlags39)p[k]=form[k]==='on';
 for(const [k] of bodyExtras39){
  if(form[k+'Name']){
   p[k+'Name']=form[k+'Name'];p[k+'Rate']=+form[k+'Rate'];p[k]=+form[k]
  }else{delete p[k+'Name'];delete p[k+'Rate'];delete p[k]}
 }
 if(p.bodyNoSleep&&p.asleep){p.asleep=false;p.activity='睡醒了';p.stay=worldMinutes(r)}
 bodyDefaults39(p);save();render();bodyShow39();toast('已保存这个空间的体质设定')
};
