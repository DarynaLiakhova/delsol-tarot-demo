const MST={draft:"Черновик",sent:"Отправлено на проверку",clarify:"Необходимо уточнение",ok:"Послание подтверждено"};
const FR=D_MESSAGE.fragments;
function openFrag(i){
 const f=FR[i];$("fragBox").innerHTML=`<button class="dx" type="button" data-x="fragDlg" aria-label="Закрыть">×</button><div class="lab"><i></i>Осколок ${ORDN[i]} из ${ORDN[FR.length-1]}</div><h3 id="fragT">Ты нашла часть послания</h3><div class="dm-shard big"><b>${esc(f.code)}</b></div><p>${esc(D_MESSAGE.hint)}.</p><div class="drow"><button class="btn" id="fragTake" type="button">Записать в послание</button></div>`;
 $("fragTake").onclick=()=>{const m=D().msg;if(!m.found.includes(i))m.found.push(i);persist();closeD("fragDlg");const s=$("lNotes").querySelector(".dm-sigil");if(s)openLessonNotes();toast(m.found.length===FR.length?"Все осколки собраны. Послание можно расшифровать":`Осколок ${ORDN[i]} записан в послание`)};
 openD("fragDlg")}
function openLessonNotes(){const l=ST(L_stage).lessons[L_idx-1];$("lNotes").innerHTML=notesHTML(l);const t=$("toSec");if(t)t.onclick=()=>showView("secrets")}

function renderSecrets(){
 const m=D().msg,R=D().reward,edit=m.status==="draft"||m.status==="clarify";
 $("secBody").innerHTML=`
 <div class="sech"><div><div class="lab"><i></i>Секреты платформы</div><h2>Зашифрованное <em>послание</em></h2></div><p>${esc(D_MESSAGE.intro)}</p></div>
 <div class="dm-scroll"><div class="dm-parch"><img src="demo/assets/parchment.webp" alt="" width="1250" height="688" decoding="async">
  <textarea id="msgText" class="dm-ink" aria-label="Текст послания" spellcheck="false" placeholder="Собери слова вместе и запиши, что получилось…" ${edit?"":"disabled"}>${esc(m.text)}</textarea></div>
  <div class="dm-pmsg"><span class="dm-st ${m.status}" id="msgStatus" ${m.status==="draft"?"hidden":""}>${MST[m.status]}</span>
   ${m.status==="clarify"?`<blockquote id="msgRemark"><small>Лена</small>${esc(m.remark||D_MESSAGE.clarify)}</blockquote>`:m.status==="ok"?`<blockquote><small>Лена</small>${esc(D_MESSAGE.okText+(R?"":" "+D_MESSAGE.okPick))}</blockquote>`:""}
   <p class="ferr" id="msgErr" role="alert" hidden>Сначала запиши свою расшифровку.</p>
   ${edit?`<div class="drow"><button class="btn" id="msgSend" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg><span>Отправить Лене</span></button><button class="btn ghost" id="msgSave" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z M8 3v5h7V3 M7 21v-7h10v7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg><span>Сохранить черновик</span></button></div>`:m.status==="sent"?`<p class="hint2">Послание у Лены. Когда она проверит расшифровку, здесь появится ответ.</p>`:""}</div></div>
 ${m.status==="ok"?`<section id="rewards"><div class="dm-h"><h2>${R?"Твоя награда":"Выбери награду"}</h2><p>${R?"":"Нажми на карту, чтобы перевернуть её. Выбрать можно одну."}</p></div><p id="rwState" class="dm-rwstate" ${R?"":"hidden"}>${R?(r=>`Выбрано: <b>${esc(r.t)}</b>. ${esc(r.done)} <button type="button" class="btn sm" id="rwAct">${r.act[0]}</button>`)(D_REWARDS.find(r=>r.id===R)):""}</p>
   <div class="dm-rws">${D_REWARDS.map(r=>`<div class="rw ${R===r.id?"on sel":R?"off":""}" data-r="${r.id}" ${R?"":'tabindex="0" role="button"'} aria-label="${esc(r.t)}"><div class="rw-in"><div class="rw-back"><span>${r.num}</span><b>${esc(r.t)}</b></div><div class="rw-front"><b>${esc(r.t)}</b><p>${esc(r.d)}</p>${R?(R===r.id?"<em>Твой выбор</em>":""):`<button type="button" class="btn sm" data-take="${r.id}">Выбрать</button>`}</div></div></div>`).join("")}</div></section>`:""}`;
 const keep=()=>{if(edit){m.text=$("msgText").value;persist()}};
 $("msgText").oninput=()=>{$("msgErr").hidden=true;keep()};
 if(edit){$("msgSave").onclick=()=>{keep();toast("Черновик сохранён")};
  $("msgSend").onclick=()=>{keep();const left=FR.length-m.found.length,er=!m.text.trim()?"Сначала запиши свою расшифровку.":left?`Осталось найти ${left} ${plural(left,"осколок","осколка","осколков")}. Знак прячется на страницах уроков и новых материалов.`:"";if(er){$("msgErr").textContent=er;$("msgErr").hidden=false;$("msgText").focus();return}m.status="sent";persist();renderSecrets();toast("Послание отправлено Лене")}}
 $("secBody").querySelectorAll(".rw[tabindex]").forEach(c=>{const f=()=>{$("secBody").querySelectorAll(".rw.on").forEach(x=>x!==c&&x.classList.remove("on"));c.classList.add("on")};c.onclick=f;c.onkeydown=e=>{if((e.key==="Enter"||e.key===" ")&&e.target===c){e.preventDefault();f()}}});
 $("secBody").querySelectorAll("[data-take]").forEach(b=>b.onclick=e=>{e.stopPropagation();takeReward(b.dataset.take)});
 const ra=$("rwAct");if(ra)ra.onclick=()=>rewardAct(R)}
function rewardAct(id){const r=D_REWARDS.find(x=>x.id===id);askWith(`Моя награда — «${r.t}». `)}
function takeReward(id){if(D().reward)return;const r=D_REWARDS.find(x=>x.id===id);D().reward=id;persist();renderSecrets();
 showReward({r:r.num,t:r.t},"Твоя награда",r.t,r.done,[[r.act[0],()=>rewardAct(id)],["Остаться здесь",()=>$("rewards").scrollIntoView({block:"center"})]])}
DVIEW.secrets=renderSecrets;

 
 
{const sv=showView;showView=function(v){sv(v==="casket"?"secrets":v)}}

