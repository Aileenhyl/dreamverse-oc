'use strict';
const socialFields={
 activity:['社交活跃度',{quiet:'安静',normal:'自然',busy:'活跃'}],
 romance:['自主恋爱',{on:'开启',off:'关闭',choose:'指定角色'}],
 rumor:['流言传播',{off:'关闭',low:'低',normal:'中',high:'高'}],
 conflict:['群体冲突',{off:'关闭',low:'低',normal:'中',high:'高'}],
 rupture:['关系破裂',{allow:'允许',confirm:'需要用户确认',never:'禁止'}],
 drama:['剧情戏剧性',{calm:'平淡日常',natural:'自然发展',intense:'跌宕起伏'}]
};
const socialDefaults={activity:'normal',romance:'on',loveCast:'',alliances:true,rumor:'normal',conflict:'normal',rupture:'allow',drama:'natural'};
function socialSettings(r){
 const out={...socialDefaults};
 if(r)for(const k in out)if(Object.hasOwn(r,k))out[k]=r[k];
 return out
}
function validSocial(r,id){
 return Object.entries(socialFields).every(([k,[,menu]])=>!(k in r)||typeof r[k]==='string'&&Object.hasOwn(menu,r[k]))&&
 (!('alliances'in r)||typeof r.alliances==='boolean')&&(!('loveCast'in r)||typeof r.loveCast==='string'&&(!r.loveCast||r.loveCast.split(',').every(id)))
}
function validSocialEvent(l,id){
 if('ruptureRule' in l&&!['never','confirm','allow'].includes(l.ruptureRule)||'noCircle'in l&&typeof l.noCircle!=='boolean'||'circleInterest'in l&&(typeof l.circleInterest!=='string'||l.circleInterest.length>120))return false;
 if('tieVerdict'in l&&(!['break','stay'].includes(l.tieVerdict)||!l.sealed||l.b!==''||!id(l.withId)||!id(l.tieCause)||l.ensemble||l.kind||l.ref||l.crowd||l.arc||l.weave||!l.manual||!l.shifts?.length))return false;
 if('pairStep' in l&&(!['together','pause'].includes(l.pairStep)||!l.b||!l.sealed||l.crowd))return false;
 if(l.ensemble&&(typeof validEnsemble!=='function'||!validEnsemble(l,id)))return false;
 return typeof validWhisper!=='function'||validWhisper(l,id)
}
function romanceAllowed(r,a,b){
 if(w?.family48&&familyConflict48(a,b))return false;
 if(!r||r.romance===undefined||r.romance==='on')return true;
 const ids=String(r.loveCast||'').split(',');
 return r.romance==='choose'&&ids.includes(a)&&ids.includes(b)
}
function socialPanel(f){
 const cfg=socialSettings(f);
 const field=k=>{const [title,menu]=socialFields[k];return `<label class="field">${title}<select data-change="socialSelect" data-key="${k}">${Object.entries(menu).map(([v,label])=>opt(v,label,cfg[k])).join('')}</select></label>`};
 return `<details class="tideSettings socialSet"><summary>社交设置 <span>${socialFields.activity[1][cfg.activity]} · ${socialFields.drama[1][cfg.drama]}</span></summary>
 <div class="socialGrid">${Object.keys(socialFields).map(field).join('')}</div>
 <div id="loveList" ${cfg.romance==='choose'?'':'hidden'}><b>允许自主发展爱慕的角色</b><small>双方都要勾选。年龄、亲属和关系边界限制始终有效。</small>
 <div>${w.chars.filter(c=>isOfAge(c)&&!limitsOf(c).includes('love')).map(c=>`<label><input type="checkbox" data-change="socialLove" data-id="${esc(c.id)}" ${cfg.loveCast.split(',').includes(c.id)?'checked':''}>${esc(c.name)}</label>`).join('')||'<small>还没有符合条件的角色。</small>'}</div></div>
 <label class="tideOption"><input type="checkbox" data-change="socialAllies" ${cfg.alliances?'checked':''}><span>自主结盟<small>根据共同经历形成社交圈。关闭后保留已有圈子。</small></span></label>
 <p class="sub">关系速度沿用上方设置。关闭自主恋爱会暂停新的爱慕发展，保留已有感情。选择确认后，关系濒临破裂时可在纪事或图谱决定去留。关闭流言可阻止新传言，仍能求证和澄清。</p></details>`
}
changes.socialSelect=e=>{
 const f=spaceSetup;if(!f)return;
 f[e.dataset.key]=e.value;
 $('#loveList').hidden=f.romance!=='choose';
 $('.socialSet summary span').textContent=socialFields.activity[1][f.activity]+' · '+socialFields.drama[1][f.drama]
};
changes.socialLove=()=>{if(spaceSetup)spaceSetup.loveCast=$$('#loveList input:checked').map(el=>el.dataset.id).join(',')};
changes.socialAllies=e=>{if(spaceSetup)spaceSetup.alliances=e.checked};
function stampSocial(r,l){
 if(typeof stampCircle==='function')stampCircle(r,l);
 else if(!socialSettings(r).alliances)l.noCircle=true;
 if(r.rupture&&r.rupture!=='allow')l.ruptureRule=r.rupture
}
function collectiveScene(r,ids){
 if(ids.length<3||typeof ensembleScene!=='function'||!r.log.length)return;
 const cfg=socialSettings(r),prev=r.log[0];
 if(prev?.ensemble||r.time-prev.time<1&&prev.manual)return;
 const p=({quiet:.095,normal:.285,busy:.53})[cfg.activity];
 if(Math.random()<p)return ensembleScene(r,ids)
}
function socialWeight(r,a,b){
 const shared=typeof circleAffinity==='function'?circleAffinity(r,a,b):0;
 const p=typeof impressionOf==='function'?impressionOf(r,a,b):null;
 const impression=p?.known?maxMin((p.reliable+p.kind-100)/225-(p.danger-10)/245,-.42,.38):0;
 const tie=relationState(r,a,b);
 const weight=tie.parted?.48:tie.pending?.71:tie.companion?1.27:tie.wasClose?1.12:1;
 return Math.max(.25,weight*(1+shared/145+impression))
}
function socialBias(r,a,b){
 if(typeof impressionOf!=='function')return 0;
 const m=impressionOf(r,a,b);return m?.known?maxMin((m.reliable-50)/9+(m.kind-50)/15-(m.danger-10)/14,-9,6):0
}
function socialBanner(r){
 if(!isAuthor())return '';
 const group=typeof ensembleButton==='function'?ensembleButton(r):'';
 const pending=typeof tiePending==='function'?tiePending(r):'';
 return `<div class="socialBanner"><div>${I('users',18)}<b>群像</b>${r.cast.length<3?'<small>三人同场可演出</small>':''}</div><div>${pending}${btn('社交圈','roomSocial','net','link','社交圈')}${btn('消息流向','roomSocial','','link','信息传播')}${group}</div></div>`
}
actions.roomSocial=k=>{graphRoom=activeRoom().id;graphMode='实时关系';graphFocus='';graphPage=0;socialView=k;navigate('net')};
let socialView='全部关系';
const socialTabs=['全部关系','情感关系','矛盾关系','社交圈','信息传播','个人视角','名声','历史回顾'];
function socialNav(r){
 return `<div class="socialNav" role="group" aria-label="图谱视图">${socialTabs.map(t=>btn(t,'socialView','','option'+(t===socialView?' chosen':''),t,'aria-pressed="'+(t===socialView)+'"')).join('')}</div>`
}
actions.socialView=k=>{if(!socialTabs.includes(k)||!isAuthor())return;socialView=k;graphFocus='';graphPage=0;render()};
function socialSubview(r){
 switch(socialView){
 case '社交圈':return circlesPanel(r);
 case '信息传播':return whispersPanel(r);
 case '个人视角':return perspectivePanel(r);
 case '名声':return reputationPanel(r)
 }
 return ''
}

// The link only opens a reader. It creates an independent world on explicit
// request, never changes the current one or attaches sample lore to user OCs.
function leaveTroupeLink(){
 if(typeof location!=='undefined'&&location.hash==='#undercurrent')history.replaceState({home:true},'',location.pathname+location.search)
}
actions.troupeIntro=()=>{
 if(page!=='home')return;
 const actors=seedWorld.chars;
 show('暗流 · 五人试演',`<article class="troupeIntro"><small>星落群岛　/　星历 312 年</small><h2>灯塔熄灭之后</h2>
 <div>${actors.map(c=>ava(c)).join('')}</div>
 <p>今晚，洛恩救下了守塔人。可消息传到希尔耳中时，故事已经变成了另一种说法。</p>
 <p>“还有最后一盏灯。点亮它，还是先把人接回来？”</p></article>
 <p class="sub">五人各有一票。看过结果后，可以查「消息流向」，让希尔找亲历者求证，或在「社交圈」召集伙伴再聚。</p>
 <p class="sub">开始后会在当前浏览器新建一个独立的示例世界，原有世界保持不变。</p>`,
 btn('返回首页','troupeCancel')+btn('新建示例并试演','troupeMake','run','btn primary'),'medium')
};
actions.troupeCancel=()=>{leaveTroupeLink();modal.close()};
function troupeWorld(){
 const original=w;
 try{
  const o=w=seedBirthdays(structuredClone(seedWorld));
  o.id=uid();o.name='灯塔熄灭之后';o.desc='雾夜，五人，最后一盏灯。追溯一条传言如何改变一场投票。';o.stories=[];o.openPage='space';
  const cast=o.chars.map(c=>c.id),[a,b,c,d,e]=cast;
  const room={...socialSettings(),...heartOptions(),id:uid(),time:16,cast,name:'雾中的观测台',venue:'observatory',style:'自然发展',bondPace:'自然',weather:'浓雾',people:cast.map(id=>makePerson(id,16)),bonds:[],log:[]};
  o.spaces=[room];o.spaceId=room.id;
  const party=[a,b,c];
  ensembleScene(room,party,{manual:true,type:'dinner',premise:'值班第一夜，送饭的船晚了一个时辰。'});
  room.time+=24;
  ensembleScene(room,party,{manual:true,type:'dinner',premise:'次日轮班，三个人又在原来的地方坐下。'});
  const text='洛恩救下了被困的守塔人。伊芙琳接过他从塔里带出来的最后一盏灯。';
  room.time+=2;
  const root=recordEncounter(room,{id:uid(),time:room.time,title:'最后一盏灯',summary:text,body:text+'\n\n“塔里的烟太浓了，我只来得及把他背出来。”洛恩把灯递过去，掌心还在抖。',a:b,b:a,na:getLabel(b),nb:getLabel(a),weather:room.weather,tag:'risk',outcome:'warm',manual:true,moodA:'紧张',moodB:'安心',delta:0,trust:trustOf(room,b,a),place:room.name,alternative:'洛恩为了拿走塔里最后一盏灯，抛下守塔人独自跑了。'});
  enactMemory(room,{ref:root.id,kind:'distort',a,b:d},true);
  enactMemory(room,{ref:root.id,kind:'pass',a:d,b:e,style:'quote'},true);
  room.time++;
  ensembleScene(room,cast,{manual:true,type:'vote',first:'留下点灯',second:'出港接人',premise:'雾里传来三声船笛。留守的人需要灯，渡船上的人也需要灯。五人围着灯坐下。'});
  return o
 }finally{w=original}
}
actions.troupeMake=()=>{
 if(page!=='home'||!modal.open)return;
 leaveTroupeLink();
 const o=troupeWorld();if(state.worlds.some(x=>x.name===o.name))o.name=copyName(o.name,'试演');
 addWorld(o);socialView='全部关系';switchWorld(o);
 const l=activeRoom().log[0];if(l.ensemble)actions.ensembleDetail(l.id)
};
