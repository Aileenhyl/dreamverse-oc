'use strict';
// World-level starting positions are shared by its rooms. Each room replays
// only its own immutable events, including after an IF cut or a checkpoint.
const houses45=(o=w)=>o?.houses45||[];
const house45=(id,o=w)=>houses45(o).find(f=>f.id===id);
const pairKey45=(a,b)=>a<b?a+':'+b:b+':'+a;
const stance45=n=>n>=60?'同盟':n>=20?'友好':n<=-60?'敌对':n<=-20?'竞争':'中立';
const houseKinds45=['组织','阵营','家族','国家','学院','宗门','公会','社团','公司','帮派','军团','教团'];
const colors45=['#b69aff','#80dcd1','#f0bc83','#f29cb6','#86baff','#a5cf82','#e6a1ee','#b4bdd5'];
const shades45=['藤紫','湖绿','杏金','绯红','天蓝','草绿','丁香','银灰'];
Object.assign(paths,{
 banner45:'<path d="M5 22V3m0 1c6-5 9 5 15 0v11c-6 5-9-5-15 0"/>',
 hall45:'<path d="M2 8h20L12 2 2 8Zm2 12h16M2 22h20M5 11v6m5-6v6m4-6v6m5-6v6"/>',
 crest45:'<path d="m12 2 8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5l8-3Z"/><path d="M12 6q.6 4.5 4 5-3.4.5-4 5-.6-4.5-4-5 3.4-.5 4-5Z"/>'
});
const houseCache45=new WeakMap();
function ledgers45(r,o){
 if(!r?.log)return;
 const heads=o.houses45,pacts=o.pacts45;
 let book=houseCache45.get(r),len=r.log.length,added=len-(book?.len||0);
 if(!book||book.heads!==heads||book.pacts!==pacts||added<0||book.top!==r.log[added]){
  book={heads,pacts,scores:new Map(),loyal:new Map()};
  for(const p of pacts||[])book.scores.set(pairKey45(p.a,p.b),p.score);
  for(const f of heads||[])for(const m of f.members)book.loyal.set(f.id+':'+m.id,m.loyalty);
  houseCache45.set(r,book);added=len
 }
 const bump=(f,id,delta)=>{
  const k=f+':'+id;
  if(book.loyal.has(k))book.loyal.set(k,maxMin(book.loyal.get(k)+delta))
 };
 for(let i=added-1;i>=0;i--){
  const l=r.log[i];
  if(!l.house45)continue;
  if(l.other45){
   const k=pairKey45(l.house45,l.other45);
   book.scores.set(k,maxMin((book.scores.get(k)||0)+l.turn45,-100,100))
  }
  bump(l.house45,l.a,l.devotion45);
  bump(l.other45||l.house45,l.b,l.duty45)
 }
 book.len=len;book.top=r.log[0];
 return book
}
function roster45(f,r=null,o=w){
 const book=ledgers45(r,o);
 return f.members.map(m=>({...m,base:m.loyalty,loyalty:book?.loyal.get(f.id+':'+m.id)??m.loyalty}))
}
function pact45(a,b,r=null,o=w){
 const k=pairKey45(a,b),p=o.pacts45?.find(p=>pairKey45(p.a,p.b)===k);
 const base=p?.score??0,score=ledgers45(r,o)?.scores.get(k)??base;
 return {base,score,stance:stance45(score),note:p?.note||''}
}
function affiliations45(id,r=null,o=w){
 const rows=[];
 for(const f of houses45(o)){
  const m=f.members.find(m=>m.id===id);
  if(m)rows.push({f,m:{...m,base:m.loyalty,loyalty:ledgers45(r,o)?.loyal.get(f.id+':'+id)??m.loyalty}})
 }
 return rows
}
// Common cause and rival loyalties color everyday encounters. They never
// change an author's fixed personal trust or confer knowledge of other events.
function civicBias45(r,a,b,personal=false){
 if(!houses45().length)return 0;
 const publicTies=id=>affiliations45(id,r).filter(v=>!v.m.hidden);
 const left=publicTies(a),right=publicTies(b);
 let total=0,pairs=0;
 for(const x of left)for(const y of right){
  const score=x.f===y.f?70:pact45(x.f.id,y.f.id,r).score;
  if(score){total+=score*(personal?x.m.loyalty:(x.m.loyalty+y.m.loyalty)/2)/100;pairs++}
 }
 return pairs?Math.round(total/(10*pairs)):0
}
function detachMember45(id){
 if(w.houses45)w.houses45=w.houses45.map(f=>({...f,members:f.members.filter(m=>m.id!==id)}))
}
function validHouses45(o,id){
 if(!('houses45'in o||'pacts45'in o))return true;
 if(!Array.isArray(o.houses45)||!Array.isArray(o.chars)||('pacts45'in o&&!Array.isArray(o.pacts45)))return false;
 const cast=new Set(o.chars.map(c=>c?.id)),groups=new Set(),pairs=new Set();
 const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));
 const txt=(s,n)=>typeof s==='string'&&s.length<=n;
 for(const f of o.houses45){
  if(!exact(f,['id','name','kind','color','goal','desc','members','auto'])||!id(f.id)||groups.has(f.id)||
    !txt(f.name,40)||!f.name.trim()||!txt(f.kind,20)||!f.kind.trim()||!txt(f.goal,180)||!txt(f.desc,1600)||
    !txt(f.color,7)||!/^#[0-9a-f]{6}$/i.test(f.color)||!Array.isArray(f.members)||('auto'in f&&typeof f.auto!=='boolean'))return false;
  groups.add(f.id);
  const roster=new Set();
  for(const m of f.members){
   if(!exact(m,['id','role','loyalty','hidden'])||!id(m.id)||!cast.has(m.id)||roster.has(m.id)||!txt(m.role,36)||
    !Number.isInteger(m.loyalty)||m.loyalty<0||m.loyalty>100||typeof m.hidden!=='boolean')return false;
   roster.add(m.id)
  }
 }
 for(const p of o.pacts45||[]){
  if(!exact(p,['a','b','score','note'])||!groups.has(p.a)||!groups.has(p.b)||p.a===p.b||!txt(p.note,500)||
   !Number.isInteger(p.score)||Math.abs(p.score)>100||pairs.has(pairKey45(p.a,p.b)))return false;
  pairs.add(pairKey45(p.a,p.b))
 }
 return true
}
function validCouncil45(l,id){
 if(!('house45'in l))return !['other45','turn45','devotion45','duty45'].some(k=>k in l);
 // Past participants and factions may since have been removed by the author.
 return id(l.house45)&&!!l.b&&l.b!==l.a&&typeof l.fact==='string'&&!!l.fact.trim()&&
  (l.other45===''||id(l.other45)&&l.other45!==l.house45)&&Number.isInteger(l.turn45)&&
  (l.other45?Math.abs(l.turn45)<=30:l.turn45===0)&&[l.devotion45,l.duty45].every(n=>Number.isInteger(n)&&Math.abs(n)<=25)&&
  !l.fact43&&!l.ensemble&&!l.crowd&&!l.c&&!l.ear&&!l.ref&&!l.arc&&!l.kind
}
