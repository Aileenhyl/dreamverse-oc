'use strict';
// One physical instance per item and room. The history stores the names used
// at the time. A new branch gets its own copy through the room snapshot.
Object.assign(paths,{
 keepsake:'<path d="M3 8 12 3l9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9M7.5 5.5l9 5V15"/>',
 keystone:'<path d="m7 3-5 7 10 11 10-11-5-7zM2 10h20M7 3l5 18 5-18M7 10l5-7 5 7"/>',
 letter36:'<rect x="2.7" y="5" width="18.6" height="14" rx="2"/><path d="m3 7 9 6 9-6M3 18l6-7m6 0 6 7"/>'
});
const keepsakeTypes=['日常用品','礼物与纪念品','信件与日记','武器与装备','魔法道具','家族遗物','秘密文件','特殊能力载体'];
const keepsakeValues=['普通','珍惜','极高','不可替代'];
const keepsakeOps={give:'赠送',lend:'借出',return:'归还',exchange:'交换',lose:'遗失',pick:'捡起',hide:'藏匿',find:'发现',break:'损坏',mend:'修复'};
const itemList=r=>r?.items||[];
const keepsakeById=(r,id)=>itemList(r).find(x=>x.id===id);
const keepsakeLinks=(r,x)=>(r.lines||[]).filter(t=>t.itemId===x.id);
function itemSite(r,x){
 if(!r?.map||!x)return '';
 if(x.room47)return placement47(r,x)?.h.site||'';
 if(x.owner)return siteFor(r,x.owner)?.id||'';
 // A room can be upgraded from a single scene, or a place can be deleted.
 return r.map.places.find(p=>p.id===x.site)?.id||r.map.places[0].id
}
function keepsakePlace(r,x){
 const display=x.room47&&placement47(r,x);
 if(display)return [display.h.name,display.room.name,x.spot47].filter(Boolean).join(' · ');
 if(x.owner&&!r.cast.includes(x.owner))return '随持有人离场';
 if(!r.map)return r.name;
 return r.map.places.find(p=>p.id===itemSite(r,x))?.name||'途中'
}
function keepsakePresent(r,cid){
 if(!cid||!r.cast.includes(cid)||!who(cid))return false;
 const p=getPerson(r,cid);
 if(!p||p.asleep||p.to)return false;
 if(!r.map)return true;
 const site=siteFor(r,cid);
 return !!(site&&lifeOpen(site,worldMinutes(r),r)&&lifePermitted(site,cid))
}
function itemReady(r,x,cid){
 if(!x||x.room47||!keepsakePresent(r,cid))return false;
 if(x.owner)return x.owner===cid;
 return !x.hidden&&(!r.map||siteFor(r,cid).id===itemSite(r,x))
}
function noteKeepsake(r,x,label,event=''){
 x.history.push({at:worldMinutes(r),label,event})
}
function makeKeepsake(r,data={}){
 const {owner='',site='',hidden=false,broken=false,auto=false}=data;
 const str=(k,n)=>String(data[k]??'').trim().slice(0,n);
 if(!r||!str('name',42)||owner&&(!who(owner)||!getPerson(r,owner)))return;
 const x={id:uid(),name:str('name',42),type:str('type',28)||keepsakeTypes[0],former:str('former',80)||getLabel(owner,''),
  worth:keepsakeValues.includes(data.worth)?data.worth:'普通',description:str('description',480),origin:str('origin',400),secret:str('secret',800),
  owner:owner||'',site:owner?'':r.map?.places.find(p=>p.id===site)?.id||r.map?.places[0].id||'',
  hidden:!owner&&!!hidden,broken:!!broken,auto:!!auto,lender:'',claim:'',history:[]};
 const initial=owner?'交给了'+getLabel(owner):'在'+keepsakePlace(r,x)+(x.hidden?'藏好':'放置');
 noteKeepsake(r,x,'初始设定 · '+initial+(x.broken?'（已损坏）':''));
 (r.items||(r.items=[])).push(x);
 return x
}
function lostItem(r,cid){
 for(const x of itemList(r)){
  if(x.lender===cid)x.lender='';
  if(x.claim===cid)x.claim='';
  if(x.owner!==cid)continue;
  if(x.room47)release47(r,x);
  const at=itemSite(r,x)||r.map?.places[0]?.id||'';
  x.owner='';x.site=at;x.hidden=false;
  noteKeepsake(r,x,'持有人档案被移除，留在了'+keepsakePlace(r,x))
 }
}
function validItems(r,id){
 if(!('items' in r))return true;
 const sizes={name:42,type:28,former:80,description:480,origin:400,secret:800};
 const keys=[...Object.keys(sizes),'id','owner','site','lender','claim','worth','hidden','broken','auto','history','price46','room47','spot47'];
 const seen=new Set();
 return Array.isArray(r.items)&&r.items.every(x=>{
  if(!x||typeof x!=='object'||Array.isArray(x)||!id(x.id)||seen.has(x.id)||!Object.keys(x).every(k=>keys.includes(k)))return false;
  seen.add(x.id);
  if(!Object.entries(sizes).every(([k,n])=>typeof x[k]==='string'&&x[k].length<=n)||!x.name.trim()||!x.type.trim()||!keepsakeValues.includes(x.worth))return false;
  if(!['owner','site','lender','claim'].every(k=>x[k]===''||id(x[k]))||!['hidden','broken','auto'].every(k=>typeof x[k]==='boolean'))return false;
  if('room47'in x&&(!id(x.room47)||!x.owner||keepsakeDue(x)||!placement47(r,x)))return false;
  if('spot47'in x&&(!x.room47||!str46(x.spot47,16,true)))return false;
  if('price46'in x&&!int46(x.price46,1))return false;
  if(x.owner&&(x.site||x.hidden||x.owner===x.lender||x.owner===x.claim)||x.claim&&x.lender)return false;
  return Array.isArray(x.history)&&!!x.history.length&&x.history.every((row,i)=>row&&typeof row==='object'&&!Array.isArray(row)&&
   Object.keys(row).every(k=>['at','label','event'].includes(k))&&Number.isSafeInteger(row.at)&&row.at>=0&&row.at<=worldMinutes(r)&&
   (!i||x.history[i-1].at<=row.at)&&typeof row.label==='string'&&!!row.label&&(row.event===''||id(row.event)))
 })
}
const keepsakeDue=x=>x.lender||x.claim;
function keepsakeOptions(r,x){
 if(!x||x.room47)return {};
 const opts={},here=r.cast.filter(cid=>keepsakePresent(r,cid));
 if(!x.owner){
  const ids=here.filter(cid=>!r.map||siteFor(r,cid).id===itemSite(r,x));
  if(ids.length)opts[x.hidden?'find':'pick']=ids;
  return opts
 }
 if(!itemReady(r,x,x.owner))return opts;
 const others=here.filter(cid=>cid!==x.owner&&canMeet(r,x.owner,cid));
 const owed=keepsakeDue(x);
 if(owed){
  if(others.includes(owed))opts.return=[owed]
 }else if(others.length){
  opts.give=others;opts.lend=others;
  const traders=others.filter(cid=>itemList(r).some(y=>y.owner===cid&&!y.room47&&!keepsakeDue(y)));
  if(traders.length)opts.exchange=traders
 }
 opts.lose=[x.owner];opts.hide=[x.owner];opts[x.broken?'mend':'break']=[x.owner];
 return opts
}
// A move is committed only after the scene has been accepted. Author-only
// fields (origin, original name, secret, claim) never enter generated dialogue.
function moveKeepsake(r,itemId,key,cid,otherItemId=''){
 const x=keepsakeById(r,itemId),options=keepsakeOptions(r,x);
 if(!Object.hasOwn(options,key)||!options[key].includes(cid))return;
 const y=key==='exchange'?keepsakeById(r,otherItemId):null;
 if(key==='exchange'&&(!y||y===x||y.owner!==cid||keepsakeDue(y)||!itemReady(r,y,cid)))return;
 const a=x.owner||cid,b=cid===a?'':cid,A=getLabel(a),B=getLabel(b,''),name='「'+x.name+'」';
 const site=siteFor(r,a),where=site?.name||r.sceneName||r.name,valuable=keepsakeValues.indexOf(x.worth)>=2;
 const scene=(title,summary,ending,fact,tag='calm',delta=0)=>({title,summary,ending,fact,tag,delta});
 const voice=(from,to,text,mood='')=>{
  const words=characterLine(from,to,mood,text);
  return words&&words!=='……'?'“'+words+'”':''
 };
 const since=event=>{
  const days=roomDay(r)-roomDay(event);
  const years=dateAt(roomDay(r)).year-dateAt(roomDay(event)).year;
  return years>1?years+' 年前':years===1?'去年':days>1?days+' 天前':days===1?'昨天':'先前'
 };
 const exchangeName=y?'「'+y.name+'」':'';
 let beat;
 switch(key){
  case 'give':{
   // Only recall gifts the same two people experienced on this timeline.
   const before=x.history.length>1&&r.log.find(l=>l.weave==='item'&&l.itemId===x.id&&l.a===b&&l.b===a&&x.history.some(h=>h.event===l.id&&h.label.startsWith('赠送 · ')));
   if(before){
    const ago=since(before),reply=voice(b,a,'你还留着？');
    beat=scene('绕了一圈的礼物',A+'把'+name+'轻轻推到'+B+'面前。'+ago+'，正是'+B+'把它送给了'+A+'。',
     reply+B+'接过礼物，翻来覆去看了很久。'+voice(a,b,'这回，轮到我送你了。'),
     A+'把'+ago+'从'+B+'手中收到的'+name+'回赠给了'+B+'。','bond',3);
    break
   }
   const reserved=trustOf(r,b,a)<35;
   beat=scene('送给'+B+'的'+x.name,A+'把'+name+'递到'+B+'面前。'+(valuable?'快要松手时，指尖还在上面轻轻碰了一下。':voice(a,b,pick(['给你，收好。','我想，还是你留着最合适。']))),
    B+(reserved?'迟疑片刻，才伸手接了过去。':'抬头看了看'+A+'，把礼物仔细收了起来。')+voice(b,a,x.broken?'我看看还能不能修好。':reserved?'为什么偏偏给我？':valuable?'我会好好保管的。':'怎么知道我会喜欢？',reserved?'nervous':''),
    A+'把'+name+'送给了'+B+'。','care',reserved?1:valuable?4:2);break
  }
  case 'lend':
   beat=scene('借你用一阵',A+'把'+name+'暂时借给了'+B+'。临到交接，又看了一眼。',B+'把它收好。'+voice(b,a,'放心，我会亲手还给你。'),
    B+'从'+A+'那里借走了'+name+'，日后需要归还。','bond',1);break;
  case 'return':
   beat=scene(name+'物归原主',A+'在'+where+'见到'+B+'后，拿出了'+name+'。'+voice(a,b,x.lender?'上回借的东西，今天来还你。':'你找的是这个吗？'),
    B+'接过去，'+(x.broken?'看了看损坏的地方。'+voice(b,a,'这里……怎么了？','nervous'):'慢慢松了一口气。'+voice(b,a,'还好，又回来了。')),
    A+'把'+name+'交还给了'+B+'。'+(x.broken?'交还时物品有损坏。':''),x.broken?'conflict':'care',x.broken?-1:3);break;
  case 'exchange':
   beat=scene('一次交换',A+'拿出'+name+'，'+B+'也取出了'+exchangeName+'。两人相互确认了一遍。',voice(a,b,'说定了。')+'两人交换了各自的东西，又低头看了好一会儿。',
    A+'把'+name+'交给了'+B+'，换回'+exchangeName+'。','bond',2);break;
  case 'lose':
   beat=scene('空了的位置',A+'下意识地去找'+name+'，才发现它不见了。','在'+where+'，'+A+'又把刚走过的路找了一遍。'+(valuable?'找到最后，手指都有些发抖。':'仍然一无所获。'),
    A+'在'+where+'遗失了'+name+'。','risk');break;
  case 'hide':
   beat=scene('避开旁人的目光',A+'在'+where+'停下脚步，等周围安静下来，才把'+name+'藏了起来。','走出几步，'+A+'又回头看了一眼，记住了位置。',
    A+'把'+name+'藏在了'+where+'。','mystery');break;
  case 'find':case 'pick':{
   const hidden=key==='find',mine=keepsakeDue(x)===cid;
   const old=mine&&r.log.find(l=>l.weave==='item'&&l.itemId===x.id&&l.a===a&&x.history.some(h=>h.event===l.id&&h.label.startsWith('遗失 · ')));
   const recall=old&&roomDay(r)>roomDay(old)?since(old)+'在'+old.place+'四处寻找的情形，一下子又浮现在眼前。':'';
   beat=scene(mine?'失而复得':hidden?'隐蔽处的发现':'偶然拾得',
    A+'在'+where+(hidden?'留意到一处不太自然的痕迹，仔细一看，里面竟然藏着':'停了下来，脚边落着')+name+'。',
    mine?recall+A+'认出了自己的东西，连忙把它收好。':A+'四下看了看，'+(x.broken?'小心避开破损的地方，':'')+'先把它收了起来。',
    A+'在'+where+(hidden?'发现了藏起来的':'捡到了')+name+'。',mine?'calm':'mystery');break
  }
  case 'break':
   beat=scene(name+'受损',A+'才一伸手，便察觉到了异样。'+name+'已经损坏了。',A+'反复检查着损坏的地方，想着有没有补救的办法。',
    A+'发现'+name+'损坏了。','risk');break;
  case 'mend':
   beat=scene('修复的痕迹',A+'一点点修补着'+name+'，手上的动作比平常轻了许多。','终于修好了。细看之下，依旧能辨出当初损坏的地方。',
    A+'修好了'+name+'。','calm');break
 }
 const l=weaveEvent(r,{a,b,itemId:x.id,...beat});
 if(!l)return;
 if(key==='lend')x.lender=a;
 if(key==='exchange')y.owner=a;
 if(key==='lose'||key==='hide'){
  if(!keepsakeDue(x))x.claim=a;
  x.owner='';x.hidden=key==='hide';x.site=site?.id||''
 }else if(key==='break'||key==='mend')x.broken=key==='break';
 else{
  x.owner=cid;x.site='';x.hidden=false;
  if(keepsakeDue(x)===cid){x.claim='';x.lender=''}
 }
 const label=keepsakeOps[key]+' · '+beat.fact;
 noteKeepsake(r,x,label,l.id);
 if(y)noteKeepsake(r,y,label,l.id);
 return l
}
// Only opt-in objects can move without author intervention. A deliberately
// hidden object always needs an explicit discovery, even if auto is enabled.
function itemTick(r){
 if(!r?.items?.length)return;
 for(const x of r.items){
  const last=x.history.at(-1);
  if(!x.auto||x.room47||x.hidden||worldMinutes(r)-last.at<180)continue;
  // Don't remove a prop just before its investigator gets to see it.
  if(keepsakeLinks(r,x).some(t=>!t.closed&&!t.paused&&!t.archived42&&t.next==='seed'&&(!x.owner||t.actor===x.owner)))continue;
  if(x.owner){
   const owed=keepsakeDue(x);
   if(!owed||!keepsakeOptions(r,x).return)continue;
   return moveKeepsake(r,x.id,'return',owed)
  }
  const ids=keepsakeOptions(r,x).pick;
  if(!ids)continue;
  const prefer=ids.find(id=>id===keepsakeDue(x));
  const picker=prefer||weighted(ids,id=>1+((who(id).traits[1]||50)/100));
  return moveKeepsake(r,x.id,'pick',picker)
 }
}

function keepsakeIcon(x){
 if(/信|日记|文件|纸|文书|照片|笔记/.test(x.type))return 'letter36';
 if(/魔法|特殊|遗物|武器|宝物|法器/.test(x.type))return 'keystone';
 return 'keepsake'
}
function keepsakeState(r,x){
 const owner=x.owner?getLabel(x.owner):x.hidden?'已藏匿':'无人持有';
 return [owner,keepsakePlace(r,x),x.lender?'借自'+getLabel(x.lender):x.claim?'原属'+getLabel(x.claim):'',x.broken?'已损坏':''].filter(Boolean).join(' · ')
}
function itemSummary(c,r){
 if(!r||!c||!fullChronicle())return '';
 const mine=itemList(r).filter(x=>x.owner===c.id&&!x.room47),owed=itemList(r).filter(x=>keepsakeDue(x)===c.id);
 if(!mine.length&&!owed.length)return '';
 const row=x=>btn(x.name+(x.owner===c.id?x.broken?' · 已损坏':'':x.lender?' · 借出':' · 留在外面'),'keepsake',keepsakeIcon(x),'ksToken',x.id);
 return `<section class="age-card ksOwned"><div><b>随身物品 · ${mine.length} 件</b><small>${esc(r.name)}</small></div><div>${[...mine,...owed].map(row).join('')}</div></section>`
}
const keepsakeRoom=()=>fullChronicle()?activeRoom():null;
function keepsakeRow(r,x){
 return `<button type="button" class="ksRow" data-act="keepsake" data-id="${esc(x.id)}"><span class="ksBadge">${I(keepsakeIcon(x),23)}</span><span><strong>${esc(x.name)}</strong><small>${esc(keepsakeState(r,x))}</small></span><em>${esc(x.type)}</em>${I('next',15)}</button>`
}
actions.keepsakes=()=>{
 if(atItems47(activeRoom())){modal.close();return}
 const r=keepsakeRoom();if(!r)return;
 const all=itemList(r);
 const lead=`<div class="ksLine"><small>${esc(r.name)}</small></div>`;
 const body=all.length?`<div id="ksItems">${itemList41(r,deskView41(r),all,true)}</div>`:`<div class="ksEmpty">${I('keepsake',34)}<h3>这里还没有信物</h3><p>给角色一件珍藏多年的礼物，或在某个地点藏一封信。每次转手都会留下记录。</p></div>`;
 show('物品与信物',lead+body,btn('关闭','close')+'<div class="spacer"></div>'+btn('新建物品','keepsakeEdit','plus','btn primary'),'medium ksModal')
};
actions.keepsakeEdit=(id='')=>{
 const r=keepsakeRoom();if(!r)return;
 const editing=keepsakeById(r,id);
 if(id&&!editing)return;
 const x=editing||{worth:'普通',type:'',auto:true};
 const people=r.cast.filter(who);
 const init=editing?`<p class="ksHint">${esc(keepsakeState(r,x))}。持有人与物品状态可在物品档案里通过行动改变。</p>`:`<div class="two">
 <label class="field">初始持有人<select name="owner" data-change="keepsakeOwner">${opt('','放在某处',people[0]||'')}${personOpts(people,people[0])}</select></label>
 <label class="field">初始状态<select name="broken">${opt('','完好','')}${opt('yes','已损坏')}</select></label></div>
 <div class="ksPosition" id="ksPosition" ${people.length?'hidden':''}>${r.map?`<label class="field">放置地点<select name="site">${r.map.places.map(p=>opt(p.id,p.name)).join('')}</select></label>`:`<p class="ksHint">放置于「${esc(r.name)}」</p>`}
 <label class="checkline"><input type="checkbox" name="hidden" value="yes">藏匿起来，等待主动发现</label></div>`;
 const del=editing?ib('删除物品','keepsakeDelete','trash',id,'iconbtn erase'):'';
 show(editing?'编辑物品':'新建物品',`<form id="editor">
 ${field('物品名称 *','name',x,'例如，银色怀表',0,42,'required')}
 <div class="two">${field('类型','type',x,'选择或自定义',0,28,'list="ksTypes"')}${choiceList('ksTypes',keepsakeTypes)}
 <label class="field">情感价值<select name="worth">${opts(keepsakeValues,x.worth)}</select></label></div>
 ${init}
 <details class="fold41" ${editing?'open':''}><summary>来历、外观与隐藏信息</summary>
 ${field('原持有人','former',x,'可写下故事开始前的主人',0,80)}
 ${field('物品来历','origin',x,'十年前，一位故人把它交给了洛恩。',2,400)}
 ${field('外观与用途','description',x,'表盘有一道细纹，指针停在了十一点。',2,480)}
 ${field('隐藏信息 · 仅作者可见','secret',x,'例如，表盖内侧刻着一个名字。',2,800)}
 <p class="ksHint">物品流转不会公开隐藏信息。可在档案中关联伏笔，安排揭晓。</p></details>
 <label class="checkline"><input name="auto" type="checkbox" value="yes" ${x.auto?'checked':''}>允许自主拾取和归还</label>
 <p class="ksHint">开启后，角色可能捡起当前地点的物品，或在见面时归还。藏匿中的物品需要主动发现。</p></form>`,
 del+'<div class="spacer"></div>'+btn('取消',editing?'keepsake':'keepsakes','','btn',id)+btn(editing?'保存修改':'创建物品','keepsakeSave','check','btn primary',id),'medium ksModal')
};
changes.keepsakeOwner=el=>{$('#ksPosition',modal).hidden=!!el.value};
actions.keepsakeSave=(id='')=>{
 const r=keepsakeRoom();if(!r)return;
 const f=formVals();if(!f)return;
 let x=keepsakeById(r,id);
 const changes={name:f.name,type:f.type||keepsakeTypes[0],worth:f.worth,former:f.former,description:f.description,secret:f.secret,origin:f.origin,auto:f.auto==='yes'};
 if(id){
  if(!x)return;
  Object.assign(x,changes)
 }else x=makeKeepsake(r,{...changes,owner:f.owner,site:f.site,hidden:!f.owner&&f.hidden==='yes',broken:f.broken==='yes'});
 if(!x)return toast('请检查物品名称和持有人');
 if(!id&&atItems47(r))Object.assign(deskView41(r),{find47:'',owner:'*',itemStatus:'*'});
 save();render();actions.keepsake(x.id);toast(id?'已保存物品档案':'已创建「'+x.name+'」')
};
actions.keepsakeDelete=id=>{
 const r=keepsakeRoom(),x=keepsakeById(r,id);if(!x)return;
 if(keepsakeLinks(r,x).length)return toast('有剧情线与这件物品关联，需保留物品档案');
 confirmDo('删除「'+x.name+'」？','此空间中的物品和流转记录将被删除，已经发生的剧情和角色记忆仍会保留。',()=>{
  if(r!==keepsakeRoom()||keepsakeLinks(r,x).length)return;
  r.items=itemList(r).filter(y=>y!==x);save();render();actions.keepsakes()
 })
};
actions.reclaim47=id=>{
 const r=activeRoom();if(!atItems47(r))return;
 const result=collect47(r,id);
 if(!result.ok)return toast(result.error);
 save();render();actions.keepsake(id);toast('已收回随身物品')
};
function keepsakeMenu(r,x){
 if(x.room47)return `<section class="ksActions"><b>已摆放在住宅内</b><p class="ksHint">收回后可转赠、借出或出售。</p>${atItems47(r)?btn('收回随身','reclaim47','keepsake','btn soft',x.id):''}</section>`;
 const options=keepsakeOptions(r,x),all=Object.keys(options);
 let help='';
 if(!all.length){
  help=x.owner?'持有人离场、休息或在路上时无法使用物品。':'还没有清醒的角色抵达这里。';
 }else if(x.owner&&keepsakeDue(x)&&!options.return){
  help='先与'+getLabel(keepsakeDue(x))+'碰面归还物品，才能再次赠送、借出或交换。'
 }else if(x.owner&&!options.give&&!options.return){
  help='想赠送或借出物品，请先让另一位清醒的角色来到这里。'
 }else if(options.give&&!options.exchange)help='双方各自持有一件可支配的物品，才能交换。';
 const title=x.owner?'持有人行动':'物品行动';
 return `<section class="ksActions"><b>${title}</b>${help?`<p class="ksHint">${esc(help)}</p>`:''}
 ${all.length?`<div>${all.map(k=>btn(keepsakeOps[k],'keepsakeAct','','btn soft',x.id,'data-op="'+k+'"')).join('')}</div>`:''}</section>`
}
function keepsakeHistory(x){
 return x.history.slice().reverse().map(h=>{const label=`<span><small>${esc(atMinute(h.at))}</small><strong>${esc(h.label)}</strong></span>`;
  return h.event?`<button type="button" class="age-memory" data-act="calendarEvent" data-id="${esc(h.event)}">${label}${I('next',15)}</button>`:`<div class="age-memory">${label}</div>`
 }).join('')
}
actions.keepsake=id=>{
 const r=keepsakeRoom(),x=keepsakeById(r,id);if(!x)return;
 const anchor=`<div class="ksRow ksHead"><span class="ksBadge">${I(keepsakeIcon(x),24)}</span><span><strong>${esc(x.name)}</strong><small>${esc([x.type,'情感价值 · '+x.worth,x.broken?'已损坏':'完好'].join('　'))}</small></span>${ib('编辑物品','keepsakeEdit','edit',id)}</div>`;
 const field=(label,value)=>value?`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`:'';
 const meta=`<dl class="ksMeta">${field('当前持有人',x.owner?getLabel(x.owner):'暂无')+field('所在位置',keepsakePlace(r,x)+(x.hidden?' · 已藏匿':''))+field('自主流转',x.auto?'允许拾取与归还':'仅手动操作')+field('借自',x.lender&&getLabel(x.lender))+field('原属',x.claim&&getLabel(x.claim))}</dl>`;
 const more=(x.former||x.origin||x.description)?`<details class="fold41"><summary>来历与用途</summary><dl class="ksMeta">${field('原持有人',x.former)+field('来历',x.origin)+field('外观与用途',x.description)}</dl></details>`:'';
 const secret=x.secret?`<details class="ksSecret"><summary>隐藏信息 · 仅作者可见</summary><p>${esc(x.secret)}</p></details>`:'';
 const links=keepsakeLinks(r,x).map(t=>btn(t.title,'lineView','flow','ksToken',t.id)).join('');
 const story=`<div class="ksLinks">${links?'<b>关联剧情</b>'+links:''}${btn('以此埋下伏笔','lineItem','spark','btn soft',x.id)}</div>`;
 const history=`<details class="fold41"><summary>流转记录 · ${x.history.length} 次</summary>${keepsakeHistory(x)}</details>`;
 const foot=atItems47(r)?btn('返回列表','close','back'):btn('物品清单','keepsakes','back')+'<div class="spacer"></div>'+btn('完成','close','check','btn primary');
 show('物品档案',anchor+meta+keepsakeMenu(r,x)+story+more+secret+history,foot,'medium ksModal')
};
actions.keepsakeAct=(id,el)=>{
 const r=keepsakeRoom(),x=keepsakeById(r,id),key=el?.dataset?.op;if(!x||!Object.hasOwn(keepsakeOps,key))return;
 const ids=keepsakeOptions(r,x)[key];if(!ids?.length)return toast('现在无法进行这个操作');
 const holder=x.owner?getLabel(x.owner):'',verb=keepsakeOps[key],name='「'+x.name+'」';
 const exchange=key==='exchange',solo=['lose','hide','break','mend'].includes(key);
 const label=({give:'赠送给',lend:'借给',return:'归还给',exchange:'与谁交换',pick:'由谁捡起',find:'由谁发现'})[key];
 const effects={give:'对方会成为新的主人。',lend:'物品借出后，只能先归还给原主人，不能再转赠。',return:'物品将交还原主人。',exchange:'两件物品会同时转手。',lose:'物品会留在当前位置，后来的人可以捡起。',pick:'捡起后，物品会随角色移动。',hide:'物品会留在这里，且不会被自动捡走。',find:'角色会在这里发现并收起物品。',break:'物品将标为损坏，之后可以修复。',mend:'物品将恢复为完好。'};
 const heading=(holder?holder+' · ':'')+name;
 const select=solo?'':`<label class="field">${label}<select id="ksTarget" data-id="${esc(id)}" ${exchange?'data-change="keepsakeTrade"':''}>${personOpts(ids,ids[0])}</select></label>`;
 const pair=exchange?`<label class="field">换回什么<select id="ksOther">${keepsakeTradeOptions(r,ids[0])}</select></label>`:'';
 show(verb+'物品',`<div class="ksFocus">${I(keepsakeIcon(x),23)}<b>${esc(heading)}</b></div><p class="sub">${esc(keepsakePlace(r,x))}　·　${effects[key]}</p>${select}${pair}<p class="ksHint">只会留下当事人的记忆。空间时间保持不变。</p>`,
 btn('取消','keepsake','','btn',id)+btn('确认'+verb,'keepsakeApply','check','btn primary',id,'data-op="'+key+'"'),'medium ksModal')
};
function keepsakeTradeOptions(r,cid){
 return itemList(r).filter(y=>y.owner===cid&&!y.room47&&!keepsakeDue(y)).map(y=>opt(y.id,y.name+(y.broken?'（已损坏）':''))).join('')
}
changes.keepsakeTrade=el=>{
 const r=keepsakeRoom();if(!r)return;
 $('#ksOther',modal).innerHTML=keepsakeTradeOptions(r,el.value)
};
actions.keepsakeApply=(id,el)=>{
 const r=keepsakeRoom(),x=keepsakeById(r,id),key=el?.dataset?.op;if(!x)return;
 const cid=$('#ksTarget',modal)?.value||x.owner;
 const event=moveKeepsake(r,id,key,cid,$('#ksOther',modal)?.value||'');
 if(!event)return toast('暂时无法行动，请确认角色位置、状态和物品归属');
 save();render();actions.keepsake(id);toast('已记入流转记录和空间纪事')
};
