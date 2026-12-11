{const sc=$("scene").querySelector(".scene");
 sc.insertAdjacentHTML("beforeend",'<button type="button" class="dgo" id="dgo"><i>✦</i>Открыть библиотеку<i>✦</i></button>');
 const T=[["path","Библиотека"],["deck","Практика"],["spreads","Расклады"],["journal","Журнал"]];
 $("scene").querySelector(".scene-tiles").innerHTML=T.map(([v,t],i)=>`<button type="button" class="dtile" data-v="${v}" style="--i:${i};background-image:url(assets/tile${i+1}.webp)"><span>${t}</span></button>`).join("");
 $("scene").addEventListener("click",e=>{const b=e.target.closest(".dtile,.dgo");if(b)showView(b.dataset.v||"path")});
 $("v-home").insertAdjacentHTML("beforeend",'<div class="wrap dm-home" id="dmHome"></div>')}
 
const STOPS=[[9,70],[25,32],[42,66],[59,28],[75,64],[91,30]];
let stopSel=1;
function openWelcome(){$("welT").textContent=D_WELCOME.t;openD("welDlg");mountVideo($("welPlayer"),{title:"",video:D_WELCOME.video,min:1,poster:"demo/assets/video/welcome.webp"});PLAY&&PLAY.toggle&&PLAY.toggle()}
DCLOSE.welDlg=stopVideo;
function renderHome(){
 const at=findLesson(D().last)||[1,1],l=ST(at[0]).lessons[at[1]-1],ri=resumeInfo(l);
 const path="M"+STOPS.map(([x,y])=>[x*10,y*4]).map((p,i,a)=>i?`C${(a[i-1][0]+p[0])/2} ${a[i-1][1]} ${(a[i-1][0]+p[0])/2} ${p[1]} ${p[0]} ${p[1]}`:p.join(" ")).join(" ");
 $("dmHome").innerHTML=`
 <div class="dm-row2"><section id="dmWelcome" class="dm-wel"><button type="button" id="dmWelcomePlay" aria-label="Смотреть приветственное видео"><span class="dmp-big" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z" fill="currentColor"/></svg></span></button><div><h2>${esc(D_WELCOME.t)}</h2><p>${esc(D_WELCOME.sub)}</p></div></section>
 <section id="dmResume" class="tp-cart dm-res"><span class="tp-star" aria-hidden="true">✦</span><span class="dm-resart" style="${artBg(l.art||ST(at[0]).art)}"></span><small>${esc(ST(at[0]).title)}</small><h3>${esc(l.title)}</h3>${isVideo(l)?`<div class="dm-prog"><i style="width:${ri.k}%"></i></div>`:""}<p>${ri.t}</p><button type="button" class="btn" id="dmResumeGo">${ri.go}</button></section></div>
 <section id="dmRoute"><div class="dm-h"><h2>Карта маршрута</h2><p>Рекомендованный маршрут поможет сориентироваться, но следовать ему необязательно.</p></div>
  <div class="dm-map tp-parch"><svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path d="${path}"/></svg>${DB.program.slice(0,6).map((s,i)=>`<button type="button" class="stop" data-s="${s.n}" style="left:${STOPS[i][0]}%;top:${STOPS[i][1]}%"><i style="${artBg(s.art)}"></i><b>${esc(s.title)}</b><small>${esc(s.hint)}</small></button>`).join("")}</div>
  <div id="dmStop" class="dm-stop" aria-live="polite"></div></section>
 <section id="dmFresh"><div class="dm-h"><h2>Новые материалы</h2><button type="button" class="btn ghost sm" id="dmFreshAll">Все материалы</button></div><div class="fresh-grid four">${D_FRESH.slice(0,4).map(freshCard).join("")}</div></section>
 <section id="dmGifts"><div class="dm-h"><h2>Подарки «Нового Солнца»</h2><p>Три лекции приглашённых экспертов уже открыты для тебя.</p></div><div class="dm-gifts">${D_GIFTS.map((g,i)=>`<button type="button" class="gift tp-cart" data-g="${i+1}"><span class="tp-star" aria-hidden="true">✦</span><span class="gf-art" style="${artBg(g.art)}"></span><span class="gf-b"><em>${esc(g.who)}</em><b>${esc(g.t)}</b><small>${esc(g.tease)}</small><span class="fr-m">${minTxt(g.min)} · в подарок</span></span></button>`).join("")}</div></section>`;
 $("dmWelcomePlay").onclick=openWelcome;$("dmResumeGo").onclick=resume;$("dmFreshAll").onclick=()=>{freshKind="all";showView("fresh")};
 bindFresh($("dmFresh"));$("dmGifts").querySelectorAll(".gift").forEach(b=>b.onclick=()=>openLesson(8,+b.dataset.g));
 $("dmRoute").querySelectorAll(".stop").forEach(b=>b.onclick=()=>{stopSel=+b.dataset.s;renderStop()});renderStop()}
function renderStop(){
 const s=ST(stopSel),n=s.lessons.length,pick=[...new Set([0,Math.floor(n/3),Math.floor(n*2/3)])];
 $("dmRoute").querySelectorAll(".stop").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.s===stopSel));
 $("dmStop").innerHTML=`<div><h3>${esc(s.title)}</h3><p>${esc(s.route)}</p><button type="button" class="btn" id="dmStopGo">Открыть раздел</button></div><ul>${pick.map(i=>`<li><button type="button" data-open="${i+1}"><b>${esc(s.lessons[i].title)}</b><small>${lMeta(s.lessons[i])}</small></button></li>`).join("")}</ul>`;
 $("dmStopGo").onclick=()=>{panelStage=stopSel;showView("path");$("panel").scrollIntoView({block:"start"})};
 $("dmStop").querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openLesson(stopSel,+b.dataset.open))}
DVIEW.home=renderHome;
