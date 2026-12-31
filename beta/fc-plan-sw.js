// 確認版の fc-plan.html だけをオフラインで開けるようにする（スコープは fc-plan.html のみ）。
// 古い確認版が残らないよう network-first。つながらないとき・4秒待っても返らないときだけキャッシュを使う。
const CACHE='beta-fc-plan',PAGE=new URL('./fc-plan.html',self.location).href;
const load=()=>fetch(PAGE,{cache:'no-cache'}).then(async r=>{if(r.ok) await (await caches.open(CACHE)).put(PAGE,r.clone());return r;});
self.addEventListener('install',e=>{e.waitUntil(load());self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||e.request.url.split(/[?#]/)[0]!==PAGE) return;
  const net=load();
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await (await caches.open(CACHE)).match(PAGE);
    if(!old) return net;
    const wait=new Promise(res=>setTimeout(()=>res(old),4000));
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),wait]);
  })());
});
