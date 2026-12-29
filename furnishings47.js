'use strict';
// A display is a location on the original keepsake. No copy of the item,
// its value or the author's private notes is ever kept in a residence.
function placement47(r,x){return decorRoom47(r,x?.room47)}
function release47(r,x){delete x.room47;delete x.spot47}
function clearRoom47(r,roomId){
 if(!roomId)return;
 for(const x of itemList(r))if(x.room47===roomId){
  const name=placement47(r,x)?.room.name;
  noteKeepsake(r,x,'收回 · 从'+(name?'「'+name+'」':'原房间')+'收回，交还'+getLabel(x.owner));
  release47(r,x)
 }
}
Object.assign(paths,{
 sofa47:'<path d="M5 10V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M7 14h10v-2a2.5 2.5 0 0 1 5 0v4a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-4a2.5 2.5 0 0 1 5 0ZM6 19v2m12-2v2M12 4v10"/>',
 cot47:'<path d="M2 19V5m20 14v-7c0-1.2-1-2-2-2h-9v4M2 14h20m-20 3h20M5 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z"/>',
 chair47:'<path d="M6 12V5q0-2 2-2h8q2 0 2 2v7M5 16h14a2 2 0 0 0 0-4H5a2 2 0 0 0 0 4Zm2 0-1 5m11-5 1 5M10 6v3m4-3v3"/>',
 desk47:'<path d="M2 7h20v4H2zM4 11v9m16-9v9m-7-9v9m0-4h7M16 13.5h1M6 7l1-4h5l-1 4"/>',
 table47:'<ellipse cx="12" cy="8.5" rx="10" ry="4.5"/><path d="M4 11.5V18m16-6.5V18m-8-5v8m-8-6 8 2 8-2"/>',
 shelf47:'<rect x="4" y="3" width="16" height="17" rx="1.7"/><path d="M4 12h16M7 12V6m3 6V7m6 5-2-6m-7 14v1m10-1v1M8 15h8m-8 2.5h8"/>',
 light47:'<path d="m8 3-4 10h16L16 3zM12 13v8m-5 0h10m0-8v4m-5-14V2"/>',
 fern47:'<path d="M6 14h12l-2 7H8zm6 0V9m0 3C6 12 3 9 3 5c5 0 9 2 9 7Zm0-3c0-5 4-7 9-7 0 5-4 7-9 7Zm1 4c1-2 3-3 6-3"/>',
 rug47:'<path d="M5 4h14v16H5zM8 12l4-5 4 5-4 5zm-1-8V2m5 2V2m5 2V2M7 20v2m5-2v2m5-2v2"/>',
 clockFace47:'<circle cx="12" cy="12" r="9"/><path d="M12 3v2m0 14v2m-9-9h2m14 0h2M12 8v4l4 2"/>',
 frame47:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 17 7-7 5 5 3-3 4 4"/><circle cx="16.3" cy="8.5" r="1.4"/>',
 case47:'<rect x="4" y="3" width="16" height="16" rx="2"/><path d="M4 14h16M7 19v2m10-2v2M11 16.5h2M9 9l3-3 3 3-3 3z"/>'
});
const furnitureCatalog47=(()=>{
 const rows=[
  ['sofa',48,'靠墙','木扶手两端都磨圆了，留出一个人蜷腿的位置。','云絮双人椅','焦糖色沙发','紫檀罗汉榻','零重力沙发'],
  ['light',14,'床头','光照到小半张桌子就停住了，不会晃到旁人的眼睛。','落星夜灯','暖黄台灯','月纹纱灯','呼吸灯'],
  ['shelf',38,'靠墙','最上层只放得下薄薄几册书，正好用来收信。','航海书架','白橡木书架','竹制经架','磁吸书架'],
  ['fern',9,'窗台','刚抽出两片新叶，叶脉在逆光下看得分明。','暮林蕨','小盆薄荷','一钵文竹','荧光苔盆景'],
  ['desk',42,'窗边','长桌下有只带锁的抽屉，钥匙系着细绳。','星图长桌','胡桃木书桌','雕花书案','折叠工作台'],
  ['chair',18,'书桌旁','靠背略向后仰，椅脚包了毛毡，挪动时几乎没有声响。','藤编靠椅','弯木椅','竹编圈椅','轻合金座椅'],
  ['table',40,'房间中央','围坐四个人刚刚好，桌面留着几道细细的纹路。','榉木餐桌','原木圆桌','八仙桌','恒温餐桌'],
  ['cot',64,'靠墙','刚换过的枕套晒得干爽，被角叠得整整齐齐。','浮云四柱床','亚麻软床','青纱架子床','静音睡床'],
  ['case',32,'墙角','小格子铺了层软布，贵重又怕磕碰的东西可以放在里面。','黄铜珍藏柜','玻璃展示柜','百宝阁','悬浮展示柜'],
  ['rug',23,'门边','细密的织纹从中间一直延伸到边缘，踩上去软软的。','星轨织毯','羊毛地毯','云纹锦毯','变色地垫'],
  ['frame',17,'墙上','画里留了一小块空白，等着哪天添上新的落款。','浮岛风景画','海滨版画','溪山小景','全息夜景画'],
  ['clockFace',24,'墙上','整点响一声，尾音很轻。','白塔挂钟','复古圆钟','铜壳自鸣钟','电子挂钟']
 ];
 return rows.map(([key,price,spot,desc,sky,modern,eastern,cyber])=>({key,price,spot,desc,names:{sky,modern,eastern,cyber}}))
})();
function decorIcon47(x){
 if(x.type==='家具'){
  const g=furnitureCatalog47.find(t=>Object.values(t.names).includes(x.name));
  return g?g.key+'47':'sofa47'
 }
 return keepsakeIcon(x)
}
function decorRoom47(r,id){
 if(!id)return;
 for(const h of homes47(r)){
  const room=h.rooms.find(q=>q.id===id);
  if(room)return {h,room}
 }
}
const decorMember47=(h,room,id)=>!!(who(id)&&h.members.some(m=>m.id===id)&&mayEnter47(h,room,id));
const decorName47=g=>Object.hasOwn(g.names,w.theme)?g.names[w.theme]:g.names.sky;
const decorLocation47=(q,spot)=>q.h.name+' · '+q.room.name+(spot?' · '+spot:'');
function anchorItem47(r,x,q,spot,kind,event=''){
 x.room47=q.room.id;
 if(spot)x.spot47=spot;else delete x.spot47;
 noteKeepsake(r,x,kind+' · '+decorLocation47(q,spot),event);
 return {ok:true,item:x}
}
function place47(r,itemId,roomId,spot=''){
 if(!canHome47(r))return bad46('请在当前住宅布置房间');
 const x=keepsakeById(r,itemId),q=decorRoom47(r,roomId);
 if(!q||!x||!x.owner||x.hidden||keepsakeDue(x))return bad46('只能摆放住户自己持有、无需归还的物品');
 if(!decorMember47(q.h,q.room,x.owner))return bad46('物主没有进入这个房间的权限');
 if(!str46(spot,16,true))return bad46('位置最多可填 16 个字');
 if(x.room47===roomId&&spot.trim()===(x.spot47||''))return bad46('这件物品已经摆在这里了');
 return anchorItem47(r,x,q,spot.trim(),x.room47?'移动':'摆放')
}
function collect47(r,itemId){
 if(!canHome47(r)&&!atItems47(r))return bad46('请在当前住宅收回物品');
 const x=keepsakeById(r,itemId),q=placement47(r,x);
 if(!q)return bad46('这件物品已不在这里');
 noteKeepsake(r,x,'收回 · 从'+decorLocation47(q,x.spot47)+'收回，交还'+getLabel(x.owner));
 release47(r,x);
 return {ok:true,item:x}
}
function decorBlock47(r,q,id,g){
 if(!r.econ46)return '请先在「生活」里选择「开启收支」';
 if(!int46(g.price,1))return '这件家具暂时无法购买';
 if(!decorMember47(q.h,q.room,id))return '购买人没有进入这个房间的权限';
 if(shouldDecide(r))return '请先处理等待中的剧情抉择';
 if(!available46(r,id))return '购买人需要清醒并到达可活动的地点';
 const left=account46(r,id).balance-g.price;
 return left<0?'余额不足，还差 '+money46(r,-left):''
}
function furnishBuy47(r,ownerId,roomId,key,spot){
 if(!canHome47(r))return bad46('请在当前住宅购买家具');
 const q=decorRoom47(r,roomId),g=furnitureCatalog47.find(row=>row.key===key);
 if(!q||!g)return bad46('请重新选择房间和家具');
 const error=decorBlock47(r,q,ownerId,g);
 if(error)return bad46(error);
 if(spot===undefined)spot=g.spot;
 if(!str46(spot,16,true))return bad46('位置最多可填 16 个字');
 const name=decorName47(g);
 // The room name, private floor plan and display position are never sent to
 // the scene engine. Only the buyer remembers the public name and the price.
 const before=r.items,x=makeKeepsake(r,{name,type:'家具',owner:ownerId,description:g.desc,
  origin:'家具铺购入，花费 '+money46(r,g.price)+'。',former:'家具铺'});
 if(!x)return bad46('无法交付家具，请先让购买人回到空间');
 const event=marketBeat46(r,{a:ownerId,b:'',kind:'buy',category:'furniture',name,amount:g.price,auto:false},x.id);
 if(!event){
  r.items.pop();if(!before)delete r.items;
  return bad46('未能购买，请检查角色状态')
 }
 post46(r,'buy',g.price,'购入家具 · '+name,{from:ownerId,item:x.id,event:event.id});
 x.price46=g.price;x.history.pop();
 return {...anchorItem47(r,x,q,spot.trim(),'购入并摆放 · '+money46(r,g.price),event.id),event}
}

// The dialog stays inside the selected residence. Only the placement on the
// keepsake survives closing the dialog, changing spaces or reloading a save.
(()=>{
 let view;
 const current=()=>{
  if(!view||!canHome47(view.r))return;
  const q=decorRoom47(view.r,view.room);
  if(q?.h.id===view.house)return q
 };
 const residents=({h,room})=>h.members.map(m=>m.id).filter(id=>decorMember47(h,room,id));
 const carried=(r,ids)=>itemList(r).filter(x=>!x.room47&&ids.includes(x.owner)&&!keepsakeDue(x)&&!x.hidden);
 const tile=(icon,size=24)=>`<span class="dcTile47" data-icon="${esc(icon)}">${I(icon,size)}</span>`;
 const hint=msg=>`<p class="dcHint47">${esc(msg)}</p>`;
 const empty=(icon,title,msg)=>`<div class="dcEmpty47">${tile(icon,34)}<b>${esc(title)}</b>${hint(msg)}</div>`;
 const row=x=>{
  const info=[getLabel(x.owner),x.type,x.worth==='普通'?'':x.worth,x.broken?'已损坏':''].filter(Boolean);
  const controls=x.room47?btn('移动','dcPlace47','','btn soft',x.id)+btn('收回','dcTake47','','btn',x.id):btn('摆放','dcPlace47','','btn soft',x.id);
  return `<li>${tile(decorIcon47(x))}<div><b>${esc(x.name)}</b>${x.spot47?'<span class="dcSpot47">'+esc(x.spot47)+'</span>':''}
   <small>${esc(info.join(' · '))}</small></div><div class="dcActs47">${controls}</div></li>`
 };
 const list=xs=>'<ul class="dcList47">'+xs.map(row).join('')+'</ul>';
 const select=(change,ids,id,label,all=false)=>`<select data-change="${change}" aria-label="${label}">${all?opt('','全部住户',id):''}${personOpts(ids,id)}</select>`;
 function inventory(ids,xs){
  if(!ids.length)return empty('keepsake','没有可以布置的住户','请先为这间房安排住户，或调整进门权限。');
  if(!xs.length)return empty('keepsake','没有可以摆放的随身物品','可在「物品」里给住户创建信物，或收回其他房间的摆设。借来的物品需留在身边。');
  const owners=ids.filter(id=>xs.some(x=>x.owner===id));
  if(!owners.includes(view.filter))view.filter='';
  const shown=view.filter?xs.filter(x=>x.owner===view.filter):xs;
  const filter=owners.length>1?select('dcOwner47',owners,view.filter,'按物主筛选',true):'';
  return `<div class="dcLine47">${hint('可免费摆放自己的物品和信物，物主不变。')}${filter}</div>${list(shown)}`
 }
 function shop(r,q,ids){
  if(!r.econ46)return empty('light47','买家具需要开启收支','请在「生活」里选择「开启收支」。随身物品可以直接摆放，无需花钱。');
  if(!ids.length)return empty('sofa47','没有可以购买的住户','请先为这间房安排住户，或调整进门权限。');
  if(!ids.includes(view.buyer)){
   const host=q.room.host||q.h.owner;
   view.buyer=ids.includes(host)&&available46(r,host)?host:ids.find(id=>available46(r,id))||ids[0]
  }
  const id=view.buyer,a=account46(r,id);
  const buyer=`<div class="dcBuyer47">${ava(who(id))}<label>购买人${select('dcBuyer47',ids,id,'购买人')}</label>
   ${a?'<span>余额 <b>'+esc(money46(r,a.balance))+'</b></span>':''}</div>`;
  const disabled=shouldDecide(r)||!available46(r,id);
  const tip=disabled?decorBlock47(r,q,id,furnitureCatalog47[0]):'挑选家具后，可确认花费和摆放位置。';
  const goods=furnitureCatalog47.map(g=>{
   const lock=disabled||a.balance<g.price;
   return `<button type="button" class="dcProduct47" data-act="dcBuy47" data-id="${g.key}" ${lock?'disabled':''}>
    ${tile(g.key+'47',26)}<span><b>${esc(decorName47(g))}</b><small>${esc(money46(r,g.price))}</small></span>
    ${lock?disabled?'':'<em>余额不足</em>':I('next',15)}</button>`
  }).join('');
  return buyer+hint(tip)+'<div class="dcShelf47">'+goods+'</div>'
 }
 function draw(restore=false){
  const q=current();if(!q)return;
  const {r,tab}=view,{h,room}=q,ids=residents(q),xs=carried(r,ids),placed=itemList(r).filter(x=>x.room47===room.id);
  const title=`<div class="dcHead47">${tile(residence47.icon(room.kind),26)}
   <div><small>${esc(h.name)}</small><h3>${esc(room.name)}</h3></div><span>已摆放 ${placed.length} 件</span></div>`;
  const tabs=[['placed','已摆放'],['carried','随身物品'],['shop','购买家具']].map(([k,label])=>
   btn(label,'dcTab47','','dcTab47',k,`aria-pressed="${tab===k}"`)).join('');
  let content;
  if(tab==='shop')content=shop(r,q,ids);
  else if(tab==='carried')content=inventory(ids,xs);
  else content=placed.length?hint('收回后，物品会回到原物主身边，可以再次使用、转赠或出售。')+list(placed):
   empty('sofa47','房间还是空的',xs.length?'住户有 '+xs.length+' 件随身物品可供摆放，也可以挑选新家具。':'可以为房间挑选家具，也可以摆放住户珍藏的信物。');
  view.edit=null;
  show('布置房间',title+'<div class="dcTabs47" role="group" aria-label="布置方式">'+tabs+'</div>'+content,btn('完成','close','','btn primary'),'medium decor47');
  if(restore)$('.mbody',modal).scrollTop=view.scroll||0
 }
 actions.furniture47=id=>{
  const r=activeRoom(),q=canHome47(r)&&decorRoom47(r,id);
  if(!q)return;
  view={r,house:q.h.id,room:id,tab:'placed'};
  draw()
 };
 modal.addEventListener('close',()=>{if(!modal.open)view=null});
 actions.dcTab47=tab=>{
  if(current()&&['placed','carried','shop'].includes(tab)){view.tab=tab;draw()}
 };
 changes.dcOwner47=el=>{if(current()){view.filter=el.value;draw()}};
 changes.dcBuyer47=el=>{if(current()){view.buyer=el.value;draw()}};
 function edit(q,x,g){
  const {r,buyer}=view,owner=g?buyer:x.owner,move=x?.room47;
  const name=g?decorName47(g):x.name,icon=g?g.key+'47':decorIcon47(x);
  view.scroll=$('.mbody',modal).scrollTop;
  view.edit={key:g?.key,item:x?.id};
  const rooms=q.h.rooms.filter(room=>decorMember47(q.h,room,owner));
  const where=g||rooms.length===1?'':'<label class="field"><span>摆放房间</span><select name="dest">'+
   rooms.map(room=>opt(room.id,room.name,q.room.id)).join('')+'</select></label>';
  const spot=field('具体位置（选填）','spot',{spot:g?g.spot:x.spot47||''},'例如窗边、书架第二格',0,16,'autocomplete="off"');
  const picks=(g||x.type==='家具'?['靠墙','窗边','门旁','房间中央']:['书桌上','床头','珍藏柜','抽屉里'])
   .map(s=>btn(s,'dcSpot47','','dcPick47',s)).join('');
  const info=g?g.desc:[x.type,x.worth==='普通'?'':x.worth,x.broken?'已损坏':''].filter(Boolean).join(' · ');
  const summary=`<div class="dcDetail47">${tile(icon,32)}<div><h3>${esc(name)}</h3>${hint(info)}</div></div>`;
  const place=move?'原位置 · '+decorLocation47(q,x.spot47):where?'住宅 · '+q.h.name:decorLocation47(q);
  const status=hint((g?'购买人':'物主')+' · '+getLabel(owner)+'　'+place);
  const bill=g?`<div class="dcBill47"><span>本次花费 <b>${esc(money46(r,g.price))}</b></span><span>购买后余额 ${esc(money46(r,account46(r,buyer).balance-g.price))}</span></div>`:'';
  const footer=btn('返回','dcBack47')+btn(g?'确认购买并摆放':move?'确认移动':'确认摆放','dcConfirm47','','btn primary');
  show(g?'购买家具':move?'移动物品':'摆放物品',summary+status+'<form id="editor">'+where+spot+'</form><div class="dcPicks47">'+picks+'</div>'+bill,footer,'decor47')
 }
 actions.dcPlace47=id=>{
  const q=current();if(!q)return;
  const x=keepsakeById(view.r,id);
  if(!x||x.room47&&x.room47!==q.room.id||!decorMember47(q.h,q.room,x.owner)||x.hidden||keepsakeDue(x))return;
  edit(q,x)
 };
 actions.dcBuy47=key=>{
  const q=current(),g=furnitureCatalog47.find(row=>row.key===key);
  if(!q||!g||view.tab!=='shop')return;
  const error=decorBlock47(view.r,q,view.buyer,g);
  if(error)return toast(error);
  edit(q,null,g)
 };
 actions.dcSpot47=s=>{
  const el=$('#editor input[name=spot]',modal);
  if(current()&&view.edit&&el&&str46(s,16))el.value=s
 };
 actions.dcBack47=()=>draw(true);
 function finish(result,msg){
  if(!result.ok)return toast(result.error);
  const {r}=view;
  view.room=result.item.room47||view.room;
  view.tab='placed';view.edit=null;
  Object.assign(ui47(r),{house:view.house,room:view.room});
  refresh46(r);
  draw();toast(msg)
 }
 actions.dcConfirm47=()=>{
  const q=current();if(!q||!view.edit)return;
  const f=formVals();if(!f)return;
  const {r,buyer,edit:{key,item}}=view;
  if(key)return finish(furnishBuy47(r,buyer,q.room.id,key,f.spot),'已购买并摆放，支出已记账');
  const id=f.dest||q.room.id;
  if(!q.h.rooms.some(room=>room.id===id))return toast('请选择这处住宅的房间');
  finish(place47(r,item,id,f.spot),'已更新摆放位置')
 };
 actions.dcTake47=id=>{
  const q=current();if(!q)return;
  const {r}=view,x=keepsakeById(r,id);
  if(x?.room47===q.room.id)finish(collect47(r,id),'已交还'+getLabel(x.owner))
 }
})();
