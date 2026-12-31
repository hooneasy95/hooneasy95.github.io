// 공주님 공부방: 인터넷이 되면 새 판을 받고, 안 되면 저장해 둔 앱을 연다. 책과 기록은 여기서 다루지 않는다.
const CACHE='princess-study-1';
const SHELL=['./','index.html','style.css','data.js','art.js','reader.js','app.js','manifest.webmanifest','icons/icon-192.png','icons/apple-touch-icon.png'];
const FIXED=['fonts/jua-korean-400-normal.woff2','fonts/jua-latin-400-normal.woff2','fonts/gowun-dodum-korean-400-normal.woff2','fonts/gowun-dodum-latin-400-normal.woff2','vendor/pdf.min.js','vendor/pdf.worker.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll([...SHELL,...FIXED].map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('princess-study-')&&x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const fixed=FIXED.some(f=>u.pathname.endsWith(f)),key=e.request.mode==='navigate'?'./':e.request;
 e.respondWith((async()=>{const c=await caches.open(CACHE),old=await c.match(key,{ignoreSearch:true});if(fixed&&old)return old;
  const net=fetch(e.request.mode==='navigate'?e.request.url:e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(key,r.clone());return r});
  if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),4000))])})())});
