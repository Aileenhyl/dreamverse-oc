'use strict';
// Life preferences belong to the character. Locations, travel orders and
// the history of each day belong to a specific simulation.
const lifeModes={'规律型':'每天尽量按时赴约、用餐和完成固定活动。','弹性型':'会在日常安排中给朋友和突发的念头留出时间。','随性型':'心情更容易改变今天的安排，常常临时起意。'};
const lifeClocks=['lifeWake','lifeBed','lifeStart','lifeEnd'];
const lifeFields=['lifeTask','lifeWork','lifeHobby','lifeFood','lifeLike','lifeShun'];
const lifeNeeds=['随性格','较低','适中','较高'];
const lifeHours=n=>String(Math.floor((n%1440)/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const lifeMins=s=>Number(s.slice(0,2))*60+Number(s.slice(-2));
const lifeTokens=s=>String(s||'').split(/[、,，；;]/).map(t=>t.trim()).filter(Boolean);
function lifeTaskFor(c){
 if(c.lifeTask)return c.lifeTask;
 const duties=[
  [/学生|学徒|弟子/,'学习'],[/巡|卫兵|守卫|剑士/,'巡逻'],[/老师|教师|先生/,'授课'],
  [/药师|园艺|花匠/,'采集草药'],[/祭司|学者|法师|魔女|研究员/,'查阅典籍'],
  [/画家|插画|摄影|记者/,'外出采风'],[/艇长|船长|领航/,'核对航线'],
  [/店主|店员|商人/,'打理店铺'],[/厨师|咖啡师|调酒/,'准备食材']
 ];
 return duties.find(([re])=>re.test(c.role))?.[1]||'处理日常事务'
}
function lifeProfile(c){
 const traits=baseTraits(c),early=traits[2]<35,late=traits[2]>70;
 return {mode:c.lifeMode||'弹性型',wake:c.lifeWake||(early?'06:30':late?'08:00':'07:00'),
  bed:c.lifeBed||(early?'22:30':late?'00:00':'23:00'),
  start:c.lifeStart||(early?'08:30':late?'09:30':'09:00'),end:c.lifeEnd||(early?'16:30':late?'17:30':'17:00'),need:c.lifeSolitude||'随性格'}
}
function validHabits(c,id){
 return lifeClocks.every(k=>!(k in c)||typeof c[k]==='string'&&(!c[k]||/^(?:[01]\d|2[0-3]):[0-5]0$/.test(c[k])))&&
 lifeFields.every(k=>!(k in c)||typeof c[k]==='string'&&c[k].length<=150)&&
 ['lifeSeek','lifeAvoid'].every(k=>!(k in c)||c[k]===''||id(c[k]))&&
 (!('lifeMode' in c)||typeof c.lifeMode==='string'&&Object.hasOwn(lifeModes,c.lifeMode))&&
 (!('lifeSolitude' in c)||lifeNeeds.includes(c.lifeSolitude))
}
function lifeSummary(c){
 const f=lifeProfile(c),other=(a,b)=>a?infoPair(b,who(a)?.name):'';
 return `<details class="lifeConfig lifeRead"><summary>生活习惯 <span class="lifeTag">${f.mode} · ${f.wake} 起床</span></summary>
 <div class="lifeRows">${infoPair('作息',f.wake+' 起床，'+f.bed+' 入睡')}
 ${infoPair('独处需求',f.need)}
 ${infoPair('固定活动',f.start+'–'+f.end+'　'+lifeTaskFor(c)+(c.lifeWork?' · '+c.lifeWork:''))}
 ${infoPair('兴趣爱好',c.lifeHobby)}${infoPair('饮食习惯',c.lifeFood)}
 ${infoPair('常去',c.lifeLike)}${infoPair('避开',c.lifeShun)}
 ${other(c.lifeSeek,'主动寻找')}${other(c.lifeAvoid,'刻意回避')}</div>
 <p class="lifeInfo">${lifeModes[f.mode]}</p></details>`
}
function lifeSettings(c){
 const f=lifeProfile(c);
 const times=Array.from({length:48},(_,i)=>lifeHours(i*30));
 const clock=(label,key,v)=>`<label class="field">${label}<select name="${key}" data-change="lifeTune">${opts([...new Set([...times,v])].sort(),v)}</select></label>`;
 const person=(label,key)=>`<label class="field">${label}<select name="${key}" data-change="lifePeer"><option value="">未指定</option>${w.chars.filter(x=>x.id!==c.id).map(x=>opt(x.id,x.name,c[key])).join('')}</select></label>`;
 const places=[...new Set([...(w.spaces||[]).flatMap(r=>r.map?.places.map(x=>x.name)||[]),...lifeTokens(w.places)])];
 const list='list="lifePlaces"';
 return `<details class="lifeConfig"><summary>生活习惯 <span class="lifeTag" id="lifeTag">${f.mode} · ${f.wake} 起床</span></summary>
 <div class="lifeTop"><p class="lifeInfo">选填 · 在地图空间生效</p><div>${btn('随机作息','lifeRoll','dice','link')}${btn('恢复原值','lifeReset','','link')}</div></div>
 <div class="two"><label class="field">作息模式<select name="lifeMode" data-change="lifeTune">${opts(Object.keys(lifeModes),f.mode)}</select></label>
 <label class="field">独处需求<select name="lifeSolitude">${opts(lifeNeeds,f.need)}</select></label></div>
 <p class="lifeInfo lifeGuide" id="lifeHint" aria-live="polite">${lifeModes[f.mode]}</p>
 <div class="two">${clock('起床','lifeWake',f.wake)}${clock('入睡','lifeBed',f.bed)}</div>
 <div class="two">${field('日常工作 / 固定活动','lifeTask',c,lifeTaskFor(c),0,40)}${field('活动地点','lifeWork',c,'可选或填写地点',0,60,list)}</div>
 <div class="two">${clock('开始活动','lifeStart',f.start)}${clock('结束活动','lifeEnd',f.end)}</div>
 <div class="two">${field('兴趣爱好','lifeHobby',c,'如 画画、散步',0,80)}${field('饮食习惯','lifeFood',c,'如 清淡、偏爱甜食',0,80)}</div>
 <div class="two">${field('喜欢的地点','lifeLike',c,'如 书店、海边',0,120,list)}${field('避开的地点','lifeShun',c,'如 天台',0,120,list)}</div>
 ${choiceList('lifePlaces',places)}
 <div class="two">${person('主动寻找','lifeSeek')}${person('刻意回避','lifeAvoid')}</div>
 <p class="lifeInfo">地点和爱好可用顿号分隔。不同地图按地点名称匹配，未找到时会就近安排。起止时间相同可取消固定活动。</p>
 </details>`
}
changes.lifeTune=()=>{
 const get=k=>$('[name='+k+']',modal).value;
 $('#lifeTag',modal).textContent=get('lifeMode')+' · '+get('lifeWake')+' 起床';
 $('#lifeHint',modal).textContent=lifeModes[get('lifeMode')]
};
changes.lifePeer=el=>{
 const other=$('[name='+(el.name==='lifeSeek'?'lifeAvoid':'lifeSeek')+']',modal);
 if(el.value&&other.value===el.value)other.value=''
};
actions.lifeReset=()=>{
 const el=$('.lifeConfig',modal);
 el.outerHTML=lifeSettings(editing);
 $('.lifeConfig',modal).open=true;toast('已恢复打开档案时的生活习惯')
};
actions.lifeRoll=()=>{
 const put=(k,v)=>{$('[name='+k+']',modal).value=v};
 const wake=pick([330,360,390,420,450,480,510,540,600]),start=wake+pick([60,90,120,180]);
 const peers=w.chars.filter(x=>x.id!==editing.id);
 const seek=pick(peers),avoid=pick(peers.filter(x=>x!==seek));
 const places=[...new Set((w.spaces||[]).flatMap(r=>r.map?.places.map(x=>x.name)||[]))];
 const like=pick(places)||pick(['庭院','书店','公园','海边','广场']);
 put('lifeMode',pick(Object.keys(lifeModes)));put('lifeSolitude',pick(lifeNeeds.slice(1)));
 put('lifeWake',lifeHours(wake));put('lifeBed',lifeHours(wake+pick([900,930,960,990,1020])));
 put('lifeStart',lifeHours(start));put('lifeEnd',lifeHours(start+pick([240,300,420,480])));
 put('lifeTask',pick(['整理笔记','练习技艺','外出采风','熟悉新环境','完成手头的工作','帮忙跑腿']));
 put('lifeWork','');put('lifeHobby',pick(['散步、听歌','画画','阅读、写信','收集花草','晒太阳、喝茶','看星星','研究食谱']));
 put('lifeFood',pick(['偏爱甜食','清茶配点心','清淡素食','喜欢热汤','爱吃辣','喜欢安静地独自用餐']));
 put('lifeLike',like);put('lifeShun',pick(places.filter(s=>s!==like))||'');
 put('lifeSeek',seek?.id||'');put('lifeAvoid',avoid?.id||'');changes.lifeTune();toast('已随机生成一套生活习惯')
};
function forgetLife(id){
 for(const c of w.chars)for(const key of ['lifeSeek','lifeAvoid'])if(c[key]===id)c[key]='';
 for(const r of w.spaces||[]){
  if(r.trail)r.trail=r.trail.filter(x=>x.id!==id);
  for(const site of r.map?.places||[])if(site.allowed&&site.allowed.split(',').includes(id))
   site.allowed=site.allowed.split(',').filter(x=>x!==id).join(',')||'-'
 }
}

// A decision uses time-of-day minutes. Trips and appointments use absolute minutes.
function lifeBetween(t,from,to){return from<to?t>=from&&t<to:t>=from||t<to}
function lifeOpen(place,absoluteMinutes,r=activeRoom()){
 return !!place&&lifeBetween(absoluteMinutes%1440,place.open,place.close)&&
  (!place.season||r?.seasonal===false||dateAt(Math.floor(absoluteMinutes/1440)).season===place.season)
}
function lifePermitted(place,id){return !place.allowed||place.allowed!=='-'&&place.allowed.split(',').includes(id)}
function lifePosition(r,id){return r.map.places.find(x=>x.id===id)}
function lifeFull(r,dest,id){
 return !!dest.cap&&r.people.filter(p=>p.id!==id&&r.cast.includes(p.id)&&(p.at===dest.id||p.to===dest.id)).length>=dest.cap
}
function lifeAt(r,p){
 const place=lifePosition(r,p.at);
 return place&&lifeOpen(place,worldMinutes(r),r)&&lifePermitted(place,p.id)&&!lifeFull(r,place,p.id)
}
function lifeLog(r,p,place){
 const row={id:p.id,t:worldMinutes(r),place:place.id,name:place.name,activity:p.activity,why:p.why};
 if(p.to){row.to=p.to;row.toward=lifePosition(r,p.to)?.name||'目的地';row.eta=p.eta}
 // Coalesce successive identical actions and bound routine history; encounters live in r.log.
 const last=r.trail.find(item=>item.id===p.id);
 if(last&&last.place===row.place&&last.activity===row.activity&&last.to===row.to&&last.why===row.why&&Math.floor(last.t/1440)===Math.floor(row.t/1440))return;
 r.trail.unshift(row);
 if(r.trail.length>3500)r.trail.length=3500
}
function lifeRest(r,p,place,activity,why,stay,asleep=false){
 Object.assign(p,{at:place.id,to:'',from:'',eta:0,road:'',activity,why,asleep,stay:worldMinutes(r)+stay,
  lifeIntent:'',lifeStop:0,lifeOrder:false});
 lifeLog(r,p,place)
}
function ensureLife(r){
 if(!r?.map)return;
 if(!r.trail)r.trail=[];
 const hub=r.map.places[0];
 for(const id of r.cast){
  const p=getPerson(r,id);
  if(!p)continue;
  const at=lifePosition(r,p.at);
  const going=!!p.to&&lifePosition(r,p.to)&&lifePosition(r,p.from)&&p.road?.split(',').every(x=>lifePosition(r,x));
  if(at&&typeof p.activity==='string'&&!p.to&&lifePermitted(at,id)&&!lifeFull(r,at,id))continue;
  if(going&&!p.at)continue;
  const initial=p.at===undefined;
  lifeRest(r,p,hub,initial?'环顾四周':'回到集合点',initial?'刚到这里，先熟悉一下周围。':'原来的地点已经变更，重新安排行程。',0);
  p.lifeManual=0
 }
}
function validTrail(r,id){
 const integer=n=>Number.isSafeInteger(n)&&n>=0;
 const str=x=>typeof x==='string';
 if(r.trail!==undefined&&(!Array.isArray(r.trail)||!r.trail.every(x=>x&&typeof x==='object'&&
  Object.keys(x).every(k=>['id','t','place','name','activity','why','to','toward','eta'].includes(k))&&
  id(x.id)&&integer(x.t)&&id(x.place)&&str(x.name)&&str(x.activity)&&str(x.why)&&
  (!('to' in x)||id(x.to))&&(!('toward' in x)||str(x.toward))&&(!('eta' in x)||integer(x.eta)))))return false;
 return Array.isArray(r.people)&&r.people.every(p=>p&&['at','to','from'].every(k=>!(k in p)||p[k]===''||id(p[k]))&&
  ['eta','lifeStop','lifeManual','stay'].every(k=>!(k in p)||integer(p[k]))&&
  ['activity','why','lifeIntent','lifePhase'].every(k=>!(k in p)||str(p[k]))&&['asleep','lifeOrder'].every(k=>!(k in p)||typeof p[k]==='boolean')&&
  (!('road' in p)||str(p.road)&&(!p.road||p.road.split(',').every(id)))&&
  (!p.to||!p.at&&p.road&&p.road.split(',').at(-1)===p.to&&p.from&&p.eta))
}
// Dijkstra over the map. Each leg must be traversable at its actual arrival time.
// A reserved destination counts towards capacity even while the traveler is en route.
function lifePaths(r,p){
 const now=worldMinutes(r),sites=new Map(r.map.places.map(x=>[x.id,x]));
 const best=new Map([[p.at,{road:[],eta:now}]]),pending=new Set([p.at]);
 while(pending.size){
  let at;
  for(const id of pending)if(!at||best.get(id).eta<best.get(at).eta)at=id;
  pending.delete(at);
  const path=best.get(at);
  for(const edge of r.map.edges){
   const next=edge.a===at?edge.b:edge.b===at?edge.a:'';
   if(!next)continue;
   const site=sites.get(next),eta=path.eta+seasonWalk(r,edge.minutes);
   if(!site||best.get(next)?.eta<=eta||!lifeOpen(site,eta,r)||!lifePermitted(site,p.id)||lifeFull(r,site,p.id))continue;
   best.set(next,{road:[...path.road,next],eta});pending.add(next)
  }
 }
 return best
}
function lifeRoute(r,cid,placeId){
 if(!r?.map||!r.cast.includes(cid))return {error:'请选择地图中的角色'};
 const p=getPerson(r,cid),place=lifePosition(r,placeId);
 if(!p||!place)return {error:'找不到角色或地点'};
 if(!p.at)return {error:'正在路上，抵达后再安排行程'};
 if(p.at===place.id)return {error:'已经在这里了'};
 if(!lifePermitted(place,cid))return {error:'这位角色没有进入许可'};
 if(lifeFull(r,place,cid))return {error:'这里已经满员，含在途预留的名额'};
 return lifePaths(r,p).get(placeId)||{error:'没有可通行的路线，请检查抵达时间、沿途开放时段、季节和进入条件'}
}
function lifeGo(r,p,place,path,intent,why,stay=60,manual=false){
 const from=lifePosition(r,p.at);
 Object.assign(p,{at:'',from:from.id,to:place.id,eta:path.eta,road:path.road.join(','),asleep:false,stay:0,
  activity:manual?'赶路中':intent==='等待赴约'?'出发赴约':'在路上',why,lifeIntent:intent,lifeStop:stay,lifeOrder:manual,lifeManual:0});
 lifeLog(r,p,from)
}
function travelOrder(r,cid,placeId){
 ensureLife(r);
 const path=lifeRoute(r,cid,placeId);
 if(path.error)return path.error;
 lifeGo(r,getPerson(r,cid),lifePosition(r,placeId),path,'在这里停留','按指定的路线出发，抵达后停留一小时。',60,true);
 return ''
}
function lifeArrive(r,p){
 const site=lifePosition(r,p.to),now=worldMinutes(r),manual=p.lifeOrder;
 if(!lifeOpen(site,now,r)||!lifePermitted(site,p.id)||lifeFull(r,site,p.id)){
  const prev=lifePosition(r,p.from);
  const home=prev&&lifeOpen(prev,now,r)&&lifePermitted(prev,p.id)&&!lifeFull(r,prev,p.id)?prev:r.map.places[0];
  lifeRest(r,p,home,'重新安排行程','抵达时已无法进入，另作打算。',10);
  return
 }
 const text=p.lifeIntent||'停留片刻';
 const why=manual?'按照指定安排，抵达后在这里停留一小时。':p.why;
 lifeRest(r,p,site,text,why,p.lifeStop||30,text==='睡觉');
 if(manual)p.lifeManual=now+60
}

// Knowledge comes from one's own shared scenes, never another person's private itinerary.
function lifeRemember(r,p){
 const previous=mindOf(r,p.id).history;
 const seen=new Map();
 for(let i=previous.length-1;i>=0;i--){
  const l=previous[i].event;
  if(r.time-l.time>48)break;
  if(!l.site||l.awayPlace||l.ear===p.id)continue;
  for(const other of [l.a,l.b,l.c])if(other&&other!==p.id&&!seen.has(other))seen.set(other,l.site)
 }
 return seen
}
function lifeMatch(place,text){return lifeTokens(text).some(s=>place.name.includes(s)||place.type===s)}
function lifeFree(r,p,c,options){
 const stateOfMind=psyche(r,c.id),{mind,traits}=stateOfMind;
 const [joy,stress,safe,lonely]=mind;
 const need=({'较高':85,'适中':50,'较低':15})[c.lifeSolitude]??(100-traits[0]);
 const rest=stress>=44||p.energy<23||safe<33;
 const alone=rest||Math.random()<(need-lonely)*.008;
 const hobby=pick(lifeTokens(c.lifeHobby));
 const known=lifeRemember(r,p);
 const company=[];
 for(const id of r.cast){
  if(id===p.id||id===c.lifeAvoid||!who(id))continue;
  const peer=getPerson(r,id),visible=peer?.at===p.at&&!peer.asleep;
  const place=visible?p.at:known.get(id);
  if(!place||!options.some(x=>x.id===place))continue;
  const f=feelings(r,p.id,id),repair=seekRepair(stateOfMind,id);
  if(id===c.lifeSeek||repair||f.hate<35&&f.trust>=48)company.push({id,place,visible,repair,score:(socialWeight(r,c.id,id)-1)*68+(id===c.lifeSeek?160:0)+(repair?110:0)+f.trust+f.like*.22+f.need+f.close*.2})
 }
 const friend=company.sort((a,b)=>b.score-a.score)[0];
 if(friend&&(!alone||friend.repair||friend.id===c.lifeSeek)&&Math.random()<(friend.id===c.lifeSeek||friend.repair ? .82 : Math.min(.73,.2+lonely/110+traits[0]/380))){
  const name=getLabel(friend.id);
  const why=friend.repair?'想找机会向'+name+'道歉。':lonely>=38?'有些孤单，想和'+name+'说说话。':friend.visible?'碰见了'+name+'，想再待一会儿。':'上次在这里见过'+name+'，也许今天能再遇到。';
  return {place:options.find(x=>x.id===friend.place),activity:friend.visible?'留步闲谈':'等候熟人',why,stay:40}
 }
 const avoid=c.lifeAvoid&&r.cast.includes(c.lifeAvoid)&&getPerson(r,c.lifeAvoid)?.at===p.at,home=r.map.places[0];
 const choices=options.filter(x=>!lifeMatch(x,c.lifeShun)&&(!avoid||x.id!==p.at));
 const pool=choices.length?choices:options;
 const interest=/书|读|写|学习/.test(hobby)?'阅读':/散步|运动|花草|跑步|观星|星星/.test(hobby)?'户外':/茶|餐|美食|食谱/.test(hobby)?'餐饮':'休闲';
 const habit=seasonHabit(r,c);
 const dest=weighted(pool,x=>{
  const quiet=['居住','阅读','秘密','户外'].includes(x.type)||/静|清幽|隐秘/.test(x.mood);
  const score=(x===home?(alone ? .1 : 4):1)+(x.type===interest?4:0)+(alone&&quiet?8:0)+(lifeMatch(x,c.lifeLike)?16:0)+(rest&&x.type==='居住'?15:0);
  return habit&&x.type==='户外'?score*habit.outdoor:score
 });
 const mood=stress>=44?'刚刚有些心烦，想喘口气。':p.energy<23?'今天有点累了，想先歇一歇。':safe<33?'想去熟悉的地方放松一下。':'想给自己留一段安静的时间。';
 const activity=rest?'歇脚':alone?'独处':hobby?trim(hobby,24):dest.type==='阅读'?'翻阅书页':dest.type==='户外'?'散步':dest.type==='商业'?'逛街':dest.type==='秘密'?'四处查看':'自由活动';
 const weatherMove=habit&&(habit.outdoor>1?dest.type==='户外':!['公共','户外'].includes(dest.type));
 const why=avoid&&dest.id!==p.at?'暂时不想和'+getLabel(c.lifeAvoid)+'待在一起。':weatherMove&&!rest?habit.why:alone?mood:lifeMatch(dest,c.lifeLike)?'喜欢这里的气氛，想多待一会儿。':hobby?'趁着有空，做点喜欢的事。':joy>65?'今天心情不错，想四处走走。':'计划里正好有一段空闲。';
 return {place:dest,activity,why,stay:pick([40,60,80])}
}
function lifeRoutine(r,p,c,phase,options){
 const base=dwelling47(r,p.id),res=base?.site&&options.find(x=>x.id===base.site&&!lifeMatch(x,c.lifeShun));
 if(res&&(phase==='sleep'||phase==='meal'&&worldMinutes(r)%1440>=1020)){
  const sleep=phase==='sleep';
  return {place:res,activity:sleep?'睡觉':'用餐',why:sleep?'回住处休息。':'赶回住处吃晚饭。',stay:sleep?60:40}
 }
 const byType=(type)=>options.find(x=>x.type===type&&!lifeMatch(x,c.lifeShun));
 const current=lifePosition(r,p.at),home=r.map.places[0];
 const near=options.find(x=>x.id===current.id&&!lifeMatch(x,c.lifeShun))||options.find(x=>x.id===home.id)||options[0];
 if(phase==='sleep')return {place:byType('居住')||near,activity:'睡觉',why:'到了平日休息的时间。',stay:60};
 if(phase==='meal'){
  const food=c.lifeFood?'想按自己的习惯用餐，'+c.lifeFood.replace(/[。，！]$/,'')+'。':'到了饭点，先吃点东西。';
  const alone=/安静|独自/.test(c.lifeFood);
  return {place:alone?(byType('居住')||near):byType('餐饮')||near,activity:'用餐',why:food,stay:40}
 }
 if(phase==='work'){
  const task=lifeTaskFor(c);
  const preferred=options.find(x=>lifeMatch(x,c.lifeWork));
  const type=/书|研究|写作|典籍/.test(task)?'阅读':/巡逻|采风|散步|采集/.test(task)?'户外':/店铺/.test(task)?'商业':/食材/.test(task)?'餐饮':'工作';
  const chosen=preferred||byType(type)||byType('工作')||near;
  return {place:chosen,activity:task,why:preferred||!c.lifeWork?'按计划完成今天的固定活动。':'惯常的地点暂时去不了，换个地方继续。',stay:60}
 }
 return lifeFree(r,p,c,options)
}
function lifePhase(t,f){
 const bed=lifeMins(f.bed),wake=lifeMins(f.wake);
 if(bed!==wake&&lifeBetween(t,bed,wake))return 'sleep';
 if([Math.min(600,wake+20),720,1080].some(v=>t>=v&&t<v+60))return 'meal';
 const start=lifeMins(f.start),end=lifeMins(f.end);
 return start!==end&&lifeBetween(t,start,end)?'work':'free'
}
function lifePlan(r,p,now,pledge){
 const c=who(p.id),profile=lifeProfile(c),active=lifeAt(r,p);
 if(active&&p.lifeManual>now)return;
 const current=lifePosition(r,p.at);
 let paths;
 if(pledge&&active&&pledge.due-now<=Math.max(120,r.map.places.length*180)){
  const target=lifePosition(r,pledge.site),left=pledge.due-now;
  if(target&&lifeOpen(target,pledge.due,r)){
   paths=lifePaths(r,p);
   const route=paths.get(target.id);
   if(route&&left<=route.eta-now+40&&route.eta<=pledge.due){
    const why='记得和'+getLabel(pledge.other)+'约好在这里见面。';
    if(target.id===p.at){
     if(p.activity!=='等待赴约'||p.why!==why)lifeRest(r,p,current,'等待赴约',why,left+10)
    }else lifeGo(r,p,target,route,'等待赴约',why,pledge.due-route.eta+10);
    return
   }
  }
 }
 const phase=bodyPhase39(r,p,lifePhase(now%1440,profile));
 if(active){
  if(phase==='sleep'&&p.asleep)return;
  // Leave a short good-bye at the end of a shared meal, before everyone
  // disperses. The routine never has to know about a surprise greeting.
  if(!p.asleep&&phase!=='sleep'&&p.activity==='用餐'&&[780,1140].includes(now%1440))return;
  if(!p.asleep&&phase!=='sleep'&&p.stay>now&&p.lifePhase===phase)return
 }
 paths??=lifePaths(r,p);
 const options=r.map.places.filter(x=>paths.has(x.id)&&(x.id!==p.at||active));
 if(!options.length){
  lifeRest(r,p,r.map.places[0],'回到集合点','附近的通路都暂时关闭了。',10);return
 }
 const free=profile.mode==='随性型' ? .53 : profile.mode==='弹性型' ? .12 : 0;
 const decision=phase==='work'&&Math.random()<free?'free':phase;
 const visit=!pledge||pledge.due-now>180?feastRoutine(r,p,c,phase,options)||lineRoutine(r,p,phase,options):null;
 const {place,activity,why,stay}=visit||lifeRoutine(r,p,c,decision,options);
 p.lifePhase=phase;
 if(place.id===p.at)lifeRest(r,p,place,activity,why,stay,phase==='sleep');
 else lifeGo(r,p,place,paths.get(place.id),activity,why,stay)
}
function tickLife(r,frozen=new Set()){
 if(!r?.map)return;
 ensureLife(r);
 const now=worldMinutes(r),meetings=new Map();
 for(const line of indexRoom(r).arcs){
  const o=line.origin;
  if(o.arc!=='pledge'||!o.site||o.plan==='miss'||stageOf(line)!=='vow'||!r.cast.includes(o.a)||!r.cast.includes(o.b))continue;
  const due=whenDue(o);
  if(due<now)continue;
  for(const id of [o.a,o.b])if(!meetings.has(id)||meetings.get(id).due>due)
   meetings.set(id,{due,site:o.site,other:id===o.a?o.b:o.a})
 }
 for(const id of r.cast){
  const p=getPerson(r,id);
  if(!p||!who(id)||frozen.has(id))continue;
  if(!p.at){
   if(now<p.eta)continue;
   lifeArrive(r,p);
   // Let an arrival be observable before picking a different routine.
   if(p.lifeManual>now||!meetings.has(id))continue
  }
  lifePlan(r,p,now,meetings.get(id));
  if(now%30===0&&(p.asleep||p.activity==='歇脚'||p.activity==='用餐'))p.energy=maxMin(p.energy+(p.asleep?7:3))
 }
}
