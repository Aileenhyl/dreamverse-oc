'use strict';
// Age stays linked to this space's clock. Never mutate the base profile as days pass.
const ageModes={
 '自然成长':'每逢生日，实际年龄和外貌年龄都长一岁。',
 '缓慢成长':'每逢生日，实际年龄长一岁。外貌年龄按设定的年数增长。',
 '永恒生命':'每逢生日，实际年龄长一岁，外貌保持不变。',
 '年龄冻结':'仍然可以庆祝生日，实际年龄和外貌年龄都保持不变。'
};
const birthScopes=['公开','部分人知道','保密'];
const ageModeOf=c=>Object.hasOwn(ageModes,c.ageMode)?c.ageMode:'自然成长';
const ageDigits=(s,min=0,max=9999999)=>/^-?\d{1,8}$/.test(s)&&+s>=min&&+s<=max;
const ageValue=v=>{const m=String(v??'').trim().match(/^(\d{1,8})\s*(?:周?岁)?$/);return m?+m[1]:null};
const ageIsSet=v=>v!==undefined&&v!==null&&v!=='';
const birthSet=c=>!!(c?.birthMonth&&c?.birthDay);
const birthdayPublic=c=>birthSet(c)&&c.birthPrivacy==='公开';
const birthdayKnownDate=c=>birthSet(c)?+c.birthMonth+' 月 '+ +c.birthDay+' 日':'';
const validMonthDay=(m,d,o=w)=>ageDigits(m,1,24)&&ageDigits(d,1,monthDays(2000,+m,o));
const ageDay=(y,m,d,o=w)=>dayOf(y,+m,Math.min(+d,monthDays(y,+m,o)),o);
function birthdayAt(c,date){
 return birthSet(c)&&date.month===+c.birthMonth&&date.day===Math.min(+c.birthDay,monthDays(date.year,date.month))
}
function nextBirthday(c,from=0){
 if(!birthSet(c)||!validMonthDay(c.birthMonth,c.birthDay))return null;
 const yr=dateAt(from).year,t=ageDay(yr,c.birthMonth,c.birthDay);
 return t>=from?t:ageDay(yr+1,c.birthMonth,c.birthDay)
}
function ageNumbers(c,r){
 const start=worldCal(),now=r?roomDay(r):0,today=dateAt(now);
 const sinceStart=year=>ageDay(year,c.birthMonth,c.birthDay);
 const dated=birthSet(c)&&validMonthDay(c.birthMonth,c.birthDay);
 const prior=dated&&sinceStart(start.year)>0?1:0;
 const elapsed=dated?Math.max(0,today.year-start.year+prior-(sinceStart(today.year)>now?1:0)):0;
 const base=ageIsSet(c.birthYear)?Math.max(0,start.year-Number(c.birthYear)-prior):ageValue(c.age);
 const face=ageValue(c.appearanceAge)??base,mode=ageModeOf(c);
 const turns=mode==='自然成长'?elapsed:mode==='缓慢成长'?Math.floor(elapsed/(Number(c.birthRate)||10)):0;
 return {actual:base===null?null:base+(mode==='年龄冻结'?0:elapsed),appearance:face===null?null:face+turns}
}
function ageText(c,r){
 const n=ageNumbers(c,r).actual;return n===null?String(c.age??''):n+' 岁'
}
function pastLife(c){
 try{const rows=JSON.parse(c.preLife||'[]');return Array.isArray(rows)?rows:null}catch{return null}
}
const birthMistakes=c=>(c.birthErrors||'').split(',').filter(Boolean).map(x=>x.split(':'));
const birthGuests=c=>(c.birthList||'').split(',').filter(Boolean);
function seedBirthdays(o){
 const chars=o.chars||[],coast=o.theme==='modern',owner=chars[coast?1:0],friend=chars[coast?0:1];
 if(!owner||!friend||!chars[2]||birthSet(owner))return o;
 const soon=dateAt(2,o),early=dateAt(1,o),past=dateAt(-12,o);
 const line=coast?'第一次独自爬上旧灯塔，修好了停摆的灯。':o.theme==='eastern'?'把第一幅完成的山水长卷收进画匣。':'第一次独自在观星台值夜，记下了三颗流星的声音。';
 Object.assign(owner,{birthMonth:String(soon.month),birthDay:String(soon.day),birthPrivacy:'部分人知道',birthList:friend.id,
  birthErrors:chars[2].id+':'+early.month+':'+early.day,preLife:JSON.stringify([[String(past.year),String(past.month),String(past.day),line]])});
 for(let i=0;i<chars.length;i++){
  const c=chars[i];if(c===owner||birthSet(c))continue;
  const d=dateAt(5+i*12,o);
  Object.assign(c,{birthMonth:String(d.month),birthDay:String(d.day),birthPrivacy:i===chars.length-1?'保密':'公开'});
  if(c.age==='三百余岁')Object.assign(c,{ageMode:'缓慢成长',birthRate:'20',appearanceAge:'24'})
 }
 return o
}
function validAge(c,id,o){
 for(const k of ['ageMode','birthYear','birthMonth','birthDay','birthPrivacy','birthList','birthErrors','birthRate','appearanceAge','lifespan','preLife']){
  if(k in c&&typeof c[k]!=='string')return false
 }
 if(('ageMode' in c&&!Object.hasOwn(ageModes,c.ageMode))||('birthPrivacy' in c&&!birthScopes.includes(c.birthPrivacy)))return false;
 if(c.birthYear&&!ageDigits(c.birthYear,-999999,999999)||!!c.birthMonth!==!!c.birthDay||c.birthDay&&(!ageDigits(c.birthDay,1,60)||!ageDigits(c.birthMonth,1,24)))return false;
 if(c.appearanceAge&&!ageDigits(c.appearanceAge)||c.birthRate&&!ageDigits(c.birthRate,1,999999)||c.lifespan?.length>42)return false;
 if(c.birthList?.length>1000000||c.birthErrors?.length>1000000||c.preLife?.length>80000)return false;
 const seen=new Set([c.id]);
 const check=p=>{if(!id(p)||seen.has(p)||o&&!o.chars.some(q=>q?.id===p))return false;seen.add(p);return true};
 if(c.birthList&&(!birthSet(c)||c.birthPrivacy!=='部分人知道'||!c.birthList.split(',').every(check)))return false;
 if(c.birthErrors&&(!birthSet(c)||!c.birthPrivacy||c.birthPrivacy==='保密'||!c.birthErrors.split(',').every(s=>{
  const [p,m,d,...rest]=s.split(':');return !rest.length&&check(p)&&ageDigits(m,1,24)&&ageDigits(d,1,60)&&(+m!==+c.birthMonth||+d!==+c.birthDay)
 })))return false;
 const rows=pastLife(c);
 if(!rows||rows.length>50||!rows.every(row=>Array.isArray(row)&&row.length===4&&row.every(s=>typeof s==='string')&&ageDigits(row[0],-999999,999999)&&ageDigits(row[1],1,24)&&ageDigits(row[2],1,60)&&!!row[3].trim()&&row[3].length<=240))return false;
 return !o||!birthSet(c)&&!c.birthYear&&!rows.length||!calDateConflict({chars:[c]},worldCal(o))
}
function forgetAge(cid){
 for(const c of w.chars){
  if(c.birthList)c.birthList=birthGuests(c).filter(x=>x!==cid).join(',');
  if(c.birthErrors)c.birthErrors=birthMistakes(c).filter(([x])=>x!==cid).map(row=>row.join(':')).join(',')
 }
}

function agePastRow(row=[],k=uid()){
 const t={};['Y','M','D','T'].forEach((a,i)=>t['agePast'+a+'_'+k]=row[i]||'');
 return `<div class="age-past"><div class="age-grid">${field('纪年','agePastY_'+k,t,'年',0,7)}${field('月','agePastM_'+k,t,'月',0,2,'inputmode="numeric"')}${field('日','agePastD_'+k,t,'日',0,2,'inputmode="numeric"')}${ib('移除经历','ageRemovePast','trash')}</div>${field('这一天发生了什么','agePastT_'+k,t,'例如，第一次独自出海',2,240)}</div>`
}
function ageSettings(c){
 const mode=ageModeOf(c),privacy=c.birthPrivacy||'公开',others=w.chars.filter(p=>p.id!==c.id);
 const wrong=birthMistakes(c),aware=new Set(birthGuests(c));
 const rows=others.map(p=>{
  const [_,m,d]=wrong.find(([v])=>v===p.id)||[],k=p.id,s=m?'记错了':aware.has(k)?'知道':'默认';
  return `<div class="age-guest"><label class="field"><span>${esc(p.name)}</span><select name="ageGuest_${esc(k)}" data-change="birthGuest">${opt('默认',privacy==='公开'?'知道':'不知道',s)}<option value="知道" ${privacy==='公开'?'hidden':''} ${s==='知道'?'selected':''}>知道</option>${opt('记错了','记错了',s)}</select></label>
  <div class="age-wrong" ${m?'':'hidden'}>${field('记成几月','ageMisMonth_'+k,{['ageMisMonth_'+k]:m},'月',0,2,'inputmode="numeric"')}${field('几日','ageMisDay_'+k,{['ageMisDay_'+k]:d},'日',0,2,'inputmode="numeric"')}</div></div>`
 }).join('');
 return `<details class="age-set"><summary>年龄与生日 · 人生经历</summary>
 <div class="age-grid">${field('出生年份','birthYear',c,'年份可留空',0,7)}${field('生日月份','birthMonth',c,'月',0,2,'inputmode="numeric"')}${field('日期','birthDay',c,'日',0,2,'inputmode="numeric"')}</div>
 <p class="age-hint">开篇于${esc(dateLabel(0))}。填写年份后按出生日期推算起始年龄。只填月日也能庆祝生日，未设月日时年龄保持不变。</p>
 <div class="two"><label class="field"><span>年龄变化</span><select name="ageMode" data-change="ageMode">${opts(Object.keys(ageModes),mode)}</select></label>${field('外貌年龄','appearanceAge',c,'默认同起始年龄',0,7,'inputmode="numeric"')}</div>
 <p class="age-hint" id="ageRule">${ageModes[mode]}</p>
 <div id="agePace" ${mode==='缓慢成长'?'':'hidden'}>${field('外貌每长一岁需要几年','birthRate',{birthRate:c.birthRate||'10'},'10',0,6,'inputmode="numeric"')}</div>
 ${field('寿命设定（仅作记录）','lifespan',c,'例如，寿命约八百岁、永生',0,42)}
 <label class="field"><span>谁知道生日</span><select name="birthPrivacy" data-change="birthPrivacy">${opts(birthScopes,privacy)}</select></label>
 ${others.length?`<details class="age-awareness" ${privacy==='保密'?'hidden':''}><summary>逐人设置 · 谁记错了生日</summary>
 <p class="age-hint">这里设定故事开始时的记忆。当面弄清日期后，只有亲耳听到的人会在这个空间里改正。</p>${rows}</details>`:''}
 <div class="age-history"><b>开篇前的经历</b><span>按这个世界的历法填写，最多 50 条</span>
 <div id="agePastRows">${(pastLife(c)||[]).map(row=>agePastRow(row)).join('')}</div>
 ${btn('添加经历','ageAddPast','plus','btn soft')}</div></details>`
}
actions.ageAddPast=()=>{
 const list=$('#agePastRows',modal);
 if(!list||list.children.length>=50)return toast('最多可记录 50 条开篇前的经历');
 list.insertAdjacentHTML('beforeend',agePastRow());$('input',list.lastElementChild).focus()
};
actions.ageRemovePast=(_,el)=>el.closest('.age-past')?.remove();
changes.ageMode=el=>{
 $('#ageRule',modal).textContent=ageModes[el.value];$('#agePace',modal).hidden=el.value!=='缓慢成长'
};
changes.birthGuest=el=>$('.age-wrong',el.closest('.age-guest')).hidden=el.value!=='记错了';
changes.birthPrivacy=el=>{
 const root=$('.age-awareness',modal);if(!root)return;
 const pub=el.value==='公开';root.hidden=el.value==='保密';
 for(const select of $$('select',root)){
  select.options[0].textContent=pub?'知道':'不知道';select.options[1].hidden=pub;
  if(pub&&select.value==='知道')select.value='默认'
 }
 if(el.value==='部分人知道')root.open=true
};
function readAgeFields(c,fields){
 if(!('ageMode' in fields))return true;
 function problem(msg,key){
  const el=$('[name="'+key+'"]',modal);
  if(el?.focus){
   for(let p=el.parentElement;p&&p!==modal;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
   el.focus()
  }
  toast(msg);return false
 }
 const y=fields.birthYear,m=fields.birthMonth,d=fields.birthDay,cal=worldCal();
 if(y&&!ageDigits(y,-999999,999999))return problem('出生年份应为整数，范围为 −999999 到 999999','birthYear');
 if(y&&+y>cal.year)return problem('出生年份不能晚于故事开篇','birthYear');
 if((m||d)&&!validMonthDay(m,d))return problem('请按本世界的历法填写有效的生日月日','birthMonth');
 if(y&&m){
  const n=dayOf(+y,+m,+d);
  if(n===null||n>0)return problem(n===null?'出生年份里没有这一天':'出生日期不能晚于故事开篇','birthDay')
 }
 if(fields.appearanceAge&&!ageDigits(fields.appearanceAge))return problem('外貌年龄请填非负整数','appearanceAge');
 if(fields.ageMode==='缓慢成长'){
  if(!ageDigits(fields.birthRate,1,999999))return problem('请填写大于零的成长年数','birthRate')
 }else fields.birthRate='';
 const known=[],wrong=[],rows=[];
 if(m&&fields.birthPrivacy!=='保密')for(const p of w.chars){
  if(p.id===c.id)continue;
  const id=p.id,s=fields['ageGuest_'+id];
  if(s==='知道'&&fields.birthPrivacy==='部分人知道')known.push(id);
  if(s==='记错了'){
   const a=fields['ageMisMonth_'+id],b=fields['ageMisDay_'+id];
   if(!validMonthDay(a,b)||+a===+m&&+b===+d)return problem(p.name+' 记错的日期应有效且与生日不同','ageMisMonth_'+id);
   wrong.push(id+':'+ +a+':'+ +b)
  }
 }
 for(const key of Object.keys(fields).filter(k=>k.startsWith('agePastY_'))){
  const token=key.slice(9),row=['Y','M','D','T'].map(f=>fields['agePast'+f+'_'+token]||'');
  if(!row.some(Boolean))continue;
  const [year,month,day,line]=row,n=dayOf(+year,+month,+day);
  if(!ageDigits(year,-999999,999999)||!validMonthDay(month,day)||n===null||n>=0)return problem('请为这段经历填写开篇之前的有效日期',key);
  if(y&&n<dayOf(+y,+(m||1),+(d||1)))return problem('经历不能早于角色出生',key);
  if(!line||line.length>240)return problem('请在 240 字内写下这段经历','agePastT_'+token);
  rows.push(row)
 }
 if(rows.length>50)return problem('开篇前的经历最多 50 条','birthYear');
 for(const key in fields)if(/^age(?:Guest|MisMonth|MisDay|Past[YMDT])_/.test(key))delete fields[key];
 Object.assign(fields,{birthList:known.join(','),birthErrors:wrong.join(','),preLife:rows.length?JSON.stringify(rows):''});
 if(y)fields.age=String(ageNumbers(fields).actual);
 return true
}

// The log is newest first. Index appended events once and keep the projections
// transient. Backups, rewinds and copies always derive their own history.
const ageBooks=new WeakMap(),agePairKey=(a,b)=>a<b?a+':'+b:b+':'+a;
function ageIndex(r){
 const log=r.log,cal=worldCal();let book=ageBooks.get(r);
 if(!book||book.log!==log||book.cal!==cal||book.size>log.length||book.size&&book.head!==log[log.length-book.size]){
  book={log,cal,size:0,learned:new Map(),pairs:new Map(),marks:new Map(),auto:new Map()};
  ageBooks.set(r,book)
 }
 for(let i=log.length-book.size-1;i>=0;i--){
  const l=log[i],day=roomDay(l);
  if((l.yearKind==='early'||l.yearKind==='birthday')&&l.yearKey===l.b&&l.a){
   const key=l.b+':'+l.a;
   if(!book.learned.has(key))book.learned.set(key,day)
  }
  let pair,name='';
  if(l.a&&l.b&&l.a!==l.b){
   const key=agePairKey(l.a,l.b);
   pair=book.pairs.get(key);
   if(!pair){
    pair={first:null,last:null,turns:[],seen:new Set()};
    book.pairs.set(key,pair)
   }
  }
  if(pair&&l.stage!=='missed'&&!l.awayPlace){
   if(pair.first===null)pair.first=pair.last=day;
   const labels=[];
   const add=(label)=>{if(!pair.seen.has(label)){pair.seen.add(label);labels.push(label)}};
   add('初次相遇');
   if(!l.yearKind){
    if(l.tag==='conflict')add('第一次争执');
    if(l.kind==='confide')add('第一次托付秘密');
    if(l.kind==='aid'||l.tag==='care'&&l.outcome!=='cold')add('第一次照顾彼此');
    if(l.stage==='vow')add('第一次约定');
    if(l.stage==='kept')add('第一次赴约');
    if(l.stage==='mended'||l.kind==='correct'&&l.wasWrong)add('第一次和解');
    if(day-pair.last>=30)add('久别重逢');
    if(l.manual&&!l.arc&&!l.kind){
     const text=l.summary||l.title||'';
     if(/成为了?(?:好|挚|朋)友|结为好友/.test(text))add('成为朋友');
     if(/(?:向|对).{1,20}(?:告白|表白)了|鼓起勇气表白/.test(text))add('第一次告白');
     if(/确定了?(?:恋爱)?关系|正式在一起|成为了?(?:伴侣|恋人)/.test(text))add('确定关系');
     if(/告别了|分别了|挥手道别/.test(text))add('第一次分别');
     if(/久别重逢|再次相遇/.test(text))add('久别重逢')
    }
   }
   pair.last=day;name=labels.join(' · ');
   if(name)book.auto.set(l.id,name)
  }
  if(l.yearPin===true||name&&l.yearPin!==false){
   const stamp=dateAt(day),entry={l,stamp,name:name||l.title||'共同纪念日'};
   book.marks.set(l.id,entry);if(pair)pair.turns.push(entry)
  }
 }
 book.head=log[0];book.size=log.length;return book
}
function birthdayStatus(r,c,viewer,day){
 if(!birthSet(c)||!viewer)return '';
 if(viewer===c.id)return 'right';
 if(c.birthPrivacy==='保密')return '';
 const learned=r&&ageIndex(r).learned.get(c.id+':'+viewer);
 if(typeof learned==='number'&&learned<=day)return 'right';
 const mistake=birthMistakes(c).find(([id])=>id===viewer);
 if(mistake)return {birthMonth:mistake[1],birthDay:mistake[2]};
 return birthdayPublic(c)||c.birthPrivacy==='部分人知道'&&birthGuests(c).includes(viewer)?'right':''
}
function birthdayKnown(r,ownerId,viewerId,dayIndex=r?roomDay(r):0){
 return birthdayStatus(r,who(ownerId),viewerId,dayIndex)==='right'
}
function birthdayBelief(r,ownerId,viewerId,dayIndex){
 const c=who(ownerId),known=birthdayStatus(r,c,viewerId,dayIndex);
 if(!known)return '';
 const right=known==='right';
 return birthdayAt(right?c:known,dateAt(dayIndex))?(right?'right':'wrong'):''
}
function birthdaysOn(r,dayIndex){
 const date=dateAt(dayIndex);
 return r.cast.map(who).filter(c=>birthdayAt(c,date))
}
function birthdaysBelievedOn(r,viewerId,dayIndex){
 return r.cast.map(who).filter(c=>c&&birthdayBelief(r,c.id,viewerId,dayIndex))
}
function anniversariesOn(r,dayIndex){
 const date=dateAt(dayIndex),due=[],last=monthDays(date.year,date.month);
 for(const {l,stamp,name} of ageIndex(r).marks.values()){
  const years=date.year-stamp.year;
  if(years>0&&date.month===stamp.month&&date.day===Math.min(last,stamp.day)){
   due.push({id:l.id,name,a:l.a,b:l.b||'',years,place:l.place||'',public:visibleScene(l)})
  }
 }
 return due
}
function yearPin(l,r){
 if(!isAuthor())return '';
 const marked=ageIndex(r).marks.has(l.id);
 return btn(marked?'取消纪念日':'设为纪念日','markYear',marked?'check':'star','link',l.id,'data-room="'+esc(r.id)+'" aria-pressed="'+marked+'"')
}
actions.markYear=(eventId,el)=>{
 if(!isAuthor())return;
 const r=w.spaces?.find(x=>x.id===el?.dataset.room)||activeRoom(),l=r?.log.find(x=>x.id===eventId);
 if(!l)return;
 l.yearPin=!ageIndex(r).marks.has(l.id);ageBooks.delete(r);
 if(typeof feastPlans!=='undefined')feastPlans.delete(r);
 save();
 for(const button of $$('[data-act="markYear"]'))if(button.dataset.id===l.id&&button.dataset.room===r.id)button.outerHTML=yearPin(l,r);
 toast(l.yearPin?'已设为每年纪念日':'已取消纪念日')
};
function yearEventButton(l,r,label,note=''){
 return `<button type="button" class="age-memory" data-act="calendarEvent" data-room="${esc(r.id)}" data-id="${esc(l.id)}"><span><small>${esc(dateLabel(roomDay(l)))}${l.place?' · '+esc(l.place):''}</small><strong>${esc(label)}</strong>${note?'<span>'+esc(note)+'</span>':''}</span>${I('next',16)}</button>`
}
function pairYears(r,a,b){
 if(!isAuthor()||!r)return '';
 const pair=ageIndex(r).pairs.get(agePairKey(a,b));if(!pair||pair.first===null&&!pair.turns.length)return '';
 const n=roomDay(r)-pair.first,today=dateAt(roomDay(r));
 const links=pair.turns.map(({l,stamp,name})=>{
  const day=ageDay(today.year,stamp.month,stamp.day);
  const when=day>roomDay(r)||day===roomDay(r)&&stamp.year<today.year?day:ageDay(today.year+1,stamp.month,stamp.day);
  return yearEventButton(l,r,name,(when===roomDay(r)?'今天是纪念日':'下次纪念日 · '+dateLabel(when))+' · '+l.title)
 }).join('');
 return `<details class="age-pair"><summary>${pair.first===null?'共同经历':'相识第 '+(n+1)+' 天'} · ${pair.turns.length} 个纪念日</summary>
 <p class="age-hint">从本空间第一次见面算起。点开日期可以回顾原来的场景。</p>
 ${links||'<p class="age-hint">在事件后续中，可以手动设定纪念日。</p>'}</details>`
}

function ageSummary(c,r){
 if(!isAuthor())return '';
 const now=r?roomDay(r):0,{actual,appearance}=ageNumbers(c,r),mode=ageModeOf(c);
 const marks=[mode+(mode==='缓慢成长'?' · 每 '+(c.birthRate||10)+' 年长一岁':''),actual===null?ageText(c,r):'实际 '+actual+' 岁',
  appearance===null?'':'外貌 '+appearance+' 岁',c.lifespan&&'寿命 '+c.lifespan];
 let birth='',people=[];
 if(birthSet(c)){
  const next=nextBirthday(c,now);
  birth=(c.birthYear?c.birthYear+' 年 ':'')+birthdayKnownDate(c)+' · '+(c.birthPrivacy||'保密')+(next===null?' · 请核对历法':next===now?' · 今天生日':' · 还有 '+(next-now)+' 天');
  for(const p of w.chars){
   if(p.id===c.id)continue;
   const status=birthdayStatus(r,c,p.id,now);
   if(!status)continue;
   if(status!=='right')people.push(p.name+' 记成了 '+birthdayKnownDate(status));
   else if(!birthdayPublic(c)||birthMistakes(c).some(([id])=>id===p.id))people.push(p.name+(birthMistakes(c).some(([id])=>id===p.id)?' 已改正':' 知道日期'))
  }
 }else if(c.birthYear)birth=c.birthYear+' 年出生';
 return `<section class="age-card"><div><b>年龄与生日</b>${btn('人生大事记','lifetime','book','link',c.id,'data-room="'+esc(r?.id)+'"')}</div>
 <p>${esc(marks.filter(Boolean).join(' · '))}</p>${birth?'<p>'+esc(birth)+'</p>':''}
 ${people.length?'<small>'+esc(people.join('，'))+'</small>':''}${r?'<small>按「'+esc(r.name)+'」的时间计算</small>':''}</section>`
}
function lifeRecords(c,r,limit=1000){
 const items=[];
 if(c.birthYear)items.push({day:dayOf(+c.birthYear,+(c.birthMonth||1),+(c.birthDay||1)),stamp:c.birthYear+' 年 '+birthdayKnownDate(c),label:'出生'});
 for(const [y,m,d,label] of pastLife(c)||[])items.push({day:dayOf(+y,+m,+d),stamp:y+' 年 '+m+' 月 '+d+' 日',label});
 if(r){
  const book=ageIndex(r);let events=0;
  for(const l of r.log){
   if(l.a!==c.id&&l.b!==c.id)continue;
   const mark=book.marks.get(l.id)?.name||book.auto.get(l.id);
   if(!mark&&!l.yearKind&&!importantBeat(l)&&!l.manual&&l.stage!=='set')continue;
   const companion=l.a===c.id?(who(l.b)?.name||l.nb):(who(l.a)?.name||l.na);
   items.push({day:roomDay(l),label:l.title,note:[companion&&'与'+companion,mark&&mark!==l.title?mark:''].filter(Boolean).join(' · '),l});
   if(++events>=limit)break
  }
  // Only project birthdays needed for this page, even in one-day years.
  if(birthSet(c)&&validMonthDay(c.birthMonth,c.birthDay)){
   const today=roomDay(r);
   for(let year=dateAt(today).year,n=0;n<limit;year--){
    const day=ageDay(year,c.birthMonth,c.birthDay);
    if(day<0)break;
    if(day>today||c.birthYear&&year===+c.birthYear)continue;
    const age=ageText(c,{time:day*24});
    items.push({day,label:'生日'+(age?' · '+age:''),stamp:dateLabel(day)});n++
   }
  }
 }
 return items.sort((a,b)=>b.day-a.day)
}
function displayLifetime(id,rid,offset=0){
 if(!isAuthor())return;
 const c=who(id);if(!c)return;
 const rooms=memoryRooms(id),r=rooms.find(x=>x.id===rid)||rooms.find(x=>x===activeRoom())||rooms[0];
 const pageSize=16,items=lifeRecords(c,r,offset+pageSize+1);
 const roomSelect=rooms.length>1?`<label class="field">选择空间<select data-change="ageRoom" data-id="${esc(id)}">${rooms.map(x=>opt(x.id,x.name,r.id)).join('')}</select></label>`:'';
 const heading=[r?.name,dateLabel(r?roomDay(r):0),ageText(c,r)].filter(Boolean).join(' · ');
 const rows=items.slice(offset,offset+pageSize).map(item=>item.l?yearEventButton(item.l,r,item.label,item.note):`<div class="age-memory"><span><small>${esc(item.stamp)}</small><strong>${esc(item.label)}</strong></span></div>`).join('');
 const nav=(n,label)=>btn(label,'ageMore','','btn',id,'data-room="'+esc(r?.id)+'" data-offset="'+n+'"');
 const back=btn('角色档案','char','user','btn soft',id);
 const foot=back+'<div class="spacer"></div>'+(offset?nav(offset-pageSize,'较近'): '')+(items.length>offset+pageSize?nav(offset+pageSize,'更早'):'');
 show(c.name+'的人生大事记',roomSelect+'<p class="age-hint">'+esc(heading)+'</p><div class="age-timeline">'+(rows||'<p class="sub">还没有重要经历。可以在角色档案里补写开篇前的经历，或在自由空间留下故事。</p>')+'</div>',foot,'medium')
}
actions.lifetime=(cid,el)=>displayLifetime(cid,el?.dataset.room);
changes.ageRoom=el=>displayLifetime(el.dataset.id,el.value);
actions.ageMore=(id,el)=>displayLifetime(id,el.dataset.room,Number(el.dataset.offset));
