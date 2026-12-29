'use strict';
// Profile preferences belong to the world. Choices and progress belong to the room.
const intentSlots={short:'近期目标',long:'长期目标',secret:'秘密计划'};
const intentPriorityNames=['自行权衡','短期优先','长期优先','秘密优先'];
const intentUrgencyNames=['缓办','平常','紧要'];
const intentStyles=['随性格','温柔','寡言','直率','嘴硬心软','傲娇','冷淡','活泼','谨慎','文雅'];
const intentVoiceFields={voiceCatch:'口头禅',voiceEnd:'句尾习惯',voiceAngry:'生气时',voiceNervous:'紧张时',voiceLie:'撒谎时',voiceLove:'表达爱意时'};
const intentLengths={intentShort:160,intentLong:240,intentSecret:240,intentCost:120,intentLimit:160,voiceCatch:30,voiceEnd:10,voiceAngry:60,voiceNervous:60,voiceLie:60,voiceLove:60,voiceAvoid:180};
function intentProfile(c){
 return {short:c.intentShort||'',long:c.intentLong||c.goal||'',secret:c.intentSecret||'',priority:c.intentPriority||'自行权衡',urgency:c.intentUrgency||'平常',cost:c.intentCost||'',limit:c.intentLimit||''}
}
function intentCalls(c){
 try{const a=JSON.parse(c.voiceCalls||'[]');return Array.isArray(a)?a:[]}catch{return []}
}
function validIntent(c,id){
 for(const [k,n] of Object.entries(intentLengths))if(k in c&&(typeof c[k]!=='string'||c[k].length>n))return false;
 if('intentPriority' in c&&!intentPriorityNames.includes(c.intentPriority)||'intentUrgency' in c&&!intentUrgencyNames.includes(c.intentUrgency)||'voiceStyle' in c&&!intentStyles.includes(c.voiceStyle))return false;
 if(!('voiceCalls' in c))return true;
 if(typeof c.voiceCalls!=='string'||c.voiceCalls.length>1000000)return false;
 try{
  const pairs=JSON.parse(c.voiceCalls||'[]'),seen=new Set([c.id]);
  if(!Array.isArray(pairs))return false;
  for(const p of pairs){
   if(!Array.isArray(p)||p.length!==2||!id(p[0])||seen.has(p[0])||typeof p[1]!=='string'||!p[1].trim()||p[1].length>30)return false;
   seen.add(p[0])
  }
  return true
 }catch{return false}
}
function readIntent(c,fields){
 if(!('intentPriority' in fields))return true;
 const calls=[];
 for(const k of Object.keys(fields))if(k.startsWith('voiceCall_')){
  const peer=k.slice(10),value=fields[k];
  if(peer!==c.id&&who(peer)&&value)calls.push([peer,value]);
  delete fields[k]
 }
 fields.voiceCalls=calls.length?JSON.stringify(calls):'';
 return validGoals41(c,fields)
}
function validGoals41(c,fields){
 if(!validIntent({...fields,id:c.id},x=>!!who(x))){toast('请检查角色计划、称呼和说话习惯的长度。');return false}
 const goals=['intentShort','intentLong','intentSecret'].map(k=>fields[k]).filter(Boolean);
 if(fields.intentSecret&&(fields.goal??c.goal)===fields.intentSecret){toast('秘密计划与已有的心愿完全相同，公开心愿可能被他人得知。请只保留一项。');return false}
 if(new Set(goals).size!==goals.length){toast('不同目标写成了同一句话，请保留一项或改成不同的内容。');return false}
 return true
}
function forgetIntent(id){
 for(const c of w.chars)if(c.voiceCalls)c.voiceCalls=JSON.stringify(intentCalls(c).filter(([k])=>k!==id));
 for(const r of w.spaces||[])forgetRoomIntent(r,id)
}
function intentFields41(c){
 const profile=intentProfile(c);
 const input=(name,key,hint,lines=0)=>field(name,key,c,hint,lines,intentLengths[key]);
 const select=(name,key,values,value)=>`<label class="field">${name}<select name="${key}">${opts(values,value)}</select></label>`;
 return ` ${input('近期目标','intentShort','如 找到通往旧塔的路')}
 ${input('长期目标','intentLong','如 查明母亲失踪的原因',2)}
 ${input('秘密计划','intentSecret','如 在同伴发现之前找回遗失的钥匙',2)}
 <div class="two">${select('优先级','intentPriority',intentPriorityNames,profile.priority)}${select('紧迫性','intentUrgency',intentUrgencyNames,profile.urgency)}</div>
 ${input('愿意付出的代价','intentCost','如 暂时放弃回家的机会')}
 ${input('不能跨越的底线','intentLimit','如 不向他人求助、不能打开那封信')}
`
}
function intentSettings(c){
 const profile=intentProfile(c),calls=new Map(intentCalls(c)),peers=w.chars.filter(x=>x.id!==c.id);
 const input=(name,key,hint,lines=0)=>field(name,key,c,hint,lines,intentLengths[key]);
 const select=(name,key,values,value)=>`<label class="field">${name}<select name="${key}">${opts(values,value)}</select></label>`;
 return `<details class="intentConfig"><summary>目标与行动计划 <span class="lifeTag">${profile.priority} · ${profile.urgency}</span></summary>
 <p class="intentTip">在自由空间中逐步行动。每个空间单独记录进度，只有本人知道秘密计划。</p>
 ${intentFields41(c)}
 <p class="intentTip">底线会影响求助、调查与取舍。已有的「目标与执念」仍归心愿系统管理，也可以在行动计划中手动开启调查。</p>
 </details>
 <details class="intentConfig"><summary>语言与称呼 <span class="lifeTag">${esc(c.voiceStyle||'随性格')}</span></summary>
 ${select('说话风格','voiceStyle',intentStyles,c.voiceStyle||'随性格')}
 <div class="two">${input('口头禅','voiceCatch','如 先听我说') }${input('句尾习惯','voiceEnd','如 呀、呢（填一种）')}</div>
 ${peers.length?`<details class="intentCalls"><summary>不同人物的专属称呼 · ${calls.size}</summary><div class="two">${peers.map(p=>field('称呼'+p.name,'voiceCall_'+p.id,{['voiceCall_'+p.id]:calls.get(p.id)},'默认',0,30)).join('')}</div></details>`:''}
 <p class="intentTip">在下面填写不同情绪下的开场白。可以留空，由角色性格决定。</p>
 <div class="two">${input('生气时','voiceAngry','如 我只说最后一遍。') }${input('紧张时','voiceNervous','如 那个……') }${input('撒谎时','voiceLie','如 你又在胡思乱想。') }${input('表达爱意时','voiceLove','如 我想了很久。')}</div>
 ${input('不会说出口的词句','voiceAvoid','按原文匹配，多项用顿号或换行隔开',2)}
 </details>`
}
function intentSummary(c,r){
 if(!isAuthor())return '';
 const p=intentProfile(c),calls=intentCalls(c).filter(([id])=>who(id)).map(([id,s])=>getLabel(id)+' → '+s);
 const fields=[['近期目标',p.short],['长期目标',c.intentLong],['秘密计划',p.secret],['愿意付出的代价',p.cost],['底线',p.limit],['人物称呼',calls.join('、')],...Object.entries(intentVoiceFields).map(([k,v])=>[v,c[k]]),['不会说出口',c.voiceAvoid]];
 const list=fields.map(([name,value])=>infoPair(name,value)).join('');
 return `<details class="intentConfig"><summary>行动计划与语言 <span class="lifeTag">${esc(intentStyle(c))} · ${p.priority}</span></summary>
 <p class="intentTip">优先级 · ${p.priority}　紧迫性 · ${p.urgency}</p>
 ${list?'<div class="lifeRows">'+list+'</div>':'<p class="intentTip">可在编辑角色时添加目标和称呼。</p>'}
 ${r?.cast.includes(c.id)&&fullChronicle()?btn('查看空间内的进度','intentBoard','book','link',c.id):''}</details>`
}
function intentActor(c){return typeof c==='string'?who(c):c}
function intentStyle(c){
 if(c.voiceStyle&&c.voiceStyle!=='随性格')return c.voiceStyle;
 const text=c.personality||'';
 const named=[[/傲娇/,'傲娇'],[/嘴硬|口是心非/,'嘴硬心软'],[/寡言|沉默/,'寡言'],[/冷漠|冷淡|高冷|冷酷/,'冷淡'],[/温柔|体贴|温和/,'温柔'],[/活泼|开朗|热情/,'活泼'],[/文雅|斯文/,'文雅'],[/谨慎|警惕|多疑/,'谨慎'],[/直率|直爽/,'直率']].find(([re])=>re.test(text));
 if(named)return named[1];
 const t=c.traits||[];
 return t[0]<26?'寡言':t[3]>70?'直率':t[2]<30?'谨慎':t[6]>65?'温柔':t[0]>72?'活泼':'随性格'
}
function intentBans(c){
 return (c.voiceAvoid||'').split(/[、\n；;]+/).map(s=>s.trim()).filter(Boolean)
}
function maskVoice(c,text){
 const actor=intentActor(c);if(!actor)return String(text??'');
 if(silentRole(actor))return '';
 const s=String(text??'');
 return intentBans(actor).some(k=>s.includes(k))?'……':s
}
function intentEmotion(emotion){
 const k=String(emotion||'');
 if(/^(angry|anger|conflict|snap|mad)$|生气|愤怒|恼火|发火/.test(k))return 'voiceAngry';
 if(/^(nervous|anxious|strain|doubt|fear)$|紧张|不安|焦虑/.test(k))return 'voiceNervous';
 if(/^(lie|lying|deceive)$|撒谎|说谎|谎言/.test(k))return 'voiceLie';
 if(/^(love|confess|confession)$|示爱|表达爱意|表白|告白/.test(k))return 'voiceLove';
 return ''
}
function intentClean(s){return String(s||'').trim().replace(/^[“「『"']+|[”」』"']+$/g,'').trim()}
function intentPrefix(text){return !text||/[，。！？；、…—,.?!：:]$/.test(text)?text:text+'，'}
function characterLine(c,other,emotion,fallback){
 c=intentActor(c);other=intentActor(other);
 let body=intentClean(fallback);
 if(!c)return body;
 if(silentRole(c)||!body)return '';
 const style=intentStyle(c),key=intentEmotion(emotion);
 const addr=other?.id?intentCalls(c).find(([id])=>id===other.id)?.[1]:'';
 if(addr&&other.name&&body.startsWith(other.name))body=addr+body.slice(other.name.length);
 let prefix=key&&c[key]||'';
 if(!prefix&&c.voiceCatch)prefix=c.voiceCatch;
 if(!prefix&&c.voiceStyle&&c.voiceStyle!=='随性格'&&Math.random()<.45){
  prefix=({温柔:'慢慢来',嘴硬心软:'先说好',傲娇:'哼',谨慎:'等一下',文雅:'容我多说一句',活泼:'嘿',直率:'我直说了'})[style]||''
 }
 const start=intentClean(prefix);
 if(start&&!body.startsWith(start))body=intentPrefix(start)+body;
 if(addr&&!body.includes(addr))body=intentPrefix(addr)+body;
 const tail=c.voiceEnd?.trim();
 if(tail&&!body.endsWith('……')&&!body.replace(/[。？！!?]+$/,'').endsWith(tail))body=body.replace(/([。？！!?]*)$/,(_,s)=>tail+(s||'。'));
 return maskVoice(c,body)
}
const intentReplies={
 '温柔':['慢一点，我在听。','是不方便说吗？我可以等。','别急，咱们想想办法。'],
 '寡言':['嗯。','我听见了。','说下去。'],
 '直率':['别绕弯了，你怎么想？','有话就说。','要我做什么？'],
 '嘴硬心软':['真麻烦。好吧，我听着。','这次就陪你一会儿。','别多心，我刚好有空。'],
 '傲娇':['别看我，我可没在等。','你说吧，就听这一回。','谁好奇了？你接着说。'],
 '冷淡':['还有事？','说重点。','我知道了。'],
 '活泼':['然后呢？快说呀！','让我也听听！','你可别把后半句藏起来！'],
 '谨慎':['等等，还有谁知道？','让我再想一想。','你确定吗？'],
 '文雅':['愿闻其详。','还请说得明白些。','我想听听你的见解。'],
 '随性格':['我听着。','那你呢？','嗯，还有呢？']
};
function characterReply(c,other,emotion){
 c=intentActor(c);if(!c||silentRole(c))return '';
 const style=intentStyle(c),key=intentEmotion(emotion);
 const soft=['温柔','活泼','文雅'].includes(style),terse=['冷淡','寡言'].includes(style);
 const kind=key||emotion;
 const words=({
  rescue:style==='傲娇'?'谁救你了？我只是刚好路过。':style==='嘴硬心软'?'真麻烦。下次别让我再碰见这种事。':soft?'先别说话，让我看看你伤到哪里了。':style==='冷淡'?'你还有用。':terse?'不能丢下你。':'看见了，哪能不管？',
  voiceAngry:soft?'先让我一个人待会儿，行吗？':terse?'够了。':'我不想再听第二遍了。',
  voiceNervous:terse?'稍等。':'我……能不能从头再来一次？',
  voiceLie:terse?'没什么。':'哪有的事，你想多了。',
  voiceLove:terse?'别走，好吗？':'下一次，也让我陪着你吧。',
  care:soft?'你还好吗？要不要歇一会儿？':terse?'坐下，歇会儿。':style==='傲娇'?'我只是顺路，你可别多想。':'先顾好你自己。',
  risk:soft?'小心，别伤到自己。':terse?'当心。':'等下，先看清楚再走！',
  mystery:terse?'再看看。':'你有没有觉得哪里不太对？',
  bond:soft?'有你在，我安心多了。':terse?'谢了。':'这回可记着你了。'
 })[kind];
 return characterLine(c,other,emotion,typeof words==='string'?words:pick(intentReplies[style]||intentReplies.随性格))
}
function voicePrompt(c,cast=[]){
 c=intentActor(c);if(!c)return '';
 if(silentRole(c))return c.name+'不说话，只用动作回应。';
 const ids=new Set(cast.map(v=>typeof v==='string'?v:v.id));
 const pairs=intentCalls(c).filter(([id])=>ids.has(id)&&who(id)).map(([id,word])=>'称'+getLabel(id)+'为「'+word+'」');
 const signals=Object.entries(intentVoiceFields).filter(([k])=>!!c[k]).map(([k,v])=>v+'「'+c[k]+'」');
 const safe=s=>![c.intentSecret,c.secret,...intentBans(c)].some(k=>k&&s.includes(k));
 return c.name+'的口吻为'+intentStyle(c)+'。'+[...pairs,...signals].filter(safe).map(s=>s+'。').join('')+(c.voiceAvoid?'说话有避讳，原话无法确认时用动作代替。':'')
}

// Each slot is independently scheduled. Existing V3.5 wishes stay with the old
// scheduler unless their author explicitly starts an investigation here.
const intentStates=['尚未行动','准备中','寻访中','取舍中','暂告一段落','转入剧情','自行搁置'];
const intentWords=/调查|查明|追查|追寻|查清|查出|探查|研究|解开|破解|寻找|找回|探寻|探明|弄清|探究|查证|求证|揭开|打听|确认真相/;
function validIntentions(r,id){
 if(!('intentions' in r))return true;
 if(!Array.isArray(r.intentions))return false;
 const slots=new Set(),ids=new Set();
 for(const q of r.intentions){
  if(!q||typeof q!=='object'||Array.isArray(q)||Object.keys(q).some(k=>!['id','actor','slot','subject','stage','last','helper','site','line','event','pause','reason','tried','lift'].includes(k)))return false;
  if(!id(q.id)||!id(q.actor)||typeof q.slot!=='string'||!Object.hasOwn(intentSlots,q.slot)||typeof q.subject!=='string'||!q.subject.trim()||q.subject.length>2000)return false;
  if(!Number.isInteger(q.stage)||q.stage<0||q.stage>=intentStates.length||!Number.isSafeInteger(q.last)||q.last< -1||['pause','tried','lift'].some(k=>typeof q[k]!=='boolean'))return false;
  if(['helper','site','line','event'].some(k=>q[k]!==''&&!id(q[k]))||typeof q.reason!=='string'||q.reason.length>400)return false;
  if(q.slot==='secret'&&(q.line||q.helper)||q.stage===5&&!q.line)return false;
  const key=q.actor+':'+q.slot;
  if(slots.has(key)||ids.has(q.id))return false;
  slots.add(key);ids.add(q.id)
 }
 return true
}
function intentSet(r,c){
 const profile=intentProfile(c);
 return Object.keys(intentSlots).flatMap(slot=>{
  const subject=profile[slot].trim();
  if(!subject)return [];
  const row=r?.intentions?.find(q=>q.actor===c.id&&q.slot===slot&&q.subject===subject);
  const legacy=slot==='long'&&!c.intentLong;
  return [{actor:c.id,c,slot,subject,profile,row,legacy}]
 })
}
function intentEnsure(r,p){
 if(p.row)return p.row;
 const {actor,subject,slot}=p;
 const old=(r.intentions||[]).findIndex(q=>q.actor===actor&&q.slot===slot);
 const row={id:uid(),actor,slot,subject,stage:0,last:-1,helper:'',site:'',line:'',event:'',pause:false,reason:'',tried:false,lift:false};
 if(old>=0)r.intentions[old]=row;
 else (r.intentions||(r.intentions=[])).push(row);
 return p.row=row
}
function intentReady(r,id){
 const p=getPerson(r,id);
 return !!(p&&who(id)&&r.cast.includes(id)&&!p.asleep&&canJoin(r,id)&&(!r.map||lifeAt(r,p)))
}
function intentBlocked(p){
 const {c,profile,subject}=p,limits=[profile.limit,c.locks||''].join('。');
 const noHelp=/不(?:能|可|许|会|再|想|要|准|得|愿|向|找人|去|让|主动|跟|对|去找|去向){0,4}[^。；，]{0,6}(?:求助|帮忙|透露|告诉|说出|透露|打听|开口)|独自完成|保密|独来独往|只能自己/.test(limits);
 const noProbe=/不[^，。；]{0,4}(?:调查|探究|追查|打听|查明)/.test(limits);
 const clauses=limits.split(/[、，。；\n]+/).map(s=>s.trim().replace(/^(?:绝不|永不|从不|不能|不会|禁止|不许|不可|不得|不要|拒绝|不再|不)/,'')).filter(s=>s.length>=2);
 return {noHelp:noHelp||p.slot==='secret'||!!silentRole(c),noProbe:noProbe||p.slot==='secret',conflict:clauses.some(k=>subject.includes(k)&&/不|禁止|拒绝/.test(limits))||noProbe&&intentWords.test(subject)}
}
function intentCandidate(r,p,now){
 const q=p.row;
 if(p.legacy||q?.pause||q?.stage>=4||q?.last>=0&&Math.floor(q.last/24)===roomDay(r))return 0;
 if(!intentReady(r,p.actor))return 0;
 const person=getPerson(r,p.actor);
 if(person.lifeOrder||person.lifeManual>worldMinutes(r)||person.activity==='等待赴约')return 0;
 const elapsed=q?.last>=0?now-q.last:Infinity;
 const delay=({'缓办':48,'平常':20,'紧要':12})[p.profile.urgency];
 if(elapsed<delay||person.energy<7&&p.profile.urgency!=='紧要')return 0;
 const priority=intentPriorityNames.indexOf(p.profile.priority);
 const favored=priority===Object.keys(intentSlots).indexOf(p.slot)+1;
 const {mind:m,traits:t}=psyche(r,p.actor);
 const motive=p.slot==='short'?t[2]+m[4]:p.slot==='long'?t[11]+t[1]:100-t[8]+(100-t[7]);
 const rest=person.energy<25||m[1]>80;
 return (q?.lift?1000:favored?160:20)+(p.profile.urgency==='紧要'?27:0)+Math.round(motive/8)+Math.min(28,Number.isFinite(elapsed)?elapsed/4:4)+(q?.stage||0)*4-(rest?16:0)
}
function intentSite(r,p){
 if(!r.map)return;
 const actor=getPerson(r,p.actor),c=p.c,places=r.map.places;
 const named=places.find(s=>p.subject.includes(s.name)&&s.name.trim().length>=2);
 const peer=w.chars.find(x=>x.id!==p.actor&&p.subject.includes(x.name));
 const remembered=peer&&lifeRemember(r,actor).get(peer.id);
 const avoid=s=>lifeMatch(s,c.lifeShun)||[p.profile.limit,c.locks].some(v=>v&&v.includes(s.name)&&/不|拒绝|禁止/.test(v));
 const target=named||(remembered&&lifePosition(r,remembered))||(intentWords.test(p.subject)&&places.find(s=>s.type==='阅读'&&!avoid(s)&&lifeOpen(s,worldMinutes(r),r)&&lifePermitted(s,p.actor)));
 if(!target||target.id===actor.at||avoid(target))return;
 const path=lifeRoute(r,p.actor,target.id);
 if(path.error||path.eta-worldMinutes(r)>120)return;
 const due=indexRoom(r).arcs.some(line=>line.origin.arc==='pledge'&&stageOf(line)==='vow'&&[line.origin.a,line.origin.b].includes(p.actor)&&whenDue(line.origin)<=path.eta+120);
 if(due)return;
 return {target,path}
}
function intentAlly(r,p){
 const {actor,c}=p;
 const companions=r.cast.filter(id=>id!==actor&&id!==c.lifeAvoid&&who(id)?.lifeAvoid!==actor&&intentReady(r,id)&&canMeet(r,actor,id)&&trustOf(r,actor,id)>=55);
 const t=psyche(r,actor).traits;
 const score=id=>trustOf(r,actor,id)+(id===c.lifeSeek?25:0)+(p.subject.includes(getLabel(id))?50:0);
 const ally=companions.sort((a,b)=>score(b)-score(a))[0];
 if(ally&&(t[0]+t[7]+score(ally)>=130||p.profile.urgency==='紧要'))return ally
}
function intentLine(r,p){
 const q=intentEnsure(r,p);
 if(q.line||p.slot==='secret'||!intentReady(r,p.actor)||intentBlocked(p).conflict||intentBlocked(p).noProbe)return;
 q.tried=true;
 const line=startGoalLine(r,p.actor,p.subject);
 if(!line?.id)return;
 const n=getLabel(p.actor),wish='「'+trim(p.subject,80)+'」';
 const event=weaveEvent(r,{a:p.actor,b:'',goalId:q.id,title:'决定亲自查下去',summary:n+'反复想了想'+wish+'，决定亲自着手调查。',ending:'从眼下确实知道的事开始，不把猜测当成答案。',fact:n+'决定继续调查'+wish+'。',tag:'mystery',delta:0});
 Object.assign(q,{stage:5,line:line.id,pause:false,lift:false,last:r.time,event:event?.id||q.event,reason:'已将目标交给剧情线继续推进。'});
 return line
}
function intentScene(r,p){
 const {actor:a,c,slot,subject,profile}=p,q=intentEnsure(r,p);
 const {traits:t,mind:m}=psyche(r,a),guard=intentBlocked(p);
 const s='「'+trim(subject.replace(/[。！？]+$/,''),85)+'」',n=c.name;
 const place=siteFor(r,a)?.name||r.sceneName||r.name,urgent=profile.urgency==='紧要',privatePlan=slot==='secret';
 let title='',summary='',ending='',fact='',b='',tag='calm',delta=0,motion,stage=q.stage+1,helper=q.helper;
 if(guard.conflict){
  stage=6;title='不肯越过的那一步';
  summary=n+'刚把'+s+'写下，就在旁边添了一条不能违背的原则。';
  ending='这条路走不通。'+n+'把原先的安排划掉，决定等找到别的办法再说。';
  fact=n+'因坚持底线，暂时搁置了'+s+'。'
 }else if(!q.stage){
  const other=intentSet(r,c).find(v=>v.slot!==slot&&v.slot!=='secret'&&!v.legacy&&!v.row?.pause&&!(v.row?.stage>=4));
  title=privatePlan?'没写在明处的打算':other?'先做哪一件事':urgent?'等不到明天':'今天的第一步';
  if(other){
   summary=n+'本来还在考虑「'+trim(other.subject,50)+'」，转念又想起了'+s+'。';
  }else summary=privatePlan?n+'等脚步声远去，才在心里重新过了一遍'+s+'。':n+'在'+place+'停了一会儿。这些天，有件事总在心里打转。'+s+'。';
  ending=(urgent?'再耽误下去，恐怕就错过了。':t[2]<40?'先把最容易出错的一步想清楚。':t[1]>60?'得先弄清手上有什么，还缺什么。':'只在心里想，事情不会自己往前走。')+
   (profile.cost?n+'掂量着自己愿意承担的代价。'+trim(profile.cost,80)+'。':privatePlan?n+'决定先守口如瓶。':n+'给自己留出了一段时间。');
  fact=n+'决定优先着手'+s+'。'
 }else if(q.stage===1){
  motion=intentSite(r,p);
  if(motion){
   title='换个地方找找';
   summary=n+'反复想起'+s+'，打算亲自去'+motion.target.name+'看看。';
   ending=t[2]<43?'先把往返的路在心里过了一遍。能不能碰到想见的人，还说不准。':'比起留在这里猜，走一趟兴许能有收获。';
   fact=n+'为了'+s+'，准备前往'+motion.target.name+'。'
  }else{
   const practice=/学习|练习|练成|学会|掌握|修炼|成为/.test(subject);
   title=practice?'再试一遍':intentWords.test(subject)?'尚未证实的猜想':'先做最小的一步';
   summary=n+'在'+place+'重新思量'+s+'。';
   ending=practice?'最不熟练的地方，'+n+'特意放慢速度，又单独练了一次。':intentWords.test(subject)?n+'把自己亲眼见过的事逐一理清，剩下的猜想，暂时一个也不能当真。':n+'试着把事情拆开，挑了最容易办到的一步。剩下的部分得另找办法。';
   fact=n+'在'+place+'为'+s+'做了准备。'
  }
 }else if(q.stage===2){
  b=guard.noHelp?'':intentAlly(r,p)||'';
  if(b){
   const other=who(b),v=other.name,mt=psyche(r,b).traits;
   const refuses=/不(?:愿|得|许|再|可|能|会)?(?:帮|参与|插手|干预)/.test((other.intentLimit||'')+(other.locks||''));
   // The listener compares a new request with their own stated goals only.
   // No secret agenda, schedule or unshared third-party knowledge is consulted.
   const align=intentSet(r,other).filter(v=>v.slot!=='secret'&&!v.row?.pause&&v.row?.stage!==6).map(v=>intentMatch(subject,v.subject));
   const conflict=align.includes('利益冲突'),same=align.includes('共同目标');
   const yes=!conflict&&!refuses&&trustOf(r,b,a)+mt[10]/2+mt[6]/4+(same?18:0)>=68&&getPerson(r,b).energy>10;
   const prior=mindOf(r,a).history.slice(-80).reverse().find(x=>x.event.goalId&&x.event.a===a&&x.event.b===b);
   const ask=characterLine(c,other,t[3]<35?'nervous':'calm',prior?'还想听听你的意见，方便吗？':t[3]>65?'帮我看看，哪一步最容易出错？':'能不能帮我想想办法？');
   const answer=characterLine(other,c,yes?'care':'calm',conflict?'抱歉，这一点我恰好跟你想的相反。':same&&yes?'巧了，我也一直想办这件事。咱们一起吧。':yes?prior?'这回咱们换个办法试试。':'把最难的那一步留给我看看。':'这件事，我恐怕帮不上忙。');
   const response=silentRole(other)||answer==='……'?v+(yes?'点头应下。':'缓缓摇头。'):v+'说：“'+answer+'”';
   // A request never transmits the subject of a private plan.
   title=conflict?'走向相反的方向':same&&yes?'原来想到了一处':prior?'再问一次':yes?'有人愿意搭把手':'没能说出口的下一句';
   summary=n+'在'+place+'遇见'+v+'，把'+s+'的打算说了出来。'+(ask?'“'+ask+'”':'');
   ending=response+(yes?'这一次，'+n+'不用一个人想破脑袋了。':n+'没有追问理由，给对方让开了路。');
   fact=n+'曾就'+s+'向'+v+'求助，'+v+(yes?'愿意帮忙。':'婉拒了。');
   helper=yes?b:'';tag=conflict?'conflict':yes?'care':'calm';delta=conflict?-2:yes?(same?3:2):0
  }else{
   title=privatePlan?'只留给自己的决定':guard.noHelp?'不愿开口的缘由':'一个人的办法';
   summary=n+'想起'+s+'，心里又过了一遍先前的安排。';
   ending=privatePlan?'只要向旁人打听，就难免有人猜到自己的用意。'+n+'把那句话留在了心里。':guard.noHelp?'这一回，'+n+'决定凭自己的力量试试。':q.site?'上次特意挑了一条路。这次，'+n+'想先弄清自己究竟要找什么。':n+'想起一路上遇到的人，却没有找到合适的时机开口。下次，不妨换个办法。';
   fact=n+'决定继续独自处理'+s+'。'
  }
 }else{
  const stress=m[1]>80||getPerson(r,a).energy<18;
  const doubt=!urgent&&t[11]<52&&stress&&!q.helper;
  if(!doubt&&r.autoLines!==false&&openLines(r).length<3&&!guard.noProbe&&!q.tried&&intentWords.test(subject)&&intentLine(r,p))return r.log[0];
  stage=doubt?6:4;
  title=doubt?'先松一松手':q.helper?'有人接住了那句话':profile.cost?'掂量过代价以后':'留待下一步';
  summary=n+'重新审视'+s+'。'+(q.helper?getLabel(q.helper)+'那天愿意出手相助，一直让人记在心里。':'');
  ending=doubt?'连着几日的疲惫让人分了神。'+n+'决定先放下这件事，缓一缓再做打算。':
   profile.cost?'「'+trim(profile.cost,70)+'」。想到这份代价，'+n+'把眼下可以做的事和还要等的事分开，没再贸然往前。':
   privatePlan?'到今天为止，这个打算仍被'+n+'好好藏着。接下来该等一个合适的时机了。':
   n+'把能准备的事都过了一遍。事情还没有定论，好在再提起它时，已经知道从哪儿着手了。';
  fact=n+(doubt?'因疲惫暂时搁置了':'完成了这一轮准备，仍在等待时机推进')+s+'。'
 }
 const event=weaveEvent(r,{a,b,title,summary,ending,fact,tag,delta,goalId:q.id});
 if(!event)return;
 Object.assign(q,{stage,last:r.time,event:event.id,helper,lift:false,reason:trim(fact,200)});
 if(motion){
  q.site=motion.target.id;
  lifeGo(r,getPerson(r,a),motion.target,motion.path,'四处看看','按自己的打算走一趟。',60)
 }
 return event
}
function goalTick(r){
 if(!r||r.minute||![9,14,20].includes(r.time%24))return;
 const busy=new Set((r.intentions||[]).filter(q=>q.last>=0&&Math.floor(q.last/24)===roomDay(r)).map(q=>q.actor));
 const candidates=[];
 for(const id of r.cast){
  const c=who(id);if(!c||busy.has(id)||!(c.intentLong||c.intentShort||c.intentSecret))continue;
  for(const plan of intentSet(r,c)){
   const score=intentCandidate(r,plan,r.time);
   if(score>0)candidates.push({plan,score})
  }
 }
 if(!candidates.length)return;
 candidates.sort((a,b)=>b.score-a.score);
 return intentScene(r,candidates[0].plan)
}

function forgetRoomIntent(r,id){
 if(!r.intentions)return;
 r.intentions=r.intentions.filter(q=>q.actor!==id);
 for(const row of r.intentions)if(row.helper===id)row.helper=''
}
function intentMatch(x,y){
 const simple=s=>s.trim().replace(/^[我想要计划准备将把去]+/,'').replace(/[，。；、\s！!？?]/g,'');
 const a=simple(x),b=simple(y);
 if(a===b&&a.length>=2)return '共同目标';
 const verbs=[['保护|保全|守护|保住|保存|留下|保留|修复','摧毁|毁掉|毁坏|拆掉|拆除|破坏|毁灭|烧掉|销毁'],['隐瞒|掩盖|保守|隐藏|藏起|守住','公开|揭露|揭开|公布|曝光|泄露'],['放走|解救|释放|救出','囚禁|关押|抓捕|抓住'],['找到|寻找|找回|查明|调查|追查','藏起|隐藏|掩盖']];
 for(const [first,second] of verbs){
  const parse=s=>{
   for(const [i,v] of [first,second].entries()){
    const m=s.match(new RegExp('^(?:'+v+')(?:这|那)?(.{2,})$'));
    if(m)return [i,m[1]]
   }
  };
  const u=parse(a),v=parse(b);
  if(u&&v&&u[1]===v[1])return u[0]===v[0]?'共同目标':'利益冲突'
 }
 return ''
}
function goalRelation(r,a,b){
 if(!fullChronicle()||!who(a)||!who(b))return '';
 const items=[],seen=new Set();
 const active=p=>!p.row?.pause&&p.row?.stage!==6;
 for(const x of intentSet(r,who(a)).filter(active))for(const y of intentSet(r,who(b)).filter(active)){
  const relation=intentMatch(x.subject,y.subject);
  if(!relation||seen.has(relation))continue;
  seen.add(relation);
  const label=p=>getLabel(p.actor)+' · '+(p.slot==='secret'?'秘密计划':'目标')+'「'+trim(p.subject,55)+'」';
  items.push([relation,label(x)+'　'+label(y)])
 }
 for(const [actor,helper] of [[a,b],[b,a]]){
  const shared=intentSet(r,who(actor)).find(p=>p.row?.helper===helper);
  if(shared)items.push(['曾经互助',getLabel(helper)+'曾答应帮'+getLabel(actor)+'处理「'+trim(shared.subject,55)+'」。'])
 }
 if(!items.length)return '';
 return `<section class="intentRelation">${items.map(([k,v])=>'<p><b>'+k+'</b>'+esc(v)+'</p>').join('')}<small>按当前档案和实际经历对照，不会让双方自动得知彼此的打算。</small></section>`
}
function intentCard(r,p){
 const q=p.row,stage=q?.stage||0,actor=p.actor,slot=p.slot;
 const status=q?.pause?'已暂停':q?.lift?'优先行动':p.legacy&&stage===0?'已有心愿':intentStates[stage];
 const controls=[];
 const go=(label,act,icon='')=>btn(label,act,icon,'link',actor,'data-slot="'+slot+'"');
 const story=q?.line&&getLine(r,q.line);
 if(stage<4&&!p.legacy){
  if(!q?.pause)controls.push(go(q?.lift?'取消优先':'优先行动','intentFirst',q?.lift?'check':'star'));
  controls.push(go(q?.pause?'恢复行动':'暂停计划','intentPause',q?.pause?'run':'pause'))
 }
 if(stage===6&&!intentBlocked(p).conflict)controls.push(go('重新考虑','intentResume','refresh'));
 if(!story&&stage!==5&&slot!=='secret'&&!q?.pause&&!intentBlocked(p).noProbe&&!intentBlocked(p).conflict)controls.push(go('转为调查线','intentStart','flow'));
 if(q?.event&&r.log.some(l=>l.id===q.event))controls.push(btn('回看行动','calendarEvent','book','link',q.event,'data-room="'+esc(r.id)+'"'));
 const state=story?'剧情 · '+loomStages[story.phase]:status;
 const note=story?story.title:q?.reason||(!p.legacy?'等待合适的行动时机。':'来自档案中的心愿，可以转为调查线。');
 const stamp=q&&q.last>=0?shortDate(Math.floor(q.last/24))+' · ':'';
 return `<article class="intentCard"><div><small>${intentSlots[slot]}</small><span>${esc(state)}</span></div>
 <b>${esc(p.subject)}</b><p>${esc(stamp+note)}</p>
 ${controls.length?'<div class="intentControls">'+controls.join('')+'</div>':''}</article>`
}
function goalSummary(r,selected=''){
 if(!r||!fullChronicle())return '';
 const actors=r.cast.filter(who).filter(id=>!selected||selected===id);
 const groups=actors.map(id=>{
  const c=who(id),plans=intentSet(r,c),pref=intentProfile(c);
  if(!plans.length)return '';
  const note=[pref.priority,pref.urgency].join(' · ');
  return `<details class="intentActor" ${selected||actors.length===1?'open':''}><summary>${ava(c)}<b>${esc(c.name)}</b><small>${esc(note)}</small></summary>
  ${plans.map(p=>intentCard(r,p)).join('')}</details>`
 }).join('');
 return `<section class="intentGroup"><p class="intentTip">${groups?'每位角色每天至多推进一次计划。优先行动会影响下一次选择，睡眠、在途和手动行程中的角色暂不行动。':'在角色档案的「目标与行动计划」填写近期目标、长期目标或秘密计划，角色就会自行安排。'}</p>${groups}</section>`
}
let intentFocusId='';
actions.intentBoard=(id='')=>{
 const r=activeRoom();
 if(!r||!fullChronicle())return;
 intentFocusId=r.cast.includes(id)?id:'';
 if(atDesk41()&&intentFocusId)return actorPlan41(r,intentFocusId);
 const close=page==='space'?btn('返回','weaveHub','back'):btn('关闭','close');
 const right=intentFocusId?btn('所有计划','intentBoard','users','btn soft'):btn('完成','close','check','btn primary');
 show('角色行动计划',goalSummary(r,intentFocusId),close+right,'medium')
};
function intentControl(actor,el,change){
 const r=activeRoom();
 if(!r||!fullChronicle()||!r.cast.includes(actor)||!who(actor))return;
 const p=intentSet(r,who(actor)).find(q=>q.slot===el?.dataset.slot);
 if(!p)return;
 const result=change(r,p);
 if(result===false)return;
 save();render();
 actions.intentBoard(actor);
 if(typeof result==='string')toast(result)
}
actions.intentFirst=(actor,el)=>intentControl(actor,el,(r,p)=>{
 const q=intentEnsure(r,p),lift=!q.lift;
 for(const other of r.intentions)if(other.actor===actor)other.lift=false;
 q.lift=lift;
 return lift?'下次优先尝试这项计划':'已恢复角色自主选择'
});
actions.intentPause=(actor,el)=>intentControl(actor,el,(r,p)=>{
 const q=intentEnsure(r,p);
 q.pause=!q.pause;q.lift=false;
 return q.pause?'已暂停这项计划':'已恢复行动'
});
actions.intentResume=(actor,el)=>intentControl(actor,el,(r,p)=>{
 const q=intentEnsure(r,p);
 if(q.stage!==6||intentBlocked(p).conflict)return false;
 q.stage=1;q.pause=false;q.reason='打算换个办法再试一回。';q.helper='';q.site='';
 return '计划将重新推进'
});
actions.intentStart=(actor,el)=>intentControl(actor,el,(r,p)=>{
 if(!intentReady(r,actor)){toast('请等角色醒来并抵达地点后再开始。');return false}
 if(p.row?.line||p.slot==='secret'){toast('这个计划不能重复公开。');return false}
 const line=intentLine(r,p);
 if(!line){toast('暂时无法转入调查，请检查已有剧情、底线与同伴。');return false}
 return '已转入剧情「'+trim(line.title,26)+'」'
});
