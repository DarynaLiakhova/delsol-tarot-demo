const CABS=[["sub","Моя подписка"],["solar","Солары и промокод"],["care","Личное сопровождение"],["shop","Услуги и колода"],["data","Мои данные"]];
let cabTab="sub";
 
const NAVS=[["home","Главная"],["path","Библиотека"],["deck","Колода"],["spreads","Расклады"],["journal","Журнал"],["secrets","Послание"]];
function cabMenu(){return NAVS.map(([v,t])=>`<button role="menuitem" type="button" class="um-mob" data-nav="${v}">${t}</button>`).join("")+'<div class="um-mob um-sep" role="separator"></div>'
 +'<button type="button" class="um-mob um-lab" id="umCabT" aria-expanded="false" aria-controls="umCab"><span>Личный кабинет</span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
 +'<div class="um-cab" id="umCab"><div>'+CABS.map(([k,t])=>`<button role="menuitem" type="button" data-cab="${k}">${t}</button>`).join("")+'</div></div>'}
 
const umCab=o=>{const t=$("umCabT");if(!t)return;t.setAttribute("aria-expanded",o);$("umCab").classList.toggle("open",o)};
document.addEventListener("click",e=>{if(e.target.closest("#umCabT")){e.stopPropagation();umCab($("umCabT").getAttribute("aria-expanded")!=="true");return}const n=e.target.closest("#umenu [data-nav]");if(n){$("umenu").hidden=true;$("ubtn").setAttribute("aria-expanded","false");showView(n.dataset.nav);return}
 const b=e.target.closest("#umenu [data-cab]");if(!b)return;$("umenu").hidden=true;openCab(b.dataset.cab)});
 
document.addEventListener("click",e=>{if(!e.target.closest("#ubtn"))return;setTimeout(()=>{const m=$("umenu");if(m.hidden)return;umCab(false);const cur=$("tabs").querySelector('[aria-selected="true"]'),v=document.querySelector("section.view:not([hidden])");
 m.querySelectorAll("[data-nav]").forEach(b=>b.toggleAttribute("aria-current",false));const act=v&&m.querySelector(`[data-nav="${({lesson:"path",fresh:"path"})[v.id.slice(2)]||v.id.slice(2)}"]`);if(act)act.setAttribute("aria-current","page");
 const f=[...m.querySelectorAll("button")].find(x=>x.getClientRects().length);if(f)f.focus()})},true);
new MutationObserver(()=>{const b=$("ubtn");if(b&&b.getAttribute("aria-label")!=="Меню")b.setAttribute("aria-label","Меню")}).observe(document.getElementById("who")||document.body,{childList:true,subtree:true});
function openCab(c){cabTab=c;showView("profile")}

 
function careSync(){const c=D().care;let ch=false;S.spreads.forEach(x=>{if(x.kind==="spread"&&x.sentAt&&!c.ids.includes(x.id)&&!c.skip.includes(x.id)){c.ids.push(x.id);ch=true}});return ch}
const careUsed=()=>S?(careSync(),D().care.ids.length):0;
const careFull=()=>careUsed()>=D_PLAN.careMax;
{const old=openForm;
 openForm=function(x,pre){old(x,pre);const lock=!isFb(S)||careFull(),can=!$("fSend").hidden;
  $("fSend").setAttribute("aria-disabled",String(lock));$("fLock").hidden=!lock||!can;$("fHint").hidden=lock||!can;
  $("fLockTxt").innerHTML=isFb(S)?`В этом месяце использовано <b>${D_PLAN.careMax} из ${D_PLAN.careMax}</b> разборов. Сохрани расклад в журнал и отправь его в следующем месяце.`:"Разбор раскладов входит в <b>личное сопровождение</b>. Пока расклад сохранится в твой журнал.";
  $("fLockPay").hidden=isFb(S);if(!lock)$("fHint").textContent=`Разборы в этом месяце: ${careUsed()} из ${D_PLAN.careMax}`}}
$("fSend").onclick=()=>{if(!isFb(S)||careFull()){toast("Сохрани расклад в журнал: разборы этого месяца использованы");return}submitSp("wait")};

const card=(h,b,c="")=>`<div class="pcard ${c}">${h?`<h3>${h}</h3>`:""}${b}</div>`;
const CAB={
 sub(){const d=D(),P=D_PLAN,pays=DB.payments.filter(p=>p.u===S.id).sort((a,b)=>b.at.localeCompare(a.at));
  return `<div class="dm-cab2">${card("",`<div class="lab"><i></i>Тариф</div><div class="dm-plan"><h3>«${P.name}»</h3><span class="dm-ok">Активна</span></div><p class="dm-price"><b>${rubl(P.price)}</b><span>/ мес</span><s>${rubl(P.full)}</s></p>
    <ul class="stlist"><li>Действует до<b id="subTill">${dLongY(d.sub.till)}</b></li><li>На балансе<b>${nbsp(d.solar.bal)} ${plural(d.solar.bal,"солар","солара","соларов")}</b></li></ul>
    <div class="drow"><button class="btn" id="subRenew" type="button">Продлить подписку</button><button class="btn ghost" id="subSolar" type="button">Мои солары</button></div>`,"tp-cart dm-plancard")}
   ${card("Что входит",`<ul class="dm-ul"><li>Вся библиотека: шесть разделов и новые материалы</li><li>Колода из 78 карт, расклады и журнал</li><li>Три лекции приглашённых экспертов в подарок</li><li>Зашифрованные послания и награды</li></ul><p class="hint2">Цена ${rubl(P.price)} закреплена за твоей подпиской вместо ${rubl(P.full)} и сохраняется на последующие продления.</p>`)}
   ${card("История оплат",`<table class="mini-t" id="subPays"><thead><tr><th>Дата</th><th>Покупка</th><th class="r">Солары</th><th class="r">Сумма</th></tr></thead><tbody>${pays.map(p=>`<tr><td>${fmt(p.at)}</td><td>${p.item.kind==="care"?"Личное сопровождение":`Подписка «${P.name}»`} · 1 месяц</td><td class="r num">${p.solars?"−"+nbsp(p.solars):"—"}</td><td class="r num">${rubl(p.amount)}</td></tr>`).join("")}</tbody></table>`,"wide")}</div>`},
 solar(){const s=D().solar,P=D_PLAN;
  return `<div class="dm-cab2">${card("",`<div class="lab"><i></i>Баланс</div><p class="dm-bal"><img src="assets/ic_sun.jpg" alt=""><b id="solBal" class="num">${nbsp(s.bal)}</b><span>${plural(s.bal,"солар","солара","соларов")}</span></p><p>1 солар = 1 ₽ скидки при продлении подписки.</p><p class="hint2">Солары не сгорают и действуют бессрочно всё время существования платформы.</p><div class="drow"><button class="btn" id="solUse" type="button">${s.bal?"Использовать при продлении":"Продлить подписку"}</button></div>`,"tp-cart dm-plancard")}
   ${card("Твой промокод",`<p>Делись с друзьями и знакомыми и получай солары.</p><div class="dm-promo"><code id="promoCode">${esc(P.promo)}</code><button class="btn sm" id="promoCopy" type="button">Скопировать</button></div><ul class="dm-two"><li><b>−30%</b><span>новому пользователю на первый месяц подписки</span></li><li><b>${P.solarPer}</b><span>соларов тебе за каждого нового подписчика</span></li></ul>`)}</div>`},
 care(){const P=D_PLAN,u=careUsed(),list=alive(S.spreads).filter(x=>x.sentAt&&(x.kind==="spread"||x.kind==="question")).sort((a,b)=>b.at.localeCompare(a.at)).slice(0,5);
  return `<div class="dm-cab2">${card("",`<div class="lab"><i></i>Личное сопровождение</div><div class="dm-plan"><h3>Работа с Леной лично</h3><span class="dm-ok">Активно</span></div><p class="dm-price"><b>${rubl(P.carePrice)}</b><span>/ мес</span></p><ul class="dm-ul"><li>Личная поддержка, ответы на вопросы, сопровождение в обучении и обратная связь</li><li>Индивидуальные рекомендации</li><li>До 5 собственных раскладов в месяц с полноценным разбором</li></ul><p class="hint2">Действует до ${dLongY(S.fbUntil)}</p>`,"tp-cart dm-plancard")}
   ${card("Разборы в этом месяце",`<p class="dm-bal"><b id="careUsed" class="num">${u} из ${P.careMax}</b></p><div class="dm-pips" aria-hidden="true">${Array.from({length:P.careMax},(_,i)=>`<i class="${i<u?"on":""}">✦</i>`).join("")}</div><p>${u>=P.careMax?"Все разборы этого месяца использованы. Вопросы можно задавать как обычно.":`Осталось ${P.careMax-u} ${plural(P.careMax-u,"разбор","разбора","разборов")}. Пришли расклад со своей трактовкой, и Лена ответит.`}</p><div class="drow"><button class="btn" id="careSpread" type="button">${u>=P.careMax?"Записать расклад в журнал":"Отправить расклад"}</button><button class="btn ghost" id="careAsk" type="button">Задать вопрос</button></div>`)}
   ${card("Переписка с Леной",`<ul class="dm-log dm-talk">${list.map(x=>`<li><time>${fmt(x.at)}</time><span><button type="button" class="link" data-chat="${x.id}">${esc(x.q)}</button></span><em class="st ${x.status}">${stLabel[x.status]}</em></li>`).join("")}</ul>`,"wide")}</div>`},
 shop(){return `<div class="dm-cab2"><div class="pcard prod"><span class="dm-prodart" style="${artBg("eye")}"></span><h3>Индивидуальный расклад</h3><p>Расклад от Елены лично для тебя, на твой запрос. Заказывается отдельно от подписки.</p><button class="btn" type="button" data-ask="Хочу заказать индивидуальный расклад. Мой запрос: ">Написать Лене</button></div>
   <div class="pcard prod"><span class="dm-prodart" style="${artBg("cards")}"></span><h3>Авторская колода</h3><p>Колода Del’ Sol’ Tarot, созданная для этой системы. Презентация и открытие продаж — в анонсах.</p><button class="btn ghost" type="button" data-ask="Расскажи, пожалуйста, об авторской колоде: ">Узнать о колоде</button></div></div>`},
 data(){return `<div class="dm-cab2">${card("Личные данные",`<div class="fld"><label for="prName">Имя</label><input id="prName" value="${esc(S.name)}" autocomplete="off"></div><div class="fld"><label for="prEmail">Почта</label><input id="prEmail" type="email" value="${esc(S.email)}" autocomplete="off"><p class="ferr" id="prEmailErr" hidden></p></div><p class="ferr" id="prErr" hidden></p><div class="drow"><button class="btn" id="prSave" type="button">Сохранить</button><span class="ok-msg" id="prOk" hidden>Сохранено</span></div>`)}
   ${card("Пароль",`<div class="fld"><label for="pwOld">Текущий пароль</label><input id="pwOld" type="password" autocomplete="off"></div><div class="fld"><label for="pwNew">Новый пароль</label><input id="pwNew" type="password" autocomplete="new-password" placeholder="минимум ${PW_MIN} символов"></div><div class="fld"><label for="pwNew2">Повтори новый пароль</label><input id="pwNew2" type="password" autocomplete="new-password"></div><p class="ferr" id="pwErr" hidden></p><div class="drow"><button class="btn" id="pwSave" type="button">Сменить пароль</button><span class="ok-msg" id="pwOk" hidden>Пароль изменён</span></div>`)}</div>`}};
const CABB={
 sub(){$("subRenew").onclick=()=>openRenew();$("subSolar").onclick=()=>openCab("solar")},
 solar(){$("solUse").onclick=()=>openRenew(true);$("promoCopy").onclick=async()=>{const b=$("promoCopy"),t=$("promoCode").textContent;let ok=true;
  try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();ok=document.execCommand("copy");a.remove()}
  b.textContent=ok?"Скопировано":"Выдели код вручную";setTimeout(()=>{if(b.isConnected)b.textContent="Скопировать"},2500)}},
 care(){$("careSpread").onclick=()=>openForm();$("careAsk").onclick=()=>openQ();$("cabBody").querySelectorAll("[data-chat]").forEach(b=>b.onclick=()=>openChat(S.id,+b.dataset.chat,"student"))},
 shop(){$("cabBody").querySelectorAll("[data-ask]").forEach(b=>b.onclick=()=>askWith(b.dataset.ask))},
 data(){bindEmail("prEmail");["prName","prEmail"].forEach(i=>$(i).addEventListener("input",()=>{$("prOk").hidden=true}));$("prSave").onclick=()=>saveProfileName(S);$("pwSave").onclick=()=>saveProfilePassword(S);pwEyes($("cabBody"))}};
function askWith(t){openQ();const a=$("qT");if(!a.value)a.value=t;a.focus();a.setSelectionRange(a.value.length,a.value.length)}
renderProfile=function(){
 const busy=cabTab==="data"&&$("prName")&&$("cabBody").contains(document.activeElement);  
 $("prTitle").textContent=S.name;
 $("cabTabs").innerHTML=CABS.map(([k,t])=>`<button type="button" class="cat ${k===cabTab?"on":""}" data-c="${k}" aria-pressed="${k===cabTab}">${t}</button>`).join("");
 $("cabTabs").querySelectorAll("button").forEach(b=>b.onclick=()=>openCab(b.dataset.c));{const x=$("cabTabs"),b=x.querySelector(".on");x.scrollLeft=b.offsetLeft-x.offsetLeft-40}
 if(busy)return;$("cabBody").innerHTML=CAB[cabTab]();CABB[cabTab]()};

 
function plusMonth(iso){const d=new Date(iso+"T12:00:00"),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return isoDay(d)}

 
function openRenew(withSolar){
 const s=D().solar,P=D_PLAN,use=Math.min(s.bal,P.price);let on=!!withSolar&&use>0,paid=false;
 const from=D().sub.till>TODAY?D().sub.till:TODAY,till=plusMonth(from);
 const draw=()=>{$("renBox").innerHTML=`<div class="dm-dh"><div><div class="lab"><i></i>Продление</div><h3 id="renT">Подписка «${P.name}»</h3></div><button class="dx" type="button" data-x="renDlg" aria-label="Закрыть">×</button></div>
  <ul class="stlist dm-ren"><li>Ещё один месяц<b>до ${dLongY(till)}</b></li><li>Стоимость<b>${rubl(P.price)}</b></li>${on?`<li class="minus">Солары<b>−${rubl(use)}</b></li>`:""}</ul>
  ${use?`<button type="button" class="dm-switch" id="renSolarRow" role="switch" aria-checked="${on}"><span><b>Использовать солары</b><small>На балансе ${nbsp(s.bal)}: 1 солар = 1 ₽</small></span><i aria-hidden="true"></i></button>`:""}
  <div class="dm-total"><span>К оплате</span><b id="renTotal" class="num">${rubl(P.price-(on?use:0))}</b></div><button class="btn" id="renGo" type="button">Продлить подписку</button>`;
  const r=$("renSolarRow");if(r)r.onclick=()=>{on=!on;draw();$("renSolarRow").focus()};
  $("renGo").onclick=()=>{if(paid)return;paid=true;const off=on?use:0,at=nowISO();
   DB.payments.push({id:Date.now(),u:S.id,item:{kind:"sub"},amount:P.price-off,solars:off,method:"Карта",at});D().sub.till=till;
   if(off){s.bal-=off;s.log.push({at,n:-off,t:"Скидка на продление подписки"})}persist();refresh();
   $("renBox").innerHTML=`<div id="renOk" class="dm-done"><img src="assets/ic_sun.jpg" alt=""><h3 id="renT">Подписка продлена</h3><p>Библиотека открыта до ${dLongY(till)}.${off?` Солары уменьшили сумму на ${rubl(off)}.`:""}</p><button class="btn" id="renOkGo" type="button" data-x="renDlg">Хорошо</button></div>`;setTimeout(()=>{const b=$("renOkGo");if(b)b.focus()},400)}};
 draw();openD("renDlg");$("renGo").focus()}
DCLOSE.renDlg=()=>{if($("renOk"))openCab("sub")};
