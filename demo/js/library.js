stateOf=()=>"open";srcOf=i=>D_CARDS[i][1];
const isVideo=l=>!D_KINDS[l.kind]||l.kind==="video"||l.kind==="talk";
const kindTxt=l=>D_KINDS[l.kind]?D_KINDS[l.kind][0]:l.kind==="practice"?"Практика":"Урок";
const lMeta=l=>l.min?`${kindTxt(l)} · ${minTxt(l.min)}`:kindTxt(l);
 
const topicRow=(s,i)=>{const t=s.lessons[i].topic;return t&&(!i||s.lessons[i-1].topic!==t)?`<li class="dm-topic">${esc(t)}</li>`:""};
const topicCls=(s,i)=>s.lessons[i].topic?"dm-sub":i&&s.lessons[i-1].topic?"dm-out":"";
const ORDN=["I","II","III","IV","V","VI"];

renderPath=function(sel){
 $("stages").innerHTML=DB.program.slice(0,7).map(s=>`<button class="stg open${s.n===sel?" sel":""}" type="button" data-s="${s.n}" aria-pressed="${s.n===sel}" style="${artBg(s.art)}"><span class="dnm">${esc(s.title)}</span></button>`).join("");
 $("stages").querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{pickSection(+b.dataset.s);$("panel").scrollIntoView({behavior:"smooth",block:"start"})})};
function pickSection(n){renderPath(n);renderPanel(n)}
 
let fromMap=false;
{const sv=showView;showView=function(v){if(v!=="path"&&v!=="lesson")fromMap=false;sv(v)}}
function toMap(){showView("home");const h=document.querySelector("header.top");scrollTo(0,$("dmRoute").getBoundingClientRect().top+scrollY-(h?h.getBoundingClientRect().height:0)-16)}
renderAll=function(){if(!S)return;got=78;renderHero();pickSection(panelStage&&panelStage<=7?panelStage:1)};
renderPanel=function(n){
 panelStage=n;const s=ST(n),seen=new Set(D().seen),min=s.lessons.reduce((a,l)=>a+(l.min||0),0),pr=s.lessons.filter(l=>l.kind==="practice").length;
 const rows=s.lessons.map((l,i)=>topicRow(s,i)+`<li data-l="${i+1}" tabindex="0" role="button" class="${(seen.has(l.title)?"dm-seen ":"")+topicCls(s,i)}"><span class="n num">${i+1}</span><div><b>${esc(l.title)}</b><span>${lMeta(l)}</span></div>${l.title===D().last?'<div class="chips"><span class="chip now">▸ продолжить</span></div>':n===7?`<div class="chips"><span class="chip g">${l.days<=7?"новое":ago(atDays(-l.days))}</span></div>`:""}</li>`).join("");
 $("panel").innerHTML=`<div class="ph">${fromMap?'<button type="button" class="dm-tomap" id="toMap">← К карте маршрута</button>':""}<div class="lab"><i></i>${n===7?"Свежие публикации":`Раздел ${n} из 6`}</div><h2>${esc(s.title)}</h2><p>${esc(s.about)}</p>
   <div class="meta"><span><b>${s.lessons.length}</b> ${n===7?plural(s.lessons.length,"материал","материала","материалов"):plural(s.lessons.length,"урок","урока","уроков")}</span>${pr?`<span><b>${pr}</b> ${plural(pr,"практика","практики","практик")}</span>`:""}<span><b>${Math.floor(min/60)} ч ${min%60?` ${min%60} мин`:""}</b> видео</span></div></div>
  <ul class="lessons">${rows}</ul>
  <div class="pf"><p class="hint2">${n===7?"Материалы добавляются регулярно, их можно смотреть в любом порядке.":"Открывай уроки в любом порядке и возвращайся к ним, когда нужно."}</p>${n===7?`<button class="btn" id="goFresh" type="button">Открыть витрину материалов</button>`:""}</div>`;
 const go=(li,f)=>{li.onclick=f;li.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();f()}}};
 $("panel").querySelectorAll("[data-l]").forEach(li=>go(li,()=>openLesson(n,+li.dataset.l)));
 const f=$("goFresh");if(f)f.onclick=()=>showView("fresh");const tm=$("toMap");if(tm)tm.onclick=toMap};

 
function resumeInfo(l){
 if(!isVideo(l))return{k:0,go:"Открыть материал",t:kindTxt(l)};
 const p=D().pos[l.title]||0,sec=p*l.min*60;
 return p>=.995?{k:100,go:"Смотреть ещё раз",t:`Просмотрено · ${minTxt(l.min)}`}:sec>=1?{k:p*100,go:"Продолжить просмотр",t:`Остановка на ${tm(sec+.01)} из ${tm(l.min*60)}`}:{k:0,go:"Начать просмотр",t:minTxt(l.min)}}
function resume(){const at=findLesson(D().last)||[1,1];openLesson(at[0],at[1])}
renderStage=function(){if(!S)return;const at=findLesson(D().last)||[1,1],l=ST(at[0]).lessons[at[1]-1];
 $("hEye").textContent="Del’ Sol’ Tarot";$("hHi").textContent=`${S.name}, что изучаем сегодня?`;$("hSub").textContent=l.title.length>24?`«${l.title}»`:`Последний урок: «${l.title}»`;
 $("hProgTxt").textContent=`${DB.program.slice(0,6).reduce((a,s)=>a+s.lessons.length,0)} уроков · 78 карт · все разделы открыты`;
 $("stGo").innerHTML=`<i>✦</i>${resumeInfo(l).go}<i>✦</i>`;
 const nn=D().lnotes.length;$("qJour").textContent=`${nn} ${plural(nn,"заметка","заметки","заметок")} к лекциям`;
 $("qItog").textContent=`найдено ${D().msg.found.length} из ${D_MESSAGE.fragments.length} осколков`};
$("stGo").onclick=resume;
document.querySelector('.qc[data-q="secrets"]').onclick=()=>showView("secrets");

 
const schemeHTML=a=>`<div class="dm-scheme" style="--c:${Math.max(...a.map(x=>x[0]))}">${a.map(([c,r,t],i)=>`<div style="grid-column:${c};grid-row:${r}"><i>${i+1}</i><span>${esc(t)}</span></div>`).join("")}</div>`;
const stepsHTML=a=>`<ol class="dm-steps">${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>`;
notesHTML=function(l){
 const fi=D_MESSAGE.fragments.findIndex(f=>f.at===l.id),has=D().msg.found.includes(fi);
 const body=l.notes&&l.notes.trim()?l.notes.trim().split(/\n\s*\n/).map(p=>`<p>${esc(p).replace(/\n/g,"<br>")}</p>`).join("")
  :`<p class="key">${esc(l.lead)}</p>${l.scheme?"<h3>Схема</h3>"+schemeHTML(l.scheme):""}${l.steps?"<h3>Шаги</h3>"+stepsHTML(l.steps):""}<h3>${l.kind==="message"?"Подсказки":"Главное"}</h3><ul>${l.p.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;
 return body+(fi<0?"":has?`<p class="dm-found">✦ Осколок ${ORDN[fi]} уже в твоём послании. <button type="button" class="link" id="toSec">Открыть послание</button></p>`:`<button type="button" class="dm-sigil" data-f="${fi}" aria-label="Странный знак на странице"><svg viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="30" cy="30" r="11"/><path d="M30 3v12M30 45v12M3 30h12M45 30h12M11 11l8.5 8.5M40.5 40.5 49 49M49 11l-8.5 8.5M19.5 40.5 11 49"/><path d="M22 30q8-8 16 0-8 8-16 0z"/><circle cx="30" cy="30" r="2.2" fill="currentColor"/></g></svg></button>`)};
openLesson=function(sn,li){
 const s=ST(sn),l=s&&s.lessons[li-1];if(!l)return;
 L_stage=sn;L_idx=li;const n=s.lessons.length,gift=sn===8,v=isVideo(l);
 D().last=l.title;if(!D().seen.includes(l.title))D().seen.push(l.title);persist();
 $("lCrumb").textContent=gift?`${l.who} · лекция в подарок`:sn===7?`Новые материалы · ${kindTxt(l)}`:`${s.title} · урок ${li} из ${n}`;
 $("lTitle").textContent=l.title;$("lTitle").classList.toggle("long",l.title.length>60);$("lBack").textContent=gift?"← Главная":sn===7?"← Новые материалы":"← Библиотека";
 $("lBack").onclick=()=>{if(sn<7)panelStage=sn;showView(gift?"home":sn===7?"fresh":"path")};
 $("player").hidden=!v;let ban=$("lBanner");if(!ban){ban=document.createElement("div");ban.id="lBanner";$("player").after(ban)}ban.className="dm-banner";ban.hidden=v;ban.style.cssText=v?"":artBg(l.art);
 $("lNotes").innerHTML=notesHTML(l);
 $("lTask").innerHTML=`<h3>Практика</h3><p>${esc(l.do)}</p><p class="hint2">Выполнять практику необязательно, но с ней материал быстрее становится твоим.</p><div class="drow"><button class="btn" id="taskJ" type="button">Записать расклад</button><button class="btn ghost" id="taskD" type="button">Открыть колоду</button></div>`;
 $("taskJ").onclick=()=>openForm(null,{q:`Практика: ${l.title}`});$("taskD").onclick=()=>showView("deck");
 const sg=$("lNotes").querySelector(".dm-sigil");if(sg)sg.onclick=()=>openFrag(+sg.dataset.f);const ts=$("toSec");if(ts)ts.onclick=()=>showView("secrets");
 setLSeg("n");dockLesson(l.id);
 $("lStage").textContent=gift?"Подарок «Нового Солнца»":s.title;
 $("lList").innerHTML=s.lessons.map((x,i)=>topicRow(s,i)+`<li class="${(i+1===li?"on ":"")+topicCls(s,i)}"><button type="button" data-i="${i+1}"><span class="n num">${i+1}</span>${esc(x.title)}</button></li>`).join("");
 $("lList").querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>openLesson(sn,+b.dataset.i));
 const prev=li>1?[sn,li-1]:sn>1&&sn<8?[sn-1,L(sn-1)]:null,next=li<n?[sn,li+1]:sn<7?[sn+1,1]:null;
 $("lDone").innerHTML=`${gift?`<p class="dm-giftnote">Лекция приглашённого специалиста — подарок участникам «Нового Солнца».</p>`:""}${next?`<button class="btn" id="lNext" type="button">${li<n?(sn===7?"Следующий материал":gift?"Следующая лекция":"Следующий урок"):"Следующий раздел"} →</button>`:""}${prev?`<button class="btn ghost" id="lPrev" type="button">← ${sn===7?"Предыдущий материал":gift?"Предыдущая лекция":"Предыдущий урок"}</button>`:""}`;
 if(next)$("lNext").onclick=()=>openLesson(...next);if(prev)$("lPrev").onclick=()=>openLesson(...prev);
 showView("lesson");
 if(v)mountVideo($("player"),{title:l.title.length>60?"":l.title,video:l.video,min:l.min,key:l.title});else stopVideo();
 const on=$("lList").querySelector(".on"),box=$("lList");if(on)box.scrollTop=on.offsetTop-box.offsetTop-60};
setLSeg=function(t){document.querySelectorAll("#lSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===t));$("lNotes").hidden=t!=="n";$("lTask").hidden=t!=="t"};

 
let freshKind="all";
const freshCard=(m,i)=>`<button type="button" class="fresh tp-cart" data-i="${i+1}"><span class="fr-art" style="${artBg(m.art)}"><em>${esc(D_KINDS[m.kind][0])}</em></span><span class="fr-b"><b>${esc(m.t)}</b><small>${esc(m.lead)}</small><span class="fr-m">${m.min?minTxt(m.min)+" · ":""}${ago(atDays(-m.days))}</span></span></button>`;
const bindFresh=box=>box.querySelectorAll(".fresh").forEach(b=>b.onclick=()=>openLesson(7,+b.dataset.i));
function renderFresh(){
 const ks=["all",...Object.keys(D_KINDS)];
 $("freshKinds").innerHTML=ks.map(k=>`<button type="button" class="cat ${k===freshKind?"on":""}" data-k="${k}" aria-pressed="${k===freshKind}">${k==="all"?"Все":D_KINDS[k][1]}</button>`).join("");
 $("freshKinds").querySelectorAll("button").forEach(b=>b.onclick=()=>{freshKind=b.dataset.k;renderFresh()});
 $("freshGrid").innerHTML=D_FRESH.map((m,i)=>freshKind==="all"||m.kind===freshKind?freshCard(m,i):"").join("");bindFresh($("freshGrid"))}
DVIEW.fresh=renderFresh;
