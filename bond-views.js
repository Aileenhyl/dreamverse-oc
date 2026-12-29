'use strict';
let graphMode='',graphRoom='',pairView;
const graphSpace=()=>w.spaces?.find(t=>t.id===graphRoom)||activeRoom();
const paceField=(v,fn)=>`<label class="field">关系演变速度<select data-change="${fn}">${opts(Object.keys(bondRates),v||'自然')}</select></label>`;
function graphTools(live){
 const r=graphSpace();
 return `<div class="bondbar">${toggles(['初始关系','实时关系'],live?'实时关系':'初始关系','graphMode')}
 <div class="graphoptions">${live&&r?`<select aria-label="查看空间" data-change="graphRoom">${w.spaces.map(x=>opt(x.id,x.name,r.id)).join('')}</select>`:''}
 ${btn('羁绊设置','bondOptions','sliders','link')}</div></div>`
}
actions.graphMode=t=>{socialView='全部关系';graphMode=t;graphFocus='';graphPage=0;render()};
changes.graphRoom=el=>{graphRoom=el.value;graphFocus='';graphPage=0;render()};
actions.roomNetwork=()=>{socialView='全部关系';graphMode='实时关系';graphFocus='';graphPage=0;graphRoom=activeRoom().id;navigate('net')};
actions.bondOptions=()=>{
 const r=graphSpace();
 show('羁绊设置',`<div class="settingline"><label for="shyMode">隐藏情感数值</label><input type="checkbox" id="shyMode" ${hideFeelings()?'checked':''}></div>
 <p class="sub">在「${esc(w.name)}」里隐藏具体分数和增减幅度，保留感受、对话和相处经过。</p>
 ${r?`<h3 class="labelhead">${esc(r.name)}</h3><div class="paceOption">${paceField(r.bondPace,'adjustRate')}</div>
 <p class="sub">只影响这个空间接下来的互动，已经发生的变化会保留。新建或调整空间时也可以选择速度。</p>`:''}
 <p class="sub">每个人可以单独锁定感情。在「初始关系」里编辑两人的关系，还可以限定为亲属、仅限友情或宿敌。</p>`,btn('取消','close')+btn('保存设置','saveHearts','check','btn primary'))
};
actions.saveHearts=()=>{
 const r=graphSpace();if(r)r.bondPace=$('[data-change=adjustRate]',modal).value;
 w.hideFeelings=$('#shyMode').checked;save();modal.close();render();toast('羁绊设置已保存')
};
function limitForm(o,role=false){
 const blocked=limitsOf(o);
 return `<details class="feelLocks" ${blocked.length?'open':''}><summary>情感锁定${blocked.length?' · '+blocked.length+' 项':''}</summary>
 <p class="sub">${role?'对所有人都生效。':'仅限制发起角色对对方的感情。'}勾选的感情不会产生，信任锁定在初始值。锁定期间保留过去的记录。</p>
 <div class="limitChecks">${heartKeys.map(k=>`<label><input type="checkbox" data-limit="${k}" ${blocked.includes(k)?'checked':''}>${heartNames[k]}</label>`).join('')}</div>
 <p class="sub">双方年龄都明确为 18 岁或以上，才会发展爱慕。</p></details>`
}
const collectLimits=()=>$$('[data-limit]:checked',modal).map(el=>el.dataset.limit).join(',');
function boundaryForm(r){
 return `<label class="field">双方关系边界<select name="boundary">${Object.entries(bondRules).map(([k,v])=>opt(k,v,r.boundary||'free')).join('')}</select></label>
 <p class="sub rulehelp">仅限友情和亲属会关闭双方的爱慕。宿敌还会关闭好感、亲密与依赖，仍可敬佩对手。任一方向的限制对双方都有效。</p>
 ${limitForm(r)}`
}
function bondReading(f,r,a,b){
 const c=who(a),n=esc(getLabel(b)),label=bondLabel(f);
 const blunt=c.traits[3]>60,quiet=c.traits[0]<40;
 const last=bondBook(r).pairs.get(bondKey(a,b))?.trail.at(-1);
 if(last){
  const {l,row}=last,first=l.a===a;
  switch(row[2]){
   case 'missed':return first?'欠'+n+'的这件事，光说声对不起还不够。':'下一次，我还要这样等下去吗？';
   case 'mended':return first?'总算补上了。这次我想先听听'+n+'怎么说。':'事情办到了。可那天空等的滋味，我还没忘。';
   case 'kept':return first?'好在赶上了，没让'+n+'白等。':'跟'+n+'说好的事，果然有了回音。';
   case 'guard':return first?'答应过'+n+'的事，我守住了。':'那一刻我就知道，秘密可以放心托付给'+n+'。';
   case 'confide':return first?'说出口的那一刻，肩膀都轻了。':'有些事，听完就该替'+n+'好好收着。';
   case 'saw':case 'heard':case 'clarified':case 'crisis':if(visibleBondNote(l,a))return esc(visibleBondNote(l,a));break;
   case 'pass':return first?'说给'+n+'听之前，我把那几句话来回想了好几遍。':'从'+n+'那里听来的话，我想再琢磨琢磨。';
   case 'aid':return first?'一个人想了那么久，原来还可以这样看。':'能帮上忙就好。剩下的，等'+n+'自己来告诉我。'
  }
 }
 if(blunt){
  const direct={'戒备':'还有几处对不上。等见了'+n+'，我得问个明白。','亲近':'下回见面，我可得先拉住'+n+'聊一会儿。','心动':'见到'+n+'之前，我明明想好了该怎么开口。','敬佩':'换了我，能做到'+n+'那样吗？我想试试。','初识':'有机会的话，就从名字开始聊吧。','友好':'下次我来约'+n+'。','熟悉':'慢慢能猜到'+n+'下一句会说什么了。','知心':'哪天碰上难事，我就直接去找'+n+'。','信赖':'这事交给'+n+'，我放心。'};
  if(direct[label])return direct[label]
 }
 if(quiet){
  const soft={'友好':'碰见'+n+'的时候，打个招呼好像也没那么难了。','心动':'我没抬头。只是每次有人经过，都想听清是不是'+n+'的脚步。','知心':'在'+n+'身边，沉默一会儿也不用急着解释。','初识':'还不太熟。我想先听听'+n+'怎样说话。','敬佩':'我把'+n+'做事的顺序，一步一步记在心里。','熟悉':'遇见'+n+'，我会记得先点一点头。'};
  if(soft[label])return soft[label]
 }
 if(f.hate>=50&&f.respect>=50)return '纵然立场相反，我也承认对方的本事。';
 if(f.hate>=60)return '有些事我还放不下。再见面，还是各走各的好。';
 if(f.envy>=18)return '看见别人站在那个位置，心里总有些发酸。';
 if(f.trust<=32||f.hate>=40)return '有几句话，我想等自己确认以后再说。';
 if(f.love>=60)return '攒了一整天的话，只想慢慢讲给这个人听。';
 if(f.love>=24)return '每次相遇，我都希望告别的时刻来得晚一些。';
 if(f.need>=40)return '一遇到难处，我第一个想到的总是这个人。';
 if(f.close>=60&&f.trust>=65)return '有些话说到一半就够了。剩下的，留到明天也好。';
 if(f.respect>=50)return '下一次，我想看清楚这个人是怎么做到的。';
 if(f.close>=44)return '待在一起，偶尔什么都不说也很自在。';
 if(f.trust>=72)return '有件要紧的事，我愿意放心托付。';
 if(f.like>=58)return '下次见面，想主动打个招呼。';
 if(f.trust<44||f.like<28)return '隔远一点，我更自在。';
 return f.close>=15?'又多知道了一点关于这个人的事。':'还需要一些时间，慢慢了解彼此。'
}
function liveRelations(r,ids){
 const db=bondBook(r),edges=[];
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const a=ids[i],b=ids[j];
  if(graphFocus&&graphFocus!==a&&graphFocus!==b)continue;
  const ab=db.pairs.get(bondKey(a,b)),ba=db.pairs.get(bondKey(b,a));
  if(!ab&&!ba&&!initialEdge(a,b)&&!initialEdge(b,a)&&!graphFocus)continue;
  const f=feelings(r,a,b),g=feelings(r,b,a);
  const last=Math.max(ab?.trail.at(-1)?.l.time||0,ba?.trail.at(-1)?.l.time||0);
  edges.push({a,b,f,g,last,id:bondKey(a,b)})
 }
 return edges.sort((x,y)=>y.last-x.last)
}
function heartColor(f){return bondColors[bondTone(f)]}
function bondPill(f){return `<span class="feelingTag" style="--hue:${heartColor(f)}">${esc(trim(f.tie||bondLabel(f),8))}</span>`}
function bondPairButton({a,b,f,g,id,last}){
 return `<button class="livepair" aria-label="${esc(getLabel(a))} · ${esc(f.tie||bondLabel(f))}，${esc(getLabel(b))} · ${esc(g.tie||bondLabel(g))}" data-act="seePair" data-id="${id}">
 <span class="side">${ava(who(a))}<b>${esc(getLabel(a))}</b>${bondPill(f)}</span>
 <span class="midmark">${I('swap',20)}<small>${last?'第 '+getDay(last)+' 天':'初始'}</small></span>
 <span class="side">${ava(who(b))}<b>${esc(getLabel(b))}</b>${bondPill(g)}</span></button>`
}
function bondPath(p,q,e,i){
 const dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy),x=dx/len,y=dy/len;
 const a=heartColor(e.f),b=heartColor(e.g);
 const mx=(p.x+q.x)/2,my=(p.y+q.y)/2;
 const first=`M${p.x+x*42} ${p.y+y*42} L${mx} ${my}`,second=`M${mx} ${my} L${q.x-x*42} ${q.y-y*42}`;
 const width=f=>hideFeelings()?2.7:1.45+bondStrength(f)/24;
 const label=getLabel(e.a)+'与'+getLabel(e.b)+'的羁绊';
 return `<g class="bondpath" data-act="seePair" data-id="${e.id}" role="button" tabindex="0" aria-label="${esc(label)}">
 <title>${esc(label)}</title>
 <path stroke="transparent" stroke-width="25" d="${first} ${second}"/>
 <path stroke="${a}" stroke-width="${width(e.f)}" d="${first}"/><path stroke="${b}" stroke-width="${width(e.g)}" d="${second}"/>
 <circle cx="${mx}" cy="${my}" r="5" fill="#24203d" stroke="${a}" stroke-width="2"/></g>`
}
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('bondpath')){e.preventDefault();actions.seePair(e.target.dataset.id)}
});
function liveGraph(top){
 let r=graphSpace();
 if(!r)return top+empty('net','开启自由空间后，两人的每次相遇都会在这里留下痕迹。',btn('前往自由空间','go','planet','btn primary','space'));
 top+=socialNav(r);
 const pane=socialSubview(r);
 if(pane)return top+pane;
 if(socialView==='历史回顾'){const snapshot=historyView(r);top+=snapshot.bar;r=snapshot.view}
 else{const waiting=tiePending(r);if(waiting)top+='<div class="socialBanner"><b>有关系濒临决裂</b>'+waiting+'</div>'}
 const ids=r.people.map(p=>p.id).filter(who);
 if(!ids.includes(graphFocus))graphFocus='';
 if(r.isPast&&ids.length<2)return top+empty('users','这时还没有两人相遇的记录。');
 if(ids.length<2)return top+empty('users','至少需要两位角色参与这个空间。',btn('调整空间','changeGraphSpace','sliders','btn primary',r.id));
 const pairs=liveRelations(r,ids).filter(socialMatch);
 const other=ids.filter(id=>id!==graphFocus),per=graphFocus?8:9;
 const pages=Math.ceil(other.length/per);
 graphPage=Math.min(pages-1,graphPage);
 const chosen=other.slice(graphPage*per,(graphPage+1)*per);
 const nodes=chosen.map((id,i)=>{
  const angle=i*2*Math.PI/chosen.length-(chosen.length===2?0:Math.PI/2);
  return {id,x:320+235*Math.cos(angle),y:270+201*Math.sin(angle)}
 });
 if(graphFocus)nodes.push({id:graphFocus,x:320,y:270});
 const lines=pairs.map((e,i)=>{
  const p=nodes.find(t=>t.id===e.a),q=nodes.find(t=>t.id===e.b);
  return p&&q?bondPath(p,q,e,i):''
 }).join('');
 const legend=['戒备','嫉妒','爱慕','亲近','敬佩','相识'].map((t,i)=>`<span style="--hue:${bondColors[i]}">${t}</span>`).join('');
 return top+`<div class="netlayout heartlayout">
 <div class="panel graph skygraph">
 <div class="graphbar"><select data-change="focus" aria-label="聚焦角色"><option value="">全部角色</option>${personOpts(ids,graphFocus)}</select>
 ${pages>1?btn('换一组 '+(graphPage+1)+'/'+pages,'cycleGraph','refresh','link',pages):`<span>${atMinute(worldMinutes(r))} · ${esc(r.bondPace||'自然')}</span>`}</div>
 <div class="chart"><svg viewBox="0 0 640 552" width="100%">
 <circle cx="320" cy="270" r="217" fill="none" stroke="#ddd3ff38" stroke-dasharray="2 7"/>
 <circle cx="320" cy="270" r="132" stroke="#ddd3ff1f" fill="none"/>${lines}</svg>
 ${nodes.map(({id,x,y})=>`<button class="node ${id===graphFocus?'focused':''}" aria-label="聚焦${esc(getLabel(id))}" data-act="focus" data-id="${id}" style="left:${x/6.4}%;top:${y/5.52}%">${ava(who(id))}<b>${esc(trim(getLabel(id),7))}</b></button>`).join('')}</div>
 <div class="heartlegend">${legend}</div>
 <p class="graphhint">点击头像聚焦，点连线看经过。靠近谁的一端，就表示谁的感受。${hideFeelings()?'':'线越粗，感受越强。'}</p></div>
 <div class="panel relations pairlist"><h3>${graphFocus?'与'+esc(trim(getLabel(graphFocus),8))+'的羁绊':'两个人的羁绊'}<span class="count">${pairs.length}</span></h3>
 <p class="graphhint">按最近变化排序 · 点开查看双方视角</p>
 ${pairs.map(bondPairButton).join('')||'<p class="sub">这个视图中还没有符合条件的关系。</p>'}
 </div></div>`
}
actions.changeGraphSpace=id=>{w.spaceId=id;resetSpaceView();navigate('space');actions.setupRoom(id)};
function personalHearts(r,id){
 const ids=r.people.map(p=>p.id).filter(x=>who(x)&&x!==id);
 return `<h3 class="labelhead">我眼中的他们</h3>${ids.map(x=>{
 const f=feelings(r,id,x);
 return `<button class="povHeart" data-act="seePersonal" data-id="${x}">${ava(who(x))}<div><b>${esc(getLabel(x))} ${bondPill({...f})}</b><p>${bondReading(f,r,id,x)}</p></div>${I('next',16)}</button>`
 }).join('')}<p class="sub">这是我自己的感受。对方的想法，得等对方亲口告诉我。</p>`
}

actions.seePersonal=id=>{pairView={a:journal.id,b:id,r:journal.r,solo:true,limit:8};showPair()};
actions.seePair=id=>{
 const [a,b]=id.split(',');if(!who(a)||!who(b))return;
 pairView={a,b,r:socialView==='历史回顾'&&pastPreview?.id===graphSpace()?.id?pastPreview:graphSpace(),solo:false,limit:8};showPair()
};
actions.backStatus=()=>showNotebook();
function portraitHeart(r,a,b,solo=false){
 const f=feelings(r,a,b),base=initialEdge(a,b),locked=bondLimits(a,b);
 const barColors=['#f0acbf','#8ed8cf','#baa6fa','#91c2ed','#fc96bc','#eccc8d','#f4b785','#e8888e'];
 return `<section class="heartcolumn">
 <div class="heartwho">${ava(who(a))}<div><strong>${esc(getLabel(a))}</strong><small>对 ${esc(getLabel(b))}</small></div>${bondPill({...f})}</div>
 ${tiePanel(r,a,b,solo)}
 <div class="privateVoice">“${bondReading(f,r,a,b)}”</div>
 ${hideFeelings()?'':`<div class="values">${heartKeys.map((k,i)=>`<div class="valueLine"><span>${heartNames[k]}</span>
 <div><i style="width:${f[k]}%;background:${barColors[i]}"></i></div><b>${locked.has(k)&&k!=='trust'?I('lock',13):f[k]}</b></div>`).join('')}</div>`}
 <div class="edgeStart">初始 · ${esc(base?.label||'未设定')}${locked.size?`<span>${I('lock',13)} ${[...locked].map(k=>heartNames[k]).join('、')}</span>`:''}</div></section>`
}
function heartHistory(r,a,b,solo){
 const db=bondBook(r),forward=db.pairs.get(bondKey(a,b)),reverse=db.pairs.get(bondKey(b,a));
 const grouped=new Map();
 for(const {l,row} of [...(forward?.trail||[]),...(solo?[]:reverse?.trail||[])]){
  if(!grouped.has(l.id))grouped.set(l.id,{l,rows:[]});
  grouped.get(l.id).rows.push(row)
 }
 return Array.from(grouped.values()).sort((x,y)=>y.l.time-x.l.time)
}
function shiftText(row){
 if(hideFeelings())return '';
 const chunks=heartKeys.map((k,i)=>[k,row[i+3]]).filter(([,n])=>n);
 return `<div class="deltas"><b>${esc(getLabel(row[0]))}</b>${chunks.map(([k,n])=>`<span class="${n>0?'rise':'fall'}">${heartNames[k]} ${n>0?'+':''}${n}</span>`).join('')}</div>`
}
function turnInHeart(item){
 const {l,rows}=item,{r,a,solo}=pairView;
 const reasons=[...new Set(rows.map(row=>bondCauses[row[2]]))].join(' · ');
 const own=solo?mindOf(r,a).history.find(entry=>entry.event.id===l.id):null;
 const view=own?personalVersion(own,a):null;
 if(solo&&!view)return '';
 const title=view?.title||l.title;
 const fact=view?.body||l.body;
 return `<article class="entry"><div class="logmeta"><time>${atMinute(worldMinutes(l))}</time>${!solo?`<span>${esc(reasons)}</span>`:''}</div>
 <details><summary>${esc(title)}</summary><p>${esc(fact)}</p></details>${rows.map(shiftText).join('')}</article>`
}
function showPair(){
 const {r,a,b,solo,limit}=pairView;
 const events=heartHistory(r,a,b,solo);
 const panels=portraitHeart(r,a,b,solo)+(solo?'':portraitHeart(r,b,a));
 const left=solo?btn('返回状态','backStatus','back'):btn('关闭','close');
 const right=solo||r.isPast?'':btn('带入演绎','actPair','feather','btn primary');
 show(solo?'我的感受':'双向羁绊',`<div class="heartHeader">${I('planet',16)}${r.isPast?'历史回顾 · ':''}${esc(r.name)} · ${atMinute(worldMinutes(r))}${solo?'':' · 作者视角'}</div>
 <div class="heartcolumns ${solo?'solo':''}">${panels}</div>
 ${!r.isPast&&typeof impressionPair==='function'?impressionPair(r,a,b,solo):''}
 ${!r.isPast&&!solo?hurtPair(r,a,b)+relationLines(r,a,b)+goalRelation(r,a,b)+pairYears(r,a,b):''}
 <h3 class="labelhead">关系变化 <span class="count">${events.length}</span></h3>
 ${events.length?`<div class="thread heartTrail">${events.slice(0,limit).map(turnInHeart).join('')}</div>`:'<p class="sub">还没有改变这段关系的经历。</p>'}
 ${events.length>limit?btn('更早的变化','moreHearts','down','btn widebtn'):''}`,left+right,solo?'medium heartDetail':'wide heartDetail')
}
actions.moreHearts=()=>{const pos=$('.mbody',modal).scrollTop;pairView.limit+=12;showPair();$('.mbody',modal).scrollTop=pos};
actions.actPair=()=>{
 const {r,a,b}=pairView;
 const e=heartHistory(r,a,b,false).find(({l})=>{const line=incident(r,l.id);return line?.holders.has(a)&&line.holders.has(b)});
 newDraft([a,b],null,{memorySpace:r.id,memoryRef:e?.l.ref||e?.l.id||'',event:'再次见面时，'+getLabel(a)+'想起上次没能说完的话。'})
};
actions.enterGraphSpace=()=>{const r=graphSpace();if(r)w.spaceId=r.id;resetSpaceView();navigate('space')};
