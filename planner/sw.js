// 로또 플래너: 앱 화면을 기기에 저장해 두고, 데이터는 항상 서버에서 받아요.
const CACHE='lotto-planner-13-24-0';
const SHELL=['./','./index.html','./diary.html','./diary/face.png','./diary/cheer.png','./manifest.webmanifest','./icons/icon-192.png','./icons/apple-touch-icon.png','./fonts/PretendardVariable.woff2','./vendor/gn-report.js','./vendor/doc-viz.js','./vendor/gn250205.hwpx','./vendor/gn-slogan.png','./fonts/doc-body.woff2','./fonts/doc-body-l.woff2','./fonts/doc-head.woff2','./fonts/doc-head-l.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // 서버(Supabase) 요청은 건드리지 않음
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});

/* 아침 브리핑·저녁 미리 알림 */
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}e.waitUntil(self.registration.showNotification(d.title||'로또 플래너',{body:d.body||'',tag:d.tag||'lotto',icon:'./icons/icon-192.png',badge:'./icons/icon-192.png',lang:'ko'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(x=>x.url.includes('/planner/')&&'focus'in x);return c?c.focus():clients.openWindow('./#home')}))});
