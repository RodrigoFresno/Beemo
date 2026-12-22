/* Beemo service worker v15 — cache-first, sem competir com o uso.
   Antes (v10-v13): network-first sem cache HTTP para todo JS/CSS/
   HTML — cada abertura buscava ~57 arquivos na rede e gravava no
   cache, competindo com boot/botões no iPhone, e a checagem de
   update a cada volta ao app podia recarregar no meio do uso.
   Agora: tudo que já foi baixado abre do cache, instantâneo e
   offline. Atualização continua confiável porque o nome do cache
   muda a cada versão (este arquivo muda junto): o navegador busca
   o sw.js novo na abertura (updateViaCache:'none' no registro),
   ele instala, apaga o cache velho, assume e a página recarrega
   uma vez já na versão nova.
   - .mp3 (pacote lite): não intercepta, como sempre.
   - chunks de assets (pacote texto): cache-first; só baixam o
     core na abertura e o chunk de cada módulo no primeiro uso. */
'use strict';

var CACHE = 'beemo-v15';

self.addEventListener('install', function (event) {
	self.skipWaiting();
	event.waitUntil(
		caches.open(CACHE).then(function (cache) {
			/* reload: precache nunca vem do cache HTTP velho. */
			return Promise.all(['./', './index.html', './shim.js', './web.css'].map(function (url) {
				return fetch(url, { cache: 'reload' }).then(function (res) {
					if (res && res.ok) { return cache.put(url, res); }
				}).catch(function () { /* precache é best-effort */ });
			}));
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
	if (/\.mp3($|\?)/i.test(url.pathname)) { return; }

	event.respondWith(
		caches.open(CACHE).then(function (cache) {
			return cache.match(req, { ignoreSearch: req.mode === 'navigate' }).then(function (cached) {
				if (cached) { return cached; }
				return fetch(req).then(function (res) {
					if (res && res.ok) {
						var copy = res.clone();
						event.waitUntil(cache.put(req, copy).catch(function () {}));
					}
					return res;
				});
			});
		})
	);
});
