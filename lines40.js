'use strict';
// One visible beat at a time. Replaying the same prefix and the same take
// yields the same result. Nothing here advances the clock or writes a memory.
const {line40,stageContext40}=(()=>{
 const only=(s,n=36)=>String(s||'').trim().slice(0,n);
 function castContext(d,id){
  const cast=d.cast.map(who).filter(Boolean),a=cast.find(c=>c.id===id);
  if(!a)return;
  const observer=d.observer||!authorStudio();
  const lines=d.lines||[],previous=lines.findLast(l=>l.kind==='say'&&l.id!==id);
  const b=cast.find(c=>c.id===previous?.id)||cast.find(c=>c.id!==id);
  const blocked=w.chars.flatMap(c=>[c.secret,c.intentSecret,!d.cast.includes(c.id)&&c.name]).filter(Boolean);
  const safe=s=>!blocked.some(word=>s.includes(word));
  if(observer)return {a,b,cast,lines,safe,observer:true,style:'随性格',manner:{key:'calm'}};
  const r=d.memorySpace&&d.memorySpace!=='off'&&w.spaces?.find(x=>x.id===d.memorySpace&&x.cast.includes(id))||null;
  const stance=b&&stageBond(r?.cast.includes(b.id)?r:null,a,b);
  const manner=stageState(r,a),style=intentStyle(a),cold=stance?.cool||['hate','doubt','rival','scar'].includes(stance?.tone);
  // A shared reference is usable only when *everyone* can recognize it.
  // Exclude letters, mail, subjective notes, retellings and overheard details.
  let shared='';
  if(r&&cast.every(c=>r.cast.includes(c.id))){
   const book=indexRoom(r);
   for(const e of r.log){
    if(!e.title||e.sealed||e.kind||e.rp39||e.mail39||e.ref||e.tieVerdict||e.weave||e.arc||e.impulse||!safe(e.title))continue;
    const thread=book.events.get(e.id);
    if(!thread||thread.secret||!cast.every(c=>isOriginal(thread.holders.get(c.id))))continue;
    shared=only(e.title,22);break
   }
  }
  const love=stance?.drawn&&!cold&&!bondLimits(b.id,a.id,r).has('love');
  return {a,b,style,manner,cast,lines,safe,shared,love,cold,stance,room:r}
 }
 function context(d,id){
  const c=castContext(d,id);
  if(!c||c.observer)return '';
  const {a,b,style,manner,cold,stance,love,shared,safe}=c;
  return [silentRole(a)?'只写动作，不说话':style+'的口吻',stageManners[manner.key][0],
   b&&'对'+b.name+(cold?'心存戒备':love?'有好感，不揣测对方心意':stance.f.trust>=70?'比较信任':'尚在观察'),
   kinVoice48.brief(c.cast),growthPrompt48(a,c.room),
   factionVoice45.brief(a,b,c.room,d.lines?.findLast(l=>l.manual||l.kind==='cue')?.text||d.scene,c.cast),
   !love&&'不发展恋情',shared&&'共同经历过「'+shared+'」，只可点到为止'
  ].filter(v=>v&&safe(v)).join('。')
 }
 // Select a motif only from the active scene or a director's new cue.
 // A new cue takes priority even when its topic differs from the opening.
 const motifs=[
  [/失约|爽约|放鸽子|迟到|被擅自取消的约定|没来赴约|没有赴约/,'missed'],
  [/寄自明天|明天.{0,3}信|信.{0,4}未来/,'tomorrow'],
  [/文物.{0,6}跳动|宝物.{0,12}跳动/,'pulse'],
  [/做晚饭.{0,12}鸡蛋|鸡蛋.{0,12}晚饭/,'egg'],
  [/吊桥|断桥/,'bridge'],
  [/游戏|棋局|赌局|下棋|比赛|竞赛|挑战|比拼/,'game'],
  [/敲.{0,5}(?:窗|玻璃)/,'window'],
  [/停运|停驶|废弃的列车|幽灵列车/,'ghost'],
  [/意想不到的人|不速之客|门外站|故人出现|忽然出现|突然出现|推门而入|闯了进来/,'arrival'],
  [/末班车|车站.*车票|车票.*末班/,'train'],
  [/敲门|敲了.{0,3}门|门外.{0,9}声|门铃|拍门/,'knock'],
  [/重逢|久别|旧友|久违|多年.{0,6}见|破镜重圆/,'reunion'],
  [/熄灭|熄灯|一片漆黑|断电|停电|灯灭|漆黑一片/,'dark'],
  [/雨停|天晴|雨过天晴/,'clear'],
  [/对不起|道歉|认错|赔罪|和好|原谅|致歉/,'sorry'],
  [/争吵|争执|吵架|冷战|质问|吵了|愤怒|发火|生气|闹翻|冲突|误会/,'fight'],
  [/表白|告白|暗恋|喜欢你|心意|真心话|爱上|约会|告知心意|求爱/,'heart'],
  [/信上|未寄|信封|书信|信件|情书|写信|来信|封信|拆信|纸条|邮戳/,'letter'],
  [/生日|庆生|蛋糕/,'birthday'],
  [/告别|离别|道别|送别|送行|离开|分别|远行|出发前|临行|分手/,'bye'],
  [/追兵|敌人|对峙|对战|比试|比武|实战|决斗|伏击|战场|打斗|袭击|凶兽|灵兽|魔兽|战斗|遭遇战/,'danger'],
  [/受伤|流血|伤口|昏倒|包扎|摔倒|晕倒/,'wound'],
  [/哭了|落泪|痛哭|掉眼泪|难过|伤心|安慰|悲伤/,'tears'],
  [/雨|屋檐|打雷|伞/,'rain'],
  [/晚餐|晚饭|炒菜|做饭|做菜|吃饭|聚餐|厨房|火锅|饭桌|餐厅|早餐|午饭|便当/,'meal'],
  [/星空|流星|看星星|星灯|许愿|烟花|灯会|祭典/,'wish'],
  [/初遇|初次|初识|第一次见|初见|陌生人|第一次相遇|邂逅|相遇/,'meet'],
  [/猫咪|小猫|流浪猫|橘猫|猫叫|白猫|黑猫|猫崽|小狗|幼犬|流浪狗|小动物/,'pet'],
  [/宝物|藏宝|宝藏|密室|线索|调查|诡异|离奇|奇怪|神秘|暗号|密道|迷宫|探险|遗迹|古墓|禁地|真相|谜题|探秘/,'clue'],
  [/烟火大会|看电影|影院|放映|剧院|剧场|演出|舞台|拍戏/,'show'],
  [/学校|学园|上课|教室|放学|同桌|学府|课堂|课间|图书馆|校园|同学/,'school'],
  [/咖啡|茶馆|点单|奶茶|酒吧|饮料|茶楼|饮茶/,'coffee'],
  [/看海|海滩|海边|沙滩|海风/,'sea'],
  [/失踪|丢失|丢了|不见了|消失|寻找|找不到/,'lost'],
  [/大雪|下雪|冬天|初雪|落雪/,'snow'],
  [/睡着|睡醒|梦里|梦见|梦境|噩梦|醒来/,'dream'],
  [/问好|打招呼|聊天|散步|闲聊/,'chat']
 ];
 // Each beat is a pair of alternative replies. A third column is a visible
 // gesture, never an inner thought nor an action performed by someone else.
 const train=[
  ['你拿着票。等车开了我再走。','先拿着，别把票也淋湿了。','拢着手护住那张薄薄的车票，往前递了递。'],
  ['不接。你打算在这儿坐一夜？','收回去。外面都快淹到台阶了，你怎么走？','手还插在口袋里，视线越过了检票口。'],
  ['我数过了，这里有六张长椅。挑一张不漏雨的就行。','那边有长椅，坐一晚也没什么。','朝墙边望去。屋顶漏下的一滴水正好打在椅面上。'],
  ['第五张。刚才只擦了半边，另一半留给我。','长椅够宽。我坐靠窗这头，行吗？','在靠窗的那张长椅上坐下，抹去身侧的水珠。'],
  ['车还没开呢。你真不走了？','那我可要把票收回去了。想好了吗？','检票铃响了，手里的纸角缓缓卷了起来。'],
  ['嗯。你听，雨这么响，两个人说话都不用怕吵着谁。','走也行。等天亮，一起走。','最后一扇车门合上了。玻璃窗上的光一点点滑远。'],
  ['那我能问一句吗？刚才来车站的路上，你想说什么？','既然还有一晚上，路上没说完的那半句话，还算数吗？','把车票对折，夹进掌心。'],
  ['我想问，到了那边，给你写信该写哪个地址。','我怕你走得太快，没来得及问地址。','把随身带的笔摸了出来，试着在手背上画了一小道。'],
  ['写票背面吧。还有一半空白，留给你。','拿去。咱们一人写一面。','将车票翻过来，摊在两人中间。'],
  ['第一封我现在就能写。抬头写什么好？','那你可要收好。我的字沾水就花。','低下头，笔尖悬在纸上。'],
  ['就写，给那个硬要在车站过夜的傻瓜。','开头随便写。落款得让我看清楚。','朝窗玻璃里挤在一起的两道影子笑了笑。'],
  ['巧了。这封信，写给咱们谁都合适。','好。我在最后一行写两个人的名字。','在车票背面，一笔一画写下第一行字。']
 ];
 const ghost=[
  ['十年前？那刚才是谁在检票？','等等。广播说停运了十年？','抬眼望向广播喇叭。电流声戛然而止。'],
  ['先别过去。你看站台，那边的雨根本没落到地上。','站台上连个脚印都没有。你也看见了吗？','停在门槛内，朝空荡荡的站台指去。'],
  ['刚才玻璃上还映着我们的影子。现在多了一个。','慢点回头。窗户里好像还站着一个人。','屏住呼吸，视线落在窗上第三道影子上。'],
  ['别朝它招手。它比你先动。','你没抬手，对吧？那是谁的手？','将双手缓缓摊开，玻璃里的手却仍在挥动。'],
  ['广播又通了。听，这回报的是谁的名字？','喇叭里刚刚喊的……是我吗？','喇叭里又响起断断续续的沙沙声。'],
  ['别答应。它在等人应声。','先别出声，等它再喊一遍。','把食指竖在唇边。']
 ];
 const knock=[
  ['别应。门外那声音，你也觉得耳熟？','先别开门。它在叫我们的名字。','刚摸到门把的手停了下来。'],
  ['听出来了。跟你刚才说话的声音一模一样。','是你的声音。可你明明就在这儿。','往门边挪了一小步，又折了回来。'],
  ['那我接下来一个字都不说。听听它怎么办。','咱们都闭嘴。看它还学谁。','退开两步，连呼吸也放轻了。'],
  ['……这三下，是从里面敲的。','等等。刚刚的敲门声在我们身后。','咚、咚、咚。身后的墙皮落下一小片。'],
  ['别靠墙。门外那个人好像也在怕。','它刚才在喊救命。你听清了没有？','贴着门缝向外看了一眼。'],
  ['我听见了。可我们谁也没喊过救命。','听见了。它学的，会不会是我们待会儿才说的话？','一只手慢慢抵住了门。']
 ];
 const coffeeReunion=[
  ['还坐老位置？再晚五分钟，我就得去街上找你了。','好久不见。今天倒是没迟到。','把窗边椅子上搭着的外套拿开。'],
  ['我在街对面站了二十分钟。看你换了三次座位。','早到了。隔着玻璃看了半天，才敢进来。','拉开椅子，没急着坐。'],
  ['这张桌子不晃。试过才知道。','总得挑张稳当的桌子吧。','掌心压了压桌角，杯里的咖啡还是晃了一圈。'],
  ['还在晃。以前你总爱拿点纸垫在底下。','看，还是老毛病。找张纸垫上？','低下头，目光停在桌脚露出的一小角白纸上。'],
  ['别抽。那张不行。','等等！那一张……不能用。','慌忙按住桌面，一点咖啡溅上手背。'],
  ['我认得那个信封。你一直带着？','右下角那只小鸟，是你画的吧？','把将要碰到纸角的手收了回来。'],
  ['嗯。地址改了三次，最后还是没寄。','总觉得下一次能当面给你。拖着拖着，就拖到了今天。','把折痕压平，信封正面朝上放在桌边。'],
  ['还有几分钟打烊。开头那句，能念给我听吗？','现在交给我，也算送到了吧？','将喝了一半的咖啡推到一旁，坐直了些。'],
  ['写的是，等你回来，可别再点这里的咖啡了。','第一句就一句抱怨。说这家店的咖啡越来越苦。','盯着两只见底的杯子，忽然笑出声来。']
 ];
 // Short exchanges for free-form settings. A manual turn or fresh cue
 // interrupts these immediately; no queue of future lines is persisted.
 const arcs={
  missed:['我从天亮等到天黑。你为什么没来？|还记得我们约的是哪一天吗？','我以为你接到消息了。那封信呢？|我写了封信托人捎过去。你没收到？','我连个字都没见到。你把信给了谁？|信？我到今天才知道还有一封信。','你等等，我记下过那个人的名字。|得去问一趟了。我陪你一起去。'],
  tomorrow:['在午夜前偷走一颗星星？这封信是谁寄的？|这邮戳上印的是明天。我没看错吧？','看看纸背面。是观星台的地图。|你先别急，看见背面那张图了吗？','这个圈……画的是我们脚底下？|图上标星星的地方，怎么在地底下？','先低头找找吧。你站的那块砖在发光。|挪开一步。对，就在你脚下。'],
  egg:['最后一个鸡蛋了。你喜欢吃煎的还是煮的？|我今天不想吃蛋，留给你了。','我本来还想着给你煎个荷包蛋。|你刚才不是还在找酱油吗？','这可难办了。借我两只碗。|那咱们换个做法。','懂了，做蛋花汤！|一碗汤分两份？这个我会。'],
  pulse:['别碰！它在跳。|你听，石头里怎么会有心跳声？','一、二……节拍跟我的心跳一模一样。|我往后退的时候，它也慢下来了。','等一下。让我单独靠近试试。|要是换个人，它还会跳吗？','轻一点。它好像醒了。|它的声音变了，你听见没有？'],
  bridge:['跑！绳子要断了！|桥板在往下掉，往前跑！','你先走！我还能撑一会儿。|身后还有追兵，别回头！','别松手！还差两步。|把手给我！','抓住了。一起跳！|好，数到三就跳！'],
  game:['先说好，输了的人要答应赢家一件事。|要不要来点彩头？','行。你打算让我做什么？|你倒是先把赌注说清楚啊。','想让你陪我再来一局。|输了的人，得留下来陪我练到会为止。','原来不管输赢，你都打算让我留下。|你这算盘打得也太响了吧。'],
  show:['快开始了。你要不要换到前面一点？|从这个位置看得清吗？','就这儿吧。坐太近反而看不全。|不用。这一排刚刚好。','嘘，灯暗下来了。|好。要开场了。','开头这段曲子，我怎么听着有点耳熟？|这首曲子，你以前听过吗？'],
  window:['等等。刚才是谁在敲窗？|灯一灭就有人敲玻璃。你听见了没？','三下。看不清外面有人。|我听见了，一共三下。','别靠太近，玻璃上有个手印。|窗户上什么时候多了个手印？','是从里面印上去的。|等等。那印子，在咱们这边。'],
  arrival:['你怎么会在这儿？|等等，外面那个人……我是不是见过？','我也没想到。先问问来意吧。|先别走近，看清楚再说。','好。你来找谁？|你一直在外面等着吗？','奇怪，怎么一句话都不说？|看那只手，好像攥着什么。'],
  reunion:['好久不见。你倒是一下就认出我了。|这回，总算没错过。','嗯。你一紧张就会攥住袖子，这么多年都没改。|你还是老样子，老远就能认出来。','我还以为早改了。你呢，这几年过得怎么样？|真会哄人。你过得还好吗？','还行。只是有几回路过这里，总会往你站的地方看一眼。|挺好。就是偶尔还会想起咱们从前的事。','以后不用等路过了。下个星期，同一个时间？|这回走之前，咱们把下一次见面的日子定下来吧。'],
  dark:['怎么突然这么黑？你还在吗？|灯灭了。先别乱动。','在。往有声音的地方看。|我就在这儿。听得到吗？','听得到。可我刚才还听见有人在笑。|等等，有两道声音。','你也听见了？我还以为是回声。|可我根本没笑。'],
  clear:['雨停了。要不要出去看看？|外头安静了，连雨声都没了。','再等等。树叶上的水还没滴完呢。|好，刚好透口气。','你看，倒是水洼里的天先放晴了。|低头看看。鞋尖上也沾了一点天光。'],
  sorry:['对不起。刚才我只顾自己把话说痛快了。|是我不好。你当时说到一半，我没让你说完。','我在意的是，你当时连问都没问我一句。|我以为你根本不想听。','我现在想听。从头说一遍，好吗？|这回你先说。我不插嘴。','那你先答应我，听完别急着走。|好。就从你转身那一刻说起吧。'],
  fight:['这么大的事，为什么到最后才让我知道？|我就问一句，你什么时候打算告诉我？','我找过你。你连停都没停。|我想说的时候，你给过我机会吗？','我以为你已经决定了。|你那天明明说，已经没什么好谈的了。','我说的是那天。你倒好，连第二天也一起省了。|那你就一点也不想问问我，为什么？','好。那我今天就站在这里。你说。|我不走了。你愿意现在告诉我吗？'],
  heart:['我喜欢你。想了好多遍，还是这四个字最合适。|有句话我练了一路。我喜欢你。','你再说一遍？我想确定我没有会错意。|我听见了。能让我先缓口气吗？','嗯。你慢慢想，我没想催你给我答案。|你不用急着回答，我只是想让你知道。','那就再陪我一会儿吧。我也有句话想说。|其实我也想过，怎么跟你开口。'],
  truth:['有句话，我一直没找到机会说。|那天没把话说完，我很后悔。','今天有时间。你想从哪儿说起？|我在听。慢慢说吧。','我希望，以后你有事能先来问问我。|我想亲口告诉你，你对我很重要。','好。我记住了。|那下次也别让我等这么久。'],
  letter:['先看看落款。你认得这笔迹吗？|等等，纸背面还有字。','字是熟的。可这日期，怎么看都不对。|这最后一笔的写法，我只见过一次。','哪儿不对？把纸往这边转一点。|你看出什么了？','对着光看。底下还压着一行字，有人擦过。|先别折起来。上面有一道很浅的印子。','这几个字连起来，好像是个地名。|再往左一点，我快看清了。'],
  birthday:['生日快乐！赶在今天结束之前，快许个愿。|还来得及。闭眼，我给你唱首生日歌。','我能把今天过得再慢一点吗？|那我许一个现在就能实现的。','可以试试。你想怎么过？|说吧。让我也出点力。','把刚才那句生日快乐，再说一遍吧。|明年这时候，你还来吗？'],
  bye:['真要走了？我送你一段吧。|这就要走了吗？','送到这里就好。再往前，我怕自己走不了了。|嗯。你别再送了。','好。我不往前走，你也别回头。|那我就站在这里，等看不见你了再回去。','刚才说不回头，恐怕做不到了。|还没走呢，我就有点后悔了。'],
  danger:['先别出声。左边有动静。|小心，左边！','听见了。退路还在，别被逼到一处。|知道。右边交给我。','等我抬手，一起往后退。|好。我数到三，别抢先。','先等等。刚才那一下，是冲着我来的。|慢着。它好像在故意引我们过去。','那就换条路。跟紧我。|我也看出来了。我们从来路退。'],
  wound:['你受伤了？让我看看。|先别动，哪里疼？','没事，刚才吓了一跳。|我还站得稳。别担心。','能站稳也先歇会儿。|你每次都说没事。坐一会儿好吗？','好。那你也别走远。|我听你的。'],
  tears:['想哭就哭吧。我转过去。|要不要我在这儿陪你一会儿？','别走。就这么待着，好吗？|我缓一缓就好。','嗯。我在。|好。我不问了。','刚才真的很想有人能跟我说这句话。|谢谢。现在好多了。'],
  rain:['雨又大了。往里站一点，肩膀都湿了。|这场雨怕是一时半会儿停不了。','你自己呢？袖口都能拧出水了。|你先管管自己的袖子吧。','没事。你赶时间吗？|比起这个，我倒想知道你为什么这么急。','刚才赶。现在，想多等一会儿。|不了。难得能停下来听一回雨。'],
  meal:['来，尝一口。说好了，咸了也不许皱眉。|等一下。先说好，今天这顿我尽力了。','我还什么都没说呢，先给我一双筷子。|我饿得连盘子都能吃了。','那可不行。盘子是借的。|给。慢点，刚出锅的。','好吃。刚刚你到底在紧张什么？|下次轮到我做，你也得来。'],
  wish:['想好愿望了吗？|快看，上面那一道！','想好了。你刚刚是不是偷偷睁眼了？|我来不及闭眼。刚才那一下还算数吗？','算。再多等一会儿，我替你看着。|这次我帮你数，别再错过了。','我许好了。明年这个时候，咱们还来吧？|好。其实我想许的愿已经实现一半了。'],
  meet:['你好。我叫{name}，你呢？|初次见面，叫我{name}就好。','{name}。刚才还想，谁会先打招呼。|我叫{name}。你也第一次来？','原来你也在等我先开口？|我也是头一回来，刚才差点走过了。','巧了。我在附近绕了两圈才找着地方。|那就一起走一段吧。'],
  pet:['嘘，别吓着它。你看它耳朵动了一下。|小家伙，你从哪儿来的？','好像在找什么。我们退开一点试试？|它一直在看你。是不是饿了？','它靠过来了。先别伸手。|看，它自己过来了。','怎么偏偏挑我的鞋打起盹来了？|看来今天谁都别想走了。'],
  clue:['等一下。这里有道新划痕。|过来看，这里有人动过。','往旁边让一点。另一边也有，两道正好对称。|两边都有。你看左边这一道。','是有人做的记号？|这要是个暗号，那下一处会在哪儿？','顺着划痕看，尖的那头指向哪边？|看它的方向。咱们刚才是不是也经过那里？'],
  school:['你那页笔记能借我看看吗？|刚才那一句，你记下来了吗？','拿去。右边那一栏别看。|记了。只能看左半边啊。','越这么说，我越想知道右边是什么。|好吧。可右边怎么有我的名字？','怕忘记还你东西，写在那儿提醒自己。|你不是答应了不看吗？'],
  coffee:['你想喝什么？今天我请。|老规矩，喝点什么？','跟你一样。|帮我挑吧，别太甜就行。','那就一人选一杯，喝不惯再换。|行。要是苦了可别怪我。','一言为定。|好。下次换我来挑。'],
  sea:['再往前两步，鞋就得湿了。|你听，浪声又近了。','没关系。湿了正好有借口留下来看海。|那就把鞋拎着走。','慢一点，我也想试试。|等我一下，沙子都跑进鞋里了。','我就在这儿。快看，刚才的脚印已经没了。|来。趁下一道浪还没到。'],
  lost:['最后一次见到，是什么时候？|先想想，刚才还在什么地方？','我记得就在拐弯之前。|来这里之前，明明还在的。','那就沿原路找。我记得有条岔路。|别急，我们回去看一眼。','等等！那边好像有东西。|看那边，刚才那里有动静。'],
  snow:['下雪了。你看，落在袖子上还没化呢。|快伸手，第一片雪。','你一说它就化了。|我还没看清呢。','那就再等一片。这回我不说话。|还有一片，落在你肩上了。','别动。你头上也有。|你还说要安静呢。'],
  dream:['我刚才做了个梦。你也在里面。|醒来第一眼就看见你，差点以为还在梦里。','梦里的我也这么看着你吗？|梦见什么了？','你一直在朝我招手，我怎么走都走不到你跟前。|我梦见你隔得很远，却能听见我说话。','现在呢？这么近，看得清了吗？|你试试小声说一句。现在也听得见。'],
  chat:['刚才就想问了，你今天过得怎么样？|今天有什么开心的事吗？','还行。倒是你，像是有话想说。|刚刚才有。你怎么突然问起这个？','你平时话那么多，今天安静得我都不习惯了。|只是突然想听你说说自己的事。','好。那得从今天早上说起了。|我还以为你早就听腻了。']
 };
 // Follow up on the active topic after the opening exchange.
 const after={
  train:['信写好了，邮票呢？|车站还卖邮票吗？','免了。收信人就坐在隔壁。|伸出手。我亲自送。','那我得回一封。笔借我。|来而不往多失礼。还有纸吗？','背面没位置了。写哪儿？|连票根都写满了。','把手伸出来。我用手指写。|还有这儿。伸手。','你这字……有点痒。|慢点写。你手指太凉了。','写好了。能猜出来吗？|就这几个字，猜猜看？','明、早、见。|你约我明早见？','差一点。第一个字是每天的每。|最后一个字倒是猜对了。是每天见。','好。从今天算起。你看窗外。|那先说第一声。早啊。'],
  ghost:['你听，脚步声往这边来了。|等一下。好像有人过来了。','刚才那道影子没了。|影子不见了。别动。','鞋上是干的。它是从哪儿进来的？|不对。明明一路都在下雨。','从玻璃里。你看，玻璃上有道缝。|看看窗户，那条缝在变宽。','要是那边也有一座车站呢？|窗户那边停着的，是十年前的车吗？','把票举高一点。它好像在看票上的日期。|拿票对着光试试。'],
  knock:['门下塞进来一张纸。|低头看，门缝底下有东西。','上面写着，别开门。|这纸上就一句话，叫我们别开门。','既然不让开门，为什么还要敲？|等一下。敲门的和递纸的，真是同一个人吗？','把纸翻过来。另一面也有字。|看背面。','开灯。|只有两个字，让我们开灯。','我摸到开关了。你往边上让一让。|我来试试开关。','有光了！先看身后。|灯亮了。转过身去看看。','墙上怎么也有一扇门？|这扇门，刚才还没有吧？'],
  coffeeReunion:['这个倒是一点没变。|嗯。还是一样苦。','那你怎么喝得一滴不剩？|不好喝还全喝完了？','总得把杯子空出来，你才肯看我。|不然你就一直盯着我的杯子。','这么多年了，还是瞒不过你。|你到底是什么时候看出来的？','你一紧张，就把杯柄转到左边。|从你第六次把杯子转过来开始。','打烊了。出去走走吧？|店里在收椅子了，我们换个地方？','去哪儿？|这个时候哪里还开着？','去寄信。拐角那个邮筒还在。|我想去街口看看。邮筒还在吗？','可我就在这里。|这封信不是已经送到了吗？','回信总得我来寄吧。|你写了这么长一封信，我怎么也得回一封。'],
  question:['有件事想问你。要是能重来，还会这么选吗？|要是早知道会这样，你还来吗？','会。只不过这次，我想早点告诉你。|会。说实话，我还想再来一次。','现在也不算晚。|那我们还有机会。','那你别急着走。|那就再留一会儿吧。'],
  mystery:['先别离开。刚才的声音又响了。|嘘，有人在附近。','这一次离得更近了。|我听到了，离我们很近。','它在等我们回应。|我们每说一句话，就多响一声。','那就试试，用手写。|先别出声，把想说的写下来。']
 };
 function extension(bank,shape,step,mood){
  const key=bank===coffeeReunion?'coffeeReunion':shape;
  const tense=mood==='悬疑'||['window','knock','dark','danger','tomorrow','bridge','pulse','clue','ghost'].includes(shape);
  const pool=[after[key],tense?after.mystery:after.question ].filter(Boolean).flat();
  return pool[step]
 }
 function direct(c,s,place){
  const {a,b,cold,shared,love}=c;
  if(/秘密|瞒着|隐私|底细|瞒了什么|不为人知/.test(s))return cold?'无可奉告。|别再问了。':'有些事我还没想好怎么说。|这件事，我想暂时留给自己。';
  if(/为什么.{0,5}(?:没来|失约|迟到|爽约)|怎么.{0,5}(?:没来|失约|迟到|爽约)/.test(s))return '我赶到了，只是迟了一步。|我在路上耽搁了。对不起，让你等了那么久。';
  if(/一个人走|独自走|丢下我|抛下我|一个人去/.test(s))return cold?'是。我习惯一个人走。|你别跟过来。':'我本来是这么想的。你愿意同行吗？|你肯陪我的话，我就等你一起。';
  if(/车票|让给你|票给你|拿着票/.test(s))return '那你怎么办？|要走就一起走。';
  if(/几时|几点钟|现在几点|现在什么时候/.test(s))return '我没带表。你赶时间吗？|不早了。再待一会儿就得走了。';
  if(/别碰|走开|离我远|别过来|别靠近|放开|冷静一下|一个人静/.test(s))return '好。我退后。|我就在这儿，不再往前了。';
  if(/放弃|我不要|我不想|我拒绝|不愿意|不可以|算了|别再|^不[。！!]*$/.test(s))return '那就到这里吧。|好，听你的。我不勉强。';
  if(/你是谁|你叫什么|你叫什|怎么称呼你|你的名字|请自我介绍/.test(s))return a.name+'。|叫我'+a.name+'就好。';
  if(b&&/我是谁|我叫什么|还记得我吗|认识我吗|认得我吗/.test(s))return b.name+'，我还认得你。|'+b.name+'。你在考我？';
  if(/这是哪|这里是哪|你在哪|在什么地方|到哪了|我们在哪/.test(s))return place?'这里是'+place+'。|应该还在'+place+'吧。':'我也刚到。得找个认路的问问。|我也想知道。';
  if(c.room&&factRecallQuery43(s)){
   const fact=commonFact43(c.room,c.cast.map(p=>p.id),s,c.safe);
   if(fact)return factDialogue43(c.room,fact,a.id)
  }
  if(/记得|回忆|还记不记得|上次|上回|我们经历/.test(s))return shared?'记得。「'+shared+'」那回，我到现在还忘不了。|你是说「'+shared+'」那次吗？':'哪一回？再给我一点提示。|你说的是哪件事？';
  if(/我(?:也|真的|好|一直|很|有点|挺)?(?:喜欢你|爱你)|你喜欢我|你爱我|做我.{0,2}朋友|交往|嫁给我|和我在一起/.test(s))return love?'我也喜欢你。|嗯。比你以为的还要早。':'我不想给你一个不诚实的答复。|很抱歉，我没法答应你。';
  if(/你骗我|骗人|你说谎|你在撒谎|骗子/.test(s))return '你说的是哪一句？|你是从什么时候开始怀疑我的？';
  if(/你相信我|你信我|信不信我|信任我/.test(s))return cold?'光凭你一句话？|给我一个信你的理由。':'我信。所以才想听你亲口说。|我愿意信你一回。';
  if(/我害怕|我好怕|我怕|好难过|想哭|我很累|好累|我不舒服|撑不住|我好冷/.test(s))return '先歇一会儿吧。我陪你。|我在。你不用硬撑。';
  if(/你没事|你还好|你怎么了|你受伤|你在哭|你疼吗|你累吗|过得怎么样/.test(s))return c.manner.burden?'有点累。让我歇一会儿。|本来不太好。现在好一点了。':'我没事。刚才吓着你了？|还好。你呢？';
  if(/对不起|抱歉|原谅|我错了|是我的错/.test(s))return cold?'我听到了。可我还没想好要不要原谅你。|我还需要一点时间。':'我接受。下次别让我一个人猜了。|我也有做得不好的地方。我们再试一次吧。';
  if(/别走|留下来|等一下|等等我|陪陪我|陪我一会/.test(s))return '好，我不走。|我等着。你慢慢说。';
  if(/一起走|跟我走|跟我来|一起去|跟上|要不要一起|陪我去|我们走|快走|一起回/.test(s))return cold?'去哪儿？先说清楚。|我有自己的路要走。':'好。你带路。|行，这回一起走。';
  if(/^(?:再见|晚安|明天见|我先走|我走了|告辞|拜拜)/.test(s))return '路上小心。|再见。到了记得报个平安。';
  if(/谢谢|多谢|辛苦了|感激/.test(s))return '举手之劳。|那下回换你帮我。';
  if(/你好|早安|早上好|晚上好|好久不见|^嗨|^嘿|^hello|^hi/i.test(s))return cold?'你好。找我有事？|有事就说。':'你好。等很久了吗？|嗨，今天过得怎么样？';
  if(/帮我|帮个忙|帮一下|求你|救我/.test(s))return cold?'你得先告诉我理由。|你凭什么认为我会帮你？':'我来。需要我做什么？|别急，先让我看看。';
  if(/怎么办|怎么做|什么办法|你觉得呢|你说呢|该如何|我们该/.test(s))return '先别急着选。我们还有多少时间？|我的意思是，先把眼前这件事办完。';
  if(/为什么|为何|怎么会|给我理由|为什么不/.test(s))return '因为我不想再赌一次了。|我怕再迟一步，就没机会了。';
  if(/真的假的|真的吗|当真|真的[？?]|确定吗|认真的吗/.test(s))return '嗯。你看着我，我可以再说一遍。|真的。我没开玩笑。';
  if(/怎么回事|发生什么|发生了什么|是什么情况|快说|说清楚|告诉我/.test(s))return '等一下，我从头说。|我只说自己看见的，你听完再决定。';
  if(/^(?:好[吧啊的呀]?|行|没问题|知道了|可以|当然|是|嗯+|我愿意|同意|答应你)[！!。]*$/.test(s))return '那就这么说定了。|好，我记住了。';
  if(/谁[呢啊呀?？]|什么人/.test(s))return '还不能确定。让我再看清楚一点。|我也想知道。';
  if(/何时|什么时候|几点|多久/.test(s))return '就在刚才。|没多久，还来得及。';
  if(/哪里|在哪|哪儿|去哪/.test(s))return '就在前面。要我带路吗？|沿着来路往回走，我带你去。';
  if(/听见|听到|看见|看到了/.test(s))return '嗯。先别声张。|刚才那一下？我也注意到了。';
  if(/继续|接着说|然后呢|说下去|后来呢/.test(s))return '后来我又折回去了一趟。|后来发生的事，我自己也没料到。';
  if(/吗|能不能|愿不愿意|可不可以|可以么|[?？]/.test(s))return cold?'你先告诉我，为什么问这个？|我不能答应你。':'让我先想一想。|我也有点拿不准。你怎么想？';
  if(/^[.。…—\s]+$/.test(s))return '没关系。我等你。|不想说的话，就先不说了。'
 }
 const toneMoves={
  自然:['侧过头，目光停了片刻。','往前挪了挪，轻轻点头。','顿了顿，把声音压低了些。'],
  温馨:['嘴角弯了弯，语气也软下来。','拢了拢袖口，让出身旁的位置。','望过去的时候，眼里还带着笑。'],
  轻喜剧:['故作严肃地清了清嗓子。','憋了半天，嘴角还是翘了起来。','夸张地叹了口气，偷偷瞄了眼旁边。'],
  伤感:['鼻尖一酸，低头缓了缓。','很慢地眨了下眼睛。','话音轻得几乎听不清。'],
  悬疑:['蓦地收了声，仔细听着周围的动静。','回头看了一眼，指尖有些发凉。','侧过身，确认身后没有人。'],
  冒险:['向前探出半步，又迅速收了回来。','视线顺着来路扫了一圈。','抬手比了个停下的手势。'],
  浪漫:['手指停在半空，又慢慢收回。','悄悄挪开目光，耳尖红了。','笑着低下头，两手背在身后。']
 };
 const mannerMoves={
  温柔:['等了片刻才轻声开口。','微微弯下腰，语气很轻。'],寡言:['短促地点了下头。','惜字如金，目光却没有移开。'],
  冷淡:['没抬眼，声调仍旧平平。','面上看不出什么变化。'],直率:['迎上对面的目光。','索性把话挑明。'],
  活泼:['扬起眉毛，尾音跟着扬了起来。','没忍住比画了两下。'],谨慎:['又确认了一遍才点头。','斟酌片刻，慢慢开口。'],
  傲娇:['别过脸，语气有点不自然。','抬了抬下巴。'],嘴硬心软:['嘴上还不肯松口，语气先软了。','偏过头轻轻哼了一声。'],文雅:['略一颔首。','慢条斯理地理好袖口。']
 };
 const solo={
  train:'一张票，够我走了。可我怎么还坐在这儿？|末班车。上回错过它，也下了这么大的雨。|还有两分钟。走吧，别再等了。|等一等，票背面写了什么？',
  knock:'有人？|奇怪，这声音怎么跟我的一模一样。|门是从里面锁上的。|不对。我明明没出声。',
  letter:'这字迹……是我写的？|封口上的印子还在。|信纸怎么是空的？|对着光试试。',
  rain:'又忘了带伞。|等雨停了再走吧。|这雨声，听久了倒有点困。|嗯？刚才好像有脚步声。',
  birthday:'祝我生日快乐。|今年的愿望，得替自己许一个。|好像还有点舍不得吹蜡烛。|就让它再亮一会儿吧。'
 };
 // Free-form hooks are short concrete fragments, never entire stage directions.
 function object(s){
  const noun=s.match(/(?:一[件只枚张把封本颗座个条串片支幅块双朵杯盒扇辆棵艘]|那[件只枚张把封本颗个条串片支块双盒扇]|[拾捡寻]到(?:了)?|发现(?:了)?|关于|为了|争夺|讨论|谈论|拿出(?:了)?)([\u3400-\u9fffA-Za-z0-9]{1,14})/)?.[1];
  if(!noun)return '';
  const clean=noun.replace(/^一[件只枚张把封本颗座个条串片支幅块双朵杯盒扇辆棵艘]/,'').split(/忽然|突然|居然|似乎|竟然|却|正在|向着|里面|上面|出现在|发生|展开|争论|争执|吵|掉|里有|出发|掉在|放在|究竟|该不该|有关|的问题|的事情|被|送给|想要/)[0];
  return clean.length>=1&&clean.length<=10&&!/应该|不该|他们|她们|有人|必须|先说|让|角色|开始|系统|指令/.test(clean)?clean:''
 }
 function pickSet(c,topic,setting){
  if(topic==='train'&&/只剩|只[有得]|一张|一人/.test(setting))return train;
  if(topic==='train')return ['车快开了，票带了吗？|刚才广播里喊的是我们那班车？','带了。还来得及。|快走，别赶不上了。'];
  if(topic==='ghost')return ghost;
  if(topic==='knock'&&/模仿|熟悉|名字|停电|重复/.test(setting))return knock;
  if(topic==='knock')return ['谁在敲门？|你也听到敲门声了？','先问问是谁。|等一下，外面好像不止一个人。','有人吗？请问找谁？|谁在外面？','奇怪，怎么一点动静都没了？|脚步声走远了。'];
  if(topic==='reunion'&&/咖啡/.test(setting)&&/信/.test(setting))return coffeeReunion;
  if(topic==='heart'&&(!c.love||c.cast.length>2))return arcs.truth;
  return arcs[topic]
 }
 function topicOf(s){return motifs.find(([re])=>re.test(s))?.[1]||''}
 function say(d,id,variant=0){
  const c=castContext(d,id);
  if(!c)return {text:'……',action:'没有人接话。'};
  const {a,b,lines,style,manner,safe,shared,cold}=c,one=!b;
  const last=lines.at(-1),cut=lines.findLastIndex(l=>l.kind==='cue'||l.manual);
  const source=lines[cut],manual=source?.kind==='say',msg=source?.text||'';
  const n=lines.length-cut-1,mine=lines.filter(l=>l.id===id),v=Math.max(0,Math.floor(Number(variant)||0));
  const used=new Set(lines.slice(-30).map(l=>l.text)),moves=new Set(mine.slice(-9).map(l=>l.action));
  const place=only(d.place,24),setting=source?msg:d.scene+' '+place,topic=topicOf(setting);
  const main=topicOf(d.scene+' '+place),shape=topic||main;
  const hook=object(setting),guarded=cold||['guard','masked','hurt'].includes(manner.key);
  const styles=['活泼','直率','温柔','文雅'],animated=styles.includes(style),short=style==='寡言'||style==='冷淡';
  const pick=(arr,i=v)=>arr[(i%arr.length+arr.length)%arr.length];
  const needle=only((last?.text||'').replace(/[！。？!?…]+$/,''),100);
  // A cue may ask a speaker to take the floor without changing the subject.
  const turnOnly=source&&!manual&&/先说|开口|先问|先回答|接话|继续说|先发言|接着说|先回答/.test(msg)&&!topic;
  const beatNo=turnOnly?lines.filter(l=>l.kind==='say').length:n;
  const bank=pickSet(c,turnOnly?main:topic,turnOnly?d.scene:setting);
  let words='',move='',special='',plain=false;
  function replies(...choices){words=choices.filter(Boolean).join('|')}
  const recalled=c.room&&!manual&&!n&&factRecallQuery43(setting)&&commonFact43(c.room,c.cast.map(p=>p.id),setting,safe);
  const prompt=turnOnly||!source?d.scene:msg;
  const recalledLine=homeVoice47.line(c,prompt,beatNo,manual)||commerceVoice46.line(c,prompt,beatNo,manual);
  const publicLine=factionVoice45.line(c,turnOnly?d.scene:setting,beatNo,manual)||kinVoice48.line(c,prompt,beatNo,manual);
  if(silentRole(a)){
   words='……';move=pick(['用手比了个稍等的动作。','抬眼看了看，微微摇头。','指尖悬在半空，过了一会儿才收了回去。'],mine.length+v)
  }else if(recalledLine){
   words=recalledLine
  }else if(recalled&&!/沉默|不说话|一言不发|闭口/.test(setting)){
   words=factDialogue43(c.room,recalled,id)
  }else if(publicLine&&!(manual&&factRecallQuery43(msg))){
   words=publicLine
  }else if(manual&&n===0&&source.id!==id){
   const directAnswer=direct(c,msg,place);
   if(directAnswer)words=directAnswer;
   else if(/车票|你先走|上车/.test(msg)&&main==='train')words='票给我了，你怎么办？|我不急着走。要走一起走。';
   else if(/开门/.test(msg))words='先等一下，让门外的人退后两步。|我来开，你小心点。';
   else if(/我(?:想|决定|要|打算)/.test(msg))words=cold?'你确定你想好了？|为什么偏偏是现在？':'什么时候动身？|想好第一步怎么做了吗？';
   else if(!topic&&hook)replies('你说的'+hook+'，能让我也看看吗？','原来你一直在意'+hook+'。');
   else if(!topic)replies(short?'我听着。':'你刚才停了一下。后面还有话，对吧？','还有一件事，我想听你亲口说。')
  }else if(source&&!manual&&!n){
   const quote=msg.match(/(?:说|喊|问|念|道|回答|开口)[了出着道句声：:，,\s]*[“「"]([^“”「」"\n]{1,70})[”」"]/);
   if(/沉默|一言不发|闭口|不说话|没有人开口/.test(msg)){
    words='……';move=pick(['动了动嘴唇，最终没出声。','垂下眼，慢慢捏紧了袖口。'])
   }else if(/追问|再问|逼问/.test(msg))words='刚才那句，你能再说一遍吗？|还没回答我呢。到底是怎么回事？';
   else if(/打断|插话/.test(msg))words='等一下。刚才那句话我没听明白。|让我先说完，好吗？';
   else if(/转移话题|换个话题/.test(msg))words='先不说这个了。明天有什么打算？|聊点别的吧。你这阵子还好吗？';
   else if(/接过|递给|递来|递出/.test(msg))words='给我的？|我现在就能看吗？';
   else if(quote&&!/敲门|门外|广播|喇叭|传来/.test(msg)&&(!c.cast.some(p=>msg.includes(p.name))||msg.includes(a.name)))words=quote[1];
   if(/发火|愤怒|生气/.test(msg))special='angry'
  }
  if(!words&&!n&&!manual&&!one){
   const spoken=setting.match(/(?:说|喊|问|念|道|回答|开口)[了出着道句声：:，,\s]*[“「"]([^“”「」"\n]{1,70})[”」"]/);
   const actor=c.cast.find(p=>setting.includes(p.name));
   if(spoken&&!/敲门|门外|广播|喇叭|传来/.test(setting)&&(!actor||actor===a))replies(spoken[1],'我想问你一句。'+spoken[1]);
   else if(/为什么.{0,5}(?:没来|失约|迟到|爽约)/.test(setting)&&actor&&actor!==a)words=direct(c,setting,place);
   else if(/[?？]/.test(setting)&&!topic)words=direct(c,setting,place);
   else if(/你是谁|叫什么名字|早上好|你好|晚安/.test(setting)&&!actor&&!topic)words=direct(c,setting,place)
  }
  if(!words&&one){
   const rows=solo[shape]||'奇怪，我总觉得有哪里不对。|好好想想。刚才漏掉了什么？|不行，还是得再确认一次。|原来如此。|差一点就忘了。|再给自己一次机会吧。';
   words=n===0&&hook&&!solo[shape]?'这'+hook+'……我好像在哪儿见过。|让我想想，'+hook+'怎么会在这里？':pick(rows.split('|'),n+v);
   plain=true
  }
  if(!words&&last?.id===id){
   const ownQuestion=/[?？]$/.test(last.text);
   if(shape==='train'&&n<3)replies('不用顾虑我。外面雨大，我会等雨停了再走。','快，检票口还开着。');
   else if(ownQuestion)replies('不着急。我可以等。','当我没问吧。','……算了，我换个问法。');
   else replies('还有一句。我刚才没说完。','说来好笑，我到现在手心还全是汗。','你就没什么想问我的？','我再想想。','好吧。让我从头说。')
  }
  if(!words&&bank?.[beatNo]&&!manual){
   const beat=bank[beatNo],options=Array.isArray(beat)?beat.slice(0,2):beat.split('|');
   words=options.join('|');
   if(Array.isArray(beat))move=beat[2];
   if(topic==='heart'&&c.love&&!n)special='love';
   if(topic==='fight'&&!n)special='angry';
   if(['ghost','knock','dark'].includes(topic)&&!n)special='nervous'
  }
  if(!words&&n===0&&shared&&/回忆|还记得|聊起过去|往事|从前|上次|上回/.test(setting))replies('你还记不记得「'+shared+'」那回？','「'+shared+'」那件事，我后来想过好多次。');
  if(!words&&!n&&source&&!manual&&!topic){
   if(/安静|静下来|缓和|握手/.test(msg))replies('现在好多了。咱们坐下来谈吧。','算了，我也不想再争了。');
   else if(/紧张|凝固|僵住|诡异|尴尬/.test(msg))replies('先等等。这儿有点不对劲。','怎么忽然都不说话了？');
   else if(/声音|响|动静|尖叫|呼救/.test(msg))replies('刚才那是什么声音？','嘘，你听。又响了。');
   else if(/笑/.test(msg))replies('你这么一笑，我也有点想笑了。','笑什么？也说给我听听。');
   else if(/发现|看见|出现|落下|掉下来/.test(msg)&&!hook)replies('你也看到了？','别动，让我再看一眼。');
   else if(/跑|冲|转身|走远/.test(msg))replies('等等！你还没听我说完。','别走那么快，等我一下。')
  }
  if(!words&&n<4&&!manual&&!bank&&hook){
   words=['你留意过'+hook+'吗？|说起'+hook+'，我有件事想问你。','留意过。怎么忽然问起这个？|嗯。你也在想这件事？','我想弄清楚，这里面到底有什么缘故。|有个地方我始终没想明白。','说来听听？|你先说，咱们看看想的是不是一回事。'][n]
  }
  if(!words&&n===0&&place&&!topic&&!source)replies('没想到，会在'+place+'碰到你。','你也来'+place+'了？');
  if(!words&&n===0){
   if(guarded)replies('你怎么找到这里的？','先站在那儿。你想谈什么？');
   else if(shared)replies('你还记得「'+shared+'」那次吗？','上回「'+shared+'」的事，我还想问你一句。');
   else if(source)replies('等一下。我得看看发生了什么。','怎么偏偏是这个时候……');
   else replies('来得正好。有件事，我想听听你的意见。','等很久了吗？')
  }
  const completed=bank?.length||(hook?4:0);
  const rest=Math.max(0,beatNo-completed);
  const nextPart=!manual&&completed&&beatNo>=completed&&extension(bank,shape,rest,d.mood);
  if(!words&&nextPart)words=nextPart;
  if(!words){
   const q=manual&&n<3?direct(c,last?.text||'',place):'';
   const specialAnswer=/你走|我走|先走|车票|上车/.test(needle)&&shape==='train'?'我们一起走。票的事，我去问问。|让我自己选，好吗？':
    /地址|写信/.test(needle)?'好。等会儿把地址写给你。|我一定会回信的。':
    /想听|说说|说来|你先说|我在听|有话|还想问|没说完/.test(needle)?'你那天走的时候，我追出去过。|我本来想问，你还愿意和我一起回去吗？':
    /一起回去|一起走/.test(needle)?'好。一起。|我还以为你不会问了。':
    /你呢|你怎么样/.test(needle)?'我？比刚才好多了。|我还想再留一会儿。':'';
   const follow=manual?direct(c,msg,place):'';
   const first=!manual?'':n>2?'':n===1&&follow&&/对不起|道歉/.test(msg)?'谢谢你肯听我说完。|我知道。这次我不会再逃了。':specialAnswer||q;
   if(first&&first.split('|').some(t=>!used.has(t)))words=first;
   if(!words){
    const walk=[
     '有一阵子，我一直以为你不会来了。','那你怎么还在等？','不想等你真来了，连个说话的人都没有。','有时候真拿你没办法。','那就再陪我走一段吧。','好。这回你挑路。','走慢一点。我还有件事想问你。','问吧。趁我还没改变主意。','下次咱们再见，你还认得出我吗？','你隔老远就会跟我招手，我怎么可能认不出？',
     '我还以为没人留意过。','当然留意过。你每次都用左手。','下回我偏用右手试试。','那我就先跟你招手。'
    ];
    const step=completed&&!manual?rest-(after[bank===coffeeReunion?"coffeeReunion":shape]?.length||0)-4:Math.max(0,n-1);
    words=pick(walk,step+v);plain=true
   }
  }
  const options=words.split('|').filter(Boolean).map(s=>s.replaceAll('{name}',a.name));
  const allowed=options.filter(t=>safe(t)&&maskVoice(a,t)!=='……');
  const fresh=allowed.filter(t=>!used.has(t));
  const takes=fresh.concat(allowed.filter(t=>used.has(t)));
  const offset=plain?0:(cold||style==='谨慎'||style==='活泼'||short&&!bank)&&options.length>1?1:0;
  let text=pick(takes.length?takes:options,plain?0:v+(fresh.length>1?offset:0))||'……';
  if(!c.observer&&text!=='……'){
   if(bank&&!manual&&!mine.length&&!n){
    const intro=({傲娇:'哼，',嘴硬心软:'先说好，',活泼:'哎，',文雅:'且慢。',谨慎:'等一下，',冷淡:'听着。'})[style];
    if(intro&&!/^(哎|哼|先|听|等|且慢|好久不见|你好|生日快乐)/.test(text))text=intro+text;
    if(guarded&&!move)move='先确认了一遍周围的动静，没急着靠近。'
   }
   const addr=b&&intentCalls(a).find(([k])=>k===b.id)?.[1];
   const prefix=(special&&a[intentEmotion(special)])||(!mine.length||mine.length%5===0?a.voiceCatch:'');
   if(prefix&&!text.startsWith(prefix))text=intentPrefix(intentClean(prefix))+text;
   if(addr&&!text.includes(addr)&&mine.length%3===0)text=intentPrefix(addr)+text;
   const tail=only(a.voiceEnd,10);
   if(tail&&!text.replace(/[。？！!?]+$/,'').endsWith(tail))text=text.replace(/([。？！!?]*)$/,(_,s)=>tail+(s||'。'));
  }
  if(!safe(text)||maskVoice(a,text)==='……')text='……';
  if(!move||text==='……'&&!silentRole(a)||moves.has(move)||v%3===2){
   const mood=d.mood==='浪漫'&&!c.love?'自然':d.mood;
   const voice=mannerMoves[style]||[],verbs=stageManners[manner.key].slice(1).map(s=>s+'。');
   const cues=(toneMoves[mood]||toneMoves.自然);
   const motions=guarded?verbs.concat(['谨慎地往后让了半步。'],voice,cues):animated?voice.concat(cues,verbs):voice.concat(verbs,cues);
   const all=motions.concat(toneMoves.自然,stageManners.calm.slice(1).map(s=>s+'。'));
   const pool=all.filter(m=>!moves.has(m)&&safe(m)&&(!silentRole(a)||!/话|开口|音|应了/.test(m)));
   move=pick(pool.length?pool:all,v+Math.floor(mine.length/2));
  }
  return {text,action:safe(move)?move:'停了一下。'}
 }
 return {line40:say,stageContext40:context}
})();
