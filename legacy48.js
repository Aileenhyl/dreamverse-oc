'use strict';
// A plan is private author state scoped to one space. Saving the plan
// never transfers assets or reveals its contents to the characters.
const plan48=(r,from)=>r?.wills48?.find(p=>p.from===from);
function forgetWill48(r,id){
 if(r.wills48)r.wills48=r.wills48.filter(p=>p.to!==id&&p.from!==id)
}
function validWills48(r,id,has){
 if(!('wills48'in r))return true;
 const seen=new Set(),known=k=>id(k)&&(!has||has(k));
 return Array.isArray(r.wills48)&&r.wills48.every(p=>p&&typeof p==='object'&&!Array.isArray(p)&&
  Object.keys(p).every(k=>['id','from','to','amount','home','items','note'].includes(k))&&id(p.id)&&
  known(p.from)&&known(p.to)&&p.from!==p.to&&!seen.has(p.from)&&!!seen.add(p.from)&&
  (p.home===''||id(p.home))&&int46(p.amount)&&(!p.amount||r.econ46)&&str46(p.note,120,true)&&
  Array.isArray(p.items)&&p.items.every(id)&&new Set(p.items).size===p.items.length&&!!(p.amount||p.home||p.items.length))
}
function validLegacyEvent48(l,id){
 if(l.weave!=='legacy')return !('legacy48'in l||'unit48'in l);
 return id(l.b)&&l.a!==l.b&&int46(l.legacy48)&&(l.legacy48?str46(l.unit48,8):l.unit48==='')&&!l.lineId&&!l.itemId
}
const heirlooms48=(r,a)=>itemList(r).filter(x=>x.owner===a&&!x.room47&&!x.hidden&&!keepsakeDue(x));
const estate48=(r,a)=>homes47(r).find(h=>h.owner===a&&ownsHome48(h));
const canAssign48=(r,a)=>isAuthor()&&page==='net'&&graphMode==='家谱'&&who(a)&&w.spaces?.includes(r)&&!player39(r);
function legacyCheck48(r,p,now=false){
 if(!p||!canAssign48(r,p.from))return bad46('请在当前世界的家谱中安排传承');
 const {from:a,to:b,amount,home,items}=p;
 if(!familyRecipients48(a).includes(b))return bad46('请重新选择家谱中的亲属或同族成员');
 if(!validWills48({wills48:[p],econ46:r.econ46},s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(s),who))return bad46('请至少选择一件物品、一处房产或一笔有效金额');
 if(amount&&(!account46(r,a)||account46(r,a).balance<amount))return bad46('可用余额不足，请调整传承金额');
 const stock=heirlooms48(r,a),chosen=items.map(key=>stock.find(x=>x.id===key));
 if(chosen.some(x=>!x))return bad46('有物品已不在身边或需要归还，请重新选择');
 const h=home&&estate48(r,a);
 if(home&&h?.id!==home)return bad46('房产的归属已改变，请重新选择');
 if(now){
  if(shouldDecide(r))return bad46('请先处理这个空间等待中的剧情抉择');
  if(![a,b].every(id=>here(r,id)))return bad46('交接前，请在该自由空间的「调整空间」中加入双方');
  if(![a,b].every(id=>keepsakePresent(r,id))||!canMeet(r,a,b))return bad46('当面交接需要两人都清醒并在同一处开放地点');
  if(amount&&!account46(r,b))return bad46('继承人尚无此空间的账户');
  if(home&&dwelling47(r,b)&&dwelling47(r,b)!==h)return bad46('继承人已有其他住所，请先在「生活 → 住宅」安排迁出或转交原住所')
 }
 const parts=[...chosen.map(x=>'「'+x.name+'」'),h&&'房产「'+h.name+'」',amount&&money46(r,amount)].filter(Boolean);
 return {ok:true,h,chosen,parts}
}
function saveWill48(r,p){
 const checked=legacyCheck48(r,p);
 if(!checked.ok)return checked;
 r.wills48=[...(r.wills48||[]).filter(v=>v.from!==p.from),structuredClone(p)];
 return {ok:true}
}
function passLegacy48(r,p){
 const checked=legacyCheck48(r,p,true);
 if(!checked.ok)return checked;
 const {from:a,to:b,note,amount}=p,{h,chosen,parts}=checked;
 const A=getLabel(a),B=getLabel(b),what=parts.join('、');
 const before=takeNode(r,'turn','家族传承前 · '+trim(A,18));
 const summary=A+'把写好的清单递给'+B+'。'+B+'从头读了一遍，才在末尾郑重写下自己的名字。';
 const fact=A+'将'+what+'传给了'+B+'。';
 const ending=fact+(note?'清单的背面，'+A+'还留了一行字。\n\n「'+note+'」':'两个人把清单一式两份，各自收好。');
 const l=weaveEvent(r,{a,b,legacy48:amount,unit48:amount?r.econ46.unit:'',title:'家族传承 · '+trim(B,22),summary,ending,fact,tag:'bond',delta:2});
 if(!l){r.nodes=r.nodes.filter(n=>n!==before);return bad46('交接未完成，资产未变更')}
 for(const x of chosen){x.owner=b;noteKeepsake(r,x,'传承 · '+A+' 交给 '+B,l.id)}
 if(h){
  if(!member47(h,b))h.members.push({id:b,relation:'继承人'});
  h.past=h.past.filter(v=>v!==b);h.owner=b;h.mode='inherit';h.source48=('承自'+A+' · '+atMinute(worldMinutes(r))).slice(0,80);
  pack47(r,h)
 }
 if(amount)post46(r,'inherit',amount,'家族传承',{from:a,to:b,event:l.id});
 if(r.wills48)r.wills48=r.wills48.filter(row=>row.from!==a);
 return {ok:true,event:l}
}
(()=>{
 let session;
 const available=a=>w.spaces?.filter(r=>!player39(r)&&(r.people.some(p=>p.id===a)||plan48(r,a)||estate48(r,a)))||[];
 function current(){
  if(!session||session.world!==w||!canAssign48(session.room,session.id))return;
  return session
 }
 function open(id,r){
  const a=who(id);if(!isAuthor()||page!=='net'||graphMode!=='家谱'||!a)return;
  const rooms=available(id),saved=rooms.find(r=>plan48(r,id));
  if(!rooms.includes(r))r=saved||(rooms.includes(activeRoom())?activeRoom():rooms[0]);
  const close=btn('关闭','close');
  if(!r)return show('安排传承','<p class="sub">请在「自由空间」开始模拟，把'+esc(a.name)+'加入空间并退出扮演。物品、房产和余额都按空间独立保存。</p>',close,'medium');
  const p=plan48(r,id),heirs=familyRecipients48(id);
  const h=estate48(r,id),wallet=account46(r,id),stock=heirlooms48(r,id);
  const selected=heirs.includes(p?.to)?p.to:heirs.find(b=>r.cast.includes(b))||heirs[0];
  const stale=p&&(!heirs.includes(p.to)||p.home&&p.home!==h?.id||p.items.some(key=>!stock.some(x=>x.id===key)));
  const space=rooms.length===1?'<div class="willPlace48">'+I('roam',17)+esc(r.name)+'</div>':`<label class="field">所在空间<select data-change="willRoom48">${rooms.map(o=>opt(o.id,o.name+(plan48(o,id)?' · 已安排':''),r.id)).join('')}</select></label>`;
  const record=r.log.filter(l=>l.weave==='legacy'&&(l.a===id||l.b===id)).slice(0,8);
  const history=record.length?`<details class="pastWill48"><summary>最近的交接 · ${record.length}</summary>${record.map(l=>`<p><small>${esc(atMinute(worldMinutes(l)))}</small>${esc(l.fact)}</p>`).join('')}</details>`:'';
  session={world:w,id,room:r};
  const reset=p?btn('撤销安排','dropWill48','','link'):'';
  const disabled=!heirs.length||!stock.length&&!h&&!wallet?.balance;
  show('安排传承',`<form id="editor" class="will48">
    <div class="willLead48">${ava(a)}<div><b>${esc(a.name)}</b><small>${p?'已指定 '+esc(getLabel(p.to))+' · 尚未交接':'每个空间可单独指定一位继承人'}</small></div></div>
    ${space}
    ${stale?'<p class="willAlert48">原安排中的人物或物品有变化，已略去不可用的选项。请核对后重新保存。</p>':''}
    ${heirs.length?`<label class="field">继承人<select name="to">${heirs.map(k=>opt(k,getLabel(k)+' · '+(kinLabel48(id,k)||'同族')+(r.cast.includes(k)?'':'（未在场）'),selected)).join('')}</select></label>`:'<p class="willAlert48">请先在家谱添加亲属、配偶或同一家族的其他成员。</p>'}
    ${wallet?`<label class="field">传承金额 · 余额 ${esc(money46(r,wallet.balance))}<input name="amount" type="number" min="0" max="${Math.min(wallet.balance,cap46)}" step="1" inputmode="numeric" value="${p?.amount||0}"></label>`:''}
    ${h||stock.length?`<fieldset><legend>选择要交接的财产</legend>
     ${h?`<label><input type="checkbox" name="home" value="${h.id}" ${p?.home===h.id?'checked':''}>${I('roof47',18)}${esc(h.name)}<small>房产</small></label>`:''}
     ${stock.map(x=>`<label><input type="checkbox" name="thing_${esc(x.id)}" ${p?.items.includes(x.id)?'checked':''}>${I(keepsakeIcon(x),18)}${esc(x.name)}<small>${esc(x.type)}</small></label>`).join('')}</fieldset>`:''}
    ${!stock.length&&!h&&!wallet?.balance?'<p class="willAlert48">暂无可交接的资产。可在「自由空间 → 生活」添加物品、安排住所或开启收支。</p>':''}
    <p class="willSmall48">仅列出自有房产和无需归还的随身物品。已摆放的信物可在「生活 → 物品」中收回。</p>
    ${disabled?'':field('寄语（选填）','note',p||{},'写一句想留下的话',2,120)}
    <p class="willSmall48">保存安排不会转移资产。双方在同一地点后，由你确认交接，交接前将保留时间节点。</p>${history}
   </form>`,reset+'<div class="spacer"></div>'+(disabled?close:btn('保存安排','willSave48','','btn soft')+btn('核对交接','willCheck48','next','btn primary')),'medium legacy48')
 }
 actions.bequest48=id=>open(id);
 changes.willRoom48=el=>{const s=current();if(s)open(s.id,available(s.id).find(r=>r.id===el.value))};
 function collect(){
  const s=current();if(!s)return;
  const f=formVals();if(!f)return;
  return {id:uid(),from:s.id,to:f.to,amount:num46(f.amount||0),home:f.home||'',note:f.note||'',items:heirlooms48(s.room,s.id).filter(x=>f['thing_'+x.id]).map(x=>x.id)}
 }
 actions.dropWill48=()=>{
  const s=current(),p=s&&plan48(s.room,s.id);if(!p)return;
  confirmDo('撤销这份安排？','已经完成的交接不会改变。',()=>{
   if(current()!==s||plan48(s.room,s.id)!==p)return;
   s.room.wills48=s.room.wills48.filter(t=>t!==p);save();modal.close();render();toast('已撤销传承安排')
  },'撤销安排')
 };
 actions.willSave48=()=>{
  const p=collect(),s=current();if(!p||!s)return;
  const result=saveWill48(s.room,p);if(!result.ok)return toast(result.error);
  save();modal.close();render();toast('已指定继承人，财产尚未交接')
 };
 actions.willCheck48=()=>{
  const p=collect(),s=current();if(!p||!s)return;
  const checked=legacyCheck48(s.room,p,true);if(!checked.ok)return toast(checked.error);
  const names=getLabel(p.from)+' → '+getLabel(p.to);
  confirmDo('确认当面交接？',names+'。将在「'+s.room.name+'」交接'+checked.parts.join('、')+'。'+(p.home?'继承人成为房主，原房主继续居住。失去摆放权限的物品会自动收回。':'')+'传承安排将结清，并写入双方记忆。',()=>{
   if(current()!==s)return;
   const result=passLegacy48(s.room,p);if(!result.ok)return toast(result.error);
   session=null;save();modal.close();render();toast('交接完成，已在交接前保留时间节点')
  },'确认交接')
 }
})();

// Rehearsals use only the people present and their completed exchanges.
// Never feed a pending will, family notes or a private diary to a speaker.
const kinVoice48=(()=>{
 const avoid=/别提|不许提|不要提|秘密|保密|沉默|藏起|隐私|闭口|别说|不说话|失忆|忘记|谎言|假装|传闻|听说/;
 const handover=/交接|继承|传承|托付|遗产|传家|那份清单/;
 const family=/家谱|族谱|我们(?:俩|两个)?(?:到底|究竟)?(?:是)?什么关系|你是我的谁|我是你的谁|亲属关系|家族聚会|认亲|家宴|回娘家|家人团聚/;
 const safe=(text,cast)=>!!text&&!w.chars.some(c=>[c.secret,c.intentSecret,!cast.includes(c)&&c.name].some(s=>s&&text.includes(s)));
 const shared=(r,a,b,ref)=>r?.log.find(l=>l.weave==='legacy'&&(!ref||l.id===ref)&&((l.a===a&&l.b===b)||(l.a===b&&l.b===a)));
 function reply(a,b,r,text,n=0,ref=''){
  if(!a||!b||!isAuthor()||n>3||avoid.test(text))return '';
  if(handover.test(text)||ref){
   const old=shared(r,a.id,b.id,ref);
   if(!old)return '';
   const giving=old.a===a.id;
   return [
    giving?'还记得交接那天吗？你把清单从头到尾读了一遍。':'交接那天，我在落款处停了好一会儿。你看出来了吧？',
    giving?'我看见了，所以一直没把笔拿走。':'有几个字我想多看一眼。签了名，就得对它负责。',
    giving?'那张纸我还留着。下回咱们一起翻出来看看吧。':'我还留着我的那一份，连折痕都没变。',
    '好，下次把两份放在一起。'
   ][n]
  }
  if(!family.test(text))return '';
  const other=kinLabel48(a.id,b.id);
  if(!other)return '';
  if(/我是你的谁|你是我的谁|什么关系|亲属关系/.test(text)){
   const me=kinLabel48(b.id,a.id);
   return n===0?(/你是我的谁/.test(text)?'我是你的'+me+'。':'你是我的'+other+'。'):n===1?'我想听你亲口说一次。':''
  }
  if(other==='前配偶')return ['我们那一页，还是照原来的样子留着吧。','后面空着的地方，各自写各自的。'][n]||'';
  if(other==='配偶')return ['咱俩的名字写在一处了，你看。','看到了。你又把我的名字写得大了一圈。','怕别人翻得太快，一下就翻过去了。','那我在这页夹一片叶子。'][n];
  if(/宴|聚/.test(text))return ['给你留了个位置。还是坐我旁边吧。','那你别光顾着替人添菜，自己也吃一点。','我正好有件事想问你，等吃完再说。','行，我等你。'][n];
  return ['你看，家谱上从这里沿着线走，就能找到咱们两个。','写得下名字，写不下那么多一起过的日子。','那就一件一件慢慢讲。','先从你记得最清楚的那件讲起吧。'][n]
 }
 function line(c,text,n,manual){
  if(c.observer||!isAuthor()||avoid.test(text)||manual&&c.lines.at(-1)?.id===c.a.id)return;
  const old=c.cast.length===2&&reply(c.a,c.b,c.room,text,n);
  if(old&&c.safe(old))return old;
  if(n>1||handover.test(text))return;
  const answer=growthSay48(c.a,c.room,text);
  if(answer&&c.safe(answer)&&!c.lines.slice(-3).some(l=>l.id===c.a.id&&l.text?.includes(answer)))return answer
 }
 function ask(c,v){
  if(!isAuthor()||session39?.remote||v.offer||!['询问','闲聊'].includes(v.intent)||['大声','喊叫'].includes(v.volume)||avoid.test(v.text))return;
  const response=reply(c.B,c.A,c.r,v.text)||growthSay48(c.B,c.r,v.text);
  if(response&&safe(response,[c.A,c.B]))return response
 }
 function chapter(d,cast,r,mem){
  if(d.focusLine||cast.length!==2||avoid.test(d.event)||d.memoryRef&&mem?.line.origin.weave!=='legacy')return;
  const [a,b]=cast,ref=d.memoryRef||'';
  const first=reply(a,b,r,d.event,0,ref);if(!first)return;
  const old=shared(r,a.id,b.id,ref),transfer=old&&(ref||handover.test(d.event));
  const lines=transfer?[old.fact]:[];
  if(!transfer){
   const kin=kinLabel48(a.id,b.id);
   lines.push(kin==='配偶'?a.name+'和'+b.name+'的名字并排写在纸上。':/聚|宴/.test(d.event)?a.name+'移开身旁的椅子，给'+b.name+'让出一条路。':a.name+'的指尖停在了'+b.name+'的名字上。')
  }
  for(let n=0;n<4;n++){
   const x=n%2?b:a,y=x===a?b:a;
   const raw=n?reply(x,y,r,d.event,n,ref):first;if(!raw)break;
   const say=characterLine(x,y,'',raw),spoken=say&&say!=='……'&&safe(say,cast);
   if(spoken)lines.push(x.name+['轻声说。','抬起眼来。','轻轻点头。','笑了笑。'][n]+'“'+say+'”');
   else lines.push(x.name+'抿了抿唇，没有出声。')
  }
  return lines
 }
 function brief(cast){
  if(!isAuthor()||!w.family48)return '';
  const notes=[];
  for(const [i,a] of cast.entries())for(const b of cast.slice(i+1)){
   const label=kinLabel48(a.id,b.id);
   if(label)notes.push(b.name+'是'+a.name+'的'+label)
  }
  return notes.length?'在场人物的家谱关系为'+notes.join('，')+'。不得替角色补写家族隐情或私下托付。':''
 }
 return {ask,line,chapter,brief}
})();
