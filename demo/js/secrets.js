const MST={draft:"Черновик",sent:"Отправлено на проверку",clarify:"Необходимо уточнение",ok:"Послание подтверждено"};
const FR=D_MESSAGE.fragments;
function openFrag(i){
 const f=FR[i];$("fragBox").innerHTML=`<button class="dx" type="button" data-x="fragDlg" aria-label="Закрыть">×</button><div class="lab"><i></i>Осколок ${ORDN[i]} из ${ORDN[FR.length-1]}</div><h3 id="fragT">Ты нашла часть послания</h3><div class="dm-shard big"><b>${esc(f.code)}</b></div><p>${esc(D_MESSAGE.hint)}.</p><div class="drow"><button class="btn" id="fragTake" type="button">Записать в послание</button></div>`;
 $("fragTake").onclick=()=>{const m=D().msg;if(!m.found.includes(i))m.found.push(i);persist();closeD("fragDlg");const s=$("lNotes").querySelector(".dm-sigil");if(s)openLessonNotes();toast(m.found.length===FR.length?"Все осколки собраны. Послание можно расшифровать":`Осколок ${ORDN[i]} записан в послание`)};
 openD("fragDlg")}
function openLessonNotes(){const l=ST(L_stage).lessons[L_idx-1];$("lNotes").innerHTML=notesHTML(l);const t=$("toSec");if(t)t.onclick=()=>showView("secrets")}

function renderSecrets(){
 const m=D().msg,R=D().reward,edit=m.status==="draft"||m.status==="clarify",all=m.found.length===FR.length;
 $("secBody").innerHTML=`
 <div class="sech"><div><div class="lab"><i></i>Секреты платформы</div><h2>Зашифрованное <em>послание</em></h2></div><p>${esc(D_MESSAGE.intro)}</p></div>
 <div class="dm-night"><div class="dm-nh"><h3>${esc(D_MESSAGE.title)}</h3><span>${all?"Все осколки собраны":`Найдено ${m.found.length} из ${FR.length}`}</span></div>
  <div id="frags">${FR.map((f,i)=>m.found.includes(i)?`<div class="frag dm-shard on"><small>${ORDN[i]}</small><b>${esc(f.code)}</b></div>`:`<div class="frag dm-shard"><small>${ORDN[i]}</small><b aria-label="ещё не найден">✦</b></div>`).join("")}</div>
  <p class="dm-hint">${all?esc(D_MESSAGE.hint)+".":"Знак послания прячется на страницах уроков и новых материалов. Смотри внимательно."}</p></div>
 <div class="dm-sec2">
  <div class="pcard dm-msg"><div class="dm-plan"><h3>Расшифровка</h3><span class="dm-st ${m.status}" id="msgStatus">${MST[m.status]}</span></div>
   ${m.status==="clarify"?`<blockquote id="msgRemark"><small>Лена</small>${esc(m.remark||D_MESSAGE.clarify)}</blockquote>`:m.status==="ok"?`<blockquote><small>Лена</small>${esc(D_MESSAGE.okText+(R?"":" "+D_MESSAGE.okPick))}</blockquote>`:""}
   <div class="fld"><label for="msgText">Текст послания</label><textarea id="msgText" rows="3" placeholder="Собери слова вместе и запиши, что получилось" ${edit?"":"disabled"}>${esc(m.text)}</textarea></div>
   <p class="ferr" id="msgErr" hidden>Сначала запиши свою расшифровку.</p>
   ${edit?`<div class="drow"><button class="btn" id="msgSend" type="button">Отправить Лене</button><button class="btn ghost" id="msgSave" type="button">Сохранить черновик</button></div>`:m.status==="sent"?`<p class="hint2">Послание у Лены. Когда она проверит расшифровку, здесь появится ответ.</p>`:""}</div>
  <div class="pcard dm-msg"><h3>Заметки к посланию</h3><div class="fld"><label for="msgNote">Догадки и наблюдения</label><textarea id="msgNote" rows="5" placeholder="Что повторяется? В каком порядке читать?">${esc(m.note)}</textarea></div><p class="hint2">Эти заметки видны только тебе.</p></div></div>
 <section id="rewards">${m.status!=="ok"?`<div class="dm-gate"><h3>Награда за расшифровку</h3><p>Когда Лена подтвердит послание, здесь можно будет выбрать одну из четырёх наград.</p><div class="dm-backs" aria-hidden="true">${D_REWARDS.map(()=>"<i>✦</i>").join("")}</div></div>`
  :`<div class="dm-h"><h2>${R?"Твоя награда":"Выбери награду"}</h2><p>${R?"":"Нажми на карту, чтобы перевернуть её. Выбрать можно одну."}</p></div><p id="rwState" class="dm-rwstate" ${R?"":"hidden"}>${R?(r=>`Выбрано: <b>${esc(r.t)}</b>. ${esc(r.done)} <button type="button" class="btn sm" id="rwAct">${r.act[0]}</button>`)(D_REWARDS.find(r=>r.id===R)):""}</p>
   <div class="dm-rws">${D_REWARDS.map(r=>`<div class="rw ${R===r.id?"on sel":R?"off":""}" data-r="${r.id}" ${R?"":'tabindex="0" role="button"'} aria-label="${esc(r.t)}"><div class="rw-in"><div class="rw-back"><span>${r.num}</span><i style="${artBg(r.art)}"></i><b>${esc(r.t)}</b></div><div class="rw-front"><b>${esc(r.t)}</b><p>${esc(r.d)}</p>${R?(R===r.id?"<em>Твой выбор</em>":""):`<button type="button" class="btn sm" data-take="${r.id}">Выбрать</button>`}</div></div></div>`).join("")}</div>`}</section>
 <button type="button" class="dm-tocasket" id="toCasket"><span><b>Секретная шкатулка</b><small>${D().casket?"Открыта для тебя":R==="casket"?"Ключ у тебя. Шкатулка ждёт":"Её нельзя купить ни за какие деньги"}</small></span><i aria-hidden="true">›</i></button>`;
 const keep=()=>{m.note=$("msgNote").value;if(edit)m.text=$("msgText").value;persist()};
 $("msgNote").oninput=keep;$("msgText").oninput=()=>{$("msgErr").hidden=true;keep()};
 if(edit){$("msgSave").onclick=()=>{keep();toast("Черновик сохранён")};
  $("msgSend").onclick=()=>{keep();const left=FR.length-m.found.length,er=!m.text.trim()?"Сначала запиши свою расшифровку.":left?`Осталось найти ${left} ${plural(left,"осколок","осколка","осколков")}. Знак прячется на страницах уроков и новых материалов.`:"";if(er){$("msgErr").textContent=er;$("msgErr").hidden=false;$("msgText").focus();return}m.status="sent";persist();renderSecrets();toast("Послание отправлено Лене")}}
 $("secBody").querySelectorAll(".rw[tabindex]").forEach(c=>{const f=()=>{$("secBody").querySelectorAll(".rw.on").forEach(x=>x!==c&&x.classList.remove("on"));c.classList.add("on")};c.onclick=f;c.onkeydown=e=>{if((e.key==="Enter"||e.key===" ")&&e.target===c){e.preventDefault();f()}}});
 $("secBody").querySelectorAll("[data-take]").forEach(b=>b.onclick=e=>{e.stopPropagation();takeReward(b.dataset.take)});
 const ra=$("rwAct");if(ra)ra.onclick=()=>rewardAct(R);$("toCasket").onclick=()=>showView("casket")}
function rewardAct(id){const r=D_REWARDS.find(x=>x.id===id);if(r.act[1]==="casket")return showView("casket");askWith(`Моя награда — «${r.t}». `)}
function takeReward(id){if(D().reward)return;const r=D_REWARDS.find(x=>x.id===id);D().reward=id;persist();renderSecrets();
 showReward({r:r.num,t:r.t},"Твоя награда",r.t,r.done,[[r.act[0],()=>rewardAct(id)],["Остаться здесь",()=>$("rewards").scrollIntoView({block:"center"})]])}
DVIEW.secrets=renderSecrets;

 
const CHEST=`<div class="chest" aria-hidden="true"><div class="ch-glow"></div><div class="ch-stars">${Array.from({length:14},(_,i)=>`<i style="--a:${i*25.7}deg;--d:${(i%5)*.13}s;--r:${110+i%4*38}px">✦</i>`).join("")}</div><div class="ch-in"></div><div class="ch-lid"><span></span></div><div class="ch-body"><em></em></div><div class="ch-shadow"></div></div>`;
function casketHTML(){const c=D_CASKET;return `<div class="pcard tp-cart dm-exc"><span class="tp-star" aria-hidden="true">✦</span><div class="lab"><i></i>Только для тебя</div><h2>${esc(c.title)}</h2><p class="dm-letter">${esc(c.letter)}</p><p class="dm-sign">Елена</p>${schemeHTML(c.scheme)}<h3>Как читать</h3>${stepsHTML(c.steps)}<ul class="dm-two three">${c.items.map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ul><div class="drow"><button class="btn" type="button" id="csSpread">Сделать этот расклад</button><button class="btn ghost" type="button" id="csClose">Вернуться к посланию</button></div></div>`}
function casketBind(){$("csSpread").onclick=()=>openForm(null,{q:D_CASKET.title});$("csClose").onclick=()=>showView("secrets")}
function renderCasket(){
 const open=D().casket&&D().reward==="casket",key=D().reward==="casket";
 $("casketBox").innerHTML=`<div id="casket" class="${open?"open still":""}"><div class="dm-ch-top"><div class="lab"><i></i>Особая награда</div><h1>Секретная шкатулка</h1><p>${esc(D_CASKET_INTRO)}</p></div>${CHEST}
  ${open?"":key?`<button class="btn dm-key" id="casketOpen" type="button">Повернуть ключ</button>`:`<p class="dm-locked">Шкатулка закрыта. Ключ получает тот, кто расшифровал послание и выбрал её своей наградой.</p><button class="btn ghost" type="button" id="csSec">Перейти к посланию</button>`}<div id="casketBody">${open?casketHTML():""}</div></div>`;
 if(open)casketBind();const s=$("csSec");if(s)s.onclick=()=>showView("secrets");
 const o=$("casketOpen");if(o)o.onclick=()=>{o.disabled=true;const c=$("casket");c.classList.add("open");D().casket=true;persist();
  setTimeout(()=>{if(!c.isConnected)return;o.remove();$("casketBody").innerHTML=casketHTML();casketBind();$("casketBody").classList.add("in");$("casketBody").scrollIntoView({behavior:"smooth",block:"start"})},matchMedia("(prefers-reduced-motion: reduce)").matches?0:2400)}}
DVIEW.casket=renderCasket;
