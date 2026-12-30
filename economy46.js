'use strict';
// One opt-in economy per space. The only source of cash is opening funds
// plus the journal. A transfer has ONE row, posted to both parties.
paths.life46='<path d="M19 9V6c0-1-.7-2-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6m18 6h-5a2.5 2.5 0 1 0 0 5h5M16 14.5h.3"/>';
const entryNames46={salary:'职业收入',cost:'生活开支',in:'额外收入',out:'额外支出',buy:'购物',sale:'买卖',gift:'赠款',home:'购房与自建',rent:'房租',inherit:'传承'};
const goodNames46={food:'餐食',rest:'休闲',daily:'日用品',gift:'礼物',gear:'装备'};
const themes46={
 sky:{
  unit:'银币',jobs:['星语祭司','流浪剑士','飞空艇长','森林药师','星图绘师','守塔人'],
  goods:[
   ['云莓烤饼','烤饼上的果酱只在浮光港的早市有卖。掰开时还冒着热气。'],
   ['暮林蘑菇汤','一小碗白蘑菇和野葱，盛在带木柄的锡杯里。'],
   ['云海茶座','临窗留了张躺椅，可以看一会儿返航的飞空艇。'],
   ['星图笔记本','深蓝色的书脊，扉页压着七座浮岛的轮廓。'],
   ['月光铃','用指尖轻轻碰它，就能听见两声很轻的回响。'],
   ['银色怀表','表盖里留着嵌小像的位置，背面刻着一朵云。'],
   ['航海罗盘','指针能穿过浓雾，找到最近的浮空岛。'],
   ['观星镜','黄铜镜筒已有些磨旧。镜片却清亮得像水。']
  ]},
 modern:{
  unit:'元',jobs:['咖啡师','花艺师','摄影师','设计师','图书管理员','驻唱歌手'],
  goods:[
   ['海盐面包','外皮烤得微脆，袋口印着港边那家老面包房的名字。'],
   ['番茄牛肉饭','热腾腾的米饭上盖着一片煎蛋，还配了碟酸萝卜。'],
   ['午后电影票','最后一排，靠过道。片尾放映城市旧时的影像。'],
   ['风琴手账','把这一季的车票、照片和便签夹在一起。'],
   ['雏菊花束','花店老板在细绳里系了一张空白卡片。'],
   ['海边的八音盒','小小的玻璃灯塔，发条拧紧就开始旋转。'],
   ['帆布相机包','侧袋里缝着一块可拆下来的防雨布。'],
   ['胶片相机','旧货铺修好的旁轴相机，装着一卷新胶片。']
  ]},
 eastern:{
  unit:'灵石',jobs:['采药人','镖师','阵法师','炼丹师','符师','剑修'],
  goods:[
   ['桂花糕','新蒸出的米糕，面上撒了一层细碎的糖桂花。'],
   ['荷叶鸡','拆开荷叶就能闻见山菌和糯米的香气。'],
   ['听雨茶席','临溪坐半晌，等一壶山泉煮沸。'],
   ['竹简','数十枚素竹片用麻绳编好，正合适誊录游记。'],
   ['同心结','细细的红绳绕了几道，收尾藏在结里。'],
   ['白玉簪','簪尾雕了半枝梅，留下一点未经打磨的玉皮。'],
   ['行云靴','鞋底缀着轻身符，适合走山路。'],
   ['青锋剑','剑柄缠着蓝布，剑鞘上还留着铸剑师的印。']
  ]},
 cyber:{
  unit:'信用点',jobs:['巡线员','义体技师','飞行员','芯片设计师','档案修复师','快递员'],
  goods:[
   ['柑橘能量棒','一小管酸甜的果泥，外包装上画着一片旧果园。'],
   ['夜市拉面','切得很薄的炙肉片，浸在浓厚的汤里。'],
   ['静音舱体验','门一合上，窗外不停流动的广告就安静了。'],
   ['折叠终端','手掌大的电子纸，可以随时写下备忘。'],
   ['全息水母','把它放在手心，透明的触须就会舒展开。'],
   ['霓虹灯牌','只有一张明信片大，能滚动显示一句留言。'],
   ['防尘面罩','双层滤网可以挡住下城区的灰尘。'],
   ['夜视目镜','镜片把远处的灯光标成一列浅绿色的点。']
  ]}
};
const localTheme46=r=>themes46[Object.hasOwn(themes46,w.theme)?w.theme:'sky'];
const jobs46=r=>localTheme46(r).jobs.map((job,i)=>({job,daily:[32,36,48,40,30,26][i]}));
function defaultAccount46(r,id){
 const job=(who(id)?.role||'').trim().slice(0,30);
 return {id,job,daily:jobs46(r).find(v=>v.job===job)?.daily??(job?30:0),opening:120,cost:10,goal:'',target:0}
}
function defaults46(r){
 const theme=localTheme46(r);
 const goods=theme.goods.map(([name,desc],i)=>({id:uid(),name,desc,price:[6,12,18,20,28,55,75,140][i],
  kind:['food','food','rest','daily','gift','gift','gear','gear'][i],stock:[-1,-1,-1,10,5,3,3,1][i]}));
 return {unit:theme.unit,start:r.log.length,auto:true,day:roomDay(r),accounts:r.cast.map(id=>defaultAccount46(r,id)),goods,book:[]}
}
const money46=(r,amount)=>Number(amount).toLocaleString('zh-CN')+' '+(r?.econ46?.unit||localTheme46(r).unit);
const canEdit46=r=>!!r&&activeRoom()===r&&page==='space'&&!spaceSetup&&footView==='living'&&isAuthor()&&!player39(r);
function ui46(r){
 const v=roomState40(r);
 const ui=v.livingUI||(v.livingUI={tab:'wallet',actor:''});
 if(!r.cast.includes(ui.actor))ui.actor=r.cast[0]||'';
 return ui
}
function refresh46(r){
 if(!canEdit46(r))return;
 pauseClock(false);modal.close();save();render()
}
function syncAccounts46(r){
 const e=r.econ46;if(!e)return;
 const ids=new Set(e.accounts.map(a=>a.id));
 for(const id of r.cast)if(!ids.has(id)&&who(id)){e.accounts.push(defaultAccount46(r,id));ids.add(id)}
}
const cap46=9999999;
const int46=(n,min=0,max=cap46)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const num46=n=>typeof n==='string'&&/^-?\d+$/.test(n)?Number(n):n;
const str46=(s,max,empty=false)=>typeof s==='string'&&s.length<=max&&(empty||!!s.trim());
const bad46=error=>({error});
const cashIndex46=new WeakMap();
function tally46(e){
 const book=e.book;
 let c=cashIndex46.get(e);
 if(!c||c.top!==book[0]||c.length!==book.length){
  const totals=new Map();
  const add=(id,key,n)=>{
   if(!id)return;
   if(!totals.has(id))totals.set(id,{earned:0,spent:0});
   totals.get(id)[key]+=n
  };
  for(const b of book){add(b.from,'spent',b.amount);add(b.to,'earned',b.amount)}
  c={top:book[0],length:book.length,totals};cashIndex46.set(e,c)
 }
 return c.totals
}
function account46(r,id){
 const e=r?.econ46,a=e?.accounts.find(v=>v.id===id);if(!a)return;
 const {earned=0,spent=0}=tally46(e).get(id)||{},balance=a.opening+earned-spent;
 const things=itemList(r).filter(x=>x.owner===id&&!keepsakeDue(x)&&!x.hidden);
 const assets=things.reduce((s,x)=>s+(!x.broken&&x.price46||0),balance+property46(r,id));
 return {...a,balance,earned,spent,assets,things}
}
function post46(r,kind,amount,label,{from='',to='',item='',event='',auto=false}={}){
 const b={id:uid(),at:worldMinutes(r),kind,amount,label,from,to,item,event,auto};
 r.econ46.book.unshift(b);
 return b
}
function setup46(r,{unit,auto,freeze=r.econ46?.freeze||false}){
 if(!canEdit46(r))return bad46('请在当前空间的生活页设置');
 if(!str46(unit,8))return bad46('请填写 1 到 8 个字的货币名称');
 if(!r.econ46)r.econ46=defaults46(r);
 Object.assign(r.econ46,{unit:unit.trim(),auto:!!auto,freeze:!!freeze});syncAccounts46(r);
 return {ok:true}
}
function profession46(r,id,input){
 if(!canEdit46(r)||!here(r,id))return bad46('请选择当前空间的角色');
 const cur=account46(r,id);if(!cur)return bad46('请先开启收支');
 const {job='',goal=''}=input,daily=num46(input.daily),cost=num46(input.cost),target=num46(input.target??0),opening=num46(input.opening??cur.opening);
 if(!str46(job,30,true)||!str46(goal,42,true))return bad46('职业最多 30 字，储蓄目标最多 42 字');
 if(![daily,cost,target,opening].every(n=>int46(n)))return bad46('金额须为 0 至 9,999,999 的整数');
 if(opening!==cur.opening&&r.econ46.book.some(e=>e.from===id||e.to===id))return bad46('已有收支，请通过记一笔调整余额');
 Object.assign(r.econ46.accounts.find(x=>x.id===id),{job:job.trim(),daily,cost,opening,goal:goal.trim(),target});
 return {ok:true}
}
function adjust46(r,id,{income,amount,label}){
 if(!canEdit46(r)||!here(r,id)||!account46(r,id))return bad46('请选择当前空间的角色');
 const value=num46(amount);
 if(!int46(value,1)||typeof income!=='boolean')return bad46('金额须为 1 至 9,999,999 的整数');
 if(!str46(label||'',80,true))return bad46('说明最多 80 字');
 if(!income&&value>account46(r,id).balance)return bad46('余额不足，不能记下这笔支出');
 const kind=income?'in':'out';
 post46(r,kind,value,label?.trim()||entryNames46[kind],income?{to:id}:{from:id});
 return {ok:true}
}
function validGood46(g){
 return str46(g.name,36)&&str46(g.desc,140,true)&&Object.hasOwn(goodNames46,g.kind)&&int46(g.price,1)&&int46(g.stock,-1,9999)
}
function saveGood46(r,id,{name,desc='',kind,price,stock}){
 if(!canEdit46(r)||!r.econ46)return bad46('请先开启收支');
 const list=r.econ46.goods,old=list.find(x=>x.id===id);
 if(id&&!old)return bad46('商品已下架');
 const g={id:id||uid(),name:name?.trim(),desc:desc.trim(),kind,price:num46(price),stock:num46(stock)};
 if(!validGood46(g))return bad46('请检查名称、分类、价格和库存');
 if(list.some(x=>x.id!==g.id&&x.name===g.name))return bad46('已有同名商品，请换个名字');
 if(old)Object.assign(old,g);else list.unshift(g);
 return {ok:true,good:g}
}
function removeGood46(r,id){
 if(!canEdit46(r)||!r.econ46)return bad46('请先开启收支');
 const list=r.econ46.goods,i=list.findIndex(v=>v.id===id);
 if(i<0)return bad46('商品已下架');
 list.splice(i,1);
 return {ok:true}
}

// Midnight is common to single scenes, travel, roleplay and accelerated time.
// Newcomers start today. Neither a second clock tick nor loading pays twice.
function settleDay46(r){
 const e=r.econ46,day=roomDay(r);
 if(!e||e.day>=day)return;
 e.day=day;
 if(e.freeze)return;
 const active=[...new Set(r.cast)].filter(id=>here(r,id)).map(id=>account46(r,id)).filter(Boolean);
 for(const a of active){
  const available=a.balance+a.daily,paid=Math.min(a.cost,available);
  if(a.daily)post46(r,'salary',a.daily,a.job?a.job+' · 日薪':'每日收入',{to:a.id});
  if(paid||a.cost)post46(r,'cost',paid,paid<a.cost?'生活开支 · 余额不足，未付 '+(a.cost-paid):'每日生活开支',{from:a.id})
 }
 payRent47(r)
}
function available46(r,id){
 return !!(r?.econ46&&here(r,id)&&canJoin(r,id)&&keepsakePresent(r,id)&&r.econ46.accounts.some(a=>a.id===id))
}
const tradePair46=(r,a,b)=>a!==b&&available46(r,a)&&available46(r,b)&&canMeet(r,a,b);
const sellable46=(r,a)=>(account46(r,a)?.things||[]).filter(x=>!x.broken&&!x.room47);
function enjoy46(r,id,g){
 const p=getPerson(r,id),meal=g.kind==='food';
 p.energy=maxMin(p.energy+(meal?13:30));
 if(r.bodyOn===false)return;
 bodyDefaults39(p);
 if(meal&&!p.bodyNoFood){
  bodyValue39(p,'bodyHunger',-52);bodyValue39(p,'bodyFull',57)
 }
 bodyValue39(p,'bodyStamina',meal?12:22);
 bodyValue39(p,'bodyEase',meal?6:18);
 if(!meal)bodyValue39(p,'bodySleep',-15);
 bodyNote39(r,p,meal?'吃了「'+g.name+'」，缓过劲来。':'忙里偷闲，享受了「'+g.name+'」。')
}
// No cash moves until both the physical and the story conditions succeed.
// Commerce scenes share the same sealed witness rules as keepsake transfers.
function marketBeat46(r,data,itemId){
 const beat=commerceScene46(r,data);
 return weaveEvent(r,{...beat,a:data.a,b:data.b,itemId,commerce46:data.kind,product46:data.name,cost46:data.amount,unit46:r.econ46.unit})
}
function buy46(r,id,goodId,auto=false){
 if(!auto&&!canEdit46(r))return bad46('请在当前空间的生活页购买');
 if(shouldDecide(r))return bad46('请先处理等待中的剧情抉择');
 if(!available46(r,id))return bad46('这位角色暂时无法购物');
 const a=account46(r,id),g=r.econ46.goods.find(x=>x.id===goodId);
 if(!g||g.stock===0)return bad46('这件商品已售罄或下架');
 if(a.balance<g.price)return bad46('余额不足，还差 '+money46(r,g.price-a.balance));
 const instant=g.kind==='food'||g.kind==='rest';
 if(g.kind==='food'&&getPerson(r,id).bodyNoFood)return bad46('这位角色无需进食，请选择其他商品');
 if(auto&&(!r.econ46.auto||!instant||a.balance-g.price<a.target+a.cost+homeExpense47(r,id)||id===player39(r)))return bad46('不符合自主消费条件');
 const x=instant?null:makeKeepsake(r,{owner:id,name:g.name,type:keepsakeTypes[{daily:0,gift:1,gear:3}[g.kind]],description:g.desc,
  origin:'从商店购入，花费 '+money46(r,g.price)+'。',former:'商店'});
 if(!instant&&!x)return bad46('无法放入随身物品');
 const event=marketBeat46(r,{a:id,b:'',kind:'buy',category:g.kind,name:g.name,amount:g.price,auto},x?.id);
 if(!event){if(x)r.items.pop();return bad46('此刻无法购买，请稍后再试')}
 if(x){
  x.price46=g.price;
  x.history.pop();
  noteKeepsake(r,x,'购入 · '+getLabel(id)+' 花费 '+money46(r,g.price),event.id)
 }else enjoy46(r,id,g);
 if(g.stock>0)g.stock--;
 post46(r,'buy',g.price,(auto?'自主购买 · ':'购入 · ')+g.name,{from:id,event:event.id,item:x?.id,auto});
 return {ok:true,event,item:x}
}
function deal46(r,{from,to,item='',amount}){
 if(!canEdit46(r))return bad46('请在当前空间的生活页交易');
 if(shouldDecide(r))return bad46('请先处理等待中的剧情抉择');
 if(!tradePair46(r,from,to))return bad46('请让两位清醒的角色在同一地点见面');
 const price=num46(amount);
 if(!int46(price,1))return bad46('金额须为 1 至 9,999,999 的整数');
 const x=item?sellable46(r,from).find(x=>x.id===item):null;
 if(item&&!x)return bad46('只能出售自己持有、完好且无需归还的物品');
 const payer=x?to:from,payee=x?from:to,kind=x?'sale':'gift';
 const cash=account46(r,payer).balance;
 if(price>cash)return bad46(getLabel(payer)+'余额不足，还差 '+money46(r,price-cash));
 const event=marketBeat46(r,{a:from,b:to,kind,category:'',name:x?.name||'',amount:price,auto:false},x?.id);
 if(!event)return bad46('未能成交，请确认双方仍在同一地点');
 const label=getLabel(from)+(x?'将「'+x.name+'」卖给':'赠款给')+getLabel(to);
 if(x){
  x.owner=to;x.price46=price;x.site='';
  noteKeepsake(r,x,label+' · '+money46(r,price),event.id)
 }
 post46(r,kind,price,label,{from:payer,to:payee,item:x?.id,event:event.id});
 return {ok:true,event}
}
// Up to one optional scene per day in the whole room. Respect savings and
// fixed expenses. Offstage, sleeping or player-controlled OCs never shop.
function shopTick46(r){
 const e=r.econ46,h=r.time%24;
 if(!e?.auto||r.minute||![12,18].includes(h)||shouldDecide(r)||player39(r))return;
 for(const b of e.book){
  if(b.at<roomDay(r)*1440)break;
  if(b.auto)return
 }
 const supply=e.goods.filter(g=>g.stock!==0&&['food','rest'].includes(g.kind));
 if(!supply.length)return;
 const choices=[];
 for(const id of r.cast){
  if(!available46(r,id))continue;
  const a=account46(r,id),p=getPerson(r,id),person=who(id);
  const locks=[person.locks,person.intentLimit].join(' ');
  if(/不花钱|不购物|拒绝消费|从不买|不能购买/.test(locks))continue;
  const left=a.balance-a.cost-a.target-homeExpense47(r,id),impulse=person.traits?.[2]??50;
  const hunger=r.bodyOn===false?30:p.bodyHunger??30;
  const tired=Math.max(100-p.energy,r.bodyOn===false?0:p.bodySleep||0);
  for(const g of supply){
   const meal=g.kind==='food';
   if(left<g.price||meal&&(p.bodyNoFood||/无需进食|不进食|禁食/.test(locks)))continue;
   const need=meal?hunger:tired;
   if(need<25||need<52&&g.price>left*(.18+impulse/250))continue;
   choices.push({id,g,n:need*(60+impulse)/(g.price+8),need})
  }
 }
 if(!choices.length)return;
 const choice=weighted(choices,c=>c.n);
 if(choice.need<60&&Math.random()>.4)return;
 return buy46(r,choice.id,choice.g.id,true).event
}


// Check the actual cash history in order, including transfers. Never import a
// negative balance, duplicate posting or a purchase whose receipt disagrees.
function validCommerce46(l,id){
 if(!('commerce46'in l))return l.weave!=='market'&&!['cost46','product46','unit46'].some(k=>k in l);
 const kind=l.commerce46;
 return ['buy','sale','gift'].includes(kind)&&l.weave==='market'&&int46(l.cost46,1)&&str46(l.unit46,8)&&
  (kind==='buy'?l.b==='':id(l.b)&&l.a!==l.b)&&
  (kind==='gift'?l.product46===''&&!l.itemId:str46(l.product46,42))&&(kind!=='sale'||id(l.itemId))
}
function validEconomy46(r,id,nested){
 if(!('econ46'in r))return true;
 const e=r.econ46;
 const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k));
 if(!exact(e,['unit','start','day','auto','freeze','accounts','goods','book'])||!str46(e.unit,8)||typeof e.auto!=='boolean'||'freeze'in e&&typeof e.freeze!=='boolean'||e.day!==roomDay(r)||
  !Array.isArray(e.accounts)||!Array.isArray(e.goods)||!Array.isArray(e.book)||!Array.isArray(r.cast)||!Array.isArray(r.log))return false;
 const values=new Map(),goods=new Set(),bookIds=new Set(),receipts=new Map(),recurring=new Set();
 for(const a of e.accounts){
  if(!exact(a,['id','opening','job','daily','cost','goal','target'])||!id(a.id)||values.has(a.id)||!str46(a.job,30,true)||
    !str46(a.goal,42,true)||![a.daily,a.opening,a.cost,a.target].every(n=>int46(n)))return false;
  values.set(a.id,a.opening)
 }
 if(r.cast.some(v=>!values.has(v)))return false;
 for(const g of e.goods){
  if(!exact(g,['id','kind','name','desc','price','stock'])||!id(g.id)||goods.has(g.id)||!validGood46(g))return false;
  goods.add(g.id)
 }
 if(!Number.isSafeInteger(e.start)||e.start<0||!nested&&e.start>r.log.length)return false;
 // A journal-only IF carries memories of the old economy but begins with a
 // fresh inventory. Only match receipts since activation in this timeline.
 if(!nested)for(let i=0;i<r.log.length-e.start;i++){
  const l=r.log[i];if(l?.commerce46||l?.weave==='legacy'&&l.legacy48)receipts.set(l.id,l)
 }
 let last=-1;
 for(let i=e.book.length-1;i>=0;i--){
  const b=e.book[i];
  if(!exact(b,['id','at','kind','label','from','to','amount','item','event','auto'])||!id(b.id)||bookIds.has(b.id)||
   !Object.hasOwn(entryNames46,b.kind)||!int46(b.at,Math.max(last,0),worldMinutes(r))||!int46(b.amount,b.kind==='cost'?0:1)||
   !str46(b.label,240)||typeof b.auto!=='boolean'||b.auto&&b.kind!=='buy')return false;
  bookIds.add(b.id);last=b.at;
  const {from,to,kind,amount,event,item}=b;
  const both=kind==='gift'||kind==='sale'||kind==='inherit',incoming=kind==='in'||kind==='salary';
  if(from===to||(incoming?from!=='':!values.has(from))||(incoming||both?!values.has(to):to!==''))return false;
  if(kind==='salary'||kind==='cost'){
   const key=kind+':'+b.at+':'+(from||to);
   if(b.at%1440||recurring.has(key))return false;
   recurring.add(key)
  }
  if(kind==='inherit'){
   if(!id(event)||item!=='')return false;
   if(!nested){
    const l=receipts.get(event);
    if(l?.weave!=='legacy'||l.legacy48!==amount||worldMinutes(l)!==b.at||l.a!==from||l.b!==to)return false;
    receipts.delete(event)
   }
  }else if(both||kind==='buy'){
   if(!id(event)||(item!==''&&!id(item))||kind==='sale'&&!item||kind==='gift'&&item)return false;
   if(!nested){
    const l=receipts.get(event);
    if(!l||l.commerce46!==kind||l.cost46!==amount||worldMinutes(l)!==b.at||(l.itemId||'')!==item||
     l.a!==(kind==='sale'?to:from)||l.b!==(kind==='sale'?from:to))return false;
    receipts.delete(event)
   }
  }else if(item!==''||event!=='')return false;
  if(from){
   if(values.get(from)<amount)return false;
   values.set(from,values.get(from)-amount)
  }
  if(to){
   const balance=values.get(to)+amount;
   if(!Number.isSafeInteger(balance))return false;
   values.set(to,balance)
  }
 }
 return !receipts.size
}
function walletNote46(c,r){
 if(!r||!r.cast.includes(c.id))return '';
 const a=account46(r,c.id);if(!a)return '';
 const detail=fullChronicle()&&!player39(r);
 if(!a.job&&!detail)return '';
 return '<section class="myHouses45"><small>当前生活 · '+esc(r.name)+'</small><div>'+I('life46',22)+'<div><b>'+esc(a.job||'未设置职业')+'</b>'+
  (detail?'<span>　余额 '+esc(money46(r,a.balance))+'</span>':'')+'</div></div></section>'
}
