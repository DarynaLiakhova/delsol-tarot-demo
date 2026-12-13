const chatDraftNow=()=>{const t=$("cTxt");if(t&&chatS&&!$("vdlg").hidden){clearTimeout(dT.cTxt);dSet(dKey("cTxt"),t.value)}};
 
document.addEventListener("DOMContentLoaded",()=>{const cd=closeDlg;closeDlg=function(id){if(id==="vdlg")chatDraftNow();return cd.apply(this,arguments)}});
document.addEventListener("visibilitychange",()=>{if(document.hidden)chatDraftNow()});addEventListener("pagehide",chatDraftNow);



const VID_EXT=/\.(mp4|mov|m4v|webm|3gp)$/i,VID_TYPE={mov:"video/quicktime",m4v:"video/x-m4v",webm:"video/webm","3gp":"video/3gpp"},VID_BUDGET=200*1024*1024;
const VIDN="Не получилось сохранить видео в этом браузере. Попробуй другой браузер или выйди из режима инкогнито";
let vdb=null;
function vDB(){return vdb||(vdb=new Promise((ok,no)=>{let r;try{r=indexedDB.open("dm-chat-video",1)}catch(e){no(e);return}
 r.onupgradeneeded=()=>r.result.createObjectStore("v");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}).catch(e=>{vdb=null;throw e}))}
const vReq=(mode,fn)=>vDB().then(db=>new Promise((ok,no)=>{const tx=db.transaction("v",mode),q=fn(tx.objectStore("v"));let out;if(q)q.onsuccess=()=>{out=q.result};tx.oncomplete=()=>ok(out);tx.onerror=tx.onabort=()=>no(tx.error||q&&q.error)}));
 
const vAll=()=>{const L=[];((S&&S.spreads)||[]).forEach(x=>(x.thread||[]).forEach(m=>{if(!m.del)(m.vids||[]).forEach(v=>{if(v&&v.local)L.push(v)})}));return L};
uploadVid=async function(f){
 const ext=(f.name.split(".").pop()||"").toLowerCase(),type=f.type||VID_TYPE[ext]||"video/mp4";
 if(vAll().reduce((n,v)=>n+(v.idb&&!v.gone?v.size||0:0),0)+f.size>VID_BUDGET)throw{msg:"В демоверсии видео в переписке уже занимают 200 МБ. Удали старое видео или отправь покороче"};
 const key="v"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 try{await vReq("readwrite",s=>{s.put(new Blob([f],{type}),key)})}
 catch(e){throw{msg:e&&e.name==="QuotaExceededError"?"Не хватает места в браузере, чтобы сохранить видео. Удали старые видео из переписки или выбери файл поменьше":VIDN}}
 return {local:true,idb:key,src:URL.createObjectURL(f),type,size:f.size}};
 
document.addEventListener("DOMContentLoaded",()=>{const L=vAll();if(!L.length&&!window.indexedDB)return;
 L.forEach(v=>{if(!v.idb){v.gone=true;v.src=null}else v.src=null});
 const done=()=>{persist();if(chatS&&!$("vdlg").hidden)renderChat()};
 vReq("readonly",s=>s.getAllKeys()).then(keys=>{const have=new Set(keys||[]),want=new Set(L.map(v=>v.idb).filter(Boolean));
  return Promise.all(L.filter(v=>v.idb).map(v=>have.has(v.idb)?vReq("readonly",s=>s.get(v.idb)).then(b=>{if(b)v.src=URL.createObjectURL(b);else v.gone=true}):(v.gone=true)))
   .then(()=>Promise.all([...have].filter(k=>!want.has(k)).map(k=>vReq("readwrite",s=>{s.delete(k)}))))}).catch(()=>{L.forEach(v=>{if(!v.src)v.gone=true})}).then(done)});
