'use strict';
// Calendar events run at the current clock, including accelerated simulation.
// Only explicit meetings change memory. A travel plan is not a meeting.
const celebrationTimes=[10,13,16,19,21];
function validFeastRoom(r,id){
 if(!['autoWeather','seasonal'].every(k=>!(k in r)||typeof r[k]==='boolean')||
  'climateDay' in r&&(!Number.isSafeInteger(r.climateDay)||r.climateDay<0))return false;
 return Array.isArray(r.log)&&r.log.every(l=>l&&typeof l==='object'&&(
  !('yearKind' in l)&&!('yearKey' in l)||
  ['birthday','early','anniversary','festival','invite'].includes(l.yearKind)&&id(l.yearKey)&&
  typeof l.fact==='string'&&id(l.a)&&id(l.b)&&l.a!==l.b&&
  (!['early','birthday'].includes(l.yearKind)||l.yearKey===l.b)&&
  (l.yearKind==='festival'||l.manual===true&&l.sealed===true&&!l.c&&!l.crowd&&!l.ear)))
}
function seasonDawn(r){
 const day=roomDay(r);
 if(!r.autoWeather||r.climateDay===day)return;
 r.climateDay=day;
 const d=dateAt(day),labels=worldCal().seasons;
 // Respect custom wet, dry and cold seasons. Unknown cycles use a mild mix.
 const rows=[
  [47,34,10,7,0,2],[55,18,4,9,0,14],[60,12,12,15,0,1],[40,7,13,9,31,0],[55,17,10,10,5,3]
 ];
 const named=[/春|雨季|湿季/,/夏|炎|热/,/秋|旱|干季/,/冬|寒|冰|霜|雪/].findIndex(re=>re.test(d.season));
 const index=r.seasonal===false?4:named>=0?named:labels.length===4?d.seasonIndex:4;
 const weights=rows[index],choices=weatherTypes.filter((_,i)=>weights[i]);
 r.weather=weighted(choices,v=>weights[weatherTypes.indexOf(v)]*(v===r.weather&&v!=='雷暴'?1.18:1))
}
function seasonWalk(r,n){
 return r.seasonal!==false&&r.weather==='落雪'?n+Math.ceil(n/30)*10:n
}
function seasonHabit(r,c){
 if(r.seasonal===false)return;
 const likes=(c.lifeHobby||'')+'、'+(c.lifeLike||'');
 if(r.weather==='落雪'&&/雪/.test(likes))return {outdoor:5,why:'难得下雪，想出门看看雪景。'};
 if(r.weather==='小雨'&&/雨/.test(likes))return {outdoor:3,why:'喜欢听雨声，想去外面走一段。'};
 if(['小雨','雷暴','大风','落雪','浓雾'].includes(r.weather))return {outdoor:r.weather==='雷暴' ? .06 : .28,why:'外面'+({小雨:'下着小雨',雷暴:'雷声阵阵',大风:'风太大',落雪:'在下雪',浓雾:'雾太浓'})[r.weather]+'，想找个遮蔽处。'};
 const season=dateAt(roomDay(r)).season;
 if(/冬|寒|冰|雪/.test(season))return {outdoor:.55,why:'天气转冷，想找个暖和的角落。'};
 if(/夏|炎|热/.test(season)&&r.time%24>=11&&r.time%24<16)return {outdoor:.45,why:'午后日头正盛，想找个地方乘凉。'};
 if(/春|秋/.test(season))return {outdoor:2,why:r.time%24>=18?'晚风正好，想出去走走。':'天气正好，想出去走走。'}
}
// A day's candidate dates are shared by route planning and the hourly clock.
// Plans stay outside the save. Access and co-presence are rechecked on arrival.
const feastPlans=new WeakMap();
function feastDay(r){
 const day=roomDay(r),calendar=worldCal(),cache=feastPlans.get(r);
 const cast=r.cast.map(who).filter(Boolean);
 const signature=cast.map(c=>[c.id,c.birthMonth,c.birthDay,c.birthPrivacy,c.birthList,c.birthErrors].join(':')).join('/');
 if(cache&&cache.day===day&&cache.calendar===calendar&&cache.signature===signature&&cache.log===r.log)return cache;
 const birthdays=birthdaysOn(r,day),today=festivalsOn(day),eve=festivalsOn(day+1).filter(f=>!today.some(t=>t.id===f.id));
 const wishes=[];
 for(const owner of cast){
  if(!birthdays.includes(owner)&&!owner.birthErrors)continue;
  for(const visitor of cast){
   if(visitor===owner)continue;
   const belief=birthdayBelief(r,owner.id,visitor.id,day);
   if(belief)wishes.push({a:visitor.id,b:owner.id,belief})
  }
 }
 const anniversaries=anniversariesOn(r,day).filter(o=>o.b&&o.a!==o.b&&r.cast.includes(o.a)&&r.cast.includes(o.b));
 const data={day,calendar,signature,log:r.log,today,eve,birthdays,wishes,anniversaries};
 feastPlans.set(r,data);return data
}
function feastRecent(r,kind,key,a,days=0){
 const start=(roomDay(r)-days)*24;
 for(const l of r.log){
  if(l.time<start)break;
  if(l.yearKind===kind&&l.yearKey===key&&(!a||l.a===a))return l
 }
}
function feastVenue(r,festival){
 if(!r.map)return null;
 const places=r.map.places;
 return places.find(p=>p.name===festival.place)||places[0]
}
function feastRefuses(r,a,b){
 const f=feelings(r,a,b);
 return who(a).lifeAvoid===b||f.hate>=64||f.trust<18
}
function feastRoutine(r,p,c,phase,options){
 if(phase==='sleep')return;
 const now=worldMinutes(r)%1440,slot=celebrationTimes.find(h=>h*60>=now);
 if(!slot||slot*60-now>80)return;
 const {today,eve,birthdays,wishes,anniversaries}=feastDay(r);
 if(!birthdays.length&&!today.length&&!eve.length&&!wishes.length&&!anniversaries.length)return;
 const ok=q=>q&&options.includes(q)&&!lifeMatch(q,c.lifeShun);
 const hub=r.map.places[0],stay=slot*60-now+20;
 const plan=(place,activity,why)=>({place,activity,why,stay});
 if(slot===13||slot===19){
  // Use a customary public dining place. A guest cannot see the person's
  // whereabouts, and the person celebrating doesn't know who might show up.
  const present=wishes.find(v=>v.a===p.id&&!feastRecent(r,v.belief==='right'?'birthday':'early',v.b,v.a)&&!feastRefuses(r,v.a,v.b));
  const self=birthdays.includes(c);
  if(present||self){
   const table=options.find(q=>q.type==='餐饮'&&ok(q)&&!q.allowed)||hub;
   if(ok(table)&&!(self&&/安静|独自/.test(c.lifeFood)))return self?
    plan(table,'用餐','今天是自己的生日，想好好吃顿饭。'):
    plan(table,'等候熟人','记得今天是'+getLabel(present.b)+'的生日，想趁饭点找机会送上祝福。')
  }
 }
 if([16,19,21].includes(slot)){
  const o=anniversaries.find(v=>[v.a,v.b].includes(p.id)&&!feastRecent(r,'anniversary',v.id)&&!feastRefuses(r,p.id,v.a===p.id?v.b:v.a));
  if(o){
   const dest=r.map.places.find(q=>q.name===o.place)||hub;
   if(ok(dest))return plan(dest,'重访旧地','想起了「'+o.name+'」，想在这里待一会儿。')
  }
 }
 if(today.length){
  for(const f of today){
   const dest=feastVenue(r,f),last=feastRecent(r,'festival',f.id);
   if(last?.crowd?.split(',').includes(p.id)||!ok(dest))continue;
   const invite=feastRecent(r,'invite',f.id,'',1);
   if(invite?.outcome==='cold'&&invite.b===p.id)continue;
   const promised=invite?.outcome==='warm'&&[invite.a,invite.b].includes(p.id);
   if(!promised&&phase==='work'&&slot<16&&lifeProfile(c).mode==='规律型')continue;
   if(!promised&&phase==='work'&&slot<16&&dest.close===dest.open)continue;
   if(!promised&&(p.energy<12||c.lifeSolitude==='较高'&&slot<19))continue;
   return plan(dest,'参加节庆',promised?'赴「'+f.name+'」的邀请，早点到场。':'想看看今年的「'+f.name+'」有什么新鲜事。')
  }
 }
 if(eve.length&&slot===19&&ok(hub)&&eve.some(f=>{
  const invitation=feastRecent(r,'invite',f.id);
  return !invitation||![invitation.a,invitation.b].includes(p.id)
 }))return plan(hub,'打听节庆','明天有节庆，去看看这里的布告。')
}

// One event per slot. A true birthday and a mistaken one share the same
// narrow audience, regardless of how busy the venue is.
function feastGathered(r,a,b){
 return a&&b&&a!==b&&r.cast.includes(a)&&r.cast.includes(b)&&who(a)&&who(b)&&
  [a,b].every(id=>{
   const p=getPerson(r,id);if(!p||p.asleep)return false;
   if(!r.map)return true;
   const site=siteFor(r,id);
   return site&&lifeOpen(site,worldMinutes(r),r)&&lifePermitted(site,id)
  })&&canMeet(r,a,b)
}
function feastRecall(r,a,b,kind,key){
 const year=dateAt(roomDay(r)).year;
 const h=mindOf(r,a).history;
 for(let i=h.length-1;i>=0;i--){
  const l=h[i].event;
  if(l.yearKind!==kind||l.yearKey!==key||![l.a,l.b].includes(a)||![l.a,l.b].includes(b))continue;
  const gap=year-dateAt(Math.floor(l.time/24)).year;
  if(gap>0)return gap===1?'去年':gap+' 年前'
 }
 return ''
}
function feastRecord(r,a,b,yearKind,yearKey,scene){
 if(!feastGathered(r,a,b))return;
 const {title,summary,ending,tag,change,fact}=scene,privateScene=yearKind!=='festival';
 const warm=change>=0,trust=trustAfter(r,a,b,change,true),delta=trust-trustOf(r,a,b);
 const l={id:uid(),time:r.time,weather:r.weather,place:r.name,title,summary,body:summary+'\n\n'+ending,fact,
  a,b,na:getLabel(a),nb:getLabel(b),tag,delta,trust,outcome:warm?'warm':'cold',yearKind,yearKey,
  manual:privateScene,sealed:privateScene,moodA:warm?'愉快':'尴尬',moodB:warm?'温暖':'迟疑'};
 if(!privateScene)l.crowd=scene.crowd.join(',');
 for(const id of [a,b]){
  const p=getPerson(r,id);
  p.energy=maxMin(p.energy-3);p.last=r.time;p.mood=id===a?l.moodA:l.moodB
 }
 setTrust(r,a,b,trust);
 return recordEncounter(r,l)
}
function feastBirthday(r,wish){
 const {a,b,belief}=wish,A=getLabel(a),B=getLabel(b),owner=who(b);
 if(belief==='wrong'){
  const real=birthdayKnownDate(owner);
  return feastRecord(r,a,b,'early',b,{
   title:'写错日期的贺卡',tag:'calm',change:-1,
   summary:A+'等到能单独说话，才把写着「生日快乐」的卡片递给'+B+'。对方看了看日期，迟疑了一会儿。',
   ending:'“我生日是'+real+'呀。”\n\n'+A+'红着脸借回卡片，在背面一笔一画地记下了正确的日子。'+B+'没让人把贺卡收回去。',
   fact:A+'把'+B+'的生日记错了。'+B+'私下告诉'+A+'，正确日期是'+real+'。'
  })
 }
 const last=feastRecall(r,a,b,'birthday',b),close=feelings(r,a,b).close;
 const date=birthdayKnownDate(owner),quiet=!birthdayPublic(owner)||owner.lifeSolitude==='较高'||owner.traits[0]<40;
 const corrected=!last&&mindOf(r,a).history.some(({event})=>event.yearKind==='early'&&event.a===a&&event.b===b);
 const hobby=who(a).lifeHobby||'';
 const gift=/星|天文/.test(hobby)?'一幅手绘的小星图':/花草|园艺|养花/.test(hobby)?'一束用细绳系好的小花':
  /阅读|书|写|绘画/.test(hobby)?'一张画着两个人背影的书签':pick(['一张折成小船的贺卡','一枚亲手编的绳结','一朵叠得不太整齐的纸花','一张画着两个人背影的书签']);
 const happy=!feastRefuses(r,b,a);
 const start=corrected?A+'拿着'+gift+'，在'+B+'身旁站定。“上回把日子记错了，这次总算赶上了。”':
  last?A+'又在这一天拿出了'+gift+'。“'+last+'的那句祝福还记得吗？”':
  quiet?A+'等四下安静了，才把'+gift+'轻轻递向'+B+'。':
  A+'把手背在身后，让'+B+'猜是哪一边。两只手同时摊开，掌心里躺着'+gift+'。';
 const response=!happy?B+'道了谢，却没伸手。“今天我想一个人待一会儿。”'+A+'点点头，把礼物收了回去。':
  corrected?B+'接了过去。“那张写了两个日期的贺卡我还留着呢。正好，这件也和它放在一起。”':
  quiet?B+'握紧了礼物，小声回了一句。“谢谢你记得，也谢谢你只说给我听。”':
  close>=32?B+'笑了起来。“那我今年的愿望，分给你一个吧。”':
  B+'低头看了好一会儿，把它仔细收好。“我还以为今天会和往常一样。”';
 return feastRecord(r,a,b,'birthday',b,{
  title:B+'的生日 · '+(corrected?'贺卡上的第二个日期':last?'又一年':quiet?'轻声的祝福':'藏在掌心的礼物'),
  tag:'care',change:happy?4:-1,summary:start+'\n\n“生日快乐。”',ending:response,
  fact:A+(corrected?'这次记对了日子，在':'记得在')+B+'生日这天（'+date+'）私下送上了祝福。'+(happy?B+'收下了'+gift+'。':B+'婉拒了礼物。')
 })
}
function feastAnniversary(r,o){
 const {a,b,id,years}=o,A=getLabel(a),B=getLabel(b);
 const old=feastRecall(r,a,b,'anniversary',id);
 const warm=!feastRefuses(r,b,a);
 return feastRecord(r,a,b,'anniversary',id,{
  title:o.name+' · '+years+' 周年',tag:'bond',change:warm?4:-1,
  summary:A+'刚说出“都过去'+years+'年了”，'+B+'就接上了后半句。“你也在想「'+o.name+'」？”',
  ending:warm?(old?'“'+old+'我们还在争谁记得更清楚。”':'“我还记得那天，连你停顿的地方都记得。”')+'\n\n两人把那段往事各讲了一遍。同一天里，原来还藏着对方才留意到的小事。':
    B+'沉默了很久。“还记得。只是今天，先别往下说了。”',
  fact:A+'和'+B+'在「'+o.name+'」'+years+'周年这天相遇。'+(warm?'两人重温了各自记得的片段。':'两人没有继续谈起旧事。')
 })
}
function feastInvite(r,f){
 if(feastRecent(r,'invite',f.id))return;
 const dest=feastVenue(r,f);
 if(dest&&!celebrationTimes.some(h=>lifeOpen(dest,(roomDay(r)+1)*1440+h*60,r)))return;
 const pairs=[];
 for(const a of r.cast){
  if(!who(a)||dest&&(!lifePermitted(dest,a)||lifeMatch(dest,who(a).lifeShun)))continue;
  for(const b of r.cast){
   if(!feastGathered(r,a,b)||feastRefuses(r,a,b)||dest&&!lifePermitted(dest,b))continue;
   const affection=feelings(r,a,b);
   pairs.push({a,b,score:Math.max(1,affection.trust+affection.like+affection.close-affection.hate+(who(a).lifeSeek===b?100:0))})
  }
 }
 if(!pairs.length)return;
 const {a,b}=weighted(pairs,p=>p.score),A=getLabel(a),B=getLabel(b),place=feastVenue(r,f);
 const agreed=!feastRefuses(r,b,a)&&!(place&&lifeMatch(place,who(b).lifeShun));
 const where=place?.name||r.name;
 return feastRecord(r,a,b,'invite',f.id,{
  title:f.name+' · 节前邀约',tag:'bond',change:agreed?2:-1,
  summary:A+'叫住了正要走开的'+B+'。“明天就是'+f.name+'了。要不要一起去'+where+'？”',
  ending:agreed?B+'没有马上回答，伸手在掌心画了一颗星。“好。谁先到，谁就给另一个人留个位置。”':
    B+'摇摇头。“你自己去吧，我想清静一点。”'+A+'把准备好的另半句话咽了回去。',
  fact:A+'私下邀请'+B+'明天去'+where+'过'+f.name+'，'+B+(agreed?'答应了。':'婉拒了。')
 })
}
function feastMoment(f,A,B,day){
 const ritual=f.name+' '+f.tradition;
 const motifs=[
  [/流星|星落|信物/,[
   A+'解下手腕上的细绳，换来一枚星形的小扣子。'+B+'帮忙把扣子系好。“等流星来了，别光顾着看我许愿。”',
   B+'把今天想许的愿写在纸角，折成一颗星。'+A+'仔细绕开字迹，替那颗星补上了最后一个角。',
   A+'和'+B+'交换了两件小小的信物。谁也没问对方许了什么愿，只把攥着信物的手举高，碰了一下。'
  ]],
  [/失去的名字|悼念|灾变|逝者/,[A+'低声念完最后一个名字，才发现'+B+'还站在身边。两人并肩静默了一会儿。']],
  [/灯|焰火|烟花|火光/,[B+'伸出手，让一点光落进掌心。'+A+'顺着那道光，用手影在旁边比出了一只小鸟。']],
  [/丰收|果子|分享|月饼|食物/,[A+'把手里的一份分成两半，往'+B+'那边推了推。两人各挑了小的那块，手指碰到一起，都笑了。']],
  [/愿|祝|贺|寄信/,[A+'把祝福折好交给'+B+'。“先收着。哪天过得不太顺心，再拿出来读。”']],
  [/表演|歌|舞|舞台|剧场/,[B+'悄悄在膝上打着拍子。动作慢了半拍，'+A+'也跟着慢下来，直到两人重新合上节奏。']]
 ];
 const variants=motifs.find(([re])=>re.test(ritual))?.[1];
 const beat=variants?variants[day%variants.length]:B+'有些生疏地比画了两下。'+A+'放慢动作，陪着从头做了一遍。';
 if(!f.surprise)return beat;
 const turns=[
  '风把一张纸星吹到了两人脚边。展开一看，里面写着一句给陌生人的祝福。',
  '脚边忽然晃过一点亮光。两人低头去看，捡到了一枚刻着节日日期的小铜章。',
  '一声远远的钟响盖住了说话声。钟声落下，两人竟同时说出了同一句话。'
 ];
 const turn=/失去的名字|悼念|灾变|逝者/.test(ritual)?'一只白鸟忽然落到近旁，在两人之间停了很久。':turns[day%turns.length];
 return beat+'\n\n'+turn
}
function feastFestival(r,f){
 if(feastRecent(r,'festival',f.id))return;
 const site=feastVenue(r,f);
 const present=onSite(r,site?.id).filter(id=>!getPerson(r,id)?.asleep&&(!site||lifePermitted(site,id)));
 if(present.length<2)return;
 // A private invitation is never repeated in the public scene. Even the
 // accepted pair have to actually arrive, separately, at the festival.
 const invite=feastRecent(r,'invite',f.id,'',1);
 const available=present.filter(id=>invite?.outcome!=='cold'||invite.b!==id);
 const pair=invite?.outcome==='warm'&&[invite.a,invite.b].every(id=>available.includes(id))?[invite.a,invite.b]:[];
 if(!pair.length){
  for(const x of available){
   const others=available.filter(y=>y!==x&&!feastRefuses(r,x,y)&&!feastRefuses(r,y,x));
   if(others.length){pair.push(x,pick(others));break}
  }
 }
 if(!pair.length)return;
 const [a,b]=pair,A=getLabel(a),B=getLabel(b);
 const custom=f.tradition?'节日的习俗写在一张薄纸上。“'+endMark(f.tradition.trim())+'”':'人们轮流留下一句祝福。';
 const scene=site?.name||r.name;
 const old=feastRecall(r,a,b,'festival',f.id);
 const previous=feastRecent(r,'festival',f.id,'',1);
 const together=previous&&[a,b].every(x=>[previous.a,previous.b].includes(x));
 const opener=together?A+'和'+B+'同时指向了昨天站过的位置，相视一笑。':old?A+'和'+B+'认出了彼此。“'+old+'也是咱们俩。”':A+'朝'+B+'招了招手，给身边腾出一个位置。';
 const effect=feastMoment(f,A,B,roomDay(r));
 const passage=f.rule?'关于这一天，还有一句流传已久的话。“'+endMark(f.rule.trim())+'”\n\n':'';
 return feastRecord(r,a,b,'festival',f.id,{
  title:f.name+' · '+scene,crowd:present,tag:f.surprise?'mystery':'bond',change:4,
  summary:previous?scene+'的'+f.name+'还没结束。'+opener:scene+'迎来了'+f.name+'。'+custom+opener,
  ending:passage+effect,
  fact:A+'和'+B+'在'+scene+'一起过了'+f.name+'。'+effect.replace(/\s*\n\s*/g,'')
 })
}
function feastTick(r){
 const slot=r.time%24;
 if(!celebrationTimes.includes(slot)||r.minute||r.cast.length<2)return;
 for(const l of r.log){if(l.time!==r.time)break;if(l.yearKind)return}
 const {today,eve,wishes,anniversaries}=feastDay(r);
 const parties=()=>{
  for(const f of today){const l=feastFestival(r,f);if(l)return l}
 };
 if([16,19,21].includes(slot)){
  const event=parties();if(event)return event
 }
 for(const item of wishes){
  const {a,b,belief}=item;
  if(!feastGathered(r,a,b)||feastRefuses(r,a,b)||feastRecent(r,belief==='right'?'birthday':'early',b,a))continue;
  if(birthdayBelief(r,b,a,roomDay(r))!==belief)continue;
  const l=feastBirthday(r,item);if(l)return l
 }
 for(const o of anniversaries){
  if(!feastGathered(r,o.a,o.b)||feastRecent(r,'anniversary',o.id))continue;
  const l=feastAnniversary(r,o);if(l)return l
 }
 if(slot>=13)for(const f of eve){const l=feastInvite(r,f);if(l)return l}
 if(slot<=13)return parties()
}
function feastThought(l,id,masked){
 const a=l.a===id,b=l.b===id,warm=l.outcome==='warm';
 const lines={
  early:['我怎么会记错日子……这回得记牢。','挑这个时候纠正，应该没让人太难堪吧。'],
  birthday:warm?['总算赶上了。我来之前还把那四个字练了好几遍。','有人记得我的生日。今天忽然变得特别长。']:['也许今天不该打扰。','今天我只想留点时间给自己。'],
  anniversary:warm?['隔了这么久，居然还能把那天的事说得这么清楚。','原来那一天，不只有我常常想起。']:['该换个话题了。','那天的事还没想好怎么开口。'],
  invite:warm?['明天要早点去，别让人等。','得记好约定的地方。']:['问出口之前，我还以为一定会答应。','我不想勉强自己凑热闹。'],
  festival:['真想把这一刻留到明年的今天。','等明年再来，应该还认得出这个位置吧。','幸好我赶上了。']
 };
 const phrase=lines[l.yearKind]?.[a?0:b?1:2]||'我会记住今天的。';
 return phrase+(masked?'先别让人看出来。':'')
}
