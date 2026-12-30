'use strict';
// This is an author view. Only room-local UI preferences change while
// switching people, stores or ledger filters.
const living46=(()=>{
 Object.assign(paths,{
  purse46:'<path d="M20 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6"/><path d="M21 12h-4a2 2 0 0 0 0 4h4"/>',
  shelf46:'<path d="M3 10v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9m-13 11v-7h5v7M4 3h16l2 5a3.4 3.4 0 0 1-6.7 1 3.4 3.4 0 0 1-6.6 0A3.4 3.4 0 0 1 2 8zM8.7 9 10 3m5.3 6L14 3"/>',
  ledger46:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6m-6 4h4"/>',
  coinStack46:'<ellipse cx="9" cy="6.5" rx="6.5" ry="3"/><path d="M2.5 6.5v9c0 1.5 2 2.7 5 3m8-12v2m-13 2c0 1.5 2 2.7 5 3"/><circle cx="15.5" cy="15.5" r="6"/><path d="m15.5 13-1.6 2.5 1.6 2.5 1.6-2.5z"/>'
 });
 const tabs={items:['物品','keepsake'],homes:['住宅','roof47'],wallet:['个人资产','purse46'],shop:['商店','shelf46'],trade:['交易','swap'],log:['收支记录','ledger46']};
 const active=()=>{
  const r=activeRoom();
  return r&&canEdit46(r)?r:null
 };
 const cash=(r,n)=>esc(money46(r,n));
 const number=n=>n.toLocaleString('zh-CN');
 const involved=(e,id)=>e.from===id||e.to===id;
 const posted=(r,id)=>r.econ46.book.some(e=>involved(e,id));
 const input=(label,k,obj,min=0,other='')=>`<label class="field">${label}<input type="number" inputmode="numeric" min="${min}" max="9999999" step="1" name="${k}" value="${esc(obj[k])}" required ${other}></label>`;
 function finish(r,result,msg){
  if(!result?.ok)return toast(result?.error||'未能保存，请检查填写的内容');
  refresh46(r);toast(msg)
 }
 function update(r,focus){
  const host=$('#living46');
  if(!host)return;
  host.outerHTML=view(r);
  if(focus)$('#living46 '+focus)?.focus?.({preventScroll:true})
 }
 actions.lifeTab46=key=>{
  const r=active();if(!r||!Object.hasOwn(tabs,key)||!r.econ46&&!['items','homes'].includes(key))return;
  ui46(r).tab=key;update(r,'.lifeNav46 [aria-pressed="true"]')
 };
 function switchPerson(id,mobile){
  const r=active();
  if(!r?.econ46||!r.cast.includes(id))return;
  ui46(r).actor=id;
  const site=$('.purseList46'),offset=site?.scrollTop;
  update(r,mobile?'[data-change="purseActor46"]':'.purseList46 [aria-pressed="true"]');
  if(offset)$('.purseList46').scrollTop=offset
 }
 actions.purseActor46=id=>switchPerson(id,false);
 changes.purseActor46=el=>switchPerson(el.value,true);
 function view(r){
  if(!r||!canEdit46(r))return '';
  const v=ui46(r),enabled=!!r.econ46;
  const keys=enabled?Object.keys(tabs):['items','homes'];
  if(!keys.includes(v.tab))v.tab=keys[0];
  if(!r.cast.includes(v.actor))v.actor=r.cast[0]||'';
  const nav=keys.map(key=>{
   const [label,icon]=tabs[key],short=key==='wallet'?'资产':key==='log'?'账本':'';
   return `<button type="button" data-act="lifeTab46" data-id="${key}" aria-pressed="${key===v.tab}" aria-label="${label}">${I(icon,18)}${short?'<span class="wide48">'+label+'</span><span class="narrow48">'+short+'</span>':label}</button>`
  }).join('');
  const content=v.tab==='items'?itemsPage47(r):v.tab==='homes'?residence47(r):v.tab==='log'?ledger(r,v):
   !v.actor?'<p class="purseMuted46">暂时没有角色在场。</p>':
   v.tab==='wallet'?wallet(r,v):v.tab==='shop'?market46(r):trade46(r);
  const settings=enabled?`<button type="button" data-act="purseSettings46" aria-label="生活设置" title="生活设置">${I('settings',18)}<span>生活设置</span></button>`:btn('开启收支','purseSettings46','purse46','btn soft','','title="开启生活收支、商店和交易"');
  return `<section class="panel living46" id="living46">
   <div class="lifeNav46 nav48${enabled?'':' navOff47'}"><div role="group" aria-label="生活分类">${nav}</div>${settings}</div>
   <div class="lifeBody46">${content}</div></section>`
 }
 function preview(r,eco){
  const a=eco.accounts[0];if(!a)return '';
  return `<div class="pursePreview46">
   <div>${ava(who(a.id))}<span><b>${esc(getLabel(a.id))}</b><small>${esc(a.job||'未设职业')}</small></span><span>${number(a.opening)} <i>${esc(eco.unit)}</i><small>初始余额</small></span></div>
   <div><span>每日收入 <b class="pursePlus46">+${number(a.daily)}</b></span><span>生活费 <b class="purseLess46">${a.cost?'−':''}${number(a.cost)}</b></span></div>
  </div>`
 }
 actions.purseSettings46=()=>{
  const r=active();if(!r)return;
  const first=!r.econ46,eco=r.econ46||defaults46(r);
  show(first?'开启收支':'生活设置',`<form id="editor">
   ${first?`<p class="purseHint46">为本空间的 ${eco.accounts.length} 位角色建立独立账户，商店将上架 ${eco.goods.length} 种商品。职业、余额和每日收支都可以单独调整。</p>${preview(r,eco)}`:''}
   ${field('货币单位','unit',eco,'如 银币、元、灵石',0,8,'required data-input="purseUnit46"')}
   ${first?'':'<p class="purseHint46">仅更换单位名称，账面数字不变。已经写下的纪事保留原文。</p>'}
   <label class="checkline"><input type="checkbox" name="auto" ${eco.auto?'checked':''}>允许角色自主消费</label>
   <p class="purseHint46">角色会先留出生活费、房租和储蓄目标的金额，再按需购买餐食或休闲服务。每个空间每天最多自动购买一次。关闭后仍可手动购物和交易。</p>
   ${first?'':`<label class="checkline"><input type="checkbox" name="freeze" ${eco.freeze?'checked':''}>暂停每日收入、生活费和房租</label>`}
   <p class="purseNote46">每天零点先发放收入，再扣生活费和日租。余额不足时只扣到零，欠租可在住宅中补交。${first?'各空间独立记账。':'暂停期间的收支不会补算，自主消费由上方开关控制。'}</p>
  </form>`,btn('取消','close')+btn(first?'确认开启':'保存设置','applySettings46','check','btn primary'),'purseDialog46')
 };
 inputs.purseUnit46=el=>{
  const unit=$('.pursePreview46 i',modal);if(unit)unit.textContent=el.value.trim()
 };
 actions.applySettings46=()=>{
  const r=active();if(!r)return;
  const f=formVals();if(!f)return;
  if(!f.unit)return toast('请填写货币单位');
  const msg=r.econ46?'生活设置已更新':'已为当前空间开启收支';
  const first=!r.econ46,result=setup46(r,{unit:f.unit,auto:!!f.auto,freeze:!!f.freeze});
  if(first&&result.ok)ui46(r).tab='wallet';
  finish(r,result,msg)
 };
 function wallet(r,v){
  const a=account46(r,v.actor);if(!a)return '<p class="purseMuted46">暂无账户</p>';
  const accounts=new Map(r.econ46.accounts.map(row=>[row.id,row]));
  const people=r.cast.map(id=>{
   const c=who(id),acc=accounts.get(id);
   return `<button type="button" data-act="purseActor46" data-id="${esc(id)}" aria-pressed="${a.id===id}" aria-label="查看${esc(getLabel(id))}的资产">
    ${ava(c)}<span><b>${esc(getLabel(id))}</b><small>${esc(acc?.job||'未设职业')}</small></span></button>`
  }).join('');
  const percent=a.target?Math.min(100,100*a.balance/a.target):0;
  const goal=a.target?`<div class="purseGoal46"><div><span>${I('star',16)}${esc(a.goal||'储蓄目标')}</span><span>${percent>=100?'已攒够':'还差 '+cash(r,a.target-a.balance)}</span></div>
    <progress aria-label="储蓄进度" value="${percent}" max="100"></progress><small>储蓄目标 ${cash(r,a.target)}</small></div>`:'';
  const belongings=a.things.map(x=>`<li>${I('keepsake',17)}<span>${esc(x.name)}${x.broken?' · 已损坏':''}</span><small>${x.broken?'暂不计价':x.price46==null?'未估价':cash(r,x.price46)}</small></li>`).join('');
  const ready=r.econ46.auto?'自主消费已开启':'自主消费已关闭';
  return `<div class="purseWallet46">
   <div class="purseList46" role="group" aria-label="查看角色资产">${people}</div>
   <div class="purseFocus46">
    <div class="purseLead46">
     <h3>${esc(getLabel(a.id))}</h3>
     <label class="purseWho46">${ava(who(a.id))}<select aria-label="切换角色" data-change="purseActor46">${personOpts(r.cast,a.id)}</select></label>
     ${btn('职业与收支','purseEdit46','edit','link',a.id)}
    </div>
    <div class="purseSummary46">
     <div class="purseMain46"><div><small>可用余额</small><strong>${number(a.balance)} <i>${esc(r.econ46.unit)}</i></strong></div>
      ${btn('记一笔','purseNote46','plus','btn soft',a.id)}</div>
     <div class="purseStats46">
      <div><small>初始余额</small>${number(a.opening)}</div>
      <div class="pursePlus46"><small>累计收入</small>+${number(a.earned)}</div>
      <div class="purseLess46"><small>累计支出</small>${a.spent?'−':''}${number(a.spent)}</div>
     </div>
     ${goal}
    </div>
    <div class="purseDaily46"><span>${I('clock',16)} ${r.econ46.freeze?'每日结算已暂停':'每日零点'}</span><span>${esc(a.job||'固定收入')} <b class="pursePlus46">+${number(a.daily)}</b></span><span>生活费 <b class="purseLess46">${a.cost?'−':''}${number(a.cost)}</b></span></div>
    <div class="purseThings46">
     <div><h3>持有物品 <span class="count">${a.things.length}</span></h3><span>总资产约 <b>${cash(r,a.assets)}</b></span></div>
     ${belongings?'<ul>'+belongings+'</ul>':'<p class="purseMuted46">暂无可计入个人资产的物品。</p>'}
     <small>${property46(r,a.id)?'房产 '+cash(r,property46(r,a.id))+'。':''}${homeExpense47(r,a.id)?'本日预留房租（含欠租）'+cash(r,homeExpense47(r,a.id))+'。':''}总资产包含余额、房产原价和物品的最近成交价。未估价、损坏、借用或待归还的物品不计入。${ready}。</small>
    </div>
   </div>
  </div>`
 }
 function current(id){
  const r=active();return r?.econ46&&r.cast.includes(id)?r:null
 }
 actions.purseEdit46=id=>{
  const r=current(id);if(!r)return;
  const a=account46(r,id),fixed=posted(r,id),jobs=jobs46(r);
  const presets=jobs.map(({job,daily},i)=>opt(String(i),job+' · 每日 '+money46(r,daily),'')).join('');
  show('职业与收支',`<form id="editor">
   <div class="pursePerson46">${ava(who(id))}<b>${esc(getLabel(id))}</b><small>当前余额 ${cash(r,a.balance)}</small></div>
   <label class="field">职业预设<select aria-label="职业预设" data-change="pickJob46"><option value="">可选，带入职业和每日收入</option>${presets}</select></label>
   ${field('职业名称 · 公开','job',a,'自定职业，可留空',0,30,'data-input="unsetJob46"')}
   <div class="two">${input('每日收入','daily',a,0,'data-input="unsetJob46"')}${input('每日生活费','cost',a)}</div>
   ${input('初始余额','opening',a,0,fixed?'disabled':'')}
   ${fixed?'<p class="purseHint46">已有收支记录，初始余额已锁定。可用「记一笔」调整当前余额。</p>':''}
   <div class="two purseTarget46">${field('储蓄目标','goal',a,'如 一张回家的船票',0,42)}${input('目标金额','target',a)}</div>
   <p class="purseHint46">金额设为 0 表示不预留。只有作者能查看余额和储蓄目标。修改仅影响本空间之后的结算。</p>
  </form>`,btn('取消','close')+btn('保存','applyPurse46','check','btn primary',id),'medium purseDialog46')
 };
 changes.pickJob46=el=>{
  const r=active();if(!r||!el.value)return;
  const item=jobs46(r)[Number(el.value)];if(!item)return;
  const form=el.form;form.elements.job.value=item.job;form.elements.daily.value=item.daily
 };
 inputs.unsetJob46=el=>{const s=$('[data-change="pickJob46"]',el.form);if(s)s.value=''};
 actions.applyPurse46=id=>{
  const r=current(id);if(!r)return;
  const f=formVals();if(!f)return;
  const opening=posted(r,id)?account46(r,id).opening:+f.opening;
  const cfg={job:f.job,daily:+f.daily,cost:+f.cost,opening,goal:f.goal,target:+f.target};
  finish(r,profession46(r,id,cfg),'已更新'+getLabel(id)+'的职业与收支')
 };
 actions.purseNote46=id=>{
  const r=current(id);if(!r)return;
  const a=account46(r,id);
  show('记一笔',`<form id="editor" data-person="${esc(id)}">
   <div class="pursePerson46">${ava(who(id))}<b>${esc(getLabel(id))}</b><small>当前余额 ${cash(r,a.balance)}</small></div>
   <div class="two"><label class="field">收支类型<select aria-label="收支类型" name="kind" data-change="previewNote46"><option value="in">收入</option><option value="out">支出</option></select></label>
    ${input('金额','amount',{},1,'placeholder="正整数" data-input="previewNote46"')}</div>
   ${field('事由（可选）','label',{},'如 修理费、委托报酬',0,80)}
   <div class="purseNote46" role="status">记账后余额 <b id="purseAfter46">${cash(r,a.balance)}</b></div>
   <p class="purseHint46">手动记账只影响本人的余额，不转移物品。</p>
  </form>`,btn('取消','close')+btn('确认记账','applyNote46','check','btn primary',id),'purseDialog46')
 };
 changes.previewNote46=inputs.previewNote46=el=>{
  const form=el.form,id=form.dataset.person,r=current(id);if(!r)return;
  const n=account46(r,id).balance+(form.elements.kind.value==='in'?1:-1)*Number(form.elements.amount.value);
  const out=$('#purseAfter46',form);
  out.textContent=n<0?'余额不足，还差 '+money46(r,-n):Number.isSafeInteger(n)?money46(r,n):'请填写整数';
  out.classList.toggle('purseLess46',n<0)
 };
 actions.applyNote46=id=>{
  const r=current(id);if(!r)return;
  const f=formVals();if(!f)return;
  const before=account46(r,id).balance,income=f.kind==='in';
  const result=adjust46(r,id,{income,amount:+f.amount,label:f.label});
  finish(r,result,'已记账，当前余额 '+money46(r,before+(income?1:-1)*Number(f.amount)))
 };
 // One record per transfer. With both sides in view, show the direction
 // without counting the transfer as new income for the whole group.
 function ledger(r,v){
  const {book,accounts}=r.econ46;
  const ids=[...new Set([...accounts.map(a=>a.id),...book.flatMap(e=>[e.from,e.to]).filter(Boolean)])];
  const id=ids.includes(v.ledgerActor)?v.ledgerActor:'',kind=Object.hasOwn(entryNames46,v.ledgerKind)?v.ledgerKind:'';
  const period=v.ledgerDays||'',limit=v.ledgerLimit||16;
  const earliest=period?1440*(roomDay(r)+1-Number(period)):0;
  const rows=book.filter(e=>(!id||involved(e,id))&&(!kind||kind===e.kind)&&e.at>=earliest);
  const filter=(k,label,opts)=>`<label>${label}<select data-change="ledgerFilter46" data-key="${k}" aria-label="${label}">${opts}</select></label>`;
  const filters=filter('ledgerActor','查看角色',opt('','全部角色',id)+ids.map(cid=>opt(cid,getLabel(cid)+(r.cast.includes(cid)?'':' · 离场'),id)).join(''))+
   filter('ledgerKind','收支类别',opt('','全部类别',kind)+Object.entries(entryNames46).map(([k,n])=>opt(k,n,kind)).join(''))+
   filter('ledgerDays','时间范围',[['','全部时间'],['1','今天'],['7','近 7 天'],['30','近 30 天']].map(([k,n])=>opt(k,n,period)).join(''));
  let sum=0,spent=0,prev=-1;
  for(const e of rows){
   if(id?e.to===id:!e.from)sum+=e.amount;
   if(id?e.from===id:!e.to)spent+=e.amount
  }
  const totals=`<div class="purseTotals46"><span>共 ${rows.length} 笔</span><span>收入 <b class="pursePlus46">+${cash(r,sum)}</b></span><span>支出 <b class="purseLess46">${spent?'−':''}${cash(r,spent)}</b></span>
   ${kind||period||id?btn('清空筛选','ledgerClear46','refresh','link'):''}</div>`;
  const list=rows.slice(0,limit).map(e=>{
   const day=Math.floor(e.at/1440),date=prev!==day?'<h4>'+esc(shortDate(day))+'</h4>':'';
   prev=day;
   const both=e.from&&e.to,neutral=both&&!id,plus=id?e.to===id:!e.from;
   const names=both?'付款 '+getLabel(e.from)+' → 收款 '+getLabel(e.to):getLabel(e.to||e.from);
   const css=neutral?'':plus?'pursePlus46':'purseLess46';
   return date+`<div class="purseEntry46">
    <time>${atMinute(e.at).slice(-5)}</time><span class="purseKind46">${esc(entryNames46[e.kind])}</span>
    <span class="purseStory46"><b>${esc(names)}</b><small>${esc(e.label)}</small></span>
    <strong class="${css}">${neutral||!e.amount?'':plus?'+':'−'}${cash(r,e.amount)}</strong></div>`
  }).join('');
  const more=rows.length>limit?btn('显示更多 · 还有 '+(rows.length-limit)+' 笔','ledgerMore46','down','link'):'';
  const empty=`<p class="purseBlank46">${I('ledger46',24)}${book.length?'没有符合筛选条件的收支记录。':'还没有收支记录。首次记账后，会在这里看见每一笔钱的去向。'}</p>`;
  return `<div class="purseBook46"><div class="purseFilters46">${filters}</div>${totals}
   ${!id&&rows.some(e=>e.from&&e.to)?'<p class="purseMuted46">全部角色的合计只统计对外收支。选择一位角色可查看包含买卖、赠款与传承的个人收支。</p>':''}
   ${list||empty}${more}</div>`
 }
 changes.ledgerFilter46=el=>{
  const r=active(),k=el.dataset.key;
  if(!r?.econ46||!['ledgerActor','ledgerKind','ledgerDays'].includes(k))return;
  const v=ui46(r);v[k]=el.value;v.ledgerLimit=16;
  update(r,'[data-key="'+k+'"]')
 };
 actions.ledgerClear46=()=>{
  const r=active();if(!r?.econ46)return;
  Object.assign(ui46(r),{ledgerActor:'',ledgerKind:'',ledgerDays:'',ledgerLimit:16});
  update(r,'[data-key="ledgerActor"]')
 };
 actions.ledgerMore46=()=>{
  const r=active();if(!r?.econ46)return;
  const v=ui46(r);v.ledgerLimit=(v.ledgerLimit||16)+16;
  update(r)
 };
 return view
})();
