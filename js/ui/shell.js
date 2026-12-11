function applyPurchase(u,it){
 if(it.kind==="course"){DB.program.forEach(s=>{if(s.n<7&&!u.owned.includes(s.n))u.owned.push(s.n)});u.course=true}  
 else if(it.kind==="stage"){if(!u.owned.includes(it.n))u.owned.push(it.n)}
 else if(it.kind==="fb"){u.fbUntil=addDays(30,isFb(u)?u.fbUntil:TODAY);u.fbWarned=""}
 else u.sessions=(u.sessions||0)+5;
}
 
function payNote(u,it){
 if(it.kind==="stage"){const nm=`«${short(ST(it.n))}»`;return canOpen(u,it.n)?[`Оплата подтверждена. Ступень ${nm} доступна`,{type:"stage",n:it.n,label:"Открыть ступень"}]:[`Оплата подтверждена. Ступень ${nm} откроется сама, когда сдашь тест ${it.n-1} ступени`,null]}
 if(it.kind==="course")return["Оплата подтверждена: весь курс. Открыта первая ступень, следующие откроются сами — после теста каждой",{type:"stage",n:curStageOf(u),label:"Открыть ступень"}];
 return null;
}
function recordPayment(u,it,method,amount,at){
 DB.payments.push({id:Date.now(),u:u.id,item:it,amount:amount??priceOf(it),method,at:at||nowISO()});
 applyPurchase(u,it);
 if(method!=="Вручную")notify("master",`${u.name} оплатила: ${itemName(it).toLowerCase()} · ${rub(amount??priceOf(it))}`,{type:"student",u:u.id});
 else{const pn=payNote(u,it);notify(u.id,pn?pn[0]:`Лена открыла тебе: ${itemName(it).toLowerCase()}`,pn?pn[1]:{type:"view",v:"profile"})}
}
let payItem=null,payDone=null;
function openPay(it,done){
 if(role==="student"&&S&&it.kind==="stage"&&!buyOk(S,it.n)){const k=nextBuy(S);if(paid(S,it.n)||!k){toast(paid(S,it.n)?"Эта ступень уже оплачена":"Все ступени уже оплачены");return}toast(`Ступени оплачиваются по порядку: сначала ${k} ступень`);it={kind:"stage",n:k}}
 if(role==="student"&&S&&it.kind==="course"&&!courseOk(S)){toast(noPay(S)||S.course||[1,2,3,4,5,6].every(n=>paid(S,n))?"Весь курс уже оплачен":"Весь курс можно купить только до первой ступени. Дальше ступени покупаются по одной, по порядку");return}
 if(role==="student"&&S&&(it.kind==="course"||it.kind==="stage")&&reqWait(S,it)){toast("Заявка на оплату уже ждёт подтверждения Лены");return}
 if(it.kind==="fb"&&S&&!owns(S,1)){toast("Обратная связь — для учениц курса. Сначала оплати первую ступень или весь курс");it={kind:"stage",n:1}}
 payItem=it;payDone=done||null;lastFocus=document.activeElement;
 const price=priceOf(it);
 $("payTitle").textContent=it.kind==="course"?"Весь курс сразу":it.kind==="stage"?`${it.n} ступень · ${short(ST(it.n))}`:it.kind==="fb"?"Обратная связь с Леной":"Личные сессии с Леной";
 let li;
 if(it.kind==="course"){const n=DB.program.reduce((a,s)=>a+s.lessons.length,0);li=["Все 7 ступеней: от «Освобождения» до «Монетизации»",`${n} ${plural(n,"урок","урока","уроков")} с видео, конспектами и квестами`,"Ступени всё равно открываются по порядку, после Итога предыдущей","7-я ступень в подарок, доступ навсегда"]}
 else if(it.kind==="stage"){const s=ST(it.n),q=s.lessons.filter(l=>l.kind==="quest").length;li=[`${s.lessons.length-q} ${plural(s.lessons.length-q,"лекция","лекции","лекций")} с видео и конспектами`,`${q} ${plural(q,"квест","квеста","квестов")} и Итог в конце`,`Новые арканы в колоду за каждую лекцию`,`Доступ навсегда`]}
 else if(it.kind==="fb")li=["Разбор каждого расклада и квеста",`Переписка с Леной под каждым разбором`,"Ответ пн–пт с 10 до 18 мск",isFb(S)?`Продлится до ${fmt(addDays(30,S.fbUntil))}`:"30 дней с момента оплаты"];
 else li=["5 встреч один на один с Леной","Разбор твоих реальных раскладов","После оплаты Лена напишет, чтобы договориться о времени"];
 $("payWhat").innerHTML=li.map(x=>`<li>${esc(x)}</li>`).join("");
 $("payAmt").textContent=rub(price);$("payNote").value="";
 const pend=reqs().find(r=>r.u===S.id&&r.st==="wait"&&itKey(r.item)===itKey(it));
 $("payForm").hidden=!!pend;$("payWait").hidden=!pend;
 if(pend)$("payWait").querySelector(".paywait").textContent=`Ты отметила оплату ${fmtDT(pend.at)} (${pend.method}). Лена проверит поступление и откроет доступ, придёт уведомление.`;
 const L=links();if(!document.querySelector("input[name=payM]:checked"))document.querySelector("input[name=payM]").checked=true;
 if(!L.tr[itKey(it)]&&L.pp)document.querySelector("input[name=payM][value=PayPal]").checked=true;
 payLink();$("paydlg").hidden=false;(pend?$("payWaitOk"):$("payGo")).focus();
}
 
const itKey=it=>it.kind==="stage"?"stage:"+it.n:it.kind;
const reqs=()=>DB.payReqs||(DB.payReqs=[]);
const DEF_TR={};
function links(){const L=DB.links||(DB.links={});L.tr=Object.assign({},DEF_TR,L.tr||{});L.pp=L.pp||"";L.rate=+L.rate||0;return L}
const eurOf=it=>{const r=links().rate;return r?Math.ceil(priceOf(it)/r):0};
function payLink(){
 const m=(document.querySelector("input[name=payM]:checked")||{}).value,L=links(),it=payItem,a=$("payGo");
 let url="",lab="";
 if(m==="PayPal"){const e=eurOf(it);url=L.pp?L.pp.replace(/\/+$/,"")+(e&&/paypal\.me\//i.test(L.pp)?`/${e}EUR`:""):"";lab=e?`Оплатить ${e} € в PayPal`:"Открыть PayPal"}
 else{url=L.tr[itKey(it)]||"";lab=`Оплатить ${rub(priceOf(it))} в Tribute`}
 if(!/^https:\/\//i.test(url))url="";
 $("payPpH").textContent=eurOf(it)?`≈ ${eurOf(it)} €`:"карта или PayPal";
 a.textContent=lab;a.hidden=!url;$("payNoLink").hidden=!!url;if(url)a.href=url;else a.removeAttribute("href");
}
document.querySelectorAll("input[name=payM]").forEach(r=>r.addEventListener("change",payLink));
$("payDone").onclick=()=>{
 const m=document.querySelector("input[name=payM]:checked").value,it=payItem;
 const amount=m==="PayPal"&&eurOf(it)?eurOf(it):priceOf(it),cur=m==="PayPal"&&eurOf(it)?"EUR":"RUB";
 reqs().push({id:Date.now(),u:S.id,item:it,amount:priceOf(it),paid:amount,cur,method:m,note:$("payNote").value.trim(),at:nowISO(),st:"wait"});
 notify("master",`${S.name} отметила оплату: ${itemName(it).toLowerCase()} · ${m}. Проверь и подтверди`,{type:"view",v:"mpay"});
 persist();$("paydlg").hidden=true;toast("Заявка у Лены. Как только она подтвердит оплату, доступ откроется");
 const d=payDone;payDone=null;if(d)d();else refresh();
};
$("payWaitOk").onclick=()=>closeDlg("paydlg");
 
 
function legacyApplied(u){if(!CLOUD)return[];const ap="a/"+rkey(u.id);if(ap in rRemote||ap in rPend)return[];const lu=rRemote["u/"+rkey(u.id)];return lu&&Array.isArray(lu.appliedReqs)?lu.appliedReqs:[]}
function syncReqs(){let ch=false;
 reqs().forEach(r=>{if(r.st!=="ok")return;const u=DB.users[r.u];if(!u)return;u.appliedReqs=u.appliedReqs||[];
  if(!u.appliedReqs.includes(r.id)&&!legacyApplied(u).includes(r.id)){u.appliedReqs.push(r.id);applyPurchase(u,r.item);ch=true}});
 return ch}
 
function reqBad(u,r){const it=r.item||{};if(it.kind==="stage")return paid(u,it.n)?"ступень уже оплачена":buyOk(u,it.n)?"":`пропущена ${it.n-1} ступень`;if(it.kind==="course")return courseOk(u)?"":[1,2,3,4,5,6].every(n=>paid(u,n))?"курс уже оплачен":"курс продаётся только до первой ступени";return""}
function decideReq(id,ok){
 const r=reqs().find(x=>x.id===id);if(!r||r.st!=="wait")return;const u=DB.users[r.u];
 if(ok&&u&&reqBad(u,r)){toast(reqBad(u,r)+": заявку нельзя подтвердить. Оплату можно внести вручную");return}
 r.st=ok?"ok":"no";r.decAt=nowISO();
  
 if(ok){if(!DB.payments.some(p=>p.id===r.id))DB.payments.push({id:r.id,u:r.u,item:r.item,amount:r.amount,method:r.method,at:nowISO()});syncReqs();
  const pn=u&&payNote(u,r.item);notify(r.u,pn?pn[0]:`Лена подтвердила оплату: ${itemName(r.item).toLowerCase()} открыта`,pn?pn[1]:{type:"view",v:"path"})}
 else notify(r.u,`Лена не нашла оплату: ${itemName(r.item).toLowerCase()}. Напиши ей, разберётесь`,{type:"view",v:"profile"});
 persist();refresh();toast(ok?`Доступ открыт: ${u?u.name:""}`:"Заявка отклонена, ученица получит уведомление");
}
$("payClose").onclick=()=>closeDlg("paydlg");

 
const curView=()=>{const v=[...document.querySelectorAll(".view")].find(x=>!x.hidden);return v?v.id.slice(2):""};
const PAL2=!!window.__PAL2;const HOMEV=()=>PAL2?"home":"path";
const stImg=n=>`assets/stg${n}p.webp`;
function showView(v){if(v!=="lesson"&&typeof stopPlayer==="function")stopPlayer();if(v==="login"&&typeof renderLanding==="function")setTimeout(renderLanding,0);if(v!=="login"&&$("authDlg"))$("authDlg").hidden=true;
 document.querySelectorAll(".view").forEach(x=>x.hidden=!(x.id==="v-"+v||(v==="mech"&&x.id==="v-market")));
 window.scrollTo({top:0});document.body.classList.toggle("stage-on",v==="path"||v==="login");
 if(v==="deck")renderDeck();if(v==="journal")renderJournal();if(v==="spreads")renderSp();if(v==="path")renderAll();if(v==="itogi")renderItogi();if(v==="profile")renderProfile();
 if(v==="mchats")renderChats();else unembedChat();if(v==="mqueue")renderQueue();if(v==="mstudents")renderStudents();if(v==="mpay")renderPay();if(v==="mprog")renderProgram();if(v==="mstats")renderStats();
 renderTabs();
}
function refresh(){
 const v=curView();
 if(v==="spreads")renderSp();if(v==="path")renderAll();if(v==="itogi")renderItogi();if(v==="exam")examSync();if(v==="profile")renderProfile();if(v==="deck")renderDeck();if(v==="journal")renderJournal();
 if(v==="mchats")renderChats();else unembedChat();if(v==="mqueue")renderQueue();if(v==="mstudents")renderStudents();if(v==="mpay")renderPay();if(v==="mstats")renderStats();
 if(!$("cdlg").hidden)renderStudentCard();
 renderTabs();
}
const BELL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
const alive=a=>a.filter(x=>!x.deletedAt);
function waitingAll(){return Object.values(DB.users).flatMap(u=>u.spreads.filter(x=>!x.mDeletedAt&&(x.status==="wait"&&!x.deletedAt)||(x.deletedAt&&x.sentAt&&!x.mDismissed)).map(x=>({u,x})))}
function renderTabs(){
 const top=document.querySelector(".top");top.classList.toggle("out",!role);
 const tabs=role==="master"
  ?[["mchats",`Переписки${chatsBadge()?`<span class="badge">${chatsBadge()}</span>`:""}`],["mstudents","Ученицы"],...(FREE?[]:[["mpay",`Оплаты${reqs().filter(r=>r.st==="wait").length?`<span class="badge">${reqs().filter(r=>r.st==="wait").length}</span>`:""}`]]),["mprog","Программа"],["mstats","Статистика"],["mqueue","Поиск"],["mech","Концепт"]]
  :[...(PAL2?[["home","Главная"],["path","Библиотека"]]:[["path","Мой путь"]]),["deck",PAL2?"Практика":"Колода"],["spreads",`Расклады${S&&S.spreads.some(x=>x.unreadS)?'<span class="badge">•</span>':""}`],["journal","Журнал"],["secrets","Секреты"]];
 const map={fresh:"path",casket:"secrets",lesson:"path",exam:"path",itogi:"path",welcome:"path",market:"mech",profile:""};
 const cv=map[curView()]||curView();
  
 const tb=$("tabs"),bs=[...tb.children];
 if(role&&bs.length===tabs.length&&tabs.every(([v],i)=>bs[i].dataset.v===v))tabs.forEach(([v,l],i)=>{const b=bs[i];if(b.innerHTML!==l)b.innerHTML=l;const s=String(v===cv);if(b.getAttribute("aria-selected")!==s)b.setAttribute("aria-selected",s)});
 else{tb.innerHTML=role?tabs.map(([v,l])=>`<button role="tab" data-v="${v}" aria-selected="${v===cv}">${l}</button>`).join(""):"";
  document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>showView(b.dataset.v))}
 const un=role?myNotifs().filter(n=>!n.read).length:0;
 $("who").innerHTML=role?`<button class="bell ${un?"has":""}" id="bell" aria-label="Уведомления${un?`, новых: ${un}`:""}" aria-expanded="${!$("npanel").hidden}">${BELL}${un?`<b>${un}</b>`:""}</button><div class="ubox"><button class="ubtn" id="ubtn" aria-haspopup="menu" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3a9 9 0 1 0 6 15.5A7.2 7.2 0 0 1 15 3z" fill="#e9c879" stroke="#a77b2a" stroke-width=".8"/><circle cx="18.5" cy="6" r=".9" fill="#f0d49a"/><circle cx="20.5" cy="10" r=".6" fill="#f0d49a"/></svg><span><b class="nm">${role==="master"?MASTER.name:esc(S.name)}</b></span><i aria-hidden="true">⌄</i></button><div class="umenu" id="umenu" role="menu" hidden>${role==="student"?cabMenu():""}</div></div>`:`<button class="hlink" type="button" data-auth="in">Войти</button><button class="btn sm hreg" type="button" data-auth="up">Регистрация</button>`;
 if(role){$("bell").onclick=e=>{e.stopPropagation();toggleNotifs()};
  $("ubtn").onclick=e=>{e.stopPropagation();const m=$("umenu");m.hidden=!m.hidden;$("ubtn").setAttribute("aria-expanded",!m.hidden);if(!m.hidden)m.querySelector("button").focus()};
  $("umenu").querySelectorAll("[data-u]").forEach(b=>b.onclick=e=>{e.stopPropagation();$("umenu").hidden=true;b.dataset.u==="logout"?logout():showView("profile")})}
 if(!$("npanel").hidden)renderNotifs();
 renderNews();
}
function renderNews(){
 const nb=$("newsBar"),list=role?myNotifs().filter(n=>!n.read):[];
 const v=curView();
 if(!list.length||(v!=="path"&&v!=="mqueue")){nb.hidden=true;nb.innerHTML="";return}
 nb.hidden=false;
 const ps=$("pathStage");if(v==="path"){const sl=$("newsSlot");if(nb.parentElement!==sl)sl.appendChild(nb)}else if(v==="mqueue"){const anchor=document.querySelector("#v-mqueue .sech");if(nb.previousElementSibling!==anchor)anchor.after(nb)}else if(nb.parentElement!==document.querySelector("main.wrap")||nb.previousElementSibling)document.querySelector("main.wrap").prepend(nb);
 nb.innerHTML=`<div class="newsbar-h"><b>Новое<span>${list.length}</span></b><button class="link" id="nbAll">Отметить всё прочитанным</button></div>`+
  list.slice(0,3).map(n=>`<div class="news-i"><i></i><span>${esc(n.t)}<small>${ago(n.at)}</small></span>${n.go?`<button class="btn sm" data-n="${esc(n.id)}">${esc(n.go.label||"Открыть")}</button>`:""}</div>`).join("")+
  (list.length>3?`<button class="link" id="nbMore" style="justify-self:start">Ещё ${list.length-3} в колокольчике</button>`:"");
 $("nbAll").onclick=()=>{myNotifs().forEach(n=>n.read=true);persist();renderTabs()};
 const m=$("nbMore");if(m)m.onclick=e=>{e.stopPropagation();toggleNotifs()};
 nb.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{const n=DB.notifs.find(x=>String(x.id)===b.dataset.n);if(!n)return;n.read=true;persist();renderTabs();goTo(n.go)});
}
 
function readFor(uid,sid){DB.notifs.forEach(n=>{if(n.to===meKey()&&n.go&&n.go.sid===sid&&String(n.go.u)===String(uid))n.read=true})}
function toggleNotifs(){const p=$("npanel");p.hidden=!p.hidden;if(!p.hidden)renderNotifs();renderTabs()}
function renderNotifs(){
 const list=myNotifs().slice(0,30),p=$("npanel");
 p.innerHTML=`<div class="np-h"><b>Уведомления</b>${list.some(n=>!n.read)?`<button class="link" id="npAll">Прочитать все</button>`:""}</div>`+
  (list.length?list.map(n=>`<button class="np-i ${n.read?"":"un"}" data-id="${esc(n.id)}"><i></i><span>${esc(n.t)}<small>${ago(n.at)}</small></span></button>`).join(""):`<div class="np-e">Пока тихо. Здесь появятся ответы ${role==="master"?"учениц и новые оплаты":"Лены и новости о доступе"}.</div>`)+
  `<div class="np-f">${role==="master"?"В рабочей версии уведомления дублируются в Телеграм.":"Здесь собраны ответы Лены и новости платформы."}</div>`;
 const a=$("npAll");if(a)a.onclick=e=>{e.stopPropagation();myNotifs().forEach(n=>n.read=true);persist();renderTabs()};
 p.querySelectorAll(".np-i").forEach(b=>b.onclick=e=>{e.stopPropagation();const n=DB.notifs.find(x=>String(x.id)===b.dataset.id);if(!n)return;n.read=true;persist();p.hidden=true;renderTabs();goTo(n.go)});
}
document.addEventListener("click",e=>{const um=$("umenu");if(um&&!um.hidden&&!e.target.closest(".ubox")){um.hidden=true;$("ubtn").setAttribute("aria-expanded","false")}const p=$("npanel");if(!p.hidden&&!p.contains(e.target)&&!e.target.closest("#bell")){p.hidden=true;renderTabs()}});
function goTo(g){
 if(!g)return;
 if(g.type==="spread"){if(role==="master")openChat(g.u,g.sid,"master");else{const x=S&&S.spreads.find(s=>s.id===g.sid);showView(x&&x.kind==="exam"?"path":"spreads");openChat(S.id,g.sid,"student")}}  
 else if(g.type==="view")showView(role==="master"&&g.v==="profile"?"mstudents":g.v);
 else if(g.type==="stage"){showView("path");if(role==="student"){renderPath(g.n);renderPanel(g.n);$("panel").scrollIntoView({behavior:"smooth",block:"start"})}}
 else if(g.type==="buy"){if(role==="student")openPay({kind:"stage",n:g.n},()=>renderAll());else showView("mpay")}
 else if(g.type==="student"&&role==="master"){showView("mstudents");openStudent(g.u)}
}

 
document.querySelectorAll("#authSeg button").forEach(b=>b.onclick=()=>setAuth(b.dataset.a));
let wantPay=null;
function buyFlow(it){if(role==="student"&&S){if(noPay(S)){toast("У тебя доступ без оплат");return}openPay(it,()=>showView("path"))}else{wantPay=it;openAuth("up");toast(it.kind==="course"?"Сначала создай аккаунт — потом сразу оплата курса":it.kind==="fb"?"Сначала создай аккаунт — потом подключим обратную связь":"Сначала создай аккаунт — потом сразу оплата ступени")}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-buy]");if(!b)return;e.preventDefault();e.stopPropagation();buyFlow(b.dataset.buy==="course"?{kind:"course"}:b.dataset.buy==="fb"?{kind:"fb"}:{kind:"stage",n:+b.dataset.buy})},true);
function loginStudent(u){
 touchActive(true);if(!CLOUD)try{demoStore.setItem(LOCAL_SESS,u.id)}catch(e){}
 if(wantPay){const w=wantPay;wantPay=null;if(!noPay(u))setTimeout(()=>openPay(w,()=>showView("path")),120)}
 u.active=TODAY;
 if(!FREE&&isFb(u)&&daysLeft(u.fbUntil)<=3&&u.fbWarned!==u.fbUntil){u.fbWarned=u.fbUntil;notify(u.id,`Личное сопровождение действует до ${fmt(u.fbUntil)}`,{type:"view",v:"profile"})}
 FREE=noPay(u);document.body.classList.toggle("free",FREE);
 persist();panelStage=null;role="student";S=u;cur=curOf(u);notes=u.notes;spreads=u.spreads;got=gotOf(u);spFilter="all";
}
 
function loginMaster(){touchActive(true);if(!CLOUD)try{demoStore.setItem(LOCAL_SESS,"master")}catch(e){}role="master";S=null;showView("mchats");const un=myNotifs().filter(n=>!n.read).length;toast(un?`Здравствуй, Лена. Новых уведомлений: ${un}`:"Здравствуй, Лена")}
$("wPay").onclick=()=>FREE?showView("path"):openPay({kind:"stage",n:1},()=>showView("path"));
const wl=$("wLook");if(wl)wl.onclick=()=>showView("path");
function logout(){try{demoStore.removeItem(LOCAL_SESS);demoStore.removeItem(ACT_KEY)}catch(e){}FREE=false;document.body.classList.remove("free");if(CLOUD){sb.signOut();rReset()}role=null;S=null;["dlg","fdlg","vdlg","rdlg","paydlg","cdlg","ldlg","mpdlg","dayDlg"].forEach(id=>$(id).hidden=true);$("npanel").hidden=true;showView("login");$("inEmail").value="";$("inPass").value=""}
