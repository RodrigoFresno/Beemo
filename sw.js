/* Beemo service worker — cache versionado, nunca trava versão velha.
   - index/navegação: stale-while-revalidate (serve o cache e atualiza
     em segundo plano; a próxima abertura já pega a versão nova).
   - .mp3: IGNORADO de propósito (não intercepta) — são centenas de
     arquivos de áudio embutidos nos assets-*.js; os chunks de inglês
     (assets-en-*.js) ficam FORA do precache e só baixam no primeiro
     desligamento da dublagem (Select) — depois o fetch handler
     abaixo os guarda no cache runtime. Cachear
     tudo estouraria a cota e atrasaria o primeiro uso.
   - resto (JS/CSS/PNG/JPG/fontes): cache-first com revalidação em
     segundo plano, para abrir rápido e offline depois da 1ª visita.
   Trocar a versão abaixo limpa os caches antigos na ativação. */
'use strict';

var CACHE = 'beemo-v8';

self.addEventListener('install', function (event) {
	self.skipWaiting();
	event.waitUntil(
		caches.open(CACHE).then(function (cache) {
			return cache.addAll([
				'./',
				'./index.html',
				'./shim.js',
				'./web.css',
				'./assets-resolver.js',
				'./icon.png',
				'./apple-touch-icon.png',
				'./assets-0.js',
				'./assets-1.js',
				'./assets-2.js',
				'./assets-3.js',
				'./assets-4.js',
				'./assets-5.js',
				'./assets-6.js',
				'./assets-7.js',
				'./assets-8.js',
				'./assets-9.js',
				'./assets-10.js',
				'./assets-11.js',
				'./assets-12.js'
			]).catch(function () { /* precache é best-effort */ });
		})
	);
});

self.addEventListener('activate', function (event) {
	event.waitUntil(
		caches.keys().then(function (keys) {
			return Promise.all(keys.map(function (key) {
				return key === CACHE ? null : caches.delete(key);
			}));
		}).then(function () { return self.clients.claim(); })
	);
});

self.addEventListener('fetch', function (event) {
	var req = event.request;
	if (req.method !== 'GET') { return; }

	var url;
	try { url = new URL(req.url); } catch (e) { return; }
	if (url.origin !== self.location.origin) { return; }

	/* Áudio: nunca interceptar. */
	if (/\.mp3($|\?)/i.test(url.pathname)) { return; }

	var isIndex = req.mode === 'navigate' ||
		/\/(index\.html)?$/.test(url.pathname);

	event.respondWith(
		caches.open(CACHE).then(function (cache) {
			return cache.match(req, { ignoreSearch: isIndex }).then(function (cached) {
				var network = fetch(req).then(function (res) {
					if (res && res.ok) {
						cache.put(req, res.clone());
					}
					return res;
				}).catch(function () { return cached; });

				/* stale-while-revalidate para tudo (index incluído):
				   responde já do cache e atualiza em segundo plano,
				   então nenhuma versão fica travada. */
				event.waitUntil(network.catch(function () {}));
				return cached || network;
			});
		})
	);
});
