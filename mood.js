'use strict';
const moodBands=['基础心境','即时情绪','内在动力','全部'];
const moodExplanations=[
 '最近的生活有多让人感到满足。被人记挂、心愿实现，都能让它升高。',
 '此刻背着多少负担。压力过高时，角色可能想暂时停下来。',
 '对周围的环境和身边的人有多放心。守约会增加安全感。',
 '有多想找人陪伴。长时间独处时，习惯与人来往的人更容易感到孤独。',
 '相信自己能把事情做好的程度。亲手解决难题会增强信心。',
 '是否觉得自己辜负了别人。失约的人可能想补救，即使对方没有责备。',
 '有多盼望某件事发生。许下约定会增添期待，愿望落空时也会失望。',
 '有多想把细节弄明白。新线索和只听见半句话，都会勾起好奇。',
 '感到被冒犯时的反应。愤怒容易平息，心里的委屈可能留得更久。',
 '面对潜在危险时的紧张和退意。脱险后，恐惧才会渐渐消退。',
 '在意的人或事没有如愿时的难过。好消息也不一定能立刻把它冲淡。',
 '觉得自己的付出没有被看见，或受到了不公正的对待。澄清和补救能缓解委屈。',
 '觉得自己在身边的人当中有位置。有人愿意伸手帮忙，会带来归属感。',
 '感觉自己的想法被对方听懂了。彼此说清误会，比一味靠近更有用。',
 '觉得眼前的事情还有多少能由自己决定。计划受阻时，掌控感会下降。',
 '即使事情不顺，也愿意相信以后还有转机。迈出实在的一步能带来希望。',
 '此刻有多想开口表达自己。有人受了委屈会沉默，也有人更想当面说清。',
 '把想法化成行动的意愿。它会影响主动与别人互动的机会，和身体精力分开计算。'
];
const moodSigned=v=>v>0?'+'+v:String(v);
const moodLevel=v=>v>=80?'很高':v>=60?'偏高':v>=40?'平稳':v>=20?'偏低':'很低';
function moodDetail(i,value,change,hidden,ctx){
 const arr=ctx.history||[],last=ctx.end??arr.length-1;
 const snippets=[];
 for(let j=last;j>=0&&snippets.length<3;j--){
  const entry=arr[j],d=entry.delta[i];
  if(!d)continue;
  const l=entry.l;
  const title=l.ear===entry.id?'只听清了半句':l.kind==='distort'?'听到了另一种说法':l.title;
  const time=ctx.demo?l.stamp:atMinute(worldMinutes(l));
  snippets.push(`<li><time>${esc(time)}</time><span>${esc(trim(title,26))}</span><b>${hidden?(d>0?'升高':'降低'):moodSigned(d)}</b></li>`)
 }
 return `<div class="moodInspect" data-detail="${i}" hidden><div><b style="color:${psycheColors[i]}">${psycheKeys[i]}</b><span>${hidden?moodLevel(value):change?(value-change)+' → '+value:value+' / 100'}</span></div>
 <p>${moodExplanations[i]}</p>${snippets.length?'<h5>最近的影响</h5><ul>'+snippets.join('')+'</ul>':'<small>还没有直接影响这项心境的经历。</small>'}</div>`
}
function mindScale(values,e,ctx={}){
 const hidden=!ctx.demo&&hideFeelings();
 const tab=ctx.tab??0;
 const section=j=>{
  let parts='';
  for(let i=j*6;i<(j+1)*6;i++){
   const score=values[i],change=e?.delta[i]||0;
   const lbl=psycheKeys[i]+' '+(hidden?moodLevel(score):score+(change?'，变化 '+moodSigned(change):''));
   parts+=`<button type="button" class="mindCell" data-act="readMood" data-id="${i}" aria-label="${lbl}" aria-expanded="false" style="--tone:${psycheColors[i]}">
     <div><span>${psycheKeys[i]}</span>${!hidden&&change?`<small>${moodSigned(change)}</small>`:''}<b>${hidden?moodLevel(score):score}</b></div>
     ${hidden?'':`<div class="mindTrack"><i style="width:${score}%"></i></div>`}</button>`
  }
  const detail=values.slice(j*6,j*6+6).map((v,k)=>moodDetail(j*6+k,v,e?.delta[j*6+k],hidden,ctx)).join('');
  return `<div class="moodGroup" data-band="${j}" ${tab===3||tab===j?'':'hidden'}><h4>${moodBands[j]}</h4><div class="mindScale ${hidden?'numbersOff':''}">${parts}</div>${detail}</div>`
 };
 return `<div class="moodScale" data-tab="${tab}" ${ctx.demo?'data-story-demo':''}><div class="moodTabs" role="group" aria-label="心境分类">${moodBands.map((v,i)=>btn(v,'moodTab','','',String(i),'aria-pressed="'+(i===tab)+'"')).join('')}</div>
 ${[0,1,2].map(section).join('')}<div class="moodTip">${I('thought',15)} 点按心境，查看含义和最近的影响</div></div>`
}
function moodReset(panel){
 for(const el of $$('.moodInspect',panel))el.hidden=true;
 for(const el of $$('.mindCell',panel))el.setAttribute('aria-expanded','false')
}
actions.moodTab=(id,el)=>{
 const panel=el.closest('.moodScale');
 panel.dataset.tab=id;
 if(panel.hasAttribute('data-story-demo'))moodShowcase.tab=Number(id);
 for(const b of $$('.moodTabs button',panel))b.setAttribute('aria-pressed',String(b===el));
 for(const g of $$('.moodGroup',panel))g.hidden=id!=='3'&&g.dataset.band!==id;
 moodReset(panel)
};
actions.readMood=(id,el)=>{
 const panel=el.closest('.moodScale'),target=$('[data-detail="'+id+'"]',panel),open=target.hidden;
 moodReset(panel);
 target.hidden=!open;el.setAttribute('aria-expanded',String(open));
 if(open)target.scrollIntoView({block:'nearest',behavior:state.reduce?'instant':'smooth'})
};
// The example uses isolated character state. No synthetic event is written to
// a saved world. Each beat runs through the same role/trait rules as the room.
const moodShowcase={active:typeof location!=='undefined'&&location.hash==='#mood',tab:1,actor:0,beat:1,hours:0};
const moodStory=[
 {code:'vow',stamp:'3月17日 16:00',time:16,button:'许诺',title:'等第一颗星落下',
 body:'洛恩把两张观星票压在茶杯底下。“今晚九点，观测台见。我陪你听完那首歌。”',
 voice:['我要先把曲子写下来。万一听完就忘了，至少还有他能记住。','这一次，我要比她先到。']},
 {code:'missed',stamp:'3月17日 21:00',time:21,button:'失约',title:'空着的那把椅子',
 body:'钟响了九下。伊芙琳把旁边的椅子往里挪了挪，给人让路。直到最后一颗星落下，那张票也没用上。',
 voice:['他们问了我三次，这里有没有人。第三次，我还是说，有的。','等我赶到，门已经锁了。她怕我找不到路，连台阶旁的灯都没熄。']},
 {code:'mended',stamp:'3月18日 09:00',time:33,button:'补救',title:'在晨光里重新赴约',
 body:'第二天，洛恩带来了观测台的留声石。“昨晚我失约了，对不起。你要是还想听，我就在这儿。”',
 voice:['我把椅子推给他。歌可以重听，昨晚的事，我还是想问个明白。','她还肯给我留个位置。这一次，得先把她想问的话听完。']}
];
function moodTrial(actor,beat,hours){
 const c=nativeChars[actor],p=newInner(c);
 for(let n=0;n<=beat;n++){
  const scene=moodStory[n],l={...scene,a:nativeChars[1].id,b:nativeChars[0].id,stage:scene.code,kind:scene.code,arc:'pledge',tag:'bond'};
  const prev=recoverInner(p,l.time);
  const {after,feeling}=innerResponse(l,c.id,l.kind,p.traits,prev,p);
  p.history.push({id:c.id,l,after,feeling,delta:after.map((v,i)=>v-prev[i])});p.mind=after;p.at=l.time;
  if(n===0||n===2)p.lastContact=l.time
 }
 const latest=p.history.at(-1),values=recoverInner(p,p.at+hours);
 const change=hours?values.map((v,i)=>v-latest.after[i]):latest.delta;
 return {c,values,change,history:p.history,feeling:latest.feeling}
}
function moodShow(){
 const {actor,beat,hours,tab}=moodShowcase;
 const scene=moodStory[beat],demo=moodTrial(actor,beat,hours);
 document.body.classList.remove('hub');document.body.classList.add('moodShow');
 document.title='造梦纪 · 心境试演';
 $('#head').innerHTML=`<div class="top wrap"><div class="brand"><img src="art/mark.svg" alt=""><span>造梦纪<small>DREAMVERSE</small></span></div>${btn('进入我的世界','moodHome','planet','btn soft')}</div>`;
 const choose=(act,k,sel,body)=>`<button type="button" data-act="${act}" data-id="${k}" aria-pressed="${k===sel}">${body}</button>`;
 const cards=nativeChars.slice(0,2).map((c,i)=>choose('demoActor',i,actor,img(c.pic,'avatar','')+'<span>'+esc(c.name)+'</span>')).join('');
 const hoursAfter=hours?'假设接下来没有新互动，增减值与事发时比较。':'增减值为这一幕引起的变化。';
 $app.className='moodApp wrap';
 $app.innerHTML=`<div class="moodIntro"><h1>心境试演</h1><span>V3.7 · 心潮</span></div>
 <section class="moodStory" aria-label="星空观测台"><div class="moodChapter"><div class="moodSkyline">${I('spark',17)}星落群岛 · 星空观测台<i></i>星历 312 年 ${scene.stamp}</div>
 <h2>${scene.title}</h2><p>${scene.body}</p>
 <div class="moodTimeline" role="group" aria-label="剧情时刻">${moodStory.map((s,n)=>choose('demoScene',n,beat,'<i></i>'+s.button)).join('')}</div></div></section>
 <div class="moodDuo"><section class="moodVoice">
 <div class="moodCast" role="group" aria-label="选择角色">${cards}</div>
 <div class="moodPic"><img src="${art(demo.c.pic)}" alt="${demo.c.name}"><div><span>${demo.c.role}</span><h2>${demo.c.name}</h2></div></div>
 <div class="moodThought"><h3>${I('thought',17)}当时的心声<span>${demo.feeling}</span></h3><blockquote>“${scene.voice[actor]}”</blockquote></div></section>
 <section class="moodBoard"><div class="moodTitle"><h2>${demo.c.name}的心境</h2><div class="moodTime" role="group" aria-label="情绪恢复时间">${[0,6,24].map(k=>choose('demoHours',k,hours,k?k+' 小时后':'事发时')).join('')}</div></div>
 ${tideSummary(demo.values)}${mindScale(demo.values,{delta:demo.change},{history:demo.history,tab,demo:true})}
 <p class="moodNote">${hoursAfter}</p></section></div>
 <p class="moodFoot">试演使用示例人物和自然模式，结果不会写入你的世界。</p>`
}
for(const [action,key] of [['demoActor','actor'],['demoScene','beat'],['demoHours','hours']]){
 actions[action]=id=>{
  moodShowcase[key]=Number(id);
  if(key==='beat')moodShowcase.hours=0;
  moodShow();
  $('[data-act="'+action+'"][data-id="'+id+'"]')?.focus({preventScroll:true})
 }
}
actions.moodHome=()=>{moodShowcase.active=false;if(typeof location!=='undefined'&&location.hash==='#mood')history.replaceState({home:true},'',location.pathname+location.search);render();window.scrollTo(0,0)};
actions.moodDemo=()=>{if(page!=='home')return;modal.close();moodShowcase.active=true;moodShow();window.scrollTo(0,0)};
