// Velotec: atualização da interface PWA. Não armazena respostas do Firebase.
'use strict';
const CACHE='velotec-shell-v3-20261227';
const APP=new URL('./index.html',self.registration.scope).href;
const STATIC=['manifest.webmanifest','icon-192.png','icon-512.png'].map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);try{await cache.add(new Request(APP,{cache:'reload'}))}catch{}await self.skipWaiting()})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('velotec-shell-v3-')&&name!==CACHE)await caches.delete(name);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'&&(url.pathname===new URL(APP).pathname||url.pathname===new URL('./',self.registration.scope).pathname)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const res=await fetch(req,{cache:'no-store'});if(res.ok)await cache.put(APP,res.clone());return res}catch{return await cache.match(APP)||new Response('Sem conexão. Conecte-se à internet para abrir o Velotec.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})());return;
 }
 if(STATIC.includes(url.href))event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res}catch{return await cache.match(req)||new Response('',{status:503})}})());
});
