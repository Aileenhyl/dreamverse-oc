'use strict';
// Keep the original four axes in place. Only missing values from legacy
// profiles are inferred. The text and stored sliders are never mutated here.
const personaTerms=[
 [/内向|沉默|寡言|独处|孤僻|慢热|腼腆|害羞|怕生|社恐|不爱说话|不善交际/g,/外向|善谈|健谈|话痨|社交达人|开朗|活泼|爱热闹|喜欢交朋友/g],
 [/感性|心软|易感动|多愁善感|凭感觉|凭直觉|重感情/g,/理性|冷静|理智|爱分析|逻辑|条理|缜密|有条不紊/g],
 [/谨慎|警惕|小心|三思|深思熟虑|稳重|慎重|缜密|谋定后动/g,/冲动|急躁|冒失|莽撞|鲁莽|往前冲|冒险|大胆|急性子|雷厉风行/g],
 [/含蓄|委婉|寡言|沉默|话少|难开口|不善言辞|拐弯抹角/g,/直率|直爽|直白|率直|耿直|直来直去|直言|口无遮拦|毒舌|言辞锋利/g],
 [/自卑|胆怯|怯懦|自我怀疑|畏缩|看轻自己|自我否定|没底气/g,/自信|有底气|胸有成竹|高傲|孤傲|骄傲|自负|相信自己|胆大/g],
 [/敏感|多虑|情绪化|易怒|焦虑|易紧张|容易紧张|敏锐|细腻|玻璃心|多愁善感|手足无措/g,/沉稳|冷静|镇静|从容|稳重|镇定|淡定|有耐心|情绪稳定|处变不惊/g],
 [/冷漠|冷淡|冷酷|淡漠|孤傲|高冷|疏离|不苟言笑/g,/热情|热心|温暖|温和|温柔|亲切|嘴甜|体贴|开朗|随和|乐于助人|善解人意/g],
 [/多疑|猜疑|疑心|防备|戒备|警觉|警惕|怀疑他人|怀疑别人|看穿谎言/g,/轻信|单纯|天真|容易相信|容易信任|信任别人|相信别人|玩笑当真|容易上当/g],
 [/克制|隐忍|压抑|内敛|藏在心里|报喜不报忧|口是心非|傲娇|嘴硬|难开口|掩饰情绪/g,/坦率|坦诚|坦白|真性情|喜怒形于色|表露心意|敞开心扉|表达感情/g],
 [/随和|柔和|温和|谦让|温顺|顺从|好说话|善于倾听|与世无争/g,/强势|好强|控制欲|掌控欲|霸道|专横|主导|寸步不让|好胜/g],
 [/利己|自私|自我中心|自我优先|独善其身|唯利是图/g,/利他|无私|善良|仗义|心软|助人|乐善好施|体贴|照顾别人|舍己|为他人着想|记得所有人的喜好/g],
 [/灵活|变通|随机应变|适应力|见机行事|通融|机敏/g,/固执|执拗|倔强|一根筋|认死理|顽固|死板|墨守成规|寸步不让|坚持己见/g]
];
function inferPersona(text){
 const s=String(text||'').replace(/\s+/g,'').replace(/自信(心)?不足|没有自信(心)?/g,'自卑').replace(/不苟言笑/g,'冷淡');
 return personaTerms.map(pair=>{
  let shift=0,matched=false;
  pair.forEach((pattern,side)=>{
   for(const m of s.matchAll(pattern)){
    const prefix=s.slice(Math.max(0,m.index-7),m.index);
    const negated=/(?:不|没|没有|无|并非|少有|缺乏|很少|不太|并不|不怎么|不容易|从不|不喜欢|讨厌|最烦|不爱|避免|不轻易)(?:会|够|那么|过于|轻易|太|旁人|别人)?$/.test(prefix);
    const amount=/(极其|特别|非常|格外|十分|很|极度|过于|相当)$/.test(prefix)?40:/(有些|有点|略显|偶尔|稍微|不太|比较|略)$/.test(prefix)?14:28;
    shift+=(side?1:-1)*(negated?-1:1)*amount;matched=true
   }
  });
  return matched?Math.max(5,Math.min(95,50+shift)):null
 })
}
const legacyPersonaCache=new WeakMap();
function baseTraits(c){
 const values=c?.traits||[];
 if(values.length===profiles.length)return values.slice();
 let cached=c&&legacyPersonaCache.get(c);
 if(!cached||cached.text!==c.personality){
  cached={text:c?.personality,values:inferPersona(c?.personality)};
  if(c)legacyPersonaCache.set(c,cached)
 }
 return profiles.map((_,i)=>values[i]??cached.values[i]??50)
}
const personaGrowthDescriptions={
 '固定型':'经历会影响当下心情，初始性格保持不变。',
 '自然成长型':'随着相似的经历逐渐累积，性格倾向会慢慢改变。',
 '自由成长型':'重要经历也可能带来明显的性格转折。'
};
const personaGrowth=c=>Object.hasOwn(personaGrowthDescriptions,c?.growth)?c.growth:'自然成长型';
const personaSections=['相处与决策','自我与人际','表达与立场'];
const personaAxes=['社交倾向','思考方式','行动方式','说话方式','自我评价','情绪稳定','待人态度','信任倾向','情感表达','控制欲','利益取舍','处事原则'];
function personaCaption(i,v){
 const edge=profiles[i].split('|')[+(v>50)],d=Math.abs(50-v);
 return d<7?'均衡':(d<19?'略偏':d>=38?'非常':'偏向')+edge
}
function personaHighlights(values){
 return values.map((v,i)=>({v,i,dist:Math.abs(v-50)})).filter(x=>x.dist>=7)
  .sort((a,b)=>b.dist-a.dist).slice(0,3).map(({i,v})=>profiles[i].split('|')[+(v>50)]).join(' · ')||'均衡'
}
paths.personaUnlock='<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0M12 14v3"/>';
function personaAxesView(c,values,readOnly=false){
 const pins=String(c.traitPins||'').split(',');
 return personaSections.map((title,group)=>{
  const body=values.slice(4*group,4*group+4).map((v,n)=>{
   const i=group*4+n,[left,right]=profiles[i].split('|'),caption=personaCaption(i,v);
   const bar=readOnly?`<span class="personaTrack" aria-label="${caption}"><i style="left:${v}%"></i></span>`:
    `<input type="range" min="0" max="100" value="${v}" aria-label="${personaAxes[i]} · ${left}到${right}" aria-valuetext="${caption}" data-input="personaSlider" data-axis="${i}">`;
   const pinned=pins.includes(String(i)),hint='锁定'+personaAxes[i];
   const pin=readOnly?(pinned?I('lock',13):''):`<button type="button" class="personaPin" data-act="pinPersona" data-id="${i}" aria-label="${hint}" title="${hint}" aria-pressed="${pinned}">${I(pinned?'lock':'personaUnlock',15)}</button>`;
   const tag=readOnly?'div':'label';
   return `<div class="personaItem"><${tag} class="trait"><span class="traitTitle">${personaAxes[i]}<span>${caption}</span></span>
    <span class="traitScale"><span>${left}</span>${bar}<span>${right}</span></span></${tag}>${pin}</div>`
  }).join('');
  return `<section class="personaSection"><h4>${title}</h4><div class="personaSliders">${body}</div></section>`
 }).join('')
}
function personaSettings(c){
 const mode=personaGrowth(c),values=baseTraits(c);
 return `<details class="personaConfig" data-auto="${c.id?'off':'on'}"><summary>性格倾向 <span class="personaKey" id="personaKey">${personaHighlights(values)}</span></summary>
 <div class="personaButtons">${btn('按描述匹配','fitPersona','spark','btn soft')}${btn('随机','rollPersona','dice','link')}${btn('恢复原值','resetPersona','','link')}</div>
 <p class="personaHelp" id="personaHelp" aria-live="polite">${c.id?'按性格描述里的关键词匹配，未匹配的倾向保留原值。':'填写上方性格描述后自动匹配，手动调整后将保留你的选择。'}</p>
 <p class="personaHelp personaPinNote">${I('lock',13)} 锁定项始终使用你设定的数值。</p>
 ${personaAxesView(c,values)}</details>
 <div class="personaGrowth"><label class="field">成长模式<select name="growth" data-change="personaGrowth" aria-describedby="growthNote">${opts(Object.keys(personaGrowthDescriptions),mode)}</select></label>
 <p class="personaHelp" id="growthNote">${personaGrowthDescriptions[mode]}</p></div>
 <p class="personaHelp">绝对设定优先。每个空间分别记录性格变化，档案中的文字和初始值始终保留。</p>`
}
function personaSummary(c){
 const values=baseTraits(c);
 return `<details class="personaConfig personaRead"><summary>初始性格 <span class="personaKey">${personaHighlights(values)}</span></summary>
 ${personaAxesView(c,values,true)}</details><div class="infopair"><small>成长模式</small><p>${personaGrowth(c)}</p></div>`
}
actions.pinPersona=(id,el)=>{
 const pinned=el.getAttribute('aria-pressed')!=='true';
 el.setAttribute('aria-pressed',String(pinned));
 el.innerHTML=I(pinned?'lock':'personaUnlock',15)
};
function editedPins(){
 return $$('.personaPin[aria-pressed=true]',modal).map(el=>el.dataset.id).join(',')
}
function refreshAxis(el){
 const caption=personaCaption(+el.dataset.axis,+el.value);
 el.setAttribute('aria-valuetext',caption);
 $('.traitTitle span',el.closest('.trait')).textContent=caption
}
function editedTraits(){
 return $$('.trait input',modal).map(e=>+e.value)
}
function displayPersona(message,auto=false){
 $('.personaConfig',modal).dataset.auto=auto?'on':'off';
 $('#personaKey',modal).textContent=personaHighlights(editedTraits());
 $('#personaHelp',modal).textContent=message
}
function applyPersona(values,message,auto=false,reset=false){
 const pins=editedPins().split(',');
 if(!reset&&pins[0]!=='')message+=' 锁定项保持原值。';
 $$('.trait input',modal).forEach((el,i)=>{if(!reset&&pins.includes(String(i)))return;el.value=values[i]??el.value;refreshAxis(el)});
 displayPersona(message,auto)
}
function fitPersona(text,auto){
 const matches=inferPersona(text),n=matches.filter(v=>v!==null).length;
 if(!n&&!auto){displayPersona(text.trim()?'没有匹配到关键词，试试「慢热、理性、谨慎」。':'先在上方写下角色的性格。',$('.personaConfig',modal).dataset.auto==='on');return}
 const hint=n?'已匹配 '+n+' 项。'+(auto?'可以拖动滑杆微调。':'未匹配的倾向保留原值。'):'试试「慢热、理性、谨慎」，也可以直接拖动滑杆。';
 applyPersona(auto?matches.map(v=>v??50):matches,hint,auto)
}
inputs.personaText=el=>{if($('.personaConfig',modal).dataset.auto==='on')fitPersona(el.value,true)};
inputs.personaSlider=el=>{refreshAxis(el);displayPersona('已手动调整。再次匹配会更新命中关键词的倾向。')};
changes.personaGrowth=el=>$('#growthNote',modal).textContent=personaGrowthDescriptions[el.value];
actions.fitPersona=()=>fitPersona($('[name=personality]',modal).value,false);
actions.rollPersona=()=>applyPersona(profiles.map(()=>Math.floor(Math.random()*101)),'已随机调整未锁定的倾向，性格描述保持原样。');
actions.resetPersona=()=>applyPersona(baseTraits(editing),'已恢复打开档案时的性格倾向。',false,true);

