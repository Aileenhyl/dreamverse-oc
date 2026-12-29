'use strict';
const whisperLabels={relay:'辗转转述',slip:'记忆模糊',inflate:'无意夸大',lie:'有意编造',quote:'如实转述',leak:'秘密泄露',mishear:'听岔了'};
const whisperLimits=r=>({off:0,low:.29,normal:1,high:1.6})[r.rumor||'normal'];
const canLie=c=>!silentRole(c)&&!/不说谎|不撒谎|不欺骗|不造谣|不诬陷|不传谣|绝对诚实|必须坦白|不编造|从不骗人|诚实守信/.test([c.locks,c.intentLimit].join(''));
const canDivulge=c=>!silentRole(c)&&!/不泄密|不泄露|守口如瓶|绝对保密|必须保密|严守秘密|不出卖|保守秘密/.test([c.locks,c.intentLimit].join(''));
function validWhisper(l,id){
 if('mayLeak'in l&&(l.mayLeak!==true||l.kind!=='confide'||!l.sealed))return false;
 if(!('rumor'in l))return !('credibility'in l||'hops'in l);
 return typeof l.rumor==='string'&&Object.hasOwn(whisperLabels,l.rumor)&&['pass','distort'].includes(l.kind)&&id(l.ref)&&id(l.sourceId)&&l.sourceId===l.a&&
  typeof l.claim==='string'&&!!l.claim&&(!l.subjectId||id(l.subjectId))&&
  Number.isInteger(l.hops)&&l.hops>0&&l.hops<10000&&Number.isInteger(l.credibility)&&l.credibility>=1&&l.credibility<=100&&
  (l.rumor!=='leak'||l.sealed===true&&l.kind==='pass'&&!l.wrong)
}
function whisperForm(){
 const {line,kind}=directing;
 if(kind!=='pass')return '';
 if(line.secret)return '<p class="whisperWarning">此次托付允许泄露。本次只让选中的第三人得知，以后不能继续扩散。</p>';
 return `<label class="field">转述方式<select id="tellStyle"><option value="quote">照自己知道的说</option><option value="slip">只记得大概</option><option value="inflate">不经意地夸大</option><option value="lie">有意编造</option></select></label><small class="sub">角色有不说谎的底线时，不能有意编造。改口会影响听者印象，核实后可能追责。</small>`
}
function whisperVersion(r,line,event,k,style,directed){
 const {a,b,kind}=event,o=line.origin,c=who(a),listener=who(b);
 const previous=line.events.find(x=>x.id===k.evidence);
 const hearsay=isRumor(k),hours=Math.max(0,r.time-k.acquired),age=Math.min(1,hours/144),t=psyche(r,a),f=feelings(r,a,b);
 const mode=r.drama==='calm'?.42:r.drama==='intense'?1.55:1;
 let key='quote';
 if(line.secret)key='leak';
 else if(kind==='distort')key='mishear';
 else if(directed)key=['quote','slip','inflate','lie'].includes(style)?style:'quote';
 else{
  const chance=Math.random(),person=who(o.a===a?o.b:o.a);
  const hate=person?feelings(r,a,person.id).hate:0;
  if(person&&hate>=35&&chance<.095*mode&&canLie(c))key='lie';
  else if(chance<(.04+age*.29+(hearsay?.08:0))*mode)key='slip';
  else if(chance<(.11+age*.3+(hearsay?.14:0)+t.traits[2]/920)*mode)key='inflate'
 }
 if(key==='lie'&&!canLie(c))return;
 if(key==='quote'&&hearsay)key='relay';
 let claim=k.statement,wrong=!!k.incorrect;
 const short=trim(clean(claim).replace(/[。？！…]+$/u,''),76);
 if(key==='mishear'){claim=rumorText(o);wrong=true}
 if(key==='slip'){
  const chunk=short.split(/[，。？！\n]/).find(x=>x.length>=6)||short;
  claim='只记得一小段，似乎是“'+trim(chunk,30)+'……”先后次序已经记不清了。'
 }
 if(key==='inflate'){
  claim='听说“'+short+'”，当时整条街的人都停下来看了，连远处的人都在议论。';wrong=true
 }
 if(key==='lie'){
  const target=o.a===a?o.nb:o.na;
  claim=o.alternative?.trim()&&!hearsay?endMark(o.alternative):'“'+short+'”是'+target+'事先安排的，还特意让人在旁边把经过记了下来。';wrong=true
 }
 const hops=1+(hearsay?(previous?.hops||1):0);
 const trust=trustOf(r,b,a),impression=impressionOf(r,b,a);
 const site=siteFor(r,b)?.id||'',rep=localRepute(r,a,site),prior=hearsay?previous?.credibility??48:85;
 const confidence=Math.round(maxMin(17+trust*.39+impression.reliable*.17+rep.credible*.12+prior*.15+psyche(r,b).traits[7]*.12-
   Math.min(22,4*(hops-1))-({slip:16,mishear:21,inflate:8,relay:4}[key]||0)-age*6,4,98));
 const named=w.chars.filter(c=>c.id!==b&&claim.includes(c.name)).sort((a,b)=>b.name.length-a.name.length);
 Object.assign(event,{wrong,claim,rumor:key,sourceId:a,credibility:confidence,hops,subjectId:(named.find(p=>claim.includes(p.name+'事先安排'))||named[0])?.id||'',title:({mishear:'隔着半扇门',quote:'说给另一个人听',slip:'记忆里缺了一角',inflate:'添了一点热闹',lie:'有意改了说辞',leak:'没能守住的那句话',relay:'辗转的一句话'})[key]});
 if(key==='leak')event.sealed=true;
 return key
}
function newWhisper(r,line,event,k,style,directed,create){
 const key=whisperVersion(r,line,event,k,style,directed);
 if(!key){if(directed)toast('角色的设定不允许编造，请换一种转述方式');return}
 const {a,b,credibility:score,claim}=event,n=getLabel(a),m=getLabel(b);
 const response=score>=68?'“你这样说，我就放心多了。可要是有人问起，我会说这是听来的。”':score<43?'“等一等，哪一句是你亲眼见到的？”':'“我记住了。等遇见当事人，我想再问一次。”';
 if(key==='mishear')return create(m+'路过时听见了'+n+'的声音。门合上了，后面的几个字被挡在门内。',m+'想把那些词连成一句话。脑海里只剩下一种猜测。\n\n“'+trim(claim,230)+'”',-1,'平静','疑惑');
 if(key==='leak')return create(n+'几次回头，确定附近没有别的人，才把'+m+'叫到跟前。','“先说好，这句话到你为止。”\n\n'+trim(claim,300)+'\n\n'+m+'怔了怔。“这话，原本只该你一个人知道吧？”',-2,'不安','迟疑');
 const intros={quote:n+'叫住'+m+'，把事情从头到尾讲了一遍。',relay:n+'朝'+m+'摆手。“别急，我也是听人说的。”',slip:n+'话说到一半就卡住了。“等等……到底是哪一天来着？”',inflate:n+'向'+m+'比划着，说得兴起，连声音也大起来了。',lie:n+'停了片刻，把想好的另一套说辞讲给了'+m+'听。'};
 return create(intros[key],'“'+trim(claim,260)+'”\n\n'+nameTurn(who(b))+'。'+response,score>=60?2:0,key==='lie'?'紧张':'放松',score<52?'疑惑':'好奇')
}
function whisperBelief(event){
 const n=event?.credibility;
 return !n?'':(n>=68?'比较相信':n<43?'存疑':'半信半疑')+(hideFeelings()?'':' · '+n+' / 100')
}
function whisperChance(r,k,m,factor){
 const line=incident(r,m.ref),known=line?.holders.get(m.a),source=line?.events.find(e=>e.id===known?.evidence);
 if(k==='verify')return factor*(1+(80-(source?.credibility??55))/70);
 if(k==='pass'&&line?.secret)return factor*.12;
 return factor
}
function whisperVoice(l,id){
 const own=id===l.a;
 if(l.rumor==='leak')return own?'话一出口，我就知道已经收不回来了。':'先前的话里，有一句明明只该留在两个人之间。';
 if(own&&l.rumor==='lie')return '我知道原话是什么。刚才那句，是我自己改的。';
 if(own&&l.rumor==='slip')return '时间一长，连先发生哪一件事都记不清了。';
 if(!own)return l.credibility<43?'少了一段，怎么就能断定是那样呢？':l.credibility>=68?'这话我愿意信。可我毕竟没亲眼见过。':'能先把听见的和亲眼看见的分开记吗？';
 return ''
}
const whisperView=new WeakMap();
function whisperList(r){
 return [...indexRoom(r).roots.values()].filter(t=>{
  const o=t.origin;
  return !o.weave&&!o.arc&&!o.yearKind&&!o.tieVerdict&&!o.pairStep&&!tideTags[o.impulse]&&(!t.secret||o.kind==='confide'||t.events.length>1)
 }).sort((a,b)=>b.events.at(-1).time-a.events.at(-1).time)
}
function whisperPath(r,line){
 const o=line.origin;
 const original=[...line.holders.values()].filter(k=>isOriginal(k)||k.mode==='secret').map(k=>k.id).filter(who);
 const trace=line.events.slice(1).filter(e=>e.kind&&e.kind!=='recur');
 const label=id=>esc(getLabel(id));
 const people=original.map(id=>`<span>${ava(who(id))}${label(id)}</span>`).join('');
 const arrow=(from,to,mode,stamp,body,small,style)=>`<article class="whisperNode ${style}"><header><time>${atMinute(stamp)}</time><b>${esc(mode)}</b></header><div>${label(from)}<i>${I('next',16)}</i>${label(to)}</div><p>${esc(body)}</p>${small?'<small>'+esc(small)+'</small>':''}</article>`;
 const rows=trace.map(l=>{
  const confirm=l.kind==='correct'||l.kind==='verify',back=l.kind==='verify',mode=l.rumor?whisperLabels[l.rumor]:memoryKinds[l.kind];
  const info=confirm?(l.wasWrong?'已澄清误传':'已核对原委'):l.hops?'第 '+l.hops+' 次传递 · 听者'+whisperBelief(l):'';
  return arrow(back?l.b:l.a,back?l.a:l.b,mode,worldMinutes(l),l.claim||l.summary,info,confirm?'checked':l.wrong?'misled':'')
 });
 if(o.ear)rows.unshift(arrow(o.a,o.ear,'只听清了片段',worldMinutes(o),o.fragment,'没有听到完整对话',''));
 const status=r.cast.filter(who).map(id=>{
  const k=line.holders.get(id),v=k&&line.events.find(e=>e.id===k.evidence);
  const known=k?fullLabels[k.mode]:'未知情';
  return `<li>${ava(who(id))}<div><b>${label(id)}</b><small>${known}${k?.source?' · 来自'+label(k.source):''}</small></div>${k&&isRumor(k)?'<em>'+whisperBelief(v)+'</em>':''}</li>`
 }).join('');
 return `<section class="whisperFlow"><article class="whisperStart"><small>${atMinute(worldMinutes(o))} · ${line.secret?'私下托付':'原始事件'}</small><h3>${esc(o.title)}</h3><p>${esc(trim(knownFact(o),320))}</p><div>${people}</div></article>
 ${rows.join('')||'<p class="sub">还没有新的传递记录。</p>'}</section>
 <section class="whisperWho"><h3>当前知情范围</h3><ul>${status}</ul>${line.secret?'<p class="sub">'+(o.mayLeak?'仅允许受托人额外透露给一人。':'这次托付严格保密。')+'</p>':''}
 ${btn('去纪事安排后续','whisperDirect','next','btn soft',o.id)}</section>`
}
function whispersPanel(r){
 if(!isAuthor())return '';
 const view=whisperView.get(r)||{filter:'已传递',id:''};whisperView.set(r,view);
 const all=whisperList(r),sent=all.filter(t=>t.events.some(x=>x.claim)||t.origin.ear),wrong=sent.filter(t=>[...t.holders.values()].some(k=>k.incorrect));
 const choices={'已传递':sent,'待澄清':wrong,'秘密':all.filter(t=>t.secret),'全部':all};
 if(!sent.length&&!view.touched)view.filter='全部';
 const optList=choices[view.filter],selected=optList.find(t=>t.origin.id===view.id)||optList[0];
 view.id=selected?.origin.id||'';
 const sample=selected&&!optList.slice(0,149).includes(selected)?[selected,...optList.slice(0,149)]:optList.slice(0,150);
 return `<section class="panel whisperPanel"><div class="whisperHeading"><h3>消息流向</h3>${toggles(Object.keys(choices),view.filter,'whisperFilter')}</div>
 <p class="sub">仅作者可见 · 可信度表示听者当时有多相信这句话。${!whisperLimits(r)?'新传言已关闭，可以继续求证。':''}</p>
 ${selected?`<div class="whisperPicker"><select aria-label="追踪的消息" data-change="whisperPick">${sample.map(t=>opt(t.origin.id,atMinute(worldMinutes(t.origin))+' · '+trim(t.origin.title,23),selected.origin.id)).join('')}</select><small>${optList.length>150?'最近 150 条 / ':''}共 ${optList.length} 条</small></div><div class="whisperBody">${whisperPath(r,selected)}</div>`:`<div class="noteempty">${I('feather',24)}<p>${({'待澄清':'暂时没有未澄清的误传。','秘密':'可以在自由空间的「投放事件」中托付一个秘密。','已传递':'暂时没有传言。在「全部」里选择一件事来安排转述。'})[view.filter]||'先在空间中安排一次相遇吧。'}</p>${btn('前往空间','enterGraphSpace','planet','btn soft')}</div>`}</section>`
}
actions.whisperFilter=k=>{const v=whisperView.get(graphSpace());if(!v||!isAuthor())return;v.filter=k;v.touched=true;v.id='';render()};
changes.whisperPick=e=>{const v=whisperView.get(graphSpace());if(v){v.id=e.value;render()}};
actions.whisperDirect=id=>{
 if(!isAuthor())return;
 const r=graphSpace();if(!r||!incident(r,id))return;
 w.spaceId=r.id;resetSpaceView();footView='log';navigate('space');actions.trace(id)
};
