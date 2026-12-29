'use strict';
// One state machine per directed pair. Relationship titles are projected from
// the chronological journal so checkpoints and alternate histories do not leak.
const romanceTag=/暗恋|单恋|倾心|爱慕|喜欢|恋人|夫妻|心上人|情侣|恋爱|爱人|暧昧|前任|伴侣|男友|女友/;
const pairedTag=/恋人|夫妻|情侣|恋爱|爱人|伴侣|男友|女友/;
const pastTag=/前任|旧友|昔日|决裂/;
function tieInitial(a,b){
 const edge=initialEdge(a,b),base=edge?.label||'陌生人';
 const start=romanceTag.test(base)&&bondLimits(a,b).has('love')?'相识':base;
 return {a,b,start,label:start,locked:!!edge?.fixedTie,companion:pairedTag.test(start),wasClose:/挚友|恋人|夫妻|爱人|情侣|亲友|知己|好友|闺蜜|发小|朋友|搭档|伴侣|同盟/.test(start),
  parted:pastTag.test(start),pressure:0,peace:0,lastDecision:-1000,turns:[],tags:[],meetings:0,risks:0,groupWork:0}
}
function tieKind(f,g,t){
 const edge=initialEdge(t.a,t.b);
 if(t.locked||familyBond(edge))return t.start;
 if(t.parted)return t.past||t.start;
 if(t.companion)return t.start!=='陌生人'&&pairedTag.test(t.start)?t.start:'恋人';
 if(f.hate>=42&&f.respect>=44)return '亦敌亦友';
 if(f.hate>=68)return '宿敌';
 if(f.hate>=46||f.trust<=19)return '敌视';
 if(f.hate>=31&&f.respect>=30||edge?.boundary==='rival')return '竞争对手';
 if(f.trust<35||f.like<25)return t.wasClose?'疏远':'戒备';
 if(f.love>=25){
  if(g.love>=25)return f.love>=43&&g.love>=43?'双向喜欢':'暧昧';
  return f.love>=55?'单恋':'暗恋'
 }
 if(t.risks>=2&&f.trust>=60&&f.close>=50)return '患难之交';
 if(f.need>=48&&f.trust>53)return '精神依靠';
 if(f.close>=74&&f.trust>=78&&f.respect>=50)return '知己';
 if(f.close>=60&&f.trust>=68)return '挚友';
 if(f.close>=42&&f.like>=54&&f.trust>=53)return '好友';
 if(t.groupWork>=2&&f.trust>=42&&f.close<32)return '利益伙伴';
 if(f.close>=25&&f.trust>=43&&f.like>=49)return '普通朋友';
 if(f.respect>=56)return '敬佩';
 if(t.wasClose&&f.trust<45)return '疏远';
 if(!pastTag.test(t.start)&&t.meetings<3&&t.start!=='陌生人'&&t.start!=='相识')return t.start;
 return t.meetings>=3||f.close>=15?'熟人':t.meetings?'认识':'陌生人'
}
function tieStep(db,l,rows){
 const touched=new Map();
 for(const row of rows){
  const [a,b]=row;if(!who(a)||!who(b))continue;
  touched.set(bondKey(a,b),[a,b]);
  if(row[7]||l.pairStep)touched.set(bondKey(b,a),[b,a])
 }
 for(const [key,[a,b]] of touched){
  const t=db.ties.get(key)||tieInitial(a,b);db.ties.set(key,t);
  if(t.locked)continue;
  const f=projectedBond(db,a,b),g=projectedBond(db,b,a);
  const direct=rows.filter(v=>v[0]===a&&v[1]===b),row=direct[0];
  const met=row&&!l.fact43&&!['saw','heard','clarified'].includes(row[2])&&!l.tieVerdict;
  if(met)t.meetings++;
  const down=met&&direct.some(v=>v[4]<=-3||v[3]<=-3||v[10]>=4);
  const up=met&&!down&&direct.some(v=>v[4]>=2||v[3]>1||v[5]>1);
  if(met&&l.tag==='risk'&&up){t.risks++;if(a===l.b&&b===l.a&&/救|拉住|拽住|护住/.test(l.summary+' '+l.body))t.saved=true}
  if(met&&['work','alliance','pact','vote'].includes(l.ensemble)&&up){t.groupWork++;if(l.ensemble==='pact')t.pact=true}
  if(l.pairStep==='together'&&!bondLimits(a,b).has('love')){t.companion=true;t.parted=false;t.wasClose=true;t.pending=''}
  if(down){t.pressure++;t.peace=0}
  if(up){t.pressure=Math.max(0,t.pressure-1);t.peace++}
  const crisis=t.wasClose&&!t.parted&&!familyBond(initialEdge(a,b))&&down&&t.pressure>=2&&l.time-t.lastDecision>=72&&
   (f.trust<36||f.hate>=39||t.pressure>=4||l.ensemble==='breakaway');
  function part(){
   t.past=t.companion?'前任':/挚友|知己|发小|闺蜜/.test(t.label+t.start)?'昔日挚友':f.hate>50?'决裂':'旧友';
   t.companion=false;t.parted=true;t.pending='';t.lastDecision=l.time;t.peace=0;t.pact=false
  }
  if(l.tieVerdict&&l.a===a&&t.pending===l.tieCause){
   if(l.tieVerdict==='break')part();
   else {t.pressure=0;t.pending='';t.lastDecision=l.time}
  }else if(crisis&&!t.pending){
   if(l.ruptureRule==='confirm')t.pending=l.id;
   else if(l.ruptureRule!=='never')part()
  }
  if(t.parted&&up&&t.peace>=3&&f.trust>=55&&f.hate<22&&l.time-t.lastDecision>=24){
   t.parted=false;t.past='';t.pressure=0;t.peace=0
  }
  const before=t.label;
  const label=t.pending?'濒临决裂':tieKind(f,g,t);
  if(['普通朋友','好友','挚友','患难之交','知己','恋人','精神依靠'].includes(label))t.wasClose=true;
  t.label=label;
  if(label!==before)t.turns.push({l,from:before,to:label});
  const extra=[t.pact&&'秘密同盟',t.saved&&'救命恩人',t.risks>=2&&!t.parted&&'患难之交',f.respect>=55&&'敬佩',f.envy>=18&&'嫉妒',f.need>=45&&'精神依靠',t.companion&&'恋人',t.pressure>1&&'有隔阂',t.groupWork>=2&&'合作伙伴'];
  t.tags=extra.filter(v=>v&&v!==label)
 }
}
function relationState(r,a,b){
 return (r&&bondBook(r).ties.get(bondKey(a,b)))||tieInitial(a,b)
}
function tieVisible(t,solo){
 if(!solo)return t.label;
 if(['双向喜欢','暧昧','单恋'].includes(t.label)&&!t.locked)return '心动';
 return t.label
}
function tiePanel(r,a,b,solo){
 const t=relationState(r,a,b);
 const log=t.turns.slice(-10).reverse().map(x=>`<li><time>${atMinute(worldMinutes(x.l))}</time><b>${esc(x.from)} → ${esc(x.to)}</b><small>${esc(trim(x.l.title,34))}</small></li>`).join('');
 const resolve=t.pending&&!r.isPast&&!solo?btn('决定去留','decideTie','','link',bondKey(a,b),'data-room="'+esc(r.id)+'"'):'';
 return `<section class="tiePanel"><div><strong>${esc(tieVisible(t,solo))}</strong>${t.locked?I('lock',15):''}${t.tags.map(label=>'<span>'+label+'</span>').join('')}${resolve}</div>${log&&!solo?'<details><summary>关系演变 · '+t.turns.length+' 次</summary><ul>'+log+'</ul>'+(t.turns.length>10?'<small>显示最近 10 次。可在历史回顾中查看更早的记录。</small>':'')+'</details>':''}</section>`
}
function tiePending(r){
 if(!isAuthor()||r.isPast)return '';
 const list=[...bondBook(r).ties.values()].filter(t=>t.pending&&who(t.a)&&who(t.b));
 if(!list.length)return '';
 return btn('待决定 · '+list.length,'decideTie','','link tieWait',bondKey(list[0].a,list[0].b),'data-room="'+esc(r.id)+'"')
}
let pendingTie;
actions.decideTie=(id,el)=>{
 const r=w.spaces?.find(x=>x.id===el?.dataset.room);
 if(!r||!isAuthor())return;
 const t=bondBook(r).ties.get(id);if(!t?.pending)return;
 const l=r.log.find(e=>e.id===t.pending);if(!l)return;
 pauseClock(false);
 pendingTie={r,id,cause:t.pending};
 show('这段关系还要继续吗',`<div class="rootfact"><small>${esc(r.name)} · ${atMinute(worldMinutes(l))}</small><h3>${esc(getLabel(t.a))} → ${esc(getLabel(t.b))}</h3><p>${esc(l.summary)}</p></div>
 <p class="sub">经过接连的分歧，${esc(getLabel(t.a))}正考虑要不要离开。这是一个人的决定，对方无法读到这段心声。关闭窗口可稍后决定。</p>`,
 btn('结束这段关系','answerTie','','btn','break')+btn('再给一次机会','answerTie','check','btn primary','stay'))
};
actions.answerTie=verdict=>{
 if(!pendingTie||!['break','stay'].includes(verdict)||!isAuthor())return;
 const {r,id,cause}=pendingTie,t=bondBook(r).ties.get(id);if(t?.pending!==cause||!w.spaces?.includes(r))return;
 const name=getLabel(t.a),other=getLabel(t.b),breaks=verdict==='break';
 const summary=name+'独自想起了和'+other+'一起走过的那些日子。';
 const body=summary+'\n\n'+(breaks?'有些路，到这里就该分开走了。':'再等一等。下回见面，还能试着把话说开。');
 recordEncounter(r,{id:uid(),a:t.a,b:'',na:name,nb:'',time:r.time,place:r.name,weather:r.weather,manual:true,sealed:true,tag:breaks?'conflict':'calm',outcome:breaks?'cold':'warm',tieVerdict:verdict,tieCause:cause,withId:t.b,trust:0,delta:0,title:breaks?'决定告别':'留一次机会',summary,body,fact:body,moodA:breaks?'低落':'释然',moodB:''});
 pendingTie=null;save();modal.close();render();toast('已写入'+name+'的个人纪事')
};
function tieProposal(r,a,b,fa,fb,prev){
 if(!romanceAllowed(r,a.id,b.id)||bondLimits(a.id,b.id).has('love')||bondLimits(b.id,a.id).has('love')||
  Math.min(fa.love,fb.love)<42||Math.min(fa.trust,fb.trust)<55||silentRole(a)||silentRole(b)||/不恋爱|不表白|不告白|不主动|不谈恋爱/.test([a.locks,b.locks,a.intentLimit,b.intentLimit].join(''))||prev.some(e=>e.pairStep)||Math.random()>.35)return;
 const sides=[relationState(r,a.id,b.id),relationState(r,b.id,a.id)];
 if(sides.some(t=>t.locked||t.companion||t.parted||t.pending))return;
 return {tag:'bond',title:'两个人的答案',pairStep:true,start:'{A}跟着{B}走了一段路。分开前，终于问出了那句话。“如果，我是说如果……你愿意和我在一起吗？”',warm:'{B}回身，伸出了手。“我还以为，一定得我先开口呢。”\n\n这一次，他们牵着手，把走过的那段路又走了一遍。',cold:'{B}停了很久。“让我再想一想，好吗？”{A}点头，往旁边退开半步，给对方让出路来。'}
}
const pastMoments=new WeakMap();
let pastPreview;
function historyView(r){
 const n=r.log.length,idx=Math.min(n,pastMoments.get(r)??n);
 const chosen=r.log[n-idx],next=r.log[n-idx-1];
 const cutoff=chosen?worldMinutes(chosen):0;
 const log=idx?r.log.slice(n-idx):[];
 // Use only past participants and events. The live room's changing plans,
 // unresolved lines, locations, future trust values and wounds are not copied.
 const known=new Set(log.flatMap(l=>innerCast(l)));
 const ids=idx?Array.from(known).filter(who):r.cast.filter(who);
 const view={id:r.id,isPast:true,name:r.name,time:Math.floor(cutoff/60),minute:cutoff%60,cast:ids,people:ids.map(id=>makePerson(id,0)),bonds:[],log};
 for(const entry of bondBook(view).pairs.values())if(entry.trail.length){const [a,b]=entry.trail[0].row;view.bonds.push({a,b,trust:entry.values.trust})}
 pastPreview=view;
 const at=chosen?atMinute(cutoff):'初始设定';
 const whoWas=chosen?trim(chosen.title,32):next?'第一件事之前':'尚无纪事';
 const nearby=(from,to)=>Array.from({length:Math.max(0,to-from+1)},(_,i)=>from+i);
 const options=Array.from(new Set([0,...nearby(Math.max(1,idx-40),Math.min(n,idx+40)),n])).map(k=>{
  const e=r.log[n-k];return opt(String(k),e?atMinute(worldMinutes(e))+' · '+trim(e.title,25):'初始设定',String(idx))
 }).join('');
 const bar=`<section class="panel historyBar"><div><b>${at} · ${esc(whoWas)}</b><small>按照纪事回看，不会改变正在运行的空间</small></div>
 <div>${btn('','socialStep','back','iconbtn','-1','aria-label="上一幕" '+(!idx?'disabled':''))}<select aria-label="历史时刻" data-change="historyAt">${options}</select>${btn('','socialStep','next','iconbtn','1','aria-label="下一幕" '+(idx===n?'disabled':''))}</div>
 <input type="range" min="0" max="${n}" value="${idx}" step="1" aria-label="关系历史进度" data-change="historyAt"><div class="historyCaption"><small>初始</small><small>第 ${idx} / ${n} 幕</small><small>最近</small></div></section>`;
 return {view,bar}
}
changes.historyAt=e=>{const r=graphSpace();pastMoments.set(r,+e.value);graphFocus='';graphPage=0;render()};
actions.socialStep=d=>{const r=graphSpace();changes.historyAt({value:(pastMoments.get(r)??r.log.length)+Number(d)})};
function socialMatch(pair){
 const {f,g,a,b}=pair;
 if(socialView==='情感关系')return [f,g].some(v=>v.love>=15||v.need>=32||romanceTag.test(v.tie||''))||[initialEdge(a,b),initialEdge(b,a)].some(e=>romanceTag.test(e?.label||'')&&!bondLimits(e.a,e.b).has('love'));
 if(socialView==='矛盾关系')return [f,g].some(v=>v.hate>=20||v.envy>=12||v.trust<40||/竞争|决裂|宿敌|濒临|疏远|前任/.test(v.tie||''));
 return true
}
