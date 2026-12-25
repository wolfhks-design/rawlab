// يحفظ كل ملفات التطبيق داخل الجهاز عشان يشتغل بدون إنترنت
// غيّر رقم الإصدار مع كل تحديث
const VERSION='1.6.0';
const V='rawlab-'+VERSION;
const FILES=['./','index.html','i18n.js','i18n-dict.js','manifest.json','lib/index.js','lib/worker.js','lib/libraw.wasm',
 'lib/ort/ort.wasm.min.js','lib/ort/ort-wasm-simd-threaded.mjs','lib/ort/ort-wasm-simd-threaded.wasm','models/u2netp.js',
 'icons/icon-180.png','icons/icon-192.png','icons/icon-512.png',
 ...['arabic','latin'].flatMap(s=>[400,600,700].map(w=>`fonts/ibm-plex-sans-arabic-${s}-${w}-normal.woff2`))];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();if(e.data==='version')e.source.postMessage({version:VERSION})});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const c=res.clone();caches.open(V).then(x=>x.put(e.request,c))}return res})))});
