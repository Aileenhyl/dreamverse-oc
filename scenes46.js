'use strict';
// A receipt is part of an encounter. The caller settles ownership and money.
// Neither this scene nor a later rehearsal can debit an account.
function commerceScene46(r,{kind,a,b,name,category,amount,auto}){
 const A=getLabel(a),B=getLabel(b,''),price=money46(r,amount),item='「'+name+'」';
 const say=(from,to,line)=>{
  const words=characterLine(from,to,'',line);
  if(!words||words==='……'||[who(from)?.secret,who(from)?.intentSecret].some(s=>s&&words.includes(s)))return '';
  return '“'+words+'”'
 };
 if(kind==='buy'){
  const food=category==='food',rest=category==='rest',furniture=category==='furniture';
  const title=furniture?'尺寸正好':food?'趁着歇脚的工夫':rest?'偷得一刻清闲':category==='gift'?'好好包起来':category==='gear'?'试过才放心':'添一样小物';
  const fact=A+'花了'+price+(rest?'享用':'买下')+item+'。';
  let summary,ending;
  if(food){
   summary=A+(auto?'走出几步，肚子却先响了。转过身，又回到了摊前。':'循着香味找过去，在摊前停下了脚步。');
   ending=fact+pick(['吃到一半才想起，一路上都没顾得上好好吃顿饭。','最后一口咽下去，紧蹙的眉头也舒展开了。','这一回，连最后一点也没剩下。'])
  }else if(furniture){
   summary=A+'看中了'+item+'，把记在纸上的尺寸拿出来，又请店家量了一遍。刚好放得下，还能留出一点空当。';
   ending='付过'+price+'，'+A+'把收据夹进那张纸里。等东西送到，摆好再一看，果然和先前比画的一样。'
  }else if(rest){
   summary=A+(auto?'正想赶路，抬手揉了揉酸胀的肩膀，终于肯让自己歇一歇了。':'把手头的事情搁在一旁，给自己留出一点空闲。');
   ending=fact+pick(['再起身时，那阵挥之不去的困意终于散了些。','过了好一会儿，才慢吞吞地伸了个懒腰。','回来时，步子轻了不少。'])
  }else{
   summary=A+'看中了'+item+'。'+(category==='gift'?'在柜台前比了好几回，挑了一根细细的缎带。':category==='gear'?'拿起来掂量一番，又问了几处用法。':'仔细看过一遍，才问起价钱。');
   ending='付过'+price+'，'+A+(category==='gift'?'把包好的东西捧在手里。缎带歪了一点，又小心拢正了。':category==='gear'?'把新添的装备收好，打算等有空就试试。':'把东西收妥，还顺手摸了摸，怕走着走着又落在哪儿。')
  }
  return {title:title+' · '+trim(name,18),summary,ending,fact,tag:'calm',delta:0}
 }
 const cautious=trustOf(r,b,a)<40;
 if(kind==='sale'){
  const summary=A+'把'+item+'摆在两人中间，往'+B+'那边推了推。'+say(a,b,'你先看看。还想问什么？');
  const ending=B+(cautious?'翻来覆去看了几遍，逐一问清楚，才点了头。':'仔细看过，点了点头。')+say(b,a,'就照说好的价钱。')+A+'收下'+price+'，把'+item+'交到'+B+'手里。';
  return {title:'成交 · '+trim(name,18),summary,ending,fact:B+'花了'+price+'，从'+A+'手里买下'+item+'。',tag:'calm',delta:1}
 }
 const returned=r.log.some(l=>l.commerce46==='gift'&&l.a===b&&l.b===a);
 const summary=A+'把'+price+'递给'+B+'。'+say(a,b,returned?'上次是你帮我，这回换我。':'给你的，收着吧。');
 const ending=B+(cautious?'迟疑了一会儿，终于把钱收下。':'连忙伸手接住，又抬头看了看'+A+'。')+say(b,a,cautious?'我记下了。':'谢了。以后有事也来找我。');
 return {title:returned?'这回换我':'递到手里的心意',summary,ending,fact:A+'送给'+B+price+'。',tag:'care',delta:2}
}

// Deliberate cues only. The room log supplies the item name and currency as
// they were on the day, never today's price, balance or reason for an entry.
const commerceVoice46=(()=>{
 const jobCue=/职业|谋生|营生|做(?:的)?什么工作|做什么的|做哪行|哪一行|什么行当|干哪行|工作(?:怎么样|如何|忙吗|的事|内容|经历|近况)|聊.{0,3}工作|谈.{0,3}工作|靠什么生活/;
 const future=/想(?:要)?[买卖]|打算|下次|准备|愿不愿意|愿意.{0,4}交易|明天|计划|要不要买|能否卖/;
 const privateCue=/余额|存款|存了多少|工资|月薪|日薪|你.{0,4}(?:有多少|挣多少|赚多少|还剩多少)钱|账本|积蓄/;
 const tradeCue=/买卖|交易|卖给[你我]|从[你我].{0,5}买|(?:记得|上回|上次|之前|曾经|那天|那次|当时|想起|回忆|说起|谈起|聊起).{0,14}[买卖]|买(?:过|的|了)什么|付(?:了|过)多少|成交价|花了多少钱/;
 const giftCue=/(?:送给|给|送)[你我].{0,4}(?:钱|盘缠)|赠款|赠金|那笔钱|送(?:了|过)多少|赠送金钱|资助/;
 const avoid=/替我说|追问|打断|插话|闭口|沉默|一言不发|不说话|别再提|别提|不要提|换个话题|不想谈|转移话题|不想说|秘密|隐私|卧底|机密|真实身份|听说|传闻|道歉|对不起|表白|救命|袭击|受伤|告别|打斗|危险|“|"/;
 const label=(s,n=32)=>trim(String(s||'').replaceAll('|','｜').replace(/\s+/g,' ').trim(),n);
 function clean(r,cast){
  const blocked=w.chars.flatMap(c=>[c.secret,c.intentSecret,!cast.includes(c)&&c.name]).filter(Boolean);
  for(const m of r.missions43||[])for(const t of m.tasks)if(t.aim)blocked.push(t.aim);
  for(const f of houses45())for(const m of f.members)if(m.hidden&&m.role)blocked.push(m.role);
  return text=>!blocked.some(s=>text.includes(s))
 }
 function topic(r,cast,text,ref,speaker){
  if(!r||!isAuthor()||!cast.length||!cast.every(c=>r.cast.includes(c.id))||avoid.test(text))return;
  if(privateCue.test(text))return r.econ46?{kind:'private'}:undefined;
  const work=jobCue.test(text),trade=tradeCue.test(text),gift=giftCue.test(text);
  if(!ref&&(!work&&!trade&&!gift||!work&&future.test(text)&&!/上回|上次|记得|之前|那天|那回|那次/.test(text)))return;
  const safe=clean(r,cast);
  if(work&&!trade&&!gift){
   const jobs=new Map();
   for(const c of cast){
    const name=label(account46(r,c.id)?.job,24);
    if(name&&safe(name))jobs.set(c.id,name)
   }
   if(jobs.size)return {kind:'job',jobs,safe};
   return
  }
  if(cast.length>2)return;
  // A direct question can refer to an older transfer in the opposite
  // direction. A director's third-person cue carries no speaking role.
  const from=speaker&&(/我(?:那天|上次|曾经|以前|之前|当时|刚才)?(?:卖|送)?给你|你从我.{0,5}买/.test(text)?speaker.id:
   /你(?:那天|上次|曾经|以前|之前|当时|刚才)?(?:卖|送)?给我|我从你.{0,5}买/.test(text)?cast.find(c=>c!==speaker)?.id:'');
  let last;
  for(const l of r.log){
   if(!l.commerce46||from&&l.a!==from||ref&&ref!==l.id||!ref&&(trade&&!gift&&l.commerce46==='gift'||gift&&!trade&&l.commerce46!=='gift'))continue;
   if(!cast.every(c=>(c.id===l.a||c.id===l.b)&&isOriginal(wasThere(r,c.id,l.id))))continue;
   // A solo draft can privately remember an outing. A second actor may
   // never treat that same purchase as an event witnessed together.
   if(l.b&&cast.length!==2)continue;
   if(!safe(l.product46||'')||!safe(l.unit46||''))continue;
   if(ref||l.product46&&text.includes(l.product46)){last=l;break}
   if(!last)last=l
  }
  if(!last)return;
  return {kind:last.commerce46,first:last.a,price:money46({econ46:{unit:label(last.unit46)}},last.cost46),item:'「'+label(last.product46)+'」',safe}
 }
 function words(p,id,i,cold,solo=false){
  if(p.kind==='private')return solo?(!i?'这些账我还是自己收好吧。':''):['这笔账，我想自己留着。|这些数字我就先不说了。','好，我不追问了。|那先搁下吧。'][i];
  if(p.kind==='job'){
   const job=p.jobs.get(id);
   if(!job)return ['你平时靠什么谋生？|你最近在做什么工作？','今天难得能喘口气吧？|忙起来连饭都顾不上吧？','那就歇一会儿吧？|今天还有事要忙吗？','你忙完的时候，咱们再聊。|下次再听你慢慢讲。'][i];
   const detail=/医|药|护士|治疗/.test(job)?'要记的名字很多，最怕忙里认错了人。':
    /工匠|裁缝|木工|铁匠|机械|修理|钟表/.test(job)?'有时候差那么一点，就得从头来。':
    /教|老师|导师/.test(job)?'有些问题讲到第三遍，我自己才想明白。':
    /航|船|水手|车夫|司机|信使|邮差/.test(job)?'一出门就得留心天色，怕在半路上耽搁。':
    /店|商人|摊主|餐|厨|酒保/.test(job)?'忙到安静下来，才发觉自己站了一整天。':
    /作家|画|记者|写手|诗人|乐师|歌手/.test(job)?'好不容易有了灵感，连饭都忘了吃。':
    /守|护卫|巡|警|骑士|士兵/.test(job)?'一天下来，风吹草动都听得格外清楚。':'有时忙过了头，回过神来天都黑了。';
   if(solo)return ['做'+job+'这行，哪一天最难忘呢？|当初怎么会选了做'+job+'呢？',detail,'今天就到这儿。明天再接着做。'][i];
   return [cold?'我是'+job+'。你问这个做什么？':'我是'+job+'。'+detail+'|我是'+job+'。你呢？',
    '我是'+job+'。'+detail+'|说到'+job+'这份差事，我倒有件趣事。',
    cold?'别的就先不谈了。':'难得这会儿有空，坐一会儿再走吧。|今天总算能歇一会儿了。',
    cold?'好，改天再说。':'好啊。那就歇一会儿。|行。先不提工作的事。'][i]
  }
  const first=p.first===id,{item,price}=p;
  if(p.kind==='buy')return ['那回我花了'+price+'，买的是'+item+'。|说到'+item+'，我记得花了'+price+'。','再路过那家摊子，得留心看一眼。','不过，今天先不急着买。'][i];
  if(p.kind==='gift')return [
   first?'我记得。那回我给了你'+price+'。|那笔钱是我送你的，'+price+'。':'我记得，你那天给了我'+price+'。|你给的那笔钱，是'+price+'吧？',
   first?'对。送给你的，别老惦记着还。|我给的时候就没打算收回来。':'那天我连句像样的谢谢都没来得及说。|谢谢你。那天我一直想好好跟你说这句。',
   first?'我听见了。|这一声就够了。':'我知道。只是一直记着这份情。|可帮过我的人，我总想好好谢谢。',cold?'说清楚就好。':'好。下回见面，就不算旧账了。'][i];
  return [first?'上回我把'+item+'卖给了你，收了'+price+'。|是那件'+item+'吧？当时说好的是'+price+'。':
    '我记得。那次从你手里买下'+item+'，花了'+price+'。|你卖给我的是'+item+'，我付了'+price+'。',
   first?'对。那天你怎么一眼就看中了？|没错。你当时是怎么挑中它的？':'对。我那天一眼就看中了。|没错。那天我就看上了它。',
   first?'我记得，你当时的眼睛都亮了。|难怪你当时看得那么仔细。':'当时看着合眼缘，就挑了它。|其实我挑了很久，最后还是觉得它合适。',
   cold?'这笔账咱们算清了。':'下回再遇见合眼缘的东西，也叫上我。|看来那一回，咱们都没看走眼。'][i]
 }
 function line(c,text,beat,manual){
  if(c.observer||!c.room||beat>3||manual&&c.lines.at(-1)?.id===c.a.id)return;
  const p=topic(c.room,c.cast,text,'',manual?who(c.lines.findLast(l=>l.manual)?.id):null);
  if(!p||manual&&p.kind==='job'&&!p.jobs.has(c.a.id))return;
  return words(p,c.a.id,beat,c.cold,!c.b)
 }
 function ask(c,v){
  if(!c.r||session39?.remote||v.offer||!['闲聊','询问'].includes(v.intent)||['大声','喊叫'].includes(v.volume))return;
  const p=topic(c.r,[c.B,c.A],v.text,'',c.A);
  if(!p||p.kind==='job'&&!p.jobs.has(c.b))return;
  const choices=words(p,c.b,0,c.wary).split('|');
  const reply=c.last?.reply39?.includes(choices[0])&&choices[1]||choices[0];
  return {reply,title:p.kind==='job'?'说起工作':p.kind==='private'?'自己的账本':p.kind==='gift'?'那一份心意':'记得那笔买卖'}
 }
 function chapter(d,cast,r,mem,len){
  if(!r||d.focusLine||d.memoryRef&&!mem?.line.origin.commerce46)return;
  const p=topic(r,cast,d.event,d.memoryRef);
  if(!p||p.kind==='private')return;
  const [a,b,...others]=cast,cold=b&&stageBond(r,a,b)?.cool;
  if(p.kind==='job'&&!p.jobs.has(a.id)&&!p.jobs.has(b?.id))return;
  const say=(c,peer,i,move)=>{
   const s=words(p,c.id,i,cold,!b)?.split('|')[0];
   const line=s&&characterLine(c,peer,'',s);
   return c.name+move+(line&&line!=='……'&&p.safe(line)?'“'+line+'”':'')
  };
  if(!b)return [say(a,null,0,'掰着手指，仔细想了想。'),say(a,null,1,'自顾自地点了点头。'),len>0?say(a,null,2,'抬头看了眼天色。'):''];
  const job=p.kind==='job',gift=p.kind==='gift';
  const out=[say(a,b,0,job?'伸了个懒腰，肩膀这才松下来。':'想了想，慢慢点了点头。'),
   say(b,a,1,gift?'停下脚步，转过身来。':job?'也跟着活动了一下手腕。':'用食指在手心里比画了两下。')];
  if(len>0)out.push(job?'说到忙起来的光景，连自己都忍不住摇头。':gift?'这一次，谁也没急着往前走。':'两人对了一遍那天的价钱，分毫不差。');
  for(const c of others)out.push(p.jobs?.has(c.id)?say(c,a,0,'也凑过来。'):c.name+'也跟着坐下，安静地听着。');
  out.push(say(a,b,2,'把声音放缓了些。'),say(b,a,3,'轻轻点了下头。'));
  if(len>1)out.push(job?'好不容易得来的这一点空闲，谁都没舍得先走。':'再往前走，两个人的脚步慢慢合到了一处。');
  return out
 }
 return {line,ask,chapter}
})();
