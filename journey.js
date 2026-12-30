'use strict';
// Keep the whole-hour field used by old archives, adding a 10-minute remainder.
// All scheduled events, personal memories and journeys share the same clock.
const worldMinutes=r=>r.time*60+(r.minute||0);
const atMinute=m=>shortDate(Math.floor(m/1440))+' '+String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const whenDue=o=>o.deadline*60+(o.dueMinute39??o.minute??0);
const spanMinutes=m=>[m>=60?Math.floor(m/60)+' 小时':'',m%60?m%60+' 分钟':''].filter(Boolean).join(' ')||'0 分钟';
const clocking=new WeakSet();
const eventHour=r=>r.time+(clocking.has(r)?0:1);
const siteFor=(r,id)=>r.map?.places.find(s=>s.id===getPerson(r,id)?.at);
const canJoin=(r,id)=>!r.map||!!(getPerson(r,id)?.at&&!getPerson(r,id)?.asleep&&r.cast.includes(id));
const canMeet=(r,a,b)=>!r.map||(canJoin(r,a)&&(!b||(canJoin(r,b)&&getPerson(r,a).at===getPerson(r,b).at)));
function onSite(r,site){
 return r.cast.filter(id=>who(id)&&canJoin(r,id)&&(!r.map||getPerson(r,id).at===site))
}
function availableGroups(r){
 if(!r.map)return [r.cast.filter(who)];
 return r.map.places.map(p=>onSite(r,p.id)).filter(ids=>ids.length>1)
}
function availableCast(r,manual){
 const groups=availableGroups(r).filter(g=>(!manual?.a||g.includes(manual.a))&&(!manual?.b||g.includes(manual.b))&&(!manual?.site||siteFor(r,g[0])?.id===manual.site));
 if(!groups.length)return [];
 return weighted(groups,ids=>ids.reduce((v,id)=>v+maxMin(r.time-getPerson(r,id).last,1,12),0))
}
function mapClock(r,skip=new Set()){
 r.minute=(r.minute||0)+10;
 if(r.minute>=60){r.minute=0;r.time++;if(r.time%24===0)onNewDay(r)}
 bodyTick39(r);tickLife(r,skip);
}
function spendEncounter(r,participants){
 if(clocking.has(r))return;
 if(!r.map){r.time++;if(r.time%24===0)onNewDay(r);bodyTick39(r);mail39Tick(r);return}
 const still=new Set(participants.filter(Boolean));
 for(let i=0;i<6;i++){
  mapClock(r,still);mail39Tick(r);
  if(i<5)settleTogether(r)
 }
}
function assignSite(r,l){
 if(r.minute)l.minute=r.minute;
 if(l.mail39)return;
 if(!r.map){if(r.sceneName&&l.place===r.name)l.place=r.sceneName;return}
 const p=siteFor(r,l.stage==='missed'?l.b:l.a);
 l.site=p?.id||'';l.place=p?.name||'途中';
 if(l.stage==='missed'&&!canMeet(r,l.a,l.b)){
  l.awaySite=siteFor(r,l.a)?.id||'';l.awayPlace=siteFor(r,l.a)?.name||'途中'
 }
 if(l.house45||l.ensemble||l.yearKind||l.kind||l.arc||l.sealed||(l.manual&&!l.spill)||l.motive||l.impulse)return;
 // Only a raised voice within one short connecting path can carry. Never
 // copy the source fact, outcome, private subtext or full line into memory.
 if(!l.spill&&(!['conflict','risk'].includes(l.tag)||Math.random()>.58))return;
 const ears=nearbyListeners(r,l.site);
 if(!ears.length)return;
 const listener=ears.includes(l.ear)?l.ear:pick(ears),q=siteFor(r,listener);
 const phrase=l.spill||[...l.body.matchAll(/“([^”\n]{4,80})”/g)].at(-1)?.[1]||'等一下，先听我说完';
 const scrap=l.spill||Array.from(phrase).slice(0,Math.min(8,Math.ceil(Array.from(phrase).length*.55))).join('').replace(/[，。！？、]$/,'');
 l.ear=listener;l.earSite=q.id;l.earPlace=q.name;
 l.fragment='我在'+q.name+'，只听清一句“'+scrap+'……”前后的话都没听见。';
}
function nearbyListeners(r,site){
 const next=r.map.edges.filter(e=>e.minutes<=20&&(e.a===site||e.b===site)).map(e=>e.a===site?e.b:e.a);
 return r.cast.filter(id=>canJoin(r,id)&&next.includes(getPerson(r,id).at))
}
function interruptKind(l){
 if(l.tide||l.mail39||l.rp39)return '';
 if(l.commerce46||l.home47||l.weave==='legacy')return '';
 if(l.house45)return '势力事件';
 if(l.ensemble||l.tieVerdict)return l.tag==='conflict'?'争执与险情':'感情转折';
 if(tideTags[l.impulse])return l.tag==='conflict'?'争执与险情':'感情转折';
 if(l.weave)return '剧情线与物品';
 if(l.yearKind)return '节日与纪念';
 if(l.sealed||l.kind==='confide')return '秘密托付';
 if(l.stage&&['kept','missed','mended','share','step'].includes(l.stage))return '心愿与约定';
 if(l.wrong||l.wasWrong||l.ear)return '误会与线索';
 if(l.motive||l.shifts?.some(row=>row.slice(3).some(n=>Math.abs(n)>=6)))return '感情转折';
 if(l.tag==='conflict'||l.tag==='risk'||Math.abs(l.delta)>=5)return '争执与险情';
 return ''
}
const importantBeat=l=>!!interruptKind(l);
const stopLabels=['争执与险情','感情转折','误会与线索','心愿与约定','秘密托付','节日与纪念','剧情线与物品','势力事件'];
const stopChoices=r=>(r.stopAt||'').split(',').filter(s=>stopLabels.includes(s));
function visibleToView(r,l){
 if(!isAuthor()&&!visibleScene(l))return false;
 if(page!=='space'||footView!=='follow')return true;
 const id=followingActor(r);
 return [l.a,l.b,l.c,...(l.crowd||'').split(','),isAuthor()?l.ear:''].includes(id)
}
function moveMapTick(r){
 const before=r.log.length,sites=r.cast.map(id=>getPerson(r,id)?.at);
 mapClock(r);
 clocking.add(r);
 try{
  settleTogether(r);
  if(!r.minute&&celebrationTimes.includes(r.time%24))feastTick(r);
  if(!r.minute)weaveTick(r);
  if(shouldDecide(r)||r.log.length!==before)return;
  if(!r.minute){
   const continued=scheduledPlan(r)||scheduleMemory(r);
   if(continued)return;
  }
  // A newly arrived companion can trigger an encounter between full hours.
  const groups=availableGroups(r);
  if(!groups.length)return;
  let g;
  if(r.minute){
   const arrivals=r.cast.filter((id,i)=>!sites[i]&&canJoin(r,id));
   if(!arrivals.length||Math.random()>.42)return;
   g=groups.find(ids=>ids.some(id=>arrivals.includes(id))&&ids.some(id=>getPerson(r,id).last<r.time));
   if(!g)return
  }
  stepRoom(r,null,g)
 }finally{clocking.delete(r)}
}
function physicalEvent(r,manual){
 if(manual.visibility==='spill'&&manual.spill){
  const nearby=nearbyListeners(r,manual.site);
  if(nearby.length)manual.hearer=pick(nearby)
 }
 const group=availableCast(r,manual);
 if(group.length<2)return;
 return stepRoom(r,manual,group)
}
function runMinutes(r,n,{manual=null,jump=false,auto=false,exact=false}={}){
 const start=worldMinutes(r),count=r.log.length,stops=stopChoices(r);
 let stop=null;
 if(shouldDecide(r))return {elapsed:0,count:0,stop};
 if(manual){
  if(!r.map)stepRoom(r,manual);else physicalEvent(r,manual)
 }else for(let i=0;i<n;i+=10){
  const before=r.log.length;
  if(r.map)moveMapTick(r);
  else{
   r.minute=(r.minute||0)+10;
   if(r.minute===60){r.minute=0;stepRoom(r)}
   bodyTick39(r);
   settleTogether(r);
   if(!r.minute&&celebrationTimes.includes(r.time%24))feastTick(r);
   if(!r.minute)weaveTick(r)
  }
  mail39Tick(r);
  if(!r.minute)shopTick46(r);
  if(!r.minute&&homes47(r).length)homeTick47(r);
  if(shouldDecide(r))break;
  if(r.log.length===before||exact)continue;
  if(jump||(stops.length&&(auto||n>60))){
   stop=r.log.slice(0,r.log.length-before).find(l=>visibleToView(r,l)&&(jump?!!viewBeatKind(l):stops.includes(viewBeatKind(l))));
   if(stop)break
  }
 }
 return {elapsed:worldMinutes(r)-start,count:r.log.length-count,stop}
}
function advanceClock(minutes,options={}){
 const r=activeRoom();
 if(!r||r.cast.length<2){pauseClock();return}
 if(shouldDecide(r)){pauseClock(false);return showDecision(r,waitingLine(r))}
 const result=runMinutes(r,minutes,options);
 if(!result.elapsed)return;
 if(result.stop||shouldDecide(r))pauseClock(false);
 if(options.jump||result.stop)resetFootFilters(footView==='follow'?followingActor(r):'');
 save();
 if(page==='space'&&!spaceSetup)render();
 if(shouldDecide(r)){showDecision(r,waitingLine(r));return result}
 const label=result.stop?('已暂停 · '+(footView==='follow'?'遇到重要事件':isAuthor()?trim(result.stop.title,22):'出现重要互动')):'';
 if(label)toast(label);
 else if(options.jump)toast('已走过 3 天，当前视角暂未出现重要事件');
 else if(minutes>=720&&!options.auto&&!options.exact)toast('已推进 '+spanMinutes(result.elapsed)+(isAuthor()&&footView!=='follow'?' · 新增 '+result.count+' 条纪事':''));
 return result
}
actions.walkTime=minutes=>{pauseClock(false);advanceClock(+minutes)};
actions.nextBeat=()=>{pauseClock(false);advanceClock(4320,{jump:true})};
actions.clockOptions=()=>{
 const r=activeRoom(),chosen=stopChoices(r);
 show('时间与暂停',`<p class="sub">自动运行或一次推进半天、一天时，遇到勾选的事件会暂停。跟随与观察视角只响应当前能看见的事件。</p>
 <div class="walkStops">${stopLabels.filter(label=>label!=='势力事件'||houses45().length).map(label=>`<label class="checkline"><input type="checkbox" name="walkStop" value="${label}" ${chosen.includes(label)?'checked':''}>${label}</label>`).join('')}</div>
 ${climateOptions(r)}
 <p class="sub">「下一件大事」会寻找任意重要事件，最多推进 3 天。自动运行满 24 小时或离开页面时也会暂停。</p>`,btn('取消','close')+btn('保存设置','saveStops','check','btn primary'),'medium')
};
actions.saveStops=()=>{
 const r=activeRoom();r.stopAt=$$('[name=walkStop]:checked',modal).map(el=>el.value).join(',');
 r.autoWeather=$('#yearWeather',modal).checked;r.seasonal=$('#yearSeason',modal).checked;
 save();modal.close();render();toast('已保存这个空间的时间设置')
};

function validClock(r){
 return !('minute' in r)||Number.isInteger(r.minute)&&r.minute>=0&&r.minute<60&&r.minute%10===0
}
function validFootEvent(l,id){
 if(!validClock(l))return false;
 if(!['awaySite','site','earSite'].every(k=>!(k in l)||l[k]===''||id(l[k])))return false;
 if(!['awayPlace','earPlace','fragment','spill'].every(k=>!(k in l)||typeof l[k]==='string'))return false;
 if(!('ear' in l))return !('fragment' in l);
 return id(l.ear)&&!!l.fragment&&!l.kind&&!l.sealed&&!!l.earSite&&l.earSite!==l.site&&!l.crowd&&![l.a,l.b,l.c].includes(l.ear)
}
function viewBeatKind(l){
 if(l.yearKind)return isAuthor()||visibleScene(l)?'节日与纪念':'';
 if(!isAuthor())return ['risk','conflict'].includes(l.tag)?'争执与险情':'';
 if(footView==='follow'){
  const id=followingActor(activeRoom());
  if(l.ear===id)return '误会与线索';
  if(![l.a,l.b].includes(id))return ['risk','conflict'].includes(l.tag)?'争执与险情':'';
  if(l.ear)return interruptKind({...l,ear:''})
 }
 return interruptKind(l)
}
// A small place-specific scene bank complements the existing world stories.
// These openings and consequences have their own factual recall.
const cityMoments={
 公共:[
 ['认错的背影','{A}在{R}挥了半天手，才发现招错了人。真正的{B}就在身后。','{B}也举起手来。“现在还来得及，再认一次？”{A}笑着转过身。','{A}收起手，连原本想说的事也一块儿忘了。','calm'],
 ['多等一刻','人群散去，{A}在{R}一遍遍折着那张路线图。{B}问：“迷路了？”','“没有，等你呢。”{A}指了指那条绕远的路，“一起走？”','“去别的地方吧，今天我想自己走。”{A}把地图收了起来。','bond']],
 居住:[
 ['留一盏灯','{A}在{R}门口发现一盏亮着的灯，旁边正蹲着{B}。','“怕你找不到。”{B}站起来，递过一小碗还热着的汤。','“碰巧来拿东西。”{B}匆匆离开，灯也跟着熄了。','care'],
 ['安静一点','{A}在{R}挪动椅子，惊醒了刚打盹的{B}。','{A}翻出两条旧布，仔仔细细把椅脚裹好了。','{B}皱起眉。“上回已经说过一次了。”','conflict']],
 工作:[
 ['被擦去的名字','{A}在{R}翻出一份待办清单，上面{B}的名字被划掉了。','“我刚做完。”{B}把笔塞回口袋，“要搭把手吗？”','“我想知道，是谁擅自替我作了决定？”{B}拦住了去路。','mystery'],
 ['一刻钟的空闲','{A}在{R}手忙脚乱，{B}把手头的事情先放到了一边。','{B}什么也没问，接过最重的那一摞。“你去喝水。”','{A}把东西往回一收。“不用，我自己来。”','care']],
 阅读:[
 ['书页里的花瓣','{A}在{R}翻开借来的旧书，一片干花落在{B}的手背上。','{B}把花瓣夹回去，指了指那行字。“我也喜欢这句。”','{B}盯着书角陌生的署名。“这本书，你是从谁手里拿到的？”','bond'],
 ['隔桌的纸条','{R}里一片安静。{A}推来一张纸条，{B}展开一看，只有一个问号。','{B}在下面画了一张笑脸，轻轻把纸推了回去。','{B}把纸折好，转身换了个位子。','calm']],
 餐饮:[
 ['两副筷子','{A}在{R}端着碗找位子，{B}对面正好多摆了一副筷子。','“给你留的。”{B}把筷子轻轻推了过去。','“那儿有人了。”{A}停了一下，点点头走开了。','bond'],
 ['最后一块点心','在{R}，{A}和{B}同时伸手，指尖碰到了盘里最后一块点心。','{A}把它掰成两半，故意比了比，把大一点的那块递出去。','两人同时缩手。直到起身离开，那块点心还在盘里。','calm']],
 休闲:[['输赢之外','{A}在{R}把一枚小硬币藏进手心，让{B}猜在哪一边。','{B}选错了，摊开手心，才发现两边都有一枚。“哪有你这样哄人的？”','{B}迟迟没选。“今天不想猜，你有话直说吧。”','calm']],
 商业:[['未署名的礼物','{A}在{R}拿起一件小饰物。摊主朝{B}努了努嘴，说已经有人付过钱。','{B}挠了挠头。“你上次来，站在这儿看了好久。”','“说过别再替我付了。”{A}轻轻将饰物放回原处。','care']],
 户外:[['顺风的一段路','{R}风大，{A}手上的纸一下子全飞了出去。{B}追着捡回最后一张。','{B}把纸倒扣着交还。“放心，我一个字也没看。”','{A}接过纸，盯着那道新添的折痕。“你看过了？”','risk']],
 秘密:[['门后的三声轻响','{R}传来三声轻响。{A}下意识看向{B}，两人都停下脚步。','{B}弯下腰，捡起被风吹动的小木片。“原来是它。”','{B}没有回答。脚下的灰尘里，竟然还有第三个人的脚印。','mystery']]
};
function localScene(site,prev,r){
 if(!site)return;
 const clues=/危险|恐怖|禁|神秘|隐秘|诡异/.test(site.mood+' '+site.rule);
 const opts=cityMoments[site.type].filter(x=>!prev.some(l=>l.title===x[0]));
 if(!opts.length||Math.random()>(clues?.95:.72))return;
 const [title,start,warm,cold,tag]=weighted(opts,x=>styles[r.style][tagList.indexOf(x[4])]*(clues&&x[4]==='mystery'?4:1));
 return {title,start,warm,cold,tag}
}

