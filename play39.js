'use strict';
Object.assign(paths,{
 send39:'<path d="m21 3-7.5 18-3-7.5L3 10.4 21 3Zm-10.5 10.5L21 3"/>',
 bubble39:'<path d="M21 11.5a9 8.5 0 0 1-12.6 7.8L3 21l1.5-5a9 8.5 0 1 1 16.5-4.5ZM8 11h.1m4 0h.1m4 0h.1" stroke-linecap="round"/>',
 pin39:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0"/><circle cx="12" cy="10" r="2.7"/>',
 bag39:'<path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M5 21a2 2 0 0 1-2-2V12c0-10 18-10 18 0v7a2 2 0 0 1-2 2H5Zm2 0v-6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6M9 9h6"/>'
});
const place39=(r,a)=>siteFor(r,a)?.name||(r.map?'在路上':r.sceneName||r.name);
const roomArt39=r=>r.map?art(journeyArt[r.map.theme]):r.venue==='own'?artSrc(w.cover):art(r.venue);
const localTime39=r=>lifeHours(worldMinutes(r));
const pair39=(l,a,b)=>l.a===a&&l.b===b||l.a===b&&l.b===a;
const personalArcs39=(r,a)=>arcLines(r).filter(q=>[q.origin.a,q.origin.b].includes(a)&&!finished(q));
function renderPlay39(){
 const s=session39,{room:r,me:a}=s;
 const peers=present39(r,a),mine=who(a),p=getPerson(r,a);
 if(!peers.includes(s.to))focus39(peers[0]||'');
 const b=s.to,other=who(b),here=place39(r,a),stamp=dateLabel(roomDay(r));
 const disabled=s.busy?'inert':'';
 document.body.classList.remove('hub','moodShow');
 document.title='造梦纪 · '+mine.name+'的视角';
 $('#head').innerHTML=`<div class="bar39"><div>${btn('退出扮演','exit39','back','return39')}<i></i><b>${esc(w.name)}</b></div>
 <div class="time39">${I(r.time%24<6||r.time%24>=18?'moon':'sun',17)}<span>${esc(stamp)}</span><strong>${localTime39(r)}</strong>${esc(r.weather)}</div>
 <div ${disabled}><button class="self39" data-act="choose39" aria-label="切换扮演角色">${ava(mine)}<span>${esc(mine.name)}</span>${I('swap',16)}</button></div></div>`;
 $app.className='play39';
 const n=mail39Count(r,a),waiting=pending39(r,a),til=p.to?spanMinutes(Math.max(0,p.eta-worldMinutes(r))):'';
 const scene=`<div class="scene39"><img src="${roomArt39(r)}" alt=""><div><h2>${I('pin39',19)}${esc(here)}</h2><small>${p.to?'前往 '+esc(lifePosition(r,p.to)?.name)+' · '+til:esc(stamp+' · '+r.weather)}</small></div></div>`;
 const nearby=`<div class="neighbors39"><div><small>身边的人</small><em>${peers.length}</em></div><div class="strip39">${peers.map(x=>`<button data-act="target39" data-id="${x}" aria-label="和${esc(getLabel(x))}交谈" aria-pressed="${x===b}">${ava(who(x))}<span>${esc(getLabel(x))}</span>${waiting?.b===x?'<i></i>':''}</button>`).join('')||'<small>暂时只有你一个人</small>'}</div></div>`;
 const rail=`<aside class="rail39" ${disabled}>${scene}
 <div class="personal39">${btn('身体状态','bodyOpen39','pulse39','',a)}${btn('我的心境','mood39','heart','') }${btn('背包','bag39','bag39','')}
 ${btn('记忆','recall39','book','')}${btn('计划','plans39','bookmark','') }${btn('地图','map39','roam','')}
 </div>
 <div class="clock39"><h4>${I('clock',16)}推进时间${btn('更多','time39','','link')}</h4>
 <div>${p.to?btn('抵达 · '+til,'arrive39','trail',''):''}${[10,30,60].map(t=>btn(t===60?'1 小时':t+' 分钟','wait39','','',t)).join('')}</div>
 </div></aside>`;
 const portrait=`<aside class="other39" ${disabled}><div class="portrait39">${other?ava(other,''):'<img src="'+roomArt39(r)+'" alt="">'}<div><h1>${esc(other?.name||here)}</h1><span>${esc(other?.role||'独处的时光')}</span></div></div>${nearby}</aside>`;
 const mode=`<div class="mode39">${btn('对话','novel39','bubble39','',0,'aria-pressed="'+!r.novel39+'"') }${btn('小说','novel39','book','',1,'aria-pressed="'+!!r.novel39+'"')}</div>`;
 const mainHead=`<div class="heading39" ${disabled}><div>${mode}</div>
 <button data-act="engine39" class="engine39">${I('spark',15)}${s.mode}${I('down',14)}</button>
 <button data-act="mail39Open" data-id="${a}" class="inbox39">${I('letter36',19)}通讯${n?'<i>'+n+'</i>':''}</button></div>`;
 const active=other&&s.farewell===b&&s.awayUntil>worldMinutes(r);
 const composer=other&&!active?compose39(s,r,a,b):`<div class="none39">${active?'刚互道再见。给彼此一点时间吧。':p.to?'你正走在去往'+esc(lifePosition(r,p.to)?.name)+'的路上。':'这里暂时没有可以交谈的人。'}<div>${p.to?btn('继续赶路','arrive39','trail','btn primary'):r.map?btn('前往别处','map39','roam','btn'):''}${btn('等半小时','wait39','clock','btn soft',30)}${btn('发消息','mail39Open','letter36','btn',a)}</div></div>`;
 const actions=`<div class="mobile39" ${disabled}>${btn('随身','pocket39','bag39','')}${btn(here,'map39','pin39','')}${btn('时间','time39','clock','')}</div>`;
 $app.innerHTML=`<img class="haze39" src="${roomArt39(r)}" alt=""><div class="frame39">${portrait}<section class="center39">${mainHead}<div id="flow39" class="flow39 ${r.novel39?'novel39':''}" role="log" aria-label="对话记录" aria-live="polite">${renderFlow39(r,s,a,b)}</div>${composer}${actions}</section>${rail}</div>`;
 const el=$('#flow39');el.scrollTop=el.scrollHeight;
 const draft=$('#say39');if(draft&&s.draft)sizeInput39(draft)
}
function renderFlow39(r,s,a,b){
 const list=mindOf(r,a).history.filter(({event:l})=>!l.mail39&&((l.rp39||l.arc)&&pair39(l,a,b)));
 const stamp=`<div class="stamp39">${I('diamond',9)}${esc(place39(r,a))}　${localTime39(r)}${I('diamond',9)}</div>`;
 if(!list.length){
  const last=b&&mindOf(r,a).history.findLast(({event:l})=>!l.mail39&&!l.sealed&&!l.kind&&pair39(l,a,b));
  return stamp+`<div class="start39">${I('spark',28)}<p>${!b?'四周安静下来。':esc(getLabel(b))+'就在你身边。'}${last?'你想起了上次的「'+esc(trim(last.event.title,30))+'」。':''}</p><small>${b?'选一句开场白，或写下自己的话。':'你可以查看记忆、回信或独自走走。'}</small></div>`
 }
 const bubble=(x,text)=>text?`<div class="bubble39 ${x===a?'mine':''}">${ava(who(x))}<div><b>${x===a?'你':esc(getLabel(x))}</b><p>${esc(text)}</p></div></div>`:'';
 const narration=text=>text?`<p class="narration39">${esc(text)}</p>`:'';
 let t=-1;
 return (s.limit<list.length?btn('查看更早的交谈','earlier39','clock','link older39'):'')+list.slice(-s.limit).map(row=>{
  const l=row.event,own=l.a===a,sep=t<0||worldMinutes(l)-t>=60||Math.floor(t/1440)!==roomDay(l);
  t=worldMinutes(l);
  const shown=sep?`<div class="stamp39">${I('diamond',8)}${esc(l.place)}　${esc(atMinute(t))}${I('diamond',8)}</div>`:'';
  if(l.arc)return shown+`<p class="pledge39">${I('bookmark',16)}${esc(l.title)} · ${esc(l.subject)}</p>`;
  const note=own&&l.letter39==='private'?`<div class="paper39"><strong>只有你读到了信</strong><p>${esc(voice39Letter)}</p></div>`:'';
  if(r.novel39)return shown+`<article class="prose39">${esc(l.body)}</article>`+note;
  const acts=[l.face39,l.tone39,l.volume39,l.action39].filter(Boolean).join(' · ');
  return shown+(l.rp39==='talk'?(l.say39?(acts?narration((own?'你':l.na)+' · '+acts):'')+bubble(l.a,l.say39):narration(l.playerLine39)):'')+
   narration(l.narrate39)+bubble(l.b,l.reply39)+note
 }).join('')
}
function compose39(s,r,a,b){
 if(s.busy)return `<div class="wait39"><span id="waitText39">正在等${esc(getLabel(b))}回答…</span>${btn('取消','cancelReply39','close','link')}</div>`;
 s.choices=getChoices39(r,a,b);
 const cues=['tone','face','volume','action','intent','plan'].map(k=>s.options[k]).filter(Boolean).join(' · ');
 const it=keepsakeById(r,s.options.item);
 const tip=s.tip||(pending39(r,a)?.b&&pending39(r,a).b!==b?getLabel(pending39(r,a).b)+'在等你的回应':'');
 return `<div class="compose39">
 ${tip?'<div class="tip39">'+I('diamond',10)+esc(tip)+'</div>':''}
 <div class="options39">${s.choices.map((c,i)=>btn(c.label||c.text||c.action,'suggestion39','',c.label?'decision39':'',i)).join('')}</div>
 ${cues?`<div class="cues39"><button data-act="cues39">${esc(trim(cues,44))}${it?' · '+esc(it.name):''}</button>${ib('清空动作','resetCues39','close')}</div>`:''}
 <div class="write39">${ib('设置表达方式','cues39','sliders')}<textarea id="say39" rows="1" maxlength="600" data-input="say39" aria-label="输入对白" placeholder="对${esc(trim(getLabel(b),9))}说点什么…">${esc(s.draft)}</textarea>${ib('发送对白','send39','send39','','go39')}</div>
 <div class="hint39"><button data-act="cues39">${I('plus',13)}动作与语气</button><span>每轮 10 分钟</span></div></div>`
}
actions.novel39=id=>{const r=activeRoom();r.novel39=id==='1';save();render()};
actions.earlier39=()=>{
 const el=$('#flow39'),before=el.scrollHeight;
 session39.limit+=32;render();const next=$('#flow39');next.scrollTop=next.scrollHeight-before
};
actions.pocket39=()=>{
 const r=activeRoom(),a=player39(r);
 show('随身',`<div class="worldtools">${btn('身体状态','bodyOpen39','pulse39','toolrow',a)}${btn('我的心境','mood39','heart','toolrow') }${btn('背包','bag39','bag39','toolrow') }${btn('个人记忆','recall39','book','toolrow') }${btn('我的计划','plans39','bookmark','toolrow') }${btn('地图','map39','roam','toolrow')}</div>`,'','compact')
};
actions.time39=()=>{
 const r=activeRoom();
 show('推进时间',`<p class="sub">${esc(yearScene(r))}　${localTime39(r)}<br>遇到邀约、来信或到期的约定时会暂停。</p><div class="actionRack39">${[10,30,60,180,720].map(n=>btn(spanMinutes(n),'wait39','clock','btn',n)).join('')}</div>`,'','compact')
};
actions.mood39=()=>{
 const r=activeRoom(),a=player39(r),p=psyche(r,a);
 show('我的心境',`<p class="sub">${esc(getLabel(a))}　·　${esc(atMinute(worldMinutes(r)))}</p>`+mindScale(p.mind,null,{history:p.history}),btn('身体状态','bodyOpen39','pulse39','btn',a),'medium')
};
actions.recall39=(n='')=>{
 const r=activeRoom(),a=player39(r),mind=mindOf(r,a),max=Number(n)||12;
 const items=mind.history.slice(-max).reverse().map(row=>{
  const v=personalVersion(row,a);
  return `<article class="entry"><div class="logmeta"><time>${esc(atMinute(worldMinutes(row.event)))}</time><span class="tag">${esc(v.mode)}</span></div><h4>${esc(v.title)}</h4><p>${esc(v.body)}</p></article>`
 }).join('');
 const c=who(a);
 show('我的记忆',`<div class="thread">${c.secret?'<details><summary>我自己的秘密</summary><p>'+esc(c.secret)+'</p></details>':''}${items||'<p class="sub">还没有留下记忆。</p>'}</div>`,(max<mind.history.length?btn('更早的记忆','recall39','down','btn',max+20):'')+btn('完成','close','check','btn primary'),'medium notebook')
};
actions.bag39=()=>{
 const r=activeRoom(),a=player39(r),b=session39.to;
 const mine=itemList(r).filter(x=>x.owner===a),near=itemList(r).filter(x=>!x.owner&&itemReady(r,x,a));
 const row=(x,own)=>`<article class="entry"><h4>${I('keepsake',16)} ${esc(x.name)}</h4><p>${esc(x.description||x.type)}${x.broken?' · 已损坏':''}</p>${own?(keepsakeDue(x)?'<small>这件物品需要归还，暂时无法赠送。</small>':b?btn('递给'+getLabel(b),'pass39','letter36','link',x.id):''):btn('拾取','pickItem39','plus','link',x.id)}</article>`;
 show('我的背包',`<div class="thread">${mine.map(x=>row(x,true)).join('')||'<p class="sub">你身上暂时没有物品。</p>'}${near.length?'<h3>身边的物品</h3>'+near.map(x=>row(x,false)).join(''):''}</div><p class="sub">递出时可以附一句话，只有对方收下才会改变持有人。</p>`,btn('完成','close','check','btn primary'),'medium')
};
actions.pickItem39=id=>{
 const r=activeRoom(),a=player39(r),x=keepsakeById(r,id);
 if(a&&x&&!x.owner&&itemReady(r,x,a)&&moveKeepsake(r,id,'pick',a)){save();render();actions.bag39()}
};
actions.pass39=id=>{
 const s=session39,x=keepsakeById(s.room,id);
 if(x?.owner!==s.me||keepsakeDue(x)||!partners39(s.room,s.me,s.to))return;
 s.options={item:id,action:'递出物品',intent:'赠礼'};modal.close();render()
};
actions.plans39=()=>{
 const r=activeRoom(),a=player39(r),lines=personalArcs39(r,a),c=who(a);
 show('我的计划',`<div class="thread">${c.goal?'<article class="entry"><h4>心愿</h4><p>'+esc(c.goal)+'</p></article>':''}
 ${lines.map(q=>{const o=q.origin,t=whenDue(o)-worldMinutes(r);return `<article class="entry"><h4>${esc(o.subject)}</h4><p>${esc(stageNames[stageOf(q)])}${o.b?' · '+esc(getLabel(o.a===a?o.b:o.a)):''}${o.deadline?' · '+esc(atMinute(whenDue(o))):''}</p>${t>0&&stageOf(q)==='vow'?btn('推进至约定','until39','clock','link',o.id):''}</article>`}).join('')||'<p class="sub">没有未完成的约定。</p>'}</div>`,btn('完成','close','check','btn primary'),'medium')
};
actions.until39=id=>{
 const r=activeRoom(),a=player39(r),q=personalArcs39(r,a).find(x=>x.origin.id===id);
 if(!q||stageOf(q)!=='vow')return;
 const time=whenDue(q.origin)-worldMinutes(r);
 if(time<=0)return;
 confirmDo('推进到约定时间？','将度过'+spanMinutes(time)+'。途中不暂停，邀约可能错过，来信会保留。',()=>{
  roleAdvance39(r,time,true);save();modal.close();render();actions.recall39()
 },'推进时间')
};
actions.map39=()=>{
 const r=activeRoom(),a=player39(r),p=getPerson(r,a);
 const row=x=>{
  const path=lifeRoute(r,a,x.id);
  return `<button class="dest39" data-act="travel39" data-id="${x.id}" ${path.error?'disabled':''}>${I('pin39',17)}<strong>${esc(x.name)}</strong><span>${p.at===x.id?'当前位置':path.error?esc(path.error):spanMinutes(path.eta-worldMinutes(r))+'　出发'}</span></button>`
 };
 show('所在地点',`<div class="scene39"><img src="${roomArt39(r)}" alt=""><div><h2>${esc(place39(r,a))}</h2><small>${esc(yearScene(r))}</small></div></div>
 ${!r.map?'<p class="sub">这是一个单场景空间，所有人都在这里。退出扮演后可在自由空间启用地图。</p>':p.to?'<p class="sub">前往 '+esc(lifePosition(r,p.to).name)+'，还有 '+spanMinutes(p.eta-worldMinutes(r))+'。</p>':`<p class="sub">选择目的地。只有抵达后才能看见谁在场。</p>${r.map.places.map(row).join('')}`}`,
 p.to?btn('继续赶路','arrive39','trail','btn primary'):btn('关闭地图','close','back'),'medium')
};
function leaveLink39(){
 if(typeof location!=='undefined'&&location.hash==='#play')history.replaceState({home:true},'',location.pathname+location.search)
}
actions.intro39=()=>{
 if(page!=='home')return;
 show('入梦 · 角色试演',`<div class="demo39"><img src="art/observatory.webp" alt=""><div><small>星落群岛　 /　 你是伊芙琳</small><h2>第九声之前</h2></div></div>
 <p class="prologue39">塔钟还差二十分钟才敲九下，洛恩却先一步推开了观星台的门。信封上的火漆还没凉，落款的日期是明天。</p>
 <p class="sub">让他陪你读，或自己拆信。问问他看见了什么，再决定要不要把信递过去。米娅还给你留了一条消息。</p>
 <p class="sub">开始后会新建独立的示例世界，保留原有存档。</p>`,btn('返回首页','cancelIntro39')+btn('扮演伊芙琳','demo39','moon','btn primary'),'medium')
};
actions.cancelIntro39=()=>{leaveLink39();modal.close()};
function demoWorld39(){
 const old=w;
 try{
  const o=w=seedBirthdays(structuredClone(seedWorld));o.id=uid();o.stories=[];o.openPage='space';o.name='第九声之前';o.desc='一封落款在明天的信，一只走慢一刻的怀表。';
  const cast=o.chars.map(c=>c.id);
  const r={id:uid(),name:'星空观测台',venue:'observatory',style:'自然发展',time:20,minute:40,cast,weather:'晴朗',bondPace:'自然',...socialSettings(),...heartOptions(),log:[],bonds:[],people:cast.map(id=>makePerson(id,20))};
  o.spaces=[r];o.spaceId=r.id;bodyBegin39(r);
  makeKeepsake(r,{name:'走慢一刻的怀表',type:'家族遗物',owner:'c0',description:'银制的表盖内侧，有人刻了一颗很小的星。',worth:'珍惜'});
  mail39Send(r,'c2','c0','伊芙琳，刚才有人往观星台送信。我把回程的船票留给你了，夜里风大，记得带件外套。');
  invite39(r,'c0','c1','信件');takeNode(r,'manual','拆信之前');return o
 }finally{w=old}
}
actions.demo39=()=>{
 if(page!=='home'||!modal.open)return;
 leaveLink39();
 const o=demoWorld39();if(whichWorld(o.id))return;
 if(state.worlds.some(x=>x.name===o.name))o.name=copyName(o.name,'试演');
 addWorld(o);switchWorld(o);startPlay39(activeRoom(),'c0')
};
