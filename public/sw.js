// Service worker ของห้องลูกเสือ: รับแจ้งเตือน (Web Push) และเปิดหน้าที่เกี่ยวข้องเมื่อกดแจ้งเตือน
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'ห้องลูกเสือ',{body:d.body||'',icon:'/assets/icon-192.png',badge:'/assets/icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,lang:'th',data:{url:d.url||'/'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'/',self.location.origin).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(w=>w.url.startsWith(self.location.origin));
    if(c){return(c.navigate?c.navigate(url).catch(()=>c):Promise.resolve(c)).then(w=>(w||c).focus())}return self.clients.openWindow(url)}))});
