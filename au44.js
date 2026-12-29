'use strict';
// Story seeds are author-editable. A role's affinity vector is expressed
// on the first four persona axes (sociability, reason, impulse, candour).
const auPresets44={
 campus:{
  label:'现代校园',icon:'book',theme:'modern',era:'公元 2026 年 9 月 1 日',
  desc:'开学第一天，校园广播里响起了一场从未举行过的毕业典礼。',
  back:'栖川大学要拆掉老礼堂。临拆前一周，广播站收到一箱无人认领的磁带，其中一盘贴着今年新生的名字。',
  places:'校园广场、老礼堂、广播站、音乐教室、图书馆、操场、教学楼',
  rules:'老礼堂每晚六点封门。想进后台，得先找到保管钥匙的社团，再向校方登记同行人。',
  roles:[
   ['广播站主播','曾在深夜的空频道里，听见有人点了一首没写完的歌。','找到那位点歌人',[70,32,40,45]],
   ['校报调查记者','追过一篇礼堂停用的报道，刊登前却被抽掉了整版。','赶在拆除前刊出完整报道',[66,78,74,90]],
   ['戏剧社舞台监督','每次彩排都坐在侧幕，记得每一张椅子的位置。','查清礼堂为什么少了一排座位',[28,83,25,70]],
   ['乐队主唱','上一次登台忽然忘词，从那以后再没站到灯光下。','在毕业典礼上完整唱完那首歌',[87,26,79,77]],
   ['图书馆助理','清点旧年鉴时发现，同一张合影里每年都多出一个人。','补齐照片背后的姓名',[22,67,24,30]],
   ['录音社社长','靠修旧随身听攒下了第一台录音机。','把磁带里被擦掉的声音找回来',[37,78,51,36]],
   ['学生会联络员','去年替一位没来得及毕业的学长领走了纪念册。','请失联的学长回校看看',[77,47,28,66]]
  ]
 },
 palace:{
  label:'古代宫廷',icon:'diamond',theme:'eastern',era:'承露 9 年 3 月 21 日',
  desc:'春猎将至，宫中却出现两份相互矛盾的诏书。',
  back:'先帝留下的一方私印重现内廷。传闻猎场尽头的旧行宫里，尚有一卷从未入档的起居注。',
  places:'丹墀、御花园、内书阁、听戏楼、长乐宫、旧行宫、御马苑',
  rules:'两枚鱼符合在一起才能启封旧档。宵禁后，唯有持夜令者可在宫门之间通行。',
  roles:[
   ['内廷起居郎','誊录旧档时，发现先帝出猎那一页纸被人揭去。','查明缺页所记之事',[23,84,21,31]],
   ['宫门侍卫','第一次独自当值，就放走了一个只带半枚鱼符的孩子。','在春猎前找到那个孩子',[32,74,34,87]],
   ['教坊乐师','奉诏学过一支只许在旧行宫演奏的曲子。','找出曲谱里藏着的姓名',[58,28,32,35]],
   ['巡按御史','上次递入宫中的奏折，原封不动地回到了案头。','让两份诏书在朝堂上同时宣读',[70,82,74,90]],
   ['御马苑驯马师','在山谷里驯回一匹识得行宫暗道的白马。','带人沿暗道走一次',[85,36,86,79]],
   ['太医院医官','一张旧药方上留有私印，日期却在先帝驾崩之后。','认出落款的笔迹',[29,72,39,42]],
   ['尚仪局掌事','曾亲手缝好双层的诏书锦囊。','替被逐出宫的同门洗清嫌疑',[77,60,25,42]]
  ]
 },
 waste:{
  label:'末日生存',icon:'planet',theme:'cyber',era:'新历 7 年 3 月 29 日',
  desc:'长夜的第七年，一座废弃车站亮起了返乡列车的时刻表。',
  back:'暴雪封城，北站避难所的燃料只剩三天。旧广播每天报出一座新的站名，终点是早已沉入冰层的故乡。',
  places:'北站月台、补给站、城郊哨塔、避难所前厅、地下暖室、旧调度室、冰河桥',
  rules:'每晚供电两小时。白雾升起时，只有沿着牵引绳才找得到回程的路。',
  roles:[
   ['电台值守员','停电前最后收到的求救声来自铁轨尽头。','让所有避难所听见同一班车的消息',[33,46,24,48]],
   ['列车检修员','拆过半座车站，才凑齐老机车的启动零件。','在燃料耗尽前试车',[24,85,29,78]],
   ['外勤探路员','独自穿过冰河时，在对岸看到了新鲜的车辙。','把通往冰河桥的路线标出来',[84,49,84,91]],
   ['种子保管员','从倒塌的温室里背出一箱还没发芽的种子。','给第一批幼苗找到能过冬的家',[22,75,19,36]],
   ['避难所医护员','跟随第一批撤离者进站后，一直守在检票口。','让行动不便的人也能上车',[61,33,33,47]],
   ['物资调配员','靠一张手绘名册找回过十二个失散家庭。','核清站内每一个人的去向',[77,74,30,76]],
   ['雪地信使','送了三年信，唯有一封写着早已停用的站名。','把信交给终点站的收信人',[71,37,80,57]]
  ]
 },
 show:{
  label:'娱乐圈',icon:'play',theme:'modern',era:'公元 2026 年 12 月 18 日',
  desc:'停播五年的音乐节目再度开机，首场直播却多出一位匿名嘉宾。',
  back:'剧组搬回废弃的三号演播厅。那场没能播出的总决赛只剩一卷母带，片尾名单被人剪掉了。',
  places:'三号演播厅、练习室、录音棚、导播间、化妆室、天台、深夜书店',
  rules:'首演全程直播。返场名额由现场观众决定，未获授权的旧曲不得登台。',
  roles:[
   ['幕后作曲人','曾把第一支歌寄给节目组，直到停播都没等到回信。','让那首歌第一次有署名',[25,39,21,27]],
   ['现场导演','五年前按下过中止直播的按钮，至今没人问过缘由。','让当年的选手完成最后一场演出',[57,86,24,83]],
   ['独立歌手','驻唱时总有一桌人只点同一首未发行的歌。','找到最先把歌传出来的人',[90,32,82,78]],
   ['录音师','在杂音里听出了当年舞台升降机的提示音。','还原被剪去的最后三十秒',[23,83,33,46]],
   ['艺人经纪人','离开大公司时只带走了一份没有签字的合同。','替新人争取独立选歌的权利',[80,73,41,62]],
   ['节目主持人','记得最后一次停播时，提词器跳过了一段致谢。','把当年的致谢词念完',[84,51,26,52]],
   ['舞台编导','在练习室里排过一段始终缺了舞伴的双人舞。','等到当年的搭档回来合练',[49,31,75,64]]
  ]
 },
 magic:{
  label:'西方魔法',icon:'wand',theme:'sky',era:'银历 312 年 6 月 9 日',
  desc:'午夜一到，王都所有镜子都映出了一座从地图上消失的城堡。',
  back:'七年前，王国的第十三座钟楼与守钟人同时消失。魔法庆典前夕，一只白鸦带回了钟楼顶端的风向标。',
  places:'镜湖、王都钟楼、月桂酒馆、吟游剧场、白鸦驿站、藏书塔、旧城堡',
  rules:'一面镜子每夜只能让一人通过。过镜前必须把自己的真名托付给同行者，天亮时才能循声归来。',
  roles:[
   ['镜术学徒','入学那年，曾在镜中看见另一个自己挥手。','学会在镜中给故乡送信',[31,36,24,40]],
   ['誓约骑士','守钟人离开之前，把一柄没有剑刃的剑交到了手里。','亲自护送守钟人回城',[32,72,33,87]],
   ['白鸦驯养师','从一枚银色的蛋里孵出了第一只白鸦。','追上飞往镜湖的鸦群',[92,47,86,89]],
   ['符文译者','在塔底古卷中译出了一段只有影子会说的语言。','读懂风向标上的刻痕',[19,80,29,37]],
   ['星相巫师','观测到一颗会随着钟声逆行的星。','算出城堡下一次出现的地点',[33,76,57,47]],
   ['巡游诗人','在七座城里听过同一首挽歌，结尾各差一个字。','拼出守钟人的真名',[84,23,65,60]],
   ['王室信使','为王室送过一封只能在倒影里拆开的信。','取回藏在湖心的回函',[69,68,32,56]]
  ]
 },
 swap:{label:'身份互换',icon:'swap'},
 gender:{label:'全员性转',icon:'users'},
 custom:{label:'自定义',icon:'feather',theme:'sky'}
};

// Use an allowlist for a fresh start. A new room must never be able to
// recover an old secret, objective, contact list or written-back memory.
const auKeep44=['id','name','age','gender','pic','fav','look','traits','traitPins','personality','growth','noFeel','temperPins','temperManual','quote','voiceStyle','voiceAvoid',...Object.keys(intentVoiceFields),'lifeMode','lifeSolitude','lifeWake','lifeBed'];
function auTies44(o){
 return o.rels.map(({id,a,b,label,trust,fixedTie})=>({id,a,b,label,trust,note:'',fixedTie:fixedTie===true}))
}
function makeAU44(o,key='campus',keep=false){
 const p=auPresets44[key],same=key==='gender'||key==='swap';
 const setting=same?o:p;
 const result={
  id:o.id,name:o.name.slice(0,20)+' · '+p.label+' AU',kind:same?o.kind||'自定义':p.label,
  era:setting.era||'',desc:setting.desc||'',back:setting.back||'',places:setting.places||'',rules:setting.rules||'',
  theme:setting.theme||'sky',cover:setting.cover||setting.theme||'sky',
  rels:keep?auTies44(o):[],stories:[],spaces:[]
 };
 // A source name may itself contain a different genre (e.g. 海岸).
 // Derive festivals from the new setting and its own date.
 if(same)result.calendar=structuredClone(worldCal(o));
 else if(p.roles)result.calendar=calAuto({...result,name:''});
 let available=[];
 result.chars=o.chars.map((c,i)=>{
  const next={role:'',...structuredClone(Object.fromEntries(auKeep44.filter(k=>Object.hasOwn(c,k)).map(k=>[k,c[k]]))),temper:temperValues(c).join(',')};
  next.race=same||key==='magic'||key==='custom'?c.race||'':'人类';
  if(p.roles){
   if(!available.length)available=p.roles.slice();
   const traits=baseTraits(c);
   const distance=entry=>entry[3].reduce((sum,v,j)=>sum+Math.abs(v-traits[j]),0);
   available.sort((a,b)=>distance(a)-distance(b));
   const [role,past,goal]=available.shift();
   Object.assign(next,{role,past,goal});
  }else if(key==='swap'){
   const other=o.chars[(i+1)%o.chars.length];
   next.role=other.role||'';
  }else if(key==='gender'){
   const genders=new Map([['男','女'],['女','男'],['男性','女性'],['女性','男性']]);
   Object.assign(next,{role:c.role||'',gender:genders.get(c.gender)||c.gender||''})
  }
  return next
 });
 return result
}
let auEdit44;
modal.addEventListener('close',()=>{if(!modal.open)auEdit44=null});
const auFields44=['role','gender','age','race','past','goal','special','secret','locks'];
function auRow44(c,i,key){
 const old=w.chars[i];
 const f=(label,k,max,hint='',lines=0)=>field(label,k+'_'+i,{[k+'_'+i]:c[k]},hint,lines,max,'data-input="auRole44"');
 const summary=key==='gender'?c.gender||'未设性别':c.role||'未设身份';
 const before=key==='gender'?old.gender||'未设性别':old.role||'未设身份';
 return `<details class="auRow44" data-index="${i}">
 <summary>${ava(c)}<div><b>${esc(c.name)}</b><small>${esc(before)} <span aria-hidden="true">→</span> <strong>${esc(summary)}</strong></small></div>${I('down',16)}</summary>
 <div class="auProfile44">${f('新身份','role',36,'身份 / 职业')}
 <div class="three">${f('性别','gender',15)}${f('开篇年龄','age',20)}${f('种族','race',25)}</div>
 ${f('新经历','past',1500,'这一次，角色如何走到今天？',2)}
 ${f('心愿','goal',500,'由此生出的新心愿',2)}
 ${f('特殊设定','special',1600,'天赋、特长或限制',2)}
 ${f('秘密','secret',600,'只在新世界知道的事',2)}
 ${f('绝对设定','locks',800,'在新身份下始终遵守的原则',2)}</div>
 </details>`
}
inputs.auDesc44=e=>{$('.auIntro44 p',modal).textContent=trim(e.value.trim(),95)};
inputs.auRole44=e=>{
 const row=e.closest('.auRow44');
 if(e.name.split('_')[0]===(auEdit44?.key==='gender'?'gender':'role')){
  $('strong',row).textContent=e.value.trim()||(auEdit44.key==='gender'?'未设性别':'未设身份')
 }
};
function auRead44(values){
 const {draft}=auEdit44;
 for(const k of ['name','kind','era','desc','places','back','rules'])if(k in values)draft[k]=values[k].trim();
 draft.rels=values.keep?auTies44(w):[];
 draft.chars.forEach((c,i)=>{
  for(const k of auFields44)if(k+'_'+i in values)c[k]=values[k+'_'+i].trim()
 })
}
function auRender44(){
 const {key,draft:o}=auEdit44;
 const count=o.chars.length,custom=key==='custom',swap=key==='swap';
 const hint=swap?'每人接替下一位角色的身份，末位接替首位。也可以只交换两个人。':
  key==='gender'?'仅交换男、女标记，其他性别保留。沿用原画与外貌，性别和身份均可编辑。':
  custom?'填写新的时代、背景和角色身份，世界规则由你来定。':
  '根据性格推荐身份、经历与心愿。展开角色可改写。';
 const peer=(id,n)=>`<label class="field">角色${n+1}<select id="${id}">${o.chars.map((c,i)=>opt(c.id,c.name+' · '+(w.chars[i].role||'未设身份'),o.chars[n].id)).join('')}</select></label>`;
 show('AU 世界转换',`<div class="auTypes44" role="group" aria-label="AU 设定">${Object.entries(auPresets44).map(([id,p])=>btn(p.label,'auPick44',p.icon,'auType44',id,'aria-pressed="'+(id===key)+'"'+(id==='swap'&&count<2?' disabled title="身份互换至少需要两位角色"':''))).join('')}</div>
 <form id="editor">
 <div class="auIntro44">${img(o.cover)}<div>${field('世界线名称','name',o,'为新的世界线命名',0,30,'required')}<p>${esc(trim(o.desc||hint,95))}</p></div></div>
 <details class="auSetting44" ${custom?'open':''}><summary>调整世界设定</summary>
 <div class="two">${field('题材','kind',o,'',0,30)}${field('时代与纪年','era',o,'',0,45)}</div>
 ${field('世界简介','desc',o,'一句话写下开场',2,150,'data-input="auDesc44"')}
 ${field('背景与历史','back',o,'',3,3000)}
 ${field('地点','places',o,'可以用顿号分隔',2,500)}
 ${field('世界规则','rules',o,'',2,2000)}</details>
 <div class="auHead44"><h3>角色设定 <small>${count}</small></h3>
 ${w.rels.length?' <label class="checkline"><input name="keep" type="checkbox" '+(o.rels.length?'checked':'')+'>沿用关系标签与信任度</label>':''}</div>
 <p class="auHint44">${count?(o.desc?hint:'点开角色可修改身份和经历。'):'这个世界还没有角色，创建后可再添加。'}</p>
 ${swap&&count>2?`<div class="auSwap44">${peer('auLeft44',0)}${peer('auRight44',1)}${btn('仅互换两人','auPair44','swap','btn soft')}</div>`:''}
 ${o.chars.map((c,i)=>auRow44(c,i,key)).join('')}
 <p class="auInfo44">沿用姓名、形象、性格与说话习惯。旧经历、秘密、计划、生日、空间记忆和故事留在原世界。新世界独立保存。</p>
 </form>`,btn('返回','auBack44')+btn('创建 AU','auCreate44','wand','btn primary'),'wide auDialog44')
}
actions.auBack44=()=>{auEdit44=null;actions.mirror44()};
actions.au44=()=>{
 if(!allowed44())return;
 auEdit44={source:w,key:'campus',cache:new Map(),draft:makeAU44(w)};
 auRender44()
};
actions.auPick44=key=>{
 if(!allowed44()||!auEdit44||w!==auEdit44.source||!Object.hasOwn(auPresets44,key)||key===auEdit44.key||key==='swap'&&w.chars.length<2)return;
 const s=auEdit44;
 auRead44(Object.fromEntries(new FormData($('#editor'))));
 s.cache.set(s.key,s.draft);
 s.key=key;s.draft=s.cache.get(key)||makeAU44(w,key,!!s.draft.rels.length);
 auRender44()
};
actions.auPair44=()=>{
 if(!allowed44()||w!==auEdit44?.source||auEdit44.key!=='swap')return;
 const a=$('#auLeft44').value,b=$('#auRight44').value;
 if(a===b)return toast('请选择两位不同的角色');
 const box=$('#editor');
 w.chars.forEach((c,i)=>{
  const peer=c.id===a?who(b):c.id===b?who(a):c;
  const input=$('[name="role_'+i+'"]',box);
  input.value=peer.role||'';inputs.auRole44(input)
 });
 toast('已交换两人的身份，其他角色恢复原身份')
};
actions.auCreate44=async()=>{
 if(!allowed44()||w!==auEdit44?.source)return;
 const v=formVals();if(!v)return;
 auRead44(v);
 const {key,draft}=auEdit44;
 if(key==='custom'&&!draft.kind)draft.kind='自定义';
 if(auPresets44[key].roles)draft.calendar=calAuto({...draft,name:''});
 const saved=await commitMirror44(w,structuredClone(draft),{kind:'au',source:auPresets44[key].label+' AU',note:draft.desc});
 if(saved&&auEdit44?.draft===draft)auEdit44=null
};
