'use strict';
// Rebuild from the current branch of each person's journal, in order. Do not
// consult a line's final state, a rumor's truth value or another person's mind.
const hurtKinds={
 missed:['等过了约定的时间','约定落空','再次听见承诺','补上失约的事。下一次按时赴约，会比道歉更让人安心。'],
 guilt:['欠下的承诺','没能守约','再向同一个人许诺','把没办到的事补上，再用守约的行动让彼此安心。'],
 trust:['难以相信的回答','信任动摇','又遇到含糊的回答','当面把话说清楚，守住托付，慢慢找回信任。'],
 regret:['咽回去的半句话','欲言又止','再遇到追问','向对方坦白，或在重逢时把歉意说出口。'],
 rejection:['伸出去的手','靠近时受挫','鼓起勇气再靠近','给彼此一点余地。等对方主动相邀，一起做件小事。'],
 excluded:['好像没有我的位置','感到被冷落','再一次感到被落下','被在意的人主动邀请、关心或陪伴，会慢慢找回归属感。'],
 conflict:['争执后的沉默','争执未解','再有分歧','找机会道歉，听完对方的话，试着一起解决分歧。'],
 rescue:['没能拉住的手','没能帮上忙','再遇险情','确认彼此平安。下一次一起渡过难关，能放下一些自责。'],
 scare:['惊险之后','遇险后的不安','再遇险情','彼此照应，一起平安地度过下一场意外。']
};
// The mode belongs to the event, so temporarily disabling this feature never
// creates knots retroactively on restore. Legacy events use a stable default.
function stampHurt(r,l){
 l.hurtMode=heartKnots(r)?heartMode(r):'off'
}
function hurtUnresolved(p){
 return p?.hurts?.reduce((n,h)=>n+(h.severity>0),0)||0
}
function hurtPlace(l,id){
 return l.a===id&&l.awayPlace?{site:l.awaySite||'',place:l.awayPlace}:{site:l.site||'',place:l.place||''}
}
function hurtChange(h,l,label,delta){
 const next=maxMin(h.severity+Math.round(delta));
 if(next===h.severity)return;
 h.steps.push({id:l.id,at:worldMinutes(l),label,delta:next-h.severity});
 h.severity=next
}
// Manual scenes have no structured roles beyond the two participants. Only
// recognize an explicit, directed assertion in the shared opening. No guesses
// from quotes, speculative questions, overheard fragments or secret notes.
function statedHurt(l,id){
 if(!l.manual||!l.na||!l.nb||l.na===l.nb)return;
 const text=String(l.summary||'').replace(/\s+/g,'');
 if(/[?？“”「」"『』]|传闻|听说|据说|误会|以为|似乎|也许|并非|否认|如果|假如|是否|可能|据称|怀疑|猜测|谣言|开玩笑|没有骗|未察觉|(?:没|没有|不)发现|并不知|不知道|不知情|不知晓|毫不知|蒙在鼓里/.test(text))return;
 const first=l.a===id,self=first?l.na:l.nb,other=first?l.nb:l.na;
 const acts=(a,verbs,b)=>verbs.some(v=>text.includes((a+v+b).replace(/\s+/g,'')));
 if(acts(other,['骗了','欺骗了','欺骗','背叛了','背叛','欺瞒了'],self)||
    acts(self,['发现自己被','发现被'],other+'骗了')||acts(other,['对','向'],self+'撒了谎')||
    acts(self,['识破了','揭穿了'],other+'的谎言'))return ['trust','发现对方辜负了自己的信任',62];
 if(acts(other,['排挤','排挤了','孤立','孤立了','冷落了','撇下了','抛下了'],self))return ['excluded','被留在了人群之外',48];
 if(acts(self,['没能救下','没能救出','没能救回','没能保护好','没能拉住','没能救到','没救下','没救成','没能接住'],other))return ['rescue','想保护对方，却没能做到',65];
 if(acts(other,['一再拒绝','多次拒绝','再次拒绝了','又拒绝了','屡次拒绝','接连拒绝'],self))return ['rejection','几次靠近，都被拒绝了',52];
 if(acts(other,['拒绝了','拒绝','回绝了','回绝'],self))return ['rejection','接连遭到拒绝',46,true];
 if(acts(self,['拒绝了','拒绝','回绝了','回绝'],other))return []
}
// One awkward conversation is not a lasting wound. A good exchange with the
// same person breaks this streak, as does a gap longer than seven days.
function hurtEcho(p,kind,other,l){
 const k=kind+'|'+other,prev=p.hurtStarts.get(k);
 p.hurtStarts.set(k,l.time);
 return prev!=null&&l.time-prev<=168
}
function hurtCause(p,l,row,peer,saw){
 const id=row.id,first=l.a===id;
 if(saw)return ['excluded','看见在意的人与别人亲近，觉得自己有些多余',37,false,saw[1]];
 if(l.weave==='line'){
  if(l.beat==='choice'&&l.decision==='hide'&&first)return ['regret','面对追问，自己只说了一半',42];
  if(l.beat==='choice'&&l.decision==='leave'&&!first)return ['rejection','当面追问时，对方结束了谈话',42];
  if(l.beat==='reveal'&&l.truthTo===id){
   const prior=p.history.findLast(x=>x.l.lineId===l.lineId&&x.l.beat==='choice'&&x.l.b===id);
   if(prior?.l.decision==='hide')return ['trust','亲自查清经过后，才明白那天的回答有所保留',58,false,prior.l.a]
  }
  return
 }
 if(!peer||l.weave||l.yearKind)return;
 if(!first&&l.ensemble==='exclude'&&l.outcome==='cold')return ['excluded','聚会名单上唯独少了自己的名字',47];
 if(!first&&l.ensemble==='breakaway')return ['trust','商量好的共同署名被擅自划去',53];
 if(l.kind==='missed'){
  const subject=l.subject?'「'+trim(l.subject,36)+'」':'';
  return first?['guilt','答应了'+(subject||'对方')+'，却没能按时办到',50]:['missed','说好的'+(subject||'事')+'，到了时间却没能兑现',58]
 }
 // A listener learns about an incorrect account only after checking it.
 // Exclude a half-heard fragment and a speaker who corrected it in person.
 if(l.wasWrong&&l.fromId&&((first&&l.kind==='verify')||(!first&&l.kind==='correct'))&&l.fromId!==peer){
  const told=p.history.findLast(x=>x.l.id===l.cause)?.l;
  if(told?.kind==='pass'&&told.a===l.fromId&&told.b===id)return ['trust','亲自核实后，才知道先前的转述有误',39,false,told.a]
 }
 if(l.kind||l.arc)return;
 const manual=statedHurt(l,id);
 if(manual)return manual.length?manual:null;
 if(positiveBeat(l))return;
 if(l.tag==='risk'){
  // These specific endings describe an unsuccessful attempt to help. An
  // ordinary risk event, even a cold one, need not be a failed rescue.
  if((!l.manual&&!first&&['脚下的裂缝','一声短促的哨响'].includes(l.title))||
    (l.manual&&first&&/救援失败|营救失败|救人失败|施救失败/.test(l.summary)))return ['rescue','遇险时伸出了手，却没能帮上忙',58];
  return ['scare','一起遇险，至今仍然后怕',43,Math.abs(l.delta)<5&&row.after[9]<45]
 }
 if(l.impulse==='snap'&&!first)return ['conflict','对方突然提高了声音，两个人都没能消气',43];
 if(l.tag==='conflict')return ['conflict','几次发生争执，都没能和解',46,true];
 if(first&&(['bond','care'].includes(l.tag)||['love','rely','seek'].includes(l.motive)))return ['rejection','接连尝试靠近，却没得到期盼的回应',44,true]
}

function hurtRepair(h,l,id){
 const kind=h.kind,first=l.a===id;
 const promise=kind==='missed'&&!first||kind==='guilt'&&first;
 const social=['rejection','excluded'].includes(kind);
 const risk=['scare','rescue'].includes(kind);
 const honest=['trust','regret'].includes(kind);
 if(l.kind==='mended'&&promise&&h.refs.has(l.ref)){
  h.refs.delete(l.ref);
  return ['迟到的承诺终于兑现',32]
 }
 if(l.kind==='kept')return ['这一次如约兑现',promise?27:honest?14:7];
 if(l.kind==='guard'&&!first)return ['对方守住了托付',honest?26:12];
 if(l.kind==='reckon'&&kind==='trust'&&first&&l.ref===h.ref)return ['向转述的人当面问清',24];
 if(l.kind==='recur'&&l.ref===h.id&&positiveBeat(l))return ['重新谈起旧事，这次有了回应',20];
 if(l.weave==='line'&&l.beat==='choice'&&l.decision==='tell'&&honest)return ['终于愿意说出内情',29];
 if(l.kind||l.weave||l.yearKind||!positiveBeat(l))return;
 if(l.impulse==='apology'||l.impulse==='gift'){
  if(kind==='missed'&&first||kind==='guilt'&&!first)return;
  if(l.impulse==='gift')return ['带着歉意的礼物被收下了',18];
  return [first?'说出了歉意，得到了回应':'听到了对方的道歉',24]
 }
 if(l.impulse==='reconcile')return ['两个人愿意坐下来谈一谈',24];
 if(l.impulse==='revisit')return ['又谈起旧事，这次终于把话说完了',19];
 if(l.impulse==='tellMore')return ['把心里话说给对方听',14];
 if(l.impulse==='reassure')return ['彼此确认了心意',social?23:16];
 if(l.tag==='risk')return ['这次携手度过了险境',risk?29:10];
 if(l.tag==='conflict'&&kind==='conflict')return ['这次有了分歧，却能好好说话',18];
 if(l.tag==='care')return ['有了一次温柔的照应',social&&!first?17:11];
 if(l.tag==='bond')return ['这一次，靠近得到了回应',social?16:9]
}
function indexHurt(r,p,l,row){
 const id=row.id,first=id===l.a;
 const peer=first?l.b:id===l.b?l.a:'';
 p.hurts??=[];
 p.hurtStarts??=new Map();
 if(l.ear===id)return;
 if(l.hurtMode==='off'){p.hurtStarts.clear();return}
 const saw=l.shifts?.find(s=>s[0]===id&&s[2]==='saw');
 if(!first&&l.b!==id&&!saw)return;
 const {site,place}=hurtPlace(l,id),returned=site&&p.hurtSite&&site!==p.hurtSite;
 p.hurtSite=site;
 const mode=l.hurtMode||'normal';
 const scale=mode==='light'?.72:mode==='deep'?1.22:1;
 const t=row.temper?temperValues(row):Array(10).fill(50);
 const recovery=(1+(t[4]-50)*.005+(t[1]-50)*.002)*(mode==='light'?1.2:mode==='deep'?.9:1);
 const cause=hurtCause(p,l,row,peer,saw);
 let changed;
 if(cause){
  const [kind,label,base,repeated,other=peer]=cause;
  const known=p.hurts.find(h=>h.kind===kind&&h.other===other);
  if(other&&other!==id&&(!repeated||hurtEcho(p,kind,other,l)||known?.severity)){
   const hurt=known||{id:l.id,kind,other,source:label,site,place,ref:l.ref,refs:new Set(),severity:0,steps:[]};
   if(!known)p.hurts.push(hurt);
   if(l.kind==='missed')hurt.refs.add(l.ref);
   if(kind==='trust')hurt.ref=l.ref;
   const key=({missed:3,guilt:6,trust:5,regret:6,excluded:9,rejection:7,scare:5,rescue:6,conflict:8})[kind];
   const distress=Math.max(0,...[1,5,8,9,10,11].map(i=>row.delta[i]||0));
   const weight=(t[0]-50)*.21+(t[key]-50)*.14+Math.min(8,distress/3);
   const impact=Math.max(16,(base+weight)*scale);
   hurtChange(hurt,l,known?(known.severity?'再次受挫':'旧事重现')+' · '+label:label,
     known?impact*(hurt.severity ? .36 : .74):impact);
   changed=hurt
  }
 }else if(cause!==null&&peer&&positiveBeat(l)&&!l.kind&&!l.weave&&!l.yearKind){
  for(const k of ['rejection','conflict','scare'])p.hurtStarts.delete(k+'|'+peer)
 }
 for(const h of p.hurts){
  if(!h.severity||h===changed)continue;
  const same=h.other===peer;
  const mend=cause===undefined&&same&&hurtRepair(h,l,id);
  if(mend){hurtChange(h,l,mend[0],-mend[1]*recovery);continue}
  if(worldMinutes(l)-h.steps.at(-1).at<720)continue;
  // A reminder changes the owner's state only. The current companion is
  // never attached to a past wound just because they happen to be present.
  const vow=same&&l.kind==='vow'&&(first?h.kind==='guilt':h.kind==='missed');
  const uneasy=same&&!l.kind&&!l.weave&&!positiveBeat(l)&&!l.yearKind&&
   (l.tag==='conflict'||l.impulse==='guarded');
  if(vow||uneasy)hurtChange(h,l,vow?'再一次许下约定':'重逢时没能把话说开',6*scale);
  else if(site&&site===h.site&&(returned||first&&l.impulse==='returnPlace'))hurtChange(h,l,'再回到当时的地方',4*scale)
 }
}
// Do not expose the wound's text, location, or private partner to generated
// dialogue. Person matches take precedence over the weaker place reminder.
function hurtContext(r,a,b){
 if(!r||!a||!heartKnots(r))return null;
 const p=innerIndex(r).people.get(a);
 if(!p?.hurts?.length)return null;
 const site=r.map&&siteFor(r,a)?.id;
 let result=null,rank=0;
 for(const h of p.hurts){
  const person=h.other===b,place=site&&h.site===site;
  if(!h.severity||!person&&!place)continue;
  const score=h.severity+(person?100:0);
  if(score<=rank)continue;
  rank=score;
  result={id:h.id,kind:h.kind,other:h.other,trigger:person?(place?'both':'person'):'place',
   severity:h.severity,reason:person?hurtKinds[h.kind][1]:'旧地勾起的回忆'}
 }
 return result
}

paths.hurtLoop='<path d="M2 14c2.5-3.5 4.5-4.5 8-1l2 2c5.5 5.5 11-1 7-5l-2-2c-4-4-8 1-5 4M22 10c-2.5 3.5-4.5 4.5-8 1l-2-2c-5.5-5.5-11 1-7 5l2 2c4 4 8-1 5-4"/>';
const hurtStatus=h=>!h.severity?'已释怀':h.steps.at(-1).delta<0?'在修复':h.steps.length>1?'又被触动':'未解开';
const hurtDepth=n=>n>=70?'很深':n>=50?'明显':n>=28?'仍在意':'轻微';
const hurtList=p=>[...(p?.hurts||[])].sort((a,b)=>b.severity-a.severity||b.steps.at(-1).at-a.steps.at(-1).at);
function hurtHistory(r,h){
 const rows=h.steps.slice().reverse().map(({at,label,delta})=>{
  const isMend=delta<0;
  return `<li class="${isMend?'mend':'ache'}"><time>${esc(atMinute(at))}</time><span>${esc(label)}</span><b>${hideFeelings()?(isMend?'缓和':'触动'):(isMend?'':'+')+delta}</b></li>`
 });
 const more=rows.length>5?`<details><summary>更早的变化 · ${rows.length-5}</summary><ol>${rows.slice(5).join('')}</ol></details>`:'';
 const source=fullChronicle()?btn('重读起因','calendarEvent','book','link',h.id,'data-room="'+esc(r.id)+'"'):'';
 return `<details class="hurtHistory"><summary>变化记录 · ${rows.length}</summary><ol>${rows.slice(0,5).join('')}</ol>${more}${source}</details>`
}
function hurtCard(r,h,open){
 const [title,,trigger,remedy]=hurtKinds[h.kind],name=getLabel(h.other);
 const value=h.severity,status=hurtStatus(h),first=h.steps[0],last=h.steps.at(-1);
 let action='';
 if(value&&h.refs.size&&heartKnots(r)&&page==='space'&&fullChronicle()&&r===activeRoom()){
  const ref=[...h.refs].find(id=>{const line=incident(r,id);return line&&stageOf(line)==='missed'});
  if(ref)action=btn('回到这份约定','planInfo','clock','link',ref)
 }
 const head=`<summary><span class="hurtMark">${I(value?'hurtLoop':'check',20)}</span>
 <span class="hurtTitle"><b>${esc(title)}</b><small>${esc(name)}${h.place?' · '+esc(h.place):''}</small></span>
 <span class="hurtBadge">${status}</span>${I('down',16)}</summary>`;
 const meter=!value?'':`<div class="hurtMeter"><span>影响程度</span>
 ${hideFeelings()?'':`<span class="hurtTrack"><i style="width:${value}%"></i></span>`}<b>${hurtDepth(value)}${hideFeelings()?'':' · '+value}</b></div>`;
 const source=`<div class="hurtWhen">${esc(atMinute(first.at))} · ${esc(h.source)}</div>`;
 const repeat=h.site?'、重回'+h.place:'';
 const guide=value?`<dl><dt>触发</dt><dd>与${esc(name)}重逢、${esc(trigger+repeat)}。</dd>
 <dt>修复</dt><dd>${esc(remedy)}${action}</dd></dl>`:'';
 return `<details class="hurtCard ${!value?'settled':last.delta<0?'healing':''}" ${open?'open':''}>${head}
 <div class="hurtInside">${source}${meter}${guide}
 ${h.steps.length>1?`<p class="hurtLatest">最近 · ${esc(last.label)}${!value?'，终于释怀了。':''}</p>`:''}
 ${hurtHistory(r,h)}</div></details>`
}
function hurtPanel(r,id,p){
 if(!isAuthor())return '';
 if(!fullChronicle()&&followingActor(r)!==id)return '<p class="sub">跟随时只能查看当前角色的心结。</p>';
 const all=hurtList(p),count=hurtUnresolved(p),enabled=heartKnots(r);
 const quiet=!enabled?'心结已暂停。保留过去的记录，新的相处不会触发或改变心结。':
  !all.length?'失约、被冷落，或几次靠近都没得到回应，才可能留下心结。':
  !count?'曾经在意的事已经放下了。这里留着释怀的经过。':'相同的经历可能再次触动心结。守约、道歉和陪伴也会让它慢慢松开。';
 const empty=`<div class="hurtEmpty">${I('hurtLoop',42)}<h3>${enabled?'暂时没有心结':'已暂停记录心结'}</h3><p>${quiet}</p></div>`;
 // Entering from the relationship view should open the knot the author
 // selected even when another pair has a more severe, unrelated history.
 const focus=journal?.id===id&&journal.r===r&&all.find(h=>h.id===journal.hurtFocus);
 const chosen=focus?hurtCard(r,focus,true):'';
 const active=all.slice(0,count).filter(h=>h!==focus).map((h,n)=>hurtCard(r,h,!focus&&!n)).join('');
 const past=all.slice(count).filter(h=>h!==focus);
 const resolved=past.length?`<details class="hurtPast" ${count?'':'open'}><summary>已释怀 · ${past.length}</summary>${past.map(h=>hurtCard(r,h,false)).join('')}</details>`:'';
 return `<section class="hurtPanel">${all.length?`<div class="hurtHeading"><h3>${enabled?'未解的心结':'心结已暂停'} · ${count}</h3><small>${I('lock',13)}仅作者可见</small></div><p>${quiet}</p>${chosen}${active}${resolved}`:empty}</section>`
}
function hurtPair(r,a,b){
 if(!fullChronicle())return '';
 const items=[[a,b],[b,a]].map(([actor,partner])=>{
  const matched=hurtList(psyche(r,actor)).filter(h=>h.other===partner);
  if(!matched.length)return '';
  const h=matched[0],more=matched.filter(q=>q.severity).length-1;
  return `<div><b>${esc(getLabel(actor))}</b><span>${esc(hurtKinds[h.kind][0])}${more>0?' 等 '+(more+1)+' 件':''}</span>
  <small>${hurtStatus(h)}${h.severity?' · '+(hideFeelings()?hurtDepth(h.severity):h.severity):''}</small>
  ${btn('查看','hurtJournal','','link',actor,'data-room="'+esc(r.id)+'" data-source="'+esc(h.id)+'" aria-label="查看'+esc(getLabel(actor))+'的心结"')}</div>`
 }).join('');
 return items?`<section class="hurtPair"><h4>${I('hurtLoop',18)}彼此的心结${heartKnots(r)?'':' · 已暂停'}</h4>${items}</section>`:''
}
actions.hurtJournal=(id,el)=>{
 const r=w.spaces.find(v=>v.id===el.dataset.room);
 if(!fullChronicle()||!r||!getPerson(r,id)||!who(id))return;
 journal={r,id,tab:'心结',day:null,limit:12,cursor:'',hurtFocus:el.dataset.source};showNotebook()
};
