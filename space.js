'use strict';
const venues={
 observatory:{name:'星空观测台',spots:['黄铜星仪边','拱窗旁','书架后','露台上'],theme:'sky'},
 cafe:{name:'海边咖啡馆',spots:['靠窗的长桌','吧台旁','露台上','门口的木椅'],theme:'modern'},
 inn:{name:'听雨客栈',spots:['廊下','柜台旁','后院里','临窗的小桌'],theme:'eastern'},
 cyber:{name:'霓虹天台',spots:['围栏边','灯牌下','电梯口','蓄水池旁'],theme:'cyber'},
 own:{name:'自定义空间',spots:['入口边','角落里','中央','休息处']}
};
const styles={'温馨日常':[9,8,1,2,1,9],'自然发展':[4,4,3,4,3,4],'悬疑冒险':[1,2,7,9,3,1],'戏剧冲突':[2,3,6,4,9,2]};
const weatherTypes=['晴朗','小雨','浓雾','大风','落雪','雷暴'];
const tagList=['calm','bond','risk','mystery','conflict','care'];
const tags=['日常','羁绊','冒险','谜团','分歧','关怀'];
const interventions=['所有灯忽然熄灭，黑暗中传来一声呼救。','一封没有署名的信被塞进门缝，上面写着在场一人的秘密。','门口多了一个系着缎带的盒子，里面放着两张票。','一名陌生访客留下了一把钥匙，随后匆忙离开。','突然响起熟悉的旋律，原本忘记的约定又浮上心头。'];
let spaceSetup=null,clockTimer=null,speed=1,autoSteps=0,eventLimit=8,selectedDay='all';
const activeRoom=()=>w?.spaces?.find(r=>r.id===w.spaceId)||w?.spaces?.[0];
const simTime=(time,minute=0)=>atMinute(time*60+minute);
const maxMin=(n,min=0,max=100)=>Math.min(max,Math.max(n,min));
const getPerson=(r,id)=>r.people.find(p=>p.id===id);
function weighted(arr,score){
 const pairs=arr.map(i=>[i,Math.max(.01,score(i))]);
 let n=Math.random()*pairs.reduce((total,x)=>total+x[1],0);
 for(const [i,v] of pairs){n-=v;if(n<=0)return i}
 return arr[0]
}
function buildSetup(r){
 let venue=r?.venue||Object.keys(venues).find(k=>venues[k].theme===w.theme)||'own';
 return {bodyOn:r?.bodyOn!==false,...socialSettings(r),...heartOptions(r),id:r?.id||'',name:r?.name||venues[venue].name,cast:r?[...r.cast]:w.chars.slice(0,5).map(c=>c.id),bondPace:r?.bondPace||'自然',style:r?.style||'自然发展',weather:r?.weather||'晴朗',venue}
}
function resetSpaceView(){spaceSetup=null;eventLimit=8;selectedDay='all';speed=1;footView='';resetFootFilters()}
function makePerson(id,time){return {id,energy:85,mood:'平静',last:time-4}}
function startRoom(form){
 let r=w.spaces?.find(room=>room.id===form.id);
 if(!r){
  r={id:uid(),time:8,people:[],bonds:[],log:[]};
  (w.spaces||(w.spaces=[])).unshift(r)
 }
 if(r.name!==form.name)delete r.sceneName;
 applyHeartOptions(r,form);
 Object.assign(r,socialSettings({...r,...form}));
 Object.assign(r,{name:form.name,cast:[...form.cast],venue:form.venue,weather:form.weather,style:form.style,bondPace:form.bondPace||"自然"});
 for(let id of r.cast)if(!getPerson(r,id))r.people.push(makePerson(id,r.time));
 bodyBegin39(r,form);
 w.spaceId=r.id;
 if(form.template&&!r.map)r.map=makeAtlas(form.template,r.name);
 if(r.map)ensureLife(r);
 syncLineCast(r);
 seasonDawn(r);
 if(!r.log.length){
  if(r.map){clocking.add(r);try{stepRoom(r)}finally{clocking.delete(r)}}
  else stepRoom(r)
 }
 return r
}
function trustOf(r,a,b){
 if(initialEdge(a,b)?.fixedTie||bondLimits(a,b).has('trust'))return maxMin(initialEdge(a,b)?.trust??50);
 const edge=r.bonds.find(e=>e.a===a&&e.b===b);
 return edge?.trust??w.rels.find(e=>e.a===a&&e.b===b)?.trust??50
}
function setTrust(r,a,b,n){
 if(initialEdge(a,b)?.fixedTie)return;
 let e=r.bonds.find(k=>k.a===a&&k.b===b);
 if(!e){e={a,b};r.bonds.push(e)}
 e.trust=maxMin(n)
}
function stepRoom(r,manual=null,group=null){
 if(r.map&&!group&&!clocking.has(r)){
  const result=runMinutes(r,60,{manual});
  return result.count?r.log[0]:undefined
 }
 const members=group||(r.map?availableCast(r,manual):r.cast);
 const cast=members.map(who).filter(Boolean).map(c=>({...c,traits:psyche(r,c.id).traits}));
 if(cast.length<2)return;
 if(!manual&&!r.map&&!clocking.has(r)){const continuation=scheduledPlan(r)||scheduleMemory(r);if(continuation){settleTogether(r);return continuation}}
 if(!clocking.has(r))spendEncounter(r,[...members,manual?.hearer]);
 if(!manual&&r.activity==='quiet'&&r.log.length&&Math.random()<.33){
  for(const id of members){const p=getPerson(r,id);if(p)p.energy=maxMin(p.energy+5)}
  if(!clocking.has(r))settleTogether(r);
  return
 }
 if(!manual){const multi=collectiveScene(r,members);if(multi){if(!clocking.has(r))settleTogether(r);return multi}}
 const night=r.time%24<6||r.time%24>=22;
 for(let p of r.people)if(p.id!==player39(r))p.energy=maxMin(p.energy+(night?12:4));
 const actorWeight=c=>{
   let p=getPerson(r,c.id),wait=maxMin(r.time-p.last,1,12);
   return bodyWeight39(r,c.id)*mindWillingness(psyche(r,c.id))*(p.energy+15)*(65+c.traits[0])*wait*(wait===1?.25:1)
 };
 const a=cast.find(c=>c.id===manual?.a)||weighted(cast.filter(c=>c.id!==manual?.b),actorWeight);
 const others=cast.filter(c=>c!==a);
 const b=others.find(c=>c.id===manual?.b)||weighted(others,c=>actorWeight(c)*socialWeight(r,a.id,c.id)*encounterWeight(r,a.id,c.id)*(seekRepair(psyche(r,a.id),c.id)?2.5:1));
 const pa=getPerson(r,a.id),pb=getPerson(r,b.id);
 const venueSite=siteFor(r,a.id);
 let theme=r.map?({fantasy:'sky',east:'eastern',palace:'eastern',island:'modern',campus:'modern',city:'modern',future:'cyber'}[r.map.theme]||'any'):venues[r.venue].theme||w.theme,prev=r.log.slice(0,27);
 let pool=scenarios.filter(x=>(x.place==='any'||x.place===theme)&&!prev.some(e=>e.title===x.title));
 if(!pool.length)pool=scenarios.filter(x=>(x.place==='any'||x.place===theme)&&!prev.slice(0,5).some(l=>l.title===x.title));
 if(!pool.length)pool=scenarios.filter(x=>x.place==='any');
 const adventure=/冒险|大胆|冲动|热情/.test(a.personality)||a.traits[2]>70;
 const gentle=/温柔|细腻|耐心|善良|体贴/.test(a.personality)||a.traits[1]<28;
 const tense=['大风','雷暴','浓雾'].includes(r.weather);
 const base=trustOf(r,a.id,b.id),otherTrust=trustOf(r,b.id,a.id);
 const fa=feelings(r,a.id,b.id),fb=feelings(r,b.id,a.id);
 const mindA=psyche(r,a.id),mindB=psyche(r,b.id);
 const scenario=(!manual&&(tieProposal(r,a,b,fa,fb,prev)||impulseScene(r,a,b,prev,mindA,fa)||heartScene(r,a,b,prev)||localScene(venueSite,prev,r)))||weighted(pool,s=>{
  let n=styles[r.style][tagList.indexOf(s.tag)];
  if(s.place===theme)n*=4;
  if(r.drama==='calm')n*=['risk','conflict','mystery'].includes(s.tag)?.4:1.4;
  if(r.drama==='intense')n*=['risk','conflict','mystery'].includes(s.tag)?1.95:.78;
  if(prev.slice(0,8).some(l=>l.tag===s.tag&&[l.a,l.b].includes(a.id)&&[l.a,l.b].includes(b.id)))n*=.18;
  if(s.tag==='care')n*=.5+(a.traits[6]+a.traits[10])/170;
  if(s.tag==='risk')n*=.5+mindA.mind[4]/92;
  if(s.tag==='bond')n*=.5+mindA.mind[3]/52+a.traits[8]/180;
  if(s.tag==='conflict')n*=.52+mindA.mind[1]/80+(a.traits[9]+a.traits[11])/320;
  if(s.tag==='risk'&&(adventure||tense))n*=2;
  if(s.tag==='conflict'&&(base<40||fa.hate>=35||fa.envy>=15))n*=2;
  if(s.tag==='care'&&fa.need>35)n*=1.5;
  if(s.tag==='bond'&&fa.close>40)n*=1.4;
  if(s.tag==='mystery'&&(night||tense))n*=2.5;
  if(s.tag==='care'&&(gentle||pb.energy<=50))n*=3;
  if(s.tag==='bond'&&base>70)n*=1.8;
  if(s.tag==='calm'&&(pa.energy<55||night))n*=2;
  return n
 });
 const tag=manual?.tag||scenario.tag;
 let moodEffect=(['戒备','不悦'].includes(pa.mood)?-6:0)+(['安心','愉快'].includes(pb.mood)?6:0);
 let chance=maxMin(socialBias(r,b.id,a.id)+tideChance(r,a.id,b.id,tag)+(base+otherTrust)/2+8+(mindResponse(mindA,tag)+mindResponse(mindB,tag))/2+moodEffect+bondChance(fa,fb)+planImpulse(r,a.id,b.id)+(gentle?6:0)-(tag==='conflict'?22:0)+(tag==='care'?19:0)-(tense?5:0)+(r.style==='温馨日常'?14:0),8,96);
 const warm=Math.random()*100<chance;
 const spot=venueSite?venueSite.name:scenario.title==='午夜配送单'?(r.sceneName||r.name):pick(venues[r.venue].spots);
 const sub=s=>s.replace(/\{(A|B|R)\}/g,(_,k)=>({A:a.name,B:b.name,R:spot})[k]);
 let summary=sub(templateSpeech(scenario.start,a,b,tag)),ending=sub(templateSpeech(warm?scenario.warm:scenario.cold,a,b,tag)),title=scenario.title;
 if(manual){
  title=trim(clean(manual.text.split(/[，。！？\n]/)[0])||'突发事件',18);
  summary=manual.text;
  const response={
   risk:['“先别慌，我去看看。”','“把路让开，先看清四周再动。”','“你留在这里。我数到三，一起走。”'],
   care:['“是特地准备的吗？”','“有人惦记这件事，还挺好的。”','“过来吧，给你留了位置。”'],
   conflict:['“好啊，那就说清楚。”','“等一下。是谁先提起这件事的？”','“你想问我什么，直说吧。”'],
   mystery:['“赶紧找找，还来得及。”','“这里动过手脚。再看一眼。”','“别出声，听见了吗？”'],
   bond:['“你也记起来了？”','“我想先听你说。”','“真巧，我们想到了一起。”'],
   calm:['“要不要一起试试？”','“等我想一下。”','“先从最简单的开始吧。”']
  }[tag];
  ending=nameTurn(a)+'。'+weaveSpeech(a,b,tag,response[adventure?0:a.traits[1]>65?1:2])+'\n\n'+nameTurn(b)+'。'+weaveSpeech(b,a,warm?tag:'conflict',warm?
   pick(['“好，我信你。”'+b.name+'走到'+a.name+'身旁，把接下来的事揽了一半。','“既然都在这里了，总不能让你一个人操心。”两个人低声商量了好一会儿。']):
   pick(['“等你把瞒着我的事也说出来，再谈吧。”两人间又隔开了半步。','“你是早就知道了，还是刚刚才发现？”'+a.name+'的迟疑让气氛有些尴尬。']))
 }
 let bystander;
 if(!manual&&!scenario.pairStep&&!scenario.motive&&!scenario.impulse&&cast.length>=3&&Math.random()<.32){
  bystander=weighted(cast.filter(c=>c!==a&&c!==b),actorWeight);
  const pc=getPerson(r,bystander.id);
  pc.mood=warm?'愉快':'疑惑';pc.last=r.time;pc.energy=maxMin(pc.energy-3);
  const comment={
   calm:['“原来你们两个躲在这儿。”','“听着挺热闹的，算我一个？”'],
   bond:['“我好像来得不太是时候。”','“好了，我保证不告诉别人。”'],
   mystery:['“等等，你们听到刚才那声响了吗？”','“这一段我想再听一遍，从头说。”'],
   risk:['“先别走动，让我看看有没有受伤。”','“下回遇上这种事，记得先叫我。”'],
   conflict:['“每人说一句。谁也不许打断谁。”','“你俩一直这么说话吗？”'],
   care:['“还有什么要帮忙的吗？”','“剩下的事我来吧。”']
  };
  ending+='\n\n'+nameTurn(bystander)+'。'+weaveSpeech(bystander,a,tag,pick(comment[tag]))
 }
 let delta=(warm?1:-1)*(1+Math.floor(Math.random()*4)+(tag==='risk'||tag==='conflict'?2:0));
 let trust=trustAfter(r,a.id,b.id,delta,tag==='risk'||tag==='conflict');delta=trust-base;setTrust(r,a.id,b.id,trust);
 pa.last=pb.last=r.time;
 const mood=warm?['愉快','亲近','振奋','好奇','释然','安心']:['尴尬','迟疑','紧张','戒备','不悦','失落'];
 pa.mood=mood[tagList.indexOf(tag)];pb.mood=warm?pick(['愉快','安心','好奇']):pick(['疑惑','失落','戒备']);
 pa.energy=maxMin(pa.energy-(tag==='risk'?16:9));pb.energy=maxMin(pb.energy-7);
 const l={id:uid(),time:r.time,title,summary,body:summary+'\n\n'+ending,tag,weather:r.weather,a:a.id,b:b.id,na:a.name,nb:b.name,delta,trust,manual:!!manual,place:r.name,outcome:warm?'warm':'cold',moodA:pa.mood,moodB:pb.mood};
 if(scenario.pairStep){l.pairStep=warm?'together':'pause';l.sealed=true;l.fact=l.body}
 if(scenario.impulse){l.impulse=scenario.impulse;l.fact=endMark(summary);if(tideTags[l.impulse]){l.sealed=true;l.fact=l.body}}
 if(scenario.motive){l.motive=scenario.motive;l.fact=sub(warm?scenario.warmFact:scenario.coldFact)}
 if(manual?.visibility==='all')l.crowd=members.join(',');
 if(manual?.spill&&manual.visibility==='spill'){l.spill=manual.spill;if(manual.hearer)l.ear=manual.hearer;}
 if(manual?.visibility==='sealed')l.sealed=true;
 if(manual?.alternative&&!l.sealed&&!l.crowd)l.alternative=manual.alternative;
 if(bystander){l.c=bystander.id;l.nc=bystander.name;l.moodC=getPerson(r,l.c).mood}
 recordEncounter(r,l);if(manual)settleTogether(r);return l
}
function pauseClock(update=true){
 clearInterval(clockTimer);clockTimer=null;autoSteps=0;
 if(update&&page==='space'&&$('#simControls')&&activeRoom()){
 $('#simControls').innerHTML=controlButtons(activeRoom());
 if($('.roomclock p'))$('.roomclock p').textContent='时间已暂停　·　'+activeRoom().cast.length+' 人在场'
 }
}
function moveTime(n,manual=null){return advanceClock(n*60,{manual})}
function runClock(){
 clearInterval(clockTimer);
 const id=activeRoom()?.id;
 if(!id||activeRoom().cast.length<2)return;
 clockTimer=setInterval(()=>{
 if(document.hidden||page!=='space'||modal.open||confirmBox.open||activeRoom()?.id!==id||spaceSetup)return pauseClock();
 advanceClock(60,{auto:true});if(!clockTimer)return;
 if(++autoSteps>=24){pauseClock();toast('已自动推进 24 小时，暂停等待查看')}
 },6000/speed);
 $('#simControls').innerHTML=controlButtons(activeRoom())
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseClock()});
window.addEventListener('pagehide',()=>pauseClock(false));
function roomConfig(){
 const f=spaceSetup;
 const has=w.spaces?.length;
 const available=w.chars;
 return innerTitle(f.id?'调整空间':has?'新建空间':'自由空间',has?btn('取消','cancelSpace','','btn'):'')+`
 <div class="panel setup">${spaceModeForm(f)}<div class="venuegrid" ${f.template?'hidden':''}>${Object.entries(venues).map(([k,v])=>
 `<button class="venue ${f.venue===k?'chosen':''}" data-act="venue" data-id="${k}" aria-pressed="${f.venue===k}">
 <img src="${k==='own'?artSrc(w.cover):art(k)}" alt=""><span>${v.name}</span>${f.venue===k?I('check',16):''}</button>`).join('')}</div>
 <div class="settinggrid bondgrid">
 ${field('空间名称','name',f,'填写房间或地点名称',0,36,'data-input="roomName"')}
 <label class="field">剧情倾向<select data-change="roomStyle">${opts(Object.keys(styles),f.style)}</select></label>
 <label class="field">天气<select data-change="roomWeather">${opts(weatherTypes,f.weather)}</select></label>${paceField(f.bondPace,"roomPace")}</div>
 ${heartSetupField(f)}${socialPanel(f)}${bodyPanel39(f)}
 <div class="formbar"><h3>参与角色 <span class="count">${f.cast.length}</span></h3>
 <div class="row">${available.length>=2?btn(available.length===f.cast.length?'清空':'全选','allRoom','','link'):''}${btn('创建角色','editChar','plus','link')}</div></div>
 ${available.length?`<div class="roomactors">${available.map(c=>`<button class="member ${f.cast.includes(c.id)?'chosen':''}" data-act="roomActor" data-id="${c.id}" aria-pressed="${f.cast.includes(c.id)}">${ava(c)}<div><b>${esc(c.name)}</b><span>${esc(c.role||'角色')}</span></div>${f.cast.includes(c.id)?I('check',16):''}</button>`).join('')}</div>`:''}
 <div class="setupfooter"><p>至少选择两位角色。每个空间单独保存角色的记忆、情绪与羁绊。</p>${btn(f.id?'保存调整':'开始模拟','startSim',f.id?'check':'run','btn primary','',''+(f.cast.length<2?'disabled':''))}</div></div>`
}
function controlButtons(r){return journeyControls(r)}
function roomLog(r){return footLog(r)}
function spacePage(){
 const r=activeRoom();
 if(!r||spaceSetup){if(!spaceSetup)spaceSetup=defaultSpace();return roomConfig()}
 const view=currentFootView(r);
 const header=journeyHeader(r,view);
 if(view==='map')return header+atlasView(r);
 if(view==='follow')return header+footFollow(r);
 return header+`<div class="simlayout">${roomLog(r)}
 <div class="panel roster"><div class="rosterhead"><h3>${isAuthor()?'角色心声':'此刻在场'}</h3>${isAuthor()?btn("实时关系","roomNetwork","net","link"):btn("观察中","viewMode","eye","link")}</div>${r.cast.map(who).filter(Boolean).map(c=>{
 let p=psyche(r,c.id),mind=mindOf(r,c.id);
 const expr=currentExpression(r,p),desc=isAuthor()?mind.known.size+' 件往事 · '+p.history.length+' 则心声':'查看公开互动';
 return `<button class="rosterperson" data-act="participant" data-id="${c.id}">${ava(c)}<div><b>${esc(c.name)}</b><span>${desc}</span></div><em>${esc(expr)}</em></button>`
 }).join('')}<p class="sub">${isAuthor()?'点头像查看心境、心结和情绪回顾。':'这里只看得见角色的言行。'}离开空间或运行 24 小时后自动暂停。</p></div></div>`
}
actions.venue=k=>{const f=spaceSetup;if(f.name===venues[f.venue].name||!f.id&&f.name===suggestedName(venues[f.venue].name)||!f.name)f.name=k==='own'?'':suggestedName(venues[k].name);f.venue=k;render()};
inputs.roomName=el=>spaceSetup.name=el.value;
changes.roomPace=el=>spaceSetup.bondPace=el.value;
changes.roomStyle=el=>spaceSetup.style=el.value;
changes.roomWeather=el=>spaceSetup.weather=el.value;
actions.roomActor=id=>{const f=spaceSetup;f.cast=f.cast.includes(id)?f.cast.filter(cid=>cid!==id):[...f.cast,id];render()};
actions.allRoom=()=>{let f=spaceSetup;f.cast=f.cast.length===w.chars.length?[]:w.chars.map(c=>c.id);render()};
actions.startSim=()=>{
 let f=spaceSetup;if(!f?.name.trim()){toast('请填写空间名称');return}
 f.name=f.name.trim();if(f.cast.length<2)return toast('至少选择两位角色');
 if(w.spaces?.some(r=>r.id!==f.id&&r.name===f.name))return toast('空间已存在，请使用其他名称');
 startRoom(f);save();resetSpaceView();render();window.scrollTo(0,0);toast(f.id?'已保存空间':f.template?'地图已展开，推进时间查看角色行踪':'已触发第一场互动')
};
actions.cancelSpace=()=>{spaceSetup=null;render()};
actions.setupRoom=id=>{
 pauseClock(false);modal.close();let r=w.spaces?.find(v=>v.id===id);spaceSetup=r?{...buildSetup(r),template:r.map?.theme||''}:defaultSpace();
 if(!r&&w.spaces?.some(v=>v.name===spaceSetup.name))spaceSetup.name+=' '+(w.spaces.length+1);
 render();window.scrollTo(0,0)
};
actions.rooms=()=>show('空间列表',w.spaces.map(r=>`<div class="worldrow">
 <button class="worldpick" data-act="openRoom" data-id="${r.id}"><img src="${r.venue==='own'?artSrc(w.cover):art(r.venue)}" alt="">
 <div><b>${esc(r.name)}</b><small>${simTime(r.time,r.minute)} · ${r.cast.length} 人</small></div>${activeRoom()===r?I('check'):''}</button>
 ${ib('删除空间','deleteRoom','trash',r.id)}</div>`).join(''),btn('新建空间','setupRoom','plus','btn primary'));
actions.openRoom=id=>{w.spaceId=id;modal.close();save();resetSpaceView();render()};
actions.deleteRoom=id=>confirmDo('删除这个空间？','移除这次模拟的所有记录，收入故事集的文章会保留。',()=>{
 w.spaces=w.spaces.filter(r=>r.id!==id);if(id===w.spaceId)w.spaceId=w.spaces[0]?.id||'';save();resetSpaceView();modal.close();render()
});
actions.run=()=>{const r=activeRoom();if(shouldDecide(r))return showDecision(r,waitingLine(r));if(clockTimer)pauseClock();else runClock();render()};
actions.simSpeed=()=>{speed=speed===1?2:speed===2?3:1;if(clockTimer)runClock();render()};
actions.tick=n=>actions.walkTime(Number(n)*60);
changes.logDay=el=>{pauseClock(false);selectedDay=el.value;eventLimit=8;render()};
actions.moreEvents=()=>{pauseClock(false);eventLimit+=12;render()};
actions.intervene=()=>{
 if(activeRoom()?.map)return mapIntervention(activeRoom());
 if(!isAuthor())return publicIntervention();
 const r=activeRoom(),options='<option value="">随机</option>'+r.cast.map(id=>'<option value="'+id+'">'+esc(who(id).name)+'</option>').join('');
 show('投放事件',`<form id="editor">
 <div class="formbar eventType"><b>普通事件</b>${btn('托付秘密','confide','lock','link')}</div>
 <div class="two"><label class="field">发起角色<select name="a">${options}</select></label><label class="field">互动对象<select name="b">${options}</select></label></div>
 <div class="two"><label class="field">事件类型<select name="tag">${tagList.map((k,i)=>'<option value="'+k+'">'+tags[i]+'</option>').join('')}</select></label><label class="field">天气<select name="weather">${opts(weatherTypes,r.weather)}</select></label></div>
 <label class="field">谁会知道？<select name="visibility" data-change="visibility"><option value="pair">两人亲历 · 之后可以转述</option><option value="all">全员在场 · 当时所有人都知道</option><option value="sealed">仅限两人 · 约定保密</option></select></label>
 <div class="formbar"><label for="incidentInput">发生了什么？</label>${btn('随机灵感','eventIdea','dice','link')}</div>
 <textarea name="text" id="incidentInput" placeholder="例如，一封没有署名的信被塞进门缝。" rows="3" maxlength="500" required></textarea>
 <div id="falseVersion">${field('别人可能听成什么？（可选）','alternative',{},'例如，有人在门口留下了一封告白信。',2,240)}</div></form>`,btn('取消','close')+btn('投放并推进 1 小时','triggerEvent','wand','btn primary'))
};
actions.eventIdea=()=>{let i=Math.floor(Math.random()*interventions.length);$('[name=text]',modal).value=interventions[i];$('[name=tag]',modal).value=['risk','mystery','care','mystery','bond'][i]};
actions.triggerEvent=()=>{
 let f=formVals();if(!f)return;if(f.a&&f.a===f.b)return toast('请指定两位不同的角色');if(!f.text)return toast('请填写事件');
 if(activeRoom().map&&!checkMapEvent(activeRoom(),f))return;
 activeRoom().weather=f.weather;modal.close();moveTime(1,f);if(activeRoom().map&&isAuthor())setFootView('log');toast('已触发事件')
};
const eventById=id=>activeRoom().log.find(l=>l.id===id);
actions.copyEvent=id=>{const l=eventById(id);copyText(l.title+'\n'+l.place+' · '+simTime(l.time,l.minute)+'\n\n'+l.body)};
actions.saveEvent=id=>{
 pauseClock(false);const l=eventById(id);
 if(!l||w.stories.some(s=>s.id===l.storyId))return;
 const story={id:uid(),storyDay:roomDay(l),spaceId:activeRoom().id,originId:l.ref||l.id,sourceEvent:l.id,lineId:l.lineId||"",title:l.title,names:l.ensemble?ensembleNames(l):[l.na,l.nb,l.nc].filter(Boolean),cast:l.ensemble?ensembleIds(l):[l.a,l.b,l.c].filter(Boolean),event:l.summary,body:l.place+' · '+simTime(l.time,l.minute)+' · '+l.weather+'\n\n'+l.body,canon:false,mood:'自由空间',engine:'自由空间',time:Date.now(),fav:false};
 l.storyId=story.id;w.stories.unshift(story);save();render();toast('已存入故事集 · 番外')
};
