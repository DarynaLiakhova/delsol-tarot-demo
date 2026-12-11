const stDone=(u,n)=>u.openAll?n<u.cur.stage:n<=5?tested(u,n):n===6&&(u.passed||[]).includes(6);
 
const curStageOf=u=>u.openAll?u.cur.stage:([1,2,3,4,5,6,7].find(n=>!stDone(u,n))||7);
const curOf=u=>{const c=curStageOf(u);
 if(u===S&&role==="student"&&u.cur.stage<c)u.cur={stage:c,lesson:1};  
 return u.cur.stage===c?u.cur:{stage:c,lesson:1}};
function stateOf(n){
 if(S.openAll)return n<cur.stage?"done":n===cur.stage?"now":"open";  
 if(n<cur.stage)return"done";if(n===cur.stage)return canOpen(S,n)?"now":paid(S,n)||n===7?"lock":"pay";return"lock"}
function renderHero(){
 const s=ST(cur.stage),n=L(cur.stage),done=Math.min(cur.lesson-1,n),left=n-done,st=stateOf(cur.stage);
 const ex=lastExam(cur.stage);let tail;
 if(st==="pay")tail="Чтобы начать, открой ступень.";
 else if(cur.stage===7)tail=cur.lesson>n?"Путь пройден, сертификат ждёт тебя.":`Финальная ступень, осталось ${left} ${plural(left,"лекция","лекции","лекций")}.`;
 else if(cur.lesson>n)tail=cur.stage<=5?"Впереди тест ступени.":ex&&ex.status==="wait"?"Итог на проверке у Лены.":ex&&ex.status==="returned"?"Лена вернула Итог с комментарием.":"Впереди финальный Итог.";
 else tail=`Осталось ${left} ${plural(left,"лекция","лекции","лекций")} до ${cur.stage<=5?"теста":"Итога"}.`;
 $("hTitle").innerHTML=`${esc(S.name)}, ты на <em>${ORD[cur.stage]} ступени</em>. ${tail}`;
 $("hStage").textContent=`${cur.stage} ступень · ${short(s)}`;
 $("hBar").style.width=Math.round(done/(n+1)*100)+"%";
 $("hDone").textContent=`Пройдено ${done} из ${n} лекций`;
 $("hNext").textContent=cur.stage<7?`дальше: ${short(ST(cur.stage+1))}`:"финал пути";
 renderStage();$("hCards").textContent=got;$("hStreak").textContent=S.streak;$("hSpreads").textContent=alive(spreads).length;
 $("hFb").innerHTML=FREE?"":isFb(S)?`Обратная связь с Леной до ${fmt(S.fbUntil)} · <button class="link" id="hFbBtn">продлить</button>`:`Без обратной связи · <button class="link" id="hFbBtn">что это и как подключить</button>`;
 {const hb=$("hFbBtn");if(hb)hb.onclick=()=>openPay({kind:"fb"})}
 const on=Math.min(S.streak%10||(S.streak?10:0),10);
 $("streak").innerHTML=Array.from({length:10},(_,i)=>`<i class="${i<on?"on":""}"></i>`).join("");
 $("streak").setAttribute("aria-label",`${S.streak} ${plural(S.streak,"день","дня","дней")} подряд`);
 const dc=$("dayCard"),db=$("drawBtn");
 $("streakTxt").textContent=`${S.streak} ${plural(S.streak,"день","дня","дней")} подряд`;
 $("dayNoteW").hidden=$("daySaveW").hidden=S.drawn!==TODAY;
 if(S.drawn===TODAY){dc.classList.add("flip");db.disabled=true;db.textContent="Карта вытянута";if(S.dayName){dc.querySelector("span").textContent=rOf(S.dayName);$("dayText").innerHTML=`<b style="color:var(--gold2);font-weight:500">${esc(S.dayName)}.</b> ${esc((pool.find(p=>p[0]===S.dayName)||["",""])[1])}`}}
 else{dc.classList.remove("flip");dc.querySelector("span").textContent="?";db.disabled=false;db.textContent="Вытянуть";
  $("dayText").textContent="Вытяни карту и запиши, что увидела, до того как читать значение. Каждый день добавляет отметку в серию."}
}
const ROM=["I","II","III","IV","V","VI","VII"],STIMG={1:3,2:1,3:4,4:6,5:5,6:7,7:2};
const LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
function renderPath(sel){
 $("stages").innerHTML=DB.program.map(s=>{const st=stateOf(s.n),n=L(s.n),own=owns(S,s.n);
  const sub=st==="open"?"открыта":st==="done"?"пройдена":st==="now"?(cur.lesson>n?(s.n===7?"сертификат":s.n<=5?"тест":"Итог"):`лекция ${cur.lesson} из ${n}`):st==="pay"?`открыть · ${rub(s.price)}`:FREE?"":s.n===7?"подарок":own?"оплачена":rub(s.price);
  const hot=st==="now"||st==="pay";
  return `<button class="stg ${st}${s.n===sel?" sel":""}" data-s="${s.n}" aria-pressed="${s.n===sel}" aria-label="${s.n} ступень, ${esc(s.title)}: ${sub}" style="background-image:url(${stImg(s.n)})">
   ${st==="done"?'<span class="bdg ok" aria-hidden="true">✓</span>':st==="lock"?`<span class="bdg lk" aria-hidden="true">${LOCK}</span>`:""}
   ${hot?`<span class="pill">${sub}</span>`:""}
   <span class="nm"><span class="t">${esc(tshort(s))}</span>${st==="done"||st==="now"?"":`<em>${sub}</em>`}</span></button>`}).join("");
 document.querySelectorAll(".stg[data-s]").forEach(g=>g.onclick=()=>{renderPath(+g.dataset.s);renderPanel(+g.dataset.s);$("panel").scrollIntoView({behavior:"smooth",block:"start"})});
}
let panelStage=null;
function renderPanel(n){
 panelStage=n;const s=ST(n),st=stateOf(n),cnt=L(n);
 const rows=s.lessons.map((l,i)=>{
  const c=st==="done"?"done":st==="open"?"":st!=="now"?"lock":(i+1<cur.lesson?"done":i+1===cur.lesson?"cur":"lock");const q=l.kind==="quest";
  return `<li class="${c}" ${c!=="lock"?`data-l="${i+1}" tabindex="0" role="button" style="cursor:pointer"`:""}><span class="n num">${i+1}</span><div><b>${esc(l.title)}</b><span>${q?"задание":`≈ ${l.dur||40} мин`}</span></div>${c==="cur"?'<div class="chips"><span class="chip now">▸ сейчас</span></div>':q?'<div class="chips"><span class="chip g">квест</span></div>':''}</li>`}).join("");
 const exC=st==="done"?"done":st==="now"&&cur.lesson>cnt?"cur":"lock";
 const exRow=`<li class="exam ${exC}" ${exC!=="lock"?`data-ex="1" tabindex="0" role="button" style="cursor:pointer"`:""}><span class="n">✦</span><div><b>${n<=5?`Тест ${n} ступени`:esc(s.exam)}</b><span>${n===7?"после всех лекций":n<=5?"6 вопросов · проверка сразу":"живой расклад · проверяет Лена"}</span></div><div class="chips"><span class="chip g">${n===7?"финал":n<=5?"тест":"финальный Итог"}</span></div></li>`;
  
 const it=n===6?itogEntry(n):null;
 const mine=it&&it.open?`<li class="myitog"><div><div class="lab"><i></i>Мой Итог</div><p>${esc(it.txt)}</p></div>${it.lbl?`<button type="button" class="btn sm" id="myItogGo">${it.lbl}</button>`:""}</li>`:"";
 let action;
 if(st==="now")action=cur.lesson<=cnt?`<button class="btn" id="go" hidden></button>`:`<button class="btn" id="go">${n===7?"Получить сертификат":n<=5?"Пройти тест":"Перейти к Итогу"}</button>`;
 else if(st==="pay")action=`<button class="btn" id="go">Открыть ступень · ${rub(s.price)}</button>`;
 else if(st==="done")action=`<button class="btn ghost" id="go">Пересмотреть ступень</button>`;
 else if(st==="open")action=`<button class="btn ghost" id="go">Открыть первую лекцию</button>`;
 else if(FREE)action=`<button class="btn ghost" id="go">Откроется после теста ${n-1} ступени</button>`;
 else if(n===7)action=`<button class="btn ghost" id="go">Откроется после финального Итога 6-й ступени</button>`;
 else if(owns(S,n))action=`<button class="btn ghost" id="go">Оплачено · откроется после теста ${n-1} ступени</button>`;
 else action=`<button class="btn ghost" id="go">${buyOk(S,n)?`Купить заранее · ${rub(s.price)}`:`Сначала оплати ${nextBuy(S)} ступень`}</button>`;
 const ses=FREE?"":s.extra?(S.cur.stage>=n?(S.sessions?`<p class="hint2">Осталось личных сессий: <b style="color:var(--gold2);font-weight:500">${S.sessions}</b>. Лена договорится с тобой о времени.</p>`:`<button class="btn ghost" id="buySes">Купить 5 личных сессий · ${rub(SES_PRICE)}</button>`):`<p class="hint2">На этой ступени можно купить 5 личных сессий с Леной · ${rub(SES_PRICE)}.</p>`):"";
 $("panel").innerHTML=`
  <div class="ph"><div class="lab"><i></i>${ROM[n-1]} ступень · ${st==="now"?"ты здесь":st==="open"?"открыта":st==="done"?"пройдена":st==="pay"?"ждёт оплаты":"закрыта"}</div><h2>${esc(s.title).replace(/ · /g,"\u00a0· ")}</h2><p>${esc(s.about)}</p>
   <div class="meta"><span><b>${cnt}</b> лекций</span><span><b>${s.lessons.filter(l=>l.kind==="quest").length}</b> квеста</span><span><b>1</b> ${n===7?"сертификат":n<=5?"тест":"испытание"}</span></div></div>
  <ul class="lessons">${rows}${exRow}${mine}</ul>
  <div class="pf">
   <div class="reward"><div class="mini"><span>✦</span></div><p>${n===7?"В конце пути: аркан <b>«Мир»</b> и сертификат с номером.":`Награда за ${n<=5?"тест":"Итог"}: аркан <b>«${esc(s.reward)}»</b> в колоду.`}</p></div>
   ${action}${ses}
  </div>`;
 $("go").onclick=()=>{
  if(st==="now"){cur.lesson<=cnt?openLesson(n,cur.lesson):openExam(n)}
  else if(st==="pay"||(st==="lock"&&n!==7&&!owns(S,n)))openPay({kind:"stage",n},()=>{renderAll()});
  else if(st==="done"||st==="open")openLesson(n,1);
  else toast(n===7?"Седьмая ступень откроется, когда Лена примет финальный Итог":"Ступень откроется сама, когда сдашь тест предыдущей");
 };
 const bs=$("buySes");if(bs)bs.onclick=()=>openPay({kind:"sessions"},()=>renderAll());
 const mg=$("myItogGo");if(mg)mg.onclick=()=>itogOpen(n);
 $("panel").querySelectorAll("[data-l]").forEach(li=>{const f=()=>openLesson(n,+li.dataset.l);li.onclick=f;li.onkeydown=e=>{if(e.key==="Enter")f()}});
 $("panel").querySelectorAll("[data-ex]").forEach(li=>{const f=()=>openExam(n);li.onclick=f;li.onkeydown=e=>{if(e.key==="Enter")f()}});
}
document.documentElement.lang="ru";
function renderAll(){if(!S)return;got=gotOf(S);renderHero();const sel=panelStage&&panelStage<=7?panelStage:cur.stage;renderPath(sel);renderPanel(sel)}
const pool=[["Звезда","Надежда возвращается. Что ты сегодня перестанешь откладывать?"],["Отшельник","День для тишины. Запиши первый образ, который пришёл."],["Колесница","Движение вперёд. Куда сегодня направлена твоя воля?"],["Луна","Не всё видно сразу. Доверься тому, что чувствуешь, но проверь факты."],["Туз Кубков","Новое чувство или начинание. Чему ты сегодня откроешься?"]];
$("drawBtn").onclick=()=>{
 const [n,t]=pool[Math.floor(Math.random()*pool.length)],c=$("dayCard");
 c.classList.add("flip");c.querySelector("span").textContent=rOf(n);
 $("dayText").innerHTML=`<b style="color:var(--gold2);font-weight:500">${n}.</b> ${t}`;
 S.drawn=TODAY;S.dayName=n;S.streak+=1;persist();renderHero();$("dayNote").focus();$("dayText").innerHTML=`<b style="color:var(--gold2);font-weight:500">${n}.</b> ${t}`;c.querySelector("span").textContent=rOf(n);
 toast(S.streak%10===0?"Десять дней практики подряд. Красивая серия!":`Серия: ${S.streak} ${plural(S.streak,"день","дня","дней")} подряд`);
};

 
let L_stage=1,L_idx=1,pTimer=null,pPos=0;
function notesHTML(l){
 if(l.notes&&l.notes.trim())return l.notes.trim().split(/\n\s*\n/).map(p=>`<p>${esc(p).replace(/\n/g,"<br>")}</p>`).join("");
 const q=l.kind==="quest";
 return `<p class="key">${q?`Квест закрепляет всё, что было в лекциях до него. Здесь важна не правильность, а честность записи.`:`«${esc(l.title)}» — это навык, который тренируется, а не знание, которое заучивают.`}</p>
  <h3>Главное из лекции</h3>
  <ul><li>Перед раскладом три спокойных вдоха и вопрос вслух, одной фразой.</li><li>Первый образ записывай сразу, до того как вспоминать значения карт.</li><li>Если образ не приходит, опиши, что буквально изображено на карте: цвет, жест, направление взгляда.</li><li>После записи сверь её со своей заметкой к этой карте во вкладке «Колода».</li></ul>
  <h3>Частые ошибки</h3>
  <p>Подгонять увиденное под книжное значение. Задавать вопрос «да или нет» там, где важен сюжет. Перетасовывать колоду, если ответ не понравился.</p>
  <div class="pdf"><b>PDF</b>Пример конспекта. Лена заменит его своим текстом в разделе «Программа».</div>`;
}
function taskHTML(l){
 if(l.kind==="quest")return `<h3>Квест</h3><p>Сделай расклад из трёх карт по теме «${esc(l.title.replace("Квест: ",""))}» и запиши первый образ каждой карты, общий сюжет и что ты почувствовала. Без ответа лекция не засчитается.</p>
  <div class="fld"><label for="taskAns">Мой ответ</label><textarea id="taskAns" placeholder="Первая карта… вторая… вместе они рассказывают о…"></textarea></div>
  <p class="ferr" id="taskErr" hidden></p>
  <p class="hint2">${isFb(S)?"Ответ уйдёт Лене на разбор, переписка будет в «Моих раскладах».":"Ответ сохранится в «Моих раскладах». С обратной связью его разберёт Лена."}</p>`;
 return `<h3>Практика на 10 минут</h3><p>Вытяни одну карту на вопрос «Что мне важно понять про ${esc(l.title.toLowerCase())}?». Запиши первый образ, а потом сравни его со значением. Задание необязательное, но именно оно даёт насмотренность.</p>
  <div class="drow"><button class="btn ghost" id="taskJ">Записать расклад в журнал</button></div>`;
}
function openLesson(sn,li){setTimeout(()=>dRestore(["taskAns"]),0);
 L_stage=sn;L_idx=li;const s=ST(sn),l=s.lessons[li-1],n=L(sn);if(!l)return;
 stopPlayer();pPos=0;$("pBar").style.width="0";$("pTime").textContent=`0:00 / ${l.dur||40}:00`;$("pBtn").textContent="▶";
 $("lCrumb").textContent=`${sn} ступень · ${l.kind==="quest"?"квест":"лекция"} ${li} из ${n}`;$("lTitle").textContent=l.title;$("pTitle").textContent=l.title;
 $("player").querySelectorAll(".vlink,.kplayer").forEach(el=>el.remove());
 const emb=kinoEmbed(l.video);
 if(emb){const f=document.createElement("iframe");f.className="kplayer";f.src=emb;f.title=l.title;f.allow="autoplay; fullscreen; picture-in-picture; encrypted-media; gyroscope; accelerometer; clipboard-write; screen-wake-lock;";f.allowFullscreen=true;f.loading="lazy";$("player").classList.add("has-video");$("player").appendChild(f)}
 else{$("player").classList.remove("has-video");const u=safeUrl(l.video);if(u){const a=document.createElement("a");a.className="vlink";a.href=u;a.target="_blank";a.rel="noopener";a.textContent="Открыть видео ↗";$("player").appendChild(a)}}
 $("lStage").textContent=`${sn} ступень · ${short(s)}`;
 $("lNotes").innerHTML=notesHTML(l);$("lTask").innerHTML=taskHTML(l);
 setLSeg(l.kind==="quest"?"t":"n");
 const tj=$("taskJ");if(tj)tj.onclick=()=>openForm(null,{q:`Практика: ${l.title}`});
 const ta=$("taskAns");if(ta)ta.oninput=()=>{$("taskErr").hidden=true};
 const isCur=sn===cur.stage&&li===cur.lesson&&canOpen(S,sn);
 $("lList").innerHTML=s.lessons.map((x,i)=>{const ok=sn<cur.stage||(sn===cur.stage&&i+1<cur.lesson),open=ok||(sn===cur.stage&&i+1===cur.lesson&&canOpen(S,sn))||(!!S.openAll&&sn>cur.stage);
  return `<li class="${ok?"ok":""} ${i+1===li?"on":""}"><button data-i="${i+1}" ${open?"":"disabled"}><span class="n num">${i+1}</span>${esc(x.title)}</button></li>`}).join("")
  +`<li class="${sn<cur.stage?"ok":""}"><button data-ex="1" ${sn<cur.stage||(sn===cur.stage&&cur.lesson>n)?"":"disabled"}><span class="n">✦</span>${sn===7?"Сертификат":"Итог"}</button></li>`;
 $("lList").querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>openLesson(sn,+b.dataset.i));
 $("lList").querySelectorAll("[data-ex]").forEach(b=>b.onclick=()=>openExam(sn));
 const passed=sn<cur.stage||li<cur.lesson;
 const next=li<n?`<button class="btn ghost" id="lNext">Следующая лекция →</button>`:`<button class="btn ghost" id="lNext">${sn===7?"К сертификату →":"К Итогу →"}</button>`;
 $("lDone").innerHTML=isCur
  ?`<div style="display:flex;gap:14px;align-items:center"><div class="cardback">✦</div><p style="font-size:13.5px;color:var(--mute)">${l.kind==="quest"?"Отметь квест выполненным":"Отметь лекцию пройденной"}, и в колоду ляжет аркан <b style="color:var(--gold2);font-weight:500">«${all[got]?all[got].t:""}»</b>.</p></div><button class="btn" id="lComplete">Отметить пройденной</button>`
  :`<p style="font-size:13.5px;color:var(--mute)">${passed?"Лекция пройдена. Пересматривай сколько угодно.":"Лекция пока закрыта."}</p>${passed?next:""}`;
 const lc=$("lComplete");if(lc)lc.onclick=completeLesson;
 const ln=$("lNext");if(ln)ln.onclick=()=>li<n?openLesson(sn,li+1):openExam(sn);
 showView("lesson");
}
function setLSeg(t){document.querySelectorAll("#lSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===t));$("lNotes").hidden=t!=="n";$("lTask").hidden=t!=="t"}
document.querySelectorAll("#lSeg button").forEach(b=>b.onclick=()=>setLSeg(b.dataset.t));
$("lBack").onclick=()=>showView("path");
function stopPlayer(){clearInterval(pTimer);pTimer=null;document.querySelectorAll("#player .kplayer").forEach(f=>f.remove())}
$("pBtn").onclick=()=>{
 const dur=(ST(L_stage).lessons[L_idx-1]||{}).dur||40;
 if(pTimer){stopPlayer();$("pBtn").textContent="▶";return}
 if(pPos>=100)pPos=0;$("pBtn").textContent="❚❚";
 pTimer=setInterval(()=>{pPos=Math.min(100,pPos+1.25);$("pBar").style.width=pPos+"%";const sec=Math.round(dur*60*pPos/100);$("pTime").textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")} / ${dur}:00`;
  if(pPos>=100){stopPlayer();$("pBtn").textContent="↻";toast("Лекция досмотрена. Загляни в конспект и задание")}},100);
};
function completeLesson(){
 const l=ST(L_stage).lessons[L_idx-1];
 if(l.kind==="quest"){const a=$("taskAns").value.trim();if(!a){setLSeg("t");$("taskErr").textContent="Квест засчитывается после ответа: напиши хотя бы пару строк о своём раскладе.";$("taskErr").hidden=false;$("taskAns").focus();return}
  const fb=isFb(S),x={id:newSid(),kind:"quest",at:nowISO(),sentAt:fb?nowISO():null,q:l.title,cards:"",desc:a,status:fb?"wait":"journal",thread:[],img:null,unreadS:false,unreadM:fb};
  dClear(["taskAns"]);spreads.push(x);if(fb)whenSaved(S.id,x,()=>{notify("master",`${S.name} прислала квест «${l.title.replace("Квест: ","")}»`,{type:"spread",u:S.id,sid:x.id});persist();toast("Квест отправлен Лене")},()=>toast(NOT_SENT));}
 stopPlayer();const card=all[got];cur.lesson+=1;persist();got=gotOf(S);
 const n=L(L_stage),more=cur.lesson<=n;
 showReward(card,"Новый аркан в колоде",card.t,`За «${l.title}». Нажми на карту в колоде, чтобы записать, что она для тебя значит.${l.kind==="quest"?(isFb(S)?(CLOUD?" Ответ на квест отправляется Лене.":" Ответ на квест ушёл Лене."):" Ответ на квест сохранён в «Моих раскладах»."):""}`,
  [[more?"Следующая лекция":L_stage===7?"К сертификату":L_stage<=5?"К тесту":"К Итогу",()=>more?openLesson(L_stage,cur.lesson):openExam(L_stage)],["Открыть колоду",()=>showView("deck")]]);
}

 
function showReward(card,lab,title,text,btns){
 lastFocus=document.activeElement;
 $("rR").textContent=card?card.r:"✦";$("rName").textContent=card?card.t:"";
 $("rLab").textContent=lab;$("rTitle").textContent=title;$("rText").textContent=text;
 $("rBtns").innerHTML=btns.map((b,i)=>`<button class="btn ${i?"ghost":""}" data-i="${i}">${b[0]}</button>`).join("");
 $("rBtns").querySelectorAll("button").forEach(b=>b.onclick=()=>{$("rdlg").hidden=true;btns[+b.dataset.i][1]()});
 const f=$("rFlip");f.classList.remove("on");$("rdlg").hidden=false;
 setTimeout(()=>f.classList.add("on"),window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:350);
 setTimeout(()=>{const b=$("rBtns").querySelector("button");if(b)b.focus()},50);
}
function rewardText(r){return canOpen(S,r.stage)?`Открыта ${r.stage} ступень`:`${r.stage} ступень ждёт оплаты`}
function showPendingReward(){
 const r=S.reward;if(!r)return;S.reward=null;persist();
 showReward(all[r.card],"Итог засчитан",rewardText(r),`Лена проверила твой Итог. В колоду добавлен аркан «${all[r.card]?all[r.card].t:""}».`,
  [["К новой ступени",()=>{panelStage=r.stage;showView("path")}],["Открыть колоду",()=>showView("deck")]]);
}

 
let E_stage=1,eImg=null;
const lastExam=sn=>S?S.spreads.filter(x=>x.kind==="exam"&&x.stage===sn).slice(-1)[0]:null;


function itogEntry(n){
 const st=stateOf(n),cnt=L(n),ex=lastExam(n),open=st==="now"||st==="done"||st==="open",passed=st==="done",ready=st==="now"&&cur.lesson>cnt;
 if(n<=5)return ex?{n,open:true,status:"Прежняя работа",lbl:"Открыть переписку",txt:"Итог, сданный до перехода на тесты ступеней."}:{n,open:false,status:"Тест",lbl:null,txt:"На этой ступени — тест, расклад Лене не нужен."};
 const status=passed?"Засчитан":ex&&ex.status==="wait"?"На проверке":ex&&ex.status==="returned"?"Требует доработки":"Не сдан";
 const [lbl,txt]=!open?[null,"Ступень закрыта."]:passed?["Открыть мой Итог","Засчитан. Здесь твоя работа, её версии, решения Лены и переписка."]
  :ex&&ex.status==="wait"?["Посмотреть отправленную работу",`На проверке у Лены с ${fmt(ex.sentAt||ex.at)}.`]
  :ex&&ex.status==="returned"?["Исправить Итог","Лена вернула работу на доработку — посмотри её замечания."]
  :ready?["Пройти Итог","Тест по теории и живой расклад. Лена проверит и даст разбор."]:[null,"Итог откроется после всех лекций ступени."];
 return {n,open,status,lbl,txt}}
function itogOpen(n){const e=itogEntry(n);if(!e.open||!e.lbl)return;const ex=lastExam(n);
 if(n<=5){if(ex)openChat(S.id,ex.id,"student");return}                                          
 if(e.status==="Засчитан"){if(ex)openChat(S.id,ex.id,"student");else openExam(n)}               
 else if(ex&&ex.status==="wait"){if(examSave(ex))openExam(n);else openChat(S.id,ex.id,"student")}  
 else if(ex&&ex.status==="returned")openExam(n,true);                                             
 else openExam(n)}
 
function renderItogi(){if(!S)return;
 $("itList").innerHTML=[1,2,3,4,5,6].filter(n=>n===6||lastExam(n)).map(n=>{  const e=itogEntry(n),s=ST(n),cls=e.status==="Засчитан"?"done":e.status==="Не сдан"?"":"wait";
  return `<li class="exam${e.open?"":" lock"}" data-n="${n}"><span class="n">${ROM[n-1]}</span><div><b>${esc(s.exam)}</b><span>${n} ступень · ${esc(s.title)}${e.open?"":" · ступень закрыта"}</span></div>
   <div class="it-act"><span class="it-st ${cls}">${e.status}</span>${e.lbl?`<button type="button" class="btn sm ghost">${e.lbl}</button>`:""}</div></li>`}).join("");
 $("itList").querySelectorAll("li[data-n] button").forEach(b=>b.onclick=()=>itogOpen(+b.closest("li").dataset.n))}
$("itBack").onclick=()=>showView("path");
 
const ORDA=["","первую","вторую","третью","четвёртую","пятую","шестую","седьмую"];
function examDone(u,from){
 const to=from+1,nm=`«${short(ST(to))}»`,head=from===6?"Финальный Итог принят!":`Тест ${ORDG[from]} ступени сдан!`,done=from===6?"Курс завершён.":`Ты успешно завершила ${ORDA[from]} ступень.`;
 if(to===7&&!canOpen(u,7))return{head,text:"Седьмая ступень откроется, когда Лена отметит завершение курса.",btn:null,n:7};
 if(canOpen(u,to))return{head,text:`${done} Теперь можешь перейти ${ORDD[to]} ступени — ${nm}.`,btn:"next",n:to};
 return{head,text:`${done} Чтобы продолжить обучение, приобрети ${ORDA[to]} ступень — ${nm}.`,btn:"buy",n:to};
}
 
const examVers=x=>((x&&x.thread)||[]).filter(m=>m.kind==="exam-v");
const verImg=(x,m)=>m?(m.img||(m.imgFrom?(examVers(x).find(v=>v.v===m.imgFrom)||{}).img||null:null)):null;
 
const examSending=new Map();  
rReidHooks.push((was,now)=>{if(examSending.has(was)){examSending.set(now,examSending.get(was));examSending.delete(was)}});  
const examPath=x=>"s/"+rkey(S.id)+"~"+x.id;
function examSave(x){if(!x||!examSending.has(x.id))return"";if(!CLOUD){examSending.delete(x.id);return""}
 const at=examSending.get(x.id),p=examPath(x),r=rRemote[p];
 if(r&&(r.thread||[]).some(m=>m.kind==="exam-v"&&m.at===at)&&!rSaveFail[p]){examSending.delete(x.id);return""}
 return rSaveFail[p]?"fail":"sending"}
 
let examShown=null;
const examKey=sn=>{const ex=lastExam(sn);return (sn<cur.stage?"P":"")+(ex?ex.id+":"+ex.status+":"+examSave(ex):"-")};
function examSync(){if(curView()!=="exam"||!examShown||!S)return;if(examKey(examShown.sn)!==examShown.key)openExam(examShown.sn)}
 
rSavedHooks.push(()=>setTimeout(examSync,0));
function openExam(sn,fix){setTimeout(()=>dRestore(["eQ","eCards","eDesc"]),0);
 E_stage=sn;const s=ST(sn),w=$("eWrap");examShown={sn,key:examKey(sn)};
 if(sn===7){
  const fin=cur.stage===7&&cur.lesson>L(7);
  w.innerHTML=fin?`<div class="cert"><div class="no">Сертификат № TR-${String(S.id).slice(-4).toUpperCase()}</div><h2>${esc(S.name)}</h2><p style="color:var(--mute)">прошла все семь ступеней пути таролога: от освобождения до открытого потокового чтения и монетизации.</p><p style="font-family:var(--serif);color:var(--gold2);font-size:1.3rem">Мастер Потока</p></div><p class="note">В рабочей версии сертификат можно скачать в PDF и поделиться ссылкой.</p>`
   :`<div class="exstat"><h3>Сертификат откроется в конце пути</h3><p>Пройди все лекции седьмой ступени.</p></div>`;
  showView("exam");return;
 }
 if(sn<=5){openTest(sn);return}
 const ex=lastExam(sn),passed=sn<cur.stage,qs=[],need=0;  
 const ttl=s.exam.replace(/^(Посвящение|Итог): /,"");
 let head=`<div class="lab"><i></i>${sn} ступень · Итог</div><h1 class="lt">${esc(ttl.charAt(0).toUpperCase()+ttl.slice(1))}</h1>
  <p style="color:var(--mute);max-width:62ch">Финальный Итог курса — живой расклад с твоей трактовкой. Его проверит Лена и даст разбор. Когда Лена примет Итог, курс будет завершён и откроется седьмая ступень с сертификатом.</p>`;
 if(passed){const d=examDone(S,sn);
  w.innerHTML=head+`<div class="exstat"><h3>${esc(d.head)}</h3><p>${esc(d.text)}</p><p>Аркан «${esc(s.reward)}» уже в твоей колоде.</p><div class="drow">${d.btn==="next"?`<button class="btn" id="eNext">Перейти к следующей ступени</button>`:d.btn==="buy"?`<button class="btn" id="eBuy">Приобрести ступень</button>`:""}${ex?`<button class="btn ghost" id="eOpen">Открыть переписку</button>`:""}</div></div>`;
  bindEOpen(ex);const nx=$("eNext"),by=$("eBuy");if(nx)nx.onclick=()=>goTo({type:"stage",n:d.n});if(by)by.onclick=()=>openPay({kind:"stage",n:d.n},()=>renderAll());showView("exam");return}
 if(sn!==cur.stage||cur.lesson<=L(sn)){w.innerHTML=head+`<div class="exstat"><h3>Сначала лекции</h3><p>Итог откроется после всех лекций ступени.</p></div>`;showView("exam");return}
 const sv=ex&&ex.status==="wait"?examSave(ex):"";
 if(sv==="sending"){w.innerHTML=head+`<div class="exstat"><h3>Отправляем работу Лене…</h3><p>Сохраняем работу и фото. Не закрывай страницу — как только всё сохранится, здесь появится «На проверке у Лены».</p></div>`;showView("exam");return}
 if(sv==="fail"){w.innerHTML=head+`<div class="exstat"><h3>Работа не отправлена полностью</h3><p>Не удалось сохранить работу или фото — нет связи с сервером. Ничего не потеряно: проверь интернет и нажми «Отправить ещё раз».</p><button class="btn" id="eRetry">Отправить ещё раз</button></div>`;
  $("eRetry").onclick=()=>{delete rSaveFail[examPath(ex)];rPush();openExam(sn)};showView("exam");return}
 if(ex&&ex.status==="wait"){w.innerHTML=head+`<div class="exstat"><h3>На проверке у Лены</h3><p>Сдано ${fmt(ex.sentAt||ex.at)}.${ex.score?` Тест: ${esc(ex.score)}.`:""} Лена отвечает пн–пт с 10 до 18 мск. Когда она ответит, придёт уведомление.</p><button class="btn ghost" id="eOpen">Открыть переписку</button></div>`;bindEOpen(ex);showView("exam");return}
 const ret=ex&&ex.status==="returned"?ex:null;eImg=ret?verImg(ret,examVers(ret).slice(-1)[0])||ret.img||null:null;
 const lastM=ret?[...ret.thread].reverse().find(m=>m.from==="master"):null;
 if(ret&&!fix){w.innerHTML=head+`<div class="exstat"><h3>Требует доработки</h3><p>Лена вернула Итог на доработку${lastM&&lastM.t?`: «${esc(lastM.t)}»`:"."} Твои ответы сохранены — их можно поправить и отправить снова.</p><div class="drow"><button class="btn" id="eFix">Доработать Итог</button><button class="btn ghost" id="eOpen">Открыть переписку</button></div></div>`;
  bindEOpen(ret);$("eFix").onclick=()=>openExam(sn,true);showView("exam");return}
 w.innerHTML=head+(ret?`<div class="rev" style="margin-top:18px"><small>Лена вернула на доработку</small><p>${esc(lastM?lastM.t:"")}</p><button class="link" id="eOpen" style="justify-self:start">Открыть переписку</button></div>`:"")+`
  <div class="exgrid">
   ${qs.length?`<div><h3>1. Теория</h3><ol class="quiz" id="quiz">${qs.map((q,i)=>`<li id="qq${i}"><b>${esc(q[0])}</b>${q[1].map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"${ret&&Array.isArray(ret.ans)&&ret.ans[i]===j?" checked":""}>${esc(o)}</label>`).join("")}</li>`).join("")}</ol></div>`:""}
   <div class="exspread"><h3>${qs.length?"2. ":""}Живой расклад</h3>
    <label class="drop" id="eDrop" for="ePhoto"><span id="eDropTxt">Фото расклада: нажми или перетащи</span><img id="ePrev" alt="" hidden></label>
    <input type="file" id="ePhoto" accept="image/*" hidden>
    <div class="fld"><label for="eQ">Вопрос</label><input id="eQ" value="${ret?esc(ret.q):""}" placeholder="О чём ты делала расклад?"></div>
    <div class="fld"><label for="eCards">Карты</label><input id="eCards" value="${ret?esc(ret.cards):""}" placeholder="Какие карты выпали"></div>
    <div class="fld"><label for="eDesc">Трактовка</label><textarea id="eDesc" placeholder="Первый образ, сюжет, вывод">${ret?esc(ret.desc):""}</textarea></div>
   </div>
  </div>
  <p class="ferr" id="eErr" hidden style="margin-top:16px"></p>
  <div class="drow" style="margin-top:18px"><button class="btn" id="eSubmit">${ret?"Отправить исправленное":"Отправить Лене"}</button><small style="color:var(--dim)">${qs.length?`Нужно минимум ${need} ${plural(need,"верный ответ","верных ответа","верных ответов")} из ${qs.length} · `:""}ответ Лены пн–пт с 10 до 18 мск</small></div>`;
 bindEOpen(ret);
 if(eImg){$("ePrev").src=eImg;$("ePrev").hidden=false;$("eDropTxt").hidden=true}
 const setImg=d=>{eImg=d;$("ePrev").src=d;$("ePrev").hidden=false;$("eDropTxt").hidden=true};
 $("ePhoto").onchange=e=>readPhoto(e.target.files[0],setImg);
 const dr=$("eDrop");dr.ondragover=e=>{e.preventDefault();dr.classList.add("over")};dr.ondragleave=()=>dr.classList.remove("over");dr.ondrop=e=>{e.preventDefault();dr.classList.remove("over");readPhoto(e.dataTransfer.files[0],setImg)};
 w.querySelectorAll("input,textarea").forEach(x=>x.addEventListener("input",()=>{$("eErr").hidden=true;w.querySelectorAll(".quiz li").forEach(l=>l.classList.remove("bad"))}));
 $("eSubmit").onclick=()=>submitExam(qs,need,ret);
 showView("exam");
}


function openTest(sn){
 E_stage=sn;const s=ST(sn),w=$("eWrap"),qs=s.quiz||[],need=qs.length?Math.max(1,Math.ceil(qs.length*2/3)):0;examShown={sn,key:examKey(sn)};
 let head=`<div class="lab"><i></i>${sn} ступень · тест</div><h1 class="lt">Тест ${ORDG[sn]} ступени</h1>
  <p style="color:var(--mute);max-width:62ch">Короткий тест по теории ступени. Проверка сразу. Пересдавать можно сколько угодно — между попытками нужна короткая пауза.</p>`;
 if(tested(S,sn)||sn<cur.stage){const d=examDone(S,sn);
  w.innerHTML=head+`<div class="exstat"><h3>${esc(d.head)}</h3><p>${esc(d.text)}</p><p>Аркан «${esc(s.reward)}» уже в твоей колоде.</p><div class="drow">${d.btn==="next"?`<button class="btn" id="eNext">Перейти к следующей ступени</button>`:d.btn==="buy"?`<button class="btn" id="eBuy">Приобрести ступень</button>`:""}</div></div>`;
  const nx=$("eNext"),by=$("eBuy");if(nx)nx.onclick=()=>goTo({type:"stage",n:d.n});if(by)by.onclick=()=>openPay({kind:"stage",n:d.n},()=>renderAll());showView("exam");return}
 if(sn!==cur.stage||cur.lesson<=L(sn)){w.innerHTML=head+`<div class="exstat"><h3>Сначала лекции</h3><p>Тест откроется после всех лекций ступени.</p></div>`;showView("exam");return}
 if(!qs.length){w.innerHTML=head+`<div class="exstat"><h3>Тест готовится</h3><p>Вопросы теста этой ступени скоро появятся. Если ждёшь долго — напиши Лене.</p></div>`;showView("exam");return}
 w.innerHTML=head+`<ol class="quiz" id="quiz">${qs.map((q,i)=>`<li id="qq${i}"><b>${esc(q[0])}</b>${q[1].map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}">${esc(o)}</label>`).join("")}</li>`).join("")}</ol>
  <p class="ferr" id="eErr" hidden style="margin-top:16px"></p>
  <div class="drow" style="margin-top:18px"><button class="btn" id="eSubmit">Проверить тест</button><small style="color:var(--dim)">Нужно минимум ${need} ${plural(need,"верный ответ","верных ответа","верных ответов")} из ${qs.length}</small></div>`;
 w.querySelectorAll("input").forEach(x=>x.addEventListener("change",()=>{$("eErr").hidden=true;w.querySelectorAll(".quiz li").forEach(l=>l.classList.remove("bad"))}));
 $("eSubmit").onclick=()=>submitTest(sn,qs,need);
 showView("exam");
}
async function submitTest(sn,qs,need){
 const err=$("eErr"),ans=qs.map((q,i)=>{const c=document.querySelector(`input[name=q${i}]:checked`);return c?+c.value:null});
 if(ans.some(a=>a===null)){err.textContent="Ответь на все вопросы теста.";err.hidden=false;return}
 const b=$("eSubmit");let r,wrong=[];if(b)b.disabled=true;
 try{r=await quizSubmit(sn,ans)}
 catch(e){const m=String(e&&e.message||"");err.textContent=m.startsWith("P1-3: ")?m.slice(6).replace(/^./,c=>c.toUpperCase())+".":"Не удалось проверить тест — проверь связь и попробуй ещё раз.";err.hidden=false;if(b)b.disabled=false;return}
 if(r){if(!r.pass){err.textContent=`Верных ответов ${r.ok} из ${r.total}. Нужно минимум ${r.need}. Вернись к материалам ступени и попробуй ещё раз.`;err.hidden=false;if(b)b.disabled=false;return}wrong=r.wrong||[]}
 else{  
  const ok=ans.filter((a,i)=>a===qs[i][2]).length;
  if(ok<need){qs.forEach((x,i)=>{if(ans[i]!==x[2])$("qq"+i).classList.add("bad")});err.textContent=`Верных ответов ${ok} из ${qs.length}. Нужно минимум ${need}: пересмотри отмеченные вопросы.`;err.hidden=false;if(b)b.disabled=false;return}
  if(!Array.isArray(S.tested))S.tested=[];if(!S.tested.includes(sn))S.tested.push(sn)}
 const card=gotOf(S);
 try{await quizDone()}catch(e){}  
 if(!tested(S,sn)){if(!Array.isArray(S.tested))S.tested=[];S.tested.push(sn)}  
 cur=curOf(S);persist();renderAll();
 const to=sn+1,open=canOpen(S,to),nm=`«${short(ST(to))}»`;
 showReward(all[card],"Тест сдан",open?`Открыта ${to} ступень`:`${to} ступень ждёт оплаты`,
  `${wrong.length?`${wrong.length>1?"Ошибки в вопросах":"Ошибка в вопросе"} ${wrong.join(", ")}. `:""}${open?`Ступень ${nm} открылась — можно продолжать.`:`Чтобы продолжить, приобрети ${ORDA[to]} ступень — ${nm}.`} В колоду добавлен аркан.`,
  [open?["К новой ступени",()=>{panelStage=to;showView("path")}]:["Приобрести ступень",()=>openPay({kind:"stage",n:to},()=>renderAll())],["Открыть колоду",()=>showView("deck")]]);
}
function bindEOpen(ex){const b=$("eOpen");if(b&&ex)b.onclick=()=>openChat(S.id,ex.id,"student")}
async function submitExam(qs,need,ret){
 const err=$("eErr"),ans=qs.map((q,i)=>{const c=document.querySelector(`input[name=q${i}]:checked`);return c?+c.value:null});
 if(ans.some(a=>a===null)){err.textContent="Ответь на все вопросы теста.";err.hidden=false;return}
 const q=$("eQ").value.trim(),desc=$("eDesc").value.trim();
 if(!q||!desc){err.textContent="Добавь вопрос и трактовку расклада: это главная часть Итога.";err.hidden=false;return}
  
 let ok=0,wrong=[];
 if(qs.length){
  const b=$("eSubmit");let r;if(b)b.disabled=true;
  try{r=await quizSubmit(E_stage,ans)}
  catch(e){const m=String(e&&e.message||"");err.textContent=m.startsWith("P1-3: ")?m.slice(6).replace(/^./,c=>c.toUpperCase())+".":"Не удалось проверить тест — проверь связь и попробуй ещё раз.";err.hidden=false;return}
  finally{if(b)b.disabled=false}
  if(r){ok=r.ok;if(!r.pass){err.textContent=`Верных ответов ${r.ok} из ${r.total}. Нужно минимум ${r.need}. Вернись к материалам ступени и попробуй ещё раз.`;err.hidden=false;return}wrong=r.wrong||[]}
  else{  
   ok=ans.filter((a,i)=>a===qs[i][2]).length;
   if(ok<need){qs.forEach((x,i)=>{if(ans[i]!==x[2])$("qq"+i).classList.add("bad")});err.textContent=`Верных ответов ${ok} из ${qs.length}. Нужно минимум ${need}: пересмотри отмеченные вопросы.`;err.hidden=false;return}}
 }
 const score=qs.length?`${ok} из ${qs.length}`:"",cards=$("eCards").value.trim();
  
 let x=ret;const at=nowISO();
  
 if(x&&!examVers(x).length){x.thread.push({from:"student",kind:"exam-v",v:1,t:"Итог · версия 1",at:x.sentAt||x.at,q:x.q,cards:x.cards,desc:x.desc,score:x.score,ans:x.ans||null,img:x.img||null});x.thread.sort((a,b)=>msgT(a).localeCompare(msgT(b)))}
 const prev=examVers(x).slice(-1)[0],n=prev?prev.v+1:1;
 const v={from:"student",kind:"exam-v",v:n,t:`Итог · версия ${n}`,at,mid:newMid(),q,cards,desc,score,ans};
 if(eImg){const pi=prev?verImg(x,prev):null;if(pi&&pi===eImg)v.imgFrom=prev.img?prev.v:prev.imgFrom;else v.img=eImg}  
 dClear(["eQ","eCards","eDesc"]);
 if(x){Object.assign(x,{q,cards,desc,img:null,score,ans,status:"wait",sentAt:at,unreadM:true});x.thread.push(v)}
 else{x={id:newSid(),kind:"exam",stage:E_stage,at,sentAt:at,q,cards,desc,img:null,score,ans,status:"wait",thread:[v],unreadS:false,unreadM:true};spreads.push(x)}
 examSending.set(x.id,at);
 whenSaved(S.id,x,()=>{notify("master",`${S.name} ${ret?"прислала исправленное":"сдала"} Итог ${E_stage} ступени`,{type:"spread",u:S.id,sid:x.id});persist()});  
 persist();openExam(E_stage);
 if(wrong.length)toast(`Тест сдан: ${score}. ${wrong.length>1?"Ошибки в вопросах":"Ошибка в вопросе"} ${wrong.join(", ")}`);
}
 
const ORDG=["","первой","второй","третьей","четвёртой","пятой","шестой","седьмой"],ORDD=["","","ко второй","к третьей","к четвёртой","к пятой","к шестой","к седьмой"];
function stageNote(u,from){
 if(from>=7)return["Итог седьмой ступени засчитан!",{type:"view",v:"path"}];
 const to=from+1,nm=`«${short(ST(to))}»`;
 if(to===7)return canOpen(u,7)?[`Финальный Итог принят, курс завершён! Теперь ты можешь перейти к седьмой ступени — ${nm}`,{type:"stage",n:7,label:"Перейти к ступени"}]
  :["Финальный Итог принят! Седьмая ступень откроется, когда Лена отметит завершение курса",null];
 if(canOpen(u,to))return[`Итог ${ORDG[from]} ступени засчитан! Теперь ты можешь перейти ${ORDD[to]} ступени — ${nm}`,{type:"stage",n:to,label:"Перейти к ступени"}];
 return[`Итог ${ORDG[from]} ступени засчитан! Поздравляем с завершением ${ORDG[from]} ступени. Чтобы продолжить обучение, приобрети следующую ступень — ${nm}`,{type:"buy",n:to,label:"Приобрести ступень"}];
}


function stageToCredit(u,x){const n=Number(x&&x.stage);
 if(!u||!x||x.kind!=="exam"||n!==6)return 0;  
 if((u.passed||[]).includes(6))return 0;
 return paid(u,6)&&tested(u,5)?6:0}
const creditWhy=(u,x)=>{const n=Number(x&&x.stage);return n>=1&&n<=5?`Итог ${n} ступени — прежняя работа: ступени 1–5 теперь закрывает тест`:n!==6?"у Итога нет допустимой ступени":(u.passed||[]).includes(6)?"финальный Итог уже принят":!paid(u,6)?"6 ступень не оплачена":"6 ступень ещё закрыта: не сдан тест 5 ступени"};
function passStage(u,n,note){
 if(!Number.isInteger(n)||n<1||n>6)return;  
 const card=gotOf(u),from=n;if(!Array.isArray(u.passed))u.passed=[];if(!u.passed.includes(from))u.passed.push(from);
 if(from===6)u.done=true;  u.cur.stage=Math.min(7,from+1);u.cur.lesson=1;u.reward={card,stage:u.cur.stage};
 if(note){const [t,go]=stageNote(u,from);notify(u.id,t,go)}
}
$("eBack").onclick=()=>showView("path");

 
function srcOf(i){let base=0;for(let k=1;k<=7;k++){const n=L(k);if(i<base+n)return`Получена: ${k} ступень, «${ST(k).lessons[i-base].title}»`;if(i===base+n)return`Получена за Итог ${k} ступени`;base+=n+1}return""}
function renderDeck(){
 got=gotOf(S);
 $("deck").innerHTML=all.map((c,i)=>{const n=(notes[i]||[]).length;
  return `<button class="card ${i<got?"got":i===got?"next":""}" data-i="${i}" aria-label="${c.t}"><span class="r">${i<got?c.r:""}</span><span>${i<got?c.t:i===got?"следующая":""}${i<got&&n?`<br><span class="cnt">✎ ${n}</span>`:""}</span></button>`}).join("");
 document.querySelectorAll(".card").forEach(b=>b.onclick=()=>openCard(+b.dataset.i));
}
let openI=null,lastFocus=null;
function openCard(i){
 openI=i;lastFocus=document.activeElement;const c=all[i],open=i<got||!!(notes[i]&&notes[i].length);
 $("dCard").classList.toggle("lk",!open);
 $("dR").textContent=open?c.r:"?";$("dName").textContent=open?c.t:"Закрыта";
 $("dTitle").textContent=open?c.t:"Карта ещё закрыта";
 $("dSrc").textContent=open?srcOf(i):i===got?"Откроется после следующей пройденной лекции или Итога":"Откроется, когда ты дойдёшь до неё на пути";
 $("dForm").hidden=!open;renderNotes();$("dlg").hidden=false;
 dRestore(["dText"]);(open?$("dText"):$("dClose")).focus();
}
function renderNotes(){
 const list=notes[openI]||[],ul=$("dNotes");
 if(openI>=got&&!(notes[openI]&&notes[openI].length)){ul.innerHTML="";return}
 ul.innerHTML=list.length?list.map((n,k)=>`<li><time>${esc(n.d)}</time><p></p><button class="del" data-k="${k}">удалить</button></li>`).reverse().join(""):'<li style="border:0;padding:0"><p class="empty">Пока записей нет. Напиши первую: что ты почувствовала, когда увидела эту карту.</p></li>';
 [...ul.querySelectorAll("li")].forEach(li=>{const b=li.querySelector(".del");if(b)li.querySelector("p").textContent=list[+b.dataset.k].t});
 ul.querySelectorAll(".del").forEach(b=>b.onclick=()=>{list.splice(+b.dataset.k,1);notes[openI]=list;persist();renderNotes();renderDeck();toast("Запись удалена")});
}
$("dSave").onclick=()=>{if(!$("v-journal").hidden)setTimeout(renderJournal,0);
 const ta=$("dText"),t=ta.value.trim();
 if(!t){ta.focus();toast("Сначала напиши заметку");return}
 (notes[openI]=notes[openI]||[]).push({d:fmt(nowISO()),t,at:nowISO(),nid:newMid()});dClear(["dText"]);ta.value="";persist();renderNotes();renderDeck();toast("Заметка сохранена");
};
$("dClose").onclick=()=>closeDlg("dlg");
