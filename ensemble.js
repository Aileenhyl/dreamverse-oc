'use strict';
// Each seat owns a public action and (only in the notebook) a private reaction.
// A and B initiate alternatives. Other actors respond to what they witnessed.
const ensembleTypes={
 vote:'集体投票',dinner:'集体聚餐',debate:'群体争论',work:'多人合作',venture:'集体冒险',
 whisper:'私下议论',jealousy:'争风吃醋',sides:'选边站队',pact:'联手隐瞒',celebrate:'集体庆祝',
 exclude:'成员被排斥',alliance:'临时结盟',breakaway:'背叛与反目',misread:'多人误会',repair:'集体和解'
};
const ensembleLibrary={
 vote:{
  title:'最后一票',tag:'calm',topic:'两种打算，今天只能选一个。',sides:['现在出发','明早再走'],
  start:'{A}把一张纸推到桌子中间。上面写着「{X}」和「{Z}」，每个名字只能落在一边。',
  A:['在「{X}」下面签了名，笔画划得很长。','我先选。'],B:['把名字写在「{Z}」那一栏。','我想得不一样。'],
  Y:['也在第一栏留了记号。','算我一票。'],N:['把纸转了个方向，紧跟着第二个名字落了笔。','我选第二个。'],
  M:['把两栏都看了一遍，在中间画了一道横。','我先弃权，听听其他人的。'],W:['把笔递了出去，自己的那一行空着。','这次我不投。'],
  end:['票数偏向了「{X}」。{A}把写满名字的那一页收了起来。','「{Z}」得票更多。{B}把结果圈了出来，给每个人看了一遍。','两边的票数一样多。纸被对折压在杯底，决定留到下一次。']
 },
 dinner:{
  title:'锅底那点汤',tag:'care',topic:'最后一勺汤，要留给谁？',sides:['给忙碌的人','一人一口'],
  start:'碗沿热得烫手。等所有人都坐定了，才发现锅里只剩一勺浓汤。',
  A:['把盛满的勺子往{B}碗边挪。','忙了半天，你都没吃上几口。'],B:['赶紧拿碟子遮住了自己的碗，又把空杯在桌上一字排开。','都尝尝，分着喝。'],
  Y:['把旁边的碗往里收了收，腾出位置。','最忙的人该多留一口。'],N:['往锅里搁了两片掰开的薄饼。','泡软就够分了。'],
  M:['又去添了一壶滚水。','我去加点菜叶，汤还能再滚一回。'],W:['嗅了嗅汤里的香味，垂眼把碗底最后一点碎屑拢到一处。','我吃够了。'],
  end:['{B}最后还是伸手接了那一勺，耳根热得厉害。','一圈分下来，每人只得了小半杯。倒是谁也没急着喝。','又添了点水。没有人收碗，大家就着渐淡的热气，一直坐到了锅底见凉。']
 },
 debate:{
  title:'谁有权拆这封信',tag:'conflict',topic:'一封没有署名的急信，能否当众拆开？',sides:['现在拆开','交还失主'],
  start:'一封信从旧书里滑出来，信封写着一个大大的「急」字，收信人的名字却被水洇开了。',
  A:['捏住封口翘起的一角。','万一耽误了正事呢？'],B:['一根手指按住了那道缝。','要是有人当众拆了你的信呢？'],
  Y:['把烛火移近了些，照亮薄薄的信封。','起码得知道送去哪里。'],N:['摊开手拦在信纸前。','那也轮不到我们看。'],
  M:['指给大家看信封背面的印记。','先从这里查，来不及再说。'],W:['在纸面上方比了比那片水痕，没碰信封。','还有几个字没糊。'],
  end:['封口揭开了一寸。信里只有一行地址，{B}的手指久久停在那条裂缝上。','书被合了起来。{A}盯着露在外面的半个「急」字，过了一会儿才松手。','那封信被夹回书里，露出一角。两边的人都没再伸手，却也都没走。']
 },
 work:{
  title:'三只手还不够',tag:'bond',topic:'一起修好一幅撕裂的旧画。',sides:['先对齐画面','先补牢背面'],
  start:'一张画裂成好几片。手一松，纸边就打着卷往回缩，画里的河流也跟着断了。',
  A:['把两截河道接到一起。','先把水接上。'],B:['取出一张衬纸，铺在画的背面。','不垫一层，抬起来又要破。'],
  Y:['用指腹压住那道细细的白边。','两岸的树也对上了。'],N:['撕了两条细纸，把衬底固定在桌沿。','慢点，等下面铺稳了。'],
  M:['拿起两枚光滑的小石头，一边压住一个角。','你们接着拼，我负责压平。'],W:['弯腰去找落下的纸片。','还有一块没找着。'],
  end:['纸一寸寸拼拢，最后补上去的是一叶小船，恰好跨过画上最深的那道裂缝。','等背面的衬纸干了，{A}试着把画提起来。整条河都留在了纸上。','等收拾干净，画面还缺了个小角。大家把那一处空白留了下来，等下次再补。']
 },
 venture:{
  title:'门后的第三声',tag:'risk',topic:'一道陌生的回声近在咫尺。',sides:['结伴探路','留在原地'],
  start:'门板后传来两声闷响。所有人都停了下来，迟迟没有听到第三声。',
  A:['扶住门框，把门推开一道缝。','我想再近一点听。'],B:['用脚尖抵住门下沿。','先等一下。你们听，是从上面传来的。'],
  Y:['把一截长绳绕在手上，把另一头交给身后的人。','要走就一起走。'],N:['伸手挡住那道门缝。','上面有灰在往下掉。'],
  M:['蹲下身，借一小片亮面照向门后。','站远一点也看得见。'],W:['往后退了半步，屏住呼吸。','又来了。'],
  end:['门开得足够宽时，一只小鸟扑棱着翅膀冲了出来。{A}低头笑起来，掌心里满是汗。','第三声终于响了。门框上松动的木块正落在大家刚刚让开的地方。','从门缝里吹来的风一阵比一阵凉。没人再靠近那扇门。']
 },
 whisper:{
  title:'半张告示',tag:'mystery',private:true,topic:'几个人在角落里核对一条未证实的消息。',sides:['相信消息','暂且存疑'],
  start:'{A}招手让大家围近些。一张告示下半截被撕掉了，只留下「明日起暂停」几个字。',
  A:['用食指沿着那几个字划过去。','恐怕得另做打算了。'],B:['把那张纸翻了过来。','连日期都没有。是谁贴的？'],
  Y:['想了片刻，摸出一张空纸。','把要紧的事列出来，免得来不及。'],N:['捻了一下发脆的纸角。','这张纸看着有年头了。'],
  M:['把撕口朝外摊平。','去找另一半吧，找到就清楚了。'],W:['坐得近了些，听完又把目光转向门口。','先别传出去。'],
  end:['纸被仔细折好。大家先空出了明天的一段时间，至于究竟暂停什么，谁也说不准。','{B}把纸压在最下面。没人把那行字当真，散开时却又都忍不住回头看了看。','纸片在几只手里过了一圈，原样回到了{A}口袋里。谁也没有把猜想说成定论。']
 },
 jealousy:{
  title:'靠窗的空位',tag:'conflict',topic:'习惯坐在一起的两个人，今天隔开了。',sides:['保留旧座','自由落座'],
  start:'{A}在靠窗的座位旁多放了一个杯子。{B}到场时，却径直朝另一边走了过去。',
  A:['攥着那只空杯，指背一点点泛白。','你以前都坐这里。'],B:['拉开另一边的椅子，却没立刻坐下。','今天我也想听听这边在聊什么。'],
  Y:['朝窗边的空位比了比。','那杯水都替你晾好了。'],N:['把身旁的椅子拉开了些。','坐哪儿都行吧。'],
  M:['将两张小桌往中间挪。','拼起来，大家都听得见。'],W:['低头沿着杯口画了一圈。','要不要再拿几个杯子？'],
  end:['{B}绕回窗边，接过那杯水。{A}的指尖总算松开了些。','{B}在新座位上坐定。{A}把那只空杯翻扣过来，声音比预想中响。','窗边和门边的人挪到了一起。隔着桌面，{A}把杯子推到了{B}手边。']
 },
 sides:{
  title:'要不要再给一次机会',tag:'conflict',topic:'计划出了错，大家要选择继续支持谁。',sides:['维持原案','换人负责'],
  start:'第一份方案漏掉了最关键的一步。{A}刚把那页纸摊开，{B}的另一份方案就压了上去。',
  A:['在漏掉的地方补上一行。','这一步我来补，请再给我一次机会。'],B:['指了指纸角上被反复改过的日期。','我等不起了，这次换我来。'],
  Y:['把改好的那一页抽出来摊平。','现在换，前面做的多半得重来。'],N:['把备用方案摆到了最上面。','我跟第二份走。'],
  M:['把两份纸并排放好。','先看哪几步能合起来。'],W:['把自己的名字从两张纸上都擦掉了。','让我想想。'],
  end:['{A}重新接过了笔。{B}把备用的那份收好，却留在手边，没有放得太远。','方案换了。{A}站在原地，等{B}分派完最后一件事，才把纸折进袖中。','两份方案都留在桌上，墨迹干了还没人肯先签名。']
 },
 pact:{
  title:'盒盖下的空格',tag:'mystery',private:true,topic:'只有在场的人看见了盒底藏着的东西。',sides:['暂时保密','归还失主'],
  start:'一只旧木盒掉在地上，双层的盒底弹开了。夹层里只藏着一朵压得扁平的小花。',
  A:['把花放回原处，试着按紧盒底。','这件事先留在这里，好吗？'],B:['把盒盖按住，指向内侧刻的姓氏。','就算不往外说，失主也有权知道。'],
  Y:['拾起地上的搭扣，轻轻放回原位。','有人问起，就让失主自己决定。'],N:['把那个姓氏抄在纸角。','至少该问问是谁丢的。'],
  M:['用一块布把木盒包好。','找到主人之前，先别再打开。'],W:['退到旁边，抖落手上的木屑。','我听见了。'],
  end:['盒盖合上时发出很轻的一声响。离开前，几个人又彼此望了一眼，谁都没再提那朵花。','盒子被重新包好。有人在上面添了张寻找失主的字条，字条里没有写夹层。','几个人约好先不碰这个盒子。至于以后怎么处理，意见依然没有统一。']
 },
 celebrate:{
  title:'比蜡烛早一刻',tag:'bond',topic:'大家凑出一场小小的庆祝。',sides:['热闹庆祝','安静纪念'],
  start:'一小块蛋糕被端出来时，蜡烛还没插稳。{A}已经把手举到了半空，准备打拍子。',
  A:['敲出一串轻快的节拍。','今天值得我们好好热闹一次！'],B:['把一张空白的纸铺在蛋糕旁。','也给今天留下一句话吧。'],
  Y:['跟着节拍在桌沿上轻叩了几下。','再快一点。'],N:['在纸的最上面画了颗歪歪扭扭的星。','这个也算一句。'],
  M:['一边拍着手，一边把笔传给身旁的人。','一人一拍，一人一笔。'],W:['扶住了往旁边歪的蜡烛。','小心，火苗要灭了。'],
  end:['拍子越敲越乱，最后变成一阵止不住的笑。等到切蛋糕时，蜡烛早已烧得只剩小小一截。','笔转了一圈。纸上传回来的那一行字，{A}低着头看了两遍。','烛光照着写满名字的那张纸。一枚指印不小心沾上了奶油，谁也没舍得擦。']
 },
 exclude:{
  title:'名单上空着的一行',tag:'conflict',topic:'所有人都在场，一份名单却少了一个名字。',sides:['照原名单','补上名字'],
  start:'{A}递出一份名单。轮到{B}时，纸已经翻到了最后一页，还是没找到自己的名字。',
  A:['拢起纸页，手指停在装订线旁。','位置就这么多，先照这一版吧。'],B:['指了指最末尾空着的那一行。','这里明明还写得下。'],
  Y:['把纸往回推了一寸。','临时再添一个人，安排得过来吗？'],N:['把自己的名字稍稍往旁边挪了挪。','我这里还容得下一个。'],
  M:['提笔画出第二栏。','把位置轮换一下，每个人都能参加。'],W:['低头看着自己的名字，手指压住了那一行。','我刚才没注意到。'],
  end:['名单还是合上了。{B}把早就准备好的笔帽扣回去，独自站了一会儿。','有人把笔递到{B}手里。笔尖落下时，桌旁再没有人催促。','纸被摊在中间重新核对。这一次，数到{B}的时候，有人特意抬起头确认了一遍。']
 },
 alliance:{
  title:'同一段路',tag:'bond',topic:'为了共同的目的，要不要暂时结伴？',sides:['同行互助','各自行动'],
  start:'几条路线画到最后，竟有一段完全重叠。{A}把几张纸叠到光下一照，那条细线一下子深了许多。',
  A:['沿着重合的部分画了个圈。','这一段一起走，相互有个照应。'],B:['点了点几条路分开的地方。','到了这里，各走各的，谁也不用等谁。'],
  Y:['把自己的路线图压在了最上面。','前面那段算上我。'],N:['将自己的图收好，只露出交叉的那一点。','我想自己定出发的时辰。'],
  M:['在路口画下一枚记号。','留个碰头的地方，赶不上就不等。'],W:['把几条路默默比对了一遍。','我还没决定。'],
  end:['愿意结伴的人把纸的一角折成了相同的形状，约好认准这个记号。','图纸各自收了回去。经过那一段时，大家仍可以按自己的步子走。','分岔口的记号被各自描了一遍。能不能同行，就看谁先到了。']
 },
 breakaway:{
  title:'消失的署名',tag:'conflict',topic:'共同完成的成果上只留下了一个人的署名。',sides:['接受改动','恢复署名'],
  start:'看到那一页时，{B}忽然停下了。原本并排的几个名字都被划去，只留下{A}的署名。',
  A:['合起那份稿子，没能盖住纸角的涂痕。','是我改的。总该有一个人负责。'],B:['将未改动的底稿摊在众人面前。','当初可不是这么约定的。'],
  Y:['把手指放在最后一列空格上。','可以另加一份分工说明。'],N:['重重地敲了两下被划掉的地方。','做了多少可以谈，名字不能抹。'],
  M:['取来一张新纸，在上面分出两栏。','把负责人和参与的人分开写，行吗？'],W:['仔细看了一遍原稿，又看了一遍改稿。','让我把两份都看完。'],
  end:['新的署名没有改回来。{B}带走了底稿，平时替人留门的手，这一次径直松开了。','一笔笔被划去的名字重新写了上去。{B}收好底稿，仍旧把两份纸分开放了。','两份稿子都被留了下来。在谁肯先让步之前，稿子不会送出去。']
 },
 misread:{
  title:'被听反的半句话',tag:'mystery',topic:'同一句话，几个人却听出了截然不同的意思。',sides:['传话有误','确实取消'],
  start:'两张字条传到了一起。一张写着「别等」，另一张却写「等我」。两张都是同一天的落款。',
  A:['把两张纸的边角对齐。','会不会漏了一段？'],B:['把写着「别等」的那张推到中间。','我收到的只有这个。'],
  Y:['在纸边摸到一截断了的折痕。','这里像是还贴过一小条。'],N:['从头到尾又念了一遍那两个字。','可我们到什么时候才算等够了？'],
  M:['把两张纸调了个方向。','先弄清哪一张写在前面。'],W:['在背光的地方仔细端详纸上的字。','墨色不太一样。'],
  end:['对着灯看，纸上还压着一行浅浅的笔痕。「别等在门外，进来等我。」{A}和{B}对望了一眼。','{B}先把东西收了起来。两张字条留在桌上，没有人知道哪一张才是最后的意思。','有人把两张字条夹在一起。下一回，大家打算直接找写字的人问个明白。']
 },
 repair:{
  title:'把话说完的石子',tag:'care',topic:'几个人试着把悬而未决的分歧说开。',sides:['当面谈清','留点时间'],
  start:'{A}在桌心放了一枚圆石子。谁拿到它，谁就可以把话说完，旁人不能打断。',
  A:['把石子捧在掌心，转了半圈。','上次我太急了，今天我愿意从头听。'],B:['把接过的石子停在手心。','有些事，我还没想好怎么说。'],
  Y:['往前挪了半个身位。','我今天有空，愿意听完。'],N:['替身旁的人倒了杯水。','晚一点再谈也可以。'],
  M:['把石子轻轻推回中间。','今天只谈一件，剩下的慢慢来。'],W:['伸手碰了碰那枚圆石子，没把它拿走。','我先听。'],
  end:['石子绕着桌子走了一圈又一圈。最后一次落回桌心时，没人再攥着拳头。','{B}把石子装了起来。大家留出了足够的时间，没有一个人追问。','有件小事终于得到了回答。其他的事被写在纸上，放在石子底下，留待下次。']
 }
};

// The automatic simulation alternates subjects on a recurring activity.
// Variations use the same stance and relationship logic as the first scene.
const esAlternates={
 dinner:{
  title:'最薄的一片',sides:['让给同伴','分成几份'],
  start:'一只刚烤好的饼在盘子里转了一圈。最后那片薄得透亮，碰一下就要碎。',
  A:['把小盘子推给{B}。','刚才你一直替人添茶，最后这块归你。'],B:['小心地沿着脆边掰开一道口子。','再薄也能分。'],
  Y:['轻轻拦住了掰饼的手。','这次轮到你了。'],N:['把几只碟子并在一起。','碎一点更香。'],
  M:['取来一小碗果酱。','先蘸一蘸，谁也不急。'],W:['用手指拈走桌角一粒饼屑。','我尝过啦。'],
  end:['{B}低头咬了一口。薄饼清脆地响了一声，桌边好几个人都笑了。','饼屑落在盘子里，甜味散得很快。等一圈人分过，盘底只剩一层烤焦的细末。','饼早就凉了。忙着谈天的几个人，谁也记不清最后那片是被谁吃掉的。'],
  thoughts:['忙着照顾别人的那一个，也该有人想着。','我想让每个人都尝到这一口。']
 },
 work:{
  title:'结打在哪一头',sides:['拉直绳子','先解绳结'],
  start:'一大捆细绳滚落在地，纠结成团。提起这头，那头又带着两三个圈缠上来。',
  A:['握住绳头，朝后退了一步。','先拉直，看看有多长。'],B:['蹲在地上，捏住一个活扣。','别拉太紧。这个结快要松了。'],
  Y:['拾起另一端，向空地走了几步。','我替你把这一段理顺。'],N:['把手指探进绳结最松的地方。','还有一个扣在里面。'],
  M:['把散开的绳子一圈圈绕在手上。','一边解，一边收。'],W:['低头细看被磨毛的地方。','这里得小心些。'],
  end:['最后一段绳子绷紧的时候，几个人已经站得很远。{A}把手一松，绳圈轻轻落回地上。','那个活扣一松，后面的结竟跟着散开了。{B}摊开手掌，细绳在手上压出浅浅的印子。','两头的线终于理顺。剩下的那一小团，大家商量好留待下次再解。'],
  thoughts:['一人顾好手边这一段，大概就够了。','我看得见那个结，得让大家再等等。']
 },
 venture:{
  title:'一串湿脚印',sides:['循迹去看','就地等候'],
  start:'一串湿漉漉的印子从角落里拐出来。最前头那一枚还在慢慢渗水。',
  A:['伸出脚尖，在旁边比了比大小。','往前找找，或许还没走远。'],B:['侧耳听了听，伸出手掌。','先别动。它好像又回来了。'],
  Y:['从地上寻到一枚更浅的印子。','这边也有。'],N:['靠到墙边，给那串印子让出一条路。','别吓着它。'],
  M:['沿着水痕往回看。','先看它从哪里来。'],W:['将脚下的东西挪到一旁。','声音好像近了。'],
  end:['脚印尽头是一小团淋湿的绒毛。那只小兽打了个喷嚏，水珠溅了{A}一身。','一只湿淋淋的小兽从阴影里探出头，试着往前走了一步，印子恰好对上了。','水渍慢慢干去。最后那个脚印消失之前，没有人弄明白它的来历。'],
  thoughts:['再往前一点，或许就能看见它。','等它自己靠近，大概比我们追上去好。']
 }
};
const esBook=l=>l.esAlt&&esAlternates[l.ensemble]?{...ensembleLibrary[l.ensemble],...esAlternates[l.ensemble]}:ensembleLibrary[l.ensemble];
const ensembleIds=l=>l.ensemble?(l.crowd||'').split(',').filter(Boolean):[l.a,l.b,l.c].filter(Boolean);
const ensembleNames=l=>ensembleIds(l).map((id,i)=>getLabel(id,[l.na,l.nb,l.nc][i]||'曾经的同伴'));
const ensembleSeat=(l,id)=>l.esSeats?.[ensembleIds(l).indexOf(id)];
const esSplit=k=>['debate','jealousy','sides','exclude','breakaway'].includes(k);
const esAgainst=k=>['exclude','breakaway','jealousy'].includes(k);
const esSide=s=>s==='Y'||s==='A'?'A':s==='B'||s==='N'?'B':'';
const esSummary=s=>{
 const n=[...s].filter(c=>esSide(c)==='A').length,m=[...s].filter(c=>esSide(c)==='B').length;
 return {n,m,skip:s.length-n-m,winner:n===m?'':n>m?'A':'B'}
};
const esReasons={
 q:'考虑了自己所属势力的立场',
 a:'提出第一种做法',b:'提出另一种做法',t:'更信任对方的判断',c:'平常常在一起',i:'亲身接触留下好印象',
 h:'过往留有芥蒂',u:'最近曾被对方照应',r:'记得对方曾失约或敷衍',g:'想找个双方都能接受的办法',
 v:'习惯先观察',x:'怕再伤害到同伴',p:'想尽快迈出第一步',d:'想多确认一些细节',s:'担心事情失控',f:'有些疲倦',e:'考虑到眼下的处境'
};
const esThoughts={
 q:'私下里我有自己的想法。可今天点了头，回去还得跟大家说清楚。',
 t:'我信得过那个人的判断。这次也想再信一回。',c:'平时一起走了那么多路，这一步，我不想落在后面。',i:'几次接触下来，我愿意把这件事也交给那个人试试。',
 h:'有些旧事还在心里硌着。一想到那件事，我就很难再点头。',u:'那回有人替我解了围，我一直记着。今天也想回护一次。',r:'上一次落空的事，我可还没忘。',g:'明明都在认真想办法。要是能往中间挪一点就好了。',v:'我还想听听大家怎么想。有些东西，等一会儿才能看清。',x:'所有人都在看着那个人。我知道那样站着是什么滋味。',p:'再等下去，我怕自己连这点勇气也没有了。',d:'还有一处没弄清楚。慢一点也好。',s:'我已经够心乱了。先让我安静一会儿。',f:'我想听，可是今天实在有些撑不住了。',e:'得看事情本身。我也该有自己的主意了。'
};
const esLeadThoughts={
 vote:['第一个落笔，总要多担一点。','我要是也跟着点头，另一种可能就没人提了。'],
 dinner:['再忙也得好好吃口热的。','只剩这一口，叫我怎么好意思。'],
 debate:['要是来不及了，谁来把这段时间赔给人家？','换作我的信，我也想自己拆。'],
 work:['沿着水流找过去，总能找到下一片。','可别让好不容易接上的地方又裂开。'],
 venture:['门后到底藏着什么？我得亲眼看看。','刚才那一下，我看得分明，灰是从上面掉的。'],
 whisper:['知道得太晚，就连准备的时间也没有了。','纸是旧的。可单凭这个，也说不准。'],
 jealousy:['那只杯子我洗过两遍。原来只有我认准了这个位置。','我没想到，连坐在哪儿都能叫人难过。'],
 sides:['我只差这一步了。再让我试一次。','我也想等，可惜拖不起了。'],
 pact:['那朵花藏得那么深，一定有自己的缘故。','我得记住那个姓。说不定过几天就见得到失主。'],
 celebrate:['听到别人跟着我的节拍，就好像今天真的值得庆祝了。','怕过几年记不得这一刻，才想把它写下来。'],
 exclude:['刚刚数了好几遍，怎么就少了一个位置？','翻到最后一页的时候，手心都湿了。'],
 alliance:['只同行这一程，或许就够了。','愿意同行是好事。我想先弄清楚在哪里分别。'],
 breakaway:['我以为我能担得起。看见那份底稿，才知道别人有多在意。','我把旧稿留到今天，没想到真的会有用。'],
 misread:['同一天的字条，怎么会差这么多？','我只收到过那两个字，怎么知道还有别的。'],
 repair:['轮到我听的时候，我得忍住，先别插嘴。','那枚小石子捏在手里时，我终于有时间想一想了。']
};
function ensembleVoice(l,id){
 const i=ensembleIds(l).indexOf(id);
 if(i<0)return '';
 if(i<2)return esBook(l).thoughts?.[i]||esLeadThoughts[l.ensemble]?.[i]||'今天的事，我想再想想。';
 const k=l.esReasons[i],s=l.esSeats[i];
 return esThoughts[k]||({Y:'这一次，我也想试试。',N:'我有自己的打算。',W:'我想再等等。',M:'慢一点，慢一点才好。'})[s]
}
function ensembleWarm(l,id){
 const seat=ensembleSeat(l,id),side=esSide(seat),winner=esSummary(l.esSeats).winner;
 if(l.ensemble==='venture')return !!winner;
 if(l.ensemble==='breakaway')return false;
 if(l.ensemble==='misread')return winner==='A';
 if(l.ensemble==='exclude'&&seat==='B')return winner==='B';
 if(l.ensemble==='jealousy'&&seat==='A')return winner!=='B';
 if(esSplit(l.ensemble)||l.ensemble==='vote')return side?side===winner:seat==='M'?l.outcome==='warm':l.outcome==='warm'&&!['s','f'].includes(l.esReasons[ensembleIds(l).indexOf(id)]);
 if(l.ensemble==='alliance'&&seat==='A')return winner==='A';
 return true
}
function ensembleCode(l,id){
 const seat=ensembleSeat(l,id);
 if(l.ensemble==='exclude'&&seat==='B'&&!ensembleWarm(l,id))return 'bond';
 if(l.ensemble==='jealousy'&&seat==='A'&&!ensembleWarm(l,id))return 'envy';
 if(seat==='M'&&l.tag!=='risk')return 'care';
 if(seat==='W'&&l.tag!=='risk')return 'calm';
 return l.tag
}
function esLegal(k,id,role){
 const c=who(id),rules=(c.locks||'')+' '+(c.intentLimit||'');
 if(role==='A'&&/不主动|不带头|不发起/.test(rules))return false;
 if(['A','Y'].includes(role)){
  if(k==='breakaway'&&/不背叛|不会背叛|重诺|不食言|必定兑现|不失信|不欺骗|不撒谎|守信|重视承诺/.test(rules))return false;
  if(k==='exclude'&&/不抛下|不[^，。]{0,4}抛弃|不[^，。]{0,4}抛下|不排挤|不排斥/.test(rules))return false;
  if(k==='jealousy'&&(/不吃醋|不嫉妒/.test(rules)||limitsOf(c).includes('envy')))return false;
  if(k==='pact'&&/不隐瞒|必须坦白|不能隐瞒/.test(rules))return false;
  if(k==='venture'&&/不冒险|不涉险/.test(rules))return false;
  if(k==='alliance'&&/不结盟|独来独往/.test(rules))return false
 }
 if(esSplit(k)&&['A','B','Y','N'].includes(role)&&/不争吵|不吵架|不参与争执/.test(rules))return false;
 if(k==='sides'&&['Y','N'].includes(role)&&/不站队|保持中立/.test(rules))return false;
 return true
}
function esAvailable(r,k){
 const opt=socialSettings(r);
 return Object.hasOwn(ensembleTypes,k)&&(!esSplit(k)||opt.conflict!=='off'&&heartConflict(r))&&
  (k!=='alliance'||opt.alliances)&&(k!=='breakaway'||opt.rupture!=='never')&&(k!=='whisper'||opt.rumor!=='off')
}
function esPossible(r,k,ids){
 return esAvailable(r,k)&&(!ids[0]||esLegal(k,ids[0],'A'))&&(!ids[1]||esLegal(k,ids[1],'B'))&&
  !(k==='jealousy'&&ids.length>=2&&bondLimits(ids[0],ids[1],r).has('envy'))
}
function esAutoType(r,ids){
 const o=socialSettings(r),recent=r.log.slice(0,35).filter(x=>x.ensemble).slice(0,6).map(x=>x.ensemble);
 let keys=Object.keys(ensembleTypes).filter(k=>esPossible(r,k,ids));
 const [a,b]=ids,fa=feelings(r,a,b),fb=feelings(r,b,a);
 if(Math.max(fa.need,fa.love,fa.close,fa.envy)<32)keys=keys.filter(k=>k!=='jealousy');
 if(fa.hate<27&&fa.trust>=38)keys=keys.filter(k=>!['breakaway','exclude'].includes(k));
 if(!hurtContext(r,a,b)&&!hurtContext(r,b,a)&&Math.min(fa.trust,fb.trust)>43&&Math.max(fa.hate,fb.hate)<20)keys=keys.filter(k=>k!=='repair');
 if(!keys.length)return;
 const fresh=keys.filter(k=>!recent.includes(k));
 return weighted(fresh.length?fresh:keys,k=>{
  let n=styles[r.style][tagList.indexOf(ensembleLibrary[k].tag)]||1;
  if(esSplit(k))n*=({low:.23,normal:.72,high:1.82})[o.conflict]*({calm:.3,natural:1,intense:1.45})[o.drama];
  if(k==='repair')n*=1.55;
  if(k==='venture'&&o.drama==='calm')n*=.3;
  if(k==='dinner'&&[7,8,12,13,18,19].includes(r.time%24))n*=3;
  if(k==='work'||k==='vote')n*=1.25;
  return n
 })
}
function esLean(r,id,to,p){
 const f=feelings(r,id,to),features=[
  ['t',(f.trust-50)*.34+(f.like-40)*.13+f.close*.09-f.hate*.26],
  ['c',typeof circleAffinity==='function'?circleAffinity(r,id,to)*.105:0],
  ['i',typeof socialBias==='function'?socialBias(r,id,to):0]
 ];
 const hit=hurtContext(r,id,to);
 if(hit&&hit.trigger!=='place')features.push(['h',-hit.severity*.22]);
 // Read only this actor's own recent encounters with the speaker. Never
 // consult the truth of an investigation or the other actor's diary.
 const recent=p.history.slice(-14).reverse().find(row=>
   [row.l.a,row.l.b].includes(id)&&[row.l.a,row.l.b].includes(to)&&r.time-row.l.time<=144);
 if(recent){
  if(recent.code==='missed'&&id===recent.l.b||recent.code==='conflict'&&!positiveBeat(recent.l))features.push(['r',-12]);
  if(['care','aid','kept','guard'].includes(recent.code)&&positiveBeat(recent.l))features.push(['u',10])
 }
 return features
}
function esRespond(r,k,id,a,b,p,prior){
 const t=p.traits,m=p.mind,j=p.temper||temperValues(who(id)),pa=getPerson(r,id);
 const left=esLean(r,id,a,p),right=esLean(r,id,b,p);
 const leaning=left.concat(right.map(([k,n])=>[k,-n]));
 if(['vote','sides','debate','alliance','breakaway','pact','repair','venture'].includes(k)){
  const pull=civicBias45(r,id,a,true)-civicBias45(r,id,b,true);
  if(pull)leaning.push(['q',pull])
 }
 const bold=['venture','vote','sides','debate','alliance'].includes(k);
 if(bold)leaning.push([t[2]>=50?'p':'d',(t[2]-50)*.29+(m[17]-49)*.13-m[9]*.16]);
 if(esAgainst(k))leaning.push(['x',-(j[6]*.09+t[10]*.11)]);
 if(k==='work'||k==='whisper'||k==='misread')leaning.push(['d',(50-t[1])*.28]);
 if(k==='dinner'||k==='celebrate')leaning.push(['e',(t[0]-50)*.35]);
 if(k==='pact')leaning.push(['e',(j[5]-50)*.3]);
 if(k==='repair')leaning.push(['e',(m[16]-38)*.35]);
 const lean=leaning.reduce((sum,entry)=>sum+entry[1],0);
 const yes=Math.max(1,18+lean),no=Math.max(1,18-lean);
 const broker=k==='vote'?0:Math.max(2,(t[10]+j[6]+t[5]-83)*.18+(esSplit(k)?5:0));
 const wait=Math.max(2,(100-t[0])*.08+m[1]*.1+(100-pa.energy)*.1-m[16]*.09);
 const weights={Y:yes,N:no,M:broker,W:wait};
 const pool=Object.keys(weights).filter(s=>weights[s]>0&&esLegal(k,id,s));
 const s=weighted(pool,s=>weights[s]*(prior.includes(s)&&s!=='Y'&&s!=='N'?.32:1));
 if(s==='M')return [s,'g'];
 if(s==='W')return [s,pa.energy<20?'f':m[1]>47?'s':'v'];
 const sign=s==='Y'?1:-1;
 const dominant=leaning.sort((x,y)=>sign*(y[1]-x[1])).find(([k,n])=>sign*n>=4);
 let why=dominant?.[0]||'e';
 if(why==='d'&&s==='Y'||why==='p'&&s==='N')why='e';
 // A negative experience can tip the balance against one speaker, but
 // doesn't make the other speaker trustworthy by itself.
 if(why==='t'&&((s==='Y'?left:right)[0][1]<3)||why==='i'&&!((s==='Y'?left:right)[2][1]>=4))why='e';
 return [s,why]
}
function esResult(k,winner,seats){
 if(k==='breakaway')return false;
 if(k==='exclude')return winner==='B'||!winner&&seats.includes('M');
 if(k==='jealousy')return winner!=='B';
 if(k==='debate'||k==='sides')return seats.includes('M')&&!winner;
 if(k==='misread'||k==='alliance')return winner==='A';
 if(k==='vote'||k==='venture')return !!winner;
 return true
}
const esExtra={
 Y:[['也朝{A}点了点头。','我也倾向第一种。'],['想了想，往{A}身边挪了一步。','我同意。'],['偏了偏头，朝{A}抬起下巴。','这样行。']],
 N:[['向{B}伸出手。','我觉得这边更稳妥。'],['打量了{B}一会儿，慢慢点头。','我也选这个。'],['跟着{B}点了一下头。','我想法也一样。']],
 M:[['将手掌轻轻往下压了压。','我们先听完两边的打算。'],['往两人中间站了一步。','两边都退一步吧。'],['把视线从这边移到那边。','各试一次也行。']],
 W:[['稍稍退开，安静地望着众人。','再给我一点时间。'],['想开口，目光一转又低下头。','我还拿不定主意。'],['轻轻摇了摇头。','我也放弃。']]
};
function esRender(l,actors,topic){
 const book=esBook(l),{n,m,skip,winner}=esSummary(l.esSeats),seen={};
 const sub=s=>s.replace(/\{([ABXZ])\}/g,(_,key)=>({A:l.na,B:l.nb,X:l.esFirst,Z:l.esSecond})[key]);
 const start=sub(book.start);
 const turns=actors.map((c,i)=>{
  const seat=l.esSeats[i],num=seen[seat]||0;seen[seat]=num+1;
  const [move,words]=num?esExtra[seat][(num-1)%esExtra[seat].length]:book[seat];
  const to=seat==='N'||seat==='A'?actors[1]:actors[0];
  const action=silentRole(c)&&/开口|念了|出声|喊/.test(move)?'低下头，指尖轻轻搭在手背上。':sub(move);
  const voice=characterLine(c,to,seat==='W'?'nervous':l.tag,words);
  return c.name+action+(voice?'“'+voice+'”':'')
 });
 const tally=l.ensemble==='vote'?`「${l.esFirst}」${n} 票，「${l.esSecond}」${m} 票${skip?'，弃权 '+skip+' 票':''}。`:'';
 const end=tally+sub(book.end[winner==='A'?0:winner==='B'?1:2]);
 l.summary=topic?endMark(topic)+'\n'+start:start;
 l.body=[l.summary,...turns,end].join('\n\n');
 l.fact=l.summary+' '+end
}


// Build a few meaningful directional edges, never indiscriminately update
// every pair. Trust is changed once and the exact applied deltas travel
// with the event, including the delta after locked rules and pace limits.
function esEdges(l){
 const seats=l.esSeats,k=l.ensemble,conflict=esSplit(k),happy=l.outcome==='warm';
 const edges=[];
 const tie=(from,to,kind,scale)=>edges.push([from,to,kind,scale]);
 const trunk=conflict?(happy?1:k==='breakaway'?-6:-3):!happy?(k==='vote'?0:-1):2;
 tie(0,1,l.tag,trunk);tie(1,0,l.tag,k==='breakaway'?-9:k==='exclude'&&!happy?-6:trunk);
 for(let i=2;i<seats.length;i++){
  const role=seats[i],leader=role==='Y'?0:1;
  if(role==='M'){
   tie(0,i,'care',2);tie(1,i,'care',2);tie(i,1,'care',1)
  }else if(role==='W'){
   tie(i,0,l.tag,conflict?-1:1);tie(i,1,l.tag,k==='breakaway'?1:happy?1:-1)
  }else{
   tie(i,leader,'bond',2);tie(leader,i,'care',conflict?3:2);
   if(conflict&&!happy){tie(i,1-leader,'conflict',-1);tie(1-leader,i,'conflict',-2)}
   else if(k==='work'||k==='dinner'||k==='venture')tie(1-leader,i,l.tag,1)
  }
 }
 return edges
}
function esApplyTrust(r,l){
 const ids=ensembleIds(l),edges=esEdges(l);
 const amounts=edges.map(([i,j,kind,n])=>{
  const x=ids[i],y=ids[j],base=trustOf(r,x,y),locked=initialEdge(x,y)?.fixedTie;
  const result=locked?base:trustAfter(r,x,y,n,kind==='conflict'||kind==='risk');
  if(result!==base)setTrust(r,x,y,result);
  return result-base
 });
 l.esTrust=amounts.join(',');l.delta=amounts[0];l.trust=trustOf(r,l.a,l.b)
}
function ensembleShifts(r,db,l){
 const ids=ensembleIds(l),attempt=l.esTrust.split(',').map(Number),rate=heartRate(r);
 const rows=[];
 esEdges(l).forEach(([i,j,reason,power],idx)=>{
  const x=ids[i],y=ids[j];
  if(!power||initialEdge(x,y)?.fixedTie||!who(x)||!who(y))return;
  const base=projectedBond(db,x,y),locks=bondLimits(x,y,r),drift=power>0?
   {like:power,close:1,respect:reason==='risk'||reason==='care'?2:1,hate:-1,envy:-1}:
   {like:power,close:power<-2?-2:-1,hate:-power,respect:power<-2?-2:0};
  if(l.ensemble==='jealousy'&&!i&&j===1&&power<0)drift.envy=6;
  if(l.ensemble==='repair'&&power>0){drift.hate=-4;drift.envy=-4}
  const shifts=heartKeys.map(key=>{
   if(locks.has(key))return 0;
   if(key==='trust')return attempt[idx];
   const n=drift[key]||0;
   const amount=Math.round(rate*n*(n>0?1-(base[key]/100)**2:1));
   return maxMin(base[key]+amount)-base[key]
  });
  if(shifts.some(Boolean))rows.push([x,y,reason,...shifts])
 });
 return rows
}
function validEnsemble(l,id){
 if(!l.ensemble)return true;
 if(typeof l.ensemble!=='string'||!Object.hasOwn(ensembleLibrary,l.ensemble)||l.kind||l.ref||l.arc||l.weave||l.motive||l.impulse||l.yearKind||l.ear||l.spill||typeof l.crowd!=='string'||typeof l.fact!=='string'||!l.fact)return false;
 if('esAlt' in l&&(l.esAlt!==true||!Object.hasOwn(esAlternates,l.ensemble)))return false;
 const ids=ensembleIds(l);
 if(ids.length<3||ids.length>6||new Set(ids).size!==ids.length||!ids.every(id)||ids[0]!==l.a||ids[1]!==l.b||ids[2]!==l.c)return false;
 if(typeof l.esSeats!=='string'||l.esSeats.length!==ids.length||!/^AB[YNMW]{1,4}$/.test(l.esSeats)||
 typeof l.esReasons!=='string'||l.esReasons.length!==ids.length||!l.esReasons.startsWith('ab')||![...l.esReasons].every(v=>Object.hasOwn(esReasons,v)))return false;
 if(![l.esFirst,l.esSecond].every(v=>typeof v==='string'&&v.trim()&&v.length<=32)||l.esFirst===l.esSecond)return false;
 if(typeof l.esTrust!=='string'||typeof l.sealed!=='boolean'||ensembleLibrary[l.ensemble].private&&!l.sealed||l.tag!==ensembleLibrary[l.ensemble].tag)return false;
 const changes=l.esTrust.split(',');
 if(changes.length!==esEdges(l).length||!changes.every(n=>/^-?\d{1,3}$/.test(n)&&Math.abs(+n)<=100)||+changes[0]!==l.delta)return false;
 if(l.inner&&(!Array.isArray(l.inner)||l.inner.length!==ids.length||!l.inner.every(row=>ids.includes(row?.id))))return false;
 if(l.shifts&&(!Array.isArray(l.shifts)||!l.shifts.every(row=>Array.isArray(row)&&ids.includes(row[0])&&ids.includes(row[1]))))return false;
 return l.outcome===(esResult(l.ensemble,esSummary(l.esSeats).winner,l.esSeats)?'warm':'cold')
}
function ensembleScene(r,ids,options={}){
 if(!r||!Array.isArray(ids)||shouldDecide(r))return;
 let actors=[...new Set(ids)].filter(id=>who(id)&&r.cast.includes(id)&&getPerson(r,id)&&!getPerson(r,id).to&&canJoin(r,id));
 const explicit=!!(options.type||options.manual);
 if(explicit&&(actors.length!==ids.length||actors.length>6))return;
 if(!explicit&&actors.length>2){
  const leader=weighted(actors,id=>(getPerson(r,id).energy+25)*(psyche(r,id).traits[0]+35));
  const size=Math.min(actors.length,pick([3,3,4,4,5,6])),pool=actors.filter(id=>id!==leader&&canMeet(r,leader,id));
  actors=[leader];
  while(pool.length&&actors.length<size){
   const next=weighted(pool,id=>encounterWeight(r,leader,id)*socialWeight(r,leader,id));
   actors.push(next);pool.splice(pool.indexOf(next),1)
  }
 }
 const [a,b,c]=actors;
 if(actors.length<3||!actors.every(id=>canMeet(r,a,id)))return;
 const k=options.type||esAutoType(r,actors);
 if(!k||!esPossible(r,k,actors))return;
 const last=!explicit&&r.log.slice(0,180).find(x=>x.ensemble===k);
 const alternate=!!(last&&esAlternates[k]&&!last.esAlt);
 const kit=esBook({ensemble:k,esAlt:alternate});
 const ballots=[['留在原地','换个地方'],['一同前往','分头行动'],['沿旧路返回','另找一条路'],['现在出发','明早再走']];
 const picks=k==='vote'?(explicit?[options.first,options.second]:pick(ballots.filter(pair=>pair[0]!==last?.esFirst))):[];
 const [first,second]=kit.sides.map((v,i)=>String(picks[i]||'').trim().slice(0,32)||v);
 if(first===second)return;
 const l={id:uid(),time:r.time,weather:r.weather,place:r.name,ensemble:k,esSeats:'AB',esReasons:'ab',esFirst:first,esSecond:second,
  a,b,c,na:getLabel(a),nb:getLabel(b),nc:getLabel(c),manual:!!options.manual,sealed:!!(kit.private||options.sealed),crowd:actors.join(','),
  title:kit.title,tag:kit.tag};
 if(alternate)l.esAlt=true;
 for(const id of actors.slice(2)){
  const [seat,reason]=esRespond(r,k,id,a,b,psyche(r,id),l.esSeats);
  l.esSeats+=seat;l.esReasons+=reason
 }
 l.outcome=esResult(k,esSummary(l.esSeats).winner,l.esSeats)?'warm':'cold';
 esRender(l,actors.map(who),String(options.premise||'').trim().slice(0,320));
 for(const id of actors){
  const p=getPerson(r,id),seat=ensembleSeat(l,id);
  p.energy=maxMin(p.energy-(l.tag==='risk'?10:seat==='W'?2:5));p.last=r.time;
  p.mood=ensembleWarm(l,id)?(seat==='W'?'平静':seat==='M'?'安心':'愉快'):(esSplit(k)?'不悦':'迟疑')
 }
 l.moodA=getPerson(r,a).mood;l.moodB=getPerson(r,b).mood;l.moodC=getPerson(r,c).mood;
 esApplyTrust(r,l);
 return recordEncounter(r,l)
}


function ensembleButton(r){
 return fullChronicle()&&r?btn('多人剧情','ensembleOpen','users','link'):''
}
function ensembleLink(r,l){
 if(!l.ensemble||!fullChronicle())return '';
 const {n,m,skip}=esSummary(l.esSeats);
 const status=l.ensemble==='vote'?`${n} 比 ${m}${skip?' · '+skip+' 人弃权':''}`:ensembleTypes[l.ensemble];
 return `<button type="button" class="esLink" data-act="ensembleDetail" data-id="${esc(l.id)}">
 <span>${I(l.sealed?'lock':'users',17)}${esc(status)}</span>查看 ${l.esSeats.length} 人反应 ${I('next',15)}</button>`
}
let ensembleDraft;
const esHost=()=>page==='space'&&fullChronicle()?activeRoom():null;
const esGroups=r=>availableGroups(r).map(g=>g.filter(id=>canJoin(r,id)&&!getPerson(r,id)?.to)).filter(g=>g.length>=3);
const esRoster=(r,group)=>r.map?siteFor(r,group[0])?.name||r.name:r.sceneName||r.name;
function openEnsemble(r,ids=[]){
 if(!r||r!==esHost())return;
 if(shouldDecide(r))return showDecision(r,waitingLine(r));
 const groups=esGroups(r);
 if(!groups.length){
  const small=r.cast.length<3;
  const hint=small?'至少需要三位参与者。可以先调整空间，加入更多角色。':'现在还没有三位清醒的角色在同一处。可在地图安排移动，等他们到齐后再开场。';
  const roster=small||!r.map?'':r.map.places.map(s=>{
   const people=onSite(r,s.id);
   return people.length?`<div class="esSite"><b>${esc(s.name)}</b><span>${people.map(id=>esc(getLabel(id))).join('、')}</span></div>`:''
  }).join('');
  return show('多人剧情',`<div class="esIntro">${I('users',24)}<p>${hint}</p></div>${roster}`,
    btn('知道了','close'),'medium esDialog')
 }
 const match=g=>ids.filter(id=>g.includes(id));
 const index=groups.reduce((best,g,i)=>match(g).length>match(groups[best]).length?i:best,0);
 const group=groups[index],invited=[...new Set(match(group))];
 const cast=ids.length?invited.slice(0,6):group.slice(0,Math.min(5,group.length));
 // A locked character who may not initiate can still participate by responding.
 const lead=cast.findIndex(id=>esLegal('vote',id,'A'));
 if(lead>0)cast.unshift(cast.splice(lead,1)[0]);
 ensembleDraft={r,groups,index,cast,type:'vote',first:'现在出发',second:'明早再走',premise:'',sealed:false,
  note:ids.length>cast.length?'已选中同一处的 '+cast.length+' 位受邀成员。每场最多 6 人，其他成员请到齐后再加入。':''};
 esEditor()
}
actions.ensembleOpen=()=>openEnsemble(esHost());
// Pick a past cast without leaving the event editor or changing its prompt.
function parties40(d){
 const r=d.r,book=circleBook(r),groups=[],seen=new Set();
 const add=(ids,label)=>{
  const party=ids.filter(id=>who(id)&&r.cast.includes(id));
  const key=party.slice().sort().join(',');
  if(party.length<3||seen.has(key))return;
  seen.add(key);groups.push({ids:party,label:label+' · '+party.map(id=>getLabel(id)).join('、')})
 };
 for(const item of book.active)add(item.ids,item.name);
 for(const l of r.log){
  if(l.ensemble)add(ensembleIds(l),trim(l.title,20));
  if(groups.length>=14)break
 }
 return groups
}
function partySelector40(d){
 const groups=parties40(d);
 if(!groups.length)return '';
 return `<label class="field replayGroup40">再聚一次<select data-change="party40" aria-label="再聚一次"><option value="">选用社交圈或最近的阵容</option>${groups.map((g,i)=>opt(String(i),g.label,'')).join('')}</select></label>`
}
changes.party40=el=>{
 const d=ensembleDraft;if(!d||d.r!==esHost()||el.value==='')return;
 const party=parties40(d)[+el.value];if(!party)return;
 const matches=d.groups.map(g=>party.ids.filter(id=>g.includes(id)));
 const best=matches.reduce((a,g,i)=>g.length>matches[a].length?i:a,0);
 if(matches[best].length<3){el.value='';return toast('同一地点清醒的成员不足三人，保留原选角。')}
 d.index=best;d.cast=matches[best].slice(0,6);
 const first=d.cast.findIndex(id=>esLegal(d.type,id,'A'));
 if(first>0)d.cast.unshift(d.cast.splice(first,1)[0]);
 d.note=d.cast.length===party.ids.length?'已沿用原阵容。':'已选中同一地点的 '+d.cast.length+' 人，每场最多 6 人。';
 esEditor()
};


function esEditor(){
 const d=ensembleDraft;if(!d||esHost()!==d.r)return;
 const {r,groups,index,type,cast}=d,g=groups[index],book=ensembleLibrary[type],okay=esPossible(r,type,cast);
 const site=groups.length>1?`<label class="field">相聚地点<select data-change="esSite">${groups.map((group,i)=>opt(String(i),esRoster(r,group)+' · '+group.length+' 人',String(index))).join('')}</select></label>`:`<div class="esOnly">${I('footPin',15)}${esc(esRoster(r,g))} · ${g.length} 人可选</div>`;
 const choose=Object.entries(ensembleTypes).map(([key,label])=>`<option value="${key}" ${key===type?'selected':''} ${esAvailable(r,key)?'':'disabled'}>${label}${esAvailable(r,key)?'':'（已关闭）'}</option>`).join('');
 const members=g.map(id=>{
  const j=cast.indexOf(id),name=getLabel(id),role=j===0?'发起':j===1?'回应':j>=2?'参与':'加入';
  return `<button type="button" data-act="esMember" data-id="${esc(id)}" aria-pressed="${j>=0}" aria-label="${esc(name)} · ${role}">
  ${ava(who(id))}<span>${esc(name)}<small>${role}</small></span><i>${j>=0?j+1:I('plus',14)}</i></button>`
 }).join('');
 const field=(k,label)=>`<label class="field">${label}<input type="text" maxlength="32" value="${esc(d[k])}" data-input="esText" data-key="${k}"></label>`;
 const privateEvent=book.private||d.sealed;
 const body=`<div class="esChooser"><label class="field">群像类型<select data-change="esType">${choose}</select></label>${site}</div>
 <div class="esPrompt"><span>${I(type==='vote'?'check':'feather',16)}${esc(book.title)}</span>${esc(book.topic)}</div>
 ${type==='vote'?`<div class="esChoices">${field('first','第一项')}${field('second','第二项')}</div>`:''}
 ${partySelector40(d)}
 <div class="esCastHead"><b>出场角色 <span>${cast.length} / 6</span></b>${btn('重选顺序','esClear','','link')}</div>
 <p class="esHint">按点选顺序安排 3 至 6 人。前两位${type==='vote'?'分别提出两项并各投一票，其他人可支持或弃权。':'引出事件，其余角色会自行回应。'}</p>
 <div class="esCast">${members}</div>
 ${d.note?`<p class="esHint">${esc(d.note)}</p>`:''}
 ${!okay?'<p class="esWarn">前两位的角色底线或关系限制与本场冲突。请重选顺序或换一种剧情。</p>':''}
 <label class="field">开场背景（选填）<textarea data-input="esText" data-key="premise" rows="2" maxlength="320" placeholder="只填写所有在场者都能获知的事。留空即可使用示例。">${esc(d.premise)}</textarea></label>
 <label class="esPrivate"><input type="checkbox" data-change="esPrivate" ${book.private?'disabled':''} ${privateEvent?'checked':''}><span>仅限本场角色知晓<small>${book.private?'这类剧情默认保密。':'勾选后，未参与者无法听说，观察视角也不会展示。'}</small></span></label>`;
 const previous=modal.classList?.contains?.('esDialog')?$('.mbody',modal)?.scrollTop:0;
 show('多人剧情',body,btn('取消','close')+btn('演出并推进 1 小时','esPerform','play','btn primary','',!okay||cast.length<3?'disabled':''),'medium esDialog');
 if(previous)$('.mbody',modal).scrollTop=previous
}
changes.esSite=el=>{
 const d=ensembleDraft;if(!d||d.r!==esHost()||!d.groups[Number(el.value)])return;
 d.index=Number(el.value);d.cast=d.groups[d.index].slice(0,5);d.note='';esEditor()
};
changes.esType=el=>{if(!ensembleDraft||!Object.hasOwn(ensembleLibrary,el.value))return;ensembleDraft.type=el.value;esEditor()};
changes.esPrivate=el=>{if(ensembleDraft)ensembleDraft.sealed=el.checked};
inputs.esText=el=>{if(ensembleDraft&&['first','second','premise'].includes(el.dataset.key))ensembleDraft[el.dataset.key]=el.value};
actions.esMember=id=>{
 const d=ensembleDraft;if(!d||d.r!==esHost()||!d.groups[d.index].includes(id))return;
 if(d.cast.includes(id))d.cast=d.cast.filter(k=>k!==id);
 else if(d.cast.length===6)return toast('最多 6 人。请先取消一位再加入。');
 else d.cast.push(id);
 d.note='';esEditor()
};
actions.esClear=()=>{if(ensembleDraft){ensembleDraft.cast=[];ensembleDraft.note='';esEditor()}};
actions.esPerform=()=>{
 const d=ensembleDraft,r=esHost();if(!r||!d||d.r!==r)return;
 if(shouldDecide(r))return showDecision(r,waitingLine(r));
 if(d.type==='vote'&&(!d.first.trim()||!d.second.trim()||d.first.trim()===d.second.trim()))return toast('请填写两项不同的选择');
 if(d.cast.length<3||d.cast.length>6||!esGroups(r).some(group=>d.cast.every(id=>group.includes(id))))return toast('需要 3 至 6 位在同一地点的角色');
 if(!esPossible(r,d.type,d.cast))return toast('请重新选择可用的角色或剧情');
 pauseClock(false);spendEncounter(r,d.cast);
 const l=ensembleScene(r,d.cast,{...d,manual:true});
 settleTogether(r);modal.close();ensembleDraft=null;save();render();
 if(l)actions.ensembleDetail(l.id);else toast('时间已推进，角色状态有变，未能开场')
};
function esChoiceText(l,i){
 const seat=l.esSeats[i],side=esSide(seat);
 return side==='A'?l.esFirst:side==='B'?l.esSecond:l.ensemble==='vote'?'弃权':seat==='M'?'调停':'旁观'
}
function esCard(l,id,i,rows){
 const seat=l.esSeats[i],why=l.esReasons[i],actor=who(id);
 const role=({A:'发起',B:'回应',Y:'支持',N:'支持',M:'调停',W:l.ensemble==='vote'?'弃权':'观望'})[seat];
 const text=esChoiceText(l,i),thought=rows.find(row=>row.id===id)?.thought||ensembleVoice(l,id);
 const direction=(l.shifts||[]).filter(row=>row[0]===id);
 const deltas=direction.map(row=>{
  const changes=heartKeys.map((key,j)=>[key,row[j+3]]).filter(([,n])=>n).sort((p,q)=>Math.abs(q[1])-Math.abs(p[1]));
  return `<div><span>→ ${esc(getLabel(row[1]))}</span>${changes.map(([key,n])=>`<small class="${n>0?'up':'down'}">${heartNames[key]}${hideFeelings()?(n>0?'上升':'下降'):(n>0?' +':' ')+n}</small>`).join('')}</div>`
 }).join('');
 return `<article class="esPerson es${esSide(seat)}"><header>${ava(actor)}<b>${esc(getLabel(id,ensembleNames(l)[i]))}</b><span>${esc(role)}${text!==role?' · '+esc(text):''}</span></header>
 <p>“${esc(thought)}”</p><small>${I('thought',13)}${esc(esReasons[why])}</small>
 ${deltas?`<details><summary>对 ${direction.length} 人的感受变化</summary><div class="esDeltas">${deltas}</div></details>`:''}</article>`
}
actions.ensembleDetail=id=>{
 const r=esHost();if(!r)return;
 const l=r.log.find(x=>x.id===id);if(!l?.ensemble)return;
 const ids=ensembleIds(l),{n,m,skip,winner}=esSummary(l.esSeats),rows=innerIndex(r).events.get(id)||[];
 const vote=l.ensemble==='vote';
 const verdict=vote?winner?'多数选择「'+(winner==='A'?l.esFirst:l.esSecond)+'」':'平票，暂未决定':ensembleTypes[l.ensemble]+' · '+ids.length+' 人';
 const tally=vote?`<div class="esTally"><div><b>${esc(l.esFirst)} · ${n} 票</b><b>${esc(l.esSecond)} · ${m} 票</b></div><i><i style="width:${n*100/ids.length}%"></i><i style="width:${m*100/ids.length}%"></i></i>
 <small>${skip?'弃权 '+skip+' 人 · ':''}共 ${ids.length} 人投票</small></div>`:'';
 show('群像回放',`<div class="esHeading"><small>${I(l.sealed?'lock':'users',15)} ${esc(l.place)} · ${esc(atMinute(worldMinutes(l)))}</small><h3>${esc(verdict)}</h3></div>
 ${tally}<details class="esStory" open><summary>${esc(l.title)}</summary><p>${esc(l.body)}</p></details>
 <div class="esCastHead"><b>各自的选择</b><small>${I('lock',13)}仅作者可见</small></div>
 <div class="esPeople">${ids.map((cid,i)=>esCard(l,cid,i,rows)).join('')}</div>`,
 btn('查看心声','hearEvent','thought','link',id)+btn('完成','close','check','btn primary'),'medium esDialog')
};

