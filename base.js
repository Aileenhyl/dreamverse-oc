'use strict';
const $=(q,p=document)=>p.querySelector(q), $$=(q,p=document)=>Array.from(p.querySelectorAll(q));
const escapeMap={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>escapeMap[k]);
const uid=()=>crypto.randomUUID(), pick=a=>a[Math.floor(Math.random()*a.length)], trim=(s,n)=>s.length>n?s.slice(0,n)+'…':s;
const paths={
home:'<path d="M3 10.2 12 3l9 7.2v9a1.8 1.8 0 0 1-1.8 1.8H15v-7H9v7H4.8A1.8 1.8 0 0 1 3 19.2z"/>',
planet:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="12" ry="3.3" transform="rotate(-32 12 12)"/><path d="M18 2v3m-1.5-1.5h3"/>',
users:'<circle cx="9" cy="8" r="3.7"/><path d="M2 20v-1a6 5.3 0 0 1 6-5h2a6 5.3 0 0 1 6 5v1M16 5a3.5 3.5 0 0 1 0 6.7M18 14.4q4 .9 4 5.5"/>',
user:'<circle cx="12" cy="7.4" r="4.1"/><path d="M4 21a8 7 0 0 1 16 0"/>',
net:'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m10 7-4 8M14 7l4 8M8 18h8"/>',
book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"/>',
feather:'<path d="M3 22 16 9M6 19v-6L15 4a4 4 0 0 1 6 6l-3 3h-5l2.4 2L12 19Z"/>',
play:'<path d="m3 8 17-4-1-3L2 5l1 3v11q0 2 2 2h14q2 0 2-2V9H3M6 4l3 2.5m3-4 3 2.5m-5 8v5l5-2.5z"/>',
wand:'<path d="m3 18 12-12 3 3L6 21zM12 9l3 3M6 3v6M3 6h6M19 13v6M16 16h6M18 2h3m-1.5-1.5v3"/>',
spark:'<path d="M10 4Q9 13 2 14q7 1 8 8 1-7 8-8-7-1-8-10ZM18 2q-.6 4.3-4 5 3.4.4 4 5 .4-4.6 4-5-3.6-.7-4-5Z"/>',
archive:'<path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4"/>',
settings:'<circle cx="12" cy="12" r="3.3"/><path d="m10 2-.6 2.6-1.8.9L5 4.8 2.7 8l2 2v3.7l-2 2.2 2.2 3.4 2.9-.9 1.5.9L10 22h4l.7-2.7 1.7-1 2.7 1 2.2-3.5-2-2.1V10l2-2L19 4.7l-2.5.8-1.9-1-.6-2.5Z"/>',
sliders:'<path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',more:'<path d="M5 12h.1m6.9 0h.1m6.9 0h.1" stroke-width="3.5"/>',
down:'<path d="m6 9 6 6 6-6"/>',check:'<path d="m4 12 5 5L20 6"/>',
heart:'<path d="M12 21 3.8 13C-2 5.8 7 .5 12 7c5-6.5 14-1.2 8.2 6Z"/>',
star:'<path d="m12 2 3.2 6.5 7.1 1-5.2 5 .9 7-6-3.4-6.2 3.4 1.1-7-5.2-5 7.1-1z"/>',
edit:'<path d="m16 4 4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM14 21h7"/>',
trash:'<path d="M3 6h18M9 5V3h6v2M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
upload:'<path d="M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"/>',download:'<path d="M12 3v13m-6-6 6 6 6-6M3 15v6h18v-6"/>',
copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 8V3H3v12h5"/>',
dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 7h.1M12 12h.1M17 17h.1M7 17h.1M17 7h.1" stroke-width="2.6"/>',
refresh:'<path d="M20 9a8 8 0 0 0-15-1L3 11m17-7v5h-5M4 15a8 8 0 0 0 15 1l2-3M4 20v-5h5"/>',
image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m4 18 6-6 3 3 4-5 4 5"/>',
bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',save:'<path d="M3 3h14l4 4v14H3ZM8 3v6h8V3M7 21v-8h10v8"/>',
diamond:'<path fill="currentColor" stroke="none" d="M12 0C13 8 16 11 23 12 16 13 13 16 12 24 11 16 8 13 1 12 8 11 11 8 12 0"/>',
swap:'<path d="M3 7h17l-4-4m5 14H4l4 4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.2"/>'
};
const I=(name,size=19)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||'')+'</svg>';
const btn=(label,act,icon='',cls='btn',id='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" data-id="'+esc(id)+'" '+attrs+'>'+(icon?I(icon):'')+esc(label)+'</button>';
const ib=(label,act,icon,id='',cls='iconbtn')=>btn('',act,icon,cls,id,'title="'+esc(label)+'" aria-label="'+esc(label)+'"');
const art=i=>'art/'+i+'.webp';
const themes={sky:'星空奇幻',modern:'都市日常',eastern:'东方仙侠',cyber:'未来都市'};
const artSrc=s=>/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(s)?s:art((Object.hasOwn(themes,s)||/^[1-8]$/.test(s))?s:'sky');
const img=(s,cls='',alt='')=>'<img src="'+artSrc(s)+'" alt="'+esc(alt)+'" class="'+cls+'" draggable="false">';
const ava=(c,cls='avatar')=>c?img(c.pic,cls,c.name):'';
const profiles=['内向|外向','感性|理性','谨慎|冲动','含蓄|直率','自卑|自信','敏感|沉稳','冷漠|热情','多疑|轻信','克制|坦率','随和|强势','利己|利他','灵活|固执'];
const nativeChars=[
['伊芙琳','21','女','星语祭司','精灵','温柔、敏锐，善于倾听','能听见陨星留下的声音，每次解读都要交出一段记忆。','找回母亲唱过的摇篮曲','已经听不出母亲的声音','「别急，让星光把话说完。」','绝不替别人选择要遗忘的记忆。',[35,39,22,42]],
['洛恩','24','男','流浪剑士','人类','冷静、寡言，重视承诺','佩剑可以斩断幻境，却无法伤害活物。','护送伊芙琳回到故乡','在一张悬赏令上见过自己的名字','「我走前面。」','从不拔剑指向同伴。',[16,77,30,81]],
['米娅','20','女','飞空艇长','人类','热情开朗、行动冲动','驾驶「燕尾号」，能凭气味分辨云海的暗流。','绘出第八座岛的航线','飞空艇仅剩最后一枚浮空石','「赌一枚铜币，我能赶上！」','不会抛下任何一名乘客。',[94,54,86,93]],
['希尔','26','男','森林药师','森灵','温和、理性，心思细腻','可以从植物的根脉中读取土地的记忆。','治好藤蔓上的银斑病','偷偷在城外养了一整园的禁药','「稍等，这里还有一点变化。」','不隐瞒用药的风险。',[43,86,21,55]],
['赛琳娜','未知','女','月影魔女','月裔','神秘、孤傲，偶尔毒舌','擅长交换两个人的梦境，仅在月光下有效。','阻止第七座岛坠落','每轮新月都会失去一年的寿命','「梦里也有说不出口的真话。」','必定兑现亲口许下的诺言。',[21,70,50,34]]
].map(([name,age,gender,role,race,personality,special,goal,secret,quote,locks,traits],i)=>({id:'c'+i,name,age,gender,role,race,personality,special,goal,secret,quote,locks,traits,pic:String(i+1),fav:false}));
const seedStories=[
{title:'寄自明日的信',cast:['c0','c1'],mood:'悬疑',time:Date.now()-3600000,canon:true,event:'观星台上出现了一封来自明天的信，署名却是洛恩。',body:'钟敲了十一下，伊芙琳才在观星台的石栏上发现那封信。信纸摸上去还是热的，落款的日期却是明天。\n\n「别拆。」洛恩按住她的手。\n\n她低头看了看那只手。虎口处新添的伤口刚结了痂，拇指沾着蓝墨水，和信封上的指印恰好一样。\n\n「你写的？」\n\n「字是我的。」他停了停，「我还没写过。」\n\n高塔下传来一阵笑闹，卖夜宵的小贩收起了摊。伊芙琳把信纸斜过来，对着灯照。纸上只有一行细小的字。\n\n——明晚十一点，无论她说什么，都别让她听那颗星星。\n\n「那可有点晚了。」她抬起眼睛。很远的云层里，一颗小星正断断续续地哼着她找了十三年的摇篮曲。'},
{title:'燕尾号的第一位乘客',cast:['c2','c3'],mood:'温馨',time:Date.now()-86400000,canon:false,event:'米娅的飞空艇第一次起航，希尔带来了一位特别的乘客。',body:'希尔把一盆薄荷放在副驾驶座上，又细细替它系好了安全带。\n\n「它买票了吗？」米娅问。\n\n「付过了。你昨天喝的那杯茶，就是它出的叶子。」\n\n米娅想了一会儿，认真地从票夹里抽出一张全票，在上面盖了枚歪歪扭扭的戳。\n\n后来燕尾号飞过了七座岛，乘客簿上第一个名字一直没换过。圆滚滚的两个小字，薄荷。'}
].map((s,i)=>({...s,id:'s'+i,names:s.cast.map(id=>nativeChars.find(c=>c.id===id).name),engine:'示例故事',fav:false}));
const seedWorld={id:'sky',name:'星落群岛',kind:'奇幻冒险',era:'星历 312 年',theme:'sky',cover:'sky',desc:'漂浮于云海之上的七座岛屿，藏着星辰坠落前的最后一场梦。',back:'群岛以星核悬浮在云海之上。每年初雪，散落各地的旅人都会回到白塔，等待一场金色的流星雨。',places:'观星台、浮光港、暮色森林、白塔城',rules:'星辰承载记忆。凡人读懂一颗星的过往，就要交出一段自己的记忆。',chars:nativeChars,rels:[[0,1,'信赖','他是唯一知道那首摇篮曲的人。',85],[1,0,'守护','受故人之托护送她回家。',92],[0,4,'师徒','向她学习辨认星语。',78],[1,2,'旧友','曾在一场风暴中并肩作战。',75],[2,3,'搭档','一起寻找失落的第八座岛。',90],[3,4,'戒备','怀疑她和银斑病有关。',25]].map(([a,b,label,note,trust],i)=>({id:'r'+i,a:'c'+a,b:'c'+b,label,note,trust})),stories:seedStories};
let db, state, w, page='home', saveState='已自动保存',toastID;
const $app=$('#app'),modal=$('#dialog'),confirmBox=$('#check');
const who=id=>w.chars.find(c=>c.id===id);
const actions={},changes={},inputs={};
function toast(s){let e=modal.open?$("#modalNotice"):$("#toast");$$('.show',document).forEach(t=>t.classList.remove('show'));e.textContent=s;e.classList.add('show');clearTimeout(toastID);toastID=setTimeout(()=>e.classList.remove('show'),3000)}
function show(title,body,foot='',cls=''){
 if(page==="space") pauseClock();
 modal.className=cls;modal.innerHTML='<div id="modalNotice" role="status"></div><div class="mtop"><h2 id="modalTitle">'+esc(title)+'</h2>'+ib('关闭','close','close')+'</div><div class="mbody">'+body+'</div>'+(foot?'<div class="mfoot">'+foot+'</div>':'');
 if(!modal.open)modal.showModal();$('.mbody',modal).scrollTop=0;
}
function confirmDo(title,msg,run,ok='确认删除'){
 confirmBox.innerHTML='<div class="mbody"><h2 id="checkTitle">'+esc(title)+'</h2><p class="sub">'+esc(msg)+'</p></div><div class="mfoot"><button class="btn" id="no">取消</button><button class="btn danger" id="yes">'+esc(ok)+'</button></div>';
 confirmBox.showModal();$('#no').onclick=()=>confirmBox.close();$('#yes').onclick=()=>{confirmBox.close();run()};
}
actions.close=()=>modal.close();
function dl(name,data,type='text/plain;charset=utf-8'){let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)}
async function copyText(text){try{await navigator.clipboard.writeText(text);toast('已复制到剪贴板')}catch{dl('造梦纪-文本.txt',text);toast('剪贴板不可用，已下载文本')}}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(el&&!el.disabled)actions[el.dataset.act]?.(el.dataset.id,el,e)});
document.addEventListener('change',e=>changes[e.target.dataset.change]?.(e.target));
document.addEventListener('input',e=>inputs[e.target.dataset.input]?.(e.target));
document.addEventListener('submit',e=>e.preventDefault());
