'use strict';
function draftRoom(d){
 if(d.memorySpace==='off')return;
 return d.memorySpace?w.spaces?.find(r=>r.id===d.memorySpace):activeRoom()
}
// Each draft can deliberately follow an older incident. Auto follows the
// most recently experienced incident among the actual cast.
function studioRecall(d){
 const r=draftRoom(d);
 if(!r||!d.cast.length)return;
 let line;
 if(d.memoryRef)line=incident(r,d.memoryRef);
 else{
  const recent=d.cast.map(id=>mindOf(r,id).history.at(-1)?.event).filter(Boolean).sort((a,b)=>b.time-a.time)[0];
  if(recent)line=incident(r,recent.id)
 }
 if(!line)return;
 const actors=castOf(d).map(c=>({c,k:line.holders.get(c.id)}));
 const know=actors.filter(p=>p.k),out=actors.filter(p=>!p.k);
 if(!know.length)return;
 return {r,line,actors,know,out}
}
function studioChoice(d){
 const rooms=w.spaces?.filter(r=>r.log.length);
 if(!rooms?.length)return '';
 const r=draftRoom(d),recall=studioRecall(d);
 const picker=`<div class="formbar"><label for="memorySpace">${I('book',16)} 空间记忆</label><select id="memorySpace" data-change="memorySpace">${opt('off','不带入',r?'':'off')}${rooms.map(room=>opt(room.id,room.name,r?.id)).join('')}</select></div>`;
 if(!r)return picker;
 const db=indexRoom(r),seen=new Set(),choices=[];
 for(const e of r.log){
  const l=db.events.get(e.id),o=l.origin;
  if(seen.has(o.id))continue;
  seen.add(o.id);
  if(choices.length<70||d.memoryRef===o.id)choices.push(opt(o.id,readableTime(o.time)+' · '+trim(eventName(o),24),d.memoryRef))
 }
 const title=recall?trim(eventName(recall.line.origin),16):'最近相关事件';
 const option=`<select aria-label="回忆哪件事" data-change="memoryRef">${opt('','自动 · '+(!d.memoryRef?title:'最近相关事件'),d.memoryRef||'')}${choices.join('')}</select>`;
 const status=recall?recall.actors.map(({c,k})=>`<span class="${!k?'unaware':k.incorrect?'mistake':''}">${esc(c.name)} · ${recall.line.origin.arc?arcKnowledge(recall.line,c,k):k?fullLabels[k.mode]:'不知情'}</span>`).join(''):d.cast.length?'所选角色没有这段记忆。':'选择角色后查看各自的记忆。';
 return picker+option+'<div class="castknowledge">'+status+'</div>'+stageHint(d,r)
}
function refreshRecall(){
 const d=getDraft();
 $('#memoryContext').innerHTML=studioChoice(d);
 const hint=$('#pastNotice');if(hint&&parentStory(d))hint.textContent=parentNotice(d)
}
changes.memorySpace=e=>editDraft(d=>{d.memorySpace=e.value;d.memoryRef='';refreshRecall()});
changes.memoryRef=e=>editDraft(d=>{d.memoryRef=e.value;refreshRecall()});
function canUseStory(d,s){
 if(!s||!d.cast.length||!d.cast.every(id=>s.cast.includes(id)))return false;
 if(!s.spaceId)return s.engine!=='自由空间'||!draftRoom(d);
 if(s.spaceId!==draftRoom(d)?.id)return false;
 if(!s.originId)return true;
 const line=incident(draftRoom(d),s.originId);
 if(!line||line.secret)return false;
 if(s.engine==='自由空间'){
  if(s.arcEnd&&line.origin.arc){
   const last=line.events.findIndex(e=>e.id===s.arcEnd);
   return last>=0&&line.events.slice(0,last+1).every(e=>d.cast.every(id=>id===e.a||id===e.b))
  }
  const event=line.events.find(e=>e.id===s.sourceEvent);
  if(!event||['distort','pass'].includes(event.kind)||!d.cast.every(id=>[event.a,event.b,event.c].includes(id)))return false
 }
 return d.cast.every(id=>{const k=line.holders.get(id);return k&&!isRumor(k)})
}
function parentNotice(d){
 return canUseStory(d,parentStory(d))?'续写《'+parentStory(d).title+'》':'续写《'+parentStory(d).title+'》 · 当前视角隐藏前文'
}
function draftStamp(d){
 return {generatedSpace:draftRoom(d)?.id||'',generatedRef:studioRecall(d)?.line.origin.id||''}
}
function memoryPassage(mem){
 if(!mem)return '';
 const {r,line,know,out}=mem,o=line.origin;
 if(o.arc)return arcPassage(mem);
 const from=id=>know.find(p=>p.c.id===id);
 const first=know[0],speaker=first.c.name;
 const rumor=know.find(p=>isRumor(p.k)),sure=know.find(p=>!isRumor(p.k));
 const checked=know.find(p=>p.k.mode==='checked');
 const stranger=out[0]?.c.name;
 const witness=from(o.a),partner=from(o.b);
 if(line.secret){
  const recipient=from(o.b);
  if(out.length)return (recipient?.c.name||speaker)+'把快要出口的话咽了回去。'+stranger+'看过来时，只听见一句“今天风真大”。'+(recipient&&witness?witness.c.name+'会意地垂下眼睛，接过了话头。':'那句约定，还好好地藏在心里。');
  if(recipient&&witness)return '人群散去，'+witness.c.name+'才问：“上回那件事，你还记得？”\n\n“记得。你让我保管的，我没对任何人提过。”'+recipient.c.name+'答得很快。'+witness.c.name+'把原本攥紧的手慢慢松开，这一次，终于肯说出自己的打算。';
  return speaker+'还记得在'+o.place+'做过的那个约定。那些话还是先留在心底吧。'
 }
 if(rumor){
  const p=rumor.c.name,k=rumor.k;
  const thought=p+'又想起从'+getLabel(k.source)+'那里听来的说法。'+trim(k.statement,160)+'如果这是真的呢？';
  if(out.length)return thought+'\n\n'+stranger+'对这段插曲一无所知，见'+p+'迟迟没动，便回头招了招手。'+p+'没有当众问出口，决定另找个机会去核实。';
  if(sure){
   const q=sure.c.name;
   return thought+'\n\n“有件事，想先跟你问个明白。”'+p+'压低了声音。'+q+(k.incorrect?'听到一半便蹙起了眉。“你听来的那一段，少了最要紧的地方。”':'听完点点头。“你听到的和我记得的一样。”')+'\n\n'+(k.incorrect?p+'本来已经打好了腹稿。这会儿，那些带刺的话忽然一句也说不出来了。':p+'心里的石头总算落了地，主动把事情接了过来。')
  }
  if(know.length>1){
   const other=know.find(k=>k!==rumor);
   return thought+'\n\n'+other.c.name+(other.k.statement===k.statement?'也听过同样的话。两个人对了半天，才发现谁都没亲眼见过。“先问清楚再走吧。”':'却听到了另一种说法。两人停住脚步，决定各自回去找传话的人弄清楚。')
  }
  return thought+'\n\n'+(rumor.c.traits[2]>65?'越想越坐不住，索性起身往外走。无论如何，总得亲自看一眼。':'这句话究竟有几分可信？'+p+'决定暂时按兵不动，等有了凭据再做打算。')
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
 if(line.origin.arc)return planPrompt(mem);
 let text='角色所知各不相同。按各自经历行动，不替任何人补全记忆，不提及未提供的往事。';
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
 const blocked=typeof bondLimits==='function'?bondLimits(a.id,b.id):new Set();
 const f=typeof feelings==='function'?feelings(room||null,a.id,b.id):{
   trust:room?trustOf(room,a.id,b.id):rel?.trust??50,
   love:/暗恋|爱慕|心动/.test(rel?.label)?50:0
 };
 const barred=blocked.has('love'),quiet=a.traits[0]<40||a.traits[3]<30||/内向|寡言|腼腆|含蓄/.test(a.personality);
 const cool=f.trust<38||f.hate>=40;
 const drawn=!barred&&f.love>=24;
 const tone=f.hate>=40&&f.respect>=50?'rival':cool?(f.hate>=40?'hate':'doubt'):f.envy>=14?'envy':drawn?'love':
   f.need>=40?'need':f.respect>=50?'respect':f.close>=44?'close':f.trust>=72?'trust':
   f.like>=58?'like':f.trust<44||(!blocked.has('like')&&f.like<28)?'doubt':'';
 return {a,b,f,rel,blocked,barred,quiet,cool,drawn,tone}
}
function stageGesture(s,reply=false){
 if(!s?.tone)return '';
 const {a:{name:n},b:{name:m},quiet,tone}=s;
 const lines={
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
 const cast=castOf(d);
 if(!room||cast.length<2||typeof feelings!=='function')return '';
 const [a,b]=cast;
 if(cast.length>2||hideFeelings())return '<div class="castknowledge">已带入此刻的羁绊，角色只会按自己的感受行动。</div>';
 return '<div class="castknowledge">'+[stageBond(room,a,b),stageBond(room,b,a)].map(s=>'<span>'+esc(trim(s.a.name,7))+' → '+esc(trim(s.b.name,7))+' · '+esc(bondLabel(s.f))+'</span>').join('')+'</div>'
}
function stagePrompt(d,room){
 const cast=castOf(d);
 if(cast.length<2)return '';
 const hints={rival:'仍有敌意，但敬重对方的本领',hate:'保持距离，先防备',doubt:'保留意见，先核实',envy:'在意对方的注意力，用停顿或酸涩的语气表现',love:'想单独相处，不确定对方的心意',need:'遇事下意识向对方求助',respect:'认真听取意见',close:'相处自在，有熟悉的小动作',like:'愿意主动帮忙',trust:'愿意把事情托付给对方'};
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
