'use strict';
// A small mystery has a visible discrepancy, a second observation, a question
// and a closing image. No scene transfers a prop or a character. Inventory,
// meetings and who learns the answer are resolved by the room engine.
const {loomSeed,loomScene,loomChoices}=(()=>{
 // title, surface, truth, public detail, question, closing gesture, tone
 const collections={
 fantasy:[
  ['回航时少一颗星','归航的人都说，数到第七颗星时，天上总要暗一小块。','每到换班，守塔人就用黑布遮住一盏引航灯，给迷路的幼鸟让出回巢的夜色。','把几次归航的时辰排在一起，星光每次都只断了半刻。','怎么连暗下去的时辰也一样？','低低数到六，空出一小段寂静，才接着数了下去。','warm'],
  ['向上落的雨','有人亲眼见过，同一阵雨里，有几滴水会离开地面，飞回云里。','云上的老水车还在转。叶片兜起下层的积水，每转一圈，就把一点水花送回上空。','每逢水珠飞起，远处就会传来三声吱呀，第三声最轻。','为什么每次都是三声？','抬起一根手指，在空中慢慢绕了一圈。','odd'],
  ['守夜人的空白','守夜人交班时总要唱一首歌。偏偏到了最后一节，所有人都会停下来。','那一节留给走散的旅人。谁在夜色里接上歌，守夜人就循着声音去接谁。','停顿虽长，可无论谁领唱，最后那个音都没有落稳。','空出来的一节，该轮到谁？','指尖打着拍子，到了末尾，轻轻一抬。','warm'],
  ['白昼的第二道影子','午后出现过两次一模一样的钟楼影子，第二次晚了整整一刻。','城外搁浅的镜船被风推转了半圈。照回城里的那道光，正好经过钟楼。','两道影子里，尖顶上那面旗恰好朝着相反的方向。','连旗上的缺口都换了边，怎么解释？','伸手比了比光的来路，又把掌心翻了过来。','odd']
 ],
 city:[
  ['不停站的末班车','明明拆掉了站牌，末班车经过那条街时还是要轻轻按两下喇叭。','站牌拆走后，夜班面包师照旧靠那两声喇叭掌握出炉时间。几位司机轮流把这件事记在了交班簿上。','只有夜里往回开的那趟车会响两声，节假日却总是静悄悄的。','这两声究竟是给谁听的？','屈起手指，在膝上轻轻敲了两下。','warm'],
  ['星期三的空位','露天电影院每逢星期三总有一张座位不卖，位置却次次不同。','放映员在替一位视力渐弱的老观众试座位，想找出看字幕最清楚的地方。','空着的座位一排排往前挪，每次只挪一排。','为什么要一点点往前挪？','下意识往旁边让了让，给后来的人留了个好位置。','warm'],
  ['慢六分钟','街口的两面钟背靠着背，朝车站的那一面总比另一面慢六分钟。','朝车站的钟面背后留着旧标记。修钟的人查出，那曾是地下排练厅给演员看的倒计时，散场铃比街上晚响六分钟。','报时的声音只有一次。若只凭耳朵，绝不会猜到这里有两种时间。','哪一边先开始走慢的？','不再急着估算早晚，安静地等了一分钟。','odd'],
  ['临时改道','通往河堤的路修好了，沿途的绕行通知却一夜之间全换成了新的。','河堤上正在做一场紧急疏散演练。有人错把下周的通知提前整整七天贴了出来。','通知上的日期改了，星期却和旧的一模一样。','日期怎么恰好差了七天？','把以后几天的日子在心里挨个过了一遍。','risk']
 ],
 campus:[
  ['掌声早了半拍','校园广播里那场独奏还剩半小节，掌声却提前响了起来。','录音来自彩排。台下只有一位听众，是第一次听到孩子把整首曲子弹完的家长。','第一下掌声很孤单，后头隔了好一会儿，才有人跟着鼓掌。','那天坐在台下的，究竟有几个人？','等周围彻底静下来，才轻轻合了一下掌。','warm'],
  ['毕业照外的人','有人在谈论一张旧毕业照。全班都在笑，目光却齐齐落在镜头左边。','摄影师身旁的老校工在学大家做毕业手势，怎么都比不对。那天全班笑得最开心的一张，也把那双手的影子照了进去。','最后一排的人都略微踮着脚，像是怕前面的人挡住什么。','镜头左边到底站着谁？','试着摆出一个端正的手势，自己先笑出了声。','warm'],
  ['消失的十七号','校际接力赛的播报从十六号跳到了十八号，可最后一棒偏偏有观众在喊十七号。','十七号是两校共用的陪跑员。参赛名单里没有这个号码，两边的队员却都和那人一起跑过清晨的操场。','两边看台上传来的呼喊一前一后，叫的都是同一个号码。','两支队伍怎么会替同一个人加油？','脚下换了个步子，慢慢把节奏调到跟旁人一样。','odd'],
  ['没人报名的选修课','一门选修课从未开放报名，期末展上却年年有它的位置。','校友们把尚未完成的作品留给下一届续下去，借了早已停开的课名，才好在展览里认出彼此。','那门课每年参展的题目都只比上一年多一个字。','今年多出来的那个字是谁加的？','心里试着给那个题目又接了一个字。','odd']
 ],
 east:[
  ['迟归的一剑','试剑坪传出一个怪谈。人人收剑以后，山间还会多响一声剑鸣。','崖壁里埋着半段旧剑。风从剑脊的细孔穿过去，恰好应了收剑时那一声。','传闻里偏偏有三天例外。那三天，山上的幡都垂得笔直。','没有风的时候，那一声去哪儿了？','把手拢在耳边，听了片刻风声。','odd'],
  ['没人守的关','山门最后一关从来无人把守，每年却总有几名弟子停在关前。','最后一关以两人为一组。先到的人若肯折回去陪落后的同伴，名字才会一同登记。','每次关门，当值的人数过了山上的人，还要再往山下望一阵。','关前的人是在等谁？','走出两步又停下，回头看了看身后的路。','warm'],
  ['逆流灯','放河灯那一夜，有三点灯火逆着水势，一路去了上游。','渡口人在三只空灯底下系了细线，牵出一条避开暗礁的水路。入夜赶路的人沿灯便能靠岸。','三点光之间的距离始终没有变，转弯时倒像是约好了一般。','水流有快慢，灯怎么走得这样齐？','用指尖在掌心描出一条弯弯的水路。','risk'],
  ['雪夜传花','今年报春的消息先从背阴的峰顶传来，比山下足足早了半月。','山顶守药圃的人引了温泉水暖地。那一枝抢先开的花，是给山下久病的故人报平安的。','开花的消息下山时，送信的人一路只问哪条路通往医馆。','一封报春的信，为什么急着送去医馆？','将两手拢在一起，给指尖呵了点暖气。','warm']
 ],
 palace:[
  ['漏掉的鼓点','宫宴散场前的那通鼓，末尾总要少敲一记。','先前有位年迈的乐师起身慢，少的那一记是留给他扶稳鼓架的工夫。后来换了人，规矩却一直留了下来。','最后一下虽然听不见，后面的乐声却照旧等足了一拍。','既然少了一记，怎么还得等？','抬起指节，又在最后一拍轻轻收了回来。','warm'],
  ['两份春榜','今年春榜先后宣读了两遍，名次一字未动，谢恩的却换了一批人。','一份榜录的是绣样，一份录的是染色。掌事特意让两处工坊各领一次赏，免得染坊的功劳又被漏下。','诵读的人每念完一个名次，都要把末尾的称谓换掉。','同一个名次，怎么会有两种称呼？','默默把险些漏掉的那个名字又念了一遍。','warm'],
  ['雨里的红灯','通往西苑的长廊，每逢大雨，尽头就要多挂一对红灯。','长廊有一段砖下积水，值夜人用灯影在水面上的长短来判断何时该封路。','廊下的人都低头看着地面，没一个抬眼看灯。','灯挂得那么高，为何人人只往脚下看？','停了停，特意留心了一眼脚下。','risk'],
  ['偏了一寸','今年礼官排定的班次与往年一样，最末那排人却都往东让了一寸。','旧殿的大门刚修过，门扇比从前宽了一寸。末排的人悄悄挪步，替抬轿的人留出了转身的余地。','队伍往东挪时，最先点头的人一直站在门外。','谁最先察觉那一寸不够？','侧身留出一点空隙，等身边的人先过。','odd']
 ],
 future:[
  ['零号乘客','无人驾驶的末班车每次启动，都会先向零号乘客问好。','零号是旧时人工驾驶席的编号。最后一位司机退役时，乘客们申请保留了这声问候。','问候过后总留着两秒空白，旧版线路里，这两秒原本属于司机应答。','这两秒钟，原先该谁来回答？','在心里回了一声很轻的问候。','warm'],
  ['蓝色的九秒','城区夜景的公开回放里，每到整点，整片天空就会蓝上九秒。','天幕维护组在九秒里逐个轮换光源。那层蓝光是给迁徙鸟群留下的方向标记。','九秒快结束时，蓝光总要向北收窄成一条线。','那条线为什么永远朝北？','抬起头，在心里辨认了一遍方向。','odd'],
  ['不存在的楼层','客运升降舱的楼层播报中，夹着一个早已注销的站名。','工程组恢复了中间层的紧急停靠点。播报程序没有新录音，只好暂时沿用旧称呼。','那句播报里，人声后面还藏着一阵换气扇的杂音，别的楼层都没有。','那段声音是哪一年录的？','耐心等了一阵，留意那些常被人忽略的杂声。','risk'],
  ['先来的回声','轨道城庆典直播时，倒数还没结束，画面里已经有人在欢呼。','两座轨道城通用了庆典画面，各自却按本地校时。导播切错了其中一路。','欢呼响起的瞬间，舷窗外的日照方向也跟着换了。','在同一扇窗前，日光怎么会突然掉头？','在心里重新数了一遍，数到零才缓缓吐气。','odd']
 ],
 waste:[
  ['晚到的炊烟','旧营地撤空许久，每逢车队回程，那边却总能看见一缕炊烟。','流动修理队借旧炉给归途的司机热水。炉子离得远，烟先到了，人才慢慢赶到。','刮逆风时，烟出现得比平时更早，似乎有人一直算着车队的脚程。','撤空的营地里，谁还惦记着车队几点回去？','把手拢成捧杯的样子，掌心慢慢暖了起来。','warm'],
  ['多出来的一次点名','避难所每天点名两回。昨晚多点了一回，偏偏一个名字也没喊。','夜班正在练习断电后的静默清点。每个人只需把前一个人的手势传给下一个人。','那一回清点格外慢。隔上片刻，才会从队尾传来一声轻响。','除了报名字，还有什么办法认出所有人？','在身侧做了一个很小的手势，停了一会儿才收回。','risk'],
  ['反着走的车辙','往北的旧路早已封了，巡路的人却说，最近又多了往回走的车辙。','风把一段旧轨道上的沙吹净了。那些印子是撤离前拖车倒着出库时留下的。','说起车辙的位置，人人都指向同一道弯，连歪出去的角度也分毫不差。','要是每回都有人回来，车轮怎么一次都没偏过？','放慢脚步，把来路和去路倒过来想了一遍。','odd'],
  ['夜里亮过的窗','很久没有供电的旧楼，昨晚有一排窗从东到西依次亮过。','山路上的巡夜车经过弯道，车灯正好扫过那排还没碎的玻璃。那里已经可以通车了。','光只掠过上头的窗，低处始终黑着。','为什么偏偏底下一层没亮？','用目光从左到右慢慢量过一遍。','odd']
 ],
 island:[
  ['退潮时的座位','码头边的老长凳总有人挪动，每天只往旁边挪一点，半个月又回到原处。','看海的老人每天照着潮位挪凳子，好让坐轮椅来的朋友也能看清浅滩里的鱼群。','每回潮水到了最高处，长凳就离海最远。','挪凳子的人，怎么把潮水算得这么准？','把目光放低了些，试着从坐下时的高度看出去。','warm'],
  ['没有船的汽笛','雾里响过三次汽笛，港口当天却没有一条船离岸。','守堤人修好了旧雾号，三次试鸣刚好给海面上走散的小艇指了方向。','三次声音的长短各不相同，朝向却好像始终没有变。','发出声音的地方，真的在海上吗？','闭了一会儿眼睛，试着只凭声音分辨远近。','risk'],
  ['海风寄错的歌','沙滩两头的人说起昨晚那支歌，旋律一样，歌词却差了整整一段。','老渔工和从外地回来的孩子隔着海湾对唱，各唱了自己记得的那一版。风把两段歌吹向了不同的岸边。','两句开头的尾音一个高，一个低，后头的节拍却恰好接得上。','那两段声音，有没有可能来自不同的人？','顺着记忆中的拍子，把两段旋律在心里接了起来。','warm'],
  ['第十二次靠岸','码头里的人认定渡船昨天只来了十一回，山上的人却数出了十二回。','渡船末班后折返了一小段，把落在船上的行李递给追来的人。船头停在转角，码头里看不见。','多出来的一回，只亮了船头的灯。','最后那次停了多久？','朝远处看了一眼，刻意把视线往转角多送了一程。','odd']
 ],
 any:[
  ['小声些','有个传闻越传越短，最后竟只剩下三个字，叫人小声些。','有人在替刚睡着的孩子传话。从屋里到外头，每过一个人，声音就轻一点，话也少几个字。','说到那三个字时，连最爱说笑的人也会下意识压低声音。','最先听见这话的人，当时离得有多近？','做了一个噤声的手势，随即轻轻笑了一下。','warm'],
  ['没人赴的约','同一个时辰，先后有好几个人来问路。每个人问的都是回去的路。','带人认路的师傅临时改了考题，要大家各自找一条回程的近路。约定碰面的地方就是起点。','他们问得最仔细的，恰好是刚刚走过的那段路。','既然才走过，为什么还要问？','在心里默默走了一遍来时的路。','odd'],
  ['迟了一天的祝贺','所有人都说庆祝已经结束，偏偏还有人郑重其事地道贺，整整晚了一天。','昨天负责照应大家的人一直忙到散场。今天这句祝贺，是大家特地留给那个人的。','昨天受贺的人，今天反倒站在了最前头。','这两天被祝贺的，会是同一个人吗？','想起那个常常落在最后的人，决定下次先等一等。','warm'],
  ['绕远的近路','走近路的人迟迟没到，绕远路的人反倒先回来。这样的事已经发生了两回。','近路上有一段窄口，只容一人通过。每逢两边同时来人，谁都抢着给对面让路。','迟到的人说起路上的事，提得最多的竟是别人多么客气。','要是路上没人，会不会反而快些？','往旁边退开一步，这回干脆用手势示意对方先走。','odd'],
  ['三次敲响','每当夜里响起三下敲击声，附近的人就会不约而同地停下手里的事。','曾有两位邻居相约，每晚隔墙敲三下表示平安。后来一整条街都养成了等那声回应的习惯。','第三声过后还会有一下很轻的回响，隔的时间总不一样。','最后那一声，是回音还是有人在答？','用指尖敲了三下，留出足够长的空当。','warm'],
  ['错开的脚步','有人听见脚步声一前一后，两道声音之间的距离却越来越远，随后又慢慢合拢。','一位长辈正陪着孩子练习走路。每走几步就先行一段，再等孩子自己追上来。','前一串脚步总是匀的，后一串走得磕磕绊绊，偶尔还夹着笑声。','前面的人是在赶路，还是特意停下来等？','走了一小段，才发现自己也在照着那一慢一快的节拍落脚。','odd']
 ]
 };
 const bySurface=new Map();
 for(const [genre,rows] of Object.entries(collections)){
  for(const [title,surface,truth,trail,doubt,echo,tone] of rows)bySurface.set(surface,{genre,title,surface,truth,trail,doubt,echo,tone});
 }
 // Once the bespoke stories for a setting have run, community activities
 // can supply more. Space repeated setups well apart on long timelines.
 const localCases=[];
 const activities=['围棋会','旧物集市','赏月会','游园会','花展','迎新宴','故事会','合奏会','灯会','书画展','茶会','百家宴'];
 for(const x of activities){
  const variants=[
   ['多留一刻','原定的'+x+'散场后，主持人把全场的人都留了一刻钟。','一个孩子走散了。为了让家人早点寻到孩子，众人暂时留在原处，直到远处有人报了平安。','主持人把同一段开场白又讲了一遍，目光却一直朝着出口。','主持人在等谁点头？','环顾四周，确认身旁的人都还在。','warm'],
   ['先到的回礼',x+'还没开始，已经有人收到了散场的回礼。','负责筹备的人请先到的人替迟归的同伴捎一份心意。没能赶上这场聚会的人，反倒最早收到了回礼。','最先拿到回礼的那几个人，都没来得及入场。','谁会事先知道哪些人来不了？','想起一个很久没见的人，心里有了个小小的打算。','warm'],
   ['两处开场','街坊说今年的'+x+'搬了地方，可老地方那边也准时开了场。','早年筹办的人聚在旧址，照着头一届的规矩重办了一场，庆贺老朋友久别重逢。','两处开场时说的头一句话一样，落款的年份却隔了好些年。','有人记得那一年发生过什么吗？','屈指算了算那些年头。','odd'],
   ['空着的首席',x+'开场时，所有人都向最前头一个空着的座位行了礼。','从前出钱把场地保留下来的人从未露过面。每逢相聚，众人都记得给那位无名的朋友留一个位置。','座位边没有写上名字，只有一笔很小的数目。','到底是什么数目，需要这样郑重地记住？','用指尖在空中一笔一画写了个“谢”字。','odd'],
   ['远路上的灯',x+'结束后，所有人都从离家最远的出口散了。','近路上有一段石阶松动了。为了让人少走险路，守夜人沿着另一条路挨个点灯。','领路的人每走一段，都要回过头去数一遍人数。','走大路本来更快，为何谁都不肯走？','站定了，回头看了一眼。','risk'],
   ['少了半场','一提起前些天的'+x+'，有的人说只坐了一会儿，有的人却说待了大半天。','那天临时加了一场，特地为赶工到很晚的人重演开头最热闹的片段。','所有人都记得开头的笑声，可有一半人始终没见到主持人谢幕。','他们进场的时候，天还是亮的吗？','把各人提过的时辰串起来想了一遍。','odd']
  ];
  variants.forEach(([tag,surface,truth,trail,doubt,echo,tone],variant)=>{
   const card={title:x+' · '+tag,surface,truth,trail,doubt,echo,tone,genre:'any',variant,activity:x};
   bySurface.set(surface,card);localCases.push(card)
  })
 }
 // A plan can suggest an avenue of enquiry without making the goal, its
 // wording, the owner's past or a third person's motives common knowledge.
 const leads=[
  [/航|旅行|远方|探险|路线|探路|地图|群岛|故乡|家乡|归家|回家|归乡|带路|护送/,[
   ['归途的岔口','两拨人从同一个地方出发，走了两条不同的路，却都声称自己一路没拐弯。','旧路绕山，新路穿山，两队人走的是不同年份的路。','两队人提到的那棵树，一队说才过肩头，一队说已能遮住半条路。','他们出发的，真是同一天吗？','抬手比了比记忆中那棵树的高度。'],
   ['路标背面','远行的人都记得路上的标记，回来时却十有八九会错过同一个转弯。','带路的人只在去程那面留了记号。背向来路，原本两条分明的小径恰好叠在一起。','转弯前后只差三步，望见的远山轮廓却大不相同。','站到另一头再看，还是这条路吗？','闭上眼，把来路和去路在心里倒过来又走了一遍。']
  ]],
  [/歌|声音|唱|旋律|琴|演奏|乐曲|音乐|曲子|谱/,[
   ['失落的尾音','两位老人记得同一支小调，唱到结尾却怎么都合不上。','那支小调本来就是两人轮唱。一人收尾的地方，正是另一人开口的地方。','一个人停下换气时，另一个人总会提前半拍接上。','把这两段错开一点，会怎样？','在心底哼着那段小调，悄悄让出了半拍。'],
   ['听错的字','会唱一首老歌的人很多，惟独开头第一个字，谁也说不清。','第一声是唱歌的人学着鸟叫逗孩子，后来的人跟着学，便也把它当成了歌词。','学唱的人一到开头，都不约而同地拢起了双手。','有人听清那一声是怎么发出来的吗？','把手拢在唇边，试着辨认那阵小小的颤动。']
  ]],
  [/治疗|治好|治病|医|重病|痊愈|康复|药|救人|植物|银斑|花草/,[
   ['石阶上的新绿','同一片地方，只有最常被人踩过的那两级石阶旁还长着新芽。','每天有人提着水经过，歇脚时，总有几滴水沿着石阶的裂隙渗下去。','两级石阶相隔很远，石面却都有过相同的水痕。','这些水痕从哪里来？','弯下腰，留心脚边一点不起眼的绿。'],
   ['两次花期','一群人说花谢了，另一些人却坚持花才刚开。两边说的明明是同一丛枝叶。','两株花沿着同一根旧木交缠生长，枝叶混在一起，花期却恰好错开。','有一条枝的影子始终歪向另一侧。','把枝头一路看到根脚，能看出什么？','弯起两根手指，学着那两条枝的模样，先交错，再分开。']
  ]],
  [/守护|保护|阻止|避免|安全|营救|危机|危险|逃离|坠|拯救|抢救|灾难/,[
   ['第二次示警','前后两声示警从同一个方向传来，听到第二声的人反而先停了下来。','第一声来自远处，第二声是附近的人接力传回，提醒听见的人别再往前走。','第二声短了许多，尾音却比第一声高。','第一声和第二声之间隔了多久？','先望向人群最外头，才回过身去。'],
   ['逆行的几个人','大家都在往外赶，只有几个人沿着人流的边缘往回走。','撤离的队伍少了一排人。有人认出了空出来的位置，正沿路回去接他们。','折回去的人并不相识，可他们数人数时，手都停在了同一个方向。','那里原先站的是谁？','在人群边上多看了一阵，才收回目光。']
  ]],
  [/家人|亲人|父|母|弟弟|妹妹|兄|姐姐|身世|失踪|失散|亲生|遗物|往事|故人|记忆|回忆|寻找|来历|失去|真相|线索/,[
   ['记忆里的旧称','几位从远处回来的人，都把同一个地方叫作一个早已废弃的名字。','那个旧称原先指的是一户常替行人捎口信的人家。后来屋子没了，托人传话的习惯却留了下来。','说起那个旧称时，年长的人都会先问，此番有没有带话给谁。','这个名字，早先指的是什么？','把那个久违的旧称在心里轻轻念了一遍。'],
   ['离开前的约定','有人每年都在同一天回来问一句，旧日的邻居是否还有人记得那个约定。','当年大家曾约好，谁先回去，谁就在老地方多等一天，好让后来的人也找得到同行的伙伴。','问起这件事的人，无论路上如何匆忙，都会留到第二天才走。','多等的那一天，留给了谁？','走出几步，又回头望了望。']
  ]],
  [/好友|朋友|友谊|和好|和解|道歉|感情|爱|告白|喜欢|关系|亲近|相识|陪伴/,[
   ['留给后来的人','每次聚会总有人提早走，空出来的位置却一直有人照看。','早走的人和迟来的人约好了轮流照看家中的长辈，好让两人都有机会与旧友见面。','每次来晚的人，进门时都先问一句，先走的人有没有吃饱。','两个人明明从不碰面，怎么这样熟？','又往旁边留了一点位置。'],
   ['没送到的问候','两个人轮流托人问好，谁都没等到对方回话。','他们以为对方不便见面，托付的最后一句都是不必等回信。捎话的人只好一次次把回音留在自己这里。','捎话的人每回都要确认一遍，到底要不要等答复。','他们说完问候，还交代了什么？','想了一会儿，决定把下次见面时的第一句话说得明白些。']
  ]],
  [/学习|学会|训练|考试|修炼|比赛|胜利|画|写|制作|成为|完成|进步|成功|第一|突破/,[
   ['最后一道题','跟着同一个人学本事的几名学生，最后一次考验的内容却没两个人相同。','最后一题由每个人自己出。要交代的是当初最想学会什么，如今又能做到哪一步。','学得最久的那个学生，挑的偏偏是入门第一课。','谁有权决定最后一道题？','把最早学过的那一步从头又练了一遍。'],
   ['没有名次的较量','比试结束时，旁人争着问谁赢了，场上两个人却都说自己输了。','两人各自拿上回的成绩和这回比较，谁都还差一点才够得着自己的目标。','两个人从头到尾都没问过对方的成绩。','他们拿什么来分输赢？','在心里定了一个小一点的目标，想等下一次再试。']
  ]]
 ];
 for(const [,rows] of leads)for(const [title,surface,truth,trail,doubt,echo] of rows){
  bySurface.set(surface,{title,surface,truth,trail,doubt,echo,genre:'goal',specific:true})
 }
 function loomSeed(r,a,b,genre,subject=''){
  const theme=r.map?.theme;
  const family=Object.hasOwn(collections,genre)?genre:Object.hasOwn(collections,theme)?theme:typeof calFamily==='function'?calFamily(w):'any';
  const names=new Set(),facts=new Set();
  for(const t of r.lines||[]){names.add(t.title);facts.add(t.surface)}
  const match=subject&&leads.find(([re])=>re.test(subject));
  if(match){
   const choices=match[1].filter(([title,surface])=>!names.has(title)&&!facts.has(surface));
   if(choices.length){
    const [title,surface,truth]=choices[Math.floor(Math.random()*choices.length)];
    return {title,surface,truth,genre:'goal'}
   }
  }
  const available=[...bySurface.values()].filter(o=>!o.activity&&!o.specific&&(o.genre===family||o.genre==='any'));
  const fresh=available.filter(o=>!names.has(o.title)&&!facts.has(o.surface));
  const local=fresh.filter(o=>o.genre===family);
  let options=local.length?local:fresh;
  if(!options.length){
   const extra=localCases.filter(o=>!names.has(o.title)&&!facts.has(o.surface));
   const recent=(r.lines||[]).slice(0,6).map(t=>bySurface.get(t.surface)).filter(Boolean);
   const unique=extra.filter(o=>!recent.some((v,j)=>v.activity===o.activity||j<4&&v.variant===o.variant));
   options=unique.length?unique:extra.length?extra:available
  }
  const tone=({'温馨日常':'warm','悬疑冒险':'odd','戏剧冲突':'risk'})[r.style];
  const roll=options.flatMap(o=>tone&&o.tone===tone?[o,o,o]:[o]);
  const card=roll[Math.floor(Math.random()*roll.length)];
  return {title:card.title,surface:card.surface,truth:card.truth,genre:card.genre}
 }
 bySurface.set('停摆十年的怀表，表盖内侧浮出了一个熟悉的名字。',{
  title:'银色怀表',genre:'sample',specific:true,
  trail:'那几个字刻得极浅，只有斜着迎光才能看清。落款的最后一笔，恰好指着表盘上的六。',
  doubt:'这最后一笔，你看，为什么偏偏指着六？',
  echo:'把日期记在信封上。那封迟到了十年的信，终于等到了回音。'
 });
 function loomChoices(r,t,a,b){
  const c=who(a),guarded=(c?.traits?.[3]??50)<35;
  const thing=doorName(t),whoElse=b?getLabel(b):'对方';
  return [
   {id:'tell',label:(guarded?'犹豫片刻，把':'主动把')+'知道的内情告诉'+whoElse},
   {id:'hide',label:'只承认见过这条线索，隐去最关键的部分'},
   {id:'ask',label:'先反问'+whoElse+'是怎么发现'+thing+'的'},
   {id:'leave',label:guarded?'沉默片刻，转身结束谈话':'拒绝再谈，转身离开'}
  ]
 }
 const end=s=>s&&/[。？！…!?」”]$/.test(s)?s:s+'。';
 const clean=s=>String(s??'').trim();
 const doorName=t=>{
  const known=bySurface.get(clean(t.surface));
  return known?'「'+known.title+'」':'这件事'
 };
 function loomScene(r,t,beat,a,b,opts={}){
  const c=who(a),d=b?who(b):null,A=c?.name||'那人',B=d?.name||'',both=!!d;
  const trust=both?trustOf(r,a,b):50,guarded=trust<38,warm=trust>=72;
  const traits=(c&&r.log?psyche(r,a)?.traits:c?.traits)||[];
  const direct=traits[3]>59,shy=traits[0]<35||traits[3]<33,cautious=traits[2]<37||traits[7]<32;
  const cold=guarded||traits[6]<28;
  const route=beat==='choice'?opts.choice:t.route,known=opts.revealed??(t.revealed||route==='tell');
  const allowed=beat==='reveal'||beat==='choice'&&route==='tell';
  const confidential=clean(t.truth);
  // A title, hand-entered choice or cross-reference may duplicate a secret.
  // The selected beat is the sole authority for disclosing the protected text.
  const filter=x=>!allowed&&confidential?clean(x).replaceAll(confidential,'那件事'):clean(x);
  const surface=filter(t.surface)||'一处说不清的细节',title=filter(doorName(t));
  const item=filter(opts.item),where=filter(opts.place),other=filter(opts.otherTitle);
  const goal= !both&&a===t.actor?filter(t.goal):'';
  const single=!both,card=bySurface.get(surface);
  const crumb=filter(opts.hint),reason=filter(opts.reason),attempt=Number(opts.attempt)||0;
  let variation=0;
  for(const ch of [t.id,beat,a,b,attempt].join('/'))variation=(variation*31+ch.charCodeAt(0))%65521;
  const pickOne=options=>options.length?options[variation++%options.length]:'';
  const welcome=where&&(beat==='seed'||beat==='echo'||beat==='cross'||beat==='challenge'&&attempt>3)?'在'+where+'，':'';
  const hint=crumb&&crumb!==surface&&crumb!==title&&!surface.startsWith(crumb.replace(/…$/,''))?trim(crumb,80):'';
  // For user clues, ask a testable question. Do not invent a second
  // piece of physical evidence, assume ownership or supply the answer.
  const detail=!card&&[
   [/刻|纹|印记|图案|符号|标记|暗号/,'留下的痕迹','有个先后次序得弄明白。那处记号是打一开始就有的，还是后来添上去的？','你最早见到那个记号时，它就是现在这样吗？','在掌心里把记得的形状比了一遍。'],
   [/照片|画像|相片|合影|画中|画上/,'画面之外','把注意力挪到画面边缘，原先最急着辨清的部分反倒可以稍等片刻。','当时还有没有人，站在画面外头？','把双手围成一个小小的框，又将它放了下来。'],
   [/信件|信封|纸条|书信|日记|字迹|留言|来信|署名/,'落笔的人','写下这些字的人想让谁看见，和最后由谁看见，未必是一回事。','这些字，最初是写给谁看的？','顺着记忆里的笔画，在空中写下了第一个字。'],
   [/怀表|钟声|时针|时间|钟表|日期|年份/,'差了多久','要先把当时的时辰弄准。只差一小会儿，事情的先后就可能整个颠倒过来。','你记得那时是几点吗？','默默数了几息，才把心里那点焦急压了下去。'],
   [/歌声|声音|低语|耳语|脚步|听到|听见/,'声音的来处','若只凭听到的那一段，能确定声音从哪儿来吗？','你当时离得有多远？','静静听了一阵，才又想起手头的事。'],
   [/去向|失踪|下落|不见了|消失|遗失|丢失/,'最后一次见到','先把最后一次见到的时刻定下来，才知道该从哪一刻往后找。','还有谁见过最后那一幕？','又在心里走了一遍最早寻过的地方。'],
   [/旧物|遗物|礼物|赠|送给|留下|捡到/,'最初的来处','眼下能确认的是眼前的事。再往前追一程，这件东西最初出自谁手？','你知道最早是谁把它留下的吗？','想起那件东西刚出现时的情形，轻轻嗯了一声。']
  ].find(([match])=>match.test(surface))||null;
  const quote=(person,person2,line,emotion='calm',gesture='')=>{
   if(!person||!line)return '';
   const words=typeof characterLine==='function'?characterLine(person,person2,emotion,line):silentRole(person)?'':line;
   return !words||words==='……'?gesture||person.name+'没有开口。':'“'+words+'”'
  };
  const say=(line,emotion,gesture)=>quote(c,d,line,emotion,gesture);
  const reply=(line,emotion,gesture)=>quote(d,c,line,emotion,gesture);
  const make=(heading,summary,ending,fact,tag='mystery',delta=0)=>{
   const parts={title:heading,summary,ending,fact};
   for(const k in parts)parts[k]=filter(parts[k]);
   return {...parts,tag,delta:single?0:delta}
  };
  const question=card?.doubt||detail?.[3]||(item?'你头一回见到'+item+'，是在什么时候？':
   pickOne(['当时还有谁在场？','要从头查起，你会先去哪里？','这里面有哪一件事，是你亲眼见过的？']));
  const start=card?.trail||(detail?'':hint);
  const subject=item?'「'+trim(item,24)+'」':title;
  switch(beat){
   case 'seed':{
    const before=goal?A+'心里还惦记着「'+trim(goal,48)+'」。追查的途中，有件小事引起了注意。':item?A+'的目光在'+item+'上多停留了一会儿。':A+pickOne(['留意到一件事。','碰上了一桩蹊跷事。','发现了一处值得细想的地方。']);
    const surfaceLine=welcome+before+end(surface);
    const catchIt=card?pickOne(['这在旁人听来，顶多算一桩谈资。','事情说到这里，本该告一段落。','照说，这点小事不该耽搁多久。']):'';
    const observe=direct?'先问个明白，省得猜来猜去。':cautious?'等等，还得从头再捋一遍。':'这倒有意思。';
    const ending=both?A+'和'+B+'对视了一眼。'+say(observe,'nervous',A+'比了个稍等的手势。') :
     catchIt+A+pickOne(['在心里把经过又倒了一遍，连最不起眼的停顿也没放过。','想了片刻，还是决定把来龙去脉弄清楚。','刚要走，脚步又缓了下来。究竟是哪儿不对？']);
    return make(card?.title||detail?.[1]||(item?'初见线索 · '+trim(item,18):'一处疑点'),surfaceLine,ending,(both?A+'和'+B:A)+'注意到一件事。'+end(surface))
   }
   case 'seek':{
    const repeat=attempt>1;
    const opening=welcome+A+(repeat?'换了个办法，从最后一刻往回推。':cautious?'把自己亲眼所见和从旁听来的分开，逐一比对。':direct?'挑了个最蹊跷的地方，一口气追查下去。':'把关于'+subject+'的事按先后排了一遍。');
    const proof=repeat?(card||detail?'先前那个疑问再次浮了上来。'+question:item?'要讲清'+item+'的来历，先得把实物和传闻分开。':'把没有凭据的猜测一一排除，剩下的只有最初发现的那件事。'+end(surface)):start?end(start):detail?detail[2]:item?'若要知道'+item+'的来路，得从最早见过它的人问起。':
     '这件事里有个容易被忽略的地方。谁是第一个发现的人，又有谁能替这个人作证？';
    const angle=repeat?(t.keeper?'原地猜下去不会有结果。'+A+'决定找个合适的机会，当面问清楚。':A+'重新核对起最容易出错的那一环。'):card?(goal?'想到最初定下的目标「'+trim(goal,40)+'」，'+A+'决定再花些时间弄清这点出入。':A+'把这点出入记在心里，打算再找个人问一问。'):goal?'想起最初的打算「'+trim(goal,42)+'」，'+A+'决定沿这条线索再走一步。':
     hint?'下一步，该找个亲历者核实了。':'越想，越觉得该当面问一回。';
    const ending=proof+'\n\n'+(both?A+'转向'+B+'。'+say(question,'calm',A+'示意对方留意其中的疑点。'):angle);
    return make(repeat?'反过来想':card?trim(card.title,16)+' · 蹊跷之处':item?'再查'+trim(item,18):'把经过倒过来想',opening,ending,A+'再次追查'+subject+'。'+proof)
   }
   case 'join':{
    if(!both)return make('想找人核实',A+'又想起'+subject+'。','有些事，得找个亲历者才能问清。',A+'想找人核实'+subject+'。');
    const lead=silentRole(c)?'想了想，用手势把事情比给':cold?'只挑了能核实的那一部分，讲给':warm?'一见到熟悉的面孔，便把经过说给':'踌躇了一阵，终于把困扰自己的事讲给';
    const opening=A+lead+B+(silentRole(c)?'看。':'听。')+end(surface);
    const request=direct?'帮我想想。要查的话，你先从哪儿入手？':shy?'方便帮我个忙吗？我怕自己记岔了。':'你要是有空，能陪我核实一下吗？';
    const engage=trustOf(r,b,a)>=48;
    const ending=say(request,'nervous',A+'用手势请对方帮忙。')+'\n\n'+B+(engage?'停下了手里的事。':'迟疑了一阵，没急着点头。')+reply(engage?'从头来吧。先把能确定的告诉我。':'我可以听。能帮多少，得等我听完。','calm',B+'示意可以继续。');
    return make('找'+B+'核实',opening,ending,A+'把这条线索告诉'+B+'，请对方帮忙核实。'+end(surface),'bond',engage?2:1)
   }
   case 'cross':{
    const parallel=other?'「'+trim(other,42)+'」':'另一桩旧事';
    const match={'同一件物品':'两段经过都绕不开同一件东西。','同一处地点':'先后两次，有人提起了同一个去处。','同一段经历':'这两条线索，都能追溯到同一段经历。','先后发生的两件事':'最早发生的那件事，竟给后来的一切开了个头。'};
    const meeting=reason?(Object.hasOwn(match,reason)?match[reason]:'两件事'+end(reason)):item?'两段经过里都提到了'+item+'。':hint?end(hint):'两件事中出现过同一条线索。';
    const opening=welcome+A+'把'+title+'与'+parallel+'放在一起想，终于明白先前那点熟悉感从何而来。'+meeting;
    const ending=both?A+'示意'+B+'留心两边重合的地方。'+say('先别猜结果。咱们各自记得的，能对上多少？','calm',A+'把两段经过一一比给对方看。'):
     '两条线索在这里交会了一次。'+A+'决定沿着这一点往回查，看看究竟是哪件事先发生的。';
    return make('两条线索的交点',opening,ending,A+'发现'+title+'和'+parallel+'有关。'+meeting,'mystery',2)
   }
   case 'challenge':{
    if(!both)return make('留下的疑问',A+'仍有一件事想问。',question,A+'没能当面追问'+subject+'。');
    const point=card||detail||item?question:direct?'你还知道什么？':'关于那天的事，你愿意说几句吗？';
    const recall=start?end(start):detail?'先前记下的那点疑问，终于有机会当面核实了。':end(surface);
    const opening=welcome+A+(cold?'没有寒暄，径直挡在':'等了许久，终于站到')+B+'面前。'+recall;
    const line=say(point,guarded?'angry':'nervous',A+'把那处疑点比给对方看，等着一个答复。');
    const pause=B+pickOne(['的指尖顿了顿。刚才还从容的目光，这会儿却没有立刻迎上来。','垂下眼，睫毛很轻地颤了一下。谁也没有接着往下问。','没有立即作答。短短几息，连彼此的呼吸都听得见。']);
    return make('当面一问',opening,line+'\n\n'+pause,A+'就'+subject+'当面追问了'+B+'，还在等答复。','conflict',guarded?-3:-1)
   }
   case 'choice':{
    const opening=both?B+'还等着答复。'+A+(shy?'几次抬眼，又把目光移了开去。':direct?'深吸一口气，迎上了对方的目光。':'把斟酌过许多遍的话又想了一遍。'):A+'终于拿定了主意。';
    if(route==='tell'){
     const actual=end(confidential);
     const tell=both?say(direct?'我从头说，你听完再决定。':'有一件事，我一直没提。','nervous',A+'终于示意愿意说出内情。')+'\n\n':'';
     return make('那句迟来的实话',opening,tell+actual+(both?'\n\n'+B+'等到最后，才缓缓松开攥紧的手。':''),A+(both?'告诉'+B+'当时的内情。':'弄清了内情。')+actual,'bond',4)
    }
    if(route==='ask'){
     const back=say(item?'先告诉我，你是怎么知道'+item+'的？':'你先告诉我，最早是从哪儿听到这件事的？','nervous',A+'比了个手势，请对方先交代线索的来处。');
     return make('先问来处',opening,back+(both?'\n\n'+B+'怔了一下。原本想好的下一句话，忽然接不上了。':''),A+'没有直接作答，先问起'+subject+'的来历。','mystery',-1)
    }
    if(route==='custom'){
     const act=filter(opts.custom);
     return make('意料之外的决定',opening,end(act||A+'换了种方式回应')+(both?'\n\n'+B+'停了片刻，重新打量眼前的人。':''),end(act||A+'选择暂时保留意见'),'calm',0)
    }
    if(route==='leave'){
     return make('到此为止',opening,(shy?'':say('今天就到这里。','nervous','')+'\n\n')+A+'侧过身，结束了这场谈话。'+(both?B+'抬了抬手，最终没有阻拦。':''),A+'结束了关于'+subject+'的谈话，没有给出答复。','conflict',-4)
    }
    const half=say('这事，我也听说过。','lie',A+'只承认自己知道这件事。');
    return make('话只说到一半',opening,half+(both?'\n\n'+B+'还在等下半句。'+A+'却没再往下说。':''),A+'只承认先前接触过'+subject+'。','conflict',-2)
   }
   case 'reveal':{
    const actual=end(confidential);
    const how=route==='ask'?'顺着先前那句反问，从源头重新梳理了整件事。':route==='hide'?'把那个未完的答复与先前核实的经过反复对照，终于补上了空白。':'把先前零散的细节重新连在一起，终于弄清了来龙去脉。';
    const opening=both?A+'终于把'+B+'先前追问的事一五一十地讲清了。':welcome+A+how;
    const replyText=both?'\n\n'+B+'低头想了许久。'+reply(warm?'谢谢你肯告诉我。':'原来是这样。让我缓一缓。','calm',B+'轻轻点了点头。'):
     '\n\n'+A+'在心里把最初的发现又过了一遍。这一回，终于能对上了。';
    return make('终于对上了',opening,actual+replyText,A+(both?'向'+B+'道出了实情。':'自己查清了这件事。')+actual,'bond',3)
   }
   case 'resolution':{
    const endings={
     tell:'听完那番话，'+A+'给自己留了一点时间。等心里平静下来，才决定不再追问。',
     hide:A+'记得那个说到一半的答复。'+(known?'后来补上的每一处细节，都让那阵沉默有了新的分量。':'等不到的下半句，就先让它空着。'),
     ask:A+'回想起当时的反问，渐渐明白了那番用意。'+(known?'开头找对了，结尾也终于对上了。':'能确认的只有这些。再往下，便只是揣测。'),
     leave:A+'记得当时两个人之间空出来的那段距离。'+(known?'事到如今，再追上去讨一句解释，已没有必要。':'这一次，'+A+'没有追上去。'),
     custom:A+'又想起了那天出乎意料的回应。过了这么久，终于想好该如何收场。'
    };
    const ending=known?(card?.genre==='sample'&&!item?A+'决定等找回那只怀表，再去问问那封信的事。':card?A+card.echo:detail?A+detail[4]:A+'决定把查清的部分留给真正经历过这件事的人，不再让猜测替他们说话。'):
     A+'把这件事暂时搁下，没有把未经核实的猜想传出去。';
    const plan=goal?(known?'\n\n再想起「'+trim(goal,40)+'」，'+A+'终于明白，下一步该从哪里着手了。':'\n\n为了「'+trim(goal,40)+'」，'+A+'决定换一条路试试。'):'';
    return make(known?'尘埃落定':'留白',endings[route]||A+'终于给这次追查画下了句点。',ending+plan,A+(known?'弄清了':'暂时搁下了')+subject+'，结束了这次追查。',known?'calm':'mystery',known?1:0)
   }
   case 'echo':{
    const opening=welcome+A+'忽然又想起了'+subject+'。'+(known?'当初想不通的细节，竟然记得比答案还清楚。':'那件事仍有一角悬着，偶尔还会想起来。');
    const tail=card?.genre==='sample'?(known?A+'从那以后养成了一个习惯。每逢清晨六点，总要抬起头来，听一听远处的钟声。':A+'经过修表铺，又慢了半步。门前的小铜铃响了好一会儿，终究没有推门。'):both?(known?A+'和'+B+'交换了一个眼神。'+say('那天的事，你还记得吗？','care',A+'朝对方微微点头。')+'\n\n'+reply('记得。','calm',B+'也点了点头。'):
     B+'朝这边看了过来。'+A+'给对方留出了走近的余地，没有催问。'):
     (card&&!known?A+card.echo:route==='leave'?A+'这回多停留了一会儿，等原先的那点急切慢慢散去。':
      A+pickOne(['走出好几步，才发现自己正轻轻笑着。','习惯性地数到三，才继续去忙手头的事。','停了片刻，终于可以让这段往事静静过去。']));
    return make('后来又想起',opening,tail,A+'又想起了'+subject+'。'+(known?'往事已经有了答案。':'还有些事没能问清。'),known?'bond':'calm',known?2:0)
   }
   default:return make('新的动静',welcome+A+'留意到'+subject+'又有了动静。',end(hint||surface),end(hint||surface))
  }
 }
 return {loomChoices,loomSeed,loomScene}
})();
