function renderProfile(){
 const u=S,pays=DB.payments.filter(p=>p.u===u.id).sort((a,b)=>b.at.localeCompare(a.at));
 $("prTitle").textContent=u.name;
 $("prGrid").innerHTML=`
  <div class="pcard"><h3>Данные</h3>
   <div class="fld"><label for="prName">Имя</label><input id="prName" value="${esc(u.name)}" autocomplete="given-name"></div>
   <div class="fld"><label for="prEmail">Почта</label><input id="prEmail" type="email" value="${esc(u.email)}" autocomplete="email" aria-describedby="prEmailErr"${CLOUD?" readonly":""}><p class="ferr" id="prEmailErr" role="alert" hidden></p></div>${CLOUD?`<p class="hint2">Чтобы изменить электронную почту, обратитесь к преподавателю.</p>`:""}
   <p class="ferr" id="prErr" hidden></p><div class="drow"><button class="btn" id="prSave">Сохранить</button><span class="ok-msg" id="prOk" hidden>Сохранено</span></div></div>
  <div class="pcard"><h3>Пароль</h3>
   <div class="fld"><label for="pwOld">Текущий пароль</label><input id="pwOld" type="password" autocomplete="current-password"></div>
   <div class="fld"><label for="pwNew">Новый пароль</label><input id="pwNew" type="password" autocomplete="new-password" placeholder="минимум ${PW_MIN} символов"></div>
   <div class="fld"><label for="pwNew2">Повтори новый пароль</label><input id="pwNew2" type="password" autocomplete="new-password"></div>
   <p class="ferr" id="pwErr" hidden></p><div class="drow"><button class="btn" id="pwSave">Сменить пароль</button><span class="ok-msg" id="pwOk" hidden>Пароль изменён</span></div></div>
  <div class="pcard pay-only"><h3>Обратная связь и сессии</h3>
   <ul class="stlist"><li>Обратная связь<b>${isFb(u)?`до ${fmt(u.fbUntil)} · ${daysLeft(u.fbUntil)} ${plural(daysLeft(u.fbUntil),"день","дня","дней")}`:u.fbUntil?`закончилась ${fmt(u.fbUntil)}`:"не подключена"}</b></li>
   <li>Личные сессии<b>${u.sessions?`осталось ${u.sessions}`:"нет"}</b></li></ul>
   <div class="drow"><button class="btn" id="prFb">${isFb(u)?"Продлить на месяц":"Подключить"} · ${rub(FB_PRICE)}</button>${u.cur.stage>=6?`<button class="btn ghost" id="prSes">5 сессий · ${rub(SES_PRICE)}</button>`:""}</div></div>
  <div class="pcard"><h3>Уведомления</h3>
   <p class="hint2">На платформе уведомления приходят всегда. Копии можно получать сюда:</p>
   <label class="chk"><input type="checkbox" id="pfEmail" ${u.prefs.email?"checked":""}>На почту ${esc(u.email)}</label>
   <label class="chk"><input type="checkbox" id="pfTg" ${u.prefs.tg?"checked":""} ${u.tg?"":"disabled"}>В Телеграм ${u.tg?esc(u.tg):"(сначала привяжи аккаунт)"}</label>
   <div class="drow"><button class="btn ghost sm" id="tgLink">${u.tg?"Отвязать Телеграм":"Привязать Телеграм"}</button></div>
   <p class="hint2">Привязка Телеграма нужна и для оплаты через Tribute: так платформа узнаёт, кто оплатил.</p></div>
  <div class="pcard"><h3>Мои ступени</h3><ul class="stlist">${DB.program.map(s=>`<li>${s.n} · ${esc(short(s))}<b>${s.n<u.cur.stage?"пройдена":s.n===u.cur.stage&&owns(u,s.n)?"идёт сейчас":FREE?"впереди":s.n===7?"подарок":owns(u,s.n)?"оплачена":"не оплачена"}</b></li>`).join("")}</ul></div>
  <div class="pcard pay-only"><h3>История оплат</h3>${pays.length?`<div class="tbl" style="border:0;background:none"><table class="mini-t"><thead><tr><th>Дата</th><th>Покупка</th><th class="r">Сумма</th></tr></thead><tbody>${pays.map(p=>`<tr><td>${fmt(p.at)}</td><td>${esc(itemName(p.item))}<br><small style="color:var(--dim)">${esc(p.method)}</small></td><td class="r num">${rub(p.amount)}</td></tr>`).join("")}</tbody></table></div>`:`<p class="hint2">Оплат пока нет.</p>`}</div>`;
 bindEmail("prEmail");$("prSave").onclick=()=>saveProfileName(u);  
 $("pwSave").onclick=()=>saveProfilePassword(u);pwEyes($("pwSave").closest(".pcard,.box,.panel")||document);
 $("prFb").onclick=()=>openPay({kind:"fb"},()=>renderProfile());
 const ps=$("prSes");if(ps)ps.onclick=()=>openPay({kind:"sessions"},()=>renderProfile());
 $("pfEmail").onchange=e=>{u.prefs.email=e.target.checked;persist();toast(e.target.checked?"Копии будут приходить на почту":"Копии на почту отключены")};
 $("pfTg").onchange=e=>{u.prefs.tg=e.target.checked;persist();toast(e.target.checked?"Копии будут приходить в Телеграм":"Копии в Телеграм отключены")};
 $("tgLink").onclick=()=>{if(u.tg){u.tg="";u.prefs.tg=false;toast("Телеграм отвязан")}else{u.tg="@"+(u.email.split("@")[0]);u.prefs.tg=true;toast("В рабочей версии откроется бот Telegram. В прототипе аккаунт привязан сразу")}persist();renderProfile()};
}

 
const MON=["янв","февр","мар","апр","мая","июн","июл","авг","сент","окт","нояб","дек"];
let qQuick=null;
function applyQ(q){
 qQuick=q;
 if(q==="reset"){$("qFrom").value="";$("qTo").value="";$("qType").value="all";$("qWho").value="all";qQuick=null;return}
 if(q==="exams"){$("qFrom").value="";$("qTo").value="";$("qType").value="exam";qStat="wait";return}  
 if(q==="old"){$("qFrom").value="";$("qTo").value=addDays(-2);$("qSort").value="old";return}
 if(q==="1"){$("qFrom").value=addDays(-1);$("qTo").value=addDays(-1);return}
 $("qFrom").value=addDays(-(+q));$("qTo").value=TODAY;
}
const lastAct=x=>x.thread.length?msgT(x.thread[x.thread.length-1]):(x.sentAt||x.at);
let qStat="all";
const sentAll=()=>Object.values(DB.users).flatMap(u=>u.spreads.filter(x=>x.sentAt&&!x.mDeletedAt&&!(x.deletedAt&&x.mDismissed)).map(x=>({u,x})));
const answeredAll=()=>sentAll().filter(i=>!i.x.deletedAt&&(i.x.status==="done"||i.x.status==="returned"));
 
let chatsFolder="all",chatsType="spread",chatsQuery="";
const chTypeOk=x=>chatsType==="question"?x.kind==="question":chatsType==="exam"?x.kind==="exam":x.kind!=="question"&&x.kind!=="exam";  
const chatsBadge=()=>{const s=new Set();sentAll().forEach(({u,x})=>{if(x.unreadM)s.add(u.id)});return s.size};
function chatRows(){
 const byU=new Map();
 sentAll().forEach(({u,x})=>{if(!chTypeOk(x))return;if(!byU.has(u.id))byU.set(u.id,{u,items:[]});byU.get(u.id).items.push(x)});
 return [...byU.values()].map(g=>{
  const unread=g.items.filter(x=>x.unreadM).length;
  let last=null,lastT="";g.items.forEach(x=>{const t=lastAct(x);if(t>lastT){lastT=t;last=x}});
  const lm=last&&last.thread.length?[...last.thread].reverse().find(m=>m.t||m.img||m.voice):null;
  const wait=g.items.some(x=>x.status==="wait"&&!x.deletedAt);
  return {u:g.u,items:g.items,unread,lastT,last,lm,wait};
 });
}
function renderChats(){
 placeChatPane();
 const sent=sentAll();
 const uu=pred=>{const s=new Set();sent.forEach(({u,x})=>{if(pred(x)&&x.unreadM)s.add(u.id)});return s.size};
 const unrS=uu(x=>x.kind!=="question"&&x.kind!=="exam"),unrQ=uu(x=>x.kind==="question"),unrE=uu(x=>x.kind==="exam");
 const all=chatRows().filter(r=>!chatsQuery||(r.u.name||"").toLowerCase().includes(chatsQuery));
 const unread=all.filter(r=>r.unread>0);
 document.querySelectorAll("#chFolder button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.f===chatsFolder));
 document.querySelectorAll("#chType button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===chatsType));
 const set=(id,v)=>{const el=$(id);if(el)el.textContent=v||""};
 set("chfUnread",unrS+unrQ+unrE);set("chtS",unrS);set("chtQ",unrQ);set("chtE",unrE);
 const cw=$("chWait");if(cw){const w=waitingAll().length;cw.textContent=w?`${w} ${plural(w,"ждёт","ждут","ждут")} ответа`:"все отвечены"}
 const rows=(chatsFolder==="unread"?unread:all).slice().sort((a,b)=>((b.unread>0)-(a.unread>0))||b.lastT.localeCompare(a.lastT));
 const box=$("mchats");if(!box)return;
 const actId=chatU&&!$("vdlg").hidden?String(chatU.id):null;
 if(!rows.length){box.innerHTML=`<div class="emptyq"><b>${chatsQuery?"Никого не нашли":chatsFolder==="unread"?"Непрочитанных нет":"Здесь пока пусто"}</b>${chatsQuery?"Попробуй другое имя.":chatsFolder==="unread"?"Как только ученица пришлёт новое — переписка поднимется сюда.":chatsType==="question"?"Вопросы учениц по лекциям появятся здесь.":"Расклады, квесты и Итоги учениц появятся здесь."}</div>`;return}
 box.innerHTML=rows.map(r=>{
  const u=r.u,lm=r.lm,mono=((u.name||"?").trim().charAt(0)||"?").toUpperCase();
  let prev;
  if(lm)prev=(lm.from==="master"?"Ты: ":"")+(lm.t||(lm.voice?"🎤 голосовое":lm.img?"📷 фото":""));
  else if(r.last)prev=r.last.q||r.last.desc||kindName(r.last);else prev="";
  const kindTag=r.last&&r.last.kind==="exam"?`<span class="cr-kind">Итог</span>`:"";
  const right=r.unread?`<span class="cr-badge">${r.unread}</span>`:(lm&&lm.from==="master")?`<span class="cr-read">✓✓</span>`:r.wait?`<span class="cr-wait">ждёт</span>`:"";
  return `<button class="chatrow ${r.unread?"unread":""} ${actId===String(u.id)?"active":""}" data-uid="${esc(u.id)}">`+
   `<span class="cr-av">${esc(mono)}</span>`+
   `<span class="cr-main"><span class="cr-top"><b class="cr-name">${esc(u.name)}</b><span class="cr-time">${r.lastT?fmt(r.lastT):""}</span></span>`+
   `<span class="cr-bot">${kindTag}<span class="cr-prev">${esc(prev)}</span>${right}</span></span></button>`;
 }).join("");
 box.querySelectorAll("[data-uid]").forEach(b=>b.onclick=()=>openPerson(b.dataset.uid));
}


function openPerson(uid){ openPersonChat(uid); }
document.querySelectorAll("#chFolder button").forEach(b=>b.onclick=()=>{chatsFolder=b.dataset.f;renderChats()});
document.querySelectorAll("#chType button").forEach(b=>b.onclick=()=>{chatsType=b.dataset.t;renderChats()});
{const si=$("chSearch");if(si)si.addEventListener("input",()=>{chatsQuery=si.value.trim().toLowerCase();renderChats()});}
 
const MCH_WIDE="(min-width:900px)";
function placeChatPane(){const dlg=$("vdlg"),pane=$("chatPane");if(!dlg||!pane)return;
 if(curView()==="mchats"&&window.matchMedia(MCH_WIDE).matches){if(dlg.parentElement!==pane)pane.appendChild(dlg);dlg.classList.add("embedded");document.body.classList.add("chats-embed");}
 else if(dlg.classList.contains("embedded")){if(dlg.parentElement!==document.body)document.body.appendChild(dlg);dlg.classList.remove("embedded");document.body.classList.remove("chats-embed");}
 syncChatPane();}
function syncChatPane(){const e=$("chatEmpty"),dlg=$("vdlg");if(e&&dlg)e.hidden=dlg.classList.contains("embedded")&&!dlg.hidden;}
function unembedChat(){const d=$("vdlg");if(d&&d.classList.contains("embedded")){d.hidden=true;if(d.parentElement!==document.body)document.body.appendChild(d);d.classList.remove("embedded");document.body.classList.remove("chats-embed");chatS=null;}}
window.addEventListener("resize",()=>{if(curView()==="mchats")placeChatPane()});
function renderQueue(){
 const W=waitingAll(),D=answeredAll();$("qsW").textContent=W.length||"";$("qsD").textContent=D.length||"";$("qsA").textContent=sentAll().length||"";
 document.querySelectorAll("#qStat button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===qStat));
 const all0=(qStat==="wait"?W:qStat==="done"?D:sentAll()).map(({u,x})=>({u,x,day:dayOf(x.sentAt||x.at)}));
 const ws=$("qWho"),wv=ws.value,us=Object.values(DB.users);
 ws.innerHTML=`<option value="all">Все ученицы</option>`+us.map(u=>{const c=all0.filter(i=>i.u.id===u.id).length;return `<option value="${esc(u.id)}">${esc(u.name)}${c?` · ${c}`:""}</option>`}).join("");
 ws.value=us.some(u=>u.id===wv)?wv:"all";
 const who=ws.value,ty=$("qType").value,from=$("qFrom").value,to=$("qTo").value,sort=$("qSort").value;
 const items=all0.filter(i=>(who==="all"||i.u.id===who)&&(ty==="all"||i.x.kind===ty)&&(!from||i.day>=from)&&(!to||i.day<=to)).sort((a,b)=>(b.x.unreadM-a.x.unreadM)||((a.x.status==="wait"&&!a.x.deletedAt?0:1)-(b.x.status==="wait"&&!b.x.deletedAt?0:1))||(a.x.unreadM&&b.x.unreadM?lastAct(b.x).localeCompare(lastAct(a.x)):0)||(sort==="old"?a.day.localeCompare(b.day):b.day.localeCompare(a.day)));
 $("qCnt").textContent=`Показано: ${items.length} из ${all0.length}`;
 document.querySelectorAll("#qQuick button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.q===qQuick));
 const st=us,ending=st.filter(s=>s.fbUntil&&daysLeft(s.fbUntil)>=0&&daysLeft(s.fbUntil)<=7).length;
 const cnt=k=>all0.filter(i=>i.x.kind===k).length;
 $("mChips").innerHTML=`<span class="mchip"><b>${cnt("spread")}</b> ${plural(cnt("spread"),"расклад","расклада","раскладов")}</span><span class="mchip"><b>${cnt("quest")}</b> ${plural(cnt("quest"),"квест","квеста","квестов")}</span><span class="mchip"><b>${cnt("exam")}</b> Посвящ.</span>${FREE?"":`<span class="mchip"><b>${st.filter(s=>isFb(s)).length}</b> с обратной связью</span><span class="mchip"><b>${ending}</b> заканчивается на неделе</span>`}<span class="mchip">отвечено сегодня: <b>${DB.done}</b></span>`+(all0.some(i=>i.x.unreadM)?`<span class="newtag" style="align-self:center">${all0.filter(i=>i.x.unreadM).length} новых — они сверху</span>`:"");
 if(!items.length&&qStat!=="wait"&&!all0.length){$("mq").innerHTML=`<div class="emptyq"><b>Пока пусто</b>${qStat==="done"?"Здесь будут все расклады, квесты и вопросы, на которые ты уже ответила.":"Здесь будут все расклады, квесты, вопросы и Итоги, которые ученицы отправили."}</div>`;return}
 if(!items.length){
  const match=i=>(who==="all"||i.u.id===who)&&(ty==="all"||i.x.kind===ty)&&(!from||dayOf(i.x.sentAt||i.x.at)>=from)&&(!to||dayOf(i.x.sentAt||i.x.at)<=to);
  const other=[["all","во «Всех»",sentAll()],["wait","в «Ждут ответа»",W],["done","в «Отвеченных»",D]].filter(o=>o[0]!==qStat).map(o=>[o[0],o[1],o[2].filter(match).length]).filter(o=>o[2]);
  if(other.length){const tn={spread:"расклады",quest:"квесты",exam:"Итоги",question:"вопросы"}[ty]||"записи";
   $("mq").innerHTML=`<div class="emptyq"><b>${qStat==="wait"?"Сейчас ничего не ждёт ответа":"Здесь пусто"}</b>Зато ${tn} есть ${other.map(o=>`${o[1]} (${o[2]})`).join(" и ")}.<div class="drow" style="justify-content:center;margin-top:14px">${other.map(o=>`<button class="btn ghost sm" data-goto="${o[0]}">Открыть «${{wait:"Ждут ответа",done:"Отвеченные",all:"Все"}[o[0]]}»</button>`).join("")}</div></div>`;
   $("mq").querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>{qStat=b.dataset.goto;renderQueue()});return}
 }
 if(!items.length){$("mq").innerHTML=all0.length?`<div class="emptyq"><b>За этот период ничего нет</b>Измени фильтр или нажми «Сбросить», чтобы увидеть всю очередь.</div>`:`<div class="emptyq"><b>Всё проверено</b>Новые расклады, квесты и Итоги появятся здесь, как только ученицы их отправят.</div>`;return}
 $("mq").innerHTML=items.map(({u,x,day})=>{const w=-daysLeft(day),lm=x.thread.length?x.thread[x.thread.length-1]:null,q=lm&&lm.from==="student";
  if(x.deletedAt)return `<article class="mi gone ${x.unreadM?"new":""}">${imgOf(x)}
   <div class="mi-b">
    <div class="mi-h"><span class="gone-tag">Удалён ученицей</span><button class="link" data-who="${esc(u.id)}" style="font-size:14px;color:var(--ink)">${esc(u.name)}</button><span>${kindName(x)}</span><span>удалён ${fmt(x.deletedAt)}</span></div>
    <h3>${esc(x.q)}</h3>${x.cards?`<p class="src">${esc(x.cards)}</p>`:""}
    <p class="desc" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(x.desc)}</p>
    <div class="drow"><button class="btn ghost" data-open="${esc(u.id)}:${esc(x.id)}">Посмотреть</button><button class="link" data-dis="${esc(u.id)}:${esc(x.id)}">Убрать из очереди</button><button class="link danger" data-hard="${esc(u.id)}:${esc(x.id)}">Удалить навсегда</button></div>
   </div></article>`;
  return `<article class="mi ${x.unreadM?"new":""}">${imgOf(x)}
   <div class="mi-b">
    <div class="mi-h"><span class="typ ${x.kind==="exam"?"ex":""}">${kindName(x)}</span>${qStat!=="wait"&&x.status!=="wait"?`<span class="st ${x.status==="returned"?"wait":x.status}">${stLabel[x.status]||""}</span>`:""}<button class="link" data-who="${esc(u.id)}" style="font-size:14px;color:var(--ink)">${esc(u.name)}</button><span>${esc(u.cur.stage)} ступень</span><span>${fmt(day)}${w>=1?` · ждёт ${w} ${plural(w,"день","дня","дней")}`:""}</span>${u.fbUntil?`<span>обратная связь до ${fmt(u.fbUntil)}</span>`:""}${x.unreadM?`<span class="newtag">${q?"новое сообщение":"новое"}</span>`:q?`<span class="typ">новый вопрос</span>`:""}</div>
    <h3>${esc(x.q)}</h3>${x.bg?`<p class="bgq"><b>Предыстория:</b> ${esc(x.bg)}</p>`:""}${x.cards?`<p class="src">${esc(x.cards)}</p>`:""}${x.score?`<p class="src">Тест: ${esc(x.score)}</p>`:""}
    ${x.desc&&x.desc!==x.q?`<p class="desc" style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(x.desc)}</p>`:""}
    ${q?`<p class="lastm"><b>${esc(u.name)}:</b> ${esc(lm.t)}</p>`:""}
    <div class="drow"><button class="btn${x.status!=="wait"?" ghost":""}" data-open="${esc(u.id)}:${esc(x.id)}">${x.status!=="wait"?"Открыть переписку":x.kind==="exam"?"Проверить Итог":q?"Открыть переписку":"Открыть и ответить"}</button></div>
   </div></article>`}).join("");
 $("mq").querySelectorAll("[data-who]").forEach(b=>b.onclick=()=>{$("qWho").value=b.dataset.who;renderQueue();window.scrollTo({top:0})});
 $("mq").querySelectorAll("[data-hard]").forEach(b=>b.onclick=()=>{if(b.dataset.c!=="1"){b.dataset.c="1";b.textContent="Точно удалить? Нажми ещё раз";return}const [uid,sid]=b.dataset.hard.split(":"),u=DB.users[uid],x=u&&u.spreads.find(s=>s.id===+sid);if(x)masterDelete(u,x)});
 $("mq").querySelectorAll("[data-dis]").forEach(b=>b.onclick=()=>{const [uid,sid]=b.dataset.dis.split(":"),x=DB.users[uid].spreads.find(s=>s.id===+sid);if(x){x.mDismissed=true;x.unreadM=false;persist();renderQueue();refresh();toast("Убрано из очереди. Расклад остался в карточке ученицы")}});
 $("mq").querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{const [uid,sid]=b.dataset.open.split(":");openChat(uid,+sid,"master")});
}
document.querySelectorAll("#qStat button").forEach(b=>b.onclick=()=>{qStat=b.dataset.s;renderQueue()});
["qWho","qType","qFrom","qTo","qSort"].forEach(id=>$(id).addEventListener("input",()=>{if(id==="qFrom"||id==="qTo")qQuick=null;renderQueue()}));
document.querySelectorAll("#qQuick button").forEach(b=>b.onclick=()=>{applyQ(b.dataset.q);renderQueue()});

 
let fsQuick=null;
function filtered(){
 const q=$("fsName").value.trim().toLowerCase(),f=$("fsField").value,from=$("fsFrom").value,to=$("fsTo").value,key=f==="fb"?"fbUntil":f;
 return Object.values(DB.users).filter(s=>{
  if(q&&!(s.name.toLowerCase().includes(q)||s.email.includes(q)))return false;
  if(from||to){const d=s[key];if(!d)return false;if(from&&d<from)return false;if(to&&d>to)return false}
  return true;
 }).sort((a,b)=>(b[key]||"").localeCompare(a[key]||""));
}
function renderStudents(){
 const list=filtered(),total=Object.keys(DB.users).length,wait=waitingAll();
 $("fsCnt").textContent=`Найдено: ${list.length} из ${total}`;
 document.querySelectorAll("#fsQuick button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.q===fsQuick));
 if(!list.length){$("mStud").innerHTML=`<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--mute);font-family:var(--sans)">${Object.keys(DB.users).length?"Под этот фильтр никто не подходит. Измени даты или нажми «Сбросить».":"Пока ни одной ученицы. Они появятся здесь сразу после регистрации."}</td></tr>`;return}
 $("mStud").innerHTML=list.map(s=>{
  const n=L(Math.min(s.cur.stage,7)),done=Math.min(s.cur.lesson-1,n),dl=s.fbUntil?daysLeft(s.fbUntil):null,ad=daysLeft(s.active);
  const fb=s.fbUntil?(dl>=0?`<span class="fbc on">до ${fmt(s.fbUntil)} · ${dl} ${plural(dl,"день","дня","дней")}</span>`:`<span class="fbc end">истекла ${fmt(s.fbUntil)}</span>`):`<span class="fbc">нет</span>`;
  const w=wait.filter(i=>i.u.id===s.id).length,nw=s.spreads.filter(x=>x.unreadM).length;
  const act=ad===0?"сегодня":ad===-1?"вчера":`${fmt(s.active)} · ${-ad} ${plural(-ad,"день","дня","дней")} назад`;
  return `<tr><td><button class="link" data-card="${esc(s.id)}" style="font-family:var(--serif);font-size:1.05rem;color:var(--ink)">${esc(s.name)}</button><br><span class="hint">${esc(s.email)}</span></td>
   <td>${esc(s.cur.stage)} · ${esc(short(ST(s.cur.stage)))}${owns(s,s.cur.stage)?"":' <span class="fbc end">не оплачена</span>'}<div class="mini-bar"><i style="width:${Math.round(done/(n+1)*100)}%"></i></div></td>
   <td class="dt">${fmt(s.joined)}</td><td class="dt">${act}</td>
   <td class="pay-only">${noPay(s)?'<span class="fbc on">без оплат</span>':fb}</td><td class="num">${w?`<button class="link" data-q="${esc(s.id)}">${w} → открыть</button>`:"—"}${nw?` <span class="newtag">новое</span>`:""}</td>
   <td><div class="acts"><button class="btn ghost sm" data-card="${esc(s.id)}">Карточка</button></div></td></tr>`}).join("");
 $("mStud").querySelectorAll("[data-card]").forEach(b=>b.onclick=()=>openStudent(b.dataset.card));
 $("mStud").querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{showView("mqueue");$("qWho").value=b.dataset.q;renderQueue()});
}
["fsName","fsField","fsFrom","fsTo"].forEach(id=>$(id).addEventListener("input",()=>{if(id!=="fsName"&&id!=="fsField")fsQuick=null;if(id==="fsField"&&fsQuick&&fsQuick!=="reset")applyQuick(fsQuick);renderStudents()}));
function applyQuick(q){
 const fb=$("fsField").value==="fb";fsQuick=q;
 if(q==="reset"){$("fsFrom").value="";$("fsTo").value="";$("fsName").value="";fsQuick=null;return}
 if(q==="month"){const d=new Date();$("fsFrom").value=isoDay(new Date(Date.UTC(d.getFullYear(),d.getMonth(),1)));$("fsTo").value=isoDay(new Date(Date.UTC(d.getFullYear(),d.getMonth()+1,0)));return}
 const n=+q;if(fb){$("fsFrom").value=TODAY;$("fsTo").value=addDays(n)}else{$("fsFrom").value=addDays(-n);$("fsTo").value=TODAY}
}
document.querySelectorAll("#fsQuick button").forEach(b=>b.onclick=()=>{applyQuick(b.dataset.q);renderStudents()});

 
let cardId=null;
function openStudent(id){cardId=id;if($("cdlg").hidden)lastFocus=document.activeElement;renderStudentCard();$("cdlg").hidden=false;$("cClose").focus()}
function renderStudentCard(){
 const u=DB.users[cardId];if(!u)return;
 const pays=DB.payments.filter(p=>p.u===u.id).sort((a,b)=>b.at.localeCompare(a.at)),sum=pays.reduce((a,p)=>a+p.amount,0);
 const list=u.spreads.filter(x=>!x.mDeletedAt).slice().sort((a,b)=>(b.unreadM-a.unreadM)||(b.at||"").localeCompare(a.at||""));
 const notOwned=DB.program.filter(s=>s.n<7&&!owns(u,s.n));
 const ad=daysLeft(u.active);
 $("cBox").innerHTML=`
  <div class="sc-h"><div><div class="lab"><i></i>Карточка ученицы</div><h3 id="cName">${esc(u.name)}</h3><p>${esc(u.email)}${u.tg?" · "+esc(u.tg):""} · регистрация ${fmt(u.joined)} · активность ${ad===0?"сегодня":ad===-1?"вчера":fmt(u.active)}</p></div><button class="dx" id="cClose" aria-label="Закрыть">×</button></div>
  <div class="chipsrow" style="margin:0"><span class="mchip"><b>${esc(u.cur.stage)}</b> ступень · ${Math.min(u.cur.lesson-1,L(u.cur.stage))} из ${L(u.cur.stage)} лекций</span><span class="mchip pay-only">обратная связь: <b>${isFb(u)?"до "+fmt(u.fbUntil):u.fbUntil?"истекла":"нет"}</b></span><span class="mchip pay-only">сессий: <b>${u.sessions||0}</b></span><span class="mchip"><b>${gotOf(u)}</b> арканов</span><span class="mchip pay-only">оплачено всего: <b>${rub(sum)}</b></span></div>
  <div class="drow pay-only"><button class="btn sm" id="cFb">+ месяц обратной связи</button>${isFb(u)?`<button class="link danger" id="cFbOff">Отключить обратную связь</button>`:""}${notOwned.length?`<select id="cStageSel" style="background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:8px 12px;font:inherit;font-size:12.5px" aria-label="Ступень">${notOwned.map(s=>`<option value="${s.n}">${s.n} ступень · ${esc(short(s))}</option>`).join("")}</select><button class="btn ghost sm" id="cStage">Открыть ступень</button>`:""}</div>
  <p class="hint2 pay-only">Кнопки вносят оплату с пометкой «Вручную» и сразу открывают доступ. Используй их, если ученица оплатила переводом.</p>
  <div class="sc-cols">
   <div class="sc-sec"><h4>Прогресс</h4>${DB.program.map(s=>{const n=s.lessons.length,st=s.n<u.cur.stage?"пройдена":s.n===u.cur.stage?(owns(u,s.n)?(u.cur.lesson>n?"Итог":`лекция ${esc(u.cur.lesson)} из ${n}`):"ждёт оплаты"):noPay(u)?"—":owns(u,s.n)&&s.n!==7?"оплачена":"—";
     return `<div class="prow"><span class="n">${s.n}</span><b>${esc(short(s))}</b><span>${st}</span></div>`}).join("")}
    <h4 class="pay-only" style="margin-top:12px">Оплаты</h4>${FREE?"":pays.length?`<table class="mini-t"><tbody>${pays.map(p=>`<tr><td>${fmt(p.at)}</td><td>${esc(itemName(p.item))}<br><small style="color:var(--dim)">${esc(p.method)}</small></td><td class="r num">${rub(p.amount)}</td></tr>`).join("")}</tbody></table>`:`<p class="hint2">Оплат нет.</p>`}</div>
   <div class="sc-sec"><h4>Расклады, квесты, Итоги · ${list.length}</h4>${list.length?list.map(x=>{const lm=x.thread.length?x.thread[x.thread.length-1]:null;
     return `<button class="srow ${x.unreadM?"new":""} ${x.deletedAt?"gone":""}" data-s="${esc(x.id)}"><span class="kind">${x.kind==="exam"?"Посвящ.":x.kind==="quest"?"квест":"расклад"}</span><span><b>${esc(x.q)}${x.unreadM?'<span class="dot-new"></span>':""}</b><small>${fmt(x.at)}${lm?` · ${x.thread.length} ${plural(x.thread.length,"сообщение","сообщения","сообщений")}`:""}</small></span>${x.deletedAt?`<span class="gone-tag">удалён ${fmt(x.deletedAt)}</span>`:`<span class="st ${x.status==="returned"?"wait":x.status}">${stLabel[x.status]}</span>`}</button>`}).join(""):`<p class="hint2">Пока ничего.</p>`}
    <h4 style="margin-top:12px">Колода</h4><p class="hint2">${gotOf(u)} из 78 арканов, заметок к картам: ${Object.values(u.notes||{}).reduce((a,l)=>a+l.length,0)}. Сами заметки личные, их видит только ученица.</p></div>
  </div>`;
 $("cClose").onclick=()=>closeDlg("cdlg");
 $("cFb").onclick=()=>{recordPayment(u,{kind:"fb"},"Вручную");persist();refresh();toast(`${u.name}: обратная связь до ${fmt(u.fbUntil)}`)};
 const off=$("cFbOff");if(off)off.onclick=()=>{u.fbUntil=null;persist();refresh();toast(`${u.name}: обратная связь отключена`)};
 const cs=$("cStage");if(cs)cs.onclick=()=>{const n=+$("cStageSel").value;recordPayment(u,{kind:"stage",n},"Вручную");persist();refresh();toast(`${u.name}: открыта ${n} ступень`)};
 $("cBox").querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>openChat(u.id,+b.dataset.s,"master"));
}

 
function renderPayReqs(){
 const w=reqs().filter(r=>r.st==="wait").sort((a,b)=>a.at.localeCompare(b.at));
 $("pReqs").innerHTML=w.length?`<div class="lab"><i></i>Ждут подтверждения · ${w.length}</div>`+w.map(r=>{const u=DB.users[r.u];return `<div class="pr"><b>${esc(u?u.name:"—")}</b><span>${esc(itemName(r.item))}</span><span class="num">${r.cur==="EUR"?r.paid+" €":rub(r.amount)}</span><span class="fbc on">${esc(r.method)}</span><small>${fmtDT(r.at)}${r.note?" · «"+esc(r.note)+"»":""}</small>${u&&reqBad(u,r)?`<span class="fbc end">${esc(reqBad(u,r))}</span>`:""}<span class="grow"></span><button class="btn sm" data-rok="${esc(r.id)}"${u&&reqBad(u,r)?` disabled title="Заявка не по порядку оплаты — подтвердить нельзя. Оплату можно внести вручную"`:""}>Подтвердить</button><button class="btn sm ghost" data-rno="${esc(r.id)}">Не пришло</button></div>`}).join(""):"";
 $("pReqs").querySelectorAll("[data-rok]").forEach(b=>b.onclick=()=>decideReq(+b.dataset.rok,true));
 $("pReqs").querySelectorAll("[data-rno]").forEach(b=>b.onclick=()=>decideReq(+b.dataset.rno,false));
 const L=links(),f=$("plFields");
 if(!f.contains(document.activeElement)){
  const items=[...DB.program.filter(s=>s.n<7).map(s=>({k:"stage:"+s.n,l:`Tribute · ${s.n} ступень`,it:{kind:"stage",n:s.n}})),{k:"course",l:"Tribute · весь курс",it:{kind:"course"}},{k:"fb",l:"Tribute · обратная связь",it:{kind:"fb"}},{k:"sessions",l:"Tribute · 5 сессий",it:{kind:"sessions"}}];
  f.innerHTML=`<div class="fld"><label for="plPp">PayPal · ссылка paypal.me</label><input id="plPp" data-pl="pp" placeholder="https://paypal.me/имя" value="${esc(L.pp)}"></div><div class="fld"><label for="plRate">Курс: сколько ₽ в 1 €</label><input id="plRate" data-pl="rate" inputmode="decimal" placeholder="например 100" value="${L.rate||""}"></div>`+
   items.map(i=>`<div class="fld"><label>${esc(i.l)} · ${rub(priceOf(i.it))}</label><input data-pl="tr" data-k="${i.k}" placeholder="https://t.me/tribute/app?startapp=…" value="${esc(L.tr[i.k]||"")}"></div>`).join("");
  f.querySelectorAll("input").forEach(x=>x.onchange=()=>{const L=links(),v=x.value.trim();
   if(x.dataset.pl==="pp")L.pp=v;else if(x.dataset.pl==="rate")L.rate=+v.replace(",",".")||0;else L.tr[x.dataset.k]=v;
   persist();toast("Ссылка сохранена")})}
}
function renderPay(){renderPayReqs();
 const ws=$("pWho"),wv=ws.value||"all",us=Object.values(DB.users);
 ws.innerHTML=`<option value="all">Все ученицы</option>`+us.map(u=>`<option value="${esc(u.id)}">${esc(u.name)}</option>`).join("");ws.value=us.some(u=>u.id===wv)?wv:"all";
 const w=ws.value,k=$("pWhat").value,m=$("pMethod").value,f=$("pFrom").value,t=$("pTo").value;
 const list=DB.payments.filter(p=>(w==="all"||p.u===w)&&(k==="all"||p.item.kind===k)&&(m==="all"||p.method===m)&&(!f||dayOf(p.at)>=f)&&(!t||dayOf(p.at)<=t)).sort((a,b)=>b.at.localeCompare(a.at));
 const sum=list.reduce((a,p)=>a+p.amount,0);
 $("pCnt").textContent=`${list.length} ${plural(list.length,"оплата","оплаты","оплат")} · ${rub(sum)}`;
 $("pRows").innerHTML=list.length?list.map(p=>{const u=DB.users[p.u];return `<tr><td class="dt">${fmtDT(p.at)}</td><td>${u?`<button class="link" data-card="${esc(u.id)}" style="color:var(--ink)">${esc(u.name)}</button>`:"—"}</td><td>${esc(itemName(p.item))}</td><td><span class="fbc ${p.method==="Вручную"?"":"on"}">${esc(p.method)}</span></td><td class="num" style="text-align:right">${rub(p.amount)}</td></tr>`}).join("")
  :`<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--mute);font-family:var(--sans)">Оплат под этот фильтр нет.</td></tr>`;
 $("pRows").querySelectorAll("[data-card]").forEach(b=>b.onclick=()=>openStudent(b.dataset.card));
}
["pWho","pWhat","pMethod","pFrom","pTo"].forEach(id=>$(id).addEventListener("input",renderPay));
const mpItems=()=>[...DB.program.filter(s=>s.n<7).map(s=>({v:`stage:${s.n}`,l:`${s.n} ступень · ${short(s)}`})),{v:"fb",l:"Обратная связь · 1 месяц"},{v:"sessions",l:"5 личных сессий"}];
const parseItem=v=>v.startsWith("stage:")?{kind:"stage",n:+v.split(":")[1]}:{kind:v};
$("pAdd").onclick=()=>{
 lastFocus=document.activeElement;
 $("mpWho").innerHTML=Object.values(DB.users).map(u=>`<option value="${esc(u.id)}">${esc(u.name)}</option>`).join("");
 $("mpWhat").innerHTML=mpItems().map(i=>`<option value="${i.v}">${esc(i.l)}</option>`).join("");
 $("mpAmt").value=priceOf(parseItem($("mpWhat").value));$("mpDate").value=TODAY;$("mpMethod").value="Вручную";$("mpErr").hidden=true;
 $("mpdlg").hidden=false;$("mpWho").focus();
};
$("mpWhat").onchange=()=>{$("mpAmt").value=priceOf(parseItem($("mpWhat").value))};
$("mpSave").onclick=()=>{
 const u=DB.users[$("mpWho").value],it=parseItem($("mpWhat").value),a=+$("mpAmt").value,d=$("mpDate").value;
 if(!u||!(a>=0)||!d){$("mpErr").textContent="Проверь ученицу, сумму и дату.";$("mpErr").hidden=false;return}
 const at=new Date(d+"T12:00:00").toISOString();
 recordPayment(u,it,$("mpMethod").value,a,at);persist();closeDlg("mpdlg");refresh();toast(`Оплата внесена: ${u.name}, ${itemName(it).toLowerCase()}`);
};
$("mpClose").onclick=()=>closeDlg("mpdlg");

 
const pgOpen=new Set([1]);let saveT;
function saved(){persist();clearTimeout(saveT);saveT=setTimeout(()=>toast("Сохранено"),400)}
function renderProgram(){
 $("pgList").innerHTML=DB.program.map(s=>`<details class="pg-st" data-n="${s.n}" ${pgOpen.has(s.n)?"open":""}>
  <summary><span class="orb">${s.n}</span><span><b>${esc(s.title)}</b><small>${s.lessons.length} ${plural(s.lessons.length,"урок","урока","уроков")} · ${s.quiz.length} ${plural(s.quiz.length,"вопрос","вопроса","вопросов")} в тесте</small></span><span class="pr">${s.n===7?"подарок":rub(s.price)}</span></summary>
  <div class="pg-b">
   <div class="pg-row">
    <div class="fld"><label for="pt${s.n}">Название ступени</label><input id="pt${s.n}" data-f="title" value="${esc(s.title)}"></div>
    <div class="fld"><label for="pp${s.n}">Цена, ₽</label><input id="pp${s.n}" data-f="price" type="number" min="0" value="${s.price}" ${s.n===7?"disabled":""}></div>
    <div class="fld"><label for="pe${s.n}">Испытание</label><input id="pe${s.n}" data-f="exam" value="${esc(s.exam)}"></div>
    <div class="fld"><label for="pr${s.n}">Аркан-награда</label><input id="pr${s.n}" data-f="reward" value="${esc(s.reward)}"></div>
   </div>
   <div class="fld"><label for="pa${s.n}">Описание</label><textarea id="pa${s.n}" data-f="about" style="min-height:70px">${esc(s.about)}</textarea></div>
   <h4>Уроки</h4>
   <ol class="pg-ls">${s.lessons.map((l,i)=>`<li><span class="n">${i+1}</span><span class="t">${esc(l.title)}<small>${l.kind==="quest"?"квест":"лекция · "+(l.dur||40)+" мин"}${safeUrl(l.video)?" · видео есть":" · видео нет"}${l.notes&&l.notes.trim()?" · конспект есть":" · конспект пример"}</small></span>
    <span class="kind" style="${l.kind==="quest"?"":"opacity:.6"}">${l.kind==="quest"?"квест":"лекция"}</span>
    <span class="ibs"><button class="ib" data-a="up" data-i="${i}" aria-label="Выше" ${i?"":"disabled"}>↑</button><button class="ib" data-a="down" data-i="${i}" aria-label="Ниже" ${i<s.lessons.length-1?"":"disabled"}>↓</button><button class="ib" data-a="edit" data-i="${i}" aria-label="Изменить">✎</button><button class="ib" data-a="del" data-i="${i}" aria-label="Удалить">✕</button></span></li>`).join("")}</ol>
   <div class="drow"><button class="btn ghost sm" data-add="lecture">+ Лекция</button><button class="btn ghost sm" data-add="quest">+ Квест</button></div>
   <h4>Тест ${s.n===7?"(не используется)":"Итога"}</h4>
   ${s.quiz.map((q,i)=>`<div class="qz"><div class="qh"><input type="text" data-q="${i}" value="${esc(q[0])}" aria-label="Вопрос ${i+1}"><button class="ib" data-qdel="${i}" aria-label="Удалить вопрос">✕</button></div>
    ${q[1].map((o,j)=>`<div class="orow"><input type="radio" name="c${s.n}_${i}" data-c="${i}" value="${j}" ${q[2]===j?"checked":""} aria-label="Верный ответ"><input type="text" data-o="${i}:${j}" value="${esc(o)}" aria-label="Вариант ${j+1}"></div>`).join("")}<span class="hint2">Кружком отмечен верный ответ</span></div>`).join("")}
   <div class="drow"><button class="btn ghost sm" data-qadd="1">+ Вопрос</button><span class="hint2">Для сдачи нужно ${Math.max(1,Math.ceil(s.quiz.length*2/3))} верных из ${s.quiz.length}</span></div>
  </div></details>`).join("");
 $("pgList").querySelectorAll("details").forEach(d=>{const n=+d.dataset.n,s=ST(n);
  d.addEventListener("toggle",()=>{d.open?pgOpen.add(n):pgOpen.delete(n)});
  d.querySelectorAll("[data-f]").forEach(inp=>inp.onchange=()=>{const f=inp.dataset.f;s[f]=f==="price"?Math.max(0,+inp.value||0):inp.value.trim()||s[f];saved();renderProgram()});
  d.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const i=+b.dataset.i,a=b.dataset.a,ls=s.lessons;
   if(a==="up"){[ls[i-1],ls[i]]=[ls[i],ls[i-1]];saved();renderProgram()}
   else if(a==="down"){[ls[i+1],ls[i]]=[ls[i],ls[i+1]];saved();renderProgram()}
   else if(a==="edit")openLessonEditor(n,i);
   else if(a==="del"){if(ls.length<=1){toast("В ступени должен остаться хотя бы один урок");return}if(b.dataset.c!=="1"){b.dataset.c="1";b.textContent="Удалить?";b.classList.add("warn");return}ls.splice(i,1);saved();renderProgram()}});
  d.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const k=b.dataset.add;s.lessons.push({id:"l"+Date.now(),title:k==="quest"?"Квест: новое задание":"Новая лекция",kind:k,video:"",dur:40,notes:""});saved();renderProgram();openLessonEditor(n,s.lessons.length-1)});
  d.querySelectorAll("[data-q]").forEach(inp=>inp.onchange=()=>{s.quiz[+inp.dataset.q][0]=inp.value.trim()||s.quiz[+inp.dataset.q][0];saved()});
  d.querySelectorAll("[data-o]").forEach(inp=>inp.onchange=()=>{const [i,j]=inp.dataset.o.split(":").map(Number);s.quiz[i][1][j]=inp.value.trim()||s.quiz[i][1][j];saved()});
  d.querySelectorAll("[data-c]").forEach(inp=>inp.onchange=()=>{s.quiz[+inp.dataset.c][2]=+inp.value;saved()});
  d.querySelectorAll("[data-qdel]").forEach(b=>b.onclick=()=>{if(s.quiz.length<=1){toast("В тесте должен остаться хотя бы один вопрос");return}s.quiz.splice(+b.dataset.qdel,1);saved();renderProgram()});
  d.querySelectorAll("[data-qadd]").forEach(b=>b.onclick=()=>{s.quiz.push(["Новый вопрос",["Вариант 1","Вариант 2","Вариант 3"],0]);saved();renderProgram()});
 });
}
let leN=null,leI=null;
function openLessonEditor(n,i){
 leN=n;leI=i;const l=ST(n).lessons[i];lastFocus=document.activeElement;
 $("leCrumb").textContent=`${n} ступень · урок ${i+1}`;$("leTitle").textContent=l.kind==="quest"?"Квест":"Лекция";
 $("leName").value=l.title;$("leKind").value=l.kind;$("leVideo").value=l.video||"";$("leDur").value=l.dur||40;$("leNotes").value=l.notes||"";$("leErr").hidden=true;
 $("ldlg").hidden=false;$("leName").focus();
}
$("leSave").onclick=()=>{
 const t=$("leName").value.trim(),v=$("leVideo").value.trim(),e=$("leErr");
 if(!t){e.textContent="Напиши название урока.";e.hidden=false;return}
 if(v&&!safeUrl(v)){e.textContent="Ссылка на видео должна начинаться с https://";e.hidden=false;return}
 Object.assign(ST(leN).lessons[leI],{title:t,kind:$("leKind").value,video:v,dur:Math.max(1,+$("leDur").value||40),notes:$("leNotes").value});
 persist();closeDlg("ldlg");renderProgram();toast("Урок сохранён");
};
$("leCancel").onclick=()=>closeDlg("ldlg");$("leClose").onclick=()=>closeDlg("ldlg");
$("pgReset").onclick=e=>{const b=e.target;if(b.dataset.c!=="1"){b.dataset.c="1";b.textContent="Точно вернуть? Твои правки пропадут";return}DB.program=defaultProgram();persist();b.dataset.c="";b.textContent="Вернуть пример программы";renderProgram();toast("Программа сброшена к примеру")};

 
function renderStats(){
 const us=Object.values(DB.users),tot=us.length,a7=addDays(-7),a30=addDays(-30);
 const rev30=DB.payments.filter(p=>dayOf(p.at)>=a30).reduce((a,p)=>a+p.amount,0);
 const fin=us.filter(u=>u.cur.stage===7&&u.cur.lesson>L(7)).length;
 $("sTiles").innerHTML=[[tot,"учениц всего",`новых за 30 дней: ${us.filter(u=>u.joined>=a30).length}`],[us.filter(u=>u.active>=a7).length,"активны за 7 дней",`из ${tot}`],...(FREE?[]:[[us.filter(isFb).length,"с обратной связью",`заканчивается на неделе: ${us.filter(u=>isFb(u)&&daysLeft(u.fbUntil)<=7).length}`],[rub(rev30),"выручка за 30 дней",`всего: ${rub(DB.payments.reduce((a,p)=>a+p.amount,0))}`]])]
  .map(([b,s,x])=>`<div class="tile"><small>${s}</small><b class="num">${b}</b><span>${x}</span></div>`).join("");
 const rows=DB.program.map(s=>({l:`${s.n} · ${short(s)}`,reach:us.filter(u=>u.cur.stage>=s.n).length,now:us.filter(u=>u.cur.stage===s.n).length}));
 rows.push({l:"Прошли весь путь",reach:fin,now:0});
 $("sFun").innerHTML=rows.map(r=>`<div class="fun-r"><span>${esc(r.l)}</span><span class="tr"><i style="width:${tot?r.reach/tot*100:0}%"></i>${r.now?`<em style="width:${r.now/tot*100}%"></em>`:""}</span><span class="v">${r.reach}${r.now?` · ${r.now} сейчас`:""}</span></div>`).join("");
 const groups={};DB.payments.forEach(p=>{const k=p.item.kind==="stage"?`stage:${p.item.n}`:p.item.kind;const g=groups[k]=groups[k]||{l:itemName(p.item),c:0,all:0,m:0,o:p.item.kind==="stage"?p.item.n:p.item.kind==="fb"?10:11};g.c++;g.all+=p.amount;if(dayOf(p.at)>=a30)g.m+=p.amount});
 $("sRev").innerHTML=Object.values(groups).sort((a,b)=>a.o-b.o).map(g=>`<tr><td>${esc(g.l)}</td><td class="r num">${g.c}</td><td class="r num">${rub(g.m)}</td><td class="r num">${rub(g.all)}</td></tr>`).join("");
 const allS=us.flatMap(u=>u.spreads),waits=allS.filter(x=>x.status==="wait").length;
 const resp=allS.filter(x=>x.sentAt&&x.thread.some(m=>m.from==="master")).map(x=>(new Date(x.thread.find(m=>m.from==="master").at)-new Date(x.sentAt))/36e5).filter(h=>h>=0);
 const avg=resp.length?Math.round(resp.reduce((a,b)=>a+b,0)/resp.length):0;
 const ans7=allS.flatMap(x=>x.thread).filter(m=>m.from==="master"&&dayOf(m.at)>=a7).length;
 $("sRevw").innerHTML=`<li>Ждут ответа<b>${waits}</b></li><li>Ответов за 7 дней<b>${ans7}</b></li><li>Среднее время ответа<b>${resp.length?(avg<24?`${avg} ч`:`${Math.round(avg/24)} ${plural(Math.round(avg/24),"день","дня","дней")}`):"—"}</b></li><li>Итогов сдано<b>${allS.filter(x=>x.kind==="exam").length}</b></li>`;
}


 
function goNow(){const n=cur.stage,st=stateOf(n),cnt=L(n);
 if(st==="pay")openPay({kind:"stage",n},()=>renderAll());else if(cur.lesson<=cnt)openLesson(n,cur.lesson);else openExam(n)}
const noteCount=()=>Object.values(notes||{}).reduce((a,l)=>a+l.length,0);
function renderStage(){
 if(!S)return;const n=cur.stage,s=ST(n),cnt=L(n),st=stateOf(n),done=Math.min(cur.lesson-1,cnt),left=cnt-done;
 const nx=cur.lesson<=cnt?s.lessons[cur.lesson-1]:null;
 $("hEye").textContent=`${ROM[n-1]} ступень · ${short(s)}`;
 $("hHi").textContent=st==="pay"?`${S.name}, новая ступень ждёт`:`${S.name}, продолжим путь`;
 $("hSub").innerHTML=st==="pay"?`«${esc(short(s))}» откроется после оплаты.`:nx?`Дальше: ${nx.kind==="quest"?"квест":"лекция"} ${cur.lesson} · «${esc(nx.title.replace(/^Квест:\s*/,""))}»`:(n===7?"Путь пройден, сертификат ждёт.":n<=5?"Все лекции пройдены. Впереди тест ступени.":`Все лекции пройдены. Впереди ${esc(s.exam.split(":")[0])}.`);
 $("hBarMe").style.width=Math.round(done/cnt*100)+"%";
 $("hProgTxt").textContent=st==="pay"?`${cnt} ${plural(cnt,"лекция","лекции","лекций")} и ${n<=5?"тест":"Итог"}`:`${done} из ${cnt} пройдено`+(left>0?` · до ${n<=5?"теста":"Итога"} ${left}`:"");
 $("stGo").innerHTML="<i>✦</i>"+(st==="pay"?`Открыть ступень · ${rub(s.price)}`:cur.lesson>cnt?(n===7?"Получить сертификат":"К Итогу"):`Продолжить: ${nx&&nx.kind==="quest"?"квест":"лекция"} ${cur.lesson}`)+"<i>✦</i>";
const qp=$("qProg");if(qp)qp.textContent=(st==="pay"?"ступень ждёт оплаты":cur.lesson>cnt?(n<=5?"впереди тест":"впереди Итог"):`лекция ${cur.lesson} из ${cnt}`)+` · ${got} ${plural(got,"аркан","аркана","арканов")}`;
 $("qDay").textContent=S.drawn===TODAY?`сегодня: ${S.dayName||"карта вытянута"} · серия ${S.streak}`:`карта дня ждёт · серия ${S.streak} ${plural(S.streak,"день","дня","дней")}`;
 const nn=noteCount();$("qJour").textContent=`${nn} ${plural(nn,"заметка","заметки","заметок")} к картам`;
 {const st6=itogEntry(6).status;  
  $("qItog").textContent=`Итог 6: ${st6==="Засчитан"?"принят":st6.toLowerCase()}`}
}
function openDay(){lastFocus=document.activeElement;renderHero();dRestore(["dayNote"]);$("dayDlg").hidden=false;($("drawBtn").disabled?$("dayNote"):$("drawBtn")).focus()}
document.querySelectorAll(".qc[data-q]").forEach(b=>b.onclick=()=>{const q=b.dataset.q;
 if(q==="progress"){panelStage=cur.stage;renderPath(cur.stage);renderPanel(cur.stage);$("panel").scrollIntoView({behavior:"smooth",block:"start"})}
 else if(q==="day")openDay();else if(q==="itogi")showView("itogi");else showView("journal")});
$("stGo").onclick=goNow;
function openAuth(mode){lastFocus=document.activeElement;eyesHide($("authDlg"));$("authDlg").hidden=false;setAuth(mode)}
function setAuth(mode){document.querySelectorAll("#authSeg button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.a===mode));$("fIn").hidden=mode!=="in";$("fUp").hidden=mode!=="up";
 $("authTitle").textContent=mode==="in"?"Вход в кабинет":"Регистрация";$("authSub").textContent=mode==="in"?"С возвращением на путь":"Создай аккаунт, чтобы начать первую ступень";
 setTimeout(()=>(mode==="in"?$("inEmail"):$("upName")).focus(),30)}
$("startBtn").onclick=()=>openAuth("up");
document.addEventListener("click",e=>{const b=e.target.closest("[data-auth]");if(b)openAuth(b.dataset.auth)});
$("authClose").onclick=()=>closeDlg("authDlg");
$("dayClose").onclick=()=>closeDlg("dayDlg");
$("jDay").onclick=openDay;
$("daySave").onclick=()=>{const t=$("dayNote").value.trim();if(!t){$("dayNote").focus();toast("Сначала напиши, что увидела");return}
 let idx=all.findIndex(c=>c.t===S.dayName);if(idx<0)idx=0;(notes[idx]=notes[idx]||[]).push({d:fmt(nowISO()),t,at:nowISO(),nid:newMid(),day:true});
 dClear(["dayNote"]);$("dayNote").value="";persist();renderStage();toast("Записано в журнал");closeDlg("dayDlg")};
 
function renderJournal(){
 const q=($("jSearch").value||"").trim().toLowerCase();
 const list=[];Object.entries(notes||{}).forEach(([i,l])=>l.forEach((n,k)=>list.push({i:+i,k,...n})));
 list.sort((a,b)=>(b.at||"").localeCompare(a.at||"")||b.i-a.i);
 const f=list.filter(e=>!q||e.t.toLowerCase().includes(q)||all[e.i].t.toLowerCase().includes(q));
 $("jList").innerHTML=f.length?f.map(e=>`<button class="jitem" data-i="${e.i}"><span class="jcard"><b>${all[e.i].r}</b><small>${esc(all[e.i].t)}</small></span><span class="jtx"><span class="jmeta">${esc(all[e.i].t)} · ${esc(e.d||"")}</span><span class="jt">${esc(e.t)}</span></span></button>`).join("")
  :`<div class="emptyq"><b>${q?"Ничего не нашлось":"Журнал пока пуст"}</b>${q?"Попробуй другое слово.":"Открой карту в колоде и запиши, что увидела."}</div>`;
 $("jList").querySelectorAll(".jitem").forEach(b=>b.onclick=()=>openCard(+b.dataset.i));
}
$("jSearch").addEventListener("input",renderJournal);



const NEED_PW="tp-need-pw";  


const EMAIL_RE=/^[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*@(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+(?:\p{L}{2,63}|xn--[a-z0-9-]{1,59})$/iu;


function emailAscii(v){v=String(v||"").trim().toLowerCase();const at=v.lastIndexOf("@");if(at<0)return v;
 const d=v.slice(at+1);if(/^[\x00-\x7f]*$/.test(d))return v;try{return v.slice(0,at+1)+new URL("http://"+d).hostname}catch(e){return v}}
const EMAIL_MSG={empty:"Введи адрес электронной почты",bad:"Введи корректный адрес электронной почты"};
function emailCheck(v){v=String(v||"").trim();if(!v)return "empty";const at=v.lastIndexOf("@");return v.length<=254&&at>0&&at<=64&&EMAIL_RE.test(v)?"":"bad"}
 
function emailErr(id,code){const i=$(id),e=$(id+"Err");if(!i)return;
 if(code){i.setAttribute("aria-invalid","true");if(e){e.textContent=EMAIL_MSG[code];e.hidden=false}}
 else{i.removeAttribute("aria-invalid");if(e){e.textContent="";e.hidden=true}}}
 
function emailOk(id,focus=true){const i=$(id),v=i.value.trim();if(v!==i.value)i.value=v;const c=emailCheck(v);emailErr(id,c);if(c){if(focus)i.focus();return false}return true}
function bindEmail(id){const i=$(id);if(!i||i._em)return;i._em=1;
 i.addEventListener("blur",()=>{const v=i.value.trim();if(v!==i.value)i.value=v;if(v)emailErr(id,emailCheck(v))});  
  
 i.addEventListener("input",()=>{if(i.getAttribute("aria-invalid")!=="true")return;const c=emailCheck(i.value);if(!c)emailErr(id,"");else if(i.value.trim())emailErr(id,c)})}
bindEmail("inEmail");bindEmail("upEmail");
const RESEND_S=60;  
const errCode=x=>String(x&&x.code||"");
function authMsg(x,fallback){const c=errCode(x);
 if(x&&x.status===429||/rate_limit/.test(c))return "Слишком много запросов подряд. Подожди минуту и попробуй снова.";
 if(c==="weak_password")return `Пароль слишком простой: нужно не меньше ${PW_MIN} символов.`;
 if(c==="same_password")return "Новый пароль совпадает со старым — придумай другой.";
 if(c==="current_password_invalid"||c==="current_password_required"||c==="invalid_credentials")return "Текущий пароль не подходит.";
 if(c==="reauthentication_needed"||c==="session_not_found"||x&&x.status===401)return "Вход устарел. Выйди, войди снова и повтори.";
 if(!x||!x.status)return "Нет связи с сервером. Проверь интернет и попробуй ещё раз.";
 return fallback}
function showErr(id,t){const e=$(id);e.textContent=t||"";e.hidden=!t}
const btnBusy=(b,on)=>{if(b)b.disabled=on};
 
function cooldown(b,label){let n=RESEND_S;clearTimeout(b._cd);b.disabled=true;
 const t=()=>{if(n<=0){b.disabled=false;b.textContent=label;return}b.textContent=`${label} · через ${n} с`;n--;b._cd=setTimeout(t,1000)};t()}

 
$("fIn").onsubmit=async e=>{
 e.preventDefault();
 if(!emailOk("inEmail")){showErr("inErr","");return}
 const em=emailAscii($("inEmail").value),pw=$("inPass").value;
 if(!pw){showErr("inErr","Введи пароль.");$("inPass").focus();return}
 if(CLOUD){const b=$("fIn").querySelector("button[type=submit]");btnBusy(b,true);
  try{const user=await sb.signIn(em,pw);showErr("inErr","");await afterAuth(user)}
  catch(x){showErr("inErr",errCode(x)==="email_not_confirmed"?"Почта ещё не подтверждена. Открой ссылку из письма — или зарегистрируйся ещё раз с этой почтой, придёт новое письмо."
   :x&&x.status===400?"Неверная почта или пароль.":authMsg(x,"Не получилось войти. Попробуй ещё раз."))}
  finally{btnBusy(b,false)}return}
  
 if(em===MASTER.email){let h="";try{h=await sha256(pw)}catch(x){}if(h!==MASTER.hash){showErr("inErr","Неверный пароль.");return}showErr("inErr","");loginMaster();return}
 const u=Object.values(DB.users).find(x=>x.email===em);
 if(!u){showErr("inErr","Аккаунт с такой почтой не найден. Проверь адрес или зарегистрируйся.");return}
 if(u.pass&&u.pass!==pw){showErr("inErr","Неверный пароль.");return}
 showErr("inErr","");loginStudent(u);showView(HOMEV());
 const un=myNotifs().filter(n=>!n.read).length;toast(un?`С возвращением, ${u.name}. Новых уведомлений: ${un}`:`С возвращением, ${u.name}`);
 if(u.reward)setTimeout(showPendingReward,500);
};

 
$("forgot").onclick=async()=>{if(!CLOUD){toast("В рабочей версии сюда придёт ссылка для смены пароля");return}
 if(!emailOk("inEmail")){showErr("inErr","");return}
 const em=emailAscii($("inEmail").value),b=$("forgot");
 btnBusy(b,true);
 try{await sb.recover(em);showErr("inErr","");toast("Если эта почта зарегистрирована, на неё придёт письмо со ссылкой для нового пароля");cooldown(b,"Забыли пароль?")}
 catch(x){btnBusy(b,false);showErr("inErr",authMsg(x,"Не получилось отправить письмо. Попробуй позже или напиши Лене."))}};

 
function upMode(sent,email,shown){$("upForm").hidden=sent;$("upSent").hidden=!sent;if(sent){$("upSentTo").textContent=shown||email;$("upSentTo").dataset.em=email}showErr("upSentErr","")}
$("fUp").onsubmit=async e=>{
 e.preventDefault();const name=normName($("upName").value);
 const nameErr=!name?"Заполни имя.":!nameOk(name)?"Имя — от 1 до 60 символов, без служебных знаков.":"";
 showErr("upErr",nameErr);
 const mailOk=emailOk("upEmail",!nameErr);  
 if(nameErr){$("upName").focus();return}
 if(!mailOk)return;
 const em=emailAscii($("upEmail").value),shown=$("upEmail").value.trim();
 showErr("upErr","");
 if(CLOUD){const b=$("fUp").querySelector("button[type=submit]");btnBusy(b,true);
  try{const user=await sb.signUp(em,name);
   if(user){await afterAuth(user,{fresh:true,name,need:"first"});return}  
   upMode(true,em,shown);cooldown($("upResend"),"Отправить письмо ещё раз")}
  catch(x){ 
   if(errCode(x)==="user_already_exists"||errCode(x)==="email_exists"){upMode(true,em,shown);cooldown($("upResend"),"Отправить письмо ещё раз")}
   else showErr("upErr",authMsg(x,"Не получилось зарегистрироваться. Попробуй ещё раз."))}
  finally{btnBusy(b,false)}return}
  
 if(Object.values(DB.users).some(x=>x.email===em)||em===MASTER.email){showErr("upErr","Такая почта уже зарегистрирована. Попробуй войти.");return}
 const u=mkU("u"+Date.now(),name,em,1,1,[],null,0,0,{});delete u.pass;
 if(!(await askPassword("first",em,async p=>{u.pass=p})))return;
 DB.users[u.id]=u;notify("master",`Новая регистрация: ${name}`,{type:"student",u:u.id});persist();loginStudent(u);
 $("wTitle").innerHTML=`Добро пожаловать, <em>${esc(name)}</em>`;showView("welcome");
};
$("upResend").onclick=async()=>{const em=$("upSentTo").dataset.em||$("upSentTo").textContent,b=$("upResend");btnBusy(b,true);
 try{await sb.resend(em);showErr("upSentErr","");toast("Письмо отправлено ещё раз");cooldown(b,"Отправить письмо ещё раз")}
 catch(x){if(x&&x.status===429||!x||!x.status){btnBusy(b,false);showErr("upSentErr",authMsg(x,""));return}
   
  showErr("upSentErr","");toast("Письмо отправлено ещё раз");cooldown(b,"Отправить письмо ещё раз")}};
$("upEdit").onclick=()=>{upMode(false);$("upEmail").focus()};

 
function openKey(title,sub){$("authDlg").hidden=true;eyesHide($("keyDlg"));$("keyTitle").textContent=title;$("keySub").textContent=sub;
 $("kLink").hidden=false;$("fKey").hidden=true;$("kGo").hidden=false;$("kGo").disabled=false;$("kAlt").hidden=true;showErr("kErr","");$("keyDlg").hidden=false}
function closeKey(){$("keyDlg").hidden=true}
function linkFail(rec){$("kGo").hidden=true;$("kAlt").hidden=false;$("kUp").hidden=rec;
 showErr("kErr",rec?"Ссылка устарела или уже использована. Запроси новую: «Забыли пароль?» на странице входа."
  :"Ссылка устарела или уже использована. Если ты уже придумала пароль — просто войди. Если нет — зарегистрируйся ещё раз с той же почтой: придёт новое письмо.")}


function authLink(h){
 const th=h.get("tp_th"),type=h.get("tp_type"),bad=h.get("error_code")||h.get("error");
 if(!th&&!bad)return false;
 history.replaceState(null,"",location.pathname+location.search);
 const rec=type==="recovery";
 openKey(rec?"Новый пароль":"Заверши регистрацию",rec?"Нажми кнопку — и задай новый пароль для входа.":"Почти готово! Нажми кнопку, чтобы подтвердить адрес почты и создать пароль");
 $("kGo").textContent=rec?"Задать новый пароль":"Продолжить";
 if(!th||!/^[A-Za-z0-9_-]{8,200}$/.test(th)||!/^(signup|recovery)$/.test(type)){linkFail(rec);return true}
 $("kGo").onclick=async()=>{const b=$("kGo");btnBusy(b,true);showErr("kErr","");
  try{const user=await sb.verify(type,th);
   if(rec)try{demoStore.setItem(NEED_PW,"recovery")}catch(e){}
   await afterAuth(user,rec?{need:"recovery"}:{fresh:true,need:"first"})}
  catch(x){btnBusy(b,false);if(x&&x.status>=400&&x.status<500&&x.status!==429)linkFail(rec);else showErr("kErr",authMsg(x,"Не получилось. Попробуй ещё раз."))}};
 return true}
$("kIn").onclick=()=>{closeKey();showView("login");openAuth("in")};
$("kUp").onclick=()=>{closeKey();showView("login");upMode(false);openAuth("up")};

 
 
function askPassword(mode,email,save){
 return new Promise(res=>{
  const rec=mode==="recovery";
  openKey(rec?"Новый пароль":"Придумай пароль",rec?"Придумай новый пароль для входа. Старый перестанет работать, другие устройства выйдут из аккаунта."
   :"Почта подтверждена. Теперь придумай пароль — с ним ты будешь входить по почте.");
  $("kLink").hidden=true;$("fKey").hidden=false;$("kUser").value=email||"";$("kPass").value="";$("kPass2").value="";showErr("kPwErr","");
  setTimeout(()=>{if(!$("fKey").contains(document.activeElement))$("kPass").focus()},30);  
  $("fKey").onsubmit=async e=>{e.preventDefault();const p=$("kPass").value,p2=$("kPass2").value,b=$("fKey").querySelector("button[type=submit]");
   if(p.length<PW_MIN){showErr("kPwErr",`Пароль — не меньше ${PW_MIN} символов.`);return}
   if(p!==p2){showErr("kPwErr","Пароли не совпадают.");return}
   btnBusy(b,true);
   try{await save(p);closeKey();res(true)}
   catch(x){showErr("kPwErr",authMsg(x,"Не получилось сохранить пароль. Попробуй ещё раз."))}
   finally{btnBusy(b,false)}};
  $("kOut").onclick=()=>{try{demoStore.removeItem(NEED_PW)}catch(e){}closeKey();if(CLOUD){sb.signOut();ME=null}showView("login");res(false)}})}
 
function viaPassword(){try{const t=SBX.sess&&SBX.sess.access_token,p=JSON.parse(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));return (p.amr||[]).some(a=>a&&a.method==="password")}catch(e){return false}}
 
async function authGate(user,opts){
 let need=opts.need||(opts.recovery?"recovery":null);
 if(!need)try{if(demoStore.getItem(NEED_PW)==="recovery")need="recovery"}catch(e){}
  
 if(!need&&CLOUD&&!viaPassword()&&!(await sb.pwSet().catch(()=>true)))need="first";
 if(!need){closeKey();return true}
 return askPassword(need,user.email,async p=>{await sb.setPassword(p);sb.logoutOthers().catch(()=>{});try{demoStore.removeItem(NEED_PW)}catch(e){}})}

 
function saveProfileName(u){const n=normName($("prName").value);$("prOk").hidden=true;
 if(!nameOk(n)){showErr("prErr","Имя — от 1 до 60 символов, без служебных знаков.");return}
 if(!CLOUD){if(!emailOk("prEmail"))return;const e=emailAscii($("prEmail").value);
  if(e!==u.email&&(Object.values(DB.users).some(x=>x.email===e)||e===MASTER.email)){showErr("prErr","Эта почта уже занята.");return}
  u.email=e}
 showErr("prErr","");u.name=n;persist();
 if(CLOUD)sb.setName(n).catch(()=>{});  
 renderTabs();$("prTitle").textContent=n;$("prName").value=n;$("prOk").hidden=false}
async function saveProfilePassword(u){const o=$("pwOld").value,nw=$("pwNew").value,n2=$("pwNew2").value;$("pwOk").hidden=true;
 const done=()=>{showErr("pwErr","");["pwOld","pwNew","pwNew2"].forEach(i=>$(i).value="");$("pwOk").hidden=false};
 if(!o){showErr("pwErr","Введи текущий пароль.");return}
 if(nw.length<PW_MIN){showErr("pwErr",`Новый пароль — не меньше ${PW_MIN} символов.`);return}
 if(nw!==n2){showErr("pwErr","Новые пароли не совпадают.");return}
 if(nw===o){showErr("pwErr","Новый пароль совпадает с текущим — придумай другой.");return}
 if(!CLOUD){if(u.pass&&o!==u.pass){showErr("pwErr","Текущий пароль не подходит.");return}u.pass=nw;persist();done();return}
 const b=$("pwSave");btnBusy(b,true);
 try{
   
  const em=SBX.sess&&SBX.sess.user&&SBX.sess.user.email||u.email;
  const me=await sb.checkPassword(em,o).catch(x=>{throw x&&x.status===400?{status:400,code:"current_password_invalid"}:x});
  if(!me||me.id!==ME)throw {status:401,code:"session_not_found"};
  await sb.setPassword(nw,o);sb.logoutOthers().catch(()=>{});done();toast("Пароль изменён. На других устройствах нужно войти заново")}
 catch(x){showErr("pwErr",authMsg(x,"Не получилось сменить пароль. Попробуй ещё раз."))}
 finally{btnBusy(b,false)}}

 


const EYE_PATH='<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/>';
const eyeSvg=off=>`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">${EYE_PATH}${off?'<path d="M4 4l16 16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>':""}</svg>`;
function eyeSet(b,i,show){i.type=show?"text":"password";b.setAttribute("aria-pressed",show?"true":"false");
 b.setAttribute("aria-label",show?"Скрыть пароль":"Показать пароль");b.title=show?"Скрыть пароль":"Показать пароль";b.innerHTML=eyeSvg(show)}
function pwEyes(root){(root||document).querySelectorAll("input[type=password]:not([data-pw])").forEach(i=>{
 i.dataset.pw="1";const w=document.createElement("div");w.className="pw";i.parentNode.insertBefore(w,i);w.appendChild(i);
 const b=document.createElement("button");b.type="button";b.className="eye";if(i.id)b.setAttribute("aria-controls",i.id);w.appendChild(b);eyeSet(b,i,false)})}
function eyesHide(root){if(root)root.querySelectorAll("input[data-pw]").forEach(i=>{const b=i.parentNode.querySelector(".eye");if(b)eyeSet(b,i,false)})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".pw .eye");if(!b)return;const i=b.parentNode.querySelector("input[data-pw]");if(!i)return;
 e.preventDefault();const a=i.selectionStart,z=i.selectionEnd;eyeSet(b,i,i.type==="password");
 if(document.activeElement===i)try{i.setSelectionRange(a,z)}catch(x){}});
 
document.addEventListener("submit",e=>eyesHide(e.target),true);
pwEyes(document);
