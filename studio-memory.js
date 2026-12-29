'use strict';
function draftRoom(d){
 if(d.memorySpace==='off')return;
 return d.memorySpace?w.spaces?.find(r=>r.id===d.memorySpace):activeRoom()
}
// Each draft can deliberately follow an older incident. Auto follows the
// most recently experienced incident among the actual cast.
function studioRecall(d){
 if(!authorStudio())return;
 const r=draftRoom(d);
 if(!r||!d.cast.length)return;
 let line;
 if(d.focusLine)line=lineRecall(r,d);
 else if(d.memoryRef)line=incident(r,d.memoryRef);
 else{
  // A write-back can share a timestamp with many earlier events.
  // Respect journal order even when the most recent actor is listed last.
  const ids=new Set(d.cast.map(id=>mindOf(r,id).history.at(-1)?.event.id).filter(Boolean));
  const recent=ids.size&&r.log.find(l=>ids.has(l.id));
  if(recent)line=incident(r,recent.id)
 }
 if(!line)return;
 const actors=castOf(d).map(c=>({c,k:line.holders.get(c.id)}));
 const know=actors.filter(p=>p.k),out=actors.filter(p=>!p.k);
 if(!know.length)return;
 return {r,line,actors,know,out}
}
function studioChoice(d){
 if(!authorStudio())return '';
 const rooms=w.spaces?.filter(r=>r.log.length);
 if(!rooms?.length)return '';
 const r=draftRoom(d),recall=studioRecall(d);
 const picker=`<div class="formbar"><label for="memorySpace">${I('book',16)} 空间记忆</label><select id="memorySpace" data-change="memorySpace">${opt('off','不带入',r?'':'off')}${rooms.map(room=>opt(room.id,room.name,r?.id)).join('')}</select></div>`;
 if(!r)return picker;
 const db=indexRoom(r),seen=new Set(),choices=[];
 const label=o=>o.fact43?'正史 · '+trim(o.title43||'写回',14)+' · '+trim(o.fact,24):trim(eventName(o),24);
 for(const e of r.log){
  const l=db.events.get(e.id),o=l.origin;
  if(seen.has(o.id)||d.focusLine&&o.lineId!==d.focusLine&&o.crossId!==d.focusLine)continue;
  seen.add(o.id);
  if(choices.length<70||d.memoryRef===o.id)choices.push(opt(o.id,atMinute(worldMinutes(o))+' · '+label(o),d.memoryRef))
 }
 const title=recall?trim(label(recall.line.origin),32):'最近相关事件';
 const option=`<select aria-label="回忆哪件事" data-change="memoryRef">${opt('','自动 · '+(!d.memoryRef?title:'最近相关事件'),d.memoryRef||'')}${choices.join('')}</select>`;
 const status=recall?recall.actors.map(({c,k})=>`<span class="${!k?'unaware':k.incorrect?'mistake':''}">${esc(c.name)} · ${recall.line.origin.arc?arcKnowledge(recall.line,c,k):k?(recall.line.origin.fact43?personalLabels:fullLabels)[k.mode]:'不知情'}</span>`).join(''):d.cast.length?'所选角色没有这段记忆。':'选择角色后查看各自的记忆。';
 return picker+linePicker(d,r)+'<p class="yearCue">'+esc(yearScene(r))+'</p>'+option+'<div class="castknowledge">'+status+'</div>'+stageHint(d,r)
}
function refreshRecall(){
 const d=getDraft();
 $('#memoryContext').innerHTML=studioChoice(d);
 const hint=$('#pastNotice');if(hint&&parentStory(d))hint.textContent=parentNotice(d)
}
changes.memorySpace=e=>editDraft(d=>{d.memorySpace=e.value;d.memoryRef='';d.focusLine='';refreshRecall()});
changes.memoryRef=e=>editDraft(d=>{d.memoryRef=e.value;refreshRecall()});
function canUseStory(d,s){
 if(!authorStudio())return false;
 if(!s||s.bound43||s.engine==='自创'||s.engine==='剧情线'||!d.cast.length||!d.cast.every(id=>s.cast.includes(id)))return false;
 // Old or detached space snapshots cannot establish who witnessed their text.
 if(!s.spaceId)return s.engine!=='自由空间';
 const r=draftRoom(d);if(s.spaceId!==r?.id)return false;
 if(!s.originId)return s.engine!=='自由空间';
 const line=incident(r,s.originId);
 if(!line||line.secret||!d.cast.every(id=>{const k=line.holders.get(id);return k&&!isRumor(k)}))return false;
 if(s.engine!=='自由空间')return true;
 if(s.arcEnd){
  const last=line.events.findIndex(e=>e.id===s.arcEnd);
  return !!line.origin.arc&&last>=0&&line.events.slice(0,last+1).every(e=>!e.sealed&&d.cast.every(id=>id===e.a||id===e.b))
 }
 const event=line.events.find(e=>e.id===s.sourceEvent);
 if(!event||event.sealed||event.weave||event.mail39||event.letter39==='private'||['confide','distort','pass'].includes(event.kind))return false;
 const present=event.ensemble?ensembleIds(event):[event.a,event.b,event.c];
 return d.cast.every(id=>present.includes(id))
}
// An arc and its individual beats may both be canon. Include the most recent
// eligible snapshot of that incident only, never knowledge records or notes.
function recentCanon41(d){
 const sources=new Set(),context=[];
 for(const story of w.stories){
  if(!story.canon||!canUseStory(d,story))continue;
  const key=story.engine==='自由空间'?story.spaceId+'/'+story.originId:story.id;
  if(sources.has(key))continue;
  sources.add(key);context.push(trim(story.title,45)+'，'+story.body.slice(-170));
  if(context.length===2)break
 }
 return context.join('\n')
}
function parentNotice(d){
 return canUseStory(d,parentStory(d))?'续写《'+parentStory(d).title+'》':'续写《'+parentStory(d).title+'》 · 当前视角隐藏前文'
}
function draftStamp(d){
 return {...(draftRoom(d)?{generatedDay:roomDay(draftRoom(d))}:{generatedDay:''}),generatedLine:studioRecall(d)?.line.origin.lineId?(d.focusLine||studioRecall(d).line.origin.lineId):'',generatedSpace:draftRoom(d)?.id||'',generatedRef:studioRecall(d)?.line.origin.id||''}
}
function speakerForChoice(know,out){
 const name=know[0].c.name;
 return name+'想起自己曾经下过的决心。'+(out.length?'目光在对方身上停了一瞬，又移开了。':'这句话，还是先留在心里。')
}
function memoryPassage(mem){
 if(!authorStudio()||!mem)return '';
 const {r,line,know,out}=mem,o=line.origin;
 if(o.fact43)return factPassage43(mem);
 if(o.tieVerdict)return speakerForChoice(know,out);
 if(o.weave)return weavePassage(mem);
 if(o.arc)return arcPassage(mem);
 const from=id=>know.find(p=>p.c.id===id);
 const first=know[0],speaker=first.c.name;
 const rumor=know.find(p=>isRumor(p.k)),sure=know.find(p=>!isRumor(p.k));
 const checked=know.find(p=>p.k.mode==='checked');
 const stranger=out[0]?.c.name;
 const witness=from(o.a),partner=from(o.b);
 if((o.mail39||o.rp39)&&line.secret){
  if(out.length)return speaker+'想起一段只有两个人知道的'+(o.mail39?'通信':'对话')+'，把后半句话留在了心里。';
  const shared=know.every(p=>p.k.statement===first.k.statement)?first.k.statement:o.body;
  const aside=o.mail39?'那段消息又浮现在眼前。':'两个人的对话，直到现在仍记得分明。';
  return speaker+'想起那一天。'+aside+'\n\n'+trim(shared,300)
 }
 if(o.yearKind&&line.secret){
  if(out.length)return speaker+'似乎想起了什么，轻轻笑了一下。'+stranger+'问起时，'+speaker+'只说：“是从前的一件小事。”';
  if(o.yearKind==='early')return speaker+'忘不了上回那张写错的贺卡。'+first.k.statement+(witness&&partner?'这一次，'+witness.c.name+'把日期在心里又念了一遍，才开口。':'');
  if(o.yearKind==='birthday')return '又说起那天的事，'+speaker+'还记得当时的情形。'+first.k.statement;
  return speaker+'的思绪又回到了'+o.place+'。'+first.k.statement
 }
 if(line.secret&&(o.ensemble||o.pairStep||o.impulse||line.events.some(e=>e.rumor==='leak'))){
  if(out.length)return speaker+'想起了一段不方便当众提起的往事，只抬头看了看附近的人。';
  if(o.ensemble||o.pairStep||o.impulse)return speaker+'还记得那天的情形。'+trim(first.k.statement,150);
  return speaker+'想起那句本该保密的话，话到嘴边，又低头去整理自己的衣角。'
 }
 if(line.secret){
  const recipient=from(o.b);
  if(out.length)return (recipient?.c.name||speaker)+'把快要出口的话咽了回去。'+stranger+'看过来时，只听见一句“今天风真大”。'+(recipient&&witness?witness.c.name+'会意地垂下眼睛，接过了话头。':'那句约定，还好好地藏在心里。');
  if(recipient&&witness)return '人群散去，'+witness.c.name+'才问：“上回那件事，你还记得？”\n\n“记得。你让我保管的，我没对任何人提过。”'+recipient.c.name+'答得很快。'+witness.c.name+'把原本攥紧的手慢慢松开，这一次，终于肯说出自己的打算。';
  return speaker+'还记得在'+o.place+'做过的那个约定。那些话还是先留在心底吧。'
 }
 if(rumor){
  const p=rumor.c.name,k=rumor.k;
  const thought=k.mode==='fragment'?p+'想起那句没能听全的话。'+k.statement:p+'又想起从'+getLabel(k.source)+'那里听来的说法。'+trim(k.statement,160)+'如果这是真的呢？';
  if(out.length)return thought+'\n\n'+stranger+'对这段插曲一无所知，见'+p+'迟迟没动，便回头招了招手。'+p+'没有当众问出口，决定另找个机会去核实。';
  if(sure){
   const q=sure.c.name;
   return thought+'\n\n“有件事，想先跟你问个明白。”'+p+'压低了声音。'+q+(k.incorrect?'听到一半便蹙起了眉。“你听来的那一段，少了最要紧的地方。”':'听完点点头。“你听到的和我记得的一样。”')+'\n\n'+(k.incorrect?p+'本来已经打好了腹稿。这会儿，那些带刺的话忽然一句也说不出来了。':p+'心里的石头总算落了地，主动把事情接了过来。')
  }
  if(know.length>1){
   const other=know.find(k=>k!==rumor);
   return thought+'\n\n'+other.c.name+(other.k.statement===k.statement?'也听过同样的话。两个人对了半天，才发现谁都没亲眼见过。“先问清楚再走吧。”':'却听到了另一种说法。两人停住脚步，决定各自回去找传话的人弄清楚。')
  }
  return thought+'\n\n'+(stageState(r,rumor.c).traits[2]>65?'越想越坐不住，索性起身往外走。无论如何，总得亲自看一眼。':'这句话究竟有几分可信？'+p+'决定暂时按兵不动，等有了凭据再做打算。')
 }
 if(checked&&know.length===1&&!out.length){
  const p=checked.c.name;
  return p+'翻到记着那天见闻的那一页。纸上还留着擦不掉的墨痕。'+trim(checked.k.statement,160)+'这一回，'+p+'已经亲自确认过了。'
 }
 if(checked){
  const c=checked.c.name;
  return '在'+r.name+'，'+c+'曾特意去找'+getLabel(checked.k.source)+'核对过一件事。'+trim(checked.k.statement,142)+'\n\n'+(stranger?stranger+'还不知道其中的缘故。'+c+'没急着解释，先伸手拦了一下。':c+'记得当时追问的那股窘迫。这回，倒是先开口请大家把话说完。')
 }
 if(out.length){
  const reserved=stageBond(r,first.c,out[0].c).cool||trustOf(r,first.c.id,out[0].c.id)<50;
  return speaker+'的脚步顿了一下。那天在'+o.place+'发生的事，忽然又浮现在脑海里。'+trim(first.k.statement,142)+'\n\n'+stranger+'并不知道那段往事，只顺着视线望了过去。'+(reserved?speaker+'侧身挡住了去路。“让我先确认一件事。”':speaker+'收回目光，伸手示意对方跟紧。“这次我们一起走。”')
 }
 if(witness&&partner){
  const a=witness.c.name,b=partner.c.name;
  const last=line.events.find(e=>e.kind==='recur');
  const toB=stageBond(r,witness.c,partner.c),toA=stageBond(r,partner.c,witness.c);
  const close=!toB.cool&&!toA.cool&&toB.f.trust>=50;
  const hesitant=toA.cool?b:a;
  if(!last&&material(o))return '恍惚间，'+a+'又想起那回在'+o.place+'的事。'+fillNames(material(o).memory,{...o,na:a,nb:b})+'\n\n'+(!close||o.outcome==='cold'||(!o.outcome&&o.delta<0)?'从那以后，'+b+'一沉默，'+a+'便知道该停一停，先听对方把话说完。':'那次留下的默契还在。'+a+'才抬了抬手，'+b+'便知道自己这回该站在哪边。');
  if(last){
   const at=last.body.slice(last.summary.length).trim();
   return '那天在'+o.place+'，两人曾为一件事停下脚步。'+trim(witness.k.statement,120)+'\n\n后来，'+a+'一直记得他们再见面的情形。'+at+'\n\n'+(close?'这回，'+b+'没有再等对方开口，先把手伸了过去。':hesitant+'没再走近，刻意留了一步的距离。')
  }
  return '“上次在'+o.place+'，还记得吗？”'+a+'忽然问。'+b+'当然记得。'+trim(witness.k.statement,145)+'\n\n'+(close?b+'朝身边空出一个位置。“这次也算我一份。”':hesitant+'仍然没有往前。“上回的事还没说清。这一次，我们各自做决定。”')
 }
 const held=first.k.mode==='witness'||first.k.mode==='public';
 return speaker+'还记得自己在'+o.place+(held?'亲眼看到的那一幕。':'经历过的那件事。')+trim(first.k.statement,160)+'那一幕在眼前晃了一下，原本要迈出去的脚便停了下来。'
}
// Build the shared prompt from the intersection of knowledge. No archive
// secrets, offstage witnesses' notes or hidden rumor verdicts enter the model.
function promptMemory(d){
 const mem=studioRecall(d);if(!mem)return '';
 const {line,know,out,actors}=mem;
 if(line.origin.fact43)return factPrompt43(mem);
 if(line.origin.weave)return weavePrompt(mem);
 if(line.origin.arc)return planPrompt(mem);
 let text='角色所知各不相同。按各自经历行动，不替任何人补全记忆，不提及未提供的往事。';
 if(line.secret&&(line.origin.rp39||line.origin.mail39)){
  if(out.length)return text+'有人不知道私下交谈的内容，此刻不引用这段对话。';
  return text+'只回忆以下双方共同见闻。'+trim(know.every(p=>p.k.statement===know[0].k.statement)?know[0].k.statement:line.origin.body,300)
 }
 if(line.secret&&line.origin.yearKind)return text+(out.length?'有些往事只有当事人知道，不能提及内容或让其他人猜出。':'所选人物都亲历了这一幕。'+trim(know[0].k.statement,220));
 if(line.secret)return text+know.map(p=>p.c.name).join('、')+'记得一项保密约定，只用动作体现守约。'+(out.length?out.map(p=>p.c.name).join('、')+'毫不知情。':'');
 text+=actors.map(({c,k})=>c.name+(k?'：'+personalLabels[k.mode]:'：完全不知情')).join('，')+'。';
 if(!out.length&&know.every(p=>p.k.statement===know[0].k.statement)){
  text+=(know.some(p=>isRumor(p.k))?'听来的说法尚未得到所有人核实，不能当成事实。':'他们都记得这件事。')+trim(know[0].k.statement,200)
 }else text+='有些细节尚未共享。只写知情者的迟疑、保留或私下求证的举动，不能让无关的人提前得知。';
 return text
}

// A stage direction can use the actor's own stance. It never quotes the
// other person's diary or the incident which shaped that stance.
function stageBond(room,a,b){
 if(!a||!b||a===b)return;
 const rel=w.rels.find(e=>e.a===a.id&&e.b===b.id);
 const blocked=typeof bondLimits==='function'?bondLimits(a.id,b.id,room):new Set();
 const f=typeof feelings==='function'?feelings(room||null,a.id,b.id):{
   trust:room?trustOf(room,a.id,b.id):rel?.trust??50,
   love:/暗恋|爱慕|心动/.test(rel?.label)?50:0
 };
 const {traits:t,masked}=stageState(room,a);
 const barred=blocked.has('love'),quiet=masked||t[0]<40||t[3]<30||t[8]<31||/内向|寡言|腼腆|含蓄/.test(a.personality);
 const cool=(room&&relationState(room,a.id,b.id).parted)||f.trust<38||f.hate>=40;
 const drawn=!barred&&!cool&&f.love>=24;
 const trace=room&&hurtContext(room,a.id,b.id);
 const tone=trace&&trace.severity>=28?(trace.trigger==='place'?'placeEcho':'scar'):f.hate>=40&&f.respect>=50?'rival':cool?(f.hate>=40?'hate':'doubt'):f.envy>=14?'envy':drawn?'love':
   f.need>=40?'need':f.respect>=50?'respect':f.close>=44?'close':f.trust>=72?'trust':
   f.like>=58?'like':f.trust<44||(!blocked.has('like')&&f.like<28)?'doubt':'';
 return {a,b,f,rel,blocked,barred,quiet,cool,drawn,tone}
}
function stageGesture(s,reply=false){
 if(!s?.tone||!authorStudio())return '';
 const {a:{name:n},b:{name:m},quiet,tone}=s;
 const lines={
  scar:[n+'和'+m+'的目光一碰就分开了。过了一会儿，才又试着看向对方。',n+'朝'+m+'迈了半步，指尖却还紧紧勾着袖口。'],
  placeEcho:[n+'到了这里，脚步便慢下来。',n+'在原处多停了片刻，才又抬起头。'],
  rival:[n+'还是不愿和'+m+'站在同一边，却把对方的每一步都看得极仔细。',n+'本想挑个错处。看了半晌，终于朝'+m+'点了点头。'],
  hate:[n+'侧了侧身，始终没把后背留给'+m+'。',n+'迎上'+m+'的目光，嘴角那一点笑早就收干净了。'],
  doubt:[n+'仔细看着'+m+'的神色，嘴里的话说到一半，留了一半。',n+'抬眼看了看'+m+'，没点头，先把事情在心里倒过来想了一遍。'],
  envy:[n+'下意识去找'+m+'的目光。没等到，又装作若无其事地看向别处。',n+'也想听听'+m+'怎么说，话到嘴边却带上了一点自己都没料到的酸意。'],
  love:quiet?[n+'悄悄往旁边挪了挪，把避风的那一侧留给'+m+'。',n+'抬眼恰好撞见'+m+'的目光，连忙低头去理那道本就平整的袖口。']:
   [n+'走到'+m+'身旁，本来有好几句话要说，叫出口的却只有一个名字。',n+'想了想，还是往'+m+'那边凑近了些。这回，耳朵发烫也没再躲。'],
  need:[n+'第一眼就去找'+m+'。直到看见那道熟悉的身影，才长长地出了口气。',n+'原本拿不定主意，又朝'+m+'那边看了一眼，肩膀这才松下来。'],
  respect:[n+'没急着接话，想先听听'+m+'会从哪一点说起。',n+'认真地把'+m+'的动作记了下来，试着照做了一遍。'],
  close:[n+'屈起指节，朝'+m+'比了个再熟悉不过的手势。',n+'看了'+m+'一眼，嘴角已经先弯了起来。'],
  like:quiet?[n+'默默让开半步，给'+m+'留了个位置。',n+'没多说什么，只朝'+m+'递了个安抚的眼神。']:
   [n+'见到'+m+'，压了半天的笑意还是从眼角跑了出来。',n+'向'+m+'招招手，特意空出身旁的位置。'],
  trust:[n+'原本还有几分犹豫，见'+m+'在，便安下心来。',n+'朝'+m+'点了点头，省去了那些原本想再确认一遍的话。']
 };
 return lines[tone]?.[reply?1:0]||''
}
function stageHint(d,room){
 if(!authorStudio())return '';
 const cast=castOf(d);
 if(!room||!cast.length||typeof feelings!=='function')return '';
 if(cast.length===1)return '<div class="castknowledge">角色会沿用这个空间里的心境和性格变化。</div>';
 const [a,b]=cast;
 if(cast.length>2||hideFeelings())return '<div class="castknowledge">已带入这个空间里的心境、性格变化和羁绊。</div>';
 return '<div class="castknowledge">'+[stageBond(room,a,b),stageBond(room,b,a)].map(s=>'<span>'+esc(trim(s.a.name,7))+' → '+esc(trim(s.b.name,7))+' · '+esc(bondLabel(s.f))+'</span>').join('')+'</div>'
}
function stagePrompt(d,room){
 if(!authorStudio())return '';
 const cast=castOf(d);
 if(cast.length<2)return '';
 const hints={scar:'看见对方时略有迟疑，只用动作表现，勿猜测原因',placeEcho:'走到此处时短暂停步，不牵涉旁人',rival:'仍有敌意，但敬重对方的本领',hate:'保持距离，先防备',doubt:'保留意见，先核实',envy:'在意对方的注意力，用停顿或酸涩的语气表现',love:'想单独相处，不确定对方的心意',need:'遇事下意识向对方求助',respect:'认真听取意见',close:'相处自在，有熟悉的小动作',like:'愿意主动帮忙',trust:'愿意把事情托付给对方'};
 const limits=typeof heartNames!=='undefined'?heartNames:{like:'好感',trust:'信任',close:'亲密',need:'依赖',love:'爱慕',respect:'敬佩',envy:'嫉妒',hate:'敌意'};
 const text=['以下是各自的行为倾向。只写可见的动作和对话，不能读心、替对方回应或认定双方感情相同。'];
 function describe(s){
  const note=s.rel?.label||'';
  const label=s.barred&&/喜欢|恋|心动|爱慕|伴侣|暧昧|情侣|倾心|男友|女友|心上人|夫妻|配偶/.test(note)?'':note;
  const restricted=[...s.blocked].map(k=>limits[k]).filter(Boolean);
  const info=[label?'原设'+label:'',s.tone==='love'&&s.quiet?'含蓄地照顾，藏好心意':hints[s.tone],restricted.length?'禁止发展'+restricted.join('、'):''].filter(Boolean);
  if(info.length)text.push(s.a.name+'对'+s.b.name+'，'+info.join('，')+'。')
 }
 for(let i=0;i<cast.length;i++)for(let j=i+1;j<cast.length;j++){
  const a=cast[i],b=cast[j],ab=stageBond(room,a,b),ba=stageBond(room,b,a);
  if(ab.drawn&&!ab.cool&&ba.drawn&&!ba.cool)text.push(a.name+'与'+b.name+'彼此有意，仍需当面确认。');
  describe(ab);describe(ba)
 }
 text.push('除已注明彼此有意的组合外，均不可擅自写成两情相悦。');
 return text.join('\n')
}

// Express psychological changes as an action someone could actually see.
// Neither the diary nor the text of a private encounter enters these lines.
const authorStudio=()=>typeof isAuthor!=='function'||isAuthor();
const stageManners={
 eager:['留意来人的动静，稍有响动就抬头','抬头望了一眼，又忍不住踮起脚尖','听见一点响动就转过头去，眉梢先抬了起来','走了几步又回头看，脚尖还朝着原来的方向'],
 curious:['被眼前的细节吸引，先仔细观察','目光在同一处停了两回，这次又凑近了些','略偏了偏头，换了个角度又看了一眼','指尖在半空描了个小小的圈，视线跟着绕了一周'],
 hurt:['收住原本的动作，留意对方有没有耐心等候','本已向前伸了手，又慢慢收了回来','抿了抿嘴，低头抚平了衣角的一道褶子','在原地站了一会儿，把脸转开了半边'],
 masked:['用动作藏好情绪，神态与停顿之间留一点反差','把袖口捋得平平整整，手放下了，指尖还在重复那两下','照常点头，等身旁安静下来，才慢慢吐出一口气','应了一声，声音很稳，手指却把衣角拧出了一道褶'],
 guilt:['试图补救，别擅自说出缘由','先把自己的那一份往前推了推，又多留出一个位置','伸手接下了最麻烦的那一件，没等谁来道谢就动了手','站到一旁，弯下腰，从头到尾又仔细检查了一遍'],
 strain:['动作急促，回应比平时短','把一句话说得又快又轻，到最后半个字声音忽然断了','刚迈出一步就停下来，双手用力握了握，又很快分开','接连抬了两回头，手在半空停了片刻，又收回身侧'],
 guard:['先确认四周，给自己留退路','退到能看清来路的位置，开口前又朝左右看了一眼','没有马上往前走，只把脚尖转向了来时的方向','把随身的东西一件件收好，这才抬起眼'],
 lonely:['主动找个理由多留一会儿','向远处走了几步，又沿着原路慢慢折回来','在原地多站了一小会儿，把刚扣好的衣扣又解开一颗','向旁边让出一人的位置，抬起头四下张望'],
 doubt:['欲言又止，确认后再决定','刚抬起手，便又放下了，半晌才比出一个小小的手势','开口的头两个字轻得几乎听不见，又从头说了一遍','把脚边的小石子往前拨了半寸，迟迟没有迈过那条线'],
 bright:['动作轻快，愿意主动尝试','脚步一下子轻快起来，转身时衣角带起一阵风','一路小跑，到了近前才匆匆收住步子','指尖在掌心敲了个明快的拍子，抬头笑了起来'],
 bold:['先行动，愿意主动担责','往前跨了一步，伸手把挡在面前的东西移到一旁','把袖口挽了两层，站稳之后伸手指向前方','点了一下头，率先走到了最前面'],
 low:['行动迟缓，神情收敛','垂着肩膀，过了一会儿才缓缓抬起头','在原地站了好一阵，一言不发，抬手揉了揉眼角','低下头，指尖沿着掌纹慢慢划到腕间'],
 gentle:['给旁人留余地，不替别人做主','将脚边碍事的东西轻轻挪开，给身旁空出一条路','放慢脚步，走到一半便回头看了一眼','伸手挡住迎面的风，往旁边让了让'],
 lead:['倾向主动安排顺序','抬手比出一个清晰的手势，随即走到前面带路','目光从左移到右，抬起手，利落地划了两道','拍了两下手，把散开的东西一一归到原位'],
 firm:['不轻易改变决定，语气笃定','摇了摇头，再次指向刚才那个位置','在原地站稳，仍然保持着先前的姿势','伸手比了个圈，把前面做过的动作原样又做了一遍'],
 careful:['习惯核对细节，保留意见','抬手遮住光，换了个角度再看一遍','俯下身，沿着来路一寸一寸看了过去','停在一步之外，挪开视线，又回头重新看了一遍'],
 open:['坦率热情，主动接话','先笑了起来，开口时连尾音都轻快地扬了一下','抬起手晃了两下，远远便打了个招呼','嘴角一扬，干脆张开手臂比画起来'],
 quiet:['语气含蓄，把回应留在小动作里','垂下眼，用指甲一点点抚平袖口的折痕','看了看脚边，又抬起头，幅度很小地点了点下巴','手指在身侧轻轻一动，半晌才抿着唇笑了一下'],
 calm:['语速平稳，先观察再回应','用指节轻叩掌心，一下，又一下','略微侧过头，听了好一会儿才站直身体','把手放回身侧，慢慢调整了一下呼吸']
};
function stageState(room,c){
 const p=room&&typeof psyche==='function'&&getPerson(room,c.id)?psyche(room,c.id):null;
 const t=p?.traits||(typeof baseTraits==='function'?baseTraits(c):[...c.traits,...Array(8).fill(50)].slice(0,12));
 const last=p?.history?.at(-1);
 const [joy,stress,safe,alone,confidence,guilt]=p?.mind||[50,20,60,20,t[4],0];
 const masked=!!last?.masked&&room.time-last.l.time<=12;
 const [eager,curious,anger,fear,sad,hurt]=moodShift(p);
 const burden=guilt>=17||stress>=43||safe<34||alone>=34||confidence<32||joy<33||hurt>=15||sad>=15||fear>=16||anger>=16;
 let key=masked||burden&&t[8]<32?'masked':guilt>=17?'guilt':hurt>=15?'hurt':fear>=16||safe<34?'guard':
  stress>=43||anger>=16?'strain':sad>=15||joy<33?'low':alone>=34?'lonely':confidence<32?'doubt':
  curious>=14?'curious':eager>=14?'eager':
  joy>73&&t[0]>=55&&t[8]>40?'bright':confidence>74&&t[2]>=53?'bold':t[9]>71?'lead':t[11]>73?'firm':t[10]>70?'gentle':t[7]<28?'careful':
  t[8]<33||t[0]<30?'quiet':t[8]>74&&t[6]>=55||t[0]>77?'open':t[2]>73?'bold':t[2]<31?'careful':t[6]>65?'gentle':'calm';
 return {traits:t,key,masked,burden,confidence,growth:p?.growth?.at(-1)}
}
function stageMove(room,c,used){
 const {key}=stageState(room,c);
 const mix=key!=='masked'&&!silentRole(c)&&tideForStage(room,c);
 if(mix&&!used?.has(mix.move)){used?.add(mix.move);return c.name+mix.move+'。'}
 const moves=stageManners[key].slice(1).filter(line=>!silentRole(c)||!/说|应了|声音|开口/.test(line));
 let unique=moves.filter(m=>!used?.has(m));
 if(!unique.length){
  const {traits:t}=stageState(room,c);
  const fallback=[t[0]<50?'quiet':'open',t[2]<50?'careful':'bold',t[10]>60?'gentle':'calm'];
  unique=fallback.flatMap(k=>stageManners[k].slice(1)).filter(m=>!used?.has(m))
 }
 const move=pick(unique.length?unique:moves);
 used?.add(move);
 return c.name+move+'。'
}
function stageDirection(room,c){
 const {traits,key,growth}=stageState(room,c);
 // When prompt space is limited, retain the most distinctive traits.
 const accents=profiles.map((v,i)=>({i,label:v.split('|')[traits[i]>=50?1:0],weight:Math.abs(traits[i]-50)}))
  .filter(x=>x.weight>=12).sort((a,b)=>b.weight-a.weight).slice(0,6).map(x=>x.label);
 const trend=growth?'。近来比从前更'+profiles[growth.index].split('|')[growth.step>0?1:0]:'';
 return (accents.length?'。当前倾向为'+accents.join('、'):'')+trend+'。本场'+stageManners[key][0]+'。'
}
const silentRole=c=>/从不说话|不能说话|无法说话|不会说话|不许开口|绝不开口|失语|禁言/.test(c.locks);
function stageLine(room,c,other,topic='',used,first=false){
 if(silentRole(c))return '';
 const {traits:t,key,confidence}=stageState(room,c);
 const close=other&&stageBond(room,c,other);
 const caution=close?.cool||t[7]<27;
 const say={
  eager:['“快到了吧？”','“我想再等一会儿。”'],
  curious:['“等等，刚才那一下，能再来一遍吗？”','“我想再看一眼。”'],
  hurt:['“你肯听我把话说完吗？”','“我还没说完。”'],
  masked:['“刚才说到哪儿了？接着说吧。”','“风有点大。你再说一遍。”'],
  guilt:['“这一步，让我再来一次吧。”','“还有什么可以补上的？我来。”'],
  strain:['“慢一点。先让我缓口气。”','“一件一件来，行吗？”'],
  guard:['“先等等，回去的路得留出来。”','“别急，得先看清楚。”'],
  lonely:['“你要走了吗？还有一点时间吧？”','“再多留一会儿，行吗？”'],
  doubt:['“我……能先试一小步吗？”','“等一下。让我再想一下。”'],
  low:['“先停一会儿吧。就一会儿。”','“再给我一点时间。”'],
  bold:['“我去试。出了岔子，算我的。”','“那就让我先走这一步。”'],
  bright:['“好啊！再来一次也行。”','“还有时间，再试试看吧。”'],
  gentle:['“不急。你按自己的步子来。”','“我等你开口。”'],
  lead:['“先听我说，咱们分头来。”','“第一步交给我，下一步你来定。”'],
  firm:['“我说过的话，还算数。”','“我还是原来那个答案。”'],
  careful:['“先把刚才那一段再看一遍。”','“顺序对得上吗？从头再来一遍。”'],
  open:['“我先来！你可要看仔细了。”','“好，那我先说说我的办法。”'],
  quiet:['“嗯。我在听。”','“慢慢说。”'],
  calm:['“好，先把眼前的事做完。”','“说下去，我听着。”']
 };
 const tone=caution?'careful':key==='calm'&&confidence>65?'bold':key;
 const shy=['masked','quiet','guard','doubt','careful','low','strain','hurt'].includes(tone);
 const options=[
  [/一把伞|同一把伞|共伞/,['“这把伞……你先用？”','“往这边站站，别淋湿了。”','“你先走，我等一等。”','“我来撑，你看着脚下。”']],
  [/重逢|久别|再见面|多年未见/,['“好久不见。路上还顺利吗？”','“真的是你！我还怕认错了人。”','“嗯。好久不见。”','“要不要找个地方坐坐？”']],
  [/道歉|误会|争执|吵架|和好/,['“刚才那句话，我想再说一遍。”','“等一下，我们把话说清楚吧。”','“给我一点时间。”','“好，这回我听完。”']],
  [/来信|信封|字条|纸条|照片|礼物/,['“这东西……能让我看一眼吗？”','“这个从哪儿来的？”','“先别动，看看背面。”','“都在这儿了，你看看。”']],
  [/走散|失踪|不见了|消失|找不到/,['“等等，最后一次见到，是什么时候？”','“我们回去再找一遍！”','“先回到原来的地方，别再走散了。”','“我从这边开始找。”']],
  [/庆祝|庆典|节日|生日|聚会/,['“人都到齐了吗？”','“来吧，今天一起热闹一下！”','“等一等，我也来。”','“好啊，算我一个！”']],
  [/告白|表白|喜欢你/,['“我有句话想和你单独说。”','“能借我几分钟吗？”','“我听着，你慢慢说。”','“好，去那边说吧。”']]
 ].find(([re])=>re.test(topic))?.[1];
 const line=options?.[(first?0:2)+(shy?0:1)]||(!caution&&key!=='masked'&&tideForStage(room,c)?.words);
 const unused=say[tone].filter(x=>!used?.has(x));
 const words=line&&!used?.has(line)?line:unused.length?pick(unused):'';
 if(!words)return '';
 used?.add(words);
 const sayLine=characterLine(c,other,tone,words);if(!sayLine)return '';
 return '“'+sayLine+'”'+c.name+(t[3]>66?'说得干脆。':t[8]<34?'隔了一会儿才开口。':t[0]<38?'的声音很轻。':'说。')
}

function stageEnding(room,a,b){
 const n=a.name,m=b.name,first=stageState(room,a),other=stageState(room,b);
 const x=other.burden?b:a,y=x===a?b:a,p=x===a?first:other;
 const pair=stageBond(room,x,y);
 if(pair.cool||stageBond(room,y,x).cool)return n+'朝'+m+'点了一下头。两人谁也没有追上去，脚步声一前一后，渐渐分开了。';
 if(p.key==='masked')return y.name+'走出几步，停下来。'+x.name+'低头整理着衣摆，再抬起脸时，旁边的人还在原地。';
 if(['strain','guard','doubt','low','hurt'].includes(p.key))return y.name+'往前走了半步，又把脚收了回来。过了好一会儿，'+x.name+'才伸手向前指了指。';
 if(p.key==='guilt')return x.name+'弯下腰去。'+y.name+'起初站在一边看着，末了，也把袖口挽了起来。';
 if(p.key==='lonely')return y.name+'在前面停了一下。'+x.name+'小跑几步跟上，两个人并排走出了好一段路。';
 if(['bold','lead','firm'].includes(other.key))return m+'当先迈出一步，回过头朝'+n+'招了招手。脚步声从一串变成了两串。';
 return pick([n+'走到一半，转身等了等。'+m+'赶上来时，正好和那声迟来的招呼撞到了一起。',m+'回头看了一眼。'+n+'举起手，又朝身边的空位指了指。这次，两个人一同起了步。'])
}


// An author's narrative may show a reaction, but it is never pasted from
// a private thought. The reader still has to infer the original incident.
function stageReflection(room,c){
 const {key,traits}=stageState(room,c),n=c.name;
 const lines={
  eager:[n+'把接下来要做的事又想了一遍，连最后一个小细节也不肯落下。'],
  curious:['只多看一眼。'+n+'这样想着，脚下却又挪近了半步。'],
  hurt:[n+'想了好一会儿。心里最在意的那句话，原来一直没能让人听见。'],
  masked:['已经把话说得够轻快了吧？'+n+'直到这时才松开掌心。',n+'在心里默数了三下，才敢把脸转回去。'],
  guilt:['要是当时肯早一点开口呢？这个念头又绕了回来。',n+'把那几句解释咽了回去。这一次，得先做点什么。'],
  strain:['细碎的响动一下子全涌了过来。'+n+'闭了闭眼，只想把最要紧的一件事先理清。',n+'把呼吸放得很慢，数到第四下，才终于听清身旁的声音。'],
  guard:[n+'又看了一眼来路。至少这一次，得给自己留个能回头的地方。','一切似乎都很寻常。'+n+'还是想亲自确认一回。'],
  lonely:[n+'在心里把回去的路走了一遍。想起那段过于安静的路，脚下便慢了。','要是还能多留一会儿就好了。'+n+'把刚才解开的结又系了一遍。'],
  doubt:['要是弄错了呢？'+n+'来回想了两遍，才把那个小小的念头留了下来。',n+'的目光落在自己的手上。能不能做到，总得先试一下才知道。'],
  low:[n+'的肩膀慢慢垂了下去。今天能走到这里，已经比预想的远了一点。',n+'又在原地站了一会儿。今天哪怕只做一件小事也好。'],
  bright:[n+'还想再试一次。这个念头冒出来时，嘴角早已不自觉地扬了起来。','连脚步声听起来都有了拍子。'+n+'跟着多走了两步。'],
  lead:[n+'已经想好了开头两步，到了第三步，却头一次停下来，想听一听别人的办法。'],
  firm:[n+'把那个决定又从头想了一遍。还是原来的答案。'],
  gentle:['在动手之前，'+n+'先看了一眼身后的路。得给晚来的人留个位置。']
 };
 const fallback=traits[1]>65?['把事情倒过来想了一遍，'+n+'终于摸到了先前忽略的一点头绪。',n+'默默理了一遍先后，决定从最有把握的那一步开始。']:
  traits[2]>65?[n+'忽然有些想笑。明明出门时还在犹豫，这会儿脚步已经赶在念头前面了。','等到'+n+'回过神时，手已经伸了出去。']:
  [n+'想起出门时的那点迟疑，忽然觉得，今天来这一趟也好。','要是换个时候，自己会怎么选？'+n+'把这个问题暂时留了下来。'];
 return pick(lines[key]||fallback)
}
