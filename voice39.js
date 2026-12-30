'use strict';
// Local roleplay. Results describe the visible response; only the room
// controller may commit a turn, move a keepsake or make a real appointment.
const voice39Choices={
 tone:['温柔','冷淡','严肃','调侃','讽刺','愤怒','撒娇','试探'],
 face:['微笑','皱眉','脸红','落泪','无奈','冷笑','面无表情'],
 action:['靠近','后退','挥手','拥抱','牵手','转身','递出物品'],
 volume:['耳语','小声','正常','大声','喊叫'],
 intent:['安慰','询问','欺骗','劝说','道歉','警告','表白','隐瞒','同行','求助','赠礼','闲聊','告别','沉默'],
 offer:['聚餐','赠礼','道歉','打听','陪伴','调查','入圈','合作','同行','信件']
};
const voice39Letter='明晚九点，观星台。带上那只走慢一刻的怀表，别让钟敲到第九声。';
const {voice39Invite,voice39Turn,voice39Options}=(()=>{
 const keyPair=(l,a,b)=>l.a===a&&l.b===b;
 const pair=(l,a,b)=>keyPair(l,a,b)||keyPair(l,b,a);
 // Never use a secret, an overheard fragment or the author's version of a
 // rumour as a conversational prompt. Limit callbacks to shared experiences.
 function past(r,a,b){
  const turns=[],offers=[];
  let shared,letter='',letterAt,kept,ending;
  for(const l of r.log){
   if(!pair(l,a,b))continue;
   if(!shared&&!l.kind&&!l.mail39&&!l.rp39&&!l.sealed&&!l.arc&&!l.weave&&!l.tieVerdict&&!l.pairStep&&!l.yearKind&&!l.ref&&l.title)shared=l;
   if(!keyPair(l,a,b))continue;
   if(l.arc==='pledge'&&l.stage==='kept'&&l.subject==='带上怀表，在观星台相见'&&!kept)kept=l;
   if(l.rp39==='talk'){
    if(turns.length<8)turns.push(l);
    if(l.letter39==='echo'&&['第九声之前','留在今晚','忘带的怀表'].includes(l.title))ending=l;
    if(!letter&&l.letter39&&l.letter39!=='echo')letter=l.letter39
   }
   if(l.rp39==='invite'){
    if(offers.length<6)offers.push(l);
    if(l.offer39==='信件'&&letterAt==null){letterAt=l.time;letter=letter||'wait'}
   }
   if(turns.length>=8&&offers.length>=6&&shared&&letterAt!=null)break
  }
  return {turns,offers,last:turns[0],shared,letter,letterAt,kept,ending}
 }
 const groupFor=(r,a,b,number=0)=>circleEnabled(r)&&circleBook(r).active.find(g=>
  (!number||g.number===number)&&!g.private&&!g.hurt&&g.ids.length<circleLimit&&g.ids.includes(b)&&!g.ids.includes(a));
 function context(r,a,b){
  const A=who(a),B=who(b),history=past(r,a,b),f=feelings(r,b,a),q=psyche(r,b);
  const {traits:t,mind:m,temper:p}=q,style=intentStyle(B),im=impressionOf(r,b,a);
  const knot=heartKnots(r)&&q.hurts?.filter(h=>h.other===a&&h.severity>0).sort((x,y)=>y.severity-x.severity)[0];
  const weary=m[1]>65||m[8]>52||m[9]>54||getPerson(r,b)?.energy<18;
  const score=f.trust*.52+f.like*.24+f.close*.19+im.reliable*.12+t[6]*.06+(t[7]-50)*.07
   -f.hate*.45-Math.max(0,im.danger-12)*.23-(knot?.severity||0)*.13-(weary?10:0)-(p[5]-50)*.09;
  const wary=score<37||f.hate>=32||f.trust<36,close=!wary&&score>=61;
  const curt=style==='寡言'||style==='冷淡',bright=style==='活泼'||t[0]>72;
  const rules=[B.locks,B.intentLimit].join(' ');
  return {r,a,b,A,B,f,t,m,p,style,knot,score,wary,close,curt,bright,weary,rules,...history}
 }
 function speak(c,other,s,mood=''){
  if(!s||silentRole(c))return '';
  const line=characterLine(c,other,mood,s);
  // A copied catchphrase or address may itself contain a private field.
  const blocked=[c.secret,c.intentSecret].some(v=>v&&line.includes(v));
  return !blocked&&line!=='……'?line:''
 }
 const angles={
  聚餐:['多留的座位','还有个空位。想一起吃点东西吗？','朝身旁空着的位子招了招手。'],
  赠礼:['想把它送给你','我挑了好些时候。你愿意收下吗？','把手里的小包往前送了送。'],
  道歉:['先开口的人','我想过了，上回的事，我有做得不妥的地方。能听我道个歉吗？','好几次想开口，终于停在你面前。'],
  打听:['想核实的一句话','有人跟我提起一件事。你肯不肯告诉我，哪些是你亲眼看见的？','放低了声音，目光在周围扫了一圈。'],
  陪伴:['空出的一点时间','你想说话，我就听着。不想说，我能在旁边坐一会儿吗？','隔着一步的距离停住，等你点头。'],
  调查:['对不上时间的行踪','有段时间我一直对不上。你愿意把刚才去过的地方告诉我吗？','把记着几个时刻的纸折了起来。'],
  入圈:['递来的邀请','下次碰面的时候，也来坐坐吗？','在名单的最后一行留出了一格。'],
  合作:['两个人的办法','我想试个办法，缺一个人帮我挑错。愿意一起试试吗？','把一叠写满笔记的纸摊开，转向你这边。'],
  同行:['再走一程','剩下这段，一块儿走吗？','走出几步，又停下来等你。'],
  信件:['一封写给你的信','信封上分明是你的名字。你想自己拆，还是要我陪你读？','用拇指压着信角。那枚蓝色的火漆印还完整，月光透过一圈细细的裂纹。']
 };
 function invite(r,a,b,type=''){
  const c=context(r,a,b),{A,B,wary,close,offers,last,m,p,t,f,knot,rules,shared}=c;
  const g=groupFor(r,a,b);
  if(!Object.hasOwn(angles,type)){
   const soft=last&&/害怕|难过|不安|失眠|伤心|委屈|孤独|不舒服/.test(last.say39||'');
   const odds={聚餐:wary?0:3,赠礼:close||f.love>12?3:0,
    道歉:knot&&['regret','guilt','conflict'].includes(knot.kind)||last?.outcome==='cold'||shared?.outcome==='cold'?3+p[4]/14:0,
    打听:r.rumor==='off'?0:1+m[7]/22,陪伴:wary?0:1+p[6]/20+(soft?10:0)+(m[3]>55?5:0),
    调查:wary?7:Math.max(0,(t[1]-43)/22),入圈:g&&!wary?6:0,合作:wary?1:2+t[1]/30};
   if(/不(?:会|能|愿|肯)?(?:送礼|赠送|赠礼)/.test(rules))odds.赠礼=0;
   if(/不(?:会|能|愿|肯)?道歉/.test(rules))odds.道歉=0;
   if(getPerson(r,b)?.bodyNoFood||/不(?:会|能|愿|用|需|得)?(?:吃饭|用餐|进食)/.test(rules))odds.聚餐=0;
   let pool=Object.keys(odds).filter(k=>odds[k]>0);
   const fresh=pool.filter(k=>!offers.slice(0,Math.min(3,pool.length-1)).some(o=>o.offer39===k));
   type=weighted(fresh.length?fresh:pool,k=>odds[k])
  }
  if(type==='入圈'&&!g)type='合作';
  let [title,s,body]=angles[type];
  if(type==='入圈')s='我们「'+g.name+'」还空着一个位置。想不想和大家一起？';
  if(type==='聚餐'&&c.bright)s='来得正好！我一个人可吃不完这份。一起吗？';
  if(type==='陪伴'&&c.curt)s='我能陪你一会儿吗？';
  if(type==='打听'&&c.curt)s='你亲眼见过吗？我想听你说。';
  if(type==='合作'&&close)s='这事我第一个就想到了你。咱俩合伙试一次，怎么样？';
  const text=speak(B,A,s);
  const narration=B.name+body+(text?'':'又把写着「'+title+'」的字条推给你，指了指上面的问号。');
  return {type,text,title,narration,circle:type==='入圈'?g.number:0}
 }
 // Use explicit annotations when available. Free text is only a local hint,
 // never authorization to take another person's item or disclose a secret.
 function readIntent(v){
  const x=v.text,y=v.action;
  if(v.itemName||/递出物品/.test(y))return '赠礼';
  if(v.intent&&voice39Choices.intent.includes(v.intent))return v.intent;
  if(!x&&!y)return v.face?'闲聊':'沉默';
  if(/抱歉|对不住|对不起|我错了|原谅我|向你道歉|是我不对|我不该/.test(x))return '道歉';
  if(/别哭|别怕|别难过|别自责|有我在|抱抱你|不要怕|没关系|辛苦了|不用怕/.test(x))return '安慰';
  if(/危险|快躲|快跑|^小心[！!。]*$/.test(x))return '警告';
  if(/闭嘴|滚开|住口|给我滚|不准|威胁|警告|离我远点|讨厌你|别跟着我/.test(x))return '警告';
  if(!/不喜欢|不爱|才怪|开玩笑/.test(x)&&/我(?:一直|真的|好|很|也|特别|挺|有点)?(?:喜欢你|爱你)|做我(?:的)?(?:女朋友|男朋友|恋人)|和我交往|我想和你在一起|向你表白/.test(x))return '表白';
  if(/一起|陪我/.test(x)&&homeVoice47.recalling(x))return '询问';
  if(/一起(?:走|去|出发|吃|看|回|逛|玩)|同我(?:去|走)|陪我(?:一起|去|走|回|吃)|要不要同行|跟我来|和我一起/.test(x))return '同行';
  if(/帮帮我|帮我|帮个忙|求你|陪陪我|陪我一会|救我|需要你/.test(x))return '求助';
  if(/送给你|送你(?:一|个|件|点)|收下这/.test(x))return '赠礼';
  if(/下次见|明天见|回头见|晚安|我先走了|再见|拜拜|告辞/.test(x))return '告别';
  if(/不能告诉你|不想说|别问了|不方便说|不告诉你/.test(x))return '隐瞒';
  if(/你还是|你最好|不如先|你应该|请相信我|相信我一次/.test(x))return '劝说';
  if(/吗|么|谁|哪里|哪儿|几岁|为何|为什么|[?？]|请问|能否|是不是|对不对|怎么样|怎么了|说说|告诉我/.test(x))return '询问';
  if(!x&&/沉默|不说话|没有开口/.test(y))return '沉默';
  return '闲聊'
 }
 const result=(title,reply,body,tag='calm',delta=0,accepted=true,letter='')=>({title,reply,body,tag,delta,accepted,letter});
 const acceptOffer={
  聚餐:['把刚才的位置又往里挪了一点。','正好。挑你喜欢的，剩下的归我。','care'],
  赠礼:['小心地松开手，等你把礼物收好。','我还担心你不喜欢。','bond'],
  道歉:['说到一半又重新开口，这回没有给自己找理由。','对不起。以后我会先听你说完。','bond'],
  打听:['把旁人转述的那页纸翻了过去。','好。你只说自己愿意说的，别人的话我会另外核实。','mystery'],
  陪伴:['在你旁边坐了下来，给你留出了一点空间。','我在。咱们就这样待一会儿。','care'],
  调查:['把纸重新铺平，笔尖停在第一行。','从你愿意告诉我的那一段开始，好吗？','mystery'],
  入圈:['朝名单末尾添上了你的名字。','就这么说定了。下次我带你认人。','bond'],
  合作:['把纸笔分了一半给你。','我先讲一遍。哪里不对，你随时打断我。','bond'],
  同行:['把脚步放慢了一点，与你并肩。','好。今天由你挑路。','bond']
 };
 function decision(c,v){
  const k=v.offer,s=v.choice,title=angles[k][0],{curt,wary,last,r,a,b,offers}=c;
  if(s==='接受'){
   if(k==='入圈'){
    const number=offers.find(l=>l.offer39===k)?.circle39;
    if(!number||!groupFor(r,a,b,number))return result('邀请有变','我得回去再问问，现在还没法给你留位置。','收起名单，神情有些抱歉。','calm',0,false)
   }
   const [body,reply,tag]=acceptOffer[k];
   return result(title,reply,body,tag,k==='道歉'?4:2)
  }
  if(s==='拒绝'){
   const reply=({道歉:'明白了。你不用现在就原谅我。',打听:'好，我去问当事人。',调查:'我知道了。你不必跟我解释。',陪伴:'那我就不打扰你了。',赠礼:'我收回去。你不用为难。'})[k];
   return result('谢绝了'+(k==='入圈'?'邀请':k),reply||(curt?'好，不勉强。':'行，那就下次有机会再说。'),'点点头，把还没说完的话收了回去。','calm',0,false)
  }
  if(s==='稍后')return result('给彼此一点时间',curt?'好，等你。':'想清楚了再来找我。到时候我再问你一次。','往旁边让了让，给你留出了去路。','calm',0,false);
  if(s==='忽略')return result('无人回应的邀请','','又等了一阵，终于垂下手，转过身去。','bond',last?.choice39==='忽略'?-3:-2,false);
  return result('等了一会儿',wary?'那就算了。':'没事。你不用急着回答。','看出你没有开口的意思，便没再追问。','calm',last?.choice39==='沉默'?-1:0,false)
 }
 function clockScene(r,a,b,history){
  if(history.letter!=='tomorrow'||!history.kept||history.ending||worldMinutes(r)-worldMinutes(history.kept)>60)return;
  const watch=itemList(r).find(x=>x.name==='走慢一刻的怀表'&&!x.broken&&!x.room47);
  return watch?.owner===a?'self':watch?.owner===b&&r.log.some(l=>l.item39===watch.id&&pair(l,a,b))?'other':'missing'
 }
 // The letter belongs to this pair on this branch. Private reading does
 // not put the text in the listener's event. A later handover is explicit.
 function letterTurn(c,v){
  const {r,letter,letterAt,wary}=c,{text:x,action:y,choice:s}=v;
  const open=v.offer==='信件'||letter==='wait'&&/拆|打开|读信|陪我读|一起读/.test(x+y);
  const hand=/把信(?:纸|件)?(?:递|交|拿|给|展)|给你看|一起读|一起看|陪我读|读给你听|我来念|分享信|念给你|信上写着/.test(y+x);
  const alone=/自己拆|自己读|自己看|不要看|别看|别读|不要读|不想让|不想给|收起信|不拆|不想拆/.test(x+y);
  if(open&&(!letter||letter==='wait')){
   if(s==='拒绝'||/自己拆|自己读|自己看/.test(x+y))return result('一个人拆信','我去那边等你。','转过身，走到看不见信纸的地方。你独自挑开了封口。','calm',0,true,'private');
   if(s==='接受'||!alone&&hand)return result('读到第九声',voice39Letter,'侧过身，与你一同凑到月光底下。火漆碎开，纸上只有短短两行。','mystery',2,true,'read');
   return result('没有拆开的信',s==='忽略'?'':'你收好。想看的时候再拆。','把信留在你手边，指尖轻轻掸掉一点碎蜡。','calm',s==='忽略'?-1:0,false,'wait')
  }
  if(!letter||letter==='wait')return;
  if(letter==='private'){
   if(!alone&&hand)return result('第二个读信的人',voice39Letter+'……等等，最后这一笔，我好像见过。','等你亲手把信展开，才低下头，轻声重读了一遍。','mystery',2,true,'shared');
   if(/信上|那封信|写了什么|信里|你看到了|字迹|落款|第九声|怀表/.test(x))return result('灯下的背影','你拆信的时候，我背对着你。要给我看吗？','停在原地，仍旧没有看那张纸。','calm',0,false,'echo');
   return
  }
  const clock=clockScene(r,c.a,c.b,c);
  if(clock&&/怀表|表盖|塔钟|钟声|第九声/.test(x+y)){
   if(clock==='missing')return result('忘带的怀表','别去找了。你来赴约，比那只表要紧。','轻轻叩了八下石栏。塔里没有回音，只有一颗星从夜空掠过。','care',1,true,'echo');
   if(/别开|别打|不打|合上|合紧|关上|不想开|藏起/.test(x+y))return result('留在今晚','你看，信上的落款消失了。原来明天也能改。','俯身听着表壳里走动的声音。塔钟敲到第八下，风掠过信纸，最后一行的墨水褪得干干净净。','mystery',1,true,'echo');
   return result('第九声之前','听见了吗？那首摇篮曲。这一回，我替你记住。', (clock==='self'?'看着你掀开表盖。':'轻轻掀开了表盖。')+'塔钟只敲了八下。等了很久，第九声从怀表里传来，是一支歌的第一个音。','bond',2,true,'echo')
  }
  if(c.ending?.title==='第九声之前'&&/再唱|唱一遍|再听|记住|摇篮曲/.test(x))
   return result('唱错的那个音','这里是不是高了一点？再教我一遍。','试着哼了几句，在第三个音上走了调，又从头开始。','care',1,true,'echo');
  if(!/信|拆|字迹|像谁|谁写|怀表|观星台|明晚|九点|钟声|第九声|赴约|手笔|落款|笔画|第九下|笔迹|寄信人|慢一刻|写的/.test(x+y))return;
  if(letter==='tomorrow'&&/观星台|明晚|九点|赴约/.test(x))return result('记下的时刻','我记得那封信上的时刻。你还想核对哪里？','用指节在掌心划了个九。','calm',0,true,'echo');
  if(/字迹|像谁|谁写|落款|手笔|笔画|笔迹|寄信人|写的/.test(x))return result('像谁的字','是我的写法。你看这个“九”，收笔总往左钩。可我不记得写过这封信。','用食指悬空描了一遍，又慢慢把手放下。','mystery',1,true,letter==='tomorrow'?'echo':'watch');
  if(/一起|陪我|同去|能来|同行|赴约/.test(x)&&/明晚|观星台|九点|赴约/.test(x)){
   if(letterAt!=null&&Math.floor(r.time/24)!==Math.floor(letterAt/24))return result('已经过了午夜','“明晚”是拆信那晚的说法。我们得先把日子算清楚。','指了指信纸上没有写日期的空白处。','mystery',0,false);
   if(wary)return result('还不能答应','先弄清楚寄信的人是谁，我才敢答应你。','摇摇头，把信推回你面前。','mystery',0,false);
   return result('明晚的约定','明晚九点，观星台。我会到。我们用塔上的钟对时，别只看表。','轻轻敲了一下信纸上写着时刻的那一行。','bond',3,true,'tomorrow')
  }
  if(/怀表|九点|第九声|钟声|第九下|慢一刻/.test(x))return result('差了一刻钟','要是怀表慢了一刻，塔钟敲九下时，表上还差十五分钟。也许写信的人怕我们来迟。','用两根手指在掌心摆出了两支表针的位置。','mystery',1,true,letter==='tomorrow'?'echo':'watch');
  if(/写了什么|重读|读一遍|信的内容/.test(x))return result('再读一遍',voice39Letter,'从头把那两行字读了一遍。','mystery',0,true,letter==='tomorrow'?'echo':'watch')
 }
 function physical(c,v){
  const {close,wary,weary,t,rules,last,turns,r,a,b}=c;
  const raw=v.action+' '+v.text;
  if(/不要抱|不许抱|不想抱|别抱|松手|别碰|不要牵|放开|拒绝拥抱|不想牵/.test(raw))return result('拉开距离','好。','退开一步，两手都放下了。');
  const hug=/拥抱|抱抱|抱一[下抱]|抱住|抱紧|搂住|能抱|想抱/.test(raw);
  const hands=/牵手|牵.{0,3}手|拉住.{0,3}手|握住.{0,3}手/.test(raw);
  if(!hug&&!hands)return;
  const ban=/(?:不|禁止|拒绝|避免|厌恶|讨厌|反感|害怕|无法|绝无|远离)[^。，；！？\n]{0,15}(?:肢体接触|接触|触碰|碰我|碰他|碰她|拥抱|牵手|被抱|抱住)|洁癖/.test(rules);
  const recent=turns.find(l=>r.time-l.time<3&&/拥抱|牵手|抱抱|抱一[下抱]|牵.{0,3}手/.test((l.action39||'')+(l.say39||''))&&!l.accept39);
  if(recent||ban||wary||v.harsh||!close&&(hug||c.score<51)||weary&&t[6]<40)
   return result('留出距离',recent?'刚才已经说过了。请你停下来。':wary?'别碰我。':'我不太习惯。站在这里说就好。','往后让了半步，抬手示意你停下。',recent?'conflict':'calm',recent?-4:0,false);
  return hug?result('短短的拥抱',c.curt?'嗯。':'就这样待一会儿吧。','点点头，张开双臂，轻轻回抱住你。','care',2):
    result('伸向你的手',c.bright?'可别把我落下啦。':'好。','朝你伸出手，掌心轻轻一合。','bond',2)
 }
 function respond(c,v){
  const {r,a,b,A,B,f,t,p,m,style,curt,wary,close,bright,weary,knot,rules,last,shared,turns}=c;
  const {intent:k,text:x,action:y}=v;
  if(v.offer&&v.choice&&Object.hasOwn(angles,v.offer)&&v.offer!=='信件')return decision(c,v);
  if(k!=='赠礼'&&y!=='邀请赴约'){
   const letter=letterTurn(c,v);if(letter)return letter;
   if(k!=='表白'){const tactile=physical(c,v);if(tactile)return tactile}
  }
  if(k==='赠礼'){
   if(!v.itemName)return result('掌心朝上','想给我看什么？','望了一眼你的手，等着你拿出东西。','calm',0,false);
   if(wary||v.harsh||/拒收|(?:拒绝|不|绝无|无法)[^。，；！？\n]{0,12}(?:收|接受|拿)[^。，；！？\n]{0,6}(?:礼|赠|东西)/.test(rules))
    return result('没有接下的礼物',wary?'为什么要送我这个？先收回去吧。':'好意我领了。东西请你留着。','把手收回身侧，轻轻摇头。','calm',0,false);
   return result('收下'+trim(v.itemName,14),bright?'真的给我？那我可不跟你客气了！':curt?'谢了。我收好。':'我会珍惜的。怎么会想到送我这个？','双手接过「'+v.itemName+'」，仔细看了又看。','care',3)
  }
  if(k==='表白'){
   const blocked=bondLimits(a,b,r).has('love')||bondLimits(b,a,r).has('love')||/不恋爱|不会爱上|不谈恋爱|只做朋友|拒绝恋爱/.test(rules);
   if(blocked)return result('说清界限','我没有那样的心意。我们就保持原来的关系吧。','认真摇了摇头。','calm',0,false);
   if(!wary&&!v.harsh&&(f.love>=45||f.love>=20&&close&&t[8]>=54))
    return result('终于说出口',curt?'我也是。':style==='傲娇'?'你怎么到今天才问……我也喜欢你。':'我练习了好多次怎么开口，倒让你抢先了。我也喜欢你。','看着你，笑意一点点浮上眼角。','bond',4);
   return result('心意的距离',wary?'对不起。我没有这样的打算。':close?'你对我很重要。可我还没想清楚，这份喜欢是不是和你一样。':'谢谢你告诉我。我还没有同样的感觉。','停了好一会儿，才抬眼看你。','calm',0,false)
  }
  if(k==='警告'||v.harsh&&k!=='道歉'){
   if(/小心|危险|快躲|别过去|当心|快跑/.test(x))return result('一声提醒','看见了。你也小心。','立刻停下动作，往四周看去。','care',1);
   return result('话锋一转',v.volume==='喊叫'?'我在这里。你不必冲我喊。':t[9]>60?'我也有说不的权利。':wary?'谈到这里就够了。':'等你愿意好好说话了，我们再谈。','眉心一紧，与你隔开一步。','conflict',wary?-4:-2,false)
  }
  if(k==='道歉'){
   if(v.harsh||wary&&p[4]<64||m[8]>56||knot&&knot.severity>55&&p[4]<49)
    return result('还没过去',knot?.kind==='missed'?'那天我等了很久。下次来不了，能先告诉我吗？':'我听见了。只是今天还没办法说没关系。','看了你一眼，慢慢松开握紧的手。','calm',1,false);
   if(last?.intent39==='道歉'&&last.accept39)return result('听见了','一次就够了。我们往前看吧。','摇摇头，示意你不用再说下去。');
   return result('一次和解',knot?.kind==='missed'?'下次要是赶不上，提前跟我说一声。':curt?'嗯，我接受。':'谢谢你愿意开口。那我也往前走一步，和好吧。','原本绷紧的肩膀松了下来。','bond',3)
  }
  if(k==='安慰'){
   if(wary)return result('好意停在半途','谢谢。让我自己静一会儿吧。','摇头婉拒，仍旧没有走近。','calm',0,false);
   return result('一句宽慰',curt?'这样就好。':m[1]>44||m[10]>24?'我想在这儿歇一会儿。你也留下来，好吗？':'听你这么说，心里踏实多了。你呢，今天过得好吗？','垂下眼，轻轻呼出一口气。','care',2)
  }
  if(k==='同行'||k==='求助'||k==='劝说'){
   const together=k==='同行',coax=k==='劝说',again=last?.intent39===k&&!last.accept39&&r.time-last.time<3;
   const score=c.score+(t[10]-50)*.14+(coax?(50-t[11])*.2:0)+factionVoice45.appeal(c,v);
   const refuse=wary||again||score<(coax?50:together?43:39)||together&&/(?:不|拒绝|避免)[^。，；！？\n]{0,10}(?:同行|结伴)|独来独往/.test(rules);
   if(refuse||weary&&together)return result('没有点头',again?'答案还是一样。别再问了。':weary&&together?'我现在走不动了。等我休息好再说吧。':wary?'我得先弄清楚，你为什么偏偏找我？':coax?'我还是想按自己的办法来。':together?'今天不行。改天吧。':'先告诉我，这件事要付出什么？','想了想，还是摇了头。',again?'conflict':'calm',again?-2:0,false);
   if(together)return result('有人同行',curt?'好。我走前面。':bright?'好啊！先从哪儿出发？':'一起吧。路上你慢慢说。','走到你身旁，等你带路。','bond',2);
   if(coax)return result('松了口','先试一小步。要是情况不对，我就停下来。','思量片刻，终于点了一下头。','calm',1);
   return result('搭一把手',/陪/.test(x)?'我在。想从哪件事说起？':close?'好。怕你一个人扛着，倒不怕你麻烦我。':'可以。你需要我先做什么？','放下手里的事，转身面向你。','care',1)
  }
  if(k==='隐瞒'||k==='欺骗'){
   // Suspicion is based on caution or an earlier exchange, never on access
   // to a player-only motive as if it were established fact.
   const doubt=wary||t[7]<36||p[5]>64||last?.title==='留白'||last?.title==='仍有疑问';
   if(k==='隐瞒')return result('留白',doubt?'好。我自己去问清楚。':'等你愿意说的时候再说。','打量了你一会儿，没有再追问。','calm',doubt?-1:0,false);
   if(doubt)return result('仍有疑问','等一下。你能再说一遍，是什么时候吗？','侧过头，似乎在对照什么。','mystery',-1,false);
   return result('暂且相信',close?'好，我信你。':'原来是这样。','轻轻点头，等着你往下说。')
  }
  if(k==='沉默'){
   if(last?.intent39==='沉默')return result('相对无言','','收回视线，长久的沉默里只剩下周围的动静。','calm',0,false);
   return result('静下来',wary?'不说就算了。':curt?'我等你。':'有些话要想很久。我不催你。','没有打断这阵沉默。','calm',0,false)
  }
  if(k==='告别')return result('临别',/晚安/.test(x)?'晚安。做个好梦。':close?'回去的路上小心。下次见。':'回头见。','抬手向你道别。');
  if(/不(?:会|再)?勉强你|尊重你的决定|不逼你/.test(x))return result('适当的距离','谢谢你肯听我说。','慢慢地把手放了下来。','calm',1);
  if(v.face==='落泪'||/我.{0,8}(?:害怕|难过|孤独|委屈|伤心|好累|失眠|好冷|心烦|不开心|不舒服)|想哭|好难受/.test(x))
   return result('看见了你的迟疑',wary?'需要我替你叫个人吗？':curt?'别急。我在。':p[6]>55?'要我陪你坐一会儿，还是帮你想想办法？':'先缓口气。出了什么事？','在你身边停住脚步。','care',1);
  return talk(c,v)
 }
 const hello={
  温柔:'今天过得怎么样？慢慢说，我在听。',寡言:'嗯，我在。',直率:'找我有事？直说吧。',嘴硬心软:'还知道来找我啊。坐吧。',
  傲娇:'碰巧路过。你找我？',冷淡:'有事？',活泼:'来得正好！快告诉我，今天有什么好玩的？',谨慎:'你好。这里只有我们说话方便吗？',文雅:'有幸相逢。近来可好？'
 };
 function talk(c,v){
  const {r,a,b,A,B,f,t,p,m,style,curt,wary,close,bright,weary,knot,rules,last,shared,turns}=c;
  const {intent:k,text:x,action:y}=v;
  const heard=last&&r.time-last.time<24?last.reply39:'',frank=t[3]>=65;
  const quote=shared?'「'+trim(shared.title,16)+'」':'';
  const normal=(reply,body='转过身来，听你说下去。',title='闲谈几句')=>result(title,reply,body);
  const testLast=pat=>heard&&pat.test(heard);
  const same=turns.filter(l=>l.say39===x&&r.time-l.time<24).length;
  if(/你(?:到底)?是谁|你叫什么|你的名字|怎么称呼你/.test(x))return normal(B.name+'。'+(B.role&&!wary?'我是'+trim(B.role,18)+'。':''),'指了指自己。','自我介绍');
  const introducing=/^(?:以后|你可以|你就|请|就)*叫我([^，。！？、；：…?!"“”‘’\s]{1,12}?)(?:吧|就好|就行)?[。！!]*$/.exec(x);
  if(introducing)return normal('好，'+introducing[1]+'。我记住了。','低声念了两遍这个称呼。','换个称呼');
  if(/我(?:是|叫)谁|我叫什么|还认得我|我的名字|记得.{0,4}叫我/.test(x)){
   const previous=turns.find(l=>l.title==='换个称呼'&&l.reply39);
   const nickname=previous?.reply39.match(/好，(.+?)。我记住了/)?.[1];
   if(nickname&&!['大声','喊叫'].includes(v.volume))return normal('你让我叫你'+nickname+'。对吧？','想起你刚才说的话。','记住的称呼');
   return normal(A.name+'。'+(close?'怎么会忘了你？':''),'望向你。','记住的名字')
  }
  if(/你.{0,4}(多大|几岁|年龄|几岁了)/.test(x))return normal(wary||!ageText(B,r)||ageText(B,r)==='未知'?'这就先不说了。':ageText(B,r)+'。你呢？');
  if(/秘密|隐私|瞒着|心事|底细|藏了什么|不为人知|瞒了什么|不能告诉|说实话/.test(x)){
   const answer=close?'我有些事情还没想好怎么说。等我准备好了，能先找你吗？':wary?'这事到此为止。':'我不想在这里说。你为什么想知道？';
   return result('没有说出口的事',same?'我已经说过了，请别再问。':answer,'移开视线，轻轻摇了摇头。',same?'conflict':'calm',same?-2:0,false)
  }
  const privateRecall=homeVoice47.ask(c,v)||commerceVoice46.ask(c,v);
  if(privateRecall)return normal(privateRecall.reply,'略一思索，放轻了声音。',privateRecall.title);
  // Private recalls do not become public stage directions, loud dialogue
  // or a proposed reply for a remote provider.
  if(!session39?.remote&&!['大声','喊叫'].includes(v.volume)&&factRecallQuery43(x)&&!/刚才|我说过|我刚说|我说了/.test(x)){
   const fact=commonFact43(r,[a,b],x);
   if(fact)return normal(factDialogue43(r,fact,b),'稍稍凑近，把声音压低了些。','记起往事')
  }
  if(/别人|听说|传闻|流言|据说|真的假的|真的吗|是真的吗/.test(x)&&!/^真的[？?吗啊呀。！]*$/.test(x))
   return normal(curt?'谁说的？先问清楚。':'这话是从哪儿传来的？我想先听听当事人怎么说。','略一皱眉。','消息的来处');
  const personal=kinVoice48.ask(c,v);
  if(personal)return normal(personal,'想了想，认真地开口。','说起自己的事');
  const affiliation=factionVoice45.ask(c,v);
  if(affiliation)return normal(affiliation,'停顿了一下，认真看向你。','各自的立场');
  if(/我喜欢什么|我喜欢吃什么|我最爱吃什么|我的爱好|我爱吃什么|我喜欢做什么/.test(x)){
   const tag=/吃/.test(x)?/我(?:最|很|挺|特别)?(?:喜欢吃|爱吃)([^。！？，；、!?\n]{1,18})/:/我(?:最|很|挺|特别)?喜欢(?!你)([^。！？，；、!?\n]{1,18})/;
   const told=turns.find(l=>tag.test(l.say39)&&!/[？?]|什么/.test(l.say39));
   const words=told?.say39.match(tag)?.[1];
   if(words&&!['大声','喊叫'].includes(v.volume))return normal('你提过'+words+'。我没记错吧？','试探着说出了答案。','记住的喜好');
   return normal('我还拿不准。你愿意告诉我吗？','想了一下，没有胡乱猜测。','想了解你')
  }
  if(/记得|还想得起|还记不记得|回忆|上回|上次|以前|那天|我们经历|第一次见|刚才.{0,4}说/.test(x)){
   const prior=turns.find(l=>l.say39&&l.say39!==x&&!l.offer39&&!l.letter39&&!['耳语','小声'].includes(l.volume39));
   const speech=prior&&!['大声','喊叫'].includes(v.volume)&&/刚才|我说过|我刚说|我说了/.test(x);
   if(quote&&!speech)return normal('记得。'+quote+'那一次，'+(shared.outcome==='cold'?'我后来想过好几回，要是当时多问一句就好了。':'有你在，我到现在还记得。'),'慢慢点了点头。','共同的记忆');
   if(prior&&!['大声','喊叫'].includes(v.volume))return normal('你和我说过‘'+trim(prior.say39,23)+'’。我还记得。','重复了一遍你的话。','记住的一句话');
   return normal('哪一回？给我一点提示吧。','偏过头想了好一会儿。','寻找记忆')
  }
  if(/你喜欢我|你爱我|喜欢我吗|爱我吗|我.{0,4}对你.{0,5}重要|你怎么看我|什么关系|算朋友|你相信我|你信我|你信任我/.test(x)){
   const love=/爱我|喜欢我/.test(x)&&!bondLimits(a,b,r).has('love')&&!bondLimits(b,a,r).has('love');
   const answer=love&&f.love>=45&&!wary?'嗯。我喜欢和你在一起，也常常在想下一次见面。':wary?'我还不敢把后背交给你。':close?'有事的时候，我会先想到你。这样说够明白吗？':f.close>=20?'和你说话挺自在的。有空常来吧。':'我们还在慢慢认识彼此。';
   return normal(answer,'抬起头，认真看了看你。','眼中的彼此')
  }
  if(/几点|时间|什么时候了/.test(x)&&!heard?.includes('时间'))return normal('现在是'+lifeHours(worldMinutes(r))+'。'+(r.time%24>=21?'不早了。':''),'确认了一下时刻。','眼下的时刻');
  if(/在什么地方|这里是哪|我们在哪|你在哪|这是哪/.test(x))return normal('我们在'+(siteFor(r,b)?.name||r.sceneName||r.name)+'。','朝四周指了指。','此刻所在');
  if(/天气|下雨|落雪|下雪|天晴/.test(x))return normal('眼下'+({晴朗:'天倒是很晴，适合出去走走。',小雨:'还飘着小雨。出门记得带把伞。',落雪:'在飘雪。要出去走走吗？',大风:'风有点大，小心着凉。',浓雾:'能见度太低，别走远。',雷暴:'雷声没停。还是等天气好些再出去吧。'}[r.weather]||'我也拿不准。'),'往远处望了一眼。','天气的变化');
  if(/^我(?:最|很|挺|特别)?(?:喜欢吃|爱吃)/.test(x)&&!/[？?]|什么/.test(x))return normal('记住了。下回一起吃饭，就照着这个挑。','一边听，一边点头。','说起喜好');
  if(/兴趣|爱好|喜欢做|喜欢吃|最爱吃|喜欢什么|爱吃什么|你想吃|想做什么/.test(x)){
   const food=/吃/.test(x),like=lifeTokens(food?B.lifeFood:B.lifeHobby)[0];
   if(like&&!wary)return normal('我喜欢'+trim(like,20)+'。你呢？','想了一下，嘴角微微上扬。','说起喜好');
   return normal(food?'今天还没想好。你有什么推荐？':bright?'我大概什么都想试一试。你呢？':'闲下来就随便走走。你呢？')
  }
  if(testLast(/过得|你呢|怎么样|好吗/) && /不错|挺好|还好|很好|开心|顺利/.test(x)&&!/^你/.test(x))return normal(bright?'那要庆祝一下！今天最开心的事是什么？':'那就好。有什么值得记下来的吗？','也跟着笑了。','听你说起今天');
  if(/你.{0,6}(?:怎么了|还好吗|怎么样|开心吗|在想什么|累吗|过得|好吗)|你没事|心情|最近如何|近来可好/.test(x)){
   const reply=wary?'还好。怎么忽然问起这个？':weary?'有点累。要是能找个安静的地方歇一会儿就好了。':m[3]>48?'说来好笑。我今天一直想找人说话，碰到你倒不知道该说什么了。':m[0]>65?'今天心情不错。尤其是你来找我以后。':curt?'挺好。你呢？':'还不错。你今天过得怎么样？';
   return normal(reply,weary?'捏了捏眉心。':'侧过脸来。','近来可好')
  }
  if(/信封|这封信|信件|写信|谁写的/.test(x))return normal('让我看看落款？光看信封，我也猜不出是谁。','顺着你的目光看去。','一封信');
  if(/谢谢|感谢|多谢|感激/.test(x))return normal(close?'和我还这么客气。':bright?'小事！下回换你帮我。':'不用谢。','轻轻摆了摆手。','一句谢谢');
  if(/你好|早安|晚好|早上好|中午好|下午好|晚上好|好久不见|^早[呀啊！。!]*$|^(?:嗨|嘿|哈[喽啰]|hello|hi)/i.test(x)||!x&&y==='挥手'){
   if(same)return normal(same>1?'嗯？我听得见。':'又打招呼。你是有话想说吧？','也朝你挥了挥手。','回应招呼');
   return normal(wary?'你好。有什么事？':hello[style]||(bright?'嗨！今天过得还好吗？':'你好。今天过得怎么样？'),wary?'略一点头。':'听到招呼，朝你转过身来。','打个招呼')
  }
  if(/为什么|为何|怎么会|当真|说清楚|真的[吗呀啊?？]*$|接着说|说下去|然后呢/.test(x)&&last){
   if(!last.accept39)return normal(({表白:'我不想为了让你好受一点，就答应一件自己做不到的事。',同行:'今天还有自己的安排。下次先问我一声吧。',赠礼:'心意我知道了，可我不能收下。',道歉:'话可以很快说完。心里那口气，要慢慢才散。'})[last.intent39]||'我有自己的顾虑。请别逼我马上改变主意。','想了一下，认真回答。','多问了一句');
   if(testLast(/一天|过得|今天|找我/))return normal(close?'你特意来找我，我当然想知道你过得怎么样。':'我想听听你的事。哪件都行。');
   return normal(curt?'认真的。':'刚才那句是认真的。你听了以后，怎么想？','目光没有避开。','接着刚才的话')
  }
  if(/不说了|换个话题|聊点别的|聊别的/.test(x))return normal('好。那换你来选，今天想聊点什么？','顺着你的意思停下话头。');
  if(testLast(/哪件|什么事|哪里|什么|想听|说起|说说|我在听|挑路|来找我/) && /^(好[啊吧呀的]?|嗯嗯?|可以|行|是|没问题|愿意|当然)[。！!， ]*$/.test(x))
   return normal(curt?'嗯，接着说。':'我听着。就从你最在意的地方开始吧。','点了点头，等你开口。');
  if(testLast(/陪你|留下|陪我|坐一会|需要我|在这里|要不要/)&&/好|可以|嗯|愿意|行/.test(x))
   return result('一起坐坐','那就在这里歇一会儿。','与你并排坐了下来。','care',1);
  if(!x&&v.face){
   if(v.face==='微笑')return normal('遇到什么好事了？','也跟着弯了弯嘴角。','一个微笑');
   if(v.face==='皱眉'||v.face==='无奈')return normal('是有什么地方不对吗？','留意到你的表情，停了下来。','欲言又止');
   return normal('怎么了？','侧过脸，等你开口。','无声的一刻')
  }
  if(!x&&y){
   if(/转身|后退|离开/.test(y))return normal('还要我留在这里吗？','停住了脚步，没有跟上来。','留一点余地');
   if(/靠近/.test(y))return normal(wary?'站在那儿说就好。':'嗯？有什么事？',wary?'朝后退了半步。':'向你侧过身子。','一步之遥');
   return normal('是想让我看什么吗？','注意到你的动作，抬起眼来。','目光交会')
  }
  if(same)return normal(same>1?'换个说法吧。我想知道你为什么一直惦记着这个。':'这句话你刚才也说过。还有什么地方让你放心不下吗？','微微歪头。','再次提起');
  if(/我喜欢|我想去|我打算|我希望|我梦想|我想要|我最想/.test(x))
   return normal(wary?'已经想清楚了吗？':t[1]>60?'打算什么时候开始？有哪一步需要我帮忙？':'听你说起来，连我都有点好奇了。是什么时候开始这样想的？','听得很专注。','一个念头');
  if(k==='询问'){
   const questions=['你问的是我自己的看法，还是想知道我见过什么？','这事我还没想明白。你是怎么想的？','我不想乱猜。能告诉我事情的来龙去脉吗？'];
   return normal(wary?'你为什么想知道这个？':questions[turns.filter(l=>l.intent39===k).length%questions.length],'沉吟片刻，抬眼看你。','一句追问')
  }
  if(/笑|打趣|玩笑/.test(y)||v.tone==='调侃')return normal(wary?'我没听出哪里好笑。':'原来是在逗我。差点就当真了。',wary?'神色没变。':'没能忍住笑。');
  if(v.volume==='耳语'||v.volume==='小声')return normal('我听清了。这件事还有谁知道？','也放低了声音。','低声交谈');
  if(y==='挥手')return normal('嗯，看到你了。','朝你招了招手。');
  if(x&&turns.filter(l=>l.intent39==='闲聊').length%3===0&&x.length<30)
   return normal('你说‘'+trim(x.replace(/[。！？…，.,!]+$/g,''),18)+'’……'+(frank?'想听我说实话吗？':'后来呢？'),'咀嚼着你刚才那句话。','顺着你的话');
  const answers=intentReplies[style]||intentReplies.随性格;
  return normal(answers[turns.length%answers.length],['点了点头。','侧过脸，把目光投向你。','安静地等你说完。'][turns.length%3])
 }
 function turn(r,a,b,data={}){
  const c=context(r,a,b),v={};
  for(const key of ['text','action','tone','volume','face','intent','itemName','offer','choice'])v[key]=String(data[key]||'').trim();
  v.harsh=['愤怒','讽刺'].includes(v.tone)||v.volume==='喊叫'||v.face==='冷笑';
  v.intent=v.choice&&v.offer?v.offer:readIntent(v);
  const out=respond(c,v);
  const refusal=!out.accepted,emote=v.intent==='表白'&&!refusal?'love':out.tag==='conflict'?'angry':refusal&&c.m[9]>40?'nervous':'';
  const reply=speak(c.B,c.A,out.reply,emote);
  let body=out.body;
  if(!reply&&out.reply&&silentRole(c.B)){
   if(out.letter==='read'||out.letter==='shared')body='指向信纸上的两行字。'+voice39Letter;
   else if(out.letter==='tomorrow')body='郑重地点头，在掌心写下明晚九点。';
   else if(/说|回答|原话|重复|一句|听清|重读/.test(body))body=refusal?'摇摇头，抬手做了个婉拒的手势。':'看着你，轻轻点了一下头。'
  }
  const leave=out.tag==='conflict'&&refusal&&(c.wary||c.last?.tag==='conflict');
  return {title:out.title,reply,narration:c.B.name+body+(leave?'话到这里，便转身走开了。':''),intent:v.intent,tag:out.tag,delta:out.delta,accepted:out.accepted,letter:out.letter,leave}
 }
 function options(r,a,b){
  const history=past(r,a,b),{letter,turns,last,shared,letterAt}=history;
  const rows=[],make=(text,intent='',action='')=>{if(!rows.some(o=>o.text===text&&o.action===action))rows.push({text,action,intent})};
  const A=who(a);
  if(silentRole(A)){
   make('','','挥手');make('','','安静地点点头');make('','','后退');return rows
  }
  const future=letterAt==null||Math.floor(r.time/24)===Math.floor(letterAt/24);
  const clock=clockScene(r,a,b,history);
  if(clock==='missing')make('我没带那只怀表。','闲聊');
  else if(clock){
   if(clock==='self')make('一起看看怀表里的那颗星吧。','询问','掀开表盖');
   else make('你能打开那只怀表吗？','询问');
   make('先别打开怀表。听，塔钟响了。','询问')
  }
  if(last?.title==='第九声之前')make('你能再唱一遍吗？','询问');
  if(letter==='wait'){make('我们一起读吧。','询问');make('我想自己拆。','闲聊')}
  if(letter==='private'&&!last?.say39?.includes('暂时不谈')){
   make('我把信给你看。','闲聊','把信递给对方');
   make('刚才你看到了信上写了什么吗？','询问');
   make('我想把信收起来，暂时不谈。','隐瞒')
  }
  if(['read','shared','watch'].includes(letter)){
   if(!turns.some(l=>l.title==='像谁的字'))make('这字迹像谁的？','询问');
   if(!turns.some(l=>l.title==='差了一刻钟'))make('为什么偏偏要带那只怀表？','询问');
   if(future)make('明晚九点，陪我一起去观星台吧。','同行');
   if(!future)make('能把信重读一遍吗？','询问')
  }
  const heard=last?.reply39||'';
  if(last&&!last.accept39&&!last.choice39){
   make('我明白了，不会勉强你。','闲聊','后退');
   if(last.tag==='conflict')make('对不起，刚才我太急了。','道歉')
  }
  if(/今天|过得|你呢|近来/.test(heard)){make('今天过得不错。你呢？','闲聊');make('其实我有些难过。','闲聊')}
  if(/事|陪|有什么|说下去|我在听/.test(heard))make('你能陪我一会儿吗？','求助');
  if(!last)make('你好，今天过得怎么样？','询问','挥手');
  if(shared&&!turns.slice(0,3).some(l=>l.title==='共同的记忆'))make('还记得「'+trim(shared.title,14)+'」那天吗？','询问');
  if(rows.length<4&&!clock&&!letter&&!turns.slice(0,4).some(l=>l.title==='各自的立场')){
   const question=factionVoice45.suggest(A,who(b),r);if(question)make(question,'询问')
  }
  const base=[['你在想什么？','询问'],['我们一起走走吧。','同行'],['今天最想做什么？','询问'],['你觉得我们算朋友了吗？','询问'],['需要我陪你一会儿吗？','安慰'],['今天的天气怎么样？','询问'],['你平常喜欢做什么？','询问']];
  for(let i=0;i<base.length&&rows.length<4;i++){
   const q=base[(i+turns.length)%base.length];if(!turns.slice(0,3).some(l=>l.say39===q[0]))make(...q)
  }
  make('我先走了，回头见。','告别','挥手');
  return rows.filter(row=>!intentBans(A).some(v=>row.text.includes(v))).slice(0,4)
 }
 return {voice39Invite:invite,voice39Turn:turn,voice39Options:options}
})();
