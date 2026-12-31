const CACHE_PREFIX='foozix-live-arte-divino-';
const PREVIOUS_CACHES=new Set([
  'foozix-live-5.0.125-design-directions-zero-opening-20261214-v1',
  'foozix-live-5.0.125-home-recovery-20261217-v1',
  'foozix-live-5.0.125-home-recovery-20261217-v2'
]);
const CACHE=CACHE_PREFIX+'5.0.125-system-final-view-speed-v49';
const SHELL=['./payroll-items.js?v=5.0.125-system.49','./','./index.html','./app.css?v=5.0.125-system.49','./app.js?v=5.0.125-system.49','./direct-batch-review.html?v=5.0.125-system.49','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./assets/brand/arte-divino-approved-transparent.webp','./assets/brand/foozix-f-approved-transparent.webp','./assets/brand/sidebar-circuit-background-approved.png','./assets/brand/sidebar-circuit-background-transparent.png','./assets/brand/opening-screen-circuit-background-approved.webp','./assets/brand/arte-divino-opening-approved.png','./assets/brand/super-foozi-transparent-v2.png','./assets/profiles/khaled.png','./assets/profiles/sherif.png'];
// Finish the update after tabs using the previous shell have closed.
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(url=>new Request(url,{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE&&(key.startsWith(CACHE_PREFIX)||PREVIOUS_CACHES.has(key))).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url),scope=new URL('./',self.location.href);
  if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  if(event.request.mode==='navigate'){
    const root=new URL('./',self.location.href).pathname,isShell=url.pathname===root||url.pathname===root+'index.html';
    // The offline shell stays paired with the assets cached at installation.
    event.respondWith(fetch(new Request(event.request,{cache:'no-store'})).catch(async()=>{
      const cached=isShell?await caches.open(CACHE).then(cache=>cache.match('./index.html')):null;
      return cached||new Response('Connection unavailable. Please retry.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
    }));return;
  }
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request)).then(cached=>cached||fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}return response;
  })));
});
