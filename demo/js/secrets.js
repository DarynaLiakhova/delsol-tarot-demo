const MST={draft:"Черновик",sent:"Отправлено на проверку",clarify:"Необходимо уточнение",ok:"Послание подтверждено"};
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
  $("msgSend").onclick=()=>{keep();const er=!m.text.trim()?"Сначала запиши свою расшифровку.":"";if(er){$("msgErr").textContent=er;$("msgErr").hidden=false;$("msgText").focus();return}openRewardGate()}}
 $("secBody").querySelectorAll(".rw[tabindex]").forEach(c=>{const f=()=>{$("secBody").querySelectorAll(".rw.on").forEach(x=>x!==c&&x.classList.remove("on"));c.classList.add("on")};c.onclick=f;c.onkeydown=e=>{if((e.key==="Enter"||e.key===" ")&&e.target===c){e.preventDefault();f()}}});
 $("secBody").querySelectorAll("[data-take]").forEach(b=>b.onclick=e=>{e.stopPropagation();takeReward(b.dataset.take)});
 const ra=$("rwAct");if(ra)ra.onclick=()=>rewardAct(R)}
function rewardAct(id){const r=D_REWARDS.find(x=>x.id===id);askWith(`Моя награда — «${r.t}». `)}
function takeReward(id){if(D().reward)return;const r=D_REWARDS.find(x=>x.id===id);D().reward=id;persist();renderSecrets();
 showReward({r:r.num,t:r.t},"Твоя награда",r.t,r.done,[[r.act[0],()=>rewardAct(id)],["Остаться здесь",()=>$("rewards").scrollIntoView({block:"center"})]])}
DVIEW.secrets=renderSecrets;



const rwCard=(r,k,pk)=>{const on=r.id===pk;return `<div class="rw-card${on?" open sel":""}" data-k="${k}"><span class="rc-in"><button type="button" class="rc-back" aria-label="Награда ${r.num}: перевернуть карту"${on?' tabindex="-1" aria-hidden="true"':""}><i aria-hidden="true"></i></button><span class="rc-face"><b>${esc(r.t).replace("Del’ Sol’ Tarot","Del’&nbsp;Sol’&nbsp;Tarot")}</b><p>${esc(r.d)}</p><button type="button" class="rc-pick" aria-pressed="${on}"${on?"":' tabindex="-1"'}>${on?"✓ Выбрано":"Выбрать"}</button></span></span></div>`};
function rwPickShow(){const pk=D().msg.pick,r=pk&&D_REWARDS.find(x=>x.id===pk);
 $("rwPick").innerHTML=r?`Твой выбор: <b>${esc(r.t)}</b>`:"Переверни карты и выбери одну награду";$("rwSend").disabled=!r;
 $("rwBacks").querySelectorAll(".rw-card").forEach(c=>{const on=D_REWARDS[+c.dataset.k].id===pk,b=c.querySelector(".rc-pick");c.classList.toggle("sel",on);b.setAttribute("aria-pressed",on);b.textContent=on?"✓ Выбрано":"Выбрать"})}
function openRewardGate(){const pk=D().msg.pick;$("rwBacks").innerHTML=D_REWARDS.map((r,k)=>rwCard(r,k,pk)).join("");rwPickShow();openD("rwDlg");
 if(!$("rwSend").disabled)$("rwSend").focus();else{const h=$("rwDT");h.tabIndex=-1;h.focus()}}
{const d=$("rwDlg");
 d.addEventListener("click",e=>{const b=e.target.closest("#rwBacks .rc-back"),p=e.target.closest("#rwBacks .rc-pick");
  if(b){const c=b.closest(".rw-card");if(c.classList.contains("open"))return;c.classList.add("open");b.tabIndex=-1;b.setAttribute("aria-hidden","true");const q=c.querySelector(".rc-pick");q.removeAttribute("tabindex");if(e.detail===0)q.focus();return}
  if(p){const c=p.closest(".rw-card");D().msg.pick=D_REWARDS[+c.dataset.k].id;persist();rwPickShow()}});
 $("rwSend").onclick=()=>{const m=D().msg;if(!m.pick)return;m.request={text:m.text,reward:m.pick,at:new Date().toISOString()};m.status="sent";persist();closeD("rwDlg");renderSecrets();toast("Послание отправлено Лене")}}

 
 
{const sv=showView;showView=function(v){sv(v==="casket"?"secrets":v)}}

