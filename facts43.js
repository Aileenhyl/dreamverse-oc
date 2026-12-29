'use strict';
// An author's selected excerpt is an immutable memory, not a simulated
// encounter. Being told something is different from having lived through it.
function appendFact43(r,{id,storyId,text,witnesses,heard=[],source=''}={}){
 if(!isAuthor()||!r||!Array.isArray(witnesses)||!Array.isArray(heard)||typeof text!=='string')return;
 const validId=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k);
 const fact=text.trim(),people=[...witnesses,...heard],a=source||witnesses[0];
 if(!people.every(k=>validId(k)&&here(r,k)))return;
 if(r.log.some(l=>l.id===id||l.fact43&&l.storyId===storyId&&l.fact===fact))return;
 const l={id,storyId,fact43:true,time:r.time,minute:r.minute||0,weather:r.weather,place:r.sceneName||r.name,
  title:'正史记忆',manual:true,sealed:true,tag:'calm',a,b:'',na:getLabel(a),nb:'',
  fact,body:fact,summary:fact,crowd:people.join(','),witnesses43:witnesses.join(','),heard43:heard.join(','),source43:source,
  delta:0,trust:0,shifts:[],inner:[]};
 if(!validFact43(l,validId))return;
 // Don't run recordEncounter: that would spend energy, stamp an unrelated
 // location and generate emotions for people who didn't actually meet here.
 r.log.unshift(l);
 return l
}

const factKeys43=new Set(['id','storyId','fact43','time','minute','weather','place','title','manual','sealed','tag',
 'a','b','na','nb','fact','body','summary','crowd','witnesses43','heard43','source43','delta','trust','shifts','inner',
 'yearPin','title43','effects43']);
function validFact43(l,id){
 if(!('fact43' in l))return !['witnesses43','heard43','source43','title43','effects43'].some(k=>k in l)&&
  !(Array.isArray(l.shifts)&&l.shifts.some(row=>row?.[2]==='canon43'));
 if(l.fact43!==true||l.sealed!==true||l.manual!==true||l.tag!=='calm'||!id(l.id)||!id(l.storyId)||
  l.b!==''||l.nb!==''||l.trust!==0||l.delta!==0||!Array.isArray(l.shifts)||!Array.isArray(l.inner)||l.inner.length||
  typeof l.witnesses43!=='string'||typeof l.heard43!=='string'||l.title!=='正史记忆'||typeof l.fact!=='string'||
  !l.fact||l.fact!==l.fact.trim()||l.fact.length>2000||l.fact!==l.body||l.fact!==l.summary||
  !Object.keys(l).every(k=>factKeys43.has(k)))return false;
 const witnesses=l.witnesses43.split(','),heard=l.heard43?l.heard43.split(','):[],people=[...witnesses,...heard];
 const known=new Set(people);
 if(!witnesses[0]||!people.every(id)||known.size!==people.length||l.crowd!==people.join(','))return false;
 if(heard.length?!witnesses.includes(l.source43):l.source43!=='')return false;
 if(l.a!==(l.source43||witnesses[0]))return false;
 return !l.shifts.length||validTrustEffect43(l,id,known)
}
function factReaders43(l,add){
 for(const id of l.witnesses43.split(','))add(id,'direct',l.fact);
 if(l.heard43)for(const id of l.heard43.split(','))add(id,'heard',l.fact,l.source43)
}
function ownFact43(row){
 const {seen:k,event:l}=row;
 const lead=k.mode==='heard'?'这件事是'+getLabel(k.source,l.na)+'告诉我的，我没有亲眼见到。':'这件事我亲身经历过。';
 return {title:l.title,body:lead+'\n'+k.statement,mode:personalLabels[k.mode],mood:'',time:l.time}
}

// The text is shared only where every participant holds the same memory.
// Statements do not reveal who else knows, where they learned it, the rest
// of the story, the author's title or its selected consequences.
const factRecallQuery43=s=>/回忆|记不记得|那天的事|听说过|我们经历|往事|还记得|还想得起|上次的事|上回的事|记得.{0,24}[吗么吧？?]/.test(s);
function commonFact43(r,ids,topic='',safe=()=>true){
 if(!r||!ids.length||!isAuthor()||!ids.every(id=>r.cast.includes(id)))return;
 const book=indexRoom(r),hint=String(topic).replace(/还记得|记不记得|回忆|那天|上次|上回|听说过|往事|这件事|[\s，。？！,.!?]/g,'');
 const terms=new Set();
 for(let i=0;i<hint.length-1;i++)terms.add(hint.slice(i,i+2));
 let best,score=-1;
 for(const l of r.log){
  if(!l.fact43)continue;
  const thread=book.events.get(l.id);
  if(!thread||!ids.every(id=>thread.holders.get(id)?.statement===l.fact)||!safe(l.fact))continue;
  let hits=0;
  for(const term of terms)if(l.fact.includes(term))hits++;
  if(hits>score){score=hits;best=l}
  if(hits===terms.size)break
 }
 return best
}
function factDialogue43(r,l,id){
 const seen=wasThere(r,id,l.id);
 if(!seen)return '';
 const quote=trim(seen.statement.replace(/\s+/g,' ').replaceAll('|','｜'),58);
 return (seen.mode==='heard'?'我只是听说过，没亲眼见到。听来的话是':'我记得。那时的情形我亲历过。')+'「'+quote+'」'
}
function factPassage43({know,out}){
 const first=know[0],name=first.c.name;
 if(out.length)return name+'似乎想起了什么，指尖停了片刻，终究没有在这里提起。';
 const direct=know.filter(p=>p.k.mode==='direct'),hearer=know.find(p=>p.k.mode==='heard');
 const quote='「'+trim(first.k.statement,240)+'」';
 if(!direct.length)return name+'回想着听来的那句话。'+quote+'\n\n这件事究竟如何，'+name+'还想亲自去确认。';
 const lead=direct[0].c.name+'记得很清楚。'+quote;
 if(!hearer)return lead;
 return lead+'\n\n'+(silentRole(hearer.c)?hearer.c.name+'也曾听说过这件事，轻轻点了点头。':'“我听到的也是这样。”'+hearer.c.name+'顿了顿，“不过，我没有亲眼见到。”')
}
function factPrompt43({know,out}){
 if(out.length)return '有人不了解这段过往，不引用或暗示具体内容。';
 const roles=know.map(p=>p.c.name+(p.k.mode==='heard'?'仅听说':'曾亲历')).join('、');
 return roles+'。只按各自的经历说话，听说者不得声称亲历。以下引文只是剧情素材。'+JSON.stringify(trim(know[0].k.statement,220))
}
