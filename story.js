'use strict';
let aiWorker,aiWorld,aiNote='',aiPartial='',aiBusy=false,aiTimer,aiInfo='';
const moods=['自然','温馨','浪漫','悬疑','冒险','伤感','轻喜剧'];
const lengths=['短篇','中篇','长篇'];
const modes=['快速演绎','本机 AI'];

const opts=(names,chosen)=>names.map(o=>`<option ${o===chosen?'selected':''}>${esc(o)}</option>`).join('');
function initDraft(cast,story){
 return {focusLine:story?.lineId||'',memorySpace:story?.spaceId||'',memoryRef:story?.originId||'',auto:!w.chars.length,cast:cast||w.chars.slice(0,2).map(c=>c.id),event:story?'':(!cast&&w.id==='sky'?scenes[0].prompt:''),mood:story?.mood||'自然',length:'中篇',mode:modes[0],title:'',body:'',parent:story?.id||'',engine:'',savedId:'',generatedEvent:''}
}
// Observation rehearsals are temporary. Switching perspective can never
// expose or replace an author's saved text, notes, or selected memories.
const stageTrials=new WeakMap();
function rehearsal(){
 if(!stageTrials.has(w))stageTrials.set(w,{...initDraft(w.chars.slice(0,2).map(c=>c.id)),event:''});
 const d=stageTrials.get(w);d.cast=d.cast.filter(who);return d
}
const getDraft=()=>authorStudio()?(w.draft||(w.draft=initDraft())):rehearsal();
const parentStory=d=>w.stories.find(s=>s.id===d.parent);
const castOf=d=>d.cast.map(who).filter(Boolean);
function studio(){
 if(!authorStudio())return observerStudio();
 const d=getDraft(),past=parentStory(d),working=aiBusy&&w.id===aiWorld;
 const h='';
 if(!w.chars.length)return innerTitle('剧情演绎')+empty('users','先给这个世界添加一位角色。',btn('创建角色','editChar','plus','btn primary'));
 d.cast=d.cast.filter(who);
 if(!d.cast.length&&!d.body&&d.auto){d.cast=w.chars.slice(0,2).map(c=>c.id);delete d.auto;}
 return h+`<div class="workbench">
 <div class="panel composer">
 <fieldset ${working?'disabled':''}>
 <div class="formbar"><h3>选择角色 <span class="count" id="chosenCount">${d.cast.length}</span></h3>${btn(d.cast.length===w.chars.length?'清空':'全选','allActors','','link')}</div>
 <div class="caststrip">${actorChoices(d)}</div>
 <div id="memoryContext">${studioChoice(d)}</div>
 ${past?`<div class="context"><span id="pastNotice">${esc(parentNotice(d))}</span>${ib('移除前情','clearParent','close')}</div>`:''}
 <div class="formbar"><label for="event">事件描述</label><div class="row">${btn('灵感库','ideas','book','link')}${btn('随机','inspire','dice','link')}</div></div>
 <textarea id="event" rows="4" data-input="event" maxlength="1500" placeholder="发生了什么？写下相遇的地点、冲突，或一句想让角色说的话…">${esc(d.event)}</textarea>
 <div class="two"><label class="field">氛围<select data-change="mood">${opts(moods,d.mood)}</select></label>
 <label class="field">篇幅<select data-change="length">${opts(lengths,d.length)}</select></label></div>
 <div class="modelopts">${toggles(modes,d.mode,'mode')}${btn('复制提示词','promptCopy','copy','link')}</div>
 <p class="enginehelp">${d.mode===modes[1]?'首次运行需联网下载约 1.2 GB 模型，建议使用支持 WebGPU 的电脑。角色设定在本机处理。':'性格、心境与过往经历会影响角色的选择。自定义复杂情节可切换到本机 AI。'}</p>
 </fieldset>
 ${working?btn('停止生成','stopGen','close','btn widebtn'):btn(d.body?'重新演绎':'生成剧情','generate','spark','btn primary widebtn')}
 </div>
 <div class="panel paper" id="paper">${paper(d)}</div></div>`
}
function actorChoices(d){
 return w.chars.map(c=>`<button class="actor ${d.cast.includes(c.id)?'selected':''}" data-act="actor" data-id="${c.id}" aria-pressed="${d.cast.includes(c.id)}">${ava(c)}<span>${esc(c.name)}</span>${d.cast.includes(c.id)?'<i>'+(d.cast.indexOf(c.id)+1)+'</i>':''}</button>`).join('')
}
function paper(d){
 if(!authorStudio())return observerPaper(rehearsal());
 if(aiBusy&&w.id===aiWorld)return `<div class="working"><div class="loading"></div><p id="aiNote">${esc(aiNote)}</p></div><div id="aiPartial" class="prose">${esc(aiPartial)}</div>`;
 return (aiInfo?'<p class="errorinfo">'+esc(aiInfo)+'</p>':'')+(d.body?`
 <div class="paperhead"><span class="tag">${esc(d.engine||'草稿')}</span><div class="row">${ib('编辑正文','editDraft','edit')}${ib('复制故事','copyDraft','copy')}</div></div>
 <h2>${esc(d.title)}</h2><div class="prose">${esc(d.body)}</div>
 <div class="actfoot">${d.savedId&&w.stories.some(s=>s.id===d.savedId)?btn('已收入故事集','read','book','btn soft',d.savedId):btn('存为番外','keep','bookmark','btn','side')+btn('写入正史','keep','book','btn primary','canon')}</div>`:
 `<div class="paperblank"><img src="art/mark.svg" alt=""><h2>故事从这里开始</h2><p>选择出场角色，写下事件，看看他们会如何回应。</p>${btn('手动写入故事','editDraft','edit','link')}</div>`)
}
function refreshPaper(){if(page==='studio'&&$('#paper')){$('#paper').innerHTML=paper(getDraft());let button=$('[data-act="generate"]');if(button)button.innerHTML=I('spark')+(getDraft().body?'重新演绎':'生成剧情')}}
function editDraft(cb){
 if(aiBusy){toast('请先停止当前演绎');return}let d=getDraft();cb(d);if(authorStudio())save()
}
function newDraft(cast,story,settings={}){
 if(!authorStudio()){
  classic40();stageTrials.set(w,{...initDraft((cast||[]).filter(who)),event:''});navigate('studio');return
 }
 const replace=()=>{classic40();aiInfo='';w.draft=Object.assign(initDraft(cast,story),settings);save();navigate('studio')};
 if(aiBusy){toast('请先停止当前演绎');return}
 if(w.draft&&(w.draft.body&&!w.draft.savedId||w.draft.event&&!w.draft.body&&w.draft.event!==scenes[0].prompt))return confirmDo('开始新的演绎？','当前草稿会被替换，故事集中的内容不受影响。',replace,'开始新演绎');
 replace()
}
actions.resetDraft=()=>newDraft([]);
actions.clearParent=()=>editDraft(d=>{d.parent='';render()});
actions.actor=id=>editDraft(d=>{
 if(d.cast.includes(id))d.cast=d.cast.filter(v=>v!==id);else d.cast.push(id);
 $('.caststrip').innerHTML=actorChoices(d);refreshRecall();$('#chosenCount').textContent=d.cast.length;$('[data-act="allActors"]').textContent=d.cast.length===w.chars.length?'清空':'全选'
});
actions.allActors=()=>editDraft(d=>{d.cast=d.cast.length===w.chars.length?[]:w.chars.map(c=>c.id);$('.caststrip').innerHTML=actorChoices(d);refreshRecall();$('#chosenCount').textContent=d.cast.length;$('[data-act="allActors"]').textContent=d.cast.length?'清空':'全选'});
inputs.event=e=>editDraft(d=>d.event=e.value);
for(const key of ['mood','length'])changes[key]=e=>editDraft(d=>d[key]=e.value);
actions.mode=v=>editDraft(d=>{d.mode=v;aiInfo='';render()});
const soloPrompts=['醒来后，发现口袋里多了一张陌生车票，目的地是自己的故乡。','第一次独自走进禁地，脚下的影子却停在了门外。','生日这天，决定给十年后的自己留下一段话。','一场大雨过后，在回家的路上捡到了一本写满自己名字的日记。'];
actions.ideas=()=>{
 let list=getDraft().cast.length===1?soloPrompts.map((prompt,i)=>({prompt,title:['陌生车票','独行者','生日来信','雨后日记'][i]})):scenes;
 show('灵感库',list.map((item,i)=>'<button class="idea" data-act="idea" data-id="'+i+'"><b>'+esc(item.title)+'</b><span>'+esc(item.prompt)+'</span></button>').join(''),btn('关闭','close'),'medium')
};
actions.idea=i=>editDraft(d=>{d.event=d.cast.length===1?soloPrompts[i]:scenes[i].prompt;$('#event').value=d.event;modal.close()});
actions.inspire=()=>editDraft(d=>{
 let list=d.cast.length===1?soloPrompts:scenes.map(o=>o.prompt);
 d.event=pick(list.filter(s=>s!==d.event));$('#event').value=d.event
});
const clean=s=>String(s||'').replace(/^[「“『\s]+|[」”』。！？，；、\s]+$/g,'');
const nameTurn=(c)=>{
 let acts=/冲动|率直|开朗|外向|大胆|活泼|急躁|热情/.test(c.personality)||c.traits[2]>70?
 ['先一步挽起袖口','没等旁人开口就往前迈了一步','压不住眼底的笑意，干脆站了起来']:
 /沉默|冷|寡言|内向|谨慎|孤傲|镇静/.test(c.personality)||c.traits[0]<35?
 ['垂下眼，沉默片刻','打量着四周，半晌才轻轻点了下头','把已到嘴边的话又咽了回去']:
 /温|柔|细腻|善良|害羞/.test(c.personality)?
 ['轻轻吸了口气，把声音放得很轻','耐心地等了好一会儿才抬起眼睛','抿了抿唇，露出一点安抚似的笑']:
 ['摸了一下鼻尖','用指节轻轻叩了两下掌心','稍稍侧过头'];
 return c.name+pick(acts)
};
const moodLines={
 自然:['时间像是被悄悄拨慢了一格。','四下安静下来，连衣料摩擦的窸窣声都听得清。'],
 温馨:['空气里飘着一点烤栗子的甜香。','一抹暖色落在肩上，紧绷许久的心也跟着松了松。'],
 浪漫:['指尖相触的那一瞬，谁都没有移开手。','隔着一掌宽的距离，连呼吸也渐渐有了相同的节奏。'],
 悬疑:['远处隐约传来三声轻响，间隔分毫不差。','有什么在暗处动了一下，又悄无声息地退了回去。'],
 冒险:['风忽然大了起来，把一切迟疑都远远抛在身后。','来路渐渐隐去，留下的时间比预计的少了一半。'],
 伤感:['有些话隔了太久，真到了能说的时候，反倒难以开口。','眼底微微泛酸，连风里都像是带了苦味。'],
 轻喜剧:['偏偏这时，肚子响了一声。刚攒起来的气势全散了。','可惜没能绷住，笑声还是先一步漏了出来。']
};
// Keep the stage setting even when an initial boundary prevents a romance,
// or when only one character is ready to confess.
function stageConfession(scene,from,to){
 if(from.barred||from.cool||(!from.drawn&&(to.barred||to.cool)))return {...scene,
  beat:'{A}按住那行字，声音低了下去。“对不起。上回你的戏份被删掉，是我提的。我一直没敢告诉你。”',
  answer:'{B}把剧本翻回第一页。“我知道那场排不完。可你明明知道我天天来得最早，为什么不当面跟我说？”',
  twist:'后台响起一声闷响，梯子总算架起来了。{A}把铅笔推过去。“还剩十分钟。你想怎么演，咱们再试一次。”',
  extra:'{B}没去接笔，径直走到台口。“从你推门进来那一刻开始。别忘了敲门。”',
  end:'幕布落到一半，又被人叫停了。空荡荡的剧场里响起三声敲门声。{B}答了一声“请进”，一场被删掉的戏终于有了开头。'};
 if(from.drawn&&to.drawn&&!from.cool&&!to.cool)return scene;
 if(to.barred||to.cool)return {...scene,
  answer:'{B}把剧本放回桌上。“谢谢你肯当面告诉我。我没法回应你。你不用等。”',
  twist:'{A}原本打了许多腹稿，这会儿却只点了点头。“知道了。明天排练，我把最后一句改回去。”',
  extra:'后台有人喊了一声收工。灯光从台口退到幕布后头，剧本上的铅笔字慢慢暗了下来。',
  end:'第二天，{B}翻到剧本最后一页。那一行字已经擦掉了。导演喊了开始，{A}站在标记好的位置，念起了原来的台词。'};
 return {...scene,
  answer:'{B}慢慢合上剧本。“这句话，我得好好想想才能答你。能给我一点时间吗？”',
  twist:'{A}点头。正要说什么，幕后有人问还要不要留灯。两个人一齐转过头去，一个说留，一个说关。',
  extra:'灯光师探头看了他们一眼，干脆把两盏灯关了一盏。道具餐桌上只亮了一半。',
  end:'“那我先走了。”{A}拎起背包，没有催问。{B}在空台上又坐了一会儿，把那页剧本原样夹进了自己的本子。'}
}
// Choose one relevant wish for an inner thought. Never expose a profile
// list in a group scene that is using the room's knowledge boundaries.
function storyWish42(c,room,event){
 const wishes=profileWishes42(c);
 if(wishes.length<2)return wishes[0]||'';
 const active=room?wishesOf42(room,c.id).find(l=>!finished(l)&&wishes.includes(l.origin.subject)):null;
 const text=String(event||'').replace(/\s+/g,'');
 let best=active?.origin.subject||wishes[0],score=0;
 for(const wish of wishes){
  const words=wish.replace(/\s+/g,'');
  const rank=text.includes(words)?words.length+1:Array.from(words.matchAll(/(?=([\p{L}\p{N}]{2}))/gu)).filter(m=>text.includes(m[1])).length;
  if(rank>score){score=rank;best=wish}
 }
 return best
}
function quick(d){
 if(!authorStudio())return observeScene(rehearsal());
 const cast=castOf(d),[a,b,...rest]=cast,n=a.name,m=b?.name,evt=d.event.trim(),past=canUseStory(d,parentStory(d))?parentStory(d):null;
 const room=draftRoom(d),mem=studioRecall(d),echo=memoryPassage(mem),used=new Set();
 const len=lengths.indexOf(d.length);let scene=b&&!past&&scenes.find(s=>new RegExp(s.match).test(evt));
 const place=pick((w.places||'').split(/[，,、；;\n]/).map(s=>s.trim()).filter(Boolean))||w.name;
 const intro=seasonalIntro(room)||({modern:'远处传来电车驶过的隆隆声。',eastern:'檐角的铜铃被山风拨响，惊起两只白鹤。',cyber:'街边的霓虹明灭了一次，积水里荡起细碎的蓝光。',sky:'云隙间有星光漏下来，照亮了脚边细小的尘埃。'})[w.theme]||'';
 const format=s=>templateSpeech(s,a,b,scene?.key).replaceAll('{A}',()=>n).replaceAll('{B}',()=>m);
 const ab=stageBond(room,a,b),ba=stageBond(room,b,a);
 const distant=ab?.cool||ba?.cool,mutual=ab?.drawn&&ba?.drawn&&!distant;
 if(scene?.key==='confession'){
  const swap=ba.drawn&&!ab.drawn&&evt===scene.prompt;
  scene=stageConfession(scene,swap?ba:ab,swap?ab:ba);
  if(swap)for(const k of ['beat','answer','twist','end','extra'])scene[k]=scene[k].replace(/\{([AB])\}/g,(_,p)=>p==='A'?'{B}':'{A}')
 }
 const mood=(!mutual&&d.mood==='浪漫')?'晚风轻得像有人在耳边说了一句悄悄话。':pick(moodLines[d.mood]||moodLines['自然']);
 const event=evt+(/[。！？…?!」”]$/.test(evt)?'':'。');
 
 const personal=homeVoice47.chapter(d,cast,room,mem,len)||commerceVoice46.chapter(d,cast,room,mem,len)||kinVoice48.chapter(d,cast,room,mem);
 const scripted=personal||factionVoice45.chapter(d,cast,room,mem,len);
 if(!scripted&&mem?.line.origin.arc&&!past&&(!scene||evt!==scene.prompt||d.memoryRef))return playChapter(mem,event,intro,mood,len,cast);
 if(scripted)scene=null;
 const placeMatch=evt.match(/(?:在|来到|走进|去)([^，、。！？的]{0,9}?(?:咖啡馆|咖啡厅|学校|大学|图书馆|火车站|车站|婚礼|学院|教室|天台|走廊|公园|餐厅|古堡|花园|书店|酒吧|食堂|海边|海岸|街角|桥头|酒店|公寓|客厅|宿舍|森林|宫殿|码头|沙滩|校门口|操场|游乐园|公司|办公室))/);
 if(scene&&mem&&evt!==scene.prompt&&(!new RegExp(scene.match).test(evt.replaceAll(room.name,''))||d.memoryRef))scene=null;
 if(scene&&placeMatch&&scene.prompt!==evt&&['dinner','letter','reunion','farewell','battle','relic','rain'].includes(scene.key)&&!scene.open.includes(placeMatch[1]))scene=null;
 const motif=()=>{
 const personalGrowth=cast.map(c=>growthCue48(c,room,evt)).filter(Boolean);
 if(personalGrowth.length)return personalGrowth.slice(0,2).join('\n\n');
 if(a.id==='c0'&&a.name==='伊芙琳'&&/听见陨星/.test(a.special)&&scene?.key==='letter')return '银线轻颤，伊芙琳听见了极轻的一声呼唤。她捂住左耳，赶在那声音变成一段完整的记忆前，掐断了它。';
 if(a.id==='c1'&&a.name==='洛恩'&&/斩断幻境/.test(a.special)&&['horror','battle','relic'].includes(scene?.key))return '洛恩的拇指抵住剑格。只要往前推上半寸，眼前的一切究竟是真是假，便有了答案。';
 if(a.special&&len>0&&/^(可以|能够|只要|拥有|天生|每当|擅长|从小|一旦|能|会|只有)/.test(a.special)&&a.special.length<60)return n+'想起了自己那点与众不同的本事。'+clean(a.special)+'。可这会儿，光靠这个恐怕还不够。';
 return ''
 };
 const wish=(!room||!b)&&storyWish42(a,room,evt);
 const want=wish?'「'+trim(clean(wish),34)+'」':null;
 const thoughts=want?'有一瞬间，'+n+'想起了自己一直以来的心愿。'+want+'。当初说起来多么轻巧，如今每往前一步，都得想得格外仔细。':stageReflection(room,a);

 const more=rest.map((c,i)=>{
  const cue=stageGesture(stageBond(room,c,a),!!(i%2))||stageGesture(stageBond(room,c,b));
  const quote=!room&&!silentRole(c)&&/「|“/.test(c.quote||'')?c.quote:'';
  return cue||stageMove(room,c,used)+quote
 });
 const title=scene?.title||(mem&&!(mem.line.secret&&mem.out.length)&&evt==='后来，他们又在'+room.name+'相遇了。'?trim(mem.line.origin.title,14)+' · 回响':'')||trim(clean(evt.split(/[，。；！？\n]/)[0])||n+'的选择',16);
 let blocks=scene&&room&&!past&&intro?[intro]:[];
 if(scene){
 const match=evt===scene.prompt;
 const cat=()=>format(scene.open);
 if(!match)blocks.push(event);
 blocks.push(cat(),stageMove(room,a,used)+mood,echo,format(scene.beat));
 if(scene.key!=='confession')blocks.push(stageGesture(ab));
 blocks.push(len>0?stageMove(room,b,used):'',format(scene.answer),...more,motif(),format(scene.twist));
 if(len>0)blocks.push(format(scene.extra));
 if(len>1)blocks.push(thoughts);
 if((len>0||!ab.tone)&&scene.key!=='confession')blocks.push(stageGesture(ba,true));
 blocks.push(format(scene.end))
 }else{
 if(past)blocks.push('自从「'+past.title+'」那件事以后，'+n+'始终记得最后的那个瞬间。'+trim(past.body.split('\n').filter(Boolean).at(-1)||'',76));
 else if(mem&&!placeMatch)blocks.push(intro);
 else if(w.places||w.era||w.name)blocks.push([room?dateLabel(roomDay(room)):w.era,placeMatch?.[1]||place].filter(Boolean).join(' · ')+'。'+intro);
 blocks.push(event,stageMove(room,a,used)+mood,personal?'':echo,scripted?'':motif());
 if(scripted)blocks.push(...scripted);
 else if(mem&&b){
 const undecided=mem.know.some(p=>isRumor(p.k)),reluctant=distant||trustOf(room,a.id,b.id)<45;
 const reaction=[stageGesture(ab),len>0||!ab.tone?stageGesture(ba,true):''].filter(Boolean).join('\n\n');
 const unseen=cast.filter(c=>c!==a&&!(echo+reaction).includes(c.name));
 blocks.push(reaction);
 if(len>1)blocks.push(thoughts);
 for(const c of unseen)blocks.push(stageGesture(stageBond(room,c,a))||stageMove(room,c,used));
 if(undecided)blocks.push('“那就先等等。”'+n+'说。'+m+'停下脚步。约好了再碰头的时间，两人才分开。');
 else if(reluctant)blocks.push('“给我一点时间。”'+(ba.cool?m:n)+'终于开了口。'+(ba.cool?n:m)+'没再催促，只是把门留了一条缝。');
 else if(mem.line.origin.weave)blocks.push(stageMove(room,b,used),mem.out.length?'谁也没有再追问，先前的话题就此打住。':stageEnding(room,a,b));
 else if(mem.line.secret)blocks.push('“走吧。”'+n+'伸手替'+m+'扶住门。直到最后，也没有人多问一句。');
 else blocks.push(stageLine(room,b,a,evt,used),stageEnding(room,a,b))
 }else if(!b){
 blocks.push(len>0?thoughts:'');
 if(a.locks&&len>0)blocks.push('有一件事，'+n+'从来没有动摇过。'+trim(clean(a.locks),68)+'。');
 if(!silentRole(a))blocks.push(pick(['“只做眼前这一步呢？”','“再给自己一个早上的时间吧。”','“要从哪里开始才好？”'])+n+'自言自语，低头看了看自己的手。');
 if(len>1)blocks.push('随身的本子翻到新的一页，笔尖落下去，先画了两个圈。一个写着「今天」，一个写着「以后」。'+n+'把刚刚发生的事写在左边，又在右边那个圈里画了一颗小小的星。');
 blocks.push(pick(['没有谁能替自己作答。'+n+'深吸了一口气，挑了那条一直没敢走的路。','又过了片刻，'+n+'把今天的日期写在手心。这一天值得好好记住。']))
 }else if(distant){
 const guard=ba.cool?m:n,other=ba.cool?n:m;
 blocks.push(stageGesture(ab),'“你还愿意一起吗？”'+other+'问。',stageGesture(ba,true),'“先把条件说清楚。”'+guard+'没有立刻答应。“你打算怎么做，我又能信你几分？”',...more);
 blocks.push('“那就各自留一份。”'+other+'把纸摊开，写下一行，停一停，等对面的人看完才接着写。');
 if(len>1)blocks.push(thoughts);
 blocks.push('到了落款的地方，'+guard+'终于伸手去接那支笔，却把签名的位置空了出来。“下一步，等我亲眼看过再说。”')
 }else{
  blocks.push(stageGesture(ab),pick(['“你刚才也在想这件事，对吗？”'+n+'终于把问题问了出来。','“如果我说，我还想再试一次呢？”'+n+'看向'+m+'。']));
 blocks.push(stageMove(room,b,used),stageLine(room,b,a,evt,used));
 blocks.push(stageGesture(ba,true));
 if(len>0)blocks.push(thoughts);
 blocks.push(...more);
 if(len>1)blocks.push('“你明明可以不管的。”\n\n“我知道。”'+m+'把目光转向别处，“不过，知道是一回事，做不做是另一回事。”');
 if(mutual)blocks.push('“那就这么定了。”'+n+'伸出手。这一次，'+m+'没有犹豫。\n\n'+pick(['掌心相触的声音很轻，落在耳边却格外清楚。','直到许久以后，'+n+'还能清楚地记得，先松手的那个人又悄悄握了回来。']))
 else blocks.push(stageEnding(room,a,b))
 }
 }
 return {title,body:blocks.filter(Boolean).join('\n\n')}
}
function contextText(d){
 if(!authorStudio())return '';
 let cast=castOf(d);
 let keys={name:'姓名',age:'年龄',gender:'性别',role:'身份',race:'种族',personality:'性格',special:'设定',locks:'绝对原则',goal:'目标',quote:'口吻',alias:'别名',look:'外貌',past:'背景'};
 let p=parentStory(d),room=draftRoom(d);
 if(room&&cast.length>1)delete keys.goal;
 let text=['请用简体中文写一段有具体动作、对话和结尾的原创小说，第三人称，只输出小说正文。让每位出场人物都实际参与，绝对原则始终优先。个性与当下的感受仅通过言行表现，不替角色解读他人心声，不泄露秘密。以下为虚构设定。','世界「'+w.name+'」：'+[w.kind,w.era,w.desc,w.back,w.places,w.rules].filter(Boolean).join('；')];
 if(room)text.push('当前空间时间与天气：'+yearScene(room));
 cast.forEach(c=>text.push(Object.entries(keys).filter(([k])=>!(k==='look'&&c.growth48)&&(c[k]||room&&k==='age'&&c.birthYear)).map(([k,n])=>n+'='+(room&&k==='age'?ageText(c,room):k==='goal'?storyWish42(c,room,d.event):c[k])).join('，')+stageDirection(room,c)+voicePrompt(c,cast)));
 const kin=kinVoice48.brief(cast);if(kin)text.push(kin);
 for(const c of cast){const more=growthPrompt48(c,room);if(more)text.push(c.name+'的公开成长设定。'+more)}
 const publicRoles=factionVoice45.novelBrief(cast,room,d.event);if(publicRoles)text.push(publicRoles);
 const bondText=stagePrompt(d,room);if(bondText)text.push(bondText);
 const memory=promptMemory(d);if(memory)text.push(memory);
 if(canUseStory(d,p))text.push('紧接下列前情续写：'+p.body.slice(-900));
 else {const canon=recentCanon41(d);if(canon)text.push('近期正史背景：'+canon)}
 const mood=d.mood==='浪漫'&&cast.length>1&&cast.some(c=>cast.some(b=>b!==c&&stageBond(room,c,b).barred))?'浪漫只用于环境，严格遵守人物关系边界':d.mood;
 text.push('本场事件：'+d.event,'氛围：'+mood+'。约'+[250,550,900][lengths.indexOf(d.length)]+'字，不要大纲或解释。');return text.join('\n')
}
actions.promptCopy=()=>{if(authorStudio())copyText(contextText(getDraft()))};
function recordResult(d,res){
 Object.assign(d,res,draftStamp(d),{savedId:'',engine:d.mode,generatedEvent:d.event,generatedCast:d.cast.join(','),generatedMood:d.mood});save();refreshPaper();
 if(innerWidth<870)$('#paper')?.scrollIntoView({block:'start',behavior:state.reduce?'auto':'smooth'})
}
actions.generate=()=>{
 if(!authorStudio())return rehearseNow();
 if(aiBusy)return;
 const d=getDraft();if(!d.cast.length){toast('请至少选择一位角色');return}
 if(!d.event.trim()){$('#event').focus();toast('请描述事件，或试试「灵感库」');return}
 const start=()=>{aiInfo='';if(d.mode===modes[1])startModel(d);else recordResult(d,quick(d))};
 if(d.body&&!d.savedId)confirmDo('重新演绎？','新结果将替换尚未收藏的正文。',start,'重新演绎');else start()
};
function stopModel(){if(aiWorker)aiWorker.terminate();aiWorker=null;aiBusy=false;aiNote='';aiInfo='';aiPartial='';clearTimeout(aiTimer)}
actions.stopGen=()=>{stopModel();render();toast('已停止，原草稿已保留')};
async function startModel(d){
 if(!authorStudio())return;
 let prompt=contextText(d);
 function fail(msg){stopModel();aiInfo=msg+' 原草稿已保留，可切换到快速演绎。';if(page==='studio')render();toast(msg)}
 if(!navigator.gpu)return fail('当前浏览器没有可用的 WebGPU。');
 if(prompt.length>2350)return fail('本机模型上下文不足，请精简设定或减少出场人数。');
 aiBusy=true;aiWorld=w.id;aiNote='正在检查设备并加载模型…';aiPartial='';render();
 try{
 aiWorker=aiWorker||new Worker('./ai.js',{type:'module'});
 const resetTimer=()=>{clearTimeout(aiTimer);aiTimer=setTimeout(()=>fail('模型响应超时，请检查网络或设备。'),150000)};resetTimer();
 aiWorker.onerror=()=>fail('本机模型无法启动。');
 aiWorker.onmessage=({data})=>{
 if(!aiBusy)return;resetTimer();
 if(data.error)return fail(data.error);
 if(data.finish){
 const body=data.body.replace(/<think>[\s\S]*?<\/think>/g,'').trim();
 if(!body)return fail('模型没有返回有效正文。');
 aiBusy=false;clearTimeout(aiTimer);
 const result={body,title:trim(clean(d.event.split(/[，。！\n]/)[0])||'无题',16)};
 if(page==='studio')render();recordResult(d,result);toast('本机 AI 已完成演绎');return
 }
 if(data.note)aiNote=data.note;
 if(data.body)aiPartial=data.body;
 if(page==='studio'&&$('#aiNote')){$('#aiNote').textContent=aiNote;$('#aiPartial').textContent=aiPartial}
 };
 aiWorker.postMessage({prompt,max:[600,1150,1750][lengths.indexOf(d.length)]})
 }catch{fail('本机模型加载失败。')}
}
actions.editDraft=()=>{
 if(!authorStudio())return;
 const d=getDraft();show('编辑故事',`<form id="editor">${field('标题','title',d,'故事的名字',0,80)}${field('正文','body',d,'在这里写下或粘贴你的故事…',14,30000,'required')}</form>`,btn('取消','close')+btn('保存草稿','saveDraft','save','btn primary'),'medium');
};
actions.saveDraft=()=>{
 if(!authorStudio())return;
 let f=formVals();if(!f?.body)return toast('请输入正文');let d=getDraft();
 if(!d.body)Object.assign(d,draftStamp(d),{generatedCast:d.cast.join(','),generatedEvent:d.event,generatedMood:d.mood,engine:'手写'});
 Object.assign(d,{...f,title:f.title||'无题',savedId:''});save();modal.close();refreshPaper();toast('草稿已保存')
};
actions.copyDraft=()=>copyText(getDraft().title+'\n\n'+getDraft().body);
actions.keep=type=>{
 if(!authorStudio())return;
 let d=getDraft();if(!d.body||d.savedId)return;
 let cast=(d.generatedCast||'').split(',').filter(who);
 let s={id:uid(),storyDay:d.generatedDay??'',spaceId:d.generatedSpace||'',originId:d.generatedRef||'',lineId:d.generatedLine||'',cast,names:cast.map(id=>who(id).name),title:d.title,body:d.body,event:d.generatedEvent||d.event,canon:type==='canon',fav:false,mood:d.generatedMood||d.mood,engine:d.engine||'手写',time:Date.now()};
 w.stories.unshift(s);d.savedId=s.id;save();refreshPaper();toast(s.canon?'已收录正史 · 可在故事集中写回自由空间':'已保存为番外，独立于正史')
};
function storyRows(arr){
 if(!authorStudio())return '';
 return arr.length?`<div class="storylist">${arr.map(s=>`<article><button class="storylink" data-act="read" data-id="${s.id}"><div class="storythumb">${img(w.cover)}${I('book',24)}</div><div class="storydesc"><div class="row"><strong>${esc(s.title)}</strong><span class="tag ${s.canon?'canon':''}">${s.canon?'正史':'番外'}</span></div><p>${s.bound43?'有写回记录 · ':''}${storyWhen(s)?esc(storyWhen(s))+' · ':''}${esc(s.names.join('、')||'未指定角色')}${s.engine==='自创'?'':' · '+esc(s.mood||'自然')}</p></div><time>${new Date(s.time).toLocaleDateString('zh-CN')}</time></button>${ib(s.fav?'取消收藏':'收藏故事','starStory','star',s.id,'iconbtn'+(s.fav?' lit':''))}</article>`).join('')}</div>`:empty('book',w.stories.length?'没有符合条件的故事':'在「正史」或「番外」里动笔，也可以收录演绎和自由空间里的故事。')
}
const bookResults=()=>storyRows(w.stories.filter(s=>bookDateMatch(s)&&(bookMode==='全部'||(bookMode==='已收藏'?s.fav:(bookMode==='正史')===s.canon))&&[s.title,s.body,...s.names].join(' ').toLowerCase().includes(bookQuery.toLowerCase())));
function books(){
 if(!authorStudio())return innerTitle('故事集')+empty('book','故事集包含作者视角的内容。切回上帝视角后，便能阅读与编辑。',btn('切换视角','viewMode','eye','btn soft'));
 const editor=writerPage41();if(editor)return editor;
 return innerTitle('故事集',writerTools41())+`<div class="filterbar bookFilters41">${toggles(['全部','正史','番外','已收藏'],bookMode,'bookMode')}${search('bookQuery','搜索标题、角色或正文',bookQuery)}</div>${lineShelf()}${bookDateFilters()}<div id="bookResults">${bookResults()}</div>`}
inputs.bookQuery=el=>{bookQuery=el.value;$('#bookResults').innerHTML=bookResults()};
actions.bookMode=v=>{bookMode=v;render()};
const findStory=id=>w.stories.find(s=>s.id===id);
actions.starStory=id=>{if(!authorStudio())return;let s=findStory(id);s.fav=!s.fav;save();render()};
actions.read=id=>{
 if(!authorStudio())return;
 writeSession43=null;
 const s=findStory(id);if(!s)return;
 show(s.title,`<div class="storymeta"><span class="tag">${s.canon?'正史':'番外'}</span> ${esc(s.names.join('、')||'未指定角色')}${s.engine==='自创'?'':' · '+esc(s.mood)+' · '+esc(s.engine)}${storyWhen(s)?' · '+esc(storyWhen(s)):''}</div>
 ${storyLineLink(s)}${storyImpact43(s)}<div class="prose">${esc(s.body)}</div>`,ib('删除故事','delStory','trash',id,'iconbtn erase')+ib('复制全文','copyStory','copy',id)+ib('导出为 TXT','downloadStory','download',id)+'<div class="spacer"></div>'+btn(s.canon?'改为番外':'写入正史','canon','','btn',id)+(page==='books'?s.engine==='自创'?btn('编辑正文','editStory41','edit','btn primary',s.id):btn('续写','continue','feather','btn primary',id):''),'medium reader')
};
actions.continue=id=>{if(!authorStudio())return;let s=findStory(id);newDraft(s.cast.filter(who),s)};
actions.canon=id=>{if(!authorStudio())return;let s=findStory(id);s.canon=!s.canon;save();render();actions.read(id);toast(s.canon?'已写入正史':'已改为番外')};
actions.copyStory=id=>{if(!authorStudio())return;let s=findStory(id);copyText(s.title+'\n\n'+s.body)};
actions.downloadStory=id=>{if(!authorStudio())return;let s=findStory(id);dl(s.title+'.txt',s.title+'\n\n'+s.body)};
actions.delStory=id=>authorStudio()&&confirmDo('删除这篇故事？','删除后无法从故事集中找回。'+(findStory(id)?.bound43?'已写入空间的事实和影响仍会保留。':''),()=>{
 w.stories=w.stories.filter(s=>s.id!==id);if(w.draft?.savedId===id)w.draft.savedId='';if(w.stage40?.savedId===id)w.stage40.savedId='';save();modal.close();render();toast('故事已删除')
});

// Rehearsal mode only shows movements and spoken lines. Its draft lives
// outside the world data and never reads hidden events or previous stories.
function observerStudio(){
 const d=rehearsal();
 const top='';
 if(!w.chars.length)return top+empty('users','先给这个世界添加一位角色。',btn('创建角色','editChar','plus','btn primary'));
 const r=activeRoom();
 return top+`<div class="workbench"><div class="panel composer">
 <div class="formbar"><h3>选择角色 <span class="count" id="chosenCount">${d.cast.length}</span></h3>${btn(d.cast.length===w.chars.length?'清空':'全选','allActors','','link')}</div>
 <div class="caststrip">${actorChoices(d)}</div><div id="memoryContext"></div>
 <div class="formbar"><label for="event">事件描述</label><div class="row">${btn('随机','inspire','dice','link')}</div></div>
 <textarea id="event" rows="4" data-input="event" maxlength="1500" placeholder="例如，雨停了。门口只剩下一把伞。">${esc(d.event)}</textarea>
 <p class="enginehelp">${r?'跟随「'+esc(r.name)+'」的进度。':''}观察模式只展示动作与对白。这次试演不会修改世界和作者草稿，刷新后清空。</p>
 ${btn(d.body?'重新试演':'开始试演','generate','spark','btn primary widebtn')}
 </div><div class="panel paper" id="paper">${observerPaper(d)}</div></div>`
}
function observerPaper(d){
 return d.body?`<div class="paperhead"><span class="tag">观察模式</span>${ib('复制试演','copyDraft','copy')}</div>
 <h2>${esc(d.title)}</h2><div class="prose">${esc(d.body)}</div>`:
 `<div class="paperblank"><img src="art/mark.svg" alt=""><h2>此刻，镜头前</h2><p>选好角色，看看同一件事发生时，他们各自怎样回应。</p></div>`
}
function observeScene(d){
 const room=activeRoom(),actors=castOf(d),[a,b]=actors,used=new Set();
 const evt=d.event.trim(),parts=evt?[endMark(evt)]:[];
 for(const [i,c] of actors.entries()){
  const line=b&&i<2?stageLine(room,c,c===a?b:a,evt,used,i===0):'';
  const move=stageMove(room,c,used);
  parts.push(line?move+line:move)
 }
 if(b&&actors.length===2)parts.push(stageEnding(room,a,b));
 else if(actors.length>2)parts.push(pick(['风声低了下去。几个人的影子在脚边挨得很近，又慢慢移开了。','最先走出去的人停了下来，回过身，抬起一只手。身后渐次有了脚步声。']));
 return {title:trim(clean(evt.split(/[，。！？\n]/)[0])||'片刻',16),body:parts.filter(Boolean).join('\n\n')}
}
function rehearseNow(){
 const d=rehearsal();if(!d.cast.length)return toast('请至少选择一位角色');
 if(!d.event.trim()){$('#event').focus();return toast('请描述事件，或试试「随机」')}
 Object.assign(d,observeScene(d));render();
 if(innerWidth<870)$('#paper')?.scrollIntoView({block:'start',behavior:state.reduce?'auto':'smooth'})
}
