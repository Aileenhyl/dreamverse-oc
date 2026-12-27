'use strict';
const personalBeat=(line,k)=>line.events.find(e=>e.id===k?.evidence);
function arcKnowledge(line,c,k){
 if(!k)return '不知情';
 const l=personalBeat(line,k);
 return participantStage(l,c.id)
}
// The most recent event everybody in this scene actually experienced.
// In particular, helping a friend never grants access to their private progress.
function sharedChapter(mem){
 const {actors,line}=mem;
 return line.events.slice().reverse().find(e=>actors.every(({c})=>c.id===e.a||c.id===e.b))
}
function planPrompt(mem){
 const {know,line,out}=mem,o=line.origin,common=sharedChapter(mem);
 if(!common)return know.map(p=>p.c.name).join('、')+'各有牵挂，不能透露细节。'+out.map(p=>p.c.name).join('、')+'不知情。只写可见的举止，避免猜中隐情。';
 return '仅以下经历为本场角色共同记得的内容。严格遵守当前进度，不预知结果。'+trim(common.body,295)+'\n'+(o.arc==='pledge'?'请描写约定对等待者信任的影响。':'写出这份心愿怎样改变了眼前的选择，勿擅自写成心愿已达成。')
}
function arcPassage(mem){
 const {line,know,out}=mem,o=line.origin,g='「'+o.subject+'」';
 const a=know.find(p=>p.c.id===o.a),b=know.find(p=>p.c.id!==o.a);
 const active=a||b,p=active.c.name;
 if(out.length){
  const stranger=out[0].c.name;
  return p+'在一句话中间停了停。'+stranger+'不明所以地抬眼看过来，'+p+'只好把后半句换成了“改天再细说”。'+(a&&b?b.c.name+'也默契地没有追问。':'')
 }
 const n=getLabel(o.a,o.na),m=o.b?getLabel(o.b,o.nb):b?.c.name;
 const chapter=personalBeat(line,active.k),stage=chapter.stage;
 if(o.arc==='pledge'){
  if(!a||!b){
   const memory=planPersonal(chapter,active.c.id);
   return p+'写下了一段很短的话。\n\n“'+memory.body+'”\n\n笔尖划到末尾，停了好一会儿，才慢慢添上日期。'
  }
  const words={
   vow:n+'发现，'+m+'已经第三次去看时间了。\n\n“还记得我们说定的事吗？”\n\n'+n+'点头，把'+g+'又低声念了一遍。“到'+readableTime(o.deadline)+'，你就知道了。”',
   kept:'上一次，'+n+'按时做到了'+g+'。这回，'+m+'没再问能不能做到，只把一直攥在手里的东西交了过去。\n\n“你不检查一下？”\n\n“上回我也等过。”'+m+'笑了一下。“等到了。”',
   missed:'上次'+n+'答应过'+m+'一件事。'+g+'。可到了说好的时间，等来的只有一句抱歉。\n\n“我保证，这回……”\n\n“别急着保证。”'+m+'把手抽了回去。“先告诉我，如果又赶不上，你打算怎么办？”',
   mended:n+'后来确实补上了'+g+'。可那天等了多久，'+m+'也还记得。\n\n这一次，'+n+'在开口前先把时间算了一遍。“如果要改，我会提前告诉你。”\n\n过了好一阵，'+m+'才把身边的空位让出来。'
  };
  return words[stage]
 }
 if(!a)return m+'记得'+n+'曾经来求助的样子。'+(stage==='share'?'关于'+g+'，终于收到了好消息。连走路的脚步也轻快了一点。':'关于'+g+'，后来到底怎么样了？想问，又怕催得太紧。最后只写下了一句“需要我时，随时来找我”。');
 if(!b){
  const detail=chapter.body.slice(chapter.summary.length).trim();
  return n+'又想起了'+g+'。'+(stage==='aid'?'上回有人愿意停下来，认认真真听完了那些难处。':stage==='share'?'好消息说给了最想告诉的人，心里总算轻快了一点。':'记忆里最清晰的是那个瞬间。\n\n'+detail)
 }
 if(stage==='share')return '上回'+n+'把'+g+'的进展告诉'+m+'时，说得太急，漏了好几个细节。'+m+'今天索性搬了把椅子来。“这回慢慢说，我有时间。”';
 if(stage==='step')return m+'还记得'+n+'来求助的那一天，关于'+g+'，一直没收到下文。\n\n“事情有眉目了吗？”\n\n'+n+'的指腹轻轻摩挲着衣袋里的字条。好消息在心里演练了好几回，真到了眼前，反而不知道怎样开口。';
 return '提起'+g+'，'+n+'下意识地往'+m+'那边看了一眼。\n\n“要是上次的办法行不通，我们就再想别的。”'+m+'说。\n\n'+n+'迟了一瞬才点头。原来那天说过的每一句，对方都还记着。'
}
function playChapter(mem,event,intro,mood,len,cast){
 const {line,know,out}=mem,o=line.origin,first=know[0].c;
 const main=know.find(p=>p.c.id===o.a)||know[0],stage=personalBeat(line,main.k).stage;
 const core=arcPassage(mem);
 const other=know.find(p=>p.c!==first)?.c||out[0]?.c;
 const one=stageBond(mem.r,first,other),two=stageBond(mem.r,other,first);
 const parts=[intro,event,mood,core,stageGesture(one),len>0||!one?.tone?stageGesture(two,true):''];
 if(len>0&&!one?.tone)parts.push(first.traits[0]<37?first.name+'垂下眼睛，等那些纷乱的念头一点点沉下去，才重新开口。':first.name+'把袖口又往上挽了一点，想说的话这才有了头绪。');
 if(len>1)parts.push(first.traits[2]>65?'从前总觉得，拿定主意就该立刻去做。现在才知道，有些事多等一会儿，反倒看得更清。':'那段短短的沉默里，有好几句话在舌尖转了一圈，最后只留下最想说的那句。');
 for(const c of cast.filter(c=>!parts.join('').includes(c.name)))parts.push(stageGesture(stageBond(mem.r,c,first))||nameTurn(c)+'。“我先去前面等你们。”');
 if(out.length)parts.push('“路上慢一点。”'+out[0].c.name+'只当是寻常的告别，挥了挥手。');
 else if(cast.length===1)parts.push(first.name+'合上本子，又觉得不妥，重新翻开那一页，在空白处添了一行明天要做的事。');
 else if(stage==='missed')parts.push(getLabel(o.a,o.na)+'到底没把那句保证说完。这一次，得先拿出个办法来。');
 else if(one?.cool||two?.cool)parts.push('“先到这里吧。”'+(one.cool?first.name:other.name)+'把话停在这里，没急着定下次见面的日子。');
 else if(stage==='step')parts.push('“走慢些吧。”'+getLabel(o.a,o.na)+'说。“我有件事，想找个安静的地方告诉你。”');
 else parts.push('“还有时间。”'+first.name+'放慢了脚步。这回身旁的人也没有走快。');
 const title=out.length?'没说完的后半句':trim(o.subject,15)+' · '+stageNames[stage];
 return {title,body:parts.filter(Boolean).join('\n\n')}
}

