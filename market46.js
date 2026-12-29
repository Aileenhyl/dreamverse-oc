'use strict';
Object.assign(paths,{
 meal46:'<path d="M2 11h20a10 10 0 0 1-20 0Zm5 9h10M8 7c-2-2 2-3 0-5m4 5c-2-2 2-3 0-5m4 5c-2-2 2-3 0-5"/>',
 relax46:'<path d="M3 8h14v5a7 7 0 0 1-14 0ZM17 9h2a3 3 0 0 1 0 6h-2M5 21h13M7 5c-1.5-1.5 1.5-2 0-3m5 3c-1.5-1.5 1.5-2 0-3"/>',
 parcel46:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8Q4 8 5 5c1-4 6-2 7 3Zm0 0q8 0 7-3c-1-4-6-2-7 3Z"/>',
 pack46:'<path d="M4 9a8 6 0 0 1 16 0v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM9 4a3 3 0 0 1 6 0M7 21v-6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6M10 9h4m-7 7h10"/>',
 change46:'<circle cx="12" cy="12" r="9"/><path d="m12 7 4 5-4 5-4-5Z"/>'
});
const {market46,trade46}=(()=>{
 const icons={food:'meal46',rest:'relax46',daily:'keepsake',gift:'parcel46',gear:'pack46'};
 const effects={
  food:'购买后立即享用，可补充体力、饱足感和精力。',
  rest:'购买后立即体验，可恢复精力、提升舒适度。',
  daily:'买下后成为随身物品，可以转赠、借出或出售。',
  gift:'买下后由购买人保管，可以作为礼物送出。',
  gear:'买下后成为随身装备，可以转赠或出售。'
 };
 const hint=(r,k)=>['food','rest'].includes(k)&&r.bodyOn===false?'购买后立即使用，可恢复精力。':effects[k];
 const cash=(r,n)=>esc(money46(r,n));
 const balance=(r,id)=>account46(r,id).balance;
 const cast=r=>r.cast.filter(who);
 const room=key=>{
  const r=activeRoom();
  return r?.econ46&&canEdit46(r)&&ui46(r).tab===key?r:null
 };
 const byId=(r,id)=>r.econ46.goods.find(x=>x.id===id);
 const selected=r=>{
  const ids=cast(r),v=ui46(r);
  return ids.includes(v.actor)?v.actor:ids.find(id=>available46(r,id))||ids[0]
 };
 const status=(r,id)=>{
  const p=getPerson(r,id);
  return p?.asleep?'休息中':p?.to?'在路上':!available46(r,id)?'暂不可用':siteFor(r,id)?.name||''
 };
 const paint=(r,focus)=>{
  const root=$('#market46');
  if(!root)return;
  root.innerHTML=ui46(r).tab==='shop'?shelves(r):exchange(r);
  if(focus)root.querySelector(focus)?.focus?.({preventScroll:true})
 };
 const numberField=(label,key,value,min,max,attrs='')=>`<label class="field">${esc(label)}
  <input name="${key}" type="number" min="${min}" max="${max}" step="1" inputmode="numeric" value="${esc(value)}" required ${attrs}></label>`;
 const stockText=x=>x.stock===-1?'不限量':x.stock?'余 '+x.stock+' 件':'已售罄';
 const badge=k=>`<span class="marketBadge46 ${icons[k]}">${I(icons[k],24)}</span>`;
 const identity=(x,edit=false)=>`<div class="marketGoods46">${badge(x.kind)}
  <div><b>${esc(x.name)}</b><small>${esc(goodNames46[x.kind])} · ${esc(stockText(x))}</small></div>
  ${edit?ib('编辑商品「'+x.name+'」','editGood46','edit',x.id):''}</div>`;
 const receiptRow=(label,value,cls='')=>`<div><span>${esc(label)}</span><b class="${cls}">${value}</b></div>`;
 const actorSelect=(r,ids,value,key,label)=>`<label class="field">${label}<select aria-label="${label}" data-change="marketActor46" data-key="${key}">${ids.length?ids.map(id=>{
  const tag=status(r,id);
  return opt(id,getLabel(id)+(tag?' · '+tag:''),value)
 }).join(''):'<option value="">暂无角色</option>'}</select></label>`;
 const shopper=(r,id)=>`<div class="marketBuyer46">${ava(who(id))}${actorSelect(r,cast(r),id,'buyer','购买人')}
  ${id?`<div class="marketPurse46">余额<b>${cash(r,balance(r,id))}</b></div>`:''}</div>`;
 function shopError(r,a,x){
  if(!a)return '暂无角色';
  if(!x.stock)return '已售罄';
  if(shouldDecide(r))return '待抉择';
  if(!available46(r,a))return '暂不可买';
  if(x.kind==='food'&&getPerson(r,a).bodyNoFood)return '无需进食';
  return balance(r,a)<x.price?'余额不足':''
 }
 function shelfItem(r,a,x){
  const why=shopError(r,a,x);
  return `<article class="marketProduct46">${identity(x,true)}
   ${x.desc?`<p class="marketNote46">${esc(x.desc)}</p>`:''}
   <div class="marketBottom46"><span class="marketAmount46">${I('change46',17)}${cash(r,x.price)}</span>
   ${btn(why||'购买','marketBuy46','','btn soft',x.id,'aria-label="'+esc((why||'购买')+' · '+x.name)+'"'+(why?' disabled':''))}</div></article>`
 }
 function shelves(r){
  const a=selected(r),v=ui46(r),list=r.econ46.goods,filter=list.length>8;
  const top=`<div class="marketLead46">${shopper(r,a)}${btn('添加商品','editGood46','plus','btn soft')}</div>`;
  if(!list.length)return top+'<p class="marketEmpty46">还没有上架的商品。添加一件本地特产吧。</p>';
  const tip=shouldDecide(r)?'请先处理等待中的剧情抉择，再来购物。':a&&!available46(r,a)?getLabel(a)+'暂时不能购买。请选择一位清醒、已抵达开放地点的角色。':'餐食与休闲买后即用。其余商品会交给购买人，记入「物品与信物」。';
  const query=filter?v.shopQuery46||'':'',kind=filter?v.shopKind46||'':'';
  const filters=filter?`<div class="marketFilter46">${search('shopQuery46','搜索商品',query)}
   <select aria-label="筛选商品类型" data-change="shopKind46">${opt('','全部类型',kind)+Object.entries(goodNames46).map(([k,n])=>opt(k,n,kind)).join('')}</select></div>`:'';
  return top+`<p class="marketNote46">${esc(tip)}</p>${filters}<div class="marketGrid46">${shelfRows(r,a,query,kind)}</div>`
 }
 function shelfRows(r,a,query,kind){
  const q=query.trim().toLowerCase();
  return r.econ46.goods.filter(x=>(!kind||kind===x.kind)&&x.name.toLowerCase().includes(q)).map(x=>shelfItem(r,a,x)).join('')||'<p class="marketEmpty46" role="status">没有符合条件的商品。</p>'
 }
 function filterShelf(key,value){
  const r=room('shop');if(!r)return;
  pauseClock();
  const v=ui46(r);v[key]=value;
  $('.marketGrid46').innerHTML=shelfRows(r,selected(r),v.shopQuery46||'',v.shopKind46||'')
 }
 inputs.shopQuery46=el=>filterShelf('shopQuery46',el.value);
 changes.shopKind46=el=>filterShelf('shopKind46',el.value);
 changes.marketActor46=el=>{
  const key=el.dataset.key,r=room(key==='buyer'?'shop':'trade');if(!r||!cast(r).includes(el.value))return;
  pauseClock();
  const v=ui46(r);
  if(key==='to'){v.trader46=el.value;v.quoteKey46=''}
  else if(el.value!==v.actor){v.actor=el.value;v.saleItem46='';v.quoteKey46=''}
  paint(r,'[data-key="'+key+'"]')
 };
 const kindHint=(r,k)=>`<p class="marketNote46" id="goodHint46">${esc(hint(r,k))}</p>`;
 actions.editGood46=(id='')=>{
  const r=room('shop');if(!r)return;
  const x=id?byId(r,id):{name:'',kind:'daily',price:'',stock:-1,desc:''};if(!x)return;
  const unlimited=x.stock===-1;
  const remove=id?ib('下架商品','removeShelf46','trash',id,'iconbtn erase'):'';
  show(id?'编辑商品':'添加商品',`<form id="editor">
   ${field('商品名称 *','name',x,'例如，星砂手链',0,36,'required')}
   <div class="two"><label class="field">类型<select name="kind" data-change="goodKind46">${Object.entries(goodNames46).map(([k,n])=>opt(k,n,x.kind)).join('')}</select></label>
    ${numberField('单价（'+r.econ46.unit+'）','price',x.price,1,9999999)}</div>
   ${kindHint(r,x.kind)}
   <div class="marketStock46">${numberField('剩余库存','stock',unlimited?'':x.stock,0,9999,unlimited?'disabled placeholder="不限量"':'')}
    <label class="checkline"><input type="checkbox" name="unlimited" ${unlimited?'checked':''} data-change="goodStock46">不限量</label></div>
   ${field('商品说明','desc',x,'外观、用途或背后的故事',2,140)}
   </form>`,remove+'<div class="spacer"></div>'+btn('取消','close')+btn(id?'保存修改':'上架商品','saveShelf46','check','btn primary',id),'marketDialog46')
 };
 changes.goodKind46=el=>{
  const r=room('shop');if(r)$('#goodHint46',modal).textContent=hint(r,el.value)
 };
 changes.goodStock46=el=>{
  const input=$('[name="stock"]',modal);
  input.disabled=el.checked;
  if(el.checked){input.dataset.previous=input.value;input.value='';input.placeholder='不限量'}
  else{input.value=input.dataset.previous||'1';input.placeholder='0 至 9999';input.focus();input.select()}
 };
 actions.saveShelf46=id=>{
  const r=room('shop');if(!r)return;
  const f=formVals();if(!f)return;
  const result=saveGood46(r,id,{name:f.name,kind:f.kind,price:Number(f.price),stock:f.unlimited?-1:Number(f.stock),desc:f.desc});
  if(!result.ok)return toast(result.error);
  const v=ui46(r);v.shopKind46='';v.shopQuery46='';
  refresh46(r);toast(id?'已更新「'+f.name+'」':'已上架「'+f.name+'」')
 };
 actions.removeShelf46=id=>{
  const r=room('shop'),x=r&&byId(r,id);if(!x)return;
  confirmDo('下架「'+x.name+'」？','这件商品将从商店移除。角色已买下的物品和收支记录会保留。',()=>{
   if(r!==room('shop')||x!==byId(r,id))return;
   const result=removeGood46(r,id);
   if(!result.ok)return toast(result.error);
   refresh46(r);toast('已下架「'+x.name+'」')
  },'确认下架')
 };
 actions.marketBuy46=id=>{
  const r=room('shop'),x=r&&byId(r,id);if(!x)return;
  const a=selected(r),why=shopError(r,a,x);if(why)return toast(why);
  const n=balance(r,a);
  show('购买商品',identity(x)+kindHint(r,x.kind)+`<div class="marketReceipt46">
   ${receiptRow(getLabel(a)+'的余额',cash(r,n))}
   ${receiptRow('本次支付','− '+cash(r,x.price),'paid46')}
   ${receiptRow('购买后余额',cash(r,n-x.price))}</div>`,
   btn('取消','close')+btn('确认购买','marketPay46','check','btn primary',id,'data-who="'+esc(a)+'" data-price="'+x.price+'"'),'marketDialog46')
 };
 actions.marketPay46=(id,el)=>{
  const r=room('shop'),x=r&&byId(r,id);if(!x)return;
  const a=selected(r);
  if(a!==el.dataset.who||x.price!==Number(el.dataset.price))return toast('购买人或价格已变化，请重新确认');
  const result=buy46(r,a,id);
  if(!result.ok)return toast(result.error);
  // Keep the most recent purchase selected when the author opens resale.
  if(result.item)Object.assign(ui46(r),{saleItem46:result.item.id,quoteKey46:''});
  refresh46(r);toast(getLabel(a)+'买下「'+x.name+'」，余额 '+money46(r,balance(r,a)))
 };

 // Quotes are only interface state. They never enter a save or another room.
 function quote(r){
  const v=ui46(r),from=selected(r),peers=cast(r).filter(id=>id!==from),sale=v.modeMarket46==='sell';
  const to=peers.includes(v.trader46)?v.trader46:peers.find(id=>tradePair46(r,from,id))||peers[0];
  const items=from&&sale?sellable46(r,from):[];
  const x=items.find(y=>y.id===v.saleItem46)||items[0],item=x?.id||'';
  const key=[from,to,sale,item].join(':');
  const raw=key===v.quoteKey46?v.offer46:(x?.price46||'');
  const amount=Number(raw),payer=sale?to:from;
  const why=shouldDecide(r)?'请先处理等待中的剧情抉择，再安排交易。':!from||!to?'至少需要两位角色才能交易。':
   !available46(r,from)||!available46(r,to)?'双方都需要清醒，并已抵达可活动的地点。':
   !tradePair46(r,from,to)?'双方需要在同一地点见面，才能完成交易。':
   sale&&!x?'卖家没有可以出售的物品。借来的、损坏的或需要归还的物品不能出售。':
   raw===''?'请填写'+(sale?'售价。':'赠送金额。'):
   !Number.isInteger(amount)||amount<1||amount>9999999?'请填写 1 至 9,999,999 的整数。':
   amount>balance(r,payer)?getLabel(payer)+'的余额不足，还差 '+money46(r,amount-balance(r,payer))+'。':'';
  return {from,to,sale,x,items,item,peers,raw,amount,key,why}
 }
 function dealPreview(r,q){
  const {sale,from,to,amount,x,why}=q;
  if(why)return `<p class="${q.raw===''?'marketNote46':'marketError46'}">${esc(why)}</p>`;
  const row=(id,n)=>receiptRow(getLabel(id),cash(r,balance(r,id))+' → '+cash(r,balance(r,id)+n),n>0?'gain46':'paid46');
  const delta=sale?amount:-amount;
  return `<div class="marketReceipt46">${sale?receiptRow('物品去向',esc('「'+x.name+'」交给'+getLabel(to))):''}
   ${row(from,delta)}${row(to,-delta)}</div>`
 }
 function exchange(r){
  const q=quote(r),{sale,from,to,items,item,peers,x}=q;
  const party=(id,label,key,ids)=>`<div class="marketParty46">
   ${id?`<div class="marketLine46">${ava(who(id))}<div><small>当前余额</small><b>${cash(r,balance(r,id))}</b></div></div>`:''}
   ${actorSelect(r,ids,id,key,label)}</div>`;
  const mode=(id,label)=>btn(label,'marketMode46','','',id,'aria-pressed="'+((id==='sell')===sale)+'"');
  const picker=sale?`<label class="field">出售物品<select data-change="saleItem46" ${items.length?'':'disabled'}>
   ${items.length?items.map((y,i)=>opt(y.id,(i+1)+' · '+y.name+'（'+y.type+'）',item)).join(''):'<option value="">暂无可售物品</option>'}</select></label>`:'';
  const price=numberField((sale?'售价':'赠送金额')+'（'+r.econ46.unit+'）','offer46',q.raw,1,9999999,'data-input="marketOffer46" placeholder="输入金额"');
  return `<div class="marketTrade46">
   <div class="marketModes46" role="group" aria-label="交易方式">${mode('gift','赠送钱款')+mode('sell','出售物品')}</div>
   <div class="marketPair46">${party(from,sale?'卖家':'赠送人','from',cast(r))}
    ${to?ib('交换双方','marketSwap46','swap'):'<span></span>'}
    ${party(to,sale?'买家':'收款人','to',peers)}</div>
   <div class="marketQuote46">${picker+price}</div>
   ${sale&&x?.price46?`<p class="marketNote46">上次成交价为 ${cash(r,x.price46)}，可以重新定价。</p>`:''}
   <div id="marketPreview46" aria-live="polite">${dealPreview(r,q)}</div>
   <div class="marketBottom46"><p class="marketNote46">只有双方会亲历这笔交易，空间时间保持不变。</p>
    ${btn(sale?'确认出售':'确认赠送','marketDeal46','check','btn primary',q.key,q.why?'disabled':'')}</div>
  </div>`
 }
 actions.marketMode46=id=>{
  const r=room('trade');if(!r||!['gift','sell'].includes(id))return;
  pauseClock();
  const v=ui46(r);v.modeMarket46=id;
  paint(r,'.marketModes46 [aria-pressed="true"]')
 };
 actions.marketSwap46=()=>{
  const r=room('trade');if(!r)return;
  pauseClock();
  const {from,to}=quote(r);if(!from||!to)return;
  const v=ui46(r);v.actor=to;v.trader46=from;v.quoteKey46='';v.saleItem46='';
  paint(r,'[data-act="marketSwap46"]')
 };
 changes.saleItem46=el=>{
  const r=room('trade');if(!r)return;
  pauseClock();
  const v=ui46(r);v.saleItem46=el.value;v.quoteKey46='';
  paint(r,'[data-change="saleItem46"]')
 };
 inputs.marketOffer46=el=>{
  const r=room('trade');if(!r)return;
  pauseClock();
  const v=ui46(r);v.quoteKey46=quote(r).key;v.offer46=el.value;
  const q=quote(r);
  $('#marketPreview46').innerHTML=dealPreview(r,q);
  $('[data-act="marketDeal46"]').disabled=!!q.why
 };
 actions.marketDeal46=key=>{
  const r=room('trade');if(!r)return;
  pauseClock();
  const q=quote(r);
  if(key!==q.key||q.why){paint(r);return toast(q.why||'交易内容已变化，请重新确认')}
  const {from,to,item,amount,sale}=q;
  const result=deal46(r,{from,to,item,amount});
  if(!result.ok)return toast(result.error);
  const v=ui46(r);v.saleItem46='';v.quoteKey46='';
  refresh46(r);
  const summary=receiptRow(getLabel(from)+'的余额',cash(r,balance(r,from)))+receiptRow(getLabel(to)+'的余额',cash(r,balance(r,to)));
  const text=result.event?.body||getLabel(from)+(sale?'把「'+q.x.name+'」卖给了':'把 '+money46(r,amount)+' 送给了')+getLabel(to)+'。';
  show(sale?'出售成功':'赠送成功',`<p class="marketEvent46">${esc(text)}</p>
   <div class="marketReceipt46">${receiptRow(sale?'成交价':'赠送金额',cash(r,amount),'paid46')+summary}</div>`,btn('完成','close','check','btn primary'),'marketDialog46')
 };
 const panel=(r,html)=>r?.econ46&&canEdit46(r)?`<div class="market46" id="market46">${html(r)}</div>`:'';
 return {market46:r=>panel(r,shelves),trade46:r=>panel(r,exchange)}
})();
