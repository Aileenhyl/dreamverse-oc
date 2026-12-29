'use strict';
const roomDay=r=>Math.floor((r?.time||0)/24);
function shortDate(day){
 const d=dateAt(day);
 return d.year+'年'+d.month+'月'+d.day+'日'
}
const yearTags={birthday:'生日',early:'错记生日',anniversary:'纪念日',invite:'节前邀约',festival:'节日'};
const fullChronicle=()=>isAuthor()&&(page!=='space'||footView!=='follow');
function knownBirthdays(r,i){
 if(!isAuthor())return birthdaysOn(r,i).filter(birthdayPublic);
 return footView==='follow'?birthdaysBelievedOn(r,followingActor(r),i):birthdaysOn(r,i)
}
function calendarMarks(r,i){
 const marks=festivalsOn(i).map(f=>({kind:'festival',id:f.id,name:f.name}));
 if(!r)return marks;
 for(const c of knownBirthdays(r,i))marks.push({kind:'birthday',name:c.name+'的生日',id:c.id});
 if(isAuthor())for(const m of anniversariesOn(r,i)){
  if(!fullChronicle()&&![m.a,m.b].includes(followingActor(r)))continue;
  marks.push({kind:'anniversary',name:[m.a,m.b].filter(Boolean).map(id=>getLabel(id)).join('、')+' · '+m.name+' · '+m.years+' 周年',id:m.id})
 }
 if(i<0||i>roomDay(r))return marks;
 for(const l of r.log){
  const day=roomDay(l);
  if(day>i)continue;
  if(day<i)break;
  if(!visibleToView(r,l))continue;
  let name;
  if(fullChronicle())name=l.title;
  else if(!isAuthor())name=trim(l.summary,32);
  else{
   const actor=followingActor(r);
   const row=mindOf(r,actor).history.find(v=>v.event===l);
   if(!row)continue;
   name=personalVersion(row,actor).title
  }
  marks.push({kind:'event',name,id:l.id})
 }
 return marks
}
// Events are immutable history, newest first. Save an anchored suffix instead
// of duplicating every past scene on each monthly checkpoint.
const nodeTypes={choice:'抉择前',manual:'手动',jump:'跳跃前',month:'月初',year:'年初',turn:'转折'};
const nodeCaps={choice:16,month:12,year:5,turn:8,jump:4};
function takeNode(r,kind,name){
 const {log,nodes,trail,...rest}=r;
 const body=structuredClone(rest);
 if(trail)body.trail=structuredClone(trail.slice(0,100));
 const node={id:uid(),name,kind,body,count:log.length,head:log[0]?.id||'',pins:log.filter(l=>typeof l.yearPin==='boolean').map(l=>[l.id,l.yearPin])};
 const list=r.nodes||(r.nodes=[]);
 list.unshift(node);
 const expired=list.filter(n=>n.kind===kind)[nodeCaps[kind]];
 if(expired)list.splice(list.indexOf(expired),1);
 return node
}
function validNode(n,r,id){
 if(!n.body||typeof n.body!=='object'||Array.isArray(n.body)||'nodes' in n.body||'log' in n.body||!id(n.body.id)||n.body.id!==r.id||n.body.time>r.time)return false;
 if(!Object.keys(n).every(k=>['id','name','kind','body','count','head','pins'].includes(k)))return false;
 if(typeof n.name!=='string'||!Object.hasOwn(nodeTypes,n.kind)||!Array.isArray(n.pins)||!n.pins.every(p=>Array.isArray(p)&&p.length===2&&id(p[0])&&typeof p[1]==='boolean')||!Number.isInteger(n.count)||n.count<0||n.count>r.log.length)return false;
 const start=r.log.length-n.count;
 return n.count===0?n.head==='':id(n.head)&&r.log[start]?.id===n.head&&worldMinutes(r.log[start])<=worldMinutes(n.body)
}
function branchFrom(r,n){
 if(!validNode(n,r,k=>typeof k==='string'))return;
 const fork=structuredClone(n.body);
 fork.id=uid();fork.sceneName=n.body.sceneName||n.body.name;
 // A checkpoint can carry the author's secret title. Keep it out of the set.
 fork.name=suggestedName(trim(r.name,16)+' · '+(n.kind==='choice'?'抉择分支':trim(n.name,15)));
 for(const p of fork.people)if(!who(p.id))removeLoomActor(fork,p.id);
 fork.cast=fork.cast.filter(who);fork.people=fork.people.filter(p=>who(p.id));fork.bonds=fork.bonds.filter(b=>who(b.a)&&who(b.b));
 if(fork.trail)fork.trail=fork.trail.filter(x=>who(x.id));
 fork.log=structuredClone(r.log.slice(r.log.length-n.count));
 const pins=new Map(n.pins);
 for(const l of fork.log){
  if(!l.fact43)delete l.storyId;
  if(pins.has(l.id))l.yearPin=pins.get(l.id);else delete l.yearPin
 }
 if(fork.map)ensureLife(fork);
 return fork
}
function noteTurningPoint(r,l){
 if(l.weave)return;
 if(!(['birthday','anniversary'].includes(l.yearKind)||['missed','mended','kept','share'].includes(l.stage)||l.kind==='confide'||l.motive||Math.abs(l.delta)>=6))return;
 if(r.nodes?.some(n=>n.kind==='turn'&&roomDay(n.body)===roomDay(r)))return;
 takeNode(r,'turn',trim(l.title,48))
}
function onNewDay(r){
 settleDay46(r);
 bodyTick39(r);
 seasonDawn(r);
 const d=dateAt(roomDay(r));
 if(d.day===1)takeNode(r,d.month===1?'year':'month',d.month===1?'新年伊始':d.month+' 月初')
}
function shiftByMonths(day,n){
 const d=dateAt(day),c=worldCal(),m=d.month-1+n;
 const year=d.year+Math.floor(m/c.months),month=calMod(m,c.months)+1;
 return dayOf(year,month,Math.min(d.day,monthDays(year,month)))
}
function nextOccasion(r,kind){
 const start=roomDay(r),limit=shiftByMonths(start,worldCal().months)+1;
 for(let i=start+1;i<=limit;i++){
  if(kind==='birthday'?knownBirthdays(r,i).length:festivalsOn(i).some(f=>!festivalsOn(i-1).some(g=>f.id===g.id)))return i
 }
 return null
}
// Accelerated mode samples ordinary conversations twice a day. Keep travel
// arrivals, due times, the hourly routine and every celebration slot.
function yearStep(r,end){
 const now=worldMinutes(r);
 let next=Math.min(end,now-now%60+60);
 if(r.map)for(const p of r.people)if(p.to&&p.eta>now)next=Math.min(next,p.eta);
 for(const line of indexRoom(r).arcs){
  if(stageOf(line)!=='vow'||onHold(r,line))continue;
  const t=whenDue(line.origin);
  if(t>now)next=Math.min(next,t)
 }
 r.time=Math.floor(next/60);r.minute=next%60;
 if(next%1440===0)onNewDay(r);
 bodyTick39(r);if(r.map)tickLife(r);mail39Tick(r);
 const before=r.log.length;
 clocking.add(r);
 try{
  settleTogether(r);
  if(r.minute)return;
  const hour=r.time%24;
  if(celebrationTimes.includes(hour))feastTick(r);
  weaveTick(r);
  if(r.log.length===before)shopTick46(r);
  if(r.log.length===before&&homes47(r).length)homeTick47(r);
  if(shouldDecide(r)||r.log.length!==before||![11+roomDay(r)%3,17+roomDay(r)%4].includes(hour))return;
  if(!scheduledPlan(r)&&!scheduleMemory(r))stepRoom(r)
 }finally{clocking.delete(r)}
}
function yearScene(r){
 if(!r)return '';
 const i=roomDay(r),d=dateAt(i),f=festivalsOn(i)[0];
 return [dateLabel(i),d.weekday,d.season,r.weather,f?.name].filter(Boolean).join(' · ')
}
function seasonalIntro(r){
 if(!r)return '';
 const i=roomDay(r),d=dateAt(i),f=festivalsOn(i)[0];
 const sky=({'小雨':'檐下的雨一滴滴落了下来。','雷暴':'一声闷雷滚过，窗玻璃跟着颤了一下。','落雪':'刚落的雪盖住了来时的脚印。','大风':'一阵风把门吹开了半扇。','浓雾':'隔着一层雾，只能看清近处的灯。'})[r.weather];
 const season=[[/春/,'新抽的枝条上还挂着一滴露水。'],[/夏/,'蝉声忽然歇了一阵，四下里静了下来。'],[/秋/,'一片卷边的叶子落到了脚边。'],[/冬/,'说话时，唇边浮起一小团白气。']].find(([test])=>test.test(d.season));
 return (f?'今天是'+f.name+'。':'')+(sky||season?.[1]||'')
}
let bookDates={};
function resetBookDates(){bookDates={year:'',month:'',actor:'',line:''}}
resetBookDates();
function storyDate(s){
 let n=s.storyDay;
 if(!Number.isInteger(n)){
  const event=s.sourceEvent||s.arcEnd;
  if(!event)return;
  const l=w.spaces?.find(r=>r.id===s.spaceId)?.log.find(e=>e.id===event);
  if(!l)return;
  n=roomDay(l)
 }
 return {n,...dateAt(n)}
}
function storyWhen(s){
 const d=storyDate(s);
 return d?dateLabel(d.n):''
}
function bookDateMatch(s){
 if(bookDates.line&&s.spaceId+'/'+s.lineId!==bookDates.line)return false;
 if(bookDates.actor&&!s.cast.includes(bookDates.actor))return false;
 if(!bookDates.year&&!bookDates.month)return true;
 const d=storyDate(s);
 return d&&(!bookDates.year||String(d.year)===bookDates.year)&&(!bookDates.month||String(d.month)===bookDates.month)
}
function bookDateFilters(){
 if(!w.stories.length)return '';
 const dates=w.stories.map(storyDate).filter(Boolean);
 const years=Array.from(new Set(dates.map(d=>d.year))).sort((a,b)=>b-a);
 const menu=(key,name,items)=>`<select data-change="bookDate" data-key="${key}" aria-label="${name}">${opt('',name,bookDates[key])}${items.map(([k,v])=>opt(String(k),v,bookDates[key])).join('')}</select>`;
 return `<div class="yearBooks">${years.length?menu('year','全部年份',years.map(n=>[n,n+' 年']))+menu('month','全部月份',Array.from({length:worldCal().months},(_,i)=>[i+1,i+1+' 月'])):''}${menu('actor','全部角色',w.chars.map(c=>[c.id,c.name]))}${lineBookOptions().length?menu('line','全部剧情线',lineBookOptions()):''}${Object.values(bookDates).some(Boolean)?btn('清除','bookDateClear','refresh','link'):''}</div>`
}
changes.bookDate=e=>{bookDates[e.dataset.key]=e.value;render()};
actions.bookDateClear=()=>{resetBookDates();render()};
