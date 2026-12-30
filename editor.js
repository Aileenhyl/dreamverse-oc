'use strict';
let editing={},livePic='',lastTheme='sky',uploadNo=0;
function field(label,key,obj,placeholder='',lines=0,max=100,attrs=''){
 return `<label class="field"><span>${esc(label)}</span>${lines?`<textarea name="${key}" rows="${lines}" maxlength="${max}" placeholder="${esc(placeholder)}" ${attrs}>${esc(obj[key])}</textarea>`:`<input name="${key}" maxlength="${max}" value="${esc(obj[key])}" placeholder="${esc(placeholder)}" ${attrs}>`}</label>`
}
function formVals(){
 const form=$('#editor');if(!form.reportValidity())return;
 const obj=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));if('name' in obj&&!obj.name){toast('请填写名称');return}
 return obj
}
const mediaBtns=t=>`<label class="btn soft uploadbtn">${I('upload',16)}上传${t==='world'?'封面':'立绘'}<input type="file" accept="image/jpeg,image/png,image/webp" data-change="photo" data-for="${t}" hidden></label>`;
changes.photo=async e=>{
 const f=e.files[0];if(!f)return;
 const count=++uploadNo;
 try{
 if(!['image/webp','image/jpeg','image/png'].includes(f.type))throw Error();
 const im=await createImageBitmap(f),canvas=document.createElement('canvas'),ratio=Math.min(1,(e.dataset.for==='world'?2250:1050)/Math.max(im.width,im.height));
 canvas.width=Math.round(im.width*ratio);canvas.height=Math.round(im.height*ratio);canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);im.close();
 if(count!==uploadNo||!e.isConnected)return;
 livePic=canvas.toDataURL('image/webp',.91);$('#mediaPreview').src=livePic;$$('.thumbs button').forEach(el=>el.classList.remove('sel'));e.value=''
 }catch{toast('图片读取失败，请选择 JPG、PNG 或 WebP 图片')}
};
actions.pic=(id,el)=>{++uploadNo;livePic=id;if(Object.hasOwn(themes,id))lastTheme=id;
 $('#mediaPreview').src=artSrc(id);$$('.thumbs button').forEach(t=>t.classList.toggle('sel',el===t))};
const palettes=(entries)=>entries.map(([k,v])=>`<button type="button" class="${livePic===k?'sel':''}" data-act="pic" data-id="${k}" title="${v}" aria-label="${v}">${img(k)}${themes[k]?'<span>'+v+'</span>':''}</button>`).join('');
const choiceList=(id,list)=>`<datalist id="${id}">${list.map(v=>'<option value="'+esc(v)+'"></option>').join('')}</datalist>`;
const editFoot=(type,id,ok)=>`${id?ib('删除'+type,'remove'+(type==='世界'?'World':'Char'),'trash',id,'iconbtn erase'):''}<div class="spacer"></div>${btn('取消','close')}${btn(ok,'submit'+(type==='世界'?'World':'Char'),'check','btn primary',id)}`;
actions.editWorld=id=>{
 const o=state.worlds.find(o=>o.id===id)||{theme:'sky',cover:'sky'};
 editing=o;livePic=o.cover;lastTheme=o.theme;
 show(id?'世界设定':'创建世界',`<form id="editor">
 <div class="coverPreview"><img id="mediaPreview" src="${artSrc(livePic)}">${mediaBtns('world')}</div>
 <div class="thumbs coverchoices">${palettes(Object.entries(themes))}</div>
 ${field('世界名称 *','name',o,'为世界命名',0,30,'required')}
 <div class="two">${field('题材','kind',o,'选择或自定义',0,30,'list="genres"')}${field('时代与纪年','era',o,'如 星历 312 年',0,45)}</div>
 ${choiceList('genres',['奇幻冒险','现代都市','校园青春','玄幻仙侠','科幻未来','末日生存','架空历史','无限流'])}
 ${field('世界简介','desc',o,'用一句话介绍你的世界',2,150)}
 ${field('背景与历史','back',o,'文明、势力、重要历史…',3,3000)}
 ${field('地点','places',o,'可以用顿号分隔多个地点',0,500)}
 ${field('世界规则','rules',o,'力量体系、特殊禁忌、运行法则…',3,2000)}
 ${!o.observer?calendarSettings(o):''}
 </form>`,editFoot('世界',id,id?'保存设定':'创建世界'),'medium');
};
actions.submitWorld=id=>{
 let fields=formVals();if(!fields)return;
 let o=id?editing:{id:uid(),chars:[],rels:[],stories:[]};
 if(!o.observer){const cal=readCalendarFields(o,fields);if(cal===false)return;if(cal)o.calendar=cal}
 Object.assign(o,fields,{cover:livePic,theme:lastTheme,kind:fields.kind||themes[lastTheme]||'自定义'});
 if(!id){addWorld(o);sortMode='默认顺序';navigate('home')}else{save(o);modal.close();render()}
 toast(id?'世界设定已保存':'已创建「'+o.name+'」')
};
actions.removeWorld=id=>{
 if(!whichWorld(id))return;
 confirmDo('删除「'+editing.name+'」？','其中的角色、关系、空间和故事也会删除。'+removalNote44(whichWorld(id)),()=>{
 pauseClock(false);if(id===w?.id)stopModel();state.worlds=state.worlds.filter(o=>o.id!==id);eraseSlot(id);w=state.worlds[0];worldQuery='';navigate('home');toast('已删除世界')
 })
};
actions.editChar=id=>{
 if(id&&!isAuthor())return actions.char(id);
 const c=who(id)||{pic:String(w.chars.length%8+1),traits:[50,50,50,50]};
 editing=c;livePic=c.pic;
 show(id?'编辑角色':'创建角色',`<form id="editor" class="charform">
 <div class="portrait-picker"><img src="${artSrc(c.pic)}" id="mediaPreview">${mediaBtns('char')}<div class="thumbs">${palettes(Array.from({length:8},(_,i)=>[String(i+1),'立绘 '+(i+1)]))}</div></div>
 <div class="details">
 <div class="two">${field('姓名 *','name',c,'角色叫什么？',0,26,'required')}${field('身份 / 职业','role',c,'如 星语祭司',0,36)}</div>
 <div class="three">${field('开篇年龄','age',c,'可填未知',0,20)}${field('性别','gender',c,'自定义',0,15,'list="genders"')}${field('种族','race',c,'如 人类',0,25)}</div>${choiceList('genders',['女','男','非二元','无性别','未知'])}
 ${field('性格','personality',c,'性格、行为习惯、待人方式…',2,600,'data-input="personaText"')}
 ${affiliationFields45(c)}
 ${personaSettings(c)}
 ${temperSettings(c)}
 ${field('特殊设定','special',c,'天赋、能力、约束或其他自定义属性…',3,1600)}
 ${intentSettings(c)}
 ${ageSettings(c)}
 ${lifeSettings(c)}
 <details ${id?'open':''}><summary>经历与内心</summary>
 ${field('别名与称呼','alias',c,'昵称、称号、他人如何称呼',0,80)}
 ${field('外貌与标志','look',c,'外貌、生日、身高、穿着、标志物…',2,500)}
 ${field('背景经历','past',c,'成长环境、重要经历…',3,1500)}
 ${field('秘密','secret',c,'只有自己知道的事',2,600)}
 ${field('说话习惯与代表台词','quote',c,'如「我走前面。」',2,400)}
 ${field('绝对设定','locks',c,'希望角色始终遵守的原则',2,800)}
 </details>${limitForm(c,true)}</div></form>`,editFoot('角色',id,id?'保存修改':'创建角色'),'wide');
};
actions.submitChar=id=>{
 let fields=formVals();if(!fields)return;
 let c=id?editing:{id:uid(),fav:false};
 if(readAgeFields(c,fields)===false||readIntent(c,fields)===false)return;
 if(id&&w.family48&&!familyAgeOK48(id,fields.age))return toast('这个年龄与家谱中的亲子或婚姻关系不符，请核对年龄和家谱。');
 const affiliations=readAffiliations45(c,fields);if(affiliations===false)return;
 retainGoalKeys42(c);
 const traits=editedTraits();
 Object.assign(c,fields,readTemper(),{noFeel:collectLimits(),traits:traits.length===profiles.length?traits:baseTraits({...c,...fields,traits}),growth:personaGrowth(fields),traitPins:editedPins(),pic:livePic});
 if(!id)w.chars.push(c);if(affiliations)w.houses45=affiliations;invalidateHearts();invalidateMinds();
 if(!id&&$('#enterAvatar39',modal)){modal.close();attachActor39(c);return}
 save();modal.close();
 if(page==='cast'){cardQuery='';cardMode='全部'}if(page==='space'&&spaceSetup&&!id)spaceSetup.cast.push(c.id);render()
 toast(id?'角色档案已保存':'已创建 '+c.name)
};
actions.removeChar=id=>confirmDo('删除「'+who(id).name+'」？','相关人物关系、家谱记录、未执行的传承安排和势力成员身份也将删除，已收入故事集的文字会保留。',()=>{
 if(w.family48)forgetFamily48(id);
 detachMember45(id);forgetLife(id);forgetAge(id);forgetIntent(id);for(const r of w.spaces||[])removeLoomActor(r,id);
 w.chars=w.chars.filter(c=>c.id!==id);w.rels=w.rels.filter(r=>r.a!==id&&r.b!==id);
 if(spaceSetup)spaceSetup.cast=spaceSetup.cast.filter(cid=>cid!==id); if(w.draft)w.draft.cast=w.draft.cast.filter(v=>v!==id);if(w.stage40)w.stage40.cast=w.stage40.cast.filter(v=>v!==id);
 for(const r of w.spaces||[]){r.cast=r.cast.filter(cid=>cid!==id);r.people=r.people.filter(p=>p.id!==id);r.bonds=r.bonds.filter(b=>b.a!==id&&b.b!==id)} invalidateHearts();invalidateMinds();graphFocus='';save();modal.close();render();toast('角色已删除')
});
const infoPair=(label,t)=>t?`<div class="infopair"><small>${label}</small><p>${esc(t)}</p></div>`:'';
actions.char=id=>{
 const c=who(id);if(!c)return;
 const author=isAuthor();
 const rels=author?w.rels.filter(r=>r.a===id||r.b===id):[];
 const footer=author?(memoryRooms(id).length?btn('记忆','participant','book','btn soft',id):'')+btn('编辑角色','editChar','edit','btn',id):btn('切换视角','viewMode','eye','btn soft');
 show('角色档案',`<div class="charform charread"><div class="portrait-picker">${ava(c,'fullpic')}
 <div class="miniinfo">${[author?ageText(c,activeRoom()):c.age?c.age+(/^\d+$/.test(c.age)?' 岁':''):'',c.gender,c.race].filter(Boolean).map(s=>'<span>'+esc(s)+'</span>').join('')}</div></div>
 <div class="details"><h2>${esc(c.name)}</h2><div class="occupation">${esc(c.role||(author&&c.alias)||'原创角色')}</div>
 ${author&&fullChronicle()&&!player39(activeRoom())?growth48Card(c)+familyNote48(c):''}
 ${affiliationCard45(c,author,activeRoom())}
 ${walletNote46(c,activeRoom())}
 ${author&&activeRoom()&&fullChronicle()&&!player39(activeRoom())?infoPair('当前住所',dwelling47(activeRoom(),id)?.name):''}
 ${author?`${c.quote?'<blockquote>'+esc(c.quote)+'</blockquote>':''}
 ${[['别名与称呼','alias'],['性格','personality'],['特殊设定','special'],['外貌与标志','look'],['背景经历','past'],['秘密','secret'],['绝对设定','locks']].map(([label,key])=>infoPair(label,key==='look'&&c.growth48?growthLook48(c,activeRoom()):c[key])).join('')}
 ${personaSummary(c)}
 ${temperSummary(c)}
 ${intentSummary(c,activeRoom())}${activeRoom()?itemSummary(c,activeRoom()):""}
 ${ageSummary(c,activeRoom())}
 ${lifeSummary(c)}
 ${infoPair("情感锁定",limitsOf(c).map(k=>heartNames[k]).join("、"))}
 ${rels.length?'<div class="infopair"><small>人物关系</small>'+rels.map(r=>'<p>'+esc(who(r.a).name)+' 对 '+esc(who(r.b).name)+' · '+esc(r.label)+'</p>').join('')+'</div>':''}
 `:`${infoPair('外貌与标志',growthLook48(c,activeRoom()))}<p class="sub">观察中只能查看公开资料。切换到作者视角后，可以查看角色的内心和经历，或编辑档案。</p>`}
 </div></div>`,footer,'wide')
};
