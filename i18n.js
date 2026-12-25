/* Falcon Raw: interface translation.
   The app is written in Arabic. In another language, every Arabic text the page shows
   (text, title, placeholder, aria-label, alt) is replaced from I18N_DICT. Numbers, Latin
   words and «quoted» parts become {0},{1}… so one entry covers every value. */
(function(){
const LANGS=['ar','en','es','fr','de'],AR=/[\u0600-\u06FF]/,COL={en:0,es:1,fr:2,de:3};
function pick(){let l=null;try{l=localStorage.getItem('falcon:lang')}catch{}
 if(LANGS.includes(l))return l;
 // people who already used the app (Arabic) keep Arabic
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(rawlab|falcon):/.test(k))return'ar'}}catch{}
 const n=(navigator.languages||[navigator.language||'en']).map(x=>String(x).slice(0,2).toLowerCase());for(const x of n)if(LANGS.includes(x))return x;return'en'}
const LANG=pick();self.LANG=LANG;
const QUOTE={en:['“','”'],es:['«','»'],fr:['« ',' »'],de:['„','“']};
function nz(t){const vals=[];
 let k=t.replace(/«([^»]*)»/g,(m,a)=>{vals.push({q:a});return'«\uE000'+String.fromCharCode(0xE100+vals.length-1)+'»'})
  .replace(/[A-Za-z0-9\u0660-\u0669][A-Za-z0-9\u0660-\u0669_.\-\/×:+%°']*/g,m=>(vals.push(m),'{'+(vals.length-1)+'}'))
  .replace(/\uE000([\uE100-\uE1FF])/g,(m,c)=>'{'+(c.charCodeAt(0)-0xE100)+'}');
 const lead=(k.match(/^[\s·]*/)||[''])[0],trail=(k.match(/[\s·]*$/)||[''])[0];k=k.slice(lead.length,k.length-trail.length);
 return{key:k.replace(/\s+/g,' '),vals,lead,trail}}
self.I18N_NZ=nz;
const D=self.I18N_DICT||{},miss=self.I18N_MISS=new Set();
function look(t){const {key,vals,lead,trail}=nz(t),e=D[key];if(!e){miss.add(key);return null}
 const q=QUOTE[LANG]||['"','"'];
 return lead+e[COL[LANG]].replace(/«\{(\d+)\}»/g,(m,i)=>q[0]+'{'+i+'}'+q[1]).replace(/\{(\d+)\}/g,(m,i)=>{const v=vals[+i];return v==null?'':typeof v==='object'?tr(v.q):v})+trail}
function tr(t){if(LANG==='ar'||!t||!AR.test(t))return t;let r=look(t);if(r!=null)return r;
 const parts=t.split(/(\s·\s|\n)/);if(parts.length>1){return parts.map(x=>AR.test(x)?(look(x)??x):x).join('')}return t}
self.T=tr;
if(LANG==='ar')return;
document.documentElement.lang=LANG;document.documentElement.dir='ltr';
const ATTR=['title','placeholder','aria-label','alt'];
function doEl(el){for(const a of ATTR){const v=el.getAttribute&&el.getAttribute(a);if(v&&AR.test(v)){const n=tr(v);if(n!==v)el.setAttribute(a,n)}}}
function walk(root){if(root.nodeType===3){const v=root.nodeValue;if(AR.test(v)){const n=tr(v);if(n!==v)root.nodeValue=n}return}
 if(root.nodeType!==1&&root.nodeType!==11)return;if(root.nodeType===1){if(/^(SCRIPT|STYLE|TEXTAREA)$/.test(root.tagName))return;doEl(root)}
 const w=document.createTreeWalker(root,5,{acceptNode:n=>n.nodeType===1?(/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)?2:1):1});let n;
 while(n=w.nextNode()){if(n.nodeType===1)doEl(n);else if(AR.test(n.nodeValue)){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}}}
function start(){walk(document.body);document.title=tr(document.title);
 new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')walk(m.target);else if(m.type==='attributes')doEl(m.target);else m.addedNodes.forEach(walk)}})
  .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
