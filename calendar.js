'use strict';
// Years and dates belong to the world. Never read the computer's time zone
// or change the monotonic hour counters in an existing room.
Object.assign(paths,{
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2M8 17h2"/>',
 calAhead:'<path d="m9 18 6-6-6-6"/>',
 calCake:'<path d="M3 20h18M5 20V10h14v10M5 14q2.5 3 5 0 2 3 4 0 2.5 3 5 0M8 10V7m4 3V5m4 5V7M12 2v.6M8 4v.5m8-.5v.5"/>'
});
const calPresets={
 modern:['现代公历','公元',2026,1,1,7,3,[31,28,31,30,31,30,31,31,30,31,30,31]],
 ancient:['古代架空历','承露',9,3,21,10,0,[30,29,30,29,30,29,30,29,30,29,30,29]],
 cultivation:['东方仙侠历','灵元历',106,3,1,10,0,Array(12).fill(30)],
 fantasy:['西方奇幻历','星历',312,3,17,7,4,Array(12).fill(30)],
 space:['星际纪元历','星际纪元',2312,1,1,6,0,Array(10).fill(36)],
 custom:['自定义历法','新历',1,1,1,7,0,Array(12).fill(30)]
};
const calFamilies={city:'现代都市',campus:'校园生活',east:'东方仙侠',fantasy:'西方奇幻',waste:'末日生存',future:'未来科技',palace:'古代宫廷',island:'海岛度假'};
// These are editable, fixed dates in the fictional world, not a lunar almanac.
const calLibrary={
 city:[
  ['元旦',1,1,1,'钟楼广场','在钟声里交换新年的第一个愿望'],
  ['春节',2,1,3,'花市','逛年集、贴春联，给故人捎一封问候'],
  ['情人节',2,14,1,'街角咖啡厅','将一枝花送给心里惦记的人'],
  ['中秋节',9,15,1,'旧楼天台','分一块月饼，给远方的亲友写信'],
  ['圣诞节',12,25,1,'深夜书店','交换从未拆封的礼物']
 ],
 campus:[
  ['开学日',9,1,1,'校园广场','在迎新板上写下这个学期的目标'],
  ['运动会',10,18,2,'操场','跑完最后一棒的人会收到全班的签名'],
  ['文化祭',4,12,2,'音乐教室','搭起临时舞台，排演共同创作的节目'],
  ['毕业典礼',6,24,1,'教学楼','在最后一排的黑板上互留祝福']
 ],
 east:[
  ['宗门大比',5,6,3,'演武场','同门轮番切磋，以剑会友'],
  ['开山大典',3,3,1,'问道台','新入门的弟子在石阶旁点一盏灯'],
  ['祭天盛典',9,9,1,'松涛涧','用灵叶封好心愿，交给山风'],
  ['秘境开启',7,12,3,'月下剑冢','结伴进入秘境，寻找不曾现世的剑铭','月光移过石门时，入口才会显现。']
 ],
 fantasy:[
  ['星落祭',3,20,3,'白塔城','向流星许愿，与同伴交换信物','流星最密的夜里，可以听见故人的声音。'],
  ['丰收祭',9,28,2,'浮光港','从港口带回第一筐果子，与陌生人分享'],
  ['冬夜祭',12,21,1,'月桂酒馆','点燃松枝，把祝福写在灯罩上'],
  ['魔法庆典',6,11,2,'星空观测台','把一段值得珍藏的回忆变成焰火'],
  ['王国庆典',5,3,1,'吟游剧场','歌者轮流讲述王国的旧事']
 ],
 waste:[
  ['灾变纪念日',11,7,1,'城郊哨塔','默读失去的名字，在塔前留下白色石子'],
  ['物资分配日',4,1,1,'补给站','按名册清点给养，预留一份给未归的同伴'],
  ['避难所成立日',8,13,1,'避难所前厅','在墙上画下这一年找回的家园']
 ],
 future:[
  ['建城纪念日',3,8,1,'空中花园','点亮一束代表故乡的光'],
  ['星际庆典',6,16,3,'环城枢纽','给另一颗星球送出一段讯息'],
  ['人工智能诞生日',9,21,1,'记忆档案馆','重听第一段合成的问候']
 ],
 palace:[
  ['上元节',1,15,1,'御花园','提灯夜游，猜出灯谜便能领一枚玉扣'],
  ['春猎',3,25,2,'丹墀','列队出发，用彩绳作同行的记号'],
  ['宫宴',8,15,1,'听戏楼','隔着一席丝竹，举杯祝愿团圆'],
  ['万寿节',10,6,1,'长乐宫','呈上亲手书写的贺词']
 ],
 island:[
  ['烟花大会',8,28,1,'贝壳海滩','在最后一朵烟花升空前，说出留在心里的话'],
  ['海洋祭',6,10,2,'潮汐广场','用贝壳装饰小船，迎接第一阵海风'],
  ['夏日音乐节',7,19,3,'海滨乐园','把写给某个人的歌唱给整个海岸听']
 ]
};
const calWeekNames=['一','二','三','四','五','六','日'];
const calMod=(n,d)=>((n%d)+d)%d;
const calLeap=y=>y%4===0&&(y%100!==0||y%400===0);
const calBaseYear=y=>{const n=y-1;return n*365+Math.floor(n/4)-Math.floor(n/100)+Math.floor(n/400)};
function calBuiltIn(family,idx){
 const [name,month,day,duration,place,tradition,rule='']=calLibrary[family][idx];
 return {id:'festival-'+family+'-'+idx,name,month,day,duration,place,tradition,rule,surprise:true}
}
function calBase(type){
 const [,name,year,month,day,week,firstWeek,lengths]=calPresets[type];
 return {calendarType:type,name,year,month,day,months:lengths.length,week,firstWeek,lengths:[...lengths],seasons:['春季','夏季','秋季','冬季'],seasonMonth:3,festivals:[]}
}
function calFamily(o){
 const k=(o.kind||'')+(o.name||'')+(o.era||'');
 if(/校园|学园|学府/.test(k))return 'campus';
 if(/海岸|海滨|度假|海岛/.test(k))return 'island';
 if(/末世|末日|废土/.test(k))return 'waste';
 if(/宫廷|古代|王朝|后宫|架空历史/.test(k))return 'palace';
 if(/仙侠|玄幻|修真|修仙/.test(k))return 'east';
 if(/未来|科幻|赛博|太空|星际/.test(k))return 'future';
 if(/现代|都市|当代/.test(k))return 'city';
 if(/奇幻|魔法|星历/.test(k))return 'fantasy';
 const defaults={eastern:'east',sky:'fantasy',cyber:'future'};
 return Object.hasOwn(defaults,o.theme)?defaults[o.theme]:'city'
}
function calAuto(o){
 const family=calFamily(o),era=String(o.era||'').trim();
 const c=calBase(({fantasy:'fantasy',future:'space',east:'cultivation',palace:'ancient'})[family]||'modern');
 const year=/^([^\d·]{0,16}?)\s*(-?\d{1,6})\s*年/.exec(era);
 if(year){c.name=year[1].trim()||c.name;c.year=Number(year[2])}
 else if(era.includes('承露九年')){c.name='承露';c.year=9;c.month=4;c.day=21}
 if(era.includes('八月末')){c.month=8;c.day=25}
 const md=/(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日)?/.exec(era);
 if(md&&+md[1]>=1&&+md[1]<=c.months){c.month=+md[1];c.day=+md[2]||1}
 c.day=Math.min(c.day,calLength(c,c.year,c.month));
 if(c.calendarType==='modern')c.firstWeek=calMod(calSerial(c,c.year,c.month,c.day),7);
 c.festivals=calLibrary[family].map((_,i)=>calBuiltIn(family,i)).filter(f=>calFeastFits(c,f));
 return c
}
const calLegacyCache=new WeakMap();
function worldCal(o=w){
 if(o?.calendar)return o.calendar;
 if(!o||typeof o!=='object')return calBase('modern');
 const sig=[o.era,o.theme,o.kind,o.name].join('|');
 let cached=calLegacyCache.get(o);
 if(!cached||cached.sig!==sig){cached={sig,value:calAuto(o)};calLegacyCache.set(o,cached)}
 return cached.value
}
function calLength(c,y,m){
 if(!Number.isInteger(m)||m<1||m>c.months)return 0;
 return c.calendarType==='modern'&&m===2&&calLeap(y)?29:c.lengths[m-1]
}
const monthDays=(year,month,o=w)=>calLength(worldCal(o),year,month);
const calYearSpan=c=>c.lengths.reduce((n,m)=>n+m,0);
function calSerial(c,y,m,d){
 let n=c.calendarType==='modern'?calBaseYear(y):(y-1)*calYearSpan(c);
 for(let k=1;k<m;k++)n+=calLength(c,y,k);
 return n+d-1
}
function dayOf(year,month,day,o=w){
 const c=worldCal(o);
 if(![year,month,day].every(Number.isSafeInteger)||day<1||day>calLength(c,year,month))return null;
 const n=calSerial(c,year,month,day)-calSerial(c,c.year,c.month,c.day);
 return Number.isSafeInteger(n)?n:null
}
function dateAt(dayIndex,o=w){
 const c=worldCal(o),delta=Number.isSafeInteger(dayIndex)?dayIndex:0;
 const base=calSerial(c,c.year,c.month,c.day);
 const serial=base+delta,greg=c.calendarType==='modern',period=calYearSpan(c);
 let year=Math.floor(serial/(greg?365.2425:period))+1;
 if(greg){if(calBaseYear(year)>serial)year--;else if(calBaseYear(year+1)<=serial)year++}
 let rest=serial-(greg?calBaseYear(year):(year-1)*period),month=1;
 while(month<c.months&&rest>=calLength(c,year,month)){rest-=calLength(c,year,month);month++}
 const day=rest+1,weekIndex=calMod((greg?base:c.firstWeek)+delta,c.week);
 const weekday=c.week===7?'星期'+calWeekNames[weekIndex]:'周序 '+(weekIndex+1);
 // Split the year into seasons by month when possible, otherwise use days.
 const phase=calMod(month-c.seasonMonth,c.months)+(day-1)/calLength(c,year,month);
 const seasonIndex=Math.min(c.seasons.length-1,Math.floor(phase*c.seasons.length/c.months));
 return {year,month,day,weekday,season:c.seasons[seasonIndex],weekIndex,seasonIndex}
}
function dateLabel(dayIndex,o=w){
 const {year,month,day}=dateAt(dayIndex,o);
 return worldCal(o).name+' '+year+' 年 '+month+' 月 '+day+' 日'
}
function festivalsOn(dayIndex,o=w){
 const c=worldCal(o),year=dateAt(dayIndex,o).year;
 return c.festivals.filter(f=>{
  let start=dayOf(year,f.month,Math.min(f.day,calLength(c,year,f.month)),o);
  if(start>dayIndex)start=dayOf(year-1,f.month,Math.min(f.day,calLength(c,year-1,f.month)),o);
  return start!==null&&dayIndex>=start&&dayIndex-start<f.duration
 })
}
const calRange=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const calStr=(v,max,required=false)=>typeof v==='string'&&v.length<=max&&(!required||!!v.trim());
function calFeastFits(c,f){
 return calRange(f.month,1,c.months)&&calRange(f.day,1,calLength(c,2000,f.month))&&calRange(f.duration,1,Math.min(60,calYearSpan(c)))
}
const calId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(s)&&!['constructor','prototype','__proto__'].includes(s);
function validCalendar(c,id=calId){
 if(!c||typeof c!=='object'||Array.isArray(c)||!Object.keys(c).every(k=>['calendarType','name','year','month','day','months','week','firstWeek','lengths','seasons','seasonMonth','festivals'].includes(k)))return false;
 if(!calStr(c.calendarType,16,true)||!Object.hasOwn(calPresets,c.calendarType)||!calStr(c.name,16,true)||!calRange(c.year,-999999,999999)||!calRange(c.months,1,24)||!calRange(c.week,1,12)||!calRange(c.firstWeek,0,c.week-1))return false;
 if(!Array.isArray(c.lengths)||c.lengths.length!==c.months||!c.lengths.every(n=>calRange(n,1,60))||!calRange(c.month,1,c.months)||!calRange(c.day,1,calLength(c,c.year,c.month)))return false;
 if(c.calendarType==='modern'&&(c.week!==7||c.lengths.join(',')!==calPresets.modern[7].join(',')))return false;
 if(!calRange(c.seasonMonth,1,c.months)||!Array.isArray(c.seasons)||!calRange(c.seasons.length,1,12)||new Set(c.seasons).size!==c.seasons.length||!c.seasons.every(s=>calStr(s,16,true)))return false;
 if(!Array.isArray(c.festivals)||c.festivals.length>300||new Set(c.festivals.map(f=>f?.id)).size!==c.festivals.length)return false;
 return c.festivals.every(f=>f&&typeof f==='object'&&Object.keys(f).every(k=>['id','name','month','day','duration','place','tradition','rule','surprise'].includes(k))&&id(f.id)&&calFeastFits(c,f)&&calStr(f.name,36,true)&&calStr(f.place,60)&&calStr(f.tradition,250)&&calStr(f.rule,500)&&typeof f.surprise==='boolean')
}

// Both the world editor and the live calendar stage edits here until Save.
// A draft is always a deep copy, including the default legacy festivals.
let calEditing=null,calSelection=null;
const calFieldMap={calType:'calendarType',calName:'name',calYear:'year',calMonth:'month',calDay:'day',calMonths:'months',calLengths:'lengths',calWeek:'week',calFirst:'firstWeek',calSeasonMonth:'seasonMonth',calSeasons:'seasons'};
const calTokens=value=>String(value||'').trim().split(/[、,， \t;；\n]+/).filter(Boolean);
const calNumber=v=>/^-?\d+$/.test(String(v??'').trim())?Number(v):NaN;
function calStartEdit(o,source){
 const value=structuredClone(worldCal(o));
 calEditing={o,value,source,family:calFamily(o),dirty:false,touched:false,editing:null};
 return calEditing
}
function calFields(c){
 const greg=c.calendarType==='modern';
 const input=(label,key,v,n=10,mode='numeric')=>`<label class="field">${label}<input name="${key}" value="${esc(v)}" inputmode="${mode}" maxlength="${n}" data-input="calChanged"></label>`;
 const size=c.lengths.every(n=>n===c.lengths[0])?c.lengths[0]:c.lengths.join('、');
 return `<div class="two">
 <label class="field">历法模板<select name="calType" data-change="calType">${Object.entries(calPresets).map(([k,v])=>opt(k,v[0],c.calendarType)).join('')}</select></label>
 ${input('历法名称','calName',c.name,16,'text')}</div>
 <div class="three">${input('起始年','calYear',c.year,7,'text')}${input('起始月','calMonth',c.month,2)}${input('起始日','calDay',c.day,2)}</div>
 ${greg?'<p class="calHint">按公历计算大小月、闰年和星期。</p>':`<div class="calCustom">
 <div class="three">${input('每年月份数','calMonths',c.months,2)}${input('每周天数','calWeek',c.week,2)}${input('首日周序','calFirst',c.firstWeek+1,2)}</div>
 ${input('每月天数','calLengths',size,110,'text')}
 <p class="calHint">每年 1 至 24 个月，每月 1 至 60 天。可统一填 30，也可以依次填 30、29、30 等。每周 1 至 12 天，首日周序从 1 开始。</p></div>`}
 <div class="calSeasons">${input('季节名称','calSeasons',c.seasons.join('、'),205,'text')}${input('首季开始月','calSeasonMonth',c.seasonMonth,2)}</div>
 <p class="calHint">按顺序轮换季节。可填「雨季、旱季」，也可只填「全年」等单个名称。</p>`
}
function calSummary(c){return c.name+' '+c.year+' 年 '+c.month+' 月 '+c.day+' 日'}
function calendarSettings(o){
 if(o.observer)return '';
 const {value:c}=calStartEdit(o,'world');
 return `<details class="calConfig" id="calConfig"><summary>${I('calendar',17)} 世界历法与节日 <small id="calSummary">${esc(calSummary(c))}</small></summary>
 <div class="calSubhead"><span>所有空间共用历法，时间进度各自独立。</span>${btn('按题材匹配','calMatch','spark','link')}</div>
 ${o.spaces?.length?'<p class="calHint">修改历法后，已有纪事按新日期显示，经历的天数与记忆保留。</p>':''}
 <div id="calFields">${calFields(c)}</div>
 <div id="calFestivals">${calFestivalPanel()}</div>
 </details>`
}
function calApplyError(message){
 const box=$('#calConfig');if(box){box.open=true;box.scrollIntoView?.({block:'nearest'})}
 toast(message);return false
}
function calDateConflict(o,c){
 const world={calendar:c};
 for(const person of o.chars||[]){
  const warn=label=>'「'+person.name+'」的'+label+'与新历法不符。请先调整角色设定，或改用其他开篇日期。';
  const {birthMonth:m,birthDay:d,birthYear:y}=person;
  if(birthSet(person)&&!validMonthDay(m,d,world))return warn('生日');
  const born=y?dayOf(+y,+(m||1),+(d||1),world):null;
  if(y&&(born===null||born>0))return warn('出生日期');
  if(birthMistakes(person).some(([,m,d])=>!validMonthDay(m,d,world)))return warn('记错的生日');
  for(const [y,m,d] of pastLife(person)||[]){
   const t=dayOf(+y,+m,+d,world);
   if(t===null||t>=0||born!==null&&t<born)return warn('开篇前经历')
  }
 }
}
function readCalendarFields(o,fields){
 if(!fields.calType){for(const key of Object.keys(calFieldMap))delete fields[key];return o?.calendar||null}
 const f={};
 for(const [key,target] of Object.entries(calFieldMap)){f[target]=fields[key];delete fields[key]}
 const edit=calEditing?.source==='world'&&(calEditing.o===o||!calEditing.o.id)?calEditing:null;
 if(!Object.hasOwn(calPresets,f.calendarType))return calApplyError('请选择有效历法模板。');
 if(edit?.editing&&!calFinishFestival())return false;
 const greg=f.calendarType==='modern',c=calBase(f.calendarType);
 c.name=String(f.name||'').trim();
 if(!c.name||c.name.length>16)return calApplyError('请填写 1 至 16 个字的历法名称。');
 c.year=calNumber(f.year);c.month=calNumber(f.month);c.day=calNumber(f.day);
 if(!calRange(c.year,-999999,999999))return calApplyError('请填写有效起始年份，最多六位数字。');
 if(!greg){
  c.months=calNumber(f.months);c.week=calNumber(f.week);c.firstWeek=calNumber(f.firstWeek)-1;
  if(!calRange(c.months,1,24))return calApplyError('每年可设置 1 至 24 个月。');
  if(!calRange(c.week,1,12)||!calRange(c.firstWeek,0,c.week-1))return calApplyError('每周可设 1 至 12 天，首日周序不能超过每周天数。');
  c.lengths=calTokens(f.lengths).map(calNumber);
  if(c.lengths.length===1)c.lengths=Array(c.months).fill(c.lengths[0]);
  if(c.lengths.length!==c.months||!c.lengths.every(v=>calRange(v,1,60)))return calApplyError('每月天数需为 1 至 60 的整数，填一个数或按月份逐一列出。')
 }
 if(!calRange(c.month,1,c.months)||!calRange(c.day,1,calLength(c,c.year,c.month)))return calApplyError('起始日期在这套历法里不存在，请检查月和日。');
 if(greg)c.firstWeek=calMod(calSerial(c,c.year,c.month,c.day),7);
 c.seasons=calTokens(f.seasons);c.seasonMonth=calNumber(f.seasonMonth);
 if(!calRange(c.seasons.length,1,12)||new Set(c.seasons).size!==c.seasons.length||!c.seasons.every(s=>s.length<=16))return calApplyError('请输入 1 至 12 个不同的季节名，每个不超过 16 字。');
 if(!calRange(c.seasonMonth,1,c.months))return calApplyError('首季开始月必须在 1 至 '+c.months+' 之间。');
 const original=worldCal(edit?.o||o);
 // An untouched new-world form follows the genre and era typed just above it.
 if(edit&&!edit.o.id&&!edit.dirty&&!edit.touched&&JSON.stringify({...c,festivals:[]})===JSON.stringify({...original,festivals:[]})){
  return calAuto({...o,...fields,theme:lastTheme})
 }
 c.festivals=structuredClone((edit?.value||original).festivals);
 const mismatch=c.festivals.find(f=>!calFeastFits(c,f));
 if(mismatch)return calApplyError('「'+mismatch.name+'」的日期或时长超出新历法。请先修改或移除这个节日。');
 if(!validCalendar(c))return calApplyError('请检查世界历法与节日设置。');
 if(['calendarType','year','month','day'].some(k=>c[k]!==original[k])||c.lengths.join()!==original.lengths.join()){
  const problem=calDateConflict(o,c);
  if(problem)return calApplyError(problem)
 }
 return c
}
function calRefreshForm(){
 const c=calEditing.value;
 $('#calSummary').textContent=calSummary(c);
 $('#calFields').innerHTML=calFields(c);
 calRedrawFestivals()
}
inputs.calChanged=el=>{
 if(el.name==='calMonths'&&+el.value>=1&&+el.value<=24){const s=$('[name=calSeasonMonth]',modal);if(+s.value>+el.value)s.value='1'}
 calEditing.dirty=true;
 const [name,year,month,day]=['calName','calYear','calMonth','calDay'].map(k=>$('[name='+k+']',modal).value);
 $('#calSummary').textContent=calSummary({name,year,month,day})
};
function calRebase(c){
 const edit=calEditing;
 if(edit.o.calendar||edit.touched)c.festivals=edit.value.festivals;
 edit.value=c;edit.dirty=true;
 calRefreshForm()
}
changes.calType=el=>{
 const type=el.value,c=calBase(type);
 if(calEditing.editing){el.value=calEditing.value.calendarType;return toast('请先保存或取消正在编辑的节日。')}
 const family=({modern:'city',ancient:'palace',cultivation:'east',fantasy:'fantasy',space:'future'})[type];
 if(family){
  calEditing.family=family;
  c.festivals=calLibrary[family].map((_,i)=>calBuiltIn(family,i))
 }
 calRebase(c)
};
function calMatchForm(){
 const o={theme:lastTheme};
 for(const key of ['name','era','kind'])o[key]=$('[name='+key+']',modal).value;
 calEditing.family=calFamily(o);
 return calAuto(o)
}
document.addEventListener('change',e=>{
 if(!['name','kind','era'].includes(e.target.name)||calEditing?.source!=='world'||calEditing.o.id||calEditing.dirty||calEditing.touched||calEditing.editing||!$('#calFields'))return;
 calEditing.value=calMatchForm();
 calRefreshForm()
});
actions.calMatch=()=>{
 if(calEditing.editing)return toast('请先保存或取消正在编辑的节日。');
 calRebase(calMatchForm());toast('已按题材与纪年匹配历法')
};
const calFestLabel=f=>f.month+' 月 '+f.day+' 日'+(f.duration>1?'起 · '+f.duration+' 天':'');
function calFestivalPanel(){
 const {value:c,family,editing:f,o}=calEditing;
 const h3=`<div class="calSubhead"><h3>节日与庆典 <span class="count">${c.festivals.length}</span></h3>${!f?btn('自定义节日','calEditFest','plus','btn soft'):''}</div>`;
 if(f){
  const input=(label,key,max,placeholder='')=>`<label class="field">${label}<input maxlength="${max}" id="festival_${key}" value="${esc(f[key])}" placeholder="${esc(placeholder)}" ${key==='place'?'list="calVenues"':''} ${max===2?'inputmode="numeric"':''}></label>`;
  const places=[...new Set([...(o.spaces||[]).flatMap(r=>r.map?.places?.map(p=>p.name)||[r.name]),...calTokens(o.places)])];
  return h3+`<div class="calFestivalEdit">
   <div class="two">${input('节日名称','name',36,'如 星落祭')}${input('主要地点','place',60,'留空可在各地举行')}</div>${choiceList('calVenues',places)}
   <div class="three">${input('开始月份','month',2)}${input('开始日','day',2)}${input('持续天数','duration',2)}</div>
   ${input('传统习俗','tradition',250,'向流星许愿，与同伴交换信物')}
   <label class="field">特殊设定<textarea id="festival_rule" rows="2" maxlength="500" placeholder="祭典的由来与传说">${esc(f.rule)}</textarea></label>
   <label class="checkline"><input type="checkbox" id="festival_surprise" ${f.surprise?'checked':''}>允许发生意外插曲</label>
   <div class="calFestivalActions">${btn('取消','calDiscardFest','','btn')}${btn('保存节日','calFinishFest','check','btn soft')}</div>
   </div>`
 }
 const items=calLibrary[family];
 return h3+`<div class="calLibrary">
 <label class="field">预设题材<select data-change="calFamily">${Object.entries(calFamilies).map(([id,label])=>opt(id,label,family)).join('')}</select></label>
 <label class="field">预设节日<select id="calFestPick">${items.map(([name,m,d],i)=>opt(i,name+' · '+m+' 月 '+d+' 日',0)).join('')}</select></label>
 ${btn('添加','calAddFest','plus','btn soft')}</div>
 <p class="calHint">节日每年按世界历法的固定月日举行，可自行调整。公历闰日节日在平年于 2 月 28 日举行。</p>
 <div class="calFestList">${[...c.festivals].sort((a,b)=>a.month-b.month||a.day-b.day).map(f=>`<div class="calFestItem">
 <button type="button" data-act="calEditFest" data-id="${esc(f.id)}"><strong>${esc(f.name)}</strong><small>${calFestLabel(f)}${f.place?' · '+esc(f.place):''}</small>${I('edit',16)}</button>
 ${ib('移除'+f.name,'calRemoveFest','trash',f.id)}</div>`).join('')||'<p class="calHint">这里还没有固定的节日。</p>'}</div>`
}
function calRedrawFestivals(){
 const pane=$('#calFestivals');
 if(!pane)return;
 pane.innerHTML=calFestivalPanel()
}
changes.calFamily=el=>{calEditing.family=el.value;calRedrawFestivals()};
function calActivateEdit(item){
 calEditing.editing={...item};calRedrawFestivals();
 $('#festival_name')?.focus?.({preventScroll:true});$('#calFestivals')?.scrollIntoView?.({block:'nearest'})
}
actions.calEditFest=id=>{
 const edit=calEditing,c=edit.value;
 const {month,day}=edit.source==='room'?dateAt(calSelection.day):c;
 const original=c.festivals.find(f=>f.id===id);
 calActivateEdit(original||{id:uid(),name:'',month,day,duration:1,place:'',tradition:'',rule:'',surprise:true})
};
actions.calAddFest=()=>{
 const {family,value:c}=calEditing;
 const f=calBuiltIn(family,Number($('#calFestPick').value));
 if(c.festivals.some(v=>v.name===f.name))return toast('这个节日已经在列表中。');
 if(c.festivals.some(v=>v.id===f.id))f.id=uid();
 calActivateEdit(f)
};
actions.calDiscardFest=()=>{calEditing.editing=null;calRedrawFestivals()};
actions.calRemoveFest=id=>{
 const {value:c}=calEditing;
 c.festivals=c.festivals.filter(f=>f.id!==id);
 calEditing.touched=true;calRedrawFestivals();toast('已从待保存的节日中移除')
};
function calFinishFestival(){
 const edit=calEditing,c=edit.value,f={...edit.editing};
 for(const k of ['name','place','tradition','rule'])f[k]=$('#festival_'+k).value.trim();
 for(const k of ['month','day','duration'])f[k]=calNumber($('#festival_'+k).value);
 f.surprise=$('#festival_surprise').checked;
 const fail=m=>{toast(m);return false};
 if(!f.name||f.name.length>36)return fail('请填写节日名称。');
 if(!calRange(f.month,1,24)||!calRange(f.day,1,60)||!calRange(f.duration,1,60))return fail('请检查月日，节日可持续 1 至 60 天。');
 if(edit.source==='room'&&!calFeastFits(c,f))return fail('节日日期或时长超出本世界历法。');
 const index=c.festivals.findIndex(v=>v.id===f.id);
 if(index<0&&c.festivals.length>=300)return fail('本世界已设置 300 个节日。');
 if(c.festivals.some(v=>v.id!==f.id&&v.name===f.name))return fail('已有同名节日，请更换名称。');
 if(index<0)c.festivals.push(f);else c.festivals[index]=f;
 edit.touched=true;edit.editing=null;
 calRedrawFestivals();
 return true
}
actions.calFinishFest=()=>{if(calFinishFestival())toast('已加入列表，完成后请保存全部设置。')};
actions.festivals=()=>{
 const r=activeRoom();if(!fullChronicle()||!r)return;
 if(calSelection?.room!==r)calSelection={room:r,day:roomDay(r)};
 calStartEdit(w,'room');
 show('节日管理',`<p class="calHint">这个世界的所有空间共用节日。修改后从下一次庆典起生效，过去的纪事不会改变。</p><div id="calFestivals">${calFestivalPanel()}</div>`,
 btn('返回日历','calReturn','','btn')+btn('保存全部','calSaveFests','check','btn primary'),'medium calFestModal')
};
actions.calReturn=()=>actions.calendar(String(calSelection.day));
actions.calSaveFests=()=>{
 const edit=calEditing;if(!fullChronicle()||edit?.o!==w||edit.source!=='room')return;
 if(edit.editing&&!calFinishFestival())return;
 if(!validCalendar(edit.value))return toast('请检查节日时间和地点。');
 w.calendar=structuredClone(edit.value);save();render();actions.calReturn();toast('节日已保存至「'+w.name+'」')
};

// The room supplies a visibility-filtered list. Do not read its private
// memories or its archive directly when rendering the calendar.
const calKinds={festival:['节日','spark'],birthday:['生日','calCake'],anniversary:['纪念日','heart'],event:['事件','book']};
function calMarkRow(mark,day,author){
 const key=Object.hasOwn(calKinds,mark.kind)?mark.kind:'event';
 const [text,icon]=calKinds[key],link=key==='event'&&mark.id;
 let notes='';
 if(key==='festival'){
  const f=festivalsOn(day).find(f=>f.id===mark.id||f.name===mark.name);
  if(f){
   const place=[f.place,f.duration>1?'共 '+f.duration+' 天':''].filter(Boolean).join(' · ');
   notes=[place,f.tradition,author?f.rule:''].filter(Boolean).map(s=>`<small>${esc(s)}</small>`).join('')
  }
 }
 const title=`<span>${I(icon,15)}${text}</span><strong>${esc(mark.name)}</strong>${notes}`;
 return link?`<button type="button" data-act="calendarEvent" data-id="${esc(mark.id)}" class="calRow cal-event">${title}${I('calAhead',16)}</button>`:`<div class="calRow cal-${key}">${title}</div>`
}
function calDetail(r,day,marks){
 const {year,month,day:date,season,weekday}=dateAt(day),author=fullChronicle();
 const offset=day-roomDay(r),when=offset?Math.abs(offset)+' 天'+(offset>0?'后':'前'):'今天';
 const empty=day<0?'这一天早于空间的起始日期。':offset>0?'这一天还没有安排。':'这一天没有可以查看的记录。';
 return `<div class="calCover">${img(w.cover)}
 <div><span>${esc(season)} · ${weekday}</span><strong>${month} 月 ${date} 日</strong><span>${esc(worldCal().name)} ${year} 年 · ${when}</span></div></div>
 <div class="calRows">${marks.map(m=>calMarkRow(m,day,author)).join('')||`<p class="calHint">${empty}</p>`}</div>`
}
function calJump(day,r){
 return day>roomDay(r)?btn('跳至这一天','timeJump','clock','btn primary',day):btn('时间跳跃','timeJump','clock','btn primary')
}
function calMonth(r,day){
 const c=worldCal(),today=roomDay(r);
 const {year,month,day:d}=dateAt(day),first=dayOf(year,month,1);
 const n=monthDays(year,month),blank=dateAt(first).weekIndex;
 const at=shift=>{
  const k=month-1+shift;
  const y=year+Math.floor(k/c.months),m=calMod(k,c.months)+1;
  return dayOf(y,m,Math.min(d,monthDays(y,m)))
 };
 const nav=(label,amount)=>ib(label,'calendar','calAhead',at(amount),'iconbtn'+(amount<0?' calBack':''));
 const week=Array.from({length:c.week},(_,i)=>c.week===7?calWeekNames[i]:i+1);
 const legend=Object.entries(calKinds).map(([key,[label]])=>`<span class="cal-${key}"><i></i>${label}</span>`).join('');
 const tiles=Array.from({length:n},(_,i)=>{
  const t=first+i,marks=calendarMarks(r,t);
  const labels=marks.map(m=>m.name).join('、');
  const dots=Object.keys(calKinds).filter(k=>marks.some(m=>m.kind===k)).map(k=>`<i class="cal-${k}"></i>`).join('');
  const label=esc([dateLabel(t),t===today?'今天':'',labels].filter(Boolean).join(' · '));
  return `<button type="button" data-act="calPick" data-id="${t}" aria-label="${label}" title="${label}" aria-pressed="${day===t}" ${today===t?'aria-current="date"':''}>${i+1}<span>${dots}</span></button>`
 }).join('');
 return `<div class="calPanel"><div class="calNav">
 <div>${nav('上一年',-c.months)}<b>${year} 年</b>${nav('下一年',c.months)}</div>
 <div>${nav('上个月',-1)}<b>${month} 月</b>${nav('下个月',1)}</div>
 ${btn('今天','calendar','','btn soft',today)}</div>
 <div class="calSheet"><div class="calDates" style="--cal-week:${c.week}">
 ${week.map(v=>`<small>${v}</small>`).join('')}${blank?`<div style="grid-column:span ${blank}" aria-hidden="true"></div>`:''}${tiles}
 </div></div><div class="calLegend">${legend}</div></div>`
}
actions.calendar=id=>{
 const r=activeRoom();if(!r)return;
 const day=id!==''&&id!=null&&Number.isSafeInteger(+id)?+id:roomDay(r);
 calSelection={room:r,day};calEditing=null;
 const options=fullChronicle()?btn('节日管理','festivals','spark','link')+btn('流年回顾','yearsReview','book','link')+btn('时间存档','checkpoints','bookmark','link'):'';
 show('世界日历',`<div class="calBookLayout">${calMonth(r,day)}<section id="calDetail" aria-live="polite">${calDetail(r,day,calendarMarks(r,day))}</section></div>`,
 `<div class="calTools">${options}</div><div id="calJump">${calJump(day,r)}</div>`,'calBook')
};
actions.calPick=id=>{
 const r=activeRoom(),day=Number(id);
 if(!r||calSelection?.room!==r||!Number.isSafeInteger(day))return;
 calSelection.day=day;
 for(const el of $$('.calDates button',modal))el.setAttribute('aria-pressed',String(el.dataset.id===id));
 $('#calDetail',modal).innerHTML=calDetail(r,day,calendarMarks(r,day));
 $('#calJump',modal).innerHTML=calJump(day,r)
};

