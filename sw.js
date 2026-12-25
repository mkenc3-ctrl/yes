// 새 판을 먼저 받고, 인터넷이 없으면 저장해 둔 판으로 엶
var C='karaoke-v2',F=['./','stage3d.mjs','vendor/three.module.js','manifest.webmanifest','icons/icon-192.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('karaoke-')===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(/\/vendor\//.test(u.pathname)){e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request)}));return}
  e.respondWith(fetch(e.request).then(function(r){if(r.ok){var k=r.clone();caches.open(C).then(function(c){c.put(e.request.mode==='navigate'?'./':e.request,k)})}return r}).catch(function(){return caches.match(e.request.mode==='navigate'?'./':e.request)}))});
