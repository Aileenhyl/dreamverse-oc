'use strict';
// Only seats that can be named openly participate. A seat is an OC in one
// specific capacity, so an OC can have several seats but never meet themself.
function councilSeats45(r,members=r.cast,manual=false){
 const allowed=new Set(members),places=new Map(),player=player39(r);
 for(const f of houses45()){
  if(!manual&&f.auto===false)continue;
  for(const m of roster45(f,r)){
   const id=m.id;
   if(m.hidden||id===player||!allowed.has(id)||!here(r,id)||!canJoin(r,id))continue;
   const p=getPerson(r,id),site=siteFor(r,id);
   if(p.to||p.asleep||r.map&&!site)continue;
   const key=site?.id||'';
   if(!places.has(key))places.set(key,{id:key,name:site?.name||r.sceneName||r.name,seats:[]});
   places.get(key).seats.push({f,m,id,lead:esLegal('vote',id,'A')})
  }
 }
 return [...places.values()].filter(g=>new Set(g.seats.map(s=>s.id)).size>1&&g.seats.some(x=>x.lead))
}

// The two endings turn on the participants' response. Faction and personal
// gains can point in opposite directions, especially when an OC stands up
// for a friend, questions an order or refuses a favour.
const councilBook45={
 joint:{
  title:'两行署名',label:'共同提案',side:'across',tag:'bond',bias:3,
  open:'两边都在等一份能交回去的答复。纸上已经改了四遍，只有署名处一直空着。',
  ask:'把两边能做的事分开写，谁答应了哪一条，谁就在那一条下面签字。',yes:'给我留一行。万一出了岔子，别让你一个人解释。',no:'这一栏写的是所有人。我只能签我自己的名字。',
  good:'第二个名字挨着第一个落了下来。墨还没干，两人已经开始商量先去找谁。',
  bad:'两人将各自能担保的几条抄走，留下那张未能联署的原稿。',
  gain:[11,4,3,4],loss:[-6,-2,1,-2]
 },
 dispatch:{
  title:'迟到的回执',label:'交接求援',side:'across',tag:'care',bias:10,
  open:'一封求援信已经递出去两天了。直到此刻，信尾那张该被撕下的回执还连在原处。',
  ask:'我们没有等到回音。你能替我把这封信送到肯接手的人手里吗？',yes:'现在就走。这张纸咱们各留一半，回来对得上，你就知道是谁收的。',no:'我可以给你指路，接不接这件事，得由收信的人自己答应。',
  good:'回执终于沿着折痕分成两半。两人各留一半，约好凭纸上的缺口认人。',
  bad:'回执没有撕下。接头的地点写在背面，这趟路仍得由求援的一方去走。',
  gain:[9,3,4,4],loss:[-4,-2,0,-1]
 },
 hearing:{
  title:'唯一的旁听席',label:'私交与立场',side:'across',tag:'conflict',bias:-4,
  open:'议事只剩一个旁听席。按两边原来的规矩，谁带来证词，谁就有资格坐下。偏偏今天来的是个空着手的人。',
  ask:'我愿意替你申请一次例外。进去以后，你肯把亲眼看见的经过当面说清吗？',yes:'我会把经过从头说起。你替我争来的这个位置，我不会拿来堵你的嘴。',no:'今天就算进了门，往后有人问起，你要怎么交代？',
  good:'申请书上多了一位担保人。这回两人站在了一边，破例的缘由却得由提出申请的人回去解释。',
  bad:'那把椅子一直空到了散会。两人照旧按规矩办事，谁也没再提起这次通融。',
  gain:[5,-5,2,6],loss:[-7,3,2,-3]
 },
 evidence:{
  title:'两份底稿',label:'争议调解',side:'across',tag:'conflict',bias:-7,
  open:'两份记录摊在一处。事发的时辰只差了一刻，先失约的一方却完全颠倒了。',
  ask:'都别急着认错。把两份底稿挨着放，看看中间漏记了谁。',yes:'这道折痕底下有一行小字。过来，你也看一眼。',no:'我只带了副本。原件拿来之前，我不会认下这笔账。',
  good:'两人逐条核过，把最有争议的那一刻圈了出来，一同签下了暂缓追责的说明。',
  bad:'两份记录又分开收好。关于谁先失约，双方保留了各自的说法。',
  gain:[12,3,2,4],loss:[-10,-1,-3,-4]
 },
 rescue:{
  title:'门后的第三声',label:'临危援手',side:'either',tag:'risk',bias:12,
  open:'一扇变形的门后传来微弱的敲击声。第三声落下，门缝里滚出一截断了的木栓。',
  ask:'我来托住门。听到里面再敲一下，你就把横闩往外抽。',yes:'好。你要是撑不住，一定先叫我。',no:'直接抽会压到里面的人。先把下面垫稳，我再动。',
  good:'门终于让出一道缝。被困的人刚钻出来，两人几乎同时松手，靠着墙坐到了地上。',
  bad:'两番尝试都没能拉开门。等到援手赶来才救出人，两人对当时该怎么做仍存着分歧。',
  gain:[14,4,5,6],loss:[-5,-4,-2,-3]
 },
 watch:{
  title:'空下的一班',label:'分担职责',side:'within',tag:'care',bias:7,
  open:'值守表最后一格被水洇透，连原来写的是谁的名字都看不清了。',
  ask:'这一班我先顶上。能不能替我守后半夜？',yes:'你到时候直接去睡。灯留着，我一来就能找到地方。',no:'后半夜我也有事。把空缺报上去吧，别每次都自己扛。',
  good:'两人在模糊的笔迹旁画了一道分界线，一人认下半班。',
  bad:'空缺被照实报了上去。直到名单收走，值守表上也没能补出第二个名字。',
  gain:[0,6,4,4],loss:[0,-4,-1,-2]
 },
 credit:{
  title:'漏掉的名字',label:'内部议事',side:'within',tag:'bond',bias:2,
  open:'事情办完了，送来核对的名册却漏掉了一位一直在帮忙的同伴。',
  ask:'我记得那天是谁留下来收拾残局的。把名字补上，你愿意一起作证吗？',yes:'我也记得。那天最后熄灯的人就是我。',no:'我到的时候，东西都收好了。让我先找当天的记录。',
  good:'两份证词各写了半页。名册重新送去核对，漏掉的名字也有了位置。',
  bad:'两人只好把空白处折起来做个记号。没找到第二份凭据前，这个名字依旧没能写上去。',
  gain:[0,4,5,3],loss:[0,-5,-2,-2]
 },
 dissent:{
  title:'留下一页异议',label:'质疑决定',side:'within',tag:'conflict',bias:-5,
  open:'表决已经结束，留下的记录里却只有一句“全体同意”。有人在散会前举过手。',
  ask:'我想把那句反对的话留在记录里。下回出了问题，至少还有人知道原因。',yes:'那就把我的名字也写上。那时我坐在第一排，听得很清楚。',no:'我不同意现在改记录。重新召集所有人，把这件事再议一次。',
  good:'反对意见被单独誊在最后一页，两人都在旁边签了名。',
  bad:'记录照原样封存了。两人各写了一份说明，等着下一次开会再谈。',
  gain:[0,3,4,5],loss:[0,-7,-3,-4]
 }
};
// Alternate the scene under each choice without storing a separate counter.
// A rewind therefore only sees variants that actually happened on this line.
const councilVariants45={
 joint:['放在中间的钥匙','一间空屋，两边都想借去安顿暂时无处落脚的人。屋主只留下一把钥匙。',
  '屋里有两张长凳，挪到两头就是两个铺位。钥匙交给住进去的人保管，行吗？','我来找被褥。门口那两只箱子我也带走。','隔壁连水都没通，先去问问要住进去的人吧。',
  '临时住处认领了两份行李。那把钥匙绕了一圈，终于回到了住客手里。','屋子暂时锁了回去。两人各自回去问了一遍，谁也没能先定下来。'],
 dispatch:['被风揭走的告示','寻人告示只剩一角。墙根下积着一摊水，纸上的字早已化开。',
  '我手上还有一份。你们那边人多，能不能找人到路口去认一认？','那人戴的是这顶帽子？我带一份画像过去，省得认错。','我替你把这张贴好。路口那边今天真的抽不开人。',
  '两人分头去守路口，临走前用一块薄木片压好了最后一张告示。','新告示贴好了。路口的值守名单上，依旧只有提出请求的人。'],
 hearing:['一夜的通行证','通行证上少了一枚印记。补齐手续至少要两天，最后一趟车今晚就走。',
  '我可以申请临时放行。要是查起来，你能跟我一起把这件事说清楚吗？','当然。回去受问的时候，我跟你一道去。','你见过他们追查的样子。别替我担这一笔。',
  '两人一同递了临时申请。车票暂时保住了，担保人还要回去解释破例的缘由。','车票在末班车出发前退了回去。临时申请没递出去，双方各自守着旧规矩。'],
 evidence:['印章上的缺口','两边收到的通知一字不差，落款却不一样。其中一枚印章边缘缺了小小一块。',
  '借我一盏灯。把两张纸叠着照，看哪一个印记是后来补的。','要查就一起查。你看这儿，缺口下面还有一层红。','通知先由各自的人带回去。下次把掌印的人也叫上。',
  '两张通知上的印泥确实盖了两遍。两人商定先核对原件，再追究责任。','两张通知被分开带走。关于谁改过落款，双方依旧各执一词。'],
 rescue:['险些坠下的灯','吊灯的绳结松了，灯下还有人没察觉。剩下的那截绳子正慢慢往下滑。',
  '我抓住绳子。你去让底下的人散开，快！','把绳子往我这边递一点。我能拉到柱子后面去。','拉不住了，先让开！',
  '最后一个人刚走开，灯便缓缓落在地上。两人掌心都勒出了一道浅红的印子。','灯砸在空地上，所幸人都躲开了。两人各自去收拾碎片，好一阵没说话。'],
 watch:['一摞没拆的信','负责回信的人病了，信件积了三天。最上面的一封急得连落款都忘了写。',
  '总不能让人白等。你替我分出要紧的几封，其他的我慢慢回。','这摞归我。你把那几封字迹不清的先读给我听。','有些事我们两个答不了。先找个能作主的人来吧。',
  '两摞信渐渐矮了下去。最后一封回信封口时，两人才想起来桌角还放着没动过的饭。','两人只寄出了一张收到来信的回执，余下的信件依旧摞在原处。'],
 credit:['一张旧收条','公账快要合上了，夹页里却滑出一张旧收条。上面记着有人替大家垫过钱。',
  '这笔钱一直没还。我记得当时是谁付的，你能帮我核一遍吗？','有一封信也提过这笔钱。我去取来，咱们一起认字迹。','我只记得数目，谁经手的得再问问。',
  '两人把收条和旧信放在一起，认出了垫钱的人，将这笔欠款补进账本。','收条重新夹进了账本。两人暂时没能确认是谁垫的钱。'],
 dissent:['被划掉的路线','新路线已经定下了。旧图上有一段小路被人重重划掉，旁边还住着几户人家。',
  '我想再提一次这条路。咱们省下这半天，他们得多走多远？','把这几户的位置标上。下回开会，我陪你一起提。','我怕他们还是不同意。先各自去问一遍住在那里的人吧。',
  '旧图被重新摊平。两人在提议保留小路的纸上签了名，约好下次一起出席。','路线暂时维持原样。两人收起旧图，决定各自去听听住户的意见。']
};
function councilScript45(r,k){
 const base=councilBook45[k],[title,open,ask,yes,no,good,bad]=councilVariants45[k];
 const last=r.log.slice(0,160).find(l=>l.house45&&(l.title===base.title||l.title===title));
 return last?.title===base.title?{...base,title,open,ask,yes,no,good,bad}:base
}
function councilTypes45(r,x,y){
 const same=x.f.id===y.f.id,conflict=r.conflict!=='off'&&heartConflict(r);
 return Object.keys(councilBook45).filter(k=>{
  const story=councilBook45[k];
  if(story.side==='within'&&!same||story.side==='across'&&same)return false;
  if(story.tag==='conflict'&&!conflict)return false;
  if(k==='joint'&&r.alliances===false)return false;
  const rule=story.tag==='conflict'?'sides':k==='joint'?'alliance':k==='rescue'?'venture':'vote';
  if(!esLegal(rule,x.id,'A')||!esLegal(rule,y.id,'Y'))return false;
  if(k==='hearing'&&/不破例|不徇私|不偏袒|不违[^，。]{0,4}规|公事公办|铁面无私/.test([who(x.id).locks,who(x.id).intentLimit].join('')))return false;
  return true
 })
}
function councilPast45(r,x,y){
 // Recall only meetings shared by this pair in these two capacities.
 const other=x.f===y.f?'':y.f.id;
 return r.log.find(l=>l.house45&&(
  l.a===x.id&&l.b===y.id&&l.house45===x.f.id&&l.other45===other||
  l.a===y.id&&l.b===x.id&&l.house45===y.f.id&&l.other45===(other?x.f.id:'')
 ))
}
function councilContext45(r,x,y){
 const same=x.f===y.f,old=councilPast45(r,x,y),pact=same?null:pact45(x.f.id,y.f.id,r);
 const a=who(x.id),b=who(y.id),trust=trustOf(r,x.id,y.id),back=trustOf(r,y.id,x.id);
 const ta=psyche(r,x.id).traits,tb=psyche(r,y.id).traits;
 const goal=String(x.f.goal||'').trim(),other=String(y.f.goal||'').trim();
 return {x,y,same,a,b,old,trust,back,ta,tb,pact,goal,other,score:pact?.score||0}
}
function councilChoose45(r,ctx,keys){
 const {x,y,trust,back,goal,other,score,old}=ctx;
 const recent=new Set(r.log.slice(0,35).filter(l=>l.house45).slice(0,4).map(l=>l.title));
 const fresh=keys.filter(k=>!recent.has(councilBook45[k].title)&&!recent.has(councilVariants45[k][0]));
 return weighted(fresh.length?fresh:keys,k=>{
  const story=councilBook45[k];
  let weight=styles[r.style][tagList.indexOf(story.tag)]||1;
  if(story.tag==='conflict')weight*=({low:.32,high:1.9}[r.conflict]||1)*(r.drama==='intense'?1.8:r.drama==='calm'?.3:1);
  if(k==='hearing'&&score<0&&trust+back>120)weight*=4;
  if(k==='evidence'&&score<0)weight*=2.5;
  if(k==='joint'&&score>=20)weight*=2;
  if(k==='dissent'&&(x.m.loyalty<40||y.m.loyalty<40))weight*=3;
  if(k==='watch'&&[19,20,21,22,23].includes(r.time%24))weight*=2;
  if(k==='rescue'&&(/救|保护|守护|平安|帮助|援/.test(goal+other)||['雷暴','大风'].includes(r.weather)))weight*=2;
  if((k==='joint'||k==='credit')&&/联合|合作|团结|重建|共建|和解/.test(goal+other))weight*=2;
  return old&&(old.title===story.title||old.title===councilVariants45[k][0])?weight*.1:weight
 })
}
function councilResult45(r,k,ctx){
 const {x,y,same,trust,back,ta,tb,score,goal,other,old}=ctx;
 const story=councilBook45[k],loyal=(x.m.loyalty+y.m.loyalty)/2;
 const personal=(trust-50)*.29+(back-50)*.37;
 // Deep commitment reinforces both cooperative and hostile policy. Friends
 // can still reach an agreement when their respective groups are estranged.
 const allegiance=same?(loyal-50)*.36:score*(.10+loyal*.0028);
 const character=(ta[10]+tb[10]-100)*.085+(ta[6]+tb[6]-100)*.05-(ta[11]+tb[11]-100)*.08;
 const experience=old?(old.outcome==='warm'?8:-7):0;
 const overlap=goal&&goal===other&&!same?8:0;
 const consideration=k==='hearing'?(trust-x.m.loyalty)*.2
  :k==='rescue'?(ta[2]+tb[2]-100)*.12:k==='evidence'?(ta[1]+tb[1]-100)*.10:0;
 const chance=maxMin(56+story.bias+personal+allegiance+character+experience+overlap+consideration,5,95);
 return Math.random()*100<chance
}
function councilWords45(ctx,story,warm,premise){
 const {x,y,a,b,same,goal,other,old,ta,tb,score,trust}=ctx;
 const start=same?`${x.f.name}的${a.name}和${b.name}留了下来。`:`${a.name}代表${x.f.name}，与${y.f.name}的${b.name}碰了面。`;
 const intro=premise?endMark(premise)+'\n\n':'';
 const summary=intro+start+story.open;
 const oldGoal=goal||other;
 const agenda=oldGoal?`${goal?a.name:b.name}还记得${goal?x.f.name:y.f.name}定下的目标——「${trim(oldGoal,54)}」。`:'';
 const memory=old?`想起上次「${old.title}」${old.outcome==='warm'?'有了好结果，'+a.name+'这回也愿意先听听对方的意见。':'没能谈拢，'+a.name+'这回把话斟酌了好几遍。'}`:'';
 const pressure=!same&&score<=-20?(trust>=65?'两边关系正僵，偏偏眼前的人是自己信得过的。':'两边积怨未消，开口前总要多想一层。'):
  !same&&score>=20&&trust<40?'两边素来交好，眼前的人却还不足以让自己放心。':
  same&&x.m.loyalty<40?'近来每一次替大家作主，都比从前更难。':'';
 const say=(c,to,line,tag)=>{
  const words=characterLine(c,to,tag,line);
  return words?'“'+words+'”':'把意思写下来，递到对方手边。'
 };
 const opening=ta[3]>63?'径直提了出来。':ta[0]<37?'等周围静下来才开口。':'将目光转向了'+b.name+'。';
 const reply=tb[1]>65?'想了片刻，把条件一条条理清。':tb[3]>60?'没怎么犹豫。':warm?'轻轻点了点头。':'垂下了视线。';
 const first=a.name+(silentRole(a)?'取出纸笔。':opening)+say(a,b,story.ask,story.tag);
 const second=b.name+reply+say(b,a,warm?story.yes:story.no,warm?'calm':'nervous');
 const end=warm?story.good:story.bad;
 return {summary,body:[summary,agenda+pressure,memory,first,second,end].filter(Boolean).join('\n\n'),fact:summary+' '+end}
}


function councilScene45(r,{house,other,a,b,type,premise='',manual=false,members=r.cast}){
 if(!r||a===b||shouldDecide(r)||manual&&player39(r))return;
 const site=councilSeats45(r,members,manual).find(g=>g.seats.some(s=>s.id===a&&s.f.id===house&&s.lead));
 const x=site?.seats.find(s=>s.id===a&&s.f.id===house),y=site?.seats.find(s=>s.id===b&&s.f.id===(other||house));
 if(!x||!y||!canMeet(r,a,b))return;
 const ctx=councilContext45(r,x,y),keys=councilTypes45(r,x,y);
 if(!keys.length||type&&!keys.includes(type))return;
 const k=type||councilChoose45(r,ctx,keys);
 const warm=councilResult45(r,k,ctx),story=councilScript45(r,k);
 const [turn,lead,peer,personal]=warm?story.gain:story.loss;
 const words=councilWords45(ctx,story,warm,String(premise).trim().slice(0,280));
 const trust=trustAfter(r,a,b,personal,['risk','conflict'].includes(story.tag));
 const l={id:uid(),time:r.time,title:story.title,...words,weather:r.weather,place:r.name,
  a,b,na:ctx.a.name,nb:ctx.b.name,outcome:warm?'warm':'cold',tag:story.tag,manual,
  trust,delta:trust-ctx.trust,house45:house,other45:ctx.same?'':y.f.id,
  turn45:ctx.same?0:maxMin(ctx.score+turn,-100,100)-ctx.score,
  devotion45:maxMin(x.m.loyalty+lead)-x.m.loyalty,duty45:maxMin(y.m.loyalty+peer)-y.m.loyalty};
 if(l.delta)setTrust(r,a,b,trust);
 for(const id of [a,b]){
  const p=getPerson(r,id);
  p.energy=maxMin(p.energy-(story.tag==='risk'?12:6));p.last=r.time;
  p.mood=warm?(story.tag==='risk'?'释然':'安心'):(story.tag==='conflict'?'不悦':'迟疑')
 }
 l.moodA=getPerson(r,a).mood;l.moodB=getPerson(r,b).mood;
 return recordEncounter(r,l)
}
function autoCouncil45(r,members=r.cast){
 if(!r.log.length||shouldDecide(r)||!houses45().length)return;
 const recent=new Set();
 for(const l of r.log){
  const age=worldMinutes(r)-worldMinutes(l);
  if(age>=18*60)break;
  if(!l.house45)continue;
  if(age<6*60)return;
  recent.add(pairKey45(l.a,l.b))
 }
 const groups=councilSeats45(r,members);
 if(!groups.length)return;
 // Choose only from the scheduler's present party, including its exclusions
 // for the player and for companions busy walking or having a conversation.
 const group=pick(groups),leads=group.seats.filter(t=>t.lead);
 const weight=t=>bodyWeight39(r,t.id)*(20+getPerson(r,t.id).energy)*maxMin(r.time-getPerson(r,t.id).last,1,8);
 while(leads.length){
  const x=weighted(leads,weight);
  const peers=group.seats.filter(t=>t.id!==x.id&&!recent.has(pairKey45(t.id,x.id)));
  if(peers.length){
   const y=weighted(peers,t=>weight(t)*(t.f===x.f?1:1.25));
   return councilScene45(r,{house:x.f.id,other:y.f.id,a:x.id,b:y.id,members})
  }
  leads.splice(leads.indexOf(x),1)
 }
}

const councilRoom45=()=>page==='space'&&fullChronicle()&&!player39(activeRoom())?activeRoom():null;
function councilButton45(r){
 return r&&fullChronicle()&&!player39(r)&&houses45().length?btn('势力事件','council45','banner45','link'):''
}
let councilDraft45=null;
function councilEmpty45(r){
 const publicIds=new Set(houses45().flatMap(f=>f.members.filter(m=>!m.hidden&&here(r,m.id)).map(m=>m.id)));
 const hint=publicIds.size<2?'请先让两位有公开势力身份的角色加入这个空间。可以来自同一势力。':
  r.map?'只有在同一个地点、已抵达且清醒的成员能会面。也需要至少一位可以主动发起会面的角色。':'需要至少一位可以主动发起会面的角色。请查看角色的绝对设定。';
 const present=r.map?r.map.places.map(s=>{
  const ids=onSite(r,s.id).filter(k=>publicIds.has(k));
  return ids.length?`<p><b>${esc(s.name)}</b>　${esc(ids.map(id=>getLabel(id)).join('、'))}</p>`:''
 }).join(''):'';
 show('势力事件','<p class="sub">'+hint+'</p><div class="councilWhere45">'+present+'</div>',btn('知道了','close'),'medium council45')
}
actions.council45=()=>{
 const r=councilRoom45();if(!r)return;
 if(shouldDecide(r))return showDecision(r,waitingLine(r));
 const groups=councilSeats45(r,r.cast,true);
 if(!groups.length)return councilEmpty45(r);
 councilDraft45={r,groups,site:groups[0].id,premise:''};
 councilEditor45()
};
function councilEditor45(){
 const d=councilDraft45;
 if(!d||d.r!==councilRoom45())return;
 const {r,groups}=d,g=groups.find(q=>q.id===d.site);
 if(!g)return;
 const leads=g.seats.filter(s=>s.lead);
 const x=leads.find(s=>s.f.id===d.house&&s.id===d.a)||leads.find(s=>s.f.id===d.house)||leads[0];
 const peers=g.seats.filter(s=>s.id!==x.id);
 const y=peers.find(s=>s.f.id===d.other&&s.id===d.b)||peers.find(s=>s.f.id===d.other)||peers.find(s=>s.f!==x.f)||peers[0];
 const same=x.f===y.f,keys=councilTypes45(r,x,y);
 Object.assign(d,{house:x.f.id,other:y.f.id,a:x.id,b:y.id,type:keys.includes(d.type)?d.type:keys[0]});
 const field=(label,key,options)=>`<label>${label}<select aria-label="${label}" data-change="councilPick45" data-key="${key}">${options}</select></label>`;
 const seat=(s,list,first)=>{
  const roles=[...new Set(list.map(t=>t.f))],name=first?'发起':'回应';
  const hs=field(name+'势力',first?'house':'other',roles.map(f=>opt(f.id,f.name,s.f.id)).join(''));
  const ms=field(name+'角色',first?'a':'b',list.filter(t=>t.f===s.f).map(t=>opt(t.id,getLabel(t.id),s.id)).join(''));
  return `<div class="councilSeat45"><div>${ava(who(s.id))}<span>${esc(s.m.role||'成员')}<small>${hideFeelings()?'':('忠诚 '+s.m.loyalty)}</small></span></div>${hs}${ms}</div>`
 };
 const site=groups.length>1?field('相聚地点','site',groups.map(q=>opt(q.id,q.name,d.site)).join('')):`<b>${I('footPin',16)}${esc(g.name)}</b>`;
 const p=!same&&pact45(x.f.id,y.f.id,r);
 const state=same?'势力内部':p.stance+(hideFeelings()?'':' · '+p.score);
 const story=d.type&&councilScript45(r,d.type);
 const body=`<div class="councilSite45">${site}<span>${esc(state)}</span></div>
 <div class="councilPair45">${seat(x,leads,true)}${seat(y,peers,false)}</div>
 <p class="councilHint45">仅列出同地的公开身份。选择同一势力可演出内部事件。</p>
 ${field('事件类型','type',keys.map(k=>opt(k,councilBook45[k].label+' · '+councilScript45(r,k).title,d.type)).join(''))}
 <p class="councilIntro45">${esc(story?.open||'当前角色没有适合的事件。')}</p>
 <label>开场背景（选填）<textarea maxlength="280" rows="2" data-input="councilText45" placeholder="只写两人当场都能知道的事">${esc(d.premise)}</textarea></label>
 <p class="councilHint45">结果由性格、私交、忠诚与立场共同决定。只有出场的两人亲历，往后仍可能转述。</p>`;
 const old=modal.classList?.contains?.('council45')?$('.mbody',modal).scrollTop:0;
 show('势力事件',body,btn('取消','close')+btn('演出并推进 1 小时','councilPlay45','play','btn primary','',story?'':'disabled'),'medium council45');
 if(old)$('.mbody',modal).scrollTop=old
}
changes.councilPick45=el=>{
 const d=councilDraft45,k=el.dataset.key;
 if(!d||d.r!==councilRoom45()||!['site','house','other','a','b','type'].includes(k))return;
 d[k]=el.value;councilEditor45()
};
inputs.councilText45=el=>{if(councilDraft45)councilDraft45.premise=el.value};
function councilReport45(r,l){
 const signed=n=>hideFeelings()?(n===0?'不变':n>0?'上升':'下降'):n>0?'+'+n:String(n);
 const row=(label,n)=>`<div><span>${esc(label)}</span><b class="${n>0?'more45':n<0?'less45':''}">${signed(n)}</b></div>`;
 const pact=l.other45&&pact45(l.house45,l.other45,r);
 const sides=[house45(l.house45)?.name,house45(l.other45)?.name].filter(Boolean).join(' · ');
 const relation=pact?row('势力关系 · '+pact.stance,l.turn45):'';
 show(l.title,`<div class="councilSource45">${I('banner45',16)}${esc(sides)}</div>
 <div class="prose">${esc(l.body)}</div>
 <section class="councilEffects45"><h3>这次会面之后</h3>${relation}
 ${row(l.na+'的忠诚',l.devotion45)}${row(l.nb+'的忠诚',l.duty45)}${row(l.na+'对'+l.nb+'的信任',l.delta)}</section>`,btn('完成','close','check','btn primary'),'medium council45')
}
actions.councilPlay45=()=>{
 const d=councilDraft45,r=councilRoom45();
 if(!d||r!==d.r)return;
 if(shouldDecide(r))return showDecision(r,waitingLine(r));
 const g=councilSeats45(r,r.cast,true).find(q=>q.id===d.site);
 const x=g?.seats.find(s=>s.f.id===d.house&&s.id===d.a&&s.lead),y=g?.seats.find(s=>s.f.id===d.other&&s.id===d.b);
 if(!x||!y||d.a===d.b||!councilTypes45(r,x,y).includes(d.type))return toast('出场条件已变化，请重新选择');
 pauseClock(false);spendEncounter(r,[d.a,d.b]);
 const l=councilScene45(r,{...d,manual:true});
 settleTogether(r);councilDraft45=null;save();render();
 if(l)councilReport45(r,l);
 else if(shouldDecide(r))showDecision(r,waitingLine(r));
 else{modal.close();toast('时间已推进，角色状态有变，未能开场')}
};
modal.addEventListener('close',()=>{if(!modal.open)councilDraft45=null});
