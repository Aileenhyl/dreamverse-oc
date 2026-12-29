'use strict';
// The compact order is shared by authored profiles, the journal and the room
// scheduler. The ten values are independent of the twelve personality sliders.
const temperAxes=[
 ['情绪敏感度','迟钝','敏锐','遇事时，心情起伏有多大。',/迟钝|不敏感|后知后觉|反应迟缓|情绪稳定|钝感|波澜不惊|冷静/g,/敏感|敏锐|多愁善感|容易受伤|细腻|玻璃心|情绪化|易怒/g],
 ['情绪恢复速度','缓慢','迅速','心境偏离平常以后，多久能缓过来。',/恢复(?:得|速度)?(?:很|较|特别)?慢|恢复缓慢|放不下|走不出|难以释怀|耿耿于怀|很久才|钻牛角尖/g,/恢复(?:得|速度)?(?:很|较|特别)?快|恢复迅速|容易释怀|看得开|乐天|没心没肺|拿得起放得下|很快平复|转头就忘|豁达/g],
 ['情绪表达方式','压抑','外露','会不会把难过写在脸上，愿不愿意说出口。',/压抑|隐忍|含蓄|沉默|克制|内敛|寡言|藏在心里|藏起情绪|不露声色|口是心非|报喜不报忧|嘴硬|喜怒不形于色/g,/外露|直率|坦率|情绪外放|喜怒形于色|不掩饰|直来直去|直言|爱倾诉|藏不住/g],
 ['依恋倾向','独立','依赖','在乎的约定和陪伴，对心情有多大影响。',/独立|独处|自立|独来独往|独行|不粘人|不黏人|不依赖/g,/依赖|依恋|粘人|黏人|离不开|重感情|依靠他人|怕分离/g],
 ['原谅倾向','记仇','宽容','冲突后，容易消气还是会把委屈记在心里。',/记仇|不原谅|不肯原谅|难以原谅|睚眦必报|斤斤计较|小心眼|不饶人/g,/宽容|心软|大度|包容|好说话|原谅|不计前嫌|不记仇|豁达/g],
 ['自我保护意识','开放','防御','遇到风险或质疑时，会多快产生戒心。',/缺少防备|毫无防备|不设防|开放|轻信|天真|容易相信|单纯/g,/防御|自我保护|戒备|防备|警惕|警觉|小心|多疑|谨慎|提防/g],
 ['共情能力','淡漠','体贴','目睹他人的处境时，自己的情绪会受到多少影响。',/淡漠|冷漠|冷酷|冷血|自私|无情|无动于衷|缺乏共情/g,/共情|体贴|心软|善解人意|感同身受|善于倾听|同理心|温柔|为他人着想/g],
 ['情感需求','较低','较高','独处时有多需要陪伴，受到关照时有多满足。',/享受独处|清心寡欲|情感需求(?:较|很)?低|不需要陪伴|独来独往|独处自在/g,/害怕孤独|怕寂寞|缺爱|怕孤独|需要陪伴|渴望关心|渴望被爱|情感需求(?:较|很)?高|喜欢热闹|怕被抛弃/g],
 ['竞争意识','淡泊','好胜','遇到挫折或取得进展时，有多在意输赢。',/淡泊|随缘|与世无争|不争|不在乎输赢|谦让|佛系/g,/好胜|好强|要强|争强|不服输|竞争心|争第一|不甘示弱|争输赢|喜欢竞争/g],
 ['占有欲','随和','强烈','看到在意的人和别人亲近时，有多容易吃醋。',/随和|尊重空间|不吃醋|占有欲(?:很|较)?(?:低|弱)|不干涉|给人空间/g,/占有欲(?:很|较)?(?:强|高|旺盛)?|吃醋|独占|嫉妒|排他|醋坛子|控制欲/g]
];
const temperSections=['感受与调节','相处与需求','比较与在意'];
function inferTemper(c){
 const t=baseTraits(c);
 // Even in a profile without descriptive text, manually authored tendencies
 // carry through. A role is only a weak hint; explicit wording matters more.
 const blend=(i,j,weight=.4)=>50+i*.7+j*weight;
 const d=t.map(v=>v-50);
 const seed=[
  blend(-d[5],-d[1]),blend(d[5],-d[11]),blend(d[8],d[3]),
  50+d[0]*.24+d[6]*.26-d[4]*.2,50+d[10]*.37-d[11]*.29,
  blend(-d[7],-d[2],.3),blend(d[10],d[6]),50+d[0]*.32-d[5]*.25,
  50+d[9]*.42+d[4]*.19,50+d[9]*.21-d[7]*.13
 ];
 const role=String(c.role||''),s=String(c.personality||'').replace(/\s+/g,'');
 if(/护卫|守卫|守夜人|保镖|侦察|巡逻|警卫/.test(role))seed[5]+=7;
 if(/药师|医师|医生|护士|护理|治疗师|医者|心理咨询/.test(role))seed[6]+=7;
 if(/独行|隐士|独居/.test(role))seed[3]-=7;
 if(/运动员|选手|竞技|棋手/.test(role))seed[8]+=7;
 return temperAxes.map(([,left,right,,low,high],i)=>{
  let bias=0;
  const used=[];
  for(const [pattern,side] of [[low,-1],[high,1]]){
   for(const m of s.matchAll(pattern)){
    const offset=m.index,end=offset+m[0].length;
    if(used.some(([a,b])=>a<=offset&&end<=b))continue;
    used.push([offset,end]);
    const stem=s.slice(Math.max(0,offset-9),offset);
    const sign=/(?:没有|不喜欢|不太|并非|不容易|很少|不怎么|不|无|缺乏|避免)(?:会|那么|过于|轻易|太|很)?$/.test(stem)?-side:side;
    const size=/(极其|特别|非常|格外|十分|极度|过于|相当|很)$/.test(stem)?38:/(有些|有点|略显|偶尔|稍微|不太|比较|略)$/.test(stem)?14:29;
    bias+=sign*size
   }
  }
  const influence=bias?50+(seed[i]-50)*.62:seed[i];
  return maxMin(Math.round(influence+maxMin(bias,-46,46)),3,97)
 })
}
function temperSet(value){return new Set(value?value.split(',').map(Number):[])}
function validTemper(c){
 if(!c)return false;
 if(c.temper===undefined)return c.temperPins===undefined&&c.temperManual===undefined;
 if(typeof c.temper!=='string'||!/^(?:100|[1-9]?\d)(?:,(?:100|[1-9]?\d)){9}$/.test(c.temper))return false;
 return [c.temperPins,c.temperManual].every(v=>v===undefined||v===''||
  typeof v==='string'&&/^\d(?:,\d){0,9}$/.test(v)&&temperSet(v).size===v.split(',').length)
}
function temperValues(c){
 return c?.temper&&validTemper(c)?c.temper.split(',').map(Number):inferTemper(c||{})
}
const temperDescriptions=[
 ['情绪平稳','心思敏锐'],['需要时间平复','很快能平复'],['情绪内敛','喜怒形于色'],
 ['习惯独立','依恋感强'],['难以释怀','容易原谅'],['不太设防','戒心较强'],
 ['不易共情','善解人意'],['享受独处','需要陪伴'],['看淡输赢','好胜心强'],['尊重彼此空间','容易吃醋']
];
function temperCaption(i,value){
 return Math.abs(value-50)<8?'适中':temperDescriptions[i][value>50?1:0]
}
function temperHighlights(values){
 return values.map((v,i)=>({v,i,d:Math.abs(v-50)})).filter(v=>v.d>=12).sort((a,b)=>b.d-a.d)
  .slice(0,2).map(({v,i})=>temperCaption(i,v)).join(' · ')||'较为均衡'
}
function temperAxesView(c,readOnly=false){
 const values=temperValues(c),pins=temperSet(c.temperPins),man=temperSet(c.temperManual),hidden=hideFeelings();
 return temperSections.map((label,g)=>{
  const rows=values.slice(g*4,g*4+4).map((v,n)=>{
   const i=g*4+n,[name,low,high,hint]=temperAxes[i],tag=readOnly?'div':'label',pin=pins.has(i),cap=temperCaption(i,v);
   const scale=readOnly?(hidden?'':`<span class="personaTrack"><i style="left:${v}%"></i></span>`):
    `<input type="range" min="0" max="100" value="${v}" aria-label="${name} · ${low}到${high}" aria-valuetext="${hidden?cap:cap+' '+v}" data-input="temperSlide" data-temper="${i}" data-manual="${man.has(i)?'1':'0'}" ${pin?'disabled':''}>`;
   const mark=readOnly?(pin?I('lock',14):''):btn('','temperPin',pin?'lock':'personaUnlock','temperPin',i,`aria-pressed="${pin}" aria-label="锁定${name}" title="${pin?'解锁':'锁定'}${name}"`);
   return `<div class="temperItem"><div><${tag} class="temperLabel"><span class="traitTitle">${name}<span>${hidden?cap:v}</span></span>
    ${scale?`<span class="traitScale"><span>${low}</span>${scale}<span>${high}</span></span>`:''}</${tag}>${mark}</div><small>${hint}</small></div>`
  }).join('');
  return `<section class="personaSection"><h4>${label}</h4><div class="personaSliders">${rows}</div></section>`
 }).join('')
}
function temperSettings(c){
 return `<details class="temperConfig"><summary>心理特征 <span class="personaKey" id="temperSummary">${temperHighlights(temperValues(c))}</span></summary>
 <div class="personaButtons">${btn('重新推算','temperMatch','spark','btn soft')}${btn('恢复原值','temperReset','refresh','link')}</div>
 <p class="personaHelp" id="temperHelp" aria-live="polite">根据身份、性格描述和初始倾向推算。手动调整后会保留选择，锁定后，重新推算和恢复原值都会保留这一项。</p>
 ${temperAxesView(c)}</details>`
}
function temperSummary(c){
 if(!isAuthor())return '';
 return `<details class="temperConfig temperRead"><summary>心理特征 <span class="personaKey">${temperHighlights(temperValues(c))}</span></summary>${temperAxesView(c,true)}</details>`
}
function temperFields(){return $$('[data-temper]',modal)}
function readTemper(){
 const els=temperFields();if(els.length!==10)return {};
 const indices=check=>els.filter(check).map(e=>e.dataset.temper).join(',');
 return {temper:els.map(e=>e.value).join(','),temperPins:indices(e=>e.disabled),temperManual:indices(e=>e.dataset.manual==='1')}
}
function showTemperValue(el){
 const v=+el.value,caption=temperCaption(+el.dataset.temper,v),hide=hideFeelings();
 el.setAttribute('aria-valuetext',hide?caption:caption+' '+v);
 $('.traitTitle span',el.closest('.temperLabel')).textContent=hide?caption:String(v)
}
function temperStatus(msg){
 $('#temperSummary',modal).textContent=temperHighlights(temperFields().map(el=>+el.value));
 $('#temperHelp',modal).textContent=msg
}
function fillTemper(mode){
 const elements=temperFields();if(!elements.length)return;
 const old=mode==='reset';
 const values=old?temperValues(editing):inferTemper({traits:editedTraits(),role:$('[name=role]',modal).value,personality:$('[name=personality]',modal).value});
 const originalManual=temperSet(editing.temperManual);
 elements.forEach((el,i)=>{
  if(el.disabled||mode==='auto'&&el.dataset.manual==='1')return;
  el.value=String(values[i]);el.dataset.manual=old&&originalManual.has(i)?'1':'0';showTemperValue(el)
 });
 temperStatus(mode==='auto'?'已更新自动推算的特征，手动调整和锁定项保持原值。':(old?'已恢复打开档案时的特征。':'已按当前身份、描述和倾向重新推算。')+'锁定项保持原值。')
}
inputs.temperSlide=el=>{
 if(el.disabled)return;
 el.dataset.manual='1';showTemperValue(el);temperStatus('已手动调整。点「重新推算」可以更新未锁定的特征。')
};
actions.temperPin=(id,btn)=>{
 const el=$('[data-temper="'+id+'"]',modal);if(!el)return;
 el.disabled=!el.disabled;
 btn.setAttribute('aria-pressed',String(el.disabled));btn.title=(el.disabled?'解锁':'锁定')+temperAxes[+id][0];
 btn.innerHTML=I(el.disabled?'lock':'personaUnlock',15);
 temperStatus(temperAxes[+id][0]+(el.disabled?'已锁定，解锁后才能调整。':'已解锁，可以拖动滑杆或重新推算。'))
};
actions.temperMatch=()=>fillTemper('match');
actions.temperReset=()=>fillTemper('reset');
// Run after the existing delegated role and personality controls have updated.
document.addEventListener('input',e=>{
 if(e.target.matches('.charform [name=role],.charform [data-input=personaText],.charform [data-input=personaSlider]'))fillTemper('auto')
});
document.addEventListener('click',e=>{
 if(e.target.closest('.charform [data-act=fitPersona],.charform [data-act=rollPersona],.charform [data-act=resetPersona]'))fillTemper('auto')
});
