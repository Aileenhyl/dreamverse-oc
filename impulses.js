'use strict';
// A choice is driven by the actor's own state. Responding to someone else's
// distress requires first-hand evidence of an outward cue from a shared scene.
const impulseStories={
 pause:[
  ['给我一会儿','{A}把手头的东西一样样推开，向{B}借了个清静的角落。','“要我走远点吗？”\n\n{A}往旁边挪了挪。“不用。就这样待一会儿，谁也别说话。”两个人听着风声，直到天光挪过一块地砖。','{B}刚开了个头，{A}便抬手打断。“这件事等会儿再说。就等一会儿，行吗？”这一次，四周终于静了。'],
  ['慢一点走','{B}已经走出了好几步。回头时，{A}还在原地，抬手往下压了压。“慢一点。”','“赶得上吗？”\n\n“赶不上，就留到明天。”{B}折返回来，学着{A}的步子，一步一步沿着地上的影子走。','“我得先过去一趟。”{B}朝前指了指。{A}点头，坐下来解开鞋带，慢慢地又打了个结。']
 ],
 company:[
  ['空座有人吗','{A}从{B}旁边经过，走到一半又折回来。“这里有人坐吗？”','“刚刚还没有。”{B}把身边的东西收起来，“现在有了。”\n\n{A}坐下，两个人轮流用指尖在膝头敲起了拍子。','“我替人占的。”{B}低头看了看空位。{A}笑了一声，把原本要放下的东西又拎了起来。'],
  ['有一段路','{A}追上{B}，问接下来往哪个方向去。听完，又问了一句。“能一起走一段吗？”','{B}应了一声，脚下就慢了。走到分岔处，{A}还在讲半路上看到的那只小鸟。两个人又多走了一段。','{B}指了指手里的东西。“今天要跑好几个地方，怕耽误你。”\n\n{A}把脚步收了回来。“那就下次吧。”']
 ],
 apology:[
  ['重说一次','{A}单独叫住{B}。“上回那件事，你能让我重新说一次吗？”','“别急。”{B}停住脚步。\n\n“对不起。我一直在解释自己，没听你说完。”{A}站在原地，这一次一直等到{B}开口。','“我今天还不想谈。”{B}说。\n\n{A}让出了路。“好。我只说一句。上次的事，对不起。”'],
  ['落款','{A}递给{B}一张折成四折的纸，纸角已被压得平平整整。','{B}展开纸，纸上只有一声道歉和一个郑重的签名。“写了几遍？”\n\n{A}伸出三根手指，又默默添上了一根。','{B}把纸推了回来。“我想听你亲口说。”{A}低头看着那行字，几次开口，最后只说了一句“对不起”。']
 ],
 notice:[
  ['想坐一会儿吗','{A}等{B}落了单，才缓了缓脚步。“刚才没顾得上问你。要不要坐一会儿？”','“你也看见了？”{B}说完又摇了摇头。“先坐吧。”\n\n{A}把两张椅子摆到一处，没有接着追问。','“我想自己走走。”{B}走了几步，回头说了声谢谢。{A}没跟上去，只在原处挥了挥手。'],
  ['热的还是凉的','{A}拿着两杯水朝{B}走来。“刚才你一直没说话。热的还是凉的？”','{B}伸手碰了碰杯壁，拿走热的那一杯。过了一会儿，{B}把另一只杯子也拉到跟前。“你也坐下，陪我喝完吧。”','{B}指了指桌面。“先搁那里吧。”{A}放下杯子，到另一头去忙了。直到水凉，那只杯子也没挪过。']
 ],
 lead:[
  ['这次我先来','{A}把原本打算交给{B}的纸拿了回来。“等一下，这回我来试试。”','{B}把笔掉了个头，笔杆朝外递过去。“好，写吧。”\n\n第一笔落得有些歪，第二笔便稳了。末尾的名字，{A}签得比平时大了一圈。','“先别动。”{B}按住纸角，“上面还有一处得改。”{A}没松开笔。“那你指给我看，我来改。”']
 ],
 snap:[
  ['话说得太快','{B}刚把同一句话问了第二遍，{A}忽然提高了声音。“我听见了！”','四周静了下来。{A}把手从桌沿移开。“抱歉。我想一件一件来。”\n\n{B}把手里的东西放下。“那就先说最急的。”','“那你倒是答我呀。”{B}也抬高了声音。\n\n{A}没再接话。两人隔着一张空桌，各自望着不同的方向。']
 ],
 guarded:[
  ['自己留一份','{A}接过{B}递来的清单，读了一遍，转头又找出一张纸。“我也抄一份。”','“我念，你写。”{B}放慢了语速。念到最后，竟然多出一行。两个人又核了一遍，终于找到了抄重的地方。','“刚才已经看过一遍了。”{B}说。\n\n{A}没有抬头，一笔一画写完最后一行。“这样我才记得清楚。”']
 ]
};
function seenStrain(r,a,b){
 // No unobserved diary, motive, author tags, or private recollections.
 const recent=mindOf(r,a).history.slice(-8).reverse();
 for(const {event:l} of recent){
  if(r.time-l.time>12)break;
  if(![l.a,l.b,l.c,...(l.crowd||'').split(',')].includes(b))continue;
  if(l.kind==='distort'||l.sealed||l.kind==='confide'||l.arc==='wish')continue;
  if(l.impulse==='notice')return '';
  const cue=innerIndex(r).events.get(l.id)?.find(x=>x.id===b)?.surface;
  return ['低落','紧张','沉默','局促','愠怒','皱眉'].includes(cue)?cue:''
 }
 return ''
}
function seekRepair(p,b){
 const latest=p.history.slice(-12).reverse().find(e=>e.l.a===e.id&&e.l.b===b&&['missed','mended','apology','snap'].includes(e.l.impulse||e.code));
 return latest&&['missed','snap'].includes(latest.l.impulse||latest.code)
}
// A shift from the actor's own resting level biases a choice. Moving back
// to that level leaves the original personality and relationship rules intact.
function moodShift(p){
 if(p?.mind?.length!==18)return Array(12).fill(0);
 const base=defaultMind(p.traits);
 return p.mind.slice(6).map((n,i)=>maxMin(n-base[i+6],-40,40))
}
function impulseScene(r,a,b,prev,p,f){
 // These particular scenes all require both parties to speak.
 if(silentRole(a)||silentRole(b))return;
 const [,curious,anger,fear,sad,hurt,belong,,control,hope,speak,drive]=moodShift(p);
 const limits=[a.locks,a.intentLimit].filter(Boolean).join('，');
 const [joy,stress,safe,lonely,confidence,guilt]=p.mind,t=p.traits;
 const types=[];
 const include=(k,weight)=>{if(!prev.slice(0,9).some(e=>e.impulse===k&&e.a===a.id))types.push({k,weight})};
 const canFight=tideChoices(r,a,b,p,f,include,limits);
 if(guilt>=17&&!/不道歉|不认错|不主动/.test(limits)&&seekRepair(p,b.id))include('apology',9);
 if(stress>=43||anger>=18||sad>=17||hurt>=18){
  if(canFight&&stress+anger*.45>=63&&t[5]<52&&t[2]>42&&!/不发火|不发脾气|不大声|不吼|从不提高|永远温柔|不提高|不生气/.test(limits))include('snap',5);
  include('pause',speak<0?5:3)
 }
 if((lonely>=30||belong<=-10&&speak>=0)&&f.trust>=40&&f.hate<=35&&!/独来独往|不主动|不与.*同行/.test(limits))include('company',2+(p.temper?.[7]??50)/25);
 if((safe<36||fear>=17||control<=-14)&&f.trust<60)include('guarded',curious>=10?5:3);
 if(confidence>=65&&joy>50&&t[9]>=42&&!/不主动|不带头/.test(limits))include('lead',maxMin(2+(hope+drive)/18,1,4));
 const cue=seenStrain(r,a.id,b.id);
 if(cue&&f.hate<35&&((p.temper?.[6]??t[10])+t[6]>109||f.like>64))include('notice',5);
 if(!types.length||Math.random()>Math.min(.88,({light:.06,normal:.22,deep:.32})[heartMode(r)]+Math.max(...types.map(x=>x.weight))*.072))return;
 const {k}=weighted(types,x=>x.weight);
 let pool=impulseStories[k].filter(item=>!prev.some(e=>e.title===item[0]));
 if(k==='notice'&&cue!=='沉默')pool=pool.slice(0,1).filter(item=>item[0]==='想坐一会儿吗');
 if(!pool.length)return;
 const [title,start,warm,cold]=pick(pool);
 const tag=({apology:'bond',company:'bond',pause:'calm',lead:'calm',guarded:'mystery',snap:'conflict',notice:'care'})[k]||tideTags[k];
 return {title,start,warm,cold,tag,impulse:k}
}
function mindWillingness(p){
 const [joy,stress,safe,lonely,confidence]=p.mind;
 const [eager,,,,sad,,,,,hope,speak,drive]=moodShift(p);
 const readiness=maxMin((drive+speak)/170+(eager+hope-sad)/310,-.28,.28);
 return maxMin(1+readiness+(joy-55)/160-(stress-18)/115+(safe-55)/225+(lonely-20)/82+(confidence-50)/225,.35,2.2)
}
function mindResponse(p,tag){
 const [joy,stress,safe,lonely,confidence]=p.mind,t=p.traits;
 let n=(joy-55)/6-(stress-18)/3+(safe-55)/5+(t[7]-50)/10;
 if(tag==='risk')n+=(confidence-50)/4;
 if(tag==='conflict')n+=(50-t[11])/4+(t[5]-50)/5-(t[9]-50)/7;
 if(tag==='care'||tag==='bond')n+=(t[6]-50)/6+(lonely-20)/8;
 const [eager,curious,anger,fear,,hurt,belong,understood,control,hope,speak,drive]=moodShift(p);
 let bias=0;
 if(tag==='risk')bias=(control+drive)/11-fear/5;
 if(tag==='mystery')bias=curious/5+(drive-fear)/12;
 if(tag==='conflict')bias=(understood+speak)/12-(anger+hurt)/6;
 if(tag==='care'||tag==='bond')bias=(belong+understood+speak-hurt)/13;
 if(tag==='calm')bias=(hope+eager)/15;
 return maxMin(n+maxMin(bias,-7,7),-24,17)
}
