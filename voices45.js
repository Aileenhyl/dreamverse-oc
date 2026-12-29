'use strict';
// Rehearsal and play share a view of public affiliations. Never put whole
// membership rows, private ambitions, pact notes or numerical scores in text.
const factionVoice45=(()=>{
 const topics=/势力|阵营|同盟|盟友|结盟|盟约|谈判|和谈|议和|交涉|停火|停战|休战|效忠|忠诚|站队|站哪|站在.{0,7}那边|背叛|叛逃|叛变|归顺|退出.{0,4}(?:家族|宗门|组织)|组织|宗门|门派|家族|公会|帮派|两国|两派|敌对|派系|同门|外交|效力|立场|联手|两家.{0,4}合作/;
 const identity=/属于|来自哪|为谁|给谁|哪一?个?(?:势力|阵营|组织|家族|门派|宗门|公会)|什么职|担任|是谁的人|你是做什么|哪一派|身份|做什么的/;
 const ceasefire=/停战|休战|停火|议和|和谈/;
 const aid=/营救|救援|救人|赈灾|护送|疏散|转移伤员/;
 const contest=/比赛|竞赛|比试|名额|参赛|联赛|参选/;
 const betrayal=/背叛|叛逃|叛变|归顺|投靠|退出|离开.{0,3}(?:家族|宗门|组织)|倒戈|放弃效忠/;
 const avoid=/机密|卧底|内鬼|秘密|隐私|隐瞒|瞒着|真实身份|隐藏身份|一言不发|沉默|不说话|闭口|换个话题|转移话题|别再问|别再提|不要提|不要说|不想谈|拒绝回答/;
 const general=/^(?:见面|重逢|重聚|聊聊|他们又见面了|两人重逢|两人碰面|两人交谈|再次相遇|聊起往事|好久不见|再谈一次|继续谈|上次的事|接着上次的话题)[。！!？?]*$/;
 const tidy=(value,n)=>trim(String(value||'').replaceAll('|','｜').replace(/\s+/g,' ').replace(/[，。！；…\s]+$/g,''),n);
 function safeFor(cast,r){
  const blocked=w.chars.flatMap(c=>[c.secret,c.intentSecret,!cast.includes(c)&&c.name]).filter(Boolean);
  for(const m of r?.missions43||[])for(const t of m.tasks)if(t.aim)blocked.push(t.aim);
  return text=>!blocked.some(s=>text.includes(s))
 }
 // A named affiliation can disambiguate a character with multiple jobs.
 // Otherwise prefer a shared group and use stable roster order for ties.
 function view(a,b,r,text,cast){
  if(!a||!houses45().length)return;
  const safe=safeFor(cast,r);
  const publicOf=c=>c?affiliations45(c.id,r).filter(({f,m})=>!m.hidden&&safe(f.name)):[];
  const left=publicOf(a),right=publicOf(b);
  if(!left.length&&!right.length)return;
  const pick=(rows,peers)=>rows.find(x=>text.includes(x.f.name))||
   rows.find(x=>x.m.role?.length>=2&&text.includes(x.m.role))||
   rows.find(x=>peers.some(p=>p.f===x.f))||rows[0];
  const mine=pick(left,right),other=pick(right,left);
  const own=mine?.f,peer=other?.f,same=!!own&&own===peer;
  const stance=own&&peer&&!same?pact45(own.id,peer.id,r).stance:'';
  const name=own&&tidy(own.name,24),their=peer&&tidy(peer.name,24);
  const role=mine?.m.role&&safe(mine.m.role)?tidy(mine.m.role,18):'';
  const goal=own?.goal&&safe(own.goal)?tidy(own.goal,42):'';
  const named=[name,their,role].some(q=>q&&text.includes(q));
  const dual=left.find(m=>m.f!==own&&pact45(own.id,m.f.id,r).score<=-20);
  const divided=dual&&(text.includes(dual.f.name)&&text.includes(own.name)||/忠诚|站哪|站队|两边|二选一/.test(text))?tidy(dual.f.name,24):'';
  const explicit=named||topics.test(text)||divided||goal&&text.includes(goal);
  const member=role?name+'的'+role:name+'的一员';
  const recent=r?.log.find(l=>l.house45&&!l.sealed&&!l.ref&&!l.kind&&l.title&&safe(l.title)&&
   (l.house45===own?.id||l.other45===own?.id||l.house45===peer?.id||l.other45===peer?.id)&&
   cast.every(c=>[l.a,l.b].includes(c.id)&&isOriginal(wasThere(r,c.id,l.id))));
  const event=recent?tidy(recent.title,24):'';
  const loyal=mine?.m.loyalty>=70,shaken=mine?.m.loyalty<35;
  const personal=b&&stageBond(r,a,b);
  const warm=personal&&!personal.cool&&personal.f.trust>=65;
  const wary=personal?.cool||personal?.tone==='scar';
  const rival=stance==='敌对'||stance==='竞争',ally=stance==='同盟'||stance==='友好';
  return {name,their,member,role,goal,stance,same,rival,ally,loyal,shaken,wary,warm,event,explicit,safe,divided}
 }
 function brief(a,b,r,text,cast,publicOnly=false){
  const p=view(a,b,r,text,cast);
  if(!p?.name)return '';
  const bond=p.same?'同属'+p.name:p.stance?'与'+p.their+'的关系为'+p.stance:'';
  const identity=p.divided?'同时属于'+p.divided+'，两边有分歧':'';
  return ['公开身份为'+p.member,bond,identity,p.explicit&&p.goal&&'公开目标为「'+p.goal+'」',
   publicOnly?'':p.rival&&p.warm?'私下信任对方，谈公事时仍有顾虑':(p.ally||p.same)&&p.wary?'公事可商量，私下仍有戒心':''
  ].filter(Boolean).join('，')
 }
 function novelBrief(cast,r,text){
  if(!houses45().length)return '';
  const rows=cast.map((c,i)=>{
   const info=brief(c,i?cast[0]:cast[1],r,text,cast);
   return info&&c.name+'的'+info
  }).filter(Boolean);
  return rows.length?'只在相关场景表现立场，不替集体作决定。'+trim(rows.join('。'),280):''
 }
 // The local lines form a short negotiation. A cue or a direct question
 // starts a new beat. Alternatives feed the stage's existing retake logic.
 function answer(p,text,beat=0){
  const {name,their,member,goal,stance,same,rival,ally,loyal,shaken,wary,warm,event}=p;
  if(!beat&&p.divided)return '我既是'+name+'的人，也是'+p.divided+'的人。你让我把哪一个名字划掉？|今天把'+name+'和'+p.divided+'的人都请来吧。我不想再把一句话说两次。';
  if(!betrayal.test(text)&&!identity.test(text)){
   if(ceasefire.test(text)&&!same&&name&&their)return [
    ally?name+'和'+their+'一向交好。先让伤员过去，行吗？|我替'+name+'开这个口。'+their+'能不能先给伤员让出路来？':
     warm?'我信你。可'+name+'和'+their+'的人都看着，谁肯先让伤员过去？|我能走到这里，是因为信你。你打算怎么劝'+their+'停手？':
     name+'和'+their+'还没谈拢。能先让伤员过去吗？|停火的条件慢慢谈。'+name+'的人还在等我回话。',
    wary||loyal&&rival?'先让你们的人退开十步。我要亲眼看着。|我得替'+name+'的人想想。谁能保证没人趁机动手？':
     '我去把人叫开。别让担架等太久。|让两边都退开几步。我来接第一副担架。',
    '我先走过来。看清楚了，我空着手。|我往前走。你只要让他们别动。',
    '都往后退！让出一条路来。|慢一点。让伤员先过。'
   ][beat];
   if(aid.test(text)&&name&&their)return [
    name+'能出人手。你们还缺什么？|来不及等'+name+'回话了。还有谁没出来？',
    wary?'把人送到路口。剩下的我自己来。|我得先认清来接应的是谁。':
     '替我照一下，名单上有两个字看不清了。|帮我念名字。每应一声，我就在这儿画个圈。',
    '还有最后一个。再叫一次试试。|等等，这里还漏了一个名字。',
    '听到了。在那边，跟我来。|先别出声。我好像听到了。'
   ][beat];
   if(contest.test(text)&&name&&their)return [
    '只剩一个名额。'+name+'想争一争。|我想替'+name+'出场。你怎么想？',
    wary?'先把规矩说清楚。上场的机会该靠自己争。|谁也别急着领走。我们照规矩比一场。':
     '我想试试。能不能先陪我练一次？|也算我一个。就借这里试试，行吗？',
    '好，谁先来？|从头开始，准备好了吗？',
    '我先来。你可别让我。|这回轮到我了。'
   ][beat]
  }
  if(!name)return ['这件事，你能替'+their+'做主吗？|我想先听你自己的意思。'+their+'那边，晚一点再谈。','我只想知道，你能答应哪一件？|把我们说好的那一条记下来吧。','这一条，写谁的名字？|你会把它带回去吗？','写我的名字吧。|把笔给我。我来写。'][beat];
  if(!beat){
   if(stance&&/什么关系|敌人|是盟友|是同盟|关系如何|立场|关系怎么样/.test(text)){
    const status={同盟:'是盟友',友好:'交情不错',中立:'各有各的打算',竞争:'谁都想赢',敌对:'一直不对付'}[stance];
    return name+'和'+their+status+'。'+(rival&&warm?'我对你的信任倒没变。':ally&&wary?'不过我还得看看你打算怎么做。':'你想问的只是这个吗？')
   }
   if(identity.test(text))return '我是'+member+'。|我在'+name+(p.role?'，担任'+p.role:'')+'。你想问哪件事？';
   if(/目的|目标|图什么|打算做什么|想做什么|想要什么|为什么而来/.test(text)&&goal)
    return name+'想做的事，我可以明说。'+goal+'。|「'+goal+'」，这是'+name+'给出的答复。';
   if(betrayal.test(text)){
    if(loyal)return '要我离开'+name+'？这件事我不能答应。|我答应过'+name+'的人。你换个条件吧。';
    if(shaken)return '离开'+name+'之后呢？你能给我一天想想吗？|我也想过放下在'+name+'的差事。可我还没想好下一步。';
    return '我会自己回'+name+'问清楚。先别替我选。|我要听听'+name+'那边怎么说，再给你答复。'
   }
   if(event&&/上回|上次|记得|后来|再谈|重逢|重聚|碰面|见面|往事|之后|再见|见过/.test(text))
    return '「'+event+'」那回，我有句话没说完。|还记得「'+event+'」吗？我想换个办法。';
   if(same)return wary?'同在'+name+'，有些事我还是想听你亲口解释。|在'+name+'一起做事，不代表我能替你担保。':
    '咱们都是'+name+'的人。出了差错，谁去交代？|要按'+name+'的规矩办，第一件事由谁来做？';
   if(rival){
    if(warm)return '我信你。可要让'+name+'相信'+their+'，你手上有什么？|你一个人来，我肯听。'+name+'和'+their+'之间的事，得另算。';
    if(shaken)return name+'和'+their+'还要争到什么时候？我想听听你的办法。|这回我不想照'+name+'的老办法走了。';
    return name+'和'+their+(stance==='敌对'?'还在对立。':'都想争先。')+'你打算先让哪一步？|替'+name+'来之前，我只想好了一个问题。谁能担保？'
   }
   if(ally)return wary?name+'和'+their+'交好。可要我信你，还差一点。|两边谈得来，我和你之间的事还没说清。':
    name+'愿意听'+their+'的意见。你先挑一件最急的说。|有'+their+'帮忙，'+name+'也得拿出点诚意。';
   if(goal)return '我是'+member+'。今天想谈的，是「'+goal+'」。|「'+goal+'」这件事，'+name+'还得听听你的意思。';
   return '我是'+member+'。你想先谈哪一条？|我先听听。回去以后，我得给'+name+'一个交代。'
  }
  if(beat===1){
   if(betrayal.test(text))return '这一步牵扯到太多人。我可以等你想清楚。|那就定个时间，再谈一次。';
   if(wary)return '口头答应太容易了。把刚才那句话写下来吧。|把条件摊开吧。我想看清楚一些。';
   if(rival&&loyal)return '我可以把话带回去。'+name+'的事，得让大家看过。|我能担保的，只有我自己这一份。';
   if(shaken)return '我想换个办法。这一次，先不拿'+name+'的名义压人。|让我自己选，我愿意试一回。';
   if(goal)return '我有个条件。把「'+goal+'」也写进去。|先答我一句。「'+goal+'」这件事，你愿意出几分力？';
   return '第一步让我来。你把要我负责的写下来。|我可以跑第一趟。出了差错，找我。'
  }
  if(beat===2)return betrayal.test(text)?'明天这个时候，还是这里吧。|再给我一天，行吗？':
   '这一条，写谁的名字？|写在纸上的话，可就收不回来了。';
  if(beat===3)return betrayal.test(text)?'好。我等你自己开口。|那我明天再来。':
   wary||rival&&loyal?'署名先空着。等两边看完，再补。|给我留一份。现在还不能签。':
   '写我的。最后一行留给你。|有笔吗？这一笔得我自己来。';
  return ''
 }
 function line(c,text,beat,manual){
  if(c.observer||beat>3||!houses45().length||avoid.test(text)||/[「“"]|我喜欢你|我爱你|道歉|对不起|救命|危险|再见了|别过来|别碰|接过|递给|打断|插话/.test(text))return '';
  if(manual&&beat===0&&c.lines.at(-1)?.id===c.a.id)return '';
  const p=view(c.a,c.b,c.room,text,c.cast);
  if(!p||!p.explicit&&!(p.event&&general.test(text.trim())))return '';
  if(!c.b)return !p.name?'':beat===0?'我还是'+p.member+'。这一次，我该怎么选？|回到'+p.name+'以后，第一句话该怎么说？':
   beat===1?p.loyal?'答应过的事，我得做完。':p.shaken?'也许，该换一条路了。':'得先想清楚，再回去。':'';
  return answer(p,text,beat)
 }
 function chapter(d,cast,r,mem,len){
  if(!houses45().length||d.focusLine||avoid.test(d.event)||d.memoryRef&&!mem?.line.origin.house45)return;
  const [a,b,...others]=cast;
  const p=view(a,b,r,d.event,cast);
  if(!p||!p.explicit&&!(p.event&&(d.memoryRef||general.test(d.event.trim()))))return;
  const say=(c,peer,word,act)=>{
   const line=word&&!silentRole(c)&&characterLine(c,peer,'',word.split('|')[0]);
   return c.name+act+(line&&line!=='……'&&p.safe(line)?'“'+line+'”':'')
  };
  if(!b){
   const promise=p.loyal?'有一件事，答应了就得做到。':p.shaken?'也该问问自己，到底想往哪里走了。':'等听完所有人的意见，再做打算。';
   return [a.name+'看了看纸上的两行字。头一行是'+p.name+'，第二行是自己的名字。',
    len>0&&p.goal?'纸翻过来，背面还有一句「'+p.goal+'」。':'',
    say(a,null,promise,'把纸对折了一次，压平折痕。'),
    p.shaken?'那张纸没有送出去。天亮时，仍旧压在窗台上。':'再抬起头时，窗外已经透出了晨光。']
  }
  const q=view(b,a,r,d.event,cast),refuse=q.wary||q.rival&&q.loyal;
  // Concrete stakes keep a rescue, a truce and a contest from turning into
  // identical paperwork. Only the simulated scene changes, never the roster.
  const context=!betrayal.test(d.event)&&!identity.test(d.event)&&p.name&&q.name;
  const truce=context&&ceasefire.test(d.event)&&!p.same;
  const rescue=context&&!truce&&aid.test(d.event);
  const trial=context&&!truce&&!rescue&&contest.test(d.event);
  const beats=truce?['先走了出来，停在两拨人中间。','伸手拦住身后的人。','把两只手慢慢举到肩头。','转过身去，抬高了声音。','一条窄路让了出来。第一副担架抬过时，四下安静得只能听见脚步声。直到最后一副过去，两个人谁也没有先走。']:
   rescue?['匆匆赶了过来，袖口沾满了灰。','在匆忙间展开那张名单。','的手指停在了最后一行。','示意四周安静下来。','不远处又传来一声微弱的应答。那张被汗水洇湿的名单上，最后一个名字终于也打上了记号。']:
   trial?['把写着报名日期的纸往前递了递。','反复看着截止日期。','让出了半边场地。','将袖口向上挽了一截。','墙上的影子渐渐拉长，场地上又响起了从头再来的声音。']:
   null;
  if(beats){
   const out=[say(a,b,answer(p,d.event),beats[0]),say(b,a,answer(q,d.event,1),beats[1])];
   if(len>0)out.push(truce?'两旁的人望着这边，谁也没动。':rescue?'纸上的几个圈挤在一起，分不清是新画的，还是刚才留下的。':'一时没有人提起选拔的事。');
   for(const c of others)out.push(c.name+(truce?'也往旁边让了两步。':rescue?'俯身帮忙核对名单。':'退到场边，替两人看着时间。'));
   out.push(say(a,b,answer(p,d.event,2),beats[2]),say(b,a,answer(q,d.event,3),beats[3]),beats[4]);
   return out
  }
  const exchange=[
   say(a,b,answer(p,d.event),'将纸推到两人中间，指尖还压着纸角。'),
   say(b,a,answer(q,d.event,1),'看了一眼纸上空着的地方。')
  ];
  if(len>0&&p.event&&!mem?.line.origin.house45)exchange.push('听到这里，'+a.name+'又想起两人一同经历的「'+p.event+'」。那回没问出口的话，今天总算有机会说了。');
  for(const [i,c] of others.entries()){
   const extra=view(c,a,r,d.event,cast);
   exchange.push(say(c,a,extra?.name?'给'+extra.name+'也留一份，我带回去。':'',i%2?'把纸上的字从头看了一遍。':'俯身凑近，指了指最后一行。'))
  }
  if(len>1)exchange.push('笔尖滚到桌沿，'+b.name+'抬手截住。墨水沾在食指上，留下了一个小小的黑点。');
  if(!betrayal.test(d.event)){
   exchange.push(say(a,b,answer(p,d.event,2),'把笔递了过去。'),
    say(b,a,answer(q,d.event,3),refuse?'把笔放回了原处。':'低下了头。'),
    refuse?'两人各自带走了一份。落款的地方，谁也没有再添一个字。':
     '纸上终于有了第一个名字。'+a.name+'等墨迹干了，才把纸小心收好。')
  }else exchange.push('两个名字之间，仍然留着一道空白。'+a.name+'把纸收进怀里，决定再给自己一个晚上。');
  return exchange
 }
 function play(c,v){
  if(!houses45().length||v.offer||avoid.test(v.text)||!['询问','闲聊','劝说','求助','同行'].includes(v.intent))return;
  const p=view(c.B,c.A,c.r,v.text,[c.A,c.B]);
  if(!p?.explicit)return;
  return p
 }
 function ask(c,v){
  const p=play(c,v);
  if(!p||!['闲聊','询问'].includes(v.intent))return;
  const lines=answer(p,v.text).split('|'),text=lines[c.last?.reply39?.includes(lines[0])?1:0]||lines[0];
  if(!p.safe(text))return;
  return text
 }
 function appeal(c,v){
  if(v.action==='邀请赴约')return 0;
  const p=play(c,v);
  if(!p?.name)return 0;
  if(betrayal.test(v.text)&&p.loyal)return -100;
  if(p.rival)return p.warm?-5:p.loyal?-20:-9;
  return p.same||p.ally?p.shaken?2:8:0
 }
 function suggest(a,b,r){
  if(!houses45().length)return '';
  const p=view(b,a,r,'',[a,b]);
  if(!p?.name)return '';
  return p.their&&!p.same?p.name+'和'+p.their+'之间，你准备怎么做？':
   p.goal?p.name+'现在最想做什么？':'你在'+p.name+'担任什么职务？'
 }
 return {brief,novelBrief,line,chapter,ask,appeal,suggest}
})();
