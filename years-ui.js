'use strict';
function worldStamp(o){
 const r=o.spaces?.find(v=>v.id===o.spaceId)||o.spaces?.[0];
 return r?`<span class="yearStamp">${I('calendar',14)}${esc(dateLabel(roomDay(r),o))}</span>`:''
}
function yearBanner(r,night){
 const i=roomDay(r),d=dateAt(i);
 let occasion='',date=i;
 for(let offset=0;offset<=3;offset++){
  const name=festivalsOn(i+offset)[0]?.name||knownBirthdays(r,i+offset).map(c=>c.name+'的生日')[0];
  if(name){date=i+offset;occasion=['今日','明日','后天','3 天后'][offset]+' · '+name;break}
 }
 return `<div class="roomclock yearClock">
 <span>${I(night?'moon':'sun',16)}${esc([d.season,r.weather,d.weekday,r.style].join('　·　'))}</span>
 <h2><button class="yearDate" data-act="calendar" title="打开世界日历" aria-label="打开世界日历，${esc(dateLabel(i))}">${I('calendar',21)}<b>${esc(dateLabel(i))}</b>${I('calAhead',16)}</button><time>${atMinute(worldMinutes(r)).slice(-5)}</time></h2>
 <div class="yearSub"><p>${clockTimer?'自动运行中 · 每 '+(6/speed)+' 秒推进 1 小时':'时间已暂停'}　·　${r.cast.length} 人在场</p>${occasion?`<button data-act="calendar" data-id="${date}">${I('spark',14)} ${esc(trim(occasion,28))}</button>`:''}</div></div>`
}
function climateOptions(r){
 return `<h3 class="labelhead">四季与天气</h3><div class="walkStops"><label class="checkline"><input id="yearWeather" type="checkbox" ${r.autoWeather?'checked':''}>每日自动换天气</label>
 <label class="checkline"><input id="yearSeason" type="checkbox" ${r.seasonal!==false?'checked':''}>季节与天气影响出行</label></div>
 <p class="sub">自动天气从次日开始。开启出行影响后，积雪会延长路程，角色会根据季节、天气和喜好调整去处。</p>`
}
actions.calendarEvent=(id,el)=>{
 const r=w.spaces?.find(v=>v.id===el?.dataset?.room)||activeRoom();
 const l=r?.log.find(x=>x.id===id);
 if(!l||!visibleToView(r,l))return toast('当前视角没有这条纪事');
 const nav=page==='space'&&r===activeRoom()?btn('返回日历','calendar','calendar','btn',roomDay(l)):btn('关闭','close');
 if(!isAuthor())return show('公开纪事',footPublicEntry(r,l),nav,'medium');
 const author=fullChronicle(),actor=followingActor(r);
 const row=!author&&mindOf(r,actor).history.find(v=>v.event.id===id);
 if(!author&&!row)return;
 const item=author?l:personalVersion(row,actor);
 const voices=(innerIndex(r).events.get(l.id)||[]).filter(v=>author||v.id===actor);
 const locale=author?l.place:footLocaleFor(l,actor);
 show(item.title,`<div class="yearMeta">${esc(dateLabel(roomDay(l)))}　${atMinute(worldMinutes(l)).slice(-5)}　${esc(locale||'')}</div>
 <div class="prose">${esc(item.body)}</div>${author?(l.fact43?receiptBody43(r,l):impactRow(l)):''}
 ${voices.map(v=>`<details class="yearVoice"><summary>${esc(getLabel(v.id))}的心声</summary>${revealVoice(v)}</details>`).join('')}`,nav+(author?yearPin(l,r):''),'medium reader')
};
function footLocaleFor(l,id){return id===l.ear?l.earPlace:id===l.a&&l.awayPlace?l.awayPlace:l.place}
actions.checkpoints=()=>{
 if(!fullChronicle())return;
 const r=activeRoom(),nodes=r.nodes||[];
 show('时间存档',`<div class="yearMeta">${esc(r.name)}　·　${esc(dateLabel(roomDay(r)))}　${atMinute(worldMinutes(r)).slice(-5)}</div>
 <div class="yearName"><input class="textin" id="yearName" placeholder="节点名称，例如「出发前夜」" aria-label="节点名称" maxlength="36">${btn('保存此刻','yearSave','bookmark','btn primary')}</div>
 <p class="sub">从任意节点另开空间，原空间照常保留。分支继承当时的地图、在场角色、记忆、羁绊、约定、剧情线、物品、角色计划与最近 100 条行踪。角色档案、世界历法和故事集仍与原空间共用。</p>
 <details class="yearNote"><summary>自动保存规则</summary><p class="sub">保留最近的 12 个月初、5 个年初、16 次关键抉择前、8 次重要转折（每天首次）和 4 次跳跃前的节点。手动保存的节点会一直保留，直至删除。删除角色后，节点不会恢复该角色的档案。</p></details>
 <div class="yearNodes">${nodes.map(n=>`<article><div><small>${nodeTypes[n.kind]}　·　${atMinute(worldMinutes(n.body))}</small><b>${esc(n.name)}</b><small>${n.count} 条纪事</small></div>${btn('从这里分支','yearRestore','flow','btn soft',n.id)}${ib('删除节点','yearDelete','trash',n.id)}</article>`).join('')||'<p class="sub">这里还没有节点。保存此刻后，可以试着走向另一种结局。</p>'}</div>`,btn('返回日历','calendar','calendar'),'medium')
};
actions.yearSave=()=>{
 if(!fullChronicle())return;
 const r=activeRoom();
 takeNode(r,'manual',$('#yearName',modal).value.trim()||shortDate(roomDay(r))+' · '+atMinute(worldMinutes(r)).slice(-5));
 save();actions.checkpoints();toast('已保存时间节点')
};
actions.yearDelete=id=>{
 const r=activeRoom(),n=r.nodes?.find(v=>v.id===id);
 if(!fullChronicle()||!n)return;
 confirmDo('删除「'+n.name+'」？','本次只删除这个节点，已经产生的纪事和分支会保留。',()=>{
  r.nodes=r.nodes.filter(v=>v!==n);save();actions.checkpoints()
 })
};
actions.yearRestore=id=>{
 if(!fullChronicle())return;
 const r=activeRoom(),n=r.nodes?.find(v=>v.id===id);
 if(!n)return;
 const fork=branchFrom(r,n);
 if(!fork)return toast('节点与当前历史不匹配');
 w.spaces.unshift(fork);w.spaceId=fork.id;
 pauseClock(false);resetSpaceView();save();modal.close();render();toast('已进入新分支「'+fork.name+'」')
};
let jumpTask=null;
function jumpTarget(r,key){
 const i=roomDay(r);
 switch(key){
  case 'month':return shiftByMonths(i,1);
  case 'year':return shiftByMonths(i,worldCal().months);
  case 'festival':case 'birthday':return nextOccasion(r,key);
  default:return i+Number(key)
 }
}
actions.timeJump=(id='')=>{
 const r=activeRoom();
 if(!r||r.cast.length<2)return toast('请先让至少两位角色加入这个空间');
 if(shouldDecide(r))return showDecision(r,waitingLine(r));
 const now=roomDay(r),target=Number(id)>now?Number(id):now+7;
 const d=dateAt(target),c=worldCal();
 const presets=[['3','3 天后'],['7','7 天后'],['month','一个月后'],['year','一年后'],['birthday','下个生日'],['festival','下个节日']];
 const fields=[['Year','年',d.year],['Month','月',d.month],['Day','日',d.day]];
 show('时间跳跃',`<div class="yearMeta">${I('calendar',17)}${esc(yearScene(r))}</div>
 <div class="jumpChoices">${presets.map(([key,title])=>btn(title,'jumpChoice','','btn',key)).join('')}</div>
 <div class="jumpInputs"><span>${esc(c.name)}</span>${fields.map(([key,label,v])=>`<label><input class="textin" type="number" inputmode="numeric" id="jump${key}" value="${v}" data-input="jumpEstimate" aria-label="目标${label}">${label}</label>`).join('')}</div>
 <p id="jumpEstimate" aria-live="polite"></p>
 <div class="jumpModes"><label><input type="radio" name="yearMode" value="fast" checked><span><b>快速模拟</b><small>每天挑两个时段尝试日常互动。途中抵达、约定和节日仍会结算。</small></span></label>
 <label><input type="radio" name="yearMode" value="full"><span><b>细致模拟</b><small>每 10 分钟推进一步。会留下更密集的纪事，适合短途跳跃。</small></span></label></div>
 <p class="sub">跳跃前自动保存节点。途中可以随时停止，已发生的故事会保留。${stopChoices(r).length?'到达指定日期前会忽略日常暂停设置。':''}</p>`,
 btn('返回日历','calendar','calendar')+btn('开始跳跃','jumpStart','next','btn primary'),'medium');
 inputs.jumpEstimate()
};
function readJump(){
 const [y,m,d]=['Year','Month','Day'].map(k=>$('#jump'+k,modal).valueAsNumber);
 return dayOf(y,m,d)
}
inputs.jumpEstimate=()=>{
 const r=activeRoom(),t=readJump(),n=t-roomDay(r);
 const error=t===null?'这个日期不存在，请检查月份和天数。':n<=0?'请选择今天之后的日期。':t>shiftByMonths(roomDay(r),worldCal().months*5)?'一次最多推进五年。':'';
 const extra=error?'':[dateAt(t).season,dateAt(t).weekday,...festivalsOn(t).map(f=>f.name),...knownBirthdays(r,t).map(c=>c.name+'的生日')].join(' · ');
 $('#jumpEstimate',modal).textContent=error||'前进 '+n+' 天，到达当天 '+atMinute(worldMinutes(r)).slice(-5)+'　·　'+extra;
 $('[data-act="jumpStart"]',modal).disabled=!!error;
 return !error
};
actions.jumpChoice=k=>{
 const n=jumpTarget(activeRoom(),k);
 if(n===null)return toast(k==='birthday'?'当前视角还没有已知的生日':'请先为这个世界设置节日');
 const d=dateAt(n);
 for(const key of ['Year','Month','Day'])$('#jump'+key,modal).value=d[key.toLowerCase()];
 inputs.jumpEstimate()
};
function finishJump(job,quiet=false){
 if(jumpTask!==job)return;
 jumpTask=null;
 const {r,world,count,start,fast}=job;
 save(world);
 if(page!=='space'||r!==activeRoom()||world!==w)return;
 resetFootFilters(footView==='follow'?followingActor(r):'');
 if(quiet)return;
 render();
 if(!modal.open)return;
 if(shouldDecide(r))return showDecision(r,waitingLine(r));
 const complete=worldMinutes(r)>=job.end;
 const elapsed=worldMinutes(r)-start,days=Math.floor(elapsed/1440);
 const label=(complete?'已抵达':'已暂停')+' · '+(days?days+' 天':'')+(elapsed%1440||!days?' '+spanMinutes(elapsed%1440):'');
 const body=`<div class="yearMeta">${fast?'快速模拟':'细致模拟'}　·　${atMinute(start)} 至 ${atMinute(worldMinutes(r))}</div>`;
 const report=fullChronicle()?periodReport(r,r.log.slice(0,r.log.length-count)):`<p class="sub">${esc(yearScene(r))}。返回当前视角查看这段时间的见闻。</p>`;
 show(label,body+report,(fullChronicle()?btn('时间存档','checkpoints','bookmark'):'')+btn('返回空间','close','check','btn primary'),'medium')
}
actions.jumpStop=()=>{if(jumpTask)finishJump(jumpTask)};
function jumpFrame(job){
 if(jumpTask!==job)return;
 const {r,end,start,fast}=job;
 if(page!=='space'||!modal.open||!$('#yearProgress',modal)||r!==activeRoom()||document.hidden)return finishJump(job);
 const until=Date.now()+34;
 try{
  while(worldMinutes(r)<end&&Date.now()<until){
   if(fast)yearStep(r,end);
   else runMinutes(r,Math.min(60,end-worldMinutes(r)),{exact:true});
   if(shouldDecide(r))return finishJump(job)
  }
 }catch(err){
  console.error(err);finishJump(job);toast('已暂停，当前进度已保留');return
 }
 if(worldMinutes(r)>=end)return finishJump(job);
 const rate=(worldMinutes(r)-start)/(end-start);
 $('#yearProgress',modal).value=rate;
 $('#yearReadout',modal).textContent=atMinute(worldMinutes(r))+'　·　'+Math.floor(rate*100)+'%';
 setTimeout(()=>jumpFrame(job),10)
}
actions.jumpStart=()=>{
 if(jumpTask||!inputs.jumpEstimate())return;
 const r=activeRoom(),start=worldMinutes(r),end=readJump()*1440+start%1440;
 const fast=$('[name="yearMode"]:checked',modal).value==='fast';
 takeNode(r,'jump','跳跃前 · '+shortDate(roomDay(r)));
 const job=jumpTask={r,world:w,start,end,fast,count:r.log.length};
 show('岁月流转',`<div class="yearPassing"><p>正走向 ${esc(dateLabel(Math.floor(end/1440)))}</p><progress id="yearProgress" max="1" value="0"></progress><p id="yearReadout">${atMinute(start)}　·　0%</p></div>`,btn('停在这里','jumpStop','pause','btn primary'),'medium');
 setTimeout(()=>jumpFrame(job),20)
};
modal.addEventListener('close',()=>{if(jumpTask&&!modal.open)finishJump(jumpTask)});
window.addEventListener('pagehide',()=>{if(jumpTask)finishJump(jumpTask,true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&jumpTask)finishJump(jumpTask)});

// A report is a projection over recorded scenes, never simulated dialogue.
function periodReport(r,events){
 if(!events.length)return '<p class="sub">这一段时间里，还没有留下纪事。</p>';
 const places=new Map(),pairs=new Map(),shifts=new Map();
 const add=(map,k,n=1)=>map.set(k,(map.get(k)||0)+n);
 const rank=map=>[...map].sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
 for(const l of events){
  if(l.place)add(places,l.place);
  if(l.b&&l.stage!=='missed')add(pairs,agePairKey(l.a,l.b));
  for(const [a,b,cause,...change] of l.shifts||[]){
   change.forEach((n,i)=>{if(n)add(shifts,[a,b,i].join(':'),n)})
  }
 }
 const total=key=>events.filter(l=>l.yearKind===key||l.stage===key).length;
 const stats=[['纪事',events.length],['生日祝福',total('birthday')],['节日活动',total('festival')],['共度纪念日',total('anniversary')]];
 const popular=rank(pairs)[0],where=rank(places)[0],sentences=[];
 if(popular)sentences.push(popular[0].split(':').map(id=>getLabel(id)).join('和')+'一同留下了 '+popular[1]+' 条纪事');
 if(where)sentences.push('故事最常发生在「'+where[0]+'」，共 '+where[1]+' 次');
 const plan=[['kept','次如约而至'],['missed','次失约'],['mended','次弥补'],['step','次心愿进展']].filter(([key])=>total(key)).map(([key,label])=>total(key)+' '+label).join('，');
 if(plan)sentences.push(plan);
 if(total('early'))sentences.push('有 '+total('early')+' 次祝福送错了日子');
 const changes=rank(shifts).filter(([k,v])=>v&&k.split(':').slice(0,2).every(who)).slice(0,3).map(([k,v])=>{
  const [a,b,i]=k.split(':');
  return `<li>${esc(getLabel(a))} 对 ${esc(getLabel(b))}的${heartNames[heartKeys[i]]}<b class="${v<0?'down':''}">${v>0?'上升':'下降'}${hideFeelings()?'':' '+Math.abs(v)}</b></li>`
 });
 const highlights=events.filter(l=>l.weave||l.yearKind||l.yearPin||l.stage==='kept'||l.stage==='mended'||l.stage==='share'||l.kind==='confide');
 const key=highlights.length?highlights:events.filter(importantBeat);
 const picks=key.length?key:events;
 const display=picks.length>8?Array.from({length:8},(_,i)=>picks[Math.round((picks.length-1)*i/7)]):picks;
 return `<div class="yearStats">${stats.map(([k,v])=>`<div><strong>${v}</strong>${k}</div>`).join('')}</div>
 ${reportLines(r,events)}<p class="yearProse">${esc(sentences.map(endMark).join(''))}</p>
 ${changes.length?`<h3 class="labelhead">这段时间的关系变化</h3><ul class="yearShifts">${changes.join('')}</ul>`:''}
 <h3 class="labelhead">值得回看的片段</h3>${display.map(l=>yearEventButton(l,r,l.title,[l.na,l.nb].filter(Boolean).join('、'))).join('')}`
}
let reportSelection;
actions.yearsReview=()=>{
 if(!fullChronicle())return;
 const r=activeRoom(),d=dateAt(roomDay(r));
 reportSelection={r,year:d.year,month:0};
 showReport()
};
function showReport(){
 const {r,year,month}=reportSelection;
 if(!fullChronicle()||r!==activeRoom())return;
 const c=worldCal(),first=c.year,last=dateAt(roomDay(r)).year;
 const previous=btn('上一年','yearTurn','back','btn',-1,year<=first?'disabled':'');
 const next=btn('下一年','yearTurn','next','btn',1,year>=last?'disabled':'');
 const filter=`<select aria-label="回顾月份" data-change="yearMonth">${opt('0','全年',String(month))}${Array.from({length:c.months},(_,i)=>opt(String(i+1),(i+1)+' 月',String(month))).join('')}</select>`;
 const rows=r.log.filter(l=>{const d=dateAt(roomDay(l));return d.year===year&&(!month||d.month===month)});
 show('流年回顾',`<div class="yearRev">${previous}<b>${esc(c.name)} ${year} 年</b>${next}${filter}</div>
 <p class="sub">按「${esc(r.name)}」已发生的事件统计，当前空间截至 ${esc(dateLabel(roomDay(r)))}。</p>${periodReport(r,rows)}`,btn('返回日历','calendar','calendar')+btn('时间存档','checkpoints','bookmark','btn soft'),'medium')
}
actions.yearTurn=id=>{reportSelection.year+=Number(id);showReport()};
changes.yearMonth=el=>{reportSelection.month=Number(el.value);showReport()};
