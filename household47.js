'use strict';
// The visit is an encounter, never a key to the room. Even a silent
// participant can remember the gestures in the scene.
function householdScene47(r,{kind,a,b,home,room,previous}){
 const A=getLabel(a),B=getLabel(b,''),heldBack=b&&Math.min(trustOf(r,a,b),trustOf(r,b,a))<42;
 const say=(id,line)=>{
  const words=characterLine(id,id===a?b:a,'',line);
  return !words||words==='……'||[who(id)?.secret,who(id)?.intentSecret].some(t=>t&&words.includes(t))?'':'“'+words+'”'
 };
 const scene=(title,summary,ending,fact,tag='calm',delta=0)=>({title,summary,ending,fact,tag,delta});
 if(kind==='refuse')return scene('在门外停了一会儿',
  B+'敲过门，往后退了一步。'+say(b,'现在方便吗？'),
  A+'只把门开了一条缝，摇了摇头。'+say(a,'今天不方便，改天吧。')+B+'点点头，没再敲第二次。',
  B+'来访，'+A+'婉拒了。两人在门口道别。');
 const name='「'+home.name+'」',place=name+(room&&room.name!==home.name?'的'+room.name:'');
 if(kind==='move')return scene(previous?'换一条路回家':'认一认新家的门',
  A+(previous?'从「'+previous+'」搬到了'+name+'。一路上默背了好几遍新的住址。':'搬进'+name+'，在门口站了一会儿。'),
  '跨过门槛，又退回去一步。'+A+'转过身，把从外面认出这扇门的办法记在心里。',
  A+(previous?'从「'+previous+'」搬到了':'搬进了')+name+'。');
 if(kind==='leave')return scene('最后一次带上门',
  '搬离'+name+'的那天，'+A+'按习惯走了一圈，走到门口，手还搭在门上。',
  '门合上时发出很轻的一声响。'+A+'等那一点回音散尽，才转身离开。',
  A+'搬离了'+name+'，临走前最后一次带上了门。');
 if(kind==='return')return scene('脚步还记得',
  '重回'+place+'，'+A+'原想数一数从入口走到这里有几步。',
  '走到一半就忘了数。等回过神，脚下已经是从前时常停留的地方。',
  A+'故地重游，回到了'+place+'。');
 const fact=A+'和'+B+'在'+place;
 const again=r.log.some(l=>l.action47===kind&&l.home47===home.id&&l.a===a&&l.b===b&&
  [a,b].every(id=>isOriginal(wasThere(r,id,l.id))));
 const alternate=again&&roomDay(r)%2===1;
 if(kind==='knock')return scene('第三声还没落下',
  B+'在门上轻轻敲了两下，指节还悬着，'+A+'已经开了门。'+say(b,again?'这回又让你听见了。':'我还怕敲得太轻。'),
  A+'让开半步。'+say(a,heldBack?'请进。':'听见了。进来坐坐吧。')+B+'跟着走进了'+place+'。',
  B+'敲门来访，'+A+'把人迎进了'+place+'。','calm',1);
 if(kind==='invite')return scene('进来歇一会儿',
  '经过'+name+'时，'+A+'先停了下来，朝门口一指。'+say(a,heldBack?'有空进来坐一会儿吗？':'要不要进来歇会儿？我正好也想歇歇。'),
  B+'点点头。'+say(b,'好，那就坐一会儿。')+A+'扶住门，等'+B+'先进去，才跟着到了'+place+'。',
  A+'邀请'+B+'到'+place+'做客，'+B+'应邀而来。','calm',1);
 if(kind==='meal'&&alternate)return scene('再分一回',
  '饭快吃完了，'+A+'忽然笑了。'+say(a,'你看，又只剩一口了。')+B+'也想起上回在'+name+'吃饭的情形。',
  '最后一口照旧分成两半。'+A+'挑走小的那半，'+B+'也照旧往那边拨了一点。'+say(b,'这下才算一人一半。'),
  fact+'吃饭，像上回一样分了最后一口。','care',1);
 if(kind==='meal')return scene('最后一口',
  '在'+place+'，一顿饭吃到最后，'+A+'和'+B+'都慢了下来。'+say(a,again?'又剩这一口了。还照上回的分法？':'这一口，你还吃吗？'),
  B+'从中间分了两半。'+say(b,again?'这回你先挑。':'一人一半，刚好。')+A+'挑走小的那半，'+B+'又往那边拨了一点。',
  fact+'一起吃饭，把最后一口分成了两半。','care',1);
 if(kind==='chores'&&alternate)return scene('从哪边开始',
  '刚说要收拾'+place+'，两个人就走向了同一边。'+A+'用脚尖划了一道。'+say(a,'我记得上回这边归我。'),
  B+'绕到另一头。'+say(b,'这回中间那块就归你了。')+'一忙起来，两人都忘了这茬。正中间那块地方，又被仔仔细细收拾了两遍。',
  fact+'分担家务，中间那块又被两人各收拾了一遍。','calm',1);
 if(kind==='chores')return scene('一人一边',
  '收拾'+place+'时，'+A+'用脚尖画了一条线。'+say(a,again?'今天换一边？':'我从这边开始，你呢？'),
  B+'从另一头动手。'+say(b,'那中间这块归谁？')+'等忙完，两人一对，线上的那一小块地方竟收拾了两遍。',
  fact+'分担家务，中间那块地方被收拾了两遍。','calm',1);
 if(kind==='wait'&&alternate)return scene('听错了两步',
  A+'在'+place+'等'+B+'。门外脚步一响，正要去迎，那脚步却拐了个弯，渐渐走远了。',
  '再听见脚步声，'+A+'特意多等了两步。门开了，'+B+'探进头来。'+say(b,'我回来了。')+say(a,'嗯，这回听准了。'),
  A+'在'+place+'等'+B+'回家，这回听准了脚步声。','care',1);
 if(kind==='wait')return scene('等到脚步声',
  A+'在'+place+'等'+B+'回来。听见脚步声，起身迎了几步，声音又远了。',
  '这一次，脚步在门口停住。'+B+'一回来就看见了'+A+'。'+say(b,'等很久了？')+say(a,heldBack?'刚好有点事找你。':'刚才认错了一回。这回听准了。'),
  A+'在'+place+'等'+B+'回家，终于等到了熟悉的脚步声。','care',1);
 if(kind==='talk'&&alternate)return scene('晚安之前的两件事',
  '夜深了，'+A+'和'+B+'在'+place+'聊起明天醒来最想做的事。'+B+'又比了个二。'+say(b,'这回你猜猜看。'),
  A+'想了一会儿。'+say(a,'第一件翻个身，第二件接着睡？')+B+'摇摇头，笑得肩膀轻轻发颤。',
  fact+'夜谈，又聊起了明早醒来最想做的事。','care',heldBack?0:2);
 if(kind==='talk')return scene('明天醒来以后',
  '夜深了，'+A+'和'+B+'在'+place+'聊起明天醒来最想做的事。'+say(a,again?'上次说的那件事，后来做成了吗？':heldBack?'明天想给自己留点时间。':'我想醒了以后，再躺上一小会儿。你呢？'),
  B+'伸出一根手指，又添了一根。'+say(b,'第一件，慢慢起。第二件，先别管明天了。')+'两人相视一眼，连笑声也压得很轻。',
  fact+'深夜谈心，聊起了明天醒来最想做的事。','care',heldBack?0:2)
}

function householdThought47(l,id){
 const first=id===l.a;
 switch(l.action47){
  case 'knock':return first?'那两声轻得差点就听漏了。':'第三下还没敲，门就开了。';
  case 'refuse':return first?'今天只能送到门口。谢谢你没再追问。':'今天先回去吧，下次来之前先问一句。';
  case 'invite':return first?'幸好我停下脚步，问了一声。':'原本只是路过的，倒也有了歇脚的地方。';
  case 'meal':return first?'挑小的那半，还是被看出来了。':'明明分得一样大，一眨眼，怎么又是我这边多？';
  case 'chores':return first?'下次得把中间那一点也分清楚。':'难怪中间最干净，我们都收拾过一遍。';
  case 'wait':return first?'原来等人的时候，谁的脚步声听着都像。':'刚一进门就有人迎上来，这一趟总算走完了。';
  case 'talk':return first?'这几句闲话，倒让我有些盼着明天了。':'聊到后来，有点舍不得说晚安。';
  case 'move':return '下次回来，就能一眼认出这扇门了。';
  case 'leave':return '合上门的声音，平时怎么没留意过呢。';
  case 'return':return '有些路，不用想也还记得怎么走。';
  default:return ''
 }
}

// One shared moment per simulation day. Read the timeline instead of
// retaining timers outside the save, so an earlier branch has its own day.
function homeTick47(r){
 const hour=r.time%24;
 const kind=[7,12,18].includes(hour)?'meal':[10,15,17].includes(hour)?'chores':
  [19,20,21].includes(hour)?'wait':[22,23,0,1].includes(hour)?'talk':'';
 if(!kind||r.minute||!r.homes47?.length||shouldDecide(r)||player39(r))return;
 const last=r.log.find(l=>l.weave==='household'&&l.auto47);
 if(last&&roomDay(last)===roomDay(r))return;
 // Rotate the earliest window. Late conversations otherwise lose every
 // day to earlier meals and chores. A missed window can still fire later.
 const start=[10,18,19,12,15,22,7][roomDay(r)%7];
 if(hour<start&&(hour>=7||start!==22))return;
 if(hour<22&&last?.action47===kind&&Math.random()<.7)return;
 const preferred={meal:['餐厅','厨房','客厅'],chores:['客厅','庭院','厨房'],wait:['客厅','庭院','露台'],talk:['露台','客厅','书房']}[kind];
 const choices=[];
 for(const home of homes47(r)){
  if(!home.auto)continue;
  const present=home.members.map(m=>m.id).filter(id=>{
   if(!homeHere47(r,home,id))return false;
   const p=getPerson(r,id),c=who(id);
   if(!p||!c||p.to||p.asleep||!p.bodyNoSleep&&!r.map&&lifePhase(hour*60,lifeProfile(c))==='sleep')return false;
   return kind!=='meal'||!p.bodyNoFood&&!/无需进食|不进食|禁食/.test([c.locks,c.intentLimit].join(' '))
  });
  if(present.length<2)continue;
  const rank=room=>preferred.includes(room.kind)?preferred.indexOf(room.kind):preferred.length;
  const rooms=home.rooms.filter(room=>room.kind!=='浴室'&&room.kind!=='卧室').sort((a,b)=>rank(a)-rank(b));
  for(const a of present)for(const b of present){
   if(a===b||!canMeet(r,a,b))continue;
   if((kind==='talk'||kind==='wait')&&Math.min(trustOf(r,a,b),trustOf(r,b,a))<42)continue;
   const room=rooms.find(room=>mayEnter47(home,room,a)&&mayEnter47(home,room,b));
   if(room)choices.push({home,room,kind,a,b,auto:true})
  }
 }
 if(!choices.length)return;
 const choice=weighted(choices,c=>c.home.id!==last?.home47?4:c.a!==last.a&&c.a!==last.b?2:1);
 return homeScene47(r,choice)
}


// Rehearsing an old visit does not admit anyone today. Use only the names
// stored with the encounter and never inspect today's address or guest list.
const homeVoice47=(()=>{
 const past=/记得|还记不记得|忘了|回想|回忆|想起|聊起|提起|说起|谈起|记起|记忆里|上回|上次|那[晚夜天次回顿时]|当时|以前|从前|曾经|昨[天晚夜]|之前|前几天|刚才/;
 const avoid=/账本|存款|工资|交易|多少钱|薪水|秘密|隐私|机密|藏了|听说|传闻|别人|闭口|沉默|一言不发|不说话|别再?提|不要提|不想[说谈]|不记得|打断|追问|表白|告白|打斗|救命|受伤|危险|“|"/;
 const cues=[
  ['refuse',/拒绝.{0,6}(来访|进门|进屋|敲门)|敲门.{0,6}拒|婉拒|不(?:让我|让你|肯).{0,4}(进门|进去|开门)|闭门羹|没能进门/],
  ['invite',/邀.{0,8}(来|去|家|坐坐|做客)|请.{0,6}(做客|家里|进屋)/],
  ['knock',/敲.{0,3}门|叩门/],
  ['meal',/吃.{0,5}饭|用餐|共进.{0,2}餐|那顿饭|最后一口|早饭|午饭|晚饭|晚餐/],
  ['chores',/家务|打扫|一起收拾|分工收拾/],
  ['wait',/等.{0,8}(回家|回来|归来)|等在家|等人回家/],
  ['talk',/夜谈|谈心|夜聊|夜.{0,8}(聊|谈)|那晚.{0,8}(聊|谈)|聊到深夜/],
  ['return',/故地重游|重回.{0,6}(家|旧居|故居)|回到老家/],
  ['move',/搬家|搬进|搬入|搬到|乔迁/],
  ['leave',/搬离|搬走|搬出|离开.{0,4}(家|住处|旧居)/]
 ];
 const recalling=text=>past.test(text)&&!avoid.test(text)&&!/下回|下次|要不要|打算去|准备去|愿不愿/.test(text)&&cues.some(([,re])=>re.test(text));
 function topic(r,cast,text,ref,speaker){
  if(!r||!isAuthor()||!cast.length||cast.length>2||!cast.every(c=>r.cast.includes(c.id))||avoid.test(text))return;
  const kind=cues.find(([,re])=>re.test(text))?.[0];
  const visit=/上门|做客|作客|来访|串门|来我家|去你家/;
  if(!ref&&(!past.test(text)||!kind&&!visit.test(text)))return;
  const ids=cast.map(c=>c.id);
  const peer=speaker&&ids.find(id=>id!==speaker.id);
  const host=peer&&(
   /来我家|在我家|你(?:那天|上次|上回|那次|来)?敲门|我(?:那天|上次|上回|那次)?(?:邀请你|等你回家)/.test(text)?speaker.id:
   /去你家|在你家|我(?:那天|上次|上回|那次|去)?敲门|你(?:那天|上次|上回|那次)?(?:邀请我|等我回家)/.test(text)?peer:'');
  let entry;
  for(const l of r.log){
   if(l.weave!=='household'||(l.b?2:1)!==ids.length)continue;
   if(ref&&ref!==l.id)continue;
   if(!ref){
    const matches=kind==='knock'?['knock','refuse'].includes(l.action47):kind?kind===l.action47:['invite','knock','refuse'].includes(l.action47);
    if(!matches||host&&host!==l.a&&['invite','knock','refuse','wait'].includes(l.action47))continue
   }
   if(!ids.every(id=>(id===l.a||id===l.b)&&isOriginal(wasThere(r,id,l.id))))continue;
   if(ref||l.homeName47&&text.includes(l.homeName47)){entry=l;break}
   if(!entry)entry=l
  }
  if(!entry)return;
  const hidden=w.chars.flatMap(c=>[c.secret,c.intentSecret,!ids.includes(c.id)&&c.name]).filter(Boolean);
  for(const m of r.missions43||[])for(const t of m.tasks)if(t.aim)hidden.push(t.aim);
  for(const f of houses45())for(const m of f.members)if(m.hidden&&m.role)hidden.push(m.role);
  const safe=s=>!hidden.some(t=>s.includes(t));
  const name=entry.action47==='refuse'?'':trim((entry.homeName47||'').replaceAll('|','｜').replace(/\s+/g,' '),32);
  if(!safe(name))return;
  return {kind:entry.action47,host:entry.a,name,safe}
 }
 function words(p,id,i,cold){
  const host=p.host===id,where=p.name?'「'+p.name+'」':'那里';
  const lines={
   knock:[host?'那次在'+where+'，你才敲了两下，我就去开门了。':'去'+where+'那次，我的手还抬着，你就开了门。',
    host?'那两声我听得很清楚。':'我都准备好敲第三下了。',
    host?'隔着门，声音听起来比你想的大。':'我还担心敲得太轻了。',
    cold?'嗯，这事我记得。':'两下，刚好够认出你来。'],
   refuse:[host?'记得。那次你来，我没请你进门。':'那次我敲了门，你没让我进去。',
    host?'那天确实不方便。':'我看你摇头，就知道该走了。',
    host?'谢谢你没再敲门。':'下回去之前，我会先问。',
    '好。这样彼此都自在些。'],
   invite:[host?'那次是我先停下来，问你要不要来'+where+'坐坐的。':'那次路过'+where+'，是你叫住我的。',
    host?'我还特地给你扶着门呢。':'记得，你扶着门，让我先进去。',
    host?'要是没停那一步，就错过了。':'差一点，我就走过去了。',
    cold?'嗯，那天的事就说到这儿。':'偶尔停一停，倒也不错。'],
   meal:['在'+where+'吃的那顿饭？最后一口，咱们一人一半。|那次在'+where+'，咱们连最后一口都分着吃。',
    host?'我记得，我挑了小的那半。':'可你偏要挑小的那半。',
    host?'你又往我这边拨了一点，别以为我没看见。':'所以我又分给你一点。',
    cold?'嗯，记得。':'下次干脆留两口，省得分来分去。'],
   chores:['那次在'+where+'分家务，咱俩一人一边。|在'+where+'一起收拾的那次？最干净的就是正中间。',
    host?'我还在地上画了条线。':'你还拿脚尖画了条线。',
    '结果中间那块地方，咱们都收拾了一遍。',
    '下回索性从中间开始，往两边收拾。'],
   wait:[host?'那天在'+where+'等你回家，听到第二回脚步声才是你。':'那回我刚到'+where+'门口，就看见你在等我。',
    host?'听见脚步响，我就站起来了。':'一进门就看见你，我还有点意外。',
    host?'等人的时候，耳朵好像格外灵。':'那天回来晚了，辛苦你等我。',
    cold?'嗯，事情都过去了。':'下回晚了，咱们提前捎个信。'],
   talk:['那晚在'+where+'，咱们聊的是醒来最想做的事。|在'+where+'谈心的那一晚？都那么晚了，还在聊明天。',
    host?'你还竖起两根手指。':'我还竖了两根手指。',
    '聊来聊去，倒把眼前的困意聊没了。',
    cold?'嗯，记得。':'那今天呢？明天醒来最想做什么？'],
   move:['刚搬进'+where+'那天，我在门口来回走了两趟。','生怕下次回来认不出自己的门。','想起来，那时候还真有点紧张。'],
   leave:['搬离'+where+'时，最后一次关门的声音，我还记得。','平时天天听，也没觉得特别。','那天倒是听了好一会儿。'],
   return:['重回'+where+'时，我想数一数，从入口走到里面有几步。','走着走着，就忘了数。','忘了步数，路却还记得。']
  };
  const s=lines[p.kind]?.[i];
  if(s&&p.safe(s))return s
 }
 function line(c,text,beat,manual){
  if(c.observer||!c.room||beat>3||manual&&c.lines.at(-1)?.id===c.a.id)return;
  const p=topic(c.room,c.cast,text,'',manual?who(c.lines.findLast(l=>l.manual)?.id):null);
  if(p)return words(p,c.a.id,beat,c.cold)
 }
 function ask(c,v){
  if(!c.r||session39?.remote||v.offer||!['询问','闲聊'].includes(v.intent)||['大声','喊叫'].includes(v.volume))return;
  const p=topic(c.r,[c.B,c.A],v.text,'',c.A);
  if(!p)return;
  const options=words(p,c.b,0,c.wary)?.split('|');
  if(!options)return;
  const reply=c.last?.reply39?.includes(options[0])&&(options[1]||words(p,c.b,1,c.wary))||options[0];
  return {reply,title:p.kind==='refuse'?'记得那次来访':'说起那天的事'}
 }
 function chapter(d,cast,r,mem,len){
  if(!r||d.focusLine||d.memoryRef&&mem?.line.origin.weave!=='household')return;
  const p=topic(r,cast,d.event,d.memoryRef);
  if(!p)return;
  const [a,b]=cast,cold=b&&(stageBond(r,a,b)?.cool||stageBond(r,b,a)?.cool);
  const say=(c,peer,i,move)=>{
   const words47=words(p,c.id,i,cold)?.split('|')[0];
   const line=words47&&characterLine(c,peer,'',words47);
   return c.name+move+(line&&line!=='……'&&p.safe(line)?'“'+line+'”':'')
  };
  if(!b)return [say(a,null,0,'把脚步放慢了一点。'),say(a,null,1,'回头望了一眼。'),len>0?say(a,null,2,'轻轻吐了口气。'):''];
  const gesture={knock:'屈起指节，隔空轻敲了两下。',refuse:'迟疑了一下，才点点头。',invite:'侧了侧身，像是还替谁扶着门。',meal:'伸手比画着那最后一口的大小。',wait:'侧耳听了听远处的脚步。',talk:'也把声音放轻了一点。',chores:'用脚尖在地上划了一道。'};
  const out=[say(a,b,0,'想了一会儿，点了点头。'),say(b,a,1,gesture[p.kind]),say(a,b,2,'回过头来。'),say(b,a,3,'抬起眼来。')];
  if(len>1)out.push(p.kind==='refuse'||cold?'说到这里，两人默契地停了下来。':'隔了这么久再提起来，两个人竟还记得一样的小事。');
  return out
 }
 return {line,ask,chapter,recalling}
})();
