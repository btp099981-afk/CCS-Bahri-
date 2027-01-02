const CACHE='scoc-bahri-v67';
const CORE=['./','./index.html','./supabase.js','./mini.html','./manifest.webmanifest','./mini.webmanifest','./app-icon.svg','./hero-banner.svg','./qr-card.svg','./offline.js','./bible-offline.js','./member-center.js','./language.js','./premium-mobile.js','./premium-mobile.css','./app-upgrade.js','./content-experience.js','./games.js','./features.js','./extras.js','./v5.js','./v6.js','./hub.js','./about.js','./rooms.js','./reader.js','./play.js','./admin-control.js','./membership.js','./bible-data/svd-01.json','./bible-data/svd-02.json','./bible-data/svd-03.json','./bible-data/svd-04.json','./bible-data/svd-05.json','./bible-data/svd-06.json','./bible-data/svd-07.json','./bible-data/catalog.json','./content/starter-library-ar.json','./content/hymns/my-jesus-i-love-thee.ogg','./content/hymns/be-thou-my-vision.ogg','./content/hymns/abide-with-me.ogg','./content/hymns/praise-my-soul.ogg','./content/hymns/let-saints-sing.ogg','./content/hymns/holy-holy-holy.ogg','./content/hymns/church-organ-postlude.ogg','./content/hymns/christ-arose.ogg','./privacy.html','./delete-account.html','./bible-data/web-01.json','./bible-data/web-02.json','./bible-data/web-03.json','./bible-data/web-04.json','./bible-data/web-05.json','./bible-data/web-06.json','./bible-data/web-07.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('scoc-bahri-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 const url=new URL(e.request.url);
 if(e.request.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/mini.html')){
  e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return response}).catch(()=>caches.match('./index.html'))));return;
 }
 e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return response}).catch(()=>caches.match('./index.html'))));
});
self.addEventListener('sync',e=>{if(e.tag==='scoc-outbox')e.waitUntil(notifyClientsToSync())});
async function notifyClientsToSync(){const clientsList=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const client of clientsList)client.postMessage({type:'SCOC_SYNC_REQUEST'})}
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SCOC_SKIP_WAITING')self.skipWaiting()});