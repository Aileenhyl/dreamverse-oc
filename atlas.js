'use strict';
// Each room owns a route network. Node IDs stay fixed even when the layout is edited.
const mapThemes={city:'现代都市',campus:'校园生活',east:'东方仙侠',fantasy:'西方奇幻',waste:'末日生存',future:'未来科技',palace:'古代宫廷',island:'海岛度假',blank:'自定义空白地图'};
const atlasTypes=['公共','居住','工作','阅读','餐饮','休闲','商业','户外','秘密'];
const atlasSeeds={
 city:[
 ['钟楼广场','喷泉旁有一座走慢了七分钟的钟。','熙攘'],
 ['梧桐公寓','一楼信箱里堆着没写地址的明信片。','安稳'],
 ['设计事务所','整面落地窗朝向刚亮灯的城市。','专注',7,22],
 ['深夜书店','每张借阅卡背面都留着一行铅笔字。','静谧',11,2],
 ['街角咖啡厅','推门时风铃会响，靠墙的位置能看见车站。','温暖',7,21],
 ['露天影院','天色暗下来，白墙上才浮出第一帧画面。','怀旧',17,1],
 ['花市','摊主会把最后一束花留给路过的人。','明快',6,19],
 ['河岸步道','沿着水面走，能绕到钟楼另一边。','舒缓'],
 ['旧楼天台','长椅上刻着几行没人认得的字。','隐秘',18,5,3,'只有三把椅子。']
 ],
 campus:[
 ['校园广场','公告栏张贴着本周的社团招募海报。','热闹'],
 ['学生宿舍','走廊尽头的窗台上摆满了多肉。','自在'],
 ['教学楼','粉笔灰落进午后的光柱里。','专注',6,22],
 ['图书馆','靠窗的座位能看见操场的终点线。','安静',8,22],
 ['学生食堂','窗口阿姨总能记住熟客的口味。','烟火气',6,21],
 ['音乐教室','落满灰尘的钢琴上放着半张曲谱。','怀旧',9,22,5],
 ['校门便利店','玻璃门后摆着刚出炉的面包。','轻快',6,23],
 ['操场','跑道最外圈开着一排矮小的花。','明朗',5,23],
 ['地下档案室','不同时代的毕业照一张挨着一张。','神秘',13,18,2,'午后短暂开放。']
 ],
 east:[
 ['问道台','云间钟声传遍山门，远来者在石阶前作揖。','肃穆'],
 ['竹舍','檐下吊着未干的药草。','清宁'],
 ['演武场','石柱上的剑痕深浅不一。','凛然',5,21],
 ['藏经阁','高处一盏青灯长明。','清幽',6,22],
 ['清茗轩','山泉刚沸，茶香便漫过窗棂。','雅静',5,21],
 ['落花亭','风里不断有细小的花瓣落在棋盘上。','闲适'],
 ['山下坊市','远道而来的客商交换符纸与丹药。','繁盛',6,20],
 ['松涛涧','一条石径穿过溪流与松林。','澄澈'],
 ['月下剑冢','薄雾退后，石壁上浮起旧日剑铭。','幽冷',20,5,3,'仅夜间可入。']
 ],
 fantasy:[
 ['白塔城','塔尖的宝石映着七座浮岛的影子。','明亮'],
 ['旅人客栈','老板会给晚归的旅人留一盏灯。','温馨'],
 ['飞空艇工坊','可以听见工匠校准航向仪的咔嗒声。','忙碌',6,21],
 ['星空观测台','黄铜星仪旁摊着最新的星图。','深邃'],
 ['月桂酒馆','壁炉旁的人讲着海峡那头的故事。','欢腾',9,2],
 ['吟游剧场','淡蓝色萤火在舞台上久久不散。','梦幻',13,23],
 ['浮光港','码头的商船载着远方的香料。','热闹',5,23],
 ['暮色森林','覆着银斑的藤蔓攀上古老的树根。','幽静'],
 ['星陨遗迹','石门缝里漏出一小片金色星光。','神秘',19,6,3,'月升后石门才会开启。']
 ],
 waste:[
 ['避难所前厅','旧广播偶尔传来远方的呼叫。','戒备'],
 ['地下营房','每张行军床下都塞着一个应急包。','安稳'],
 ['修理车间','有一台拆了外壳的发电机。','忙碌',6,20],
 ['通讯室','值班日志里夹着几份残缺的地图。','压抑'],
 ['补给站','有人排队等着今天的热汤。','拥挤',6,21],
 ['屋顶温室','一排嫩芽刚刚破土。','温暖',7,19],
 ['交换集市','罐头、电池和旧书都是硬通货。','嘈杂',9,17],
 ['城郊哨塔','望远镜里能看到干涸的河床。','紧张'],
 ['封存实验室','褪色的标记印在气密门上。','危险',10,16,2,'过滤设备只能供两人使用。']
 ],
 future:[
 ['环城枢纽','悬轨列车从巨大的广告投影中穿过。','缤纷'],
 ['胶囊公寓','透明舷窗正对城市下层的霓虹灯。','安静'],
 ['仿生工厂','机械臂依次折起银色的羽翼。','精密',6,23],
 ['记忆档案馆','一道道蓝色光束托起过去的影像。','肃静',8,23],
 ['无人餐吧','台面上滚动着当季的气味菜单。','舒适'],
 ['全息剧场','观众脚下的地板逐渐化作星海。','奇妙',14,3],
 ['夜间市场','飞行小贩沿着楼宇之间的窄巷穿行。','喧闹',17,5],
 ['空中花园','薄荷的清香从高处垂落。','空灵'],
 ['离线机房','这里听不见城市的信息提示声。','孤寂',22,6,2,'夜班时段可进。']
 ],
 palace:[
 ['丹墀','宫人提灯穿过长阶。','庄严'],
 ['长乐宫','鲛绡帘后隐约浮出几缕沉香。','幽静'],
 ['议政殿','长案上的朱批尚未干透。','肃穆',5,17],
 ['文渊阁','四壁陈列着各朝实录。','静谧',6,19],
 ['御膳房','砂锅里的汤正咕噜作响。','忙碌',4,22],
 ['听戏楼','珠帘落下，台后传来定弦声。','华丽',13,22],
 ['内务府','宫中各处用度在这里登记发放。','井然',6,18],
 ['御花园','石桥旁一池锦鲤。','雅致'],
 ['暗香密道','梅树后藏着一道半掩的门。','隐秘',21,5,2,'只容两人并行。']
 ],
 island:[
 ['潮汐广场','彩旗在海风里猎猎作响。','明媚'],
 ['海景民宿','窗外的白帆缓缓驶向海天尽头。','惬意'],
 ['潜水中心','湿漉漉的脚印一直延伸到木栈道。','活跃',7,18],
 ['灯塔书屋','旧航海日志里夹着干枯的海藻。','清幽',8,21],
 ['沙滩餐厅','椰子和烤鱼的香气飘过露台。','轻松',6,23],
 ['海滨乐园','摩天轮的影子慢慢扫过白沙。','欢快',10,22],
 ['码头集市','刚刚卸下的鲜鱼在阳光下闪亮。','热闹',5,18],
 ['贝壳海滩','退潮时，沙滩上留下细细的银线。','悠闲'],
 ['潮间洞穴','海水退去才露出洞口的白色阶梯。','幽蓝',14,18,4,'仅在每日低潮时开放。']
 ]
};
const atlasIcons=['atlasPlaza','home','atlasWork','book','atlasCup','petals','atlasMarket','mountain','lock'];
Object.assign(paths,{
 atlasPlaza:'<path d="m2 8 10-5 10 5v2H2zM3 18h18M2 21h20M6 10v8m4-8v8m4-8v8m4-8v8"/>',
 atlasWork:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V4h8v3M2 11q10 6 20 0M12 13v3"/>',
 atlasCup:'<path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 10h2a3 3 0 0 1 0 6h-2M6 3v2m4-3v3m4-2v2"/>',
 atlasMarket:'<path d="M3 12v9h18v-9M2 9l2.5-6h15L22 9a3.4 3.4 0 0 1-6.6 1 3.5 3.5 0 0 1-6.8 0A3.4 3.4 0 0 1 2 9ZM9 21v-6h6v6"/>',
 atlasRoute:'<circle cx="5" cy="6" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 6h9a3 3 0 0 1 0 6H7a3 3 0 1 0 0 6h9"/>',
 atlasGo:'<path d="m3 11 18-8-8 18-2-8z"/>'
});
function atlasLayout(places){
 const n=places.length;
 const slots=[[50,1],[17,0],[48,0],[82,1],[17,1],[52,2],[18,2],[83,2],[83,0]];
 const mini=[[],[[50,48]],[[23,48],[77,48]],[[50,65],[17,28],[83,28]],[[26,68],[20,21],[75,24],[79,67]],[[50,48],[18,19],[82,20],[82,75],[18,75]],[[50,68],[17,20],[50,19],[83,68],[17,68],[83,22]]];
 const rows=Math.ceil(n/3);
 places.forEach((p,i)=>{
  const [x,j]=slots[i]||[[17,50,83][i%3],Math.floor(i/3)];
  const offset=[.42,.55,.37,.42,.43,.39,.48,.49,.54][i]||.47;
  [p.x,p.y]=mini[n]?.[i]||[x,Math.round((j+offset)*1000/rows)/10]
 })
}
function makeAtlas(themeKey,roomName=''){
 const theme=Object.hasOwn(mapThemes,themeKey)?themeKey:'blank';
 const seed=atlasSeeds[theme]||[[String(roomName||'起点').trim().slice(0,36)||'起点','','']];
 const places=seed.map(([name,desc,mood,open=0,close=0,cap=0,rule=''],i)=>({id:uid(),name,desc,type:atlasTypes[i],open:open*60,close:close*60,allowed:'',cap,mood,rule,x:0,y:0}));
 atlasLayout(places);
 const routes=[[0,2,10],[0,4,10],[0,3,10],[0,5,10],[1,4,10],[1,2,20],[2,8,20],[3,8,10],[4,6,10],[5,6,20],[5,7,10],[3,7,20],[0,1,20],[0,7,20]];
 const edges=places.length===1?[]:routes.map(([a,b,minutes])=>({a:places[a].id,b:places[b].id,minutes}));
 return {theme,places,edges}
}
function atlasLinked(map){
 const reach=new Map(map.places.map(p=>[p.id,[]]));
 for(const e of map.edges){reach.get(e.a)?.push(e.b);reach.get(e.b)?.push(e.a)}
 const seen=new Set([map.places[0]?.id]);
 for(const k of seen)for(const n of reach.get(k)||[])seen.add(n);
 return seen.size===map.places.length
}
function validAtlas(map,id){
 if(!map||typeof map.theme!=='string'||!Object.hasOwn(mapThemes,map.theme)||!Array.isArray(map.places)||!map.places.length||!Array.isArray(map.edges))return false;
 const ids=new Set(),links=new Set(),range=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
 const plain=obj=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.entries(obj).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&['string','number'].includes(typeof v));
 if(!map.places.every((p,i)=>{
  if(!plain(p)||!id(p.id)||ids.has(p.id)||!atlasTypes.includes(p.type)||p.season!==undefined&&(typeof p.season!=='string'||p.season.length>80||!i&&p.season))return false;
  ids.add(p.id);
  return ['name','desc','mood','rule','allowed'].every(k=>typeof p[k]==='string')&&!!p.name.trim()&&[p.x,p.y].every(v=>Number.isFinite(v)&&v>=0&&v<=100)&&range(p.open,1439)&&range(p.close,1439)&&range(p.cap,9999)&&(!p.allowed||p.allowed==='-'||p.allowed.split(',').every(id))&&(i!==0||(p.open===p.close&&!p.cap&&!p.allowed))
 }))return false;
 if(!map.edges.every(e=>{
  if(!plain(e)||!ids.has(e.a)||!ids.has(e.b)||e.a===e.b||!range(e.minutes,180)||!e.minutes||e.minutes%10)return false;
  const k=[e.a,e.b].sort().join(',');
  if(links.has(k))return false;
  links.add(k);return true
 }))return false;
 return atlasLinked(map)
}

// Per-window selections don't travel with saves, copied worlds or imported rooms.
const atlasViews=new WeakMap();
function atlasState(r){
 if(!atlasViews.has(r))atlasViews.set(r,{focus:'',trace:''});
 const s=atlasViews.get(r);
 if(!r.map.places.some(p=>p.id===s.focus))s.focus=r.map.places[0].id;
 if(!r.cast.includes(s.trace))s.trace='';
 return s
}
function atlasFocus(r,id){if(r?.map&&r.map.places.some(p=>p.id===id))atlasState(r).focus=id}
const atlasSite=(r,id)=>r.map.places.find(p=>p.id===id);
const atlasPersonList=r=>r.cast.map(id=>getPerson(r,id)).filter(p=>p&&who(p.id));
const atlasHere=(r,id)=>atlasPersonList(r).filter(p=>p.at===id);
const atlasIcon=p=>atlasIcons[atlasTypes.indexOf(p.type)]||'planet';
const atlasClock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const atlasHours=p=>p.open===p.close?'全天开放':atlasClock(p.open)+' – '+(p.close<p.open?'次日 ':'')+atlasClock(p.close);
const atlasNeighbors=(r,id)=>r.map.edges.filter(e=>e.a===id||e.b===id).map(e=>({p:atlasSite(r,e.a===id?e.b:e.a),n:e.minutes})).sort((a,b)=>a.n-b.n);
const atlasThemesArt={city:'modern',campus:'modern',east:'eastern',fantasy:'sky',waste:'cyber',future:'cyber',palace:'eastern',island:'cafe',blank:'gallery'};
// Draw the atlas as vectors. The three coastlines keep their proportions as
// the viewport changes while the map's individual icons stay pixel aligned.
function atlasPaper(){
 const contour=['M-10 4Q10 1 25 16T30 53Q27 63 19 67T19 94Q2 112 -10 90Z','M57 -12Q74 0 68 10T74 35Q89 37 90 50T111 75L110 -10Z','M21 105Q31 85 38 86T57 73Q67 66 73 72T95 68L111 110Z'];
 const ink=contour.map((d,i)=>[1,.93,.85,.74,.63,.54].map((s,j)=>`<path d="${d}" transform="translate(${[4,95,66][i]*(1-s)},${[41,8,98][i]*(1-s)}) scale(${s})" fill="${j?'none':'currentColor'}" fill-opacity=".07" stroke="currentColor" stroke-opacity="${j?.13:.26}" stroke-width=".72" vector-effect="non-scaling-stroke"/>`).join('')).join('');
 const stars=Array.from({length:41},(_,i)=>`<circle cx="${(i*17+Math.sin(i)*9+7)%100}" cy="${(i*39+Math.cos(i*2.4)*15+18)%100}" r="${i%5?.11:.21}" fill="#ffe9bb" opacity="${i%4?.32:.86}"/>`).join('');
 return `<svg class="atLand" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${ink}${stars}</svg>
 <svg class="atCompass" viewBox="-26 -26 52 52" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width=".65"><circle r="16"/><circle r="20" stroke-dasharray="1 2.1"/><path d="M-12-12 12 12m-24 0 24-24M0-24 4-4 24 0 4 4 0 24-4 4-24 0-4-4Z"/></g><path fill="currentColor" d="M0-24 4-4 0 0ZM24 0 4 4 0 0ZM0 24-4 4 0 0ZM-24 0-4-4 0 0Z"/></svg>`
}
function atlasTrace(r,id){
 const taps=[];
 if(!id)return taps;
 for(const s of r.trail||[]){
  if(s.id!==id||s.to||!s.place||taps[0]?.place===s.place)continue;
  taps.unshift(s);
  if(taps.length===10)break
 }
 return taps
}
function atlasGraph(r,active,trace){
 const loc=new Map(r.map.places.map(p=>[p.id,p]));
 const path=(a,b,cls)=>`<line class="${cls}" vector-effect="non-scaling-stroke" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
 let road=r.map.edges.map(e=>path(loc.get(e.a),loc.get(e.b),e.a===active||e.b===active?'atNear':'atFar')).join('');
 for(let j=1;j<trace.length;j++){
  const a=loc.get(trace[j-1].place),b=loc.get(trace[j].place);
  if(a&&b)road+=path(a,b,'atDone')
 }
 const players=atlasPersonList(r);
 let upcoming='';
 for(const p of players){
  if(p.at||!p.to||!loc.has(p.to))continue;
  const here=loc.get(p.from),end=loc.get(p.to);
  if(here&&atlasState(r).trace===p.id){
   let prev=here;
   for(const id of (p.road||p.to).split(',')){const next=loc.get(id);if(next){road+=path(prev,next,'atNext');prev=next}}
  }
  upcoming+=`<button type="button" class="atTrip" data-act="atlasSelect" data-id="${end.id}">${ava(who(p.id))}<span>${esc(who(p.id).name)} → ${esc(end.name)}</span><time>${atlasClock(p.eta%1440)}</time></button>`
 }
 const n=r.map.places.length;
 const nodes=r.map.places.map(p=>{
  const visitors=players.filter(u=>u.at===p.id),closed=p.allowed==='-'||!lifeOpen(p,worldMinutes(r),r);
  const busy=visitors.length>0,chosen=p.id===active;
  const members=visitors.slice(0,3).map(u=>ava(who(u.id))).join('');
  const status=(closed?' · 未开放':'')+' · '+visitors.length+' 人';
  return `<button type="button" class="atNode${chosen?' selected':''}${closed?' dormant':''}${busy?' occupied':''}" style="left:${p.x}%;top:${p.y}%" data-act="atlasSelect" data-id="${p.id}" title="${esc(p.name+status)}" aria-label="${esc(p.name+status)}" aria-pressed="${chosen}">
  <span class="atSigil">${I(atlasIcon(p),20)}${closed?'<i>'+I('moon',11)+'</i>':''}</span>
  <span class="atLabel">${esc(p.name)}</span>
  ${busy?`<span class="atPile">${members}${visitors.length>3?'<b>+'+(visitors.length-3)+'</b>':''}</span>`:''}</button>`
 }).join('');
 return `<div class="atScroll"><div class="atGraph" style="--at-rows:${Math.max(2,Math.ceil(n/3)+(n===3?1:0))}">
 <img class="atVista" src="${art(atlasThemesArt[r.map.theme])}" alt="">${atlasPaper()}
 <svg class="atRoads" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${road}</svg>${nodes}</div></div>
 ${upcoming?`<div class="atTrips"><b>${I('atlasRoute',16)} 在途</b>${upcoming}</div>`:''}`
}
function atlasView(r){
 const s=atlasState(r),p=atlasSite(r,s.focus),n=r.map.places.length;
 const list=r.cast.map(who).filter(Boolean).map(c=>opt(c.id,c.name,s.trace)).join('');
 const trace=atlasTrace(r,s.trace);
 return `<section class="atAtlas">
 <div class="atCanvas panel atTone-${r.map.theme}">
 <div class="atHeader"><h3>${mapThemes[r.map.theme]}<small>${n} 处地点</small></h3>${isAuthor()?btn('添加地点','atlasEdit','plus','link'):''}</div>
 ${atlasGraph(r,p.id,trace)}
 <div class="atTools"><label>${I('atlasRoute',17)} 移动轨迹<select aria-label="查看角色移动轨迹" data-change="atlasTrace"><option value="">选择角色</option>${list}</select></label>
 ${s.trace?btn('跟随角色','atlasFollow','user','link',s.trace):'<span class="atHelp">点击地点查看详情</span>'}</div>
 ${s.trace?`<div class="atTrace">${trace.map(t=>`<button type="button" data-act="atlasSelect" data-id="${esc(t.place)}" ${atlasSite(r,t.place)?'':'disabled'}><span>${esc(t.name)}</span><small>${esc(atMinute(t.t))}</small></button>`).join('')||'<span>抵达新地点后，足迹就会记在这里。</span>'}</div>`:''}
 </div>
 <aside class="atAside panel">${atlasDetails(r,p)}</aside></section>`
}
function atlasDetails(r,p){
 const people=atlasHere(r,p.id),sealed=p.allowed==='-',open=!sealed&&lifeOpen(p,worldMinutes(r),r),editor=isAuthor();
 const actors=people.map(u=>{
  const c=who(u.id);
  return `<button type="button" class="atPerson" data-act="atlasFollow" data-id="${c.id}">${ava(c)}<span><b>${esc(c.name)}</b><small>${esc(editor?u.activity||'在此停留':'查看公开行踪')}</small></span><em>跟随</em>${I('next',12)}</button>`
 }).join('');
 const roads=atlasNeighbors(r,p.id);
 return `<div class="atPlace"><div class="atKicker">${I(atlasIcon(p),17)} ${p.type}${p.id===r.map.places[0].id?' · 起点':''}${p.mood?' · '+esc(p.mood):''}</div>
 <div class="atName"><h3>${esc(p.name)}</h3>${editor?ib('编辑地点','atlasEdit','edit',p.id):''}</div>
 <div class="atMeta"><span class="${open?'':'shut'}">${I('clock',15)} ${sealed?'暂时封闭':esc(atlasHours(p))+(open?'':' · 未开放')}</span>${p.season?'<span>'+esc(p.season)+'开放'+(r.seasonal===false?' · 限制已关闭':'')+'</span>':''}${p.allowed&&!sealed?' <span>'+I('lock',14)+' 限定进入</span>':''}</div>
 ${p.desc?`<p>${esc(p.desc)}</p>`:''}${p.rule&&editor?`<p class="atRule">${I('spark',15)}${esc(p.rule)}</p>`:''}
 <div class="atButtons">${editor?btn('安排前往','atlasOrder','atlasGo','btn soft',p.id,sealed?'disabled':''):''}${btn('查看纪事','atlasLog','book','link',p.id)}</div>
 <div class="atSubtitle"><b>此刻在场</b><small>${people.length}${p.cap?' / '+p.cap:''} 人</small></div>
 ${actors||'<p class="atQuiet">这里暂时没有人。</p>'}
 <div class="atSubtitle"><b>相邻地点</b><small>${seasonWalk(r,10)>10?'雪天慢行 · 已计入耗时':'步行时间'}</small></div>
 <div class="atNeighbors">${roads.map(({p:q,n})=>`<button data-act="atlasSelect" data-id="${q.id}" type="button">${I(atlasIcon(q),15)}<span>${esc(q.name)}</span><small>${seasonWalk(r,n)} 分钟</small></button>`).join('')||(editor?'<p class="sub">添加地点，连接第一条路线。</p>':'<p class="sub">还没有相邻地点。</p>')}</div></div>`
}
function atlasPaint(r){
 const wrap=$('.atAtlas');
 if(!wrap)return render();
 const old=$('.atScroll',wrap)?.scrollTop||0;
 wrap.outerHTML=atlasView(r);
 $('.atScroll').scrollTop=old
}
actions.atlasSelect=id=>{
 const r=activeRoom(),p=atlasSite(r,id);
 if(!p)return;
 pauseClock();atlasFocus(r,id);atlasPaint(r);
 if(innerWidth<900||modal.open)show('地点详情',atlasDetails(r,p),'','atModal')
};
changes.atlasTrace=el=>{
 const r=activeRoom(),s=atlasState(r);
 pauseClock();s.trace=el.value;
 const person=getPerson(r,s.trace);
 if(person)atlasFocus(r,person.at||person.to);
 atlasPaint(r);
 $('.atTrace button:last-child')?.scrollIntoView?.({block:'nearest',inline:'end'})
};
actions.atlasFollow=cid=>{pauseClock(false);modal.close();setFootView('follow',cid)};
actions.atlasLog=id=>{pauseClock(false);modal.close();setFootView('log','',id)};
actions.atlasOrder=id=>{
 const r=activeRoom(),p=atlasSite(r,id);
 if(!isAuthor()||!p)return;
 const options=atlasPersonList(r).map(u=>{
  const c=who(u.id),start=atlasSite(r,u.at),present=u.at===id;
  let blocked=present||!start;
  let info=!start?'正在前往'+(atlasSite(r,u.to)?.name||'目的地'):present?'已在这里':'';
  if(!info){
   const route=lifeRoute(r,u.id,id);
   blocked=!!route.error;
   info=route.error||'从'+start.name+'出发 · '+(route.eta-worldMinutes(r))+' 分钟后抵达'
  }
  return `<button type="button" class="atPerson" data-act="atlasSend" data-id="${u.id}" data-target="${p.id}" ${blocked?'disabled':''}>${ava(c)}<span><b>${esc(c.name)}</b><small>${esc(info)}</small></span>${I('atlasGo',17)}</button>`
 }).join('');
 show('安排前往',`<p class="atOrderTitle">${I(atlasIcon(p))} ${esc(p.name)}</p><p class="sub">选择一位角色即刻动身。推进时间后，角色会沿路线抵达。</p>${options}`,btn('返回地点','atlasSelect','back','link',id),'atModal')
};
actions.atlasSend=(cid,el)=>{
 const r=activeRoom(),id=el.dataset.target;
 if(!isAuthor()||!r.cast.includes(cid)||!atlasSite(r,id))return;
 const error=travelOrder(r,cid,id);
 if(error)return toast(error);
 const s=atlasState(r);s.trace=cid;atlasFocus(r,id);
 modal.close();save();render();
 toast(getLabel(cid)+' 已出发，预计'+atMinute(getPerson(r,cid).eta)+'抵达')
};

function atlasInUse(r,id){
 return atlasPersonList(r).some(p=>p.at===id||p.to===id||!p.at&&(p.from===id||p.road?.split(',').includes(id)))
}
function atlasReflow(map){
 // Preserve the relative order of assigned slots after adding or removing a node.
 const a=map.places.slice().sort((a,b)=>a.y-b.y||a.x-b.x);
 const b=a.map(()=>({}));
 atlasLayout(b);b.sort((a,b)=>a.y-b.y||a.x-b.x);
 a.forEach((p,i)=>Object.assign(p,b[i]))
}
function atlasTimeField(label,key,m){
 const times=Array.from({length:144},(_,i)=>i*10);
 if(!times.includes(m)){times.push(m);times.sort((a,b)=>a-b)}
 return `<label class="field">${label}<select name="${key}">${times.map(t=>opt(t,atlasClock(t),m)).join('')}</select></label>`
}
actions.atlasEdit=id=>{
 const r=activeRoom();
 if(!isAuthor()||!r?.map)return;
 const map=r.map,hub=id===map.places[0].id;
 const p=id?atlasSite(r,id):{name:'',desc:'',type:'公共',cap:0,mood:'',open:0,close:0,allowed:'',rule:''};if(!p)return;
 const linked=id?atlasNeighbors(r,id):[{p:atlasSite(r,atlasState(r).focus),n:10}];
 const all=map.places.filter(q=>q.id!==id);
 const links=all.map(q=>{
  const n=linked.find(v=>v.p.id===q.id)?.n;
  const select=Array.from({length:18},(_,i)=>opt((i+1)*10,(i+1)*10+' 分钟',n||10)).join('');
  return `<div class="atEdge"><label><input type="checkbox" name="adjacent" value="${q.id}" data-change="atlasAdjacent" ${n?'checked':''}><span>${esc(q.name)}</span></label><select aria-label="到${esc(q.name)}的时间" name="walk_${q.id}" ${n?'':'disabled'}>${select}</select></div>`
 }).join('');
 const allowed=p.allowed.split(',');
 const mode=!p.allowed?'全部角色':p.allowed==='-'?'暂时封闭':'指定角色';
 const rule=hub?'<p class="atGuide">起点供所有人集合，始终开放，不限制人数。</p>':`<div class="two">${atlasTimeField('开放时间','open',p.open)}${atlasTimeField('关闭时间','close',p.close)}</div>
 <p class="atGuide">两个时间相同表示全天开放。关闭时间早于开放时间时，次日关闭。</p>
 <label class="field">开放季节<select name="season">${opt('','全年开放',p.season||'')}${[...new Set([...worldCal().seasons,p.season])].filter(Boolean).map(v=>opt(v,v,p.season)).join('')}</select></label>
 ${r.seasonal===false?'<p class="atGuide">本空间已关闭季节影响，重新开启后将按季节限制进入。</p>':''}
 <div class="two"><label class="field">可进入的角色<select name="access" data-change="atlasAccess">${opts(['全部角色','指定角色','暂时封闭'],mode)}</select></label>
 <label class="field">人数上限<input type="number" min="1" max="9999" name="cap" value="${p.cap||''}" placeholder="不限"></label></div>
 <div id="atPass" ${mode==='指定角色'?'':'hidden'}><div class="atPass">${w.chars.map(c=>`<label><input type="checkbox" name="pass" value="${c.id}" ${allowed.includes(c.id)?'checked':''}>${ava(c)}${esc(c.name)}</label>`).join('')}</div></div>`;
 const datalist=choiceList('atPlaceNames',String(w.places||'').split(/[、,，;；\n]/).map(x=>x.trim()).filter(Boolean));
 const swap=(id&&all.length)?`<label class="field atSwap">地图位置<select name="swap"><option value="">保持当前位置</option>${all.map(q=>opt(q.id,'与「'+q.name+'」交换位置','')).join('')}</select></label>`:'';
 show(id?'编辑地点':'添加地点',`<form id="editor" class="atEditor">
 ${field('地点名称 *','name',p,'例如，废弃的音乐教室',0,36,'required list="atPlaceNames"')}${datalist}
 <div class="two"><label class="field">地点类型<select name="type">${opts(atlasTypes,p.type)}</select></label>${field('环境氛围','mood',p,'安静、神秘',0,28)}</div>
 ${field('地点描述','desc',p,'角落里摆着一架很久没人弹过的钢琴。',2,360)}
 ${rule}
 ${field('特殊设定（仅作者可见）','rule',p,'例如，午夜偶尔会传出钢琴声。',2,360)}
 ${all.length?`<h3>相邻地点</h3><p class="atGuide">勾选可直接往返的地点，设置每段路程的时间。</p><div class="atEdges">${links}</div>`:'<p class="atGuide">添加下一个地点时，可以设置往返路线。</p>'}
 ${swap}</form>`,(id&&!hub?ib('删除地点','atlasRemove','trash',id,'iconbtn erase'):'')+'<div class="spacer"></div>'+btn('取消','close')+btn(id?'保存地点':'添加地点','atlasSave','check','btn primary',id),'medium atModal')
};
changes.atlasAdjacent=el=>{el.closest('.atEdge').querySelector('select').disabled=!el.checked};
changes.atlasAccess=el=>{$('#atPass',modal).hidden=el.value!=='指定角色'};
function atlasCommit(r,map,focus,note){
 r.map=map;ensureLife(r);atlasFocus(r,focus);
 modal.close();save();render();toast(note);
 const node=$('.atNode.selected');
 if(node)node.scrollIntoView?.({behavior:state.reduce?'auto':'smooth',block:'nearest'})
}
actions.atlasSave=id=>{
 const r=activeRoom();
 if(!r?.map||!isAuthor())return;
 const f=formVals();if(!f)return;
 const map=structuredClone(r.map),hub=map.places[0].id;
 if(map.places.some(p=>p.id!==id&&p.name===f.name))return toast('地图中已有同名地点');
 const getChecked=key=>$$('input[name="'+key+'"]:checked',modal).map(e=>e.value);
 const adjacent=getChecked('adjacent'),pass=getChecked('pass');
 if(f.access==='指定角色'&&!pass.length)return toast('至少选择一位可以进入的角色');
 const allowed=hub===id?'':f.access==='指定角色'?pass.join(','):f.access==='暂时封闭'?'-':'';
 const p=id?map.places.find(q=>q.id===id):{id:uid(),x:100,y:100};
 if(!p)return;
 Object.assign(p,{name:f.name,type:f.type,desc:f.desc,open:hub===id?0:Number(f.open),close:hub===id?0:Number(f.close),mood:f.mood,rule:f.rule,allowed,season:hub===id?'':f.season||'',cap:hub===id?0:(Number(f.cap)||0)});
 if(id){
  const users=atlasPersonList(r).filter(u=>u.at===id||u.to===id);
  if(users.some(u=>!lifePermitted(p,u.id)||!lifeOpen(p,u.at?worldMinutes(r):u.eta,r))||p.cap&&users.length>p.cap)return toast('请先让在场或在途的角色离开，再限制进入');
  const swap=map.places.find(q=>q.id===f.swap);
  if(swap){[p.x,swap.x]=[swap.x,p.x];[p.y,swap.y]=[swap.y,p.y]}
 }else{
  map.places.push(p);atlasReflow(map)
 }
 map.edges=map.edges.filter(e=>e.a!==p.id&&e.b!==p.id);
 for(const q of adjacent)map.edges.push({a:p.id,b:q,minutes:Number(f['walk_'+q])});
 if(!atlasLinked(map))return toast('有地点无法抵达起点，请再连接一条路线');
 if(!validAtlas(map,k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(k)))return toast('请检查地点信息和步行时间');
 atlasCommit(r,map,p.id,id?'已保存地点和路线':'已在地图上添加「'+p.name+'」')
};
actions.atlasRemove=id=>{
 const r=activeRoom(),p=atlasSite(r,id);
 if(!isAuthor()||!p||r.map.places[0]===p)return;
 if(atlasInUse(r,id))return toast('还有角色在这里或正在经过，请等他们离开后再删除');
 const map=structuredClone(r.map);
 map.places=map.places.filter(q=>q.id!==id);
 map.edges=map.edges.filter(e=>e.a!==id&&e.b!==id);
 if(!atlasLinked(map))return toast('删除后会有地点无法抵达，请先为它们连接其他路线');
 confirmDo('删除「'+p.name+'」？','相连的路线会一并删除。已发生的事件和角色的足迹仍会保留。',()=>{
  atlasReflow(map);atlasCommit(r,map,map.places[0].id,'地点已删除')
 })
};
