'use strict';
const heartModes={light:['轻量','情绪起伏小，适合轻松日常。'],normal:['自然','按角色性格反应，适合长线观察。'],deep:['深度','感受更强烈，余波更长。']};
const heartMode=r=>Object.hasOwn(heartModes,r?.heartLevel)?r.heartLevel:'normal';
const heartKnots=r=>r?.wounds!==false;
const heartConflict=r=>r?.outbursts!==false;
const heartOptions=r=>({heartLevel:heartMode(r),wounds:heartKnots(r),outbursts:heartConflict(r)});
function applyHeartOptions(r,f){
 Object.assign(r,heartOptions({...r,...f}));mindCache.delete(r)
}
function validHeartRoom(r){
 return (!('heartLevel' in r)||typeof r.heartLevel==='string'&&Object.hasOwn(heartModes,r.heartLevel))&&['wounds','outbursts'].every(k=>!(k in r)||typeof r[k]==='boolean')
}
function validHeartEvent(l){
 if('hurtMode' in l&&!['light','normal','deep','off'].includes(l.hurtMode))return false;
 if(l.weave==='reflection')return l.b===''&&typeof l.tide==='string'&&Object.hasOwn(tideSolos,l.tide);
 return !('tide' in l)
}
function heartSetupField(f){
 const mode=heartMode(f);
 const check=(id,text,hint)=>`<label class="tideOption"><input type="checkbox" data-change="roomTideToggle" data-id="${id}" ${f[id]===false?'':'checked'}><span>${text}<small>${hint}</small></span></label>`;
 return `<details class="tideSettings"><summary>心理模拟 <span>${heartModes[mode][0]}模式</span></summary><div class="tideChoices">${Object.entries(heartModes).map(([key,[title,detail]])=>`<label><input type="radio" name="tideLevel" data-change="roomTide" value="${key}" ${mode===key?'checked':''}><span>${title}<small>${detail}</small></span></label>`).join('')}</div>
 ${check('wounds','心结','关闭后暂停形成、触发和化解心结，保留已有记录。')}
 ${check('outbursts','情绪冲突','允许角色因积怨、嫉妒或压力主动发难。关闭后仍可能有普通分歧和剧情冲突。')}</details>`
}
changes.roomTide=el=>{
 if(!spaceSetup||!el.checked)return;
 spaceSetup.heartLevel=el.value;
 $('summary span',el.closest('details')).textContent=heartModes[el.value][0]+'模式'
};
changes.roomTideToggle=el=>{if(spaceSetup)spaceSetup[el.dataset.id]=el.checked};
// A combination is a reading of two measurements at the same instant.
// It is never saved as an independent memory or sent to other participants.
const tidePairs=[
 ['患得患失',0,64,9,18,'越是珍惜眼下，越怕一转身就失去。','笑着向前走了两步，又回头看了一眼','“等会儿，你还在这里吗？”','reassure'],
 ['悲愤',8,19,10,17,'一想起难过的事，连声音都绷紧了。','攥紧手指，眼眶却先红了','“等一下，这事我还有话要说。”','revisit'],
 ['忐忑',6,34,4,-44,'盼着事情快些发生，又担心自己做不好。','把将要迈出去的脚收了半步','“我想试试。能让我先练一遍吗？”','reassure'],
 ['自我封闭',3,35,16,-34,'明明想有人作伴，话到嘴边却咽了回去。','避开了目光，往安静的地方挪了一点','“嗯。让我自己待一会儿。”','pause'],
 ['强烈的补偿欲',5,16,17,42,'想做点实实在在的事，弥补先前的过失。','把留到最后的那件活悄悄揽了过来','“这一次，让我多做一点。”','gift'],
 ['心灰意冷',11,17,13,-40,'感到委屈，又觉得怎么说都没人懂。','垂下了眼睛，慢慢松开指节','“算了。今天就说到这里吧。”','pause'],
 ['又怕又想知道',7,43,9,17,'很想弄清真相，又怕答案和自己想的一样。','停在原地，侧过耳朵听得更加仔细','“先别往前。刚才那一下，你听清了吗？”','guarded'],
 ['无力感',1,41,14,-39,'事情挤在一起，一时找不到自己能决定的那一步。','在半空比划了一下，又把手放了下来','“能不能先只做一件事？”','reset'],
 ['安稳与满足',0,67,12,55,'身边有了可以安心停留的位置，想把喜悦分出去一点。','舒展了眉头，往旁边让出一个位置','“不急。再一起待一会儿吧。”','shareJoy'],
 ['带着遗憾继续前进',10,17,15,43,'难过还没有过去，但已经想好了明天要做的第一件事。','吸了吸鼻子，抬起头向前迈了一步','“我还记得。走吧，我们接着来。”','reset']
];
function tideMix(m){
 if(!m||m.length!==18)return [];
 const out=[];
 for(const [name,i,x,j,y,meaning,move,words,k] of tidePairs){
  const u=m[i]-x,v=y<0?-y-m[j]:m[j]-y;
  if(u>=0&&v>=0)out.push({name,i,x,j,y,meaning,move,words,k,score:Math.min(u,v)*2+Math.max(u,v)/2})
 }
 return out.sort((a,b)=>b.score-a.score)
}
function tideSummary(m,p,hereNow,r){
 const mixes=tideMix(m),hidden=hideFeelings();
 const val=(i,v)=>psycheKeys[i]+(hidden?(v<0?'偏低':'偏高'):' '+m[i]);
 const count=hereNow&&r&&heartKnots(r)&&typeof hurtUnresolved==='function'?hurtUnresolved(p):0;
 if(!mixes.length&&!count)return '';
 const tag=q=>`<details><summary>${q.name}</summary><p>${q.meaning}<small>${val(q.i,q.x)} · ${val(q.j,q.y)}</small></p></details>`;
 return `<div class="tideMix"><div>${mixes.map(tag).join('')}</div>${count?btn('未解心结'+(hidden?'':' · '+count),'memoryTab','','link','心结'):''}</div>`
}
function tideForStage(room,c){
 return room&&room.cast?.includes(c.id)&&!stageState(room,c).masked?tideMix(psyche(room,c.id).mind)[0]:null
}

const tideTags={shareJoy:'bond',reassure:'care',reconcile:'bond',gift:'care',revisit:'conflict',reset:'calm',tellMore:'bond',returnPlace:'calm'};
Object.assign(impulseStories,{
 shareJoy:[
 ['一人一半','{A}一路小跑追上{B}，摊开手心。两颗圆滚滚的果子，还带着几滴水。“今天挑的，尝尝？”','{B}拿走小的那颗，咬了一口，酸得直眯眼。两个人笑了半天，又把各自的半颗换给了对方。','“刚吃过了。”{B}摆摆手。{A}把果子装回口袋，隔着布轻轻碰了碰圆鼓鼓的两团。'],
 ['借你一只耳朵','{A}凑到{B}身旁，指了指不远处。“听，刚才那只鸟又来了。”','两个人仰着脸，等了半天，只等来一声短促的喷嚏。{B}揉揉鼻子。{A}笑得差点没站稳。','{B}只听了一瞬就匆匆走开了。隔了好一会儿，远处才传来一声清亮的鸟鸣。']],
 reassure:[['明天还有吗','{A}把今天的东西收得很慢。等到{B}也快收拾好了，才问了一句。“明天，你还有空吗？”','“有啊。”{B}把手里最后一件东西放下，“你想几点？”\n\n{A}终于舍得把袋口系紧了。','“得看明天的事。”{B}有些为难。{A}点了点头，手里的结却越打越紧。']],
 reconcile:[['这回说完','{A}在{B}面前停了停。“以前有件事，我每回说到一半就岔开了。今天能不能听我说完？”','{B}把手里的东西搁下来。中途有两次想插话，都忍住了。\n\n“原来你那时候是这么想的。”听到这里，{A}终于敢抬头。','“能改天吗？”{B}的手一直没停。\n\n{A}点头，往回走了几步，才把提前想好的第一句话小声念了出来。']],
 gift:[['折了几次的纸鹤','{A}把一只纸鹤放到{B}手边。翅膀上的折痕深浅不一。“上次的事，对不起。我想亲手给你做点什么。”','{B}将歪掉的那边翅膀轻轻展平。“这一步怎么折的？你再折一遍给我看。”','{B}没有伸手。“我得再想想。”{A}把纸鹤托回掌心，替它拢好了翅膀。']],
 revisit:[['还差一句话','“又要这样过去吗？”{A}突然按住桌角。{B}抬起头，{A}的声音低了些。“上回也是这样。我还没说完。”','{B}往后退了半步。“好。你说，我听着。”\n\n{A}慢慢松开手。原本以为要吵上半天的话，几句就说完了。','“上回我也没说完。”{B}回答得很快。两人同时开口，又一齐停下，谁也不愿先让步。']],
 reset:[['先划掉一行','{A}将排得密密麻麻的计划递到{B}眼前。“我想换个顺序。先做最下面这件，行不行？”','{B}接过笔，把那一行圈了出来。“从哪儿开始？”\n\n这回，{A}很快就给出了答案。','{B}指了指第一行。“这个才最急。”{A}把纸折起，只留出自己挑的那一行。“我先做完这一件。”']],
 tellMore:[['这句话让我说完','{A}叫住{B}，斟酌了好一会儿。“有些话我总讲不明白。你能听听看吗？”','{B}听得仔细，等{A}停下来，才把听到的话换了种说法讲了一遍。“是这个意思吗？”\n\n{A}连连点头。','{B}很快就给出了一个主意。{A}张了张嘴，还是没能说出那句“我只是想让你听一听”。']],
 returnPlace:[['绕一点路','走到这里，{A}的脚步忽然慢了下来。“换条路走吧。”{B}顺着那道目光望过去，没看出什么异样。','{B}只问了一句往哪边。听到回答，便先往那边迈出了一小步。','“可是这边近。”{B}走了几步才发现，{A}还站在原来的地方。']]
});
const tideVoices={
 shareJoy:['开心的时候，头一个念头就是想找个人一起。','被人惦记的滋味，原来这么好。'],
 reassure:['现在这样就很好了。明天还能一样吗？','问到明天的时候，那双眼睛一直看着我。'],
 reconcile:['今天至少说出了第一句。','原来那件事一直没有过去。'],
 gift:['想补上的东西比这只纸鹤重多了。','那些折痕，好像来来回回改过许多次。'],
 revisit:['这回我不想再把话咽回去了。','刚才那一下，我差点也跟着急了。'],
 reset:['就从自己能决定的那一步开始。','看来这次的顺序很要紧。'],
 tellMore:['只要有人听懂一句，我就能把第二句说下去。','我是不是太急着回答了？'],
 returnPlace:['走到这里，心里还是会紧一下。','刚才那几步，好像走得很勉强。']
};
function tideChoices(r,a,b,p,f,include,limits){
 const m=p.mind,trait=p.temper||temperValues(a),mix=tideMix(m)[0],hit=hurtContext(r,a.id,b.id);
 const same=hit&&hit.trigger!=='place',close=f.trust>=46&&f.hate<35;
 const quiet=/不主动|独来独往/.test(limits);
 const mend=!quiet&&!/不道歉|从不认错|不认错|不认输/.test(limits);
 const speak=!quiet&&m[16]+trait[2]*.3>=42;
 const together=close&&!quiet;
 const fight=heartConflict(r)&&!/不发火|不发脾气|不大声|不吼|从不提高|永远温柔|不提高|不生气|不争吵|不吵架|不翻旧账|不主动/.test(limits);
 const urge=(name,n)=>include(name,n+(mix?.k===name?4:0));
 if(hit?.trigger==='place')urge('returnPlace',3+hit.severity/18);
 if(same){
  if(['guilt','regret'].includes(hit.kind)&&mend)urge('apology',5+hit.severity/20);
  else if(speak&&trait[4]+m[15]>78&&f.hate<55)urge('reconcile',3+trait[4]/20);
  if(fight&&(m[8]>=20||mix?.name==='悲愤'||hit.severity>=70&&trait[4]<38))urge('revisit',5+trait[8]/20)
 }
 if(mend&&m[5]>=15&&m[17]>=36&&!/不送礼/.test(limits)&&(seekRepair(p,b.id)||same&&['guilt','regret'].includes(hit.kind)))urge('gift',6);
 if(together&&m[0]>=67&&m[16]>=35)urge('shareJoy',3);
 if(together&&m[13]<=39&&speak&&f.trust>=55&&!/不倾诉/.test(limits))urge('tellMore',4);
 if(together&&speak&&['患得患失','忐忑'].includes(mix?.name))urge('reassure',3+trait[3]/28);
 if(!quiet&&(m[14]<=36||mix?.k==='reset')&&m[17]>=33)urge('reset',4);
 return fight
}
function tideChance(r,a,b,tag){
 let n=0;
 for(const [id,other] of [[a,b],[b,a]]){
  const h=hurtContext(r,id,other);
  if(h)n-=h.severity/(h.trigger==='place'?32:tag==='care'?20:9)
 }
 return Math.max(-16,n)
}
const tideSolos={
 journal:['写给自己的那一页','找了个清静角落，在纸上写下一句“我其实想说”。笔尖停了很久，终于一口气写满了整页。','纸折了两折，收进贴身的口袋。','至少在这一页上，我可以把话说完。','calm'],
 probe:['再核对一次','找出一张空纸，把记得的细节依次写下，拿不准的地方都画了小小的圈。','有一处前后对不上。纸上添了个问号，还没有填答案。','先分清哪些是亲眼见到的，哪些只是我猜的。','mystery'],
 walk:['独自走一会儿','放慢脚步，挑了条清静的路，默数自己的呼吸。走着走着，终于不用再刻意数下去。','回过神来时，绷了一整天的肩膀松了些。','这一小段时间，留给自己。','calm'],
 plan:['只留下第一步','把今天想做的事列在纸上，一项项划掉，直到只剩下一行。','在最后那行字下面，重重画了一道横线。','总有一件小事能由我自己决定。','calm']
};
function tideSolo(r){
 const recent=r.log.slice(0,100);
 if(recent.some(e=>e.tide&&r.time-e.time<12))return;
 const pool=[];
 for(const id of r.cast){
  if(!keepsakePresent(r,id)||recent.some(e=>e.tide&&e.a===id&&r.time-e.time<36))continue;
  const p=psyche(r,id),m=p.mind,c=who(id),rules=(c.locks||'')+' '+(c.intentLimit||'');
  const add=(k,score)=>{if(!recent.some(e=>e.tide===k&&r.time-e.time<48))pool.push({id,k,score})};
  if((m[13]<40||m[3]>=35&&m[16]<35)&&!/不写|不会写|不识字/.test(rules))add('journal',56-m[13]+m[3]/3);
  if(m[1]>=43&&!/不独处|不独行|不独自|无法行走/.test(rules))add('walk',m[1]-23);
  if(m[14]<=36&&!/不写|不会写|不识字/.test(rules))add('plan',58-m[14]);
  if(m[7]>=46&&moodShift(p)[1]>=10&&p.history.slice(-8).some(e=>e.code==='mystery'||e.code==='fragment'||e.code==='pass')&&!/不写|不会写|不识字|不调查|不探究/.test(rules))add('probe',m[7]-25)
 }
 if(!pool.length||Math.random()>({light:.28,normal:.58,deep:.86})[heartMode(r)])return;
 const {id,k}=weighted(pool,q=>Math.max(1,q.score)),[title,text,ending,,tag]=tideSolos[k];
 return weaveEvent(r,{a:id,tide:k,title,summary:getLabel(id)+text,ending,tag})
}
