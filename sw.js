// Offline support for the Hopkins Family app (used when hosted on its own site).
const CACHE='hopkins-v19';
const FILES=["./", "index.html", "data.json", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "favicon.png", "img/courier1856_sealers.jpg", "img/dn1939_roadwork.jpg", "img/et1880_auction.jpg", "img/et1881_gun_accident.jpg", "img/et1958_agnes.jpg", "img/et1964_accident.jpg", "img/et1964_obit.jpg", "img/fs1879_affidavit.jpg", "img/fs1879_docket.jpg", "img/hgs1882_horse.jpg", "img/pc1882_back.jpg", "img/pc1882_front.jpg", "img/tree_poster.jpg", "img/tree_poster_story.jpg"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  // story and tree data and the page itself: try the network first so updates show, fall back to the saved copy offline
  if(u.pathname.endsWith('edits.json')||u.origin===location.origin&&(u.pathname.endsWith('/')||u.pathname.endsWith('.html')||u.pathname.endsWith('data.json')||u.pathname.endsWith('edits.json'))){
    e.respondWith(fetch(r.url,{cache:'no-cache'}).then(res=>{const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return;
  }
  // everything else (images, icons, fonts): saved copy first
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c))}return res})));
});
