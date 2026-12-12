const DEMO_V=1;
function demoProgram(){
 const L=(arr,f)=>arr.map(l=>Object.assign({},l,{title:l.t,dur:l.min||0,kind:l.kind||"lecture",video:l.video||"",notes:l.notes||""},f?f(l):{}));
 const P=D_SECTIONS.map((s,i)=>({n:i+1,title:s.title,about:s.about,art:s.art,hint:s.hint,price:0,exam:"",reward:"",quiz:[],
  lessons:L(s.topics.flatMap(t=>t.lessons.map(l=>Object.assign({topic:t.title},l))))}));
 P.push({n:7,title:"Новые материалы",about:"Новые видеоуроки, конспекты, гайды, практические разборы и авторские наработки. Здесь же периодически появляются новые зашифрованные послания.",art:4,hint:"Свежие публикации",price:0,exam:"",reward:"",quiz:[],lessons:L(D_FRESH,()=>({topic:""}))});
 P.push({n:8,title:"Лекции приглашённых специалистов",about:"Подарок участникам «Нового Солнца»",art:2,price:0,exam:"",reward:"",quiz:[],lessons:L(D_GIFTS,()=>({topic:""}))});
 return P}
const PROG=2;  
const titleOf=id=>{for(const s of DB.program)for(const l of s.lessons)if(l.id===id)return l.title};
const demoPath=p=>({seen:p.seen.map(titleOf),last:titleOf(p.last[0]),pos:{[titleOf(p.last[0])]:p.last[1]}});
const demoNotes=()=>D_NOTES.map(([lesson,d,t,e],i)=>({id:"demo"+(i+1),lesson,t,at:atDays(d,11+i%8),upd:atDays(e===undefined?d:e,e===undefined?11+i%8:20)}));
function demoSeed(){
 const p=D_PERSON(),u=p.user,days=n=>addDays(n);
 const spreads=u.spreads,ids=f=>spreads.filter(x=>x.kind==="spread"&&x.sentAt&&f(x)).map(x=>x.id),start=atDays(p.careDays,0);
 const notes={};Object.entries(u.notes).forEach(([i,l])=>notes[i]=l.map(([d,t])=>({d:fmt(atDays(d,12)),t,at:atDays(d,12)})));
 const user=Object.assign(mkU(u.id,u.name,u.email,7,1,[],p.subDays,-74,0,{openAll:true,done:false,passed:[],tested:[]}),u,{notes,demo:{v:DEMO_V,
  msg:{status:"draft",note:"",text:"",found:D_MESSAGE.fragments.flatMap((f,i)=>f.found?[i]:[]),remark:""},reward:null,casket:false,
  sub:{till:days(p.subDays)},solar:{bal:p.solar.reduce((a,x)=>a+x[1],0),log:p.solar.map(([d,n,t])=>({at:atDays(d,12),n,t}))},
  care:{ids:ids(x=>x.sentAt>=start),skip:ids(x=>x.sentAt<start)},
  lnotes:demoNotes(),drafts:{},prog:PROG,...demoPath(p)}});
 const payments=p.pays.map(([d,amount,solars,kind],i)=>({id:i+1,u:u.id,item:{kind:kind||"sub"},amount,solars,method:"Карта",at:atDays(d,13)}));
 const notifs=p.notifs.map(([d,t,type,a],i)=>({id:i+1,to:u.id,t,at:atDays(d,15),read:i>1,go:type==="spread"?{type,u:u.id,sid:spreads[a].id}:{type,v:a}}));
 return {program:[],users:{[u.id]:user},payments,payReqs:[],notifs,done:0}}
{let old=null;try{old=JSON.parse(demoStore.getItem(STORE))}catch(e){}
 const u=old&&old.users&&old.users.anna;
 DB={program:demoProgram()};DB=Object.assign(u&&u.demo&&u.demo.v===DEMO_V?old:demoSeed(),{program:DB.program});
 const dm=DB.users.anna.demo;
 if(dm.prog!==PROG){  
  const to={},path=demoPath(D_PERSON()),known=t=>DB.program.some(s=>s.lessons.some(l=>l.title===t));
  Object.entries(D_MOVED).forEach(([id,was])=>was.split(" ").forEach(w=>to[w]=id));
  dm.lnotes=demoNotes().concat((dm.lnotes||[]).filter(n=>!/^demo\d+$/.test(n.id)).map(n=>Object.assign(n,{lesson:to[n.lesson]||n.lesson})));
  dm.drafts=Object.entries(dm.drafts||{}).reduce((o,[k,t])=>{const id=k.slice(2);if(k[0]==="n"){const x="n:"+(to[id]||id);o[x]=o[x]?o[x]+"\n\n"+t:t}else if(dm.lnotes.some(n=>n.id===id))o[k]=t;return o},{});
  dm.seen=[...new Set(path.seen.concat((dm.seen||[]).filter(known)))];dm.pos=Object.assign(path.pos,Object.fromEntries(Object.entries(dm.pos||{}).filter(([t])=>known(t))));if(!known(dm.last))dm.last=path.last;
  DB.users.anna.spreads.forEach(x=>{if(x.lesson&&!known(x.lesson.title))x.lesson=D_PERSON().user.spreads.filter(y=>y.q===x.q).map(y=>y.lesson)[0]||null});
  dm.prog=PROG}
 if(!dm.drafts)dm.drafts={};
 const a=DB.users.anna,soon=addDays(3);  
 if(a.demo.sub.till<soon)a.demo.sub.till=addDays(D_PERSON().subDays);if(a.fbUntil<soon)a.fbUntil=addDays(D_PERSON().subDays);
 a.fbWarned=a.fbUntil;sidN=Math.max(sidN,...a.spreads.map(s=>s.id));
 try{demoStore.setItem(STORE,JSON.stringify(DB));demoStore.setItem("tp-local-sess","anna");demoStore.setItem("tp-last-active",String(Date.now()))}catch(e){}}
