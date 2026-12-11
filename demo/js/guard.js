const demoBox=(kind,P="delsol-demo:")=>({getItem:k=>window[kind].getItem(P+k),setItem:(k,v)=>window[kind].setItem(P+k,v),removeItem:k=>window[kind].removeItem(P+k),
 clear:()=>Object.keys(window[kind]).filter(k=>k.startsWith(P)).forEach(k=>window[kind].removeItem(k))});
window.demoStore=demoBox("localStorage");window.demoSession=demoBox("sessionStorage");
 
window.__NO_SB=true;window.__PAL2=true;
const SB_URL="",SB_KEY="";
 
["SpeechRecognition","webkitSpeechRecognition"].forEach(k=>Object.defineProperty(window,k,{value:undefined,configurable:true,writable:true}));
document.documentElement.classList.add("dm");
