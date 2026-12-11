const msgTo=(status,text)=>{const m=D().msg;m.status=status;if(text&&!m.text.trim())m.text=text;m.found=status==="draft"?m.found:FR.map((_,i)=>i);if(status!=="ok"){D().reward=null;D().casket=false}showView("secrets")};
const rewardTo=(r,c)=>{msgTo("ok",D_MESSAGE.answer);D().reward=r;D().casket=!!c};
const refillSolar=()=>{const s=D().solar;if(s.bal<1500){const n=1500-s.bal;s.bal=1500;s.log.push({at:nowISO(),n,t:"Новые подписчики по твоему промокоду"})}};
const STATES=[["Подписка и солары",[["sub-active","Активная подписка",()=>{if(D().sub.till<addDays(1))D().sub.till=addDays(18);openCab("sub")}],["sub-pays","История оплат",()=>{openCab("sub");$("subPays").scrollIntoView({block:"center"})}],["solar","Наличие соларов",()=>{refillSolar();openCab("solar")}],["renew-solar","Солары при продлении",()=>{refillSolar();openCab("sub");openRenew(true)}]]],
 ["Послание",[["msg-draft","Черновик",()=>msgTo("draft")],["msg-sent","Отправлено на проверку",()=>msgTo("sent",D_MESSAGE.answer)],["msg-clarify","Необходимо уточнение",()=>{D().msg.remark=D_MESSAGE.clarify;msgTo("clarify","Солнце открывает дверь")}],["msg-ok","Подтверждено",()=>msgTo("ok",D_MESSAGE.answer)]]],
 ["Награда и шкатулка",[["reward-choose","Выбор награды",()=>{rewardTo(null);showView("secrets");$("rewards").scrollIntoView({block:"center"})}],["reward-got","Полученная награда",()=>{rewardTo(D().reward||"big");showView("secrets");$("rewards").scrollIntoView({block:"center"})}],["casket-closed","Закрытая шкатулка",()=>{rewardTo("casket");showView("casket")}],["casket-open","Открытая шкатулка",()=>{rewardTo("casket",true);showView("casket")}]]],
 ["Заметки",[["notes-lesson","Заметки в лекции",()=>{const a=lessonById("s6.1");openLesson(a.s,a.i);dockOpen()}],["notes-journal","Конспекты лекций в журнале",()=>openJour("lec")]]],
 ["Личное сопровождение",[["care","Активное сопровождение",()=>openCab("care")],["chat","Переписка с Леной",()=>{const x=alive(S.spreads).filter(s=>s.thread.length).sort((a,b)=>b.thread.length-a.thread.length)[0];showView("spreads");if(x)openChat(S.id,x.id,"student")}],["lena-reply","Лена ответила на расклад",lenaReply]]]];
function lenaReply(){const x=alive(S.spreads).filter(s=>s.sentAt).sort((a,b)=>(b.status==="wait")-(a.status==="wait")||b.sentAt.localeCompare(a.sentAt))[0];if(!x)return;
 const R=D_PERSON().replies,n=x.thread.filter(m=>m.from==="master").length;x.thread.push({from:"master",t:R[n%R.length],at:nowISO(),mid:newMid()});x.status="done";x.unreadM=false;
 notify(S.id,`Лена ответила на ${x.kind==="question"?"вопрос":"расклад"} «${x.q}»`,{type:"spread",u:S.id,sid:x.id});persist();showView("spreads");openChat(S.id,x.id,"student")}
function panelClose(){const p=$("demoPanel");if(p)p.remove()}
function panelOpen(){const p=document.createElement("div");p.id="demoPanel";
 p.innerHTML=STATES.map(([h,l])=>`<b>${h}</b>${l.map(([k,t])=>`<button type="button" data-st="${k}">${t}</button>`).join("")}`).join("")+'<b>Всё сразу</b><button type="button" class="rs" id="demoReset">Вернуть в исходное состояние</button>';
 document.body.appendChild(p);$("demoReset").onclick=demoReset;
 p.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{document.querySelectorAll(".dlg").forEach(d=>{if(!d.hidden)DDLG.includes(d.id)?closeD(d.id):closeDlg(d.id)});STATES.flatMap(x=>x[1]).find(x=>x[0]===b.dataset.st)[2]();persist()})}
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&$("demoPanel")){panelClose();e.stopImmediatePropagation();return}
 if(!(e.ctrlKey&&e.shiftKey))return;
 if(e.code==="KeyD"){e.preventDefault();$("demoPanel")?panelClose():panelOpen()}
 else if(e.code==="Digit0"){e.preventDefault();demoReset()}},true);
