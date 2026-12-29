'use strict';
// A room's chronological event log is the durable source. Rebuild the per-person index
// on import or reload. The same character in a second room has a separate timeline.
const remembered=new WeakMap();
const memoryKinds={pass:'私下转述',distort:'听岔了',verify:'当面求证',recur:'旧事重提',confide:'托付秘密',guard:'守住秘密',correct:'更正传言',reckon:'追问来源'};
const personalLabels={fragment:'只听见片段',direct:'亲历',witness:'目击',heard:'听说',mistaken:'听说',checked:'已核实',secret:'受托',owner:'我的秘密',public:'在场'};
const fullLabels={...personalLabels,heard:'转述',mistaken:'误传',owner:'保密人'};
const getLabel=(id,backup='曾经的同伴')=>who(id)?.name||backup;
const getDay=time=>Math.floor(time/24)+1;
const isRumor=m=>['mistaken','heard','fragment'].includes(m?.mode);
const isOriginal=m=>['direct','witness','public','owner'].includes(m?.mode);
const readableTime=(time,minute=0)=>atMinute(time*60+minute);
const endMark=s=>/[。！？”」?!…]$/.test(s)?s:s+'。';
function material(l){
 if(l.impulse||l.motive||l.manual||l.kind||!Object.hasOwn(returnScenes,l.title))return;
 const set=returnScenes[l.title],key=l.outcome||((l.delta>0||(!l.delta&&l.trust===100))?'warm':'cold');
 return set?.[key]
}
function fillNames(s,l,listener){
 return s.replace(/\{(A|B|C|R)\}/g,(_,k)=>({A:l.na,B:l.nb,C:listener||l.nc||'同行的人',R:l.place})[k])
}
function knownFact(l){
 if(l.fact43||l.house45)return l.fact;
 if(l.rp39||l.mail39)return l.body;
 if(l.ensemble||l.pairStep||l.tieVerdict||l.weave||l.yearKind||l.arc||l.motive||l.impulse)return l.fact;
 if(l.kind==='confide')return l.fact;
 const text=material(l)?.memory;
 if(text)return fillNames(text,l);
 return l.manual?endMark(l.summary.trim()):l.body.replace(/\s+/g,' ')
}
function rumorText(l){
 if(l.alternative?.trim())return endMark(l.alternative.trim());
 if(material(l))return fillNames(returnScenes[l.title].rumor,l);
 return '那天的事是'+l.na+'事先安排好的，目的就是试探'+l.nb+'。'
}
function indexRoom(r){
 let data=remembered.get(r);
 if(data&&data.size===r.log.length&&data.latest===r.log[0]?.id)return data;
 let n=r.log.length-(data?.size||0);
 if(!data||n<=0||r.log[n]?.id!==data.latest){
  data={roots:new Map(),events:new Map(),byPerson:new Map(),landmarks:[],arcs:[],rumors:new Set(),size:0};n=r.log.length
 }
 for(let i=n-1;i>=0;i--)indexEvent(data,r.log[i]);
 data.size=r.log.length;data.latest=r.log[0]?.id;remembered.set(r,data);return data
}
function indexEvent(data,l){
 const thread=l.ref&&data.roots.get(l.ref);
 const line=thread||{origin:l,holders:new Map(),events:[],secret:!!l.sealed||l.kind==='confide',resolved:new Set()};
 const root=line.origin;
 if(!thread){
  data.roots.set(l.id,line);
  if(l.arc)data.arcs.push(line);
  else if(!l.weave&&!l.fact43&&(l.manual||Math.abs(l.delta)>=4||line.secret)){line.pivotal=true;data.landmarks.push(line)}
 }else if(l.wrong&&!line.pivotal){line.pivotal=true;data.landmarks.push(line)}
 data.events.set(l.id,line);line.events.push(l);
 function add(id,mode,statement,source='',incorrect=false){
  if(!id)return;
  const item={id,mode,statement,source,incorrect,acquired:l.time,minute:l.minute||0,origin:root.id,evidence:l.id};
  line.holders.set(id,item)
 }
 if(l.fact43)factReaders43(l,add);
 else if(l.arc){
  add(l.a,'direct',l.fact);
  if(l.b)add(l.b,'direct',l.fact)
 }else if(!thread){
  const fact=knownFact(root);
  add(l.a,line.secret&&!l.mail39&&!l.rp39&&!l.pairStep&&!l.tieVerdict&&!l.yearKind&&!l.weave&&!tideTags[l.impulse]?'owner':'direct',l.rp39&&l.letter39==='private'?fact+'\n'+voice39Letter:fact);
  add(l.b,line.secret&&!l.mail39&&!l.rp39&&!l.pairStep&&!l.tieVerdict&&!l.yearKind&&!l.weave&&!tideTags[l.impulse]?'secret':'direct',fact,l.kind==='confide'?l.a:'');
  if(l.ensemble)for(const id of l.crowd.split(','))add(id,'direct',fact);
  if(!line.secret&&!l.ensemble){
   if(l.ear)add(l.ear,'fragment',l.fragment,l.a);
   if(l.c)add(l.c,'witness',fact);
   if(l.crowd)for(const id of l.crowd.split(','))if(!line.holders.has(id))add(id,'public',fact)
  }
 }else{
  if(['pass','distort'].includes(l.kind)){
   const prior=line.holders.get(l.a);
   if(prior&&!line.holders.has(l.b)&&(!line.secret||l.rumor==='leak'&&root.mayLeak&&root.b===l.a))add(l.b,l.wrong?'mistaken':'heard',l.claim,l.a,!!l.wrong)
  }
  if(l.kind==='verify'&&line.holders.has(l.a))add(l.a,'checked',knownFact(root),l.b);
  if(l.kind==='correct'&&line.holders.has(l.b))add(l.b,'checked',knownFact(root),l.a);
  if(l.kind==='reckon')line.resolved.add(l.a)
 }
 if(l.wrong)data.rumors.add(line);
 if(l.wasWrong&&![...line.holders.values()].some(v=>v.incorrect))data.rumors.delete(line);
 // Snapshot each participant's version at this hour. Later corrections never
 // alter past diary entries or give an uninvolved actor someone else's knowledge.
 const ids=new Set([l.a,l.b,l.c,l.ear,...(l.crowd||'').split(',')]);
 for(const id of ids){
  if(!id||!line.holders.has(id))continue;
  const mind=data.byPerson.get(id)||{history:[],known:new Map()};
  const seen=line.holders.get(id);
  mind.known.set(root.id,seen);
  mind.history.push({event:l,seen,origin:root,role:l.a===id?'a':l.b===id?'b':'witness'});
  data.byPerson.set(id,mind)
 }
}
const mindOf=(r,id)=>indexRoom(r).byPerson.get(id)||{known:new Map(),history:[]};
const incident=(r,id)=>indexRoom(r).events.get(id);
const wasThere=(r,id,root)=>mindOf(r,id).known.get(root);
function memoryOptions(r,line){
 if(line.origin.fact43)return [];
 if(line.origin.mail39||line.origin.rp39&&line.secret)return [];
 if(line.origin.tieVerdict||line.origin.pairStep||line.origin.ensemble&&line.secret||tideTags[line.origin.impulse]||line.origin.weave||line.origin.arc||line.origin.yearKind&&line.secret)return [];
 const pairs=[],members=r.cast.filter(who),o=line.origin,h=line.holders;
 const present=id=>members.includes(id);
 const pair=(kind,a,b)=>{if(a!==b&&present(a)&&present(b)&&canMeet(r,a,b))pairs.push({kind,a,b,ref:o.id})};
 const sources=members.filter(id=>h.has(id)),unaware=members.filter(id=>!h.has(id));
 if(line.secret){
  const leaked=line.events.some(e=>e.rumor==='leak');
  if(!leaked&&!line.events.some(e=>e.kind==='guard'))pair('guard',o.b,o.a);
  if(!leaked&&o.mayLeak&&o.kind==='confide'&&whisperLimits(r)&&who(o.b)&&canDivulge(who(o.b)))
   for(const x of unaware)pair('pass',o.b,x);
  return pairs
 }
 if(!line.events.some(e=>e.kind==='recur'))pair('recur',o.a,o.b);
 for(const id of sources){
  const k=h.get(id);
  if(whisperLimits(r))for(const outsider of unaware){
   pair('pass',id,outsider);
   if(isOriginal(k))pair('distort',id,outsider)
  }
  if(isRumor(k))for(const witness of sources){
   if(isOriginal(h.get(witness)))pair('verify',id,witness)
  }
  if(k.mode==='checked'){
   for(const hearer of sources)if(isRumor(h.get(hearer)))pair('correct',id,hearer);
   const last=line.events.find(e=>(e.kind==='verify'&&e.a===id)||(e.kind==='correct'&&e.b===id));
   if(last?.wasWrong&&!line.resolved.has(id)&&present(last.fromId)&&!isRumor(h.get(last.fromId)))pair('reckon',id,last.fromId)
  }
 }
 return pairs
}
function nextMemory(r){
 const db=indexRoom(r),recent=r.log[0];
 if(!recent)return null;
 const streak=r.log.slice(0,3).filter(l=>l.ref).length;
 const forced=!recent.fact43&&!recent.arc&&!recent.ref&&(r.log.length===1||recent.manual||recent.kind==='confide');
 const hot=recent.kind==='distort';
 if(!forced&&Math.random()>Math.min(.87,(hot?.72:streak===3?.12:streak===2?.27:.54)*(r.activity==='quiet'?.77:r.activity==='busy'?1.18:1)))return null;
 const threads=[...new Set(r.log.slice(0,55).map(l=>db.events.get(l.id)))];
 // A long-ago intervention or unresolved report may surface again.
 if(!forced&&db.landmarks.length&&r.log.length>55){
  const old=db.landmarks,offset=Math.floor(Math.random()*old.length);
  for(let i=0;i<Math.min(8,old.length);i++){
   const prior=old[(i+offset)%old.length];
   if(!threads.includes(prior))threads.push(prior)
  }
 }
 let scored=[];
 for(const line of threads){
  const o=line.origin,last=line.events.at(-1);
  if(o.arc||(forced&&o!==recent)||(!hot&&recent.ref===o.id&&last.kind!=='verify')||line.events.length>=8)continue;
  const age=r.time-o.time;
  let options=memoryOptions(r,line);
  const shortlist=options.filter(m=>{
   if(m.kind==='pass'||m.kind==='distort'){
    if(m.kind==='distort'&&m.a!==o.a&&m.a!==o.b)return false;
    if(line.secret&&(Math.random()>.085*whisperLimits(r)||trustOf(r,o.b,o.a)>55))return false;
    if(m.kind==='pass'&&silentRole(who(m.a)))return false;
    if(whisperLimits(r)<1&&Math.random()>whisperLimits(r))return false
   }
   return true
  });
  if(!shortlist.length)continue;
  let rank=(forced||recent.id===last.id?3:1)*(1+Math.abs(o.delta)/6)/(1+age/15);
  if(line.pivotal&&age>55)rank=Math.max(rank,o.manual ? .65 : .28);
  if(line.holders.size>2&&[...line.holders.values()].some(v=>v.incorrect))rank*=2.3;
  scored.push({line,shortlist,rank})
 }
 if(!scored.length)return null;
 const {line,shortlist}=weighted(scored,s=>s.rank);
 const groups=[...new Set(shortlist.map(m=>m.kind))];
 const k=weighted(groups,t=>({recur:5,pass:5*whisperLimits(r),distort:(r.style==='温馨日常'?1:4)*whisperLimits(r),verify:hot?10:7,correct:5,guard:4,reckon:5})[t]);
 return weighted(shortlist.filter(m=>m.kind===k),m=>{
  const {traits}=psyche(r,m.a),social=traits[0],impulse=traits[2],direct=traits[3];
  let trust=trustOf(r,m.a,m.b),need=1+Math.min(12,r.time-getPerson(r,m.a).last)/4;
  if(k==='verify')return whisperChance(r,k,m,need)*(120-impulse+direct)*(.65+trust/100)*(1.5-traits[7]/110);
  if(k==='distort')return need*(impulse+25)*(120-trustOf(r,m.b,m.a));
  return need*(.5+social/100)*(30+trust)*(.65+traits[8]/140)
 })
}
function privateEvent(r,owner,listener,note,allowLeak=false){
 const a=who(owner),b=who(listener);
 if(!canMeet(r,owner,listener)||!a||!b||owner===listener||!r.cast.includes(owner)||!r.cast.includes(listener)||!note?.trim())return;
 const fact=endMark(note.trim());
 const summary=a.name+'等到四周安静下来，才把一直藏在心里的话告诉了'+b.name+'。';
 const closing=allowLeak?'“'+fact+'”\n\n'+nameTurn(b)+'。“我会小心。可要是有人问起，我怕自己藏不住。”':'“'+fact+'”\n\n'+nameTurn(b)+'。“你愿意亲口告诉我，我就替你收好。哪天你想说了，让我陪你去。”';
 return appendBranch(r,{...(allowLeak?{mayLeak:true}:{}),kind:'confide',title:'只说给你听',a:owner,b:listener,summary,closing,tag:'bond',fact,sealed:true,manual:true},4,'释然','郑重')
}
function appendBranch(r,fields,drift,feelingA,feelingB){
 const {a,b,summary,closing,...meta}=fields;
 const [from,to]=meta.kind==='distort'?[b,a]:[a,b];
 const before=trustOf(r,from,to),trust=trustAfter(r,from,to,drift,['confide','guard'].includes(meta.kind));
 spendEncounter(r,[a,b]);
 for(const p of r.people){
  if(!r.cast.includes(p.id))continue;
  if(p.id===a||p.id===b){p.energy=maxMin(p.energy-4);p.last=r.time;p.mood=p.id===a?feelingA:feelingB}
  else p.energy=maxMin(p.energy+4)
 }
 setTrust(r,from,to,trust);
 const l={id:uid(),time:r.time,place:r.name,weather:r.weather,a,b,na:who(a).name,nb:who(b).name,summary,body:summary+'\n\n'+closing,delta:trust-before,trust,moodA:feelingA,moodB:feelingB,...meta};
 return recordEncounter(r,l)
}
function enactMemory(r,request,directed=false){
 if(!request)return;
 const {a,b,kind,ref}=request;
 const line=incident(r,ref);
 if(!line||!memoryOptions(r,line).some(t=>t.a===a&&t.b===b&&t.kind===kind))return;
 const o=line.origin,k=line.holders.get(a),h=line.holders.get(b),x=who(a),y=who(b),n=x.name,m=y.name;
 const event={a,b,kind,ref:o.id,tag:o.tag||'bond',title:memoryKinds[kind],manual:directed,cause:k.evidence};
 const create=(intro,res,drift,pa,pb)=>appendBranch(r,{...event,summary:intro,closing:res},drift,pa,pb);
 const old=getDay(o.time)===getDay(eventHour(r))?'先前':'那天';
 const found=material(o);
 const trusting=trustOf(r,a,b)>=50;
 const source=getLabel(k.source,'那个人');
 
 const flavor=trustOf(r,a,b)>65||x.traits[3]>60;
 if(kind==='guard'){
  if(r.cast.length===2||(r.map&&onSite(r,getPerson(r,a).at).length===2)){event.letter=true;return create(n+'写了几行字，忽然把手掌覆在纸上。'+m+'的视线落在那张纸上，又很快移开。',
   '“那件事……”\n\n“放心，给旁人的信里，连你的名字都没有。”'+n+'把纸折好，递到'+m+'面前。“只写了今天有人愿意相信我。”',3,'坚定','安心')}
  return create(n+'刚提到'+m+'，近旁就有人好奇地凑了过来。话已到了嘴边，'+n+'忽然换了个话题。',
  '“刚才怎么不说了？”等脚步声远去，'+m+'才问。\n\n“那是你交给我保管的。”'+n+'说，“什么时候打开，你自己决定。”',3,'坚定','安心')
 }
 if(kind==='recur'){
  const positive=o.outcome?o.outcome==='warm':o.delta>=0;
  const line1=found?fillNames(found.reply,{...o,na:n,nb:m}):o.manual?('上次的情形，'+n+'还记得清清楚楚。'+trim(k.statement,200)+'\n\n'+(positive?'“上回你肯陪我，这回该我先走一步。”'+m+'走到前面，朝身后招了招手。':'“这回你说完之前，我不会再抢着做决定。”'+m+'停住脚步，静静等着下文。')):
    '“'+trim(clean(personWords(k.statement,o,a,b)),96)+'。还记得吗？”'+n+'突然问。\n\n'+(positive?'“记得。上回你肯陪我，这回该我先走一步。”'+m+'挪开挡路的椅子。':'“记得。”'+m+'没有躲开这次对视，“你说完之前，我不会再抢着做决定。”');
  event.title=trim(o.title,12)+' · 余波';event.cause=o.id;
  return create(n+'和'+m+'又碰了面。'+(positive?'这一次，先认出对方的是'+n+'。':'两人都记得'+old+'的不愉快，谁也没有马上开口。'),line1,positive?3:(trusting?2:-2),positive?'愉快':trusting?'释然':'迟疑',positive?'亲近':'沉思')
 }
 if(kind==='pass'||kind==='distort')return newWhisper(r,line,event,k,request.style,directed,create);
 if(kind==='verify'||kind==='correct'){
  const seeker=kind==='verify'?x:y,witness=kind==='verify'?y:x,past=kind==='verify'?k:h;
  const u=seeker.name,v=witness.name;
  Object.assign(event,{wasWrong:past.incorrect,fromId:past.source,cause:past.evidence,title:past.incorrect?'那句话传错了':'当面问个明白'});
  if(kind==='correct'){
   event.title=past.incorrect?'把错话收回来':'给你一个准信';
   const personal=past.source===a;
   const call=personal?(past.incorrect?'“上次我跟你说的那件事，先别信。我刚去问过，是我弄错了。”':'“上次那件事，我去问过了。你可以放心了。”'):'“关于那件事，我刚去核实了。你想听听事情的原委吗？”';
   const respond=past.incorrect?'“幸好你告诉我了。”'+u+'有些后怕，把准备递出去的字条撕成了碎片。':'“谢谢你特地跑一趟。”'+u+'这才放下心来。';
   return create(v+'特意绕了段路，在拐角找到了'+u+'。'+call,v+'把核实的经过细细讲了一遍。'+trim(knownFact(o),280)+'\n\n'+respond,past.incorrect?4:2,'郑重','释然')
  }
  const intro=u+'终于拦住了'+v+'。“我听说，'+trim(clean(personWords(past.statement,o,seeker.id,witness.id)),115)+'。真是这样吗？”';
  const evidence=past.mode==='fragment'?'“那只是一小段，得从开头讲起。”'+v+'把事情的前因后果讲了一遍。'+trim(knownFact(o),280):o.manual?'“'+(past.incorrect?'不是这样。你先听我说完。':'没错，和我记得的一样。')+'”'+v+'把事情从头到尾讲了一遍。'+trim(knownFact(o),280):'“'+(past.incorrect?'有个地方弄反了。':'没错。')+trim(personWords(knownFact(o),o,witness.id,seeker.id),240)+'”';
  const next=found&&b===o.a?fillNames(found.follow,{...o,na:v,nb:getLabel(o.b,o.nb)},u):
    u+(past.incorrect?'半天没说话，最后把记在纸上的那一行划掉，重新写了一遍。':'长舒了一口气。想了这么久的事，终于有了个准信。');
  return create(intro,evidence+'\n\n'+next,past.incorrect?4:2,'释然','平静')
 }
 if(kind==='reckon'){
  const heardBehind=line.events.some(e=>e.kind==='distort'&&e.a===b&&e.b===a);
  if(heardBehind){event.misheard=true;return create(n+'有些局促地叫住了'+m+'。“那天我在门外，只听见半句就当真了。”',m+'怔了片刻。“下回就敲门吧。站在外面怎么听得清呢？”',2,'惭愧','理解')}
  return create(n+'想起从'+m+'那里听来的话，终于决定把疑问说清楚。“我去核实过了。'+trim(k.statement,130)+'”',
   (flavor?'“下回没听清，先别急着往外传。”':'“我差点就当了真。”')+nameTurn(y)+'。“是我说得不够清楚。下次我会先问一遍。”',-3,'戒备','愧疚')
 }
}
function scheduleMemory(r){
 const request=nextMemory(r);
 return request&&enactMemory(r,request)
}
// The actor's reading contains only their own sensory evidence, never the
// narrator's verdict about a rumor or the private reaction of someone else.
function personWords(s,root,speaker,listener=''){
 if(!s||root.na===root.nb)return s;
 const names=[[root.a,root.na],[root.b,root.nb]].filter(([,name])=>name&&name.length>=2).sort((x,y)=>y[1].length-x[1].length);
 if(!names.length)return s;
 const replacements=new Map(names.map(([id,name])=>[name,speaker===id?'我':listener===id?'你':name]));
 let out='';
 for(let i=0;i<s.length;){
  const match=names.find(([,name])=>s.startsWith(name,i));
  if(match){out+=replacements.get(match[1]);i+=match[1].length}
  else out+=s[i++]
 }
 if([root.a,root.b].includes(speaker))out=out.replace(/两人(?=一起|从|各自|分|都|互相|一同|又|合力|把|将|才|轮流|各|只|约)/g,'我们');
 return out
}
function personalVersion(row,id){
 const {event:l,seen:k,role,origin}=row;
 if(l.fact43)return ownFact43(row);
 if(l.rp39||l.mail39)return {title:l.title,body:k.statement,mode:l.mail39?'通讯':l.sealed?'私下交谈':'在场',mood:'',time:l.time};
 if(l.arc)return planPersonal(l,id);
 if(l.ear===id&&k.mode==='fragment')return {title:'只听清了半句',body:k.statement,mode:'听见片段',mood:'疑惑',time:l.time};
 const own=role==='a',other=own?l.nb:l.na;
 let title=l.title,body='',mode=personalLabels[k.mode],mood=own?l.moodA:role==='b'?l.moodB:l.moodC;
 if(l.ensemble)return {title,body:k.statement+'\n'+ensembleVoice(l,id),mode,mood:l.inner?.find(row=>row.id===id)?.feeling||mood||'',time:l.time};
 if(l.tieVerdict||l.pairStep||l.weave||l.yearKind)return {title,body:personWords(k.statement,l,id),mode,mood:mood||'',time:l.time};
 switch(l.kind){
  case 'distort':
   title=own?'没说完的话':'半句话';
   body=own?'说到一半，门被风吹上了。我想起了这件事。'+k.statement:'我在门外听见'+l.na+'说了几句话。我的猜想是，'+k.statement+'还得找人确认。';break;
  case 'pass':
   title=own?'一次私谈':'听来的消息';
   if(l.rumor){body=own?(l.rumor==='lie'?'我编了一套说辞。':l.rumor==='leak'?'我把受托保守的事告诉了'+other+'。':'我把记得的经过讲给了'+other+'。')+l.claim:other+'告诉我，'+k.statement+'\n'+whisperBelief(l);break}
   body=own?'我把自己知道的那一部分告诉了'+other+'。'+(origin.manual?k.statement:personWords(k.statement,origin,id)):other+'告诉我，'+k.statement+'我没有亲眼见过。';break;
  case 'verify':case 'correct':
   title=own===(l.kind==='verify')?(l.wasWrong?'我先前弄错了':'终于核实了'):'把话说清';
   body=own===(l.kind==='verify')?'我和'+other+'核对了细节。'+k.statement:'我向'+other+'讲清了这件事。'+(origin.manual?k.statement:personWords(k.statement,origin,id));break;
  case 'confide':body=(own?'我把这件事托付给了':'把秘密交给我的人是')+other+'。'+k.statement;break;
  case 'guard':if(l.letter){body=own?'我写了一封信。只说起有人愿意相信我，连'+other+'的名字都没写。':other+'把写好的信递给我看。上面没有我的名字，也没有我的秘密。';break}body=own?'有人想追问，我换了个话题。我答应过要替'+other+'保密。':other+'替我守住了那个秘密。我终于放心了。';break;
  case 'reckon':if(l.misheard){body=own?'我承认自己只听见了半句话。'+other+'愿意原谅我。':other+'告诉我，那天在门外听岔了。我们把误会说开了。';break}body=own?'我去问了'+other+'，那句话究竟是怎么传出来的。':other+'来问我消息的来源。我决定以后说话再谨慎些。';break;
  case 'recur':body='再遇'+other+'时，我又想起了那件事。'+personWords(k.statement,origin,id)+'\n'+personWords(l.body.slice(l.summary.length).trim(),l,id);break;
  default:
   if(role==='witness')body=(l.c===id?'我正巧赶上了。':'当时我也在场。')+k.statement;
   else body=origin.manual?'我把当时的经过记了下来。'+k.statement:personWords(k.statement,origin,id);
 }
 const aside=visibleBondNote(l,id);if(aside)body+='\n'+aside;
 return {title,body,mode,mood:mood||'',time:l.time}
}
function diaryPage(r,id,day){
 const c=who(id);const rows=mindOf(r,id).history.filter(row=>getDay(row.event.time)===Number(day));
 if(!rows.length)return '';
 const quiet=c.traits[0]<40||/内向|冷静|寡言|害羞/.test(c.personality);
 const heads=quiet?['有些话当时没说出口，在这里倒可以慢慢写。','只记几件我想留住的事。','把白天的事从头理了一遍。']:c.traits[2]>65?['今天的事得趁热写下来，免得明天又记岔了。','今天过得真快！先把这几件事写下再说。','明明才翻开这一页，笔尖就要追不上我的思绪了。']:['翻到新的一页，想把今天慢慢理一理。','把时间记得准一点，回头也好看个明白。','有些细节，过一阵子也许会忘。'];
 const head=heads[(Number(day)-1)%heads.length];
 const selected=new Set();
 const pieces=rows.map((row,i)=>{
  const l=row.event,entry=personalVersion(row,id);
  let change='';
  if(!l.kind&&l.a===id&&!visibleBondNote(l,id)&&Math.abs(l.delta)>=3&&!selected.has(l.nb)){
   selected.add(l.nb);
   const close=quiet?['有'+l.nb+'在，好像可以不用时刻绷紧了。','比起把感谢说出来，还是下次替'+l.nb+'多做一点吧。']:['跟'+l.nb+'搭档，果然有意思。','下次再碰上这样的事，我还想找'+l.nb+'。'];
   const far=quiet?['我没说什么，心里却还是有些不舒服。','明天见到'+l.nb+'，大概还会有些尴尬。']:['下回见到'+l.nb+'，我一定得把话说清楚。','当时我真想追过去问个明白。'];
   if(selected.size<=2)change=(l.delta>0?close:far)[(selected.size-1)%2]
  }
  const time=atMinute(worldMinutes(l)).slice(-5)+'　';
  const reflection=l.inner?.find(o=>o.id===id);
  if(reflection)change=reflection.thought;
  return time+entry.body+(change?'\n'+change:'')
 });
 return [head,...pieces].join('\n\n')
}
