'use strict';
// Notebook state is transient. All sources are local to the selected space
// and the selected actor's own history, even when two worlds share OC IDs.
const tideChart=(()=>{
const tidePresets=[['day','24 小时'],['week','7 天'],['month','30 天'],['year','1 年'],['all','全部'],['custom','自定义']];
function tideState(r,id){
 const old=journal?.tide;
 if(old?.room===r.id&&old?.actor===id)return old;
 const s={room:r.id,actor:id,period:'week',axis:old?.axis??0,second:old?.second??1,selected:'',from:Math.max(0,roomDay(r)-6),to:roomDay(r)};
 if(old?.room===r.id)Object.assign(s,{period:old.period,from:old.from,to:old.to});
 if(journal)journal.tide=s;
 return s
}
function tideRange(r,s){
 const now=worldMinutes(r);
 if(s.period==='custom')return [s.from*1440,Math.min(now,(s.to+1)*1440-1)];
 const start=s.period==='year'?shiftByMonths(roomDay(r),-worldCal().months)*1440+now%1440:
  s.period==='all'?0:now-1440*({day:1,week:7,month:30}[s.period]);
 return [Math.max(0,start),now]
}
function tideDayField(side,index,label){
 const date=dateAt(index);
 return `<div class="tideYmd"><span>${label}</span>${[['year','年'],['month','月'],['day','日']].map(([k,v])=>`<label><input class="textin" aria-label="${label}${v}" type="number" step="1" inputmode="numeric" required data-ymd="${side}-${k}" value="${date[k]}">${v}</label>`).join('')}</div>`
}
function tideCustom(s,r){
 return `<div class="tideCustom">${tideDayField('a',s.from,'开始')}${tideDayField('b',s.to,'结束')}
 <div class="tideSet"><small>${esc(worldCal().name)} · ${shortDate(0)} 至 ${shortDate(roomDay(r))}</small>${btn('按日期查看','tideDates','calendar','btn soft')}</div></div>`
}
const tidePre=(row,i)=>maxMin(row.after[i]-row.delta[i]);
const tideReading=n=>hideFeelings()?moodLevel(n):String(n);
const tideTitle=({l,id})=>l.ear===id?'只听清了半句':l.kind==='distort'?(l.a===id?'没说完的话':'听到半句话'):l.kind==='pass'?(l.a===id?'一次私谈':'听来的消息'):l.title;
function tideSelect(s,compare){
 const current=compare?s.second:s.axis;
 const options=moodBands.slice(0,3).map((group,g)=>`<optgroup label="${group}">${psycheKeys.slice(6*g,6*g+6).map((k,i)=>{
  const axis=i+6*g;
  return compare&&s.axis===axis?'':opt(axis,k,current)
 }).join('')}</optgroup>`).join('');
 return `<label style="--t-ink:${psycheColors[current]||'var(--muted)'}"><span>${compare?'对照':'观察'}</span><select data-change="tideAxis" data-key="${compare?'second':'axis'}" aria-label="${compare?'对照心境':'观察心境'}">${compare?opt(-1,'不对照',current):''}${options}</select></label>`
}
function tidePeak(rows,axis){
 let pick=rows[0];
 for(const v of rows)if(Math.abs(v.delta[axis])>=Math.abs(pick.delta[axis]))pick=v;
 return pick
}
function tideChartSummary(id,rows,axis,peak){
 const first=rows[0],last=rows.at(-1),start=tidePre(first,axis),end=last.after[axis];
 const hidden=hideFeelings(),name=esc(getLabel(id)),key=psycheKeys[axis];
 const trend=end===start?(peak.delta[axis]?'回到了最初的水平':'没有变化'):end>start?'有所上升':'有所下降';
 const span=rows.length===1?'这次经历前后':'从首条记录前到末条记录后';
 const line=span+'，'+name+'的'+key+(hidden||start===end?trend:'从 '+start+(end>start?' 升到 ':' 降到 ')+end)+'。';
 let highlight='',strong=peak,dim=axis;
 if(!peak.delta[dim]){
  for(const h of rows)for(let i=0;i<psycheKeys.length;i++)if(Math.abs(h.delta[i])>Math.abs(strong.delta[dim])){dim=i;strong=h}
 }
 if(strong.delta[dim]){
  const delta=strong.delta[dim],place=esc(trim(tideTitle(strong),24));
  const when=rows.length===1?'':dim===axis?'其中，'+key+'变化最大的一次是':'起伏最明显的一次是';
  highlight=when+'「'+place+'」'+(rows.length===1?'时，':'。当时，')+name+'感到'+esc(strong.feeling)+'，'+psycheKeys[dim]+(delta>0?'上升':'下降')+(hidden?'':' '+Math.abs(delta)+' 点')+'。'
 }
 const linked=rows.filter(x=>[x.l.a,x.l.b].includes(id)&&x.l.b&&!['pass','distort','missed'].includes(x.code));
 const partners=new Map();
 for(const {l} of linked){const peer=l.a===id?l.b:l.a;partners.set(peer,(partners.get(peer)||0)+1)}
 const main=[...partners].sort((a,b)=>b[1]-a[1])[0];
 const together=main&&main[1]>=2&&who(main[0])?name+'和'+esc(getLabel(main[0]))+'一起经历了 '+main[1]+' 件事。':'';
 const mixes=new Map();
 for(const h of rows)for(const q of tideMix(h.after)){
  if(q.i===axis||q.j===axis)mixes.set(q.name,(mixes.get(q.name)||0)+1)
 }
 const top=[...mixes].sort((a,b)=>b[1]-a[1])[0];
 const echo=top&&top[1]>1?'有 '+top[1]+' 次，'+name+'在事后感到「'+esc(top[0])+'」。':'';
 return `<div class="tideChartSummary"><h4>${I('feather',16)}这段时间的${name}</h4><p>${line}${highlight}${echo||together}</p></div>`
}
// Draw before and after each incident at its actual time. A chart consisting
// of a single timestamp uses the stored order to separate simultaneous beats.
// Never backfill an empty date interval with the present day's feelings.
function tideGraph(p,rows,s,now,selected){
 const hidden=hideFeelings(),axes=[s.axis,s.second].filter(i=>i>=0);
 const values=n=>hidden?Math.min(4,Math.floor(n/20))*25:n;
 const y=n=>100-values(n);
 const first=worldMinutes(rows[0].l),last=worldMinutes(rows.at(-1).l);
 const hasCurrent=now>last,finish=hasCurrent?now:last,same=finish===first;
 const pos=j=>same?100*(j+1)/rows.length:100*(worldMinutes(rows[j].l)-first)/(finish-first);
 const coord=n=>Number(n.toFixed(3));
 const x=j=>coord(pos(j));
 const where=rows.indexOf(selected),marker=x(where);
 // Preserve peaks and endpoints when a single year contains thousands of
 // interactions. Every incident remains individually accessible in the list.
 const slots=new Map(),points=new Set([0,where,rows.length-1]);
 for(let j=0;j<rows.length;j++){
  const k=Math.round(pos(j)*3);
  if(!slots.has(k))slots.set(k,[j,j,j,j,j,j]);
  const group=slots.get(k);
  group[1]=j;
  axes.forEach((axis,t)=>{
   const index=2+t*2;
   if(rows[j].after[axis]<rows[group[index]].after[axis])group[index]=j;
   if(rows[j].after[axis]>rows[group[index+1]].after[axis])group[index+1]=j
  })
 }
 for(const group of slots.values())for(const i of group)points.add(i);
 const keep=[...points].sort((a,b)=>a-b);
 const layers=axes.map((axis,i)=>{
  const init=y(tidePre(rows[0],axis));
  let path='M0 '+init;
  for(const j of keep){
   const before=y(tidePre(rows[j],axis)),after=y(rows[j].after[axis]),at=x(j);
   if(!same)path+=' L'+at+' '+before;
   path+=' L'+at+' '+after
  }
  const span=hasCurrent?`<path class="tideRecovery" d="M${x(rows.length-1)} ${y(rows.at(-1).after[axis])} L100 ${y(p.mind[axis])}"/>`:'';
  return `<g style="color:${psycheColors[axis]}">${!i?`<path class="tideFill" d="${path} L${x(rows.length-1)} 100 H0 Z"/>`:''}<path class="tideLine" d="${path}"/>${span}</g>`
 }).reverse().join('');
 // Group overlapping click targets, always retaining the selected point.
 const marks=new Map();
 for(let j=0;j<rows.length;j++){
  const bucket=Math.round(pos(j)/8),prior=marks.get(bucket);
  if(prior==null||j===where||prior!==where&&Math.abs(rows[j].delta[s.axis])>=Math.abs(rows[prior].delta[s.axis]))marks.set(bucket,j)
 }
 const handles=Array.from(marks.values()).map(j=>{
  const h=rows[j],title=esc(atMinute(worldMinutes(h.l))+' · '+trim(tideTitle(h),25));
  return `<button type="button" class="tideDot" data-act="tidePick" data-id="${esc(h.l.id)}" aria-pressed="${j===where}" title="${title}" aria-label="查看${title}" style="left:${x(j)}%;top:${y(h.after[s.axis])}%"></button>`
 }).join('');
 const live=hasCurrent?axes.map(i=>`<i class="tideNow" style="top:${y(p.mind[i])}%;color:${psycheColors[i]}"></i>`).join(''):'';
 const label=m=>{
  if(Math.floor(first/1440)===Math.floor(finish/1440))return atMinute(m).slice(-5);
  const [a,b,d]=[first,finish,m].map(n=>dateAt(Math.floor(n/1440)));
  return (a.year===b.year?'':d.year+'年')+d.month+'月'+d.day+'日'
 };
 const start=same?'事前':label(first),stop=same?'事后':(hasCurrent?'此刻 · ':'')+label(finish);
 return `<div class="tideFrame" style="--t-ink:${psycheColors[s.axis]}">
 <div class="tidePlot">
 ${[0,25,50,75,100].map(v=>`<div class="tideGrid" style="top:${100-v}%"><span>${hidden?moodLevel(v):v}</span></div>`).join('')}
 <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${layers}</svg>
 <div class="tideV" style="left:${marker}%"></div>${live}${handles}</div>
 <div class="tideLimits"><span>${start}</span><span>${same?(rows.length===1?atMinute(first):'同一时刻 · 依次发生'):''}</span><span>${stop}</span></div></div>
 <div class="tideLegend" aria-live="polite"><small>选中时刻</small>${axes.map(i=>`<span style="--t-ink:${psycheColors[i]}">${psycheKeys[i]} ${tideReading(selected.after[i])}</span>`).join('')}${hasCurrent?'<small>虚线连到此刻，含自然平复</small>':''}</div>
 <p class="tideHint">点选转折或从下方逐条回看。${same?'同一时刻的经历按记录顺序排列。':'相邻记录之间的连线仅示意走势。'}</p>`
}

function tideMoment(r,id,s,rows,selected){
 const index=rows.indexOf(selected),l=selected.l;
 const timeCounts=new Map(),timeRank=new Map();
 for(const h of rows){
  const key=worldMinutes(h.l),rank=1+(timeCounts.get(key)||0);
  timeCounts.set(key,rank);timeRank.set(h,rank)
 }
 const steps=rows.map(h=>{
  const at=worldMinutes(h.l),count=timeCounts.get(at);
  return opt(h.l.id,atMinute(at)+(count>1?' · 同刻 '+timeRank.get(h)+'/'+count:'')+' · '+trim(tideTitle(h),28),l.id)
 }).join('');
 // Render the OC's version of the incident, including their mistaken
 // interpretation. A listener never learns a hidden title or full account.
 const memory=mindOf(r,id).history.find(v=>v.event.id===l.id);
 const detail=memory&&personalVersion(memory,id);
 const place=(l.ear===id?l.earPlace:l.place)||'';
 const arrow=(step,text,icon)=>ib(text,'tidePick',icon,rows[index+step].l.id);
 const changes=[s.axis,s.second].filter(i=>i>=0).map(i=>`<span style="--t-ink:${psycheColors[i]}">${psycheKeys[i]} ${tideReading(tidePre(selected,i))} → ${tideReading(selected.after[i])}</span>`).join('');
 return `<section class="tideMoment"><div class="tideWalk">
 ${index?arrow(-1,'前一条','back'):'<button type="button" class="iconbtn" disabled aria-label="前一条">'+I('back',18)+'</button>'}
 <select data-change="tideMoment" aria-label="选择一件经历">${steps}</select>
 ${index+1<rows.length?arrow(1,'后一条','next'):'<button type="button" class="iconbtn" disabled aria-label="后一条">'+I('next',18)+'</button>'}</div>
 <article><small>${esc([detail?.mode,place].filter(Boolean).join(' · '))}${detail?.mode||place?'　':''}第 ${index+1} / ${rows.length} 则</small>
 <div class="tideHeading"><h4>${esc(detail?.title||tideTitle(selected))}</h4>${btn('回看心声','tideVoice','thought','link',l.id)}</div>
 <div class="tideShift">${changes}</div>
 ${detail?.body?'<p>'+esc(detail.body)+'</p>':''}
 <blockquote>${esc(selected.thought)}</blockquote></article></section>`
}
function renderChart(r,id,p){
 if(!isAuthor()||!r||!who(id)||!p)return '';
 const s=tideState(r,id);
 const [from,to]=tideRange(r,s);
 const rows=p.history.filter(row=>{const m=worldMinutes(row.l);return m>=from&&m<=to});
 const peak=tidePeak(rows,s.axis),selected=rows.find(v=>v.l.id===s.selected)||peak;
 s.selected=selected?.l.id||'';
 const periods=tidePresets.map(([key,label])=>btn(label,'tideSpan','','',key,'aria-pressed="'+(key===s.period)+'"'+(key==='custom'?' aria-label="自定义日期"':''))).join('');
 const toNow=to===worldMinutes(r);
 const caption=rows.length?'共 '+rows.length+' 则心声':'暂无心声';
 const dates=atMinute(from)+' 至 '+atMinute(to);
 const prior=p.history.findLast(row=>worldMinutes(row.l)<from);
 const otherTime=prior?'上次记录于 '+atMinute(worldMinutes(prior.l))+'。':'';
 const blank=`<div class="tideBlank">${I('feather',23)}<h4>这段时间没有新的心声</h4>
 <p>${p.history.length?otherTime+'试试调整日期，或切换到「全部」查看过往。':'在自由空间推进时间，等'+esc(getLabel(id))+'经历一些事后再来看看。'}</p>
 ${toNow?`<p>此刻的${psycheKeys[s.axis]}为 ${tideReading(p.mind[s.axis])}。${prior?'时间会影响心情，期间没有新的事件记录。':''}</p>`:''}</div>`;
 const graph=rows.length?tideGraph(p,rows,s,toNow?to:-1,selected)+tideMoment(r,id,s,rows,selected)+tideChartSummary(id,rows,s.axis,peak):blank;
 return `<section id="tideChart" class="tideChart" aria-label="情绪回顾">
 <div class="tideHeading"><h3>${I('rise',17)}心境走势</h3><small>${caption}</small></div>
 <div class="tideSpans" role="group" aria-label="回顾时段">${periods}</div>
 ${s.period==='custom'?tideCustom(s,r):''}
 <div class="tideDates">${dates}</div>
 <div class="tideAxes">${tideSelect(s,false)}${tideSelect(s,true)}</div>
 ${graph}</section>`
}
function changeTide(update){
 if(!isAuthor()||journal?.tab!=='回顾')return;
 const {r,id}=journal,s=tideState(r,id),panel=$('#tideChart',modal);
 if(!panel||!who(id)||!r||update(s,r)===false)return;
 const active=document.activeElement;
 const selector=active?.dataset.change==='tideAxis'?'[data-key="'+active.dataset.key+'"]':
  active?.dataset.change==='tideMoment'?'[data-change="tideMoment"]':
  active?.dataset.act==='tideSpan'?'.tideSpans [aria-pressed="true"]':
  active?.dataset.act==='tideDates'?'[data-act="tideDates"]':
  active?.classList.contains('tideDot')?'.tideDot[aria-pressed="true"]':
  active?.closest('.tideWalk')?'.tideWalk [aria-label="'+active.getAttribute('aria-label')+'"]':'';
 panel.outerHTML=renderChart(r,id,psyche(r,id));
 if(selector)$('#tideChart '+selector,modal)?.focus({preventScroll:true})
}
actions.tideSpan=key=>changeTide(s=>{
 if(!tidePresets.some(p=>p[0]===key))return false;
 s.period=key;s.selected=''
});
changes.tideAxis=el=>changeTide(s=>{
 const i=Number(el.value);
 if(!Number.isInteger(i)||i>=psycheKeys.length||i<(el.dataset.key==='axis'?0:-1))return false;
 if(el.dataset.key==='axis'){
  if(s.second===i)s.second=s.axis;
  s.axis=i;s.selected=''
 }else if(i!==s.axis)s.second=i
});
actions.tidePick=eventId=>changeTide(s=>{s.selected=eventId});
changes.tideMoment=el=>actions.tidePick(el.value);
actions.tideVoice=eventId=>{
 if(!isAuthor()||journal?.tab!=='回顾'||!psyche(journal.r,journal.id)?.history.some(h=>h.l.id===eventId))return;
 journal.cursor=eventId;journal.tab='心声';showNotebook()
};
actions.tideDates=()=>changeTide((s,r)=>{
 const read=side=>dayOf(...['year','month','day'].map(k=>$('[data-ymd="'+side+'-'+k+'"]',modal).valueAsNumber));
 const from=read('a'),to=read('b');
 let warning='';
 if(from===null||to===null)warning='请按世界历法填写有效的年、月、日';
 else if(from>to)warning='开始日期不能晚于结束日期';
 else if(from<0||to>roomDay(r))warning='请选择世界开篇至今天之间的日期';
 if(warning){toast(warning);return false}
 s.from=from;s.to=to;s.selected=''
});

return renderChart
})();
