/* Beemo v15 — resolvedor de assets embutidos, sob demanda.
   O pacote texto (GitHub) nao tem arquivos binarios: PNG/JPG/GIF/
   MP3/TTF vivem em base64 nos assets-<modulo>-N.js. Ate a v13 os
   13 chunks (42MB) carregavam todos na abertura: parse de tudo,
   heap de 104MB e travamento no iPhone. Agora so o core (fontes,
   css/images, faces, ui/intro/reactions) entra no index.html; o
   chunk de cada modulo baixa no primeiro uso (som, imagem ou
   entrada no modulo) e o base64 e liberado apos decodificar.
   Traduz img/audio src, background CSS, @font-face, fetch/XHR e
   downloads para blob: URLs, como antes. */
(function () {
	'use strict';
	var ASSETS = window.__BEEMO_ASSETS__ || (window.__BEEMO_ASSETS__ = {});
	var MANIFEST = window.__BEEMO_MANIFEST__ || {};
	var MIME = {
		png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
		gif: 'image/gif', mp3: 'audio/mpeg', ttf: 'font/ttf'
	};
	var KEY2CHUNK = {};
	Object.keys(MANIFEST).forEach(function (chunk) {
		MANIFEST[chunk].forEach(function (key) { KEY2CHUNK[key] = chunk; });
	});
	var blobCache = {};
	var urlCache = {};
	var chunkPromises = {};
	var pendingSrc = []; /* {el, value} esperando o chunk chegar */

	function extOf(path) {
		var m = /\.([a-z0-9]+)$/i.exec(path || '');
		return m ? m[1].toLowerCase() : '';
	}
	function resolveRel(baseDir, rel) {
		var parts = (baseDir ? baseDir.split('/') : []).filter(Boolean);
		rel.split('/').forEach(function (seg) {
			if (!seg || seg === '.') { return; }
			if (seg === '..') { parts.pop(); } else { parts.push(seg); }
		});
		return parts.join('/');
	}
	/* Normaliza o caminho pedido para a chave do asset, ou null. */
	function keyFor(path, baseDir) {
		if (!path || typeof path !== 'string') { return null; }
		if (/^(data:|blob:|javascript:|#)/i.test(path)) { return null; }
		var p = path.split('#')[0].split('?')[0];
		try { p = decodeURIComponent(p); } catch (e) {}
		if (/^https?:\/\//i.test(p)) {
			try { p = new URL(p).pathname; } catch (e) { return null; }
			p = p.replace(/^\//, '');
			while (p) {
				if (KEY2CHUNK[p]) { return p; }
				var i = p.indexOf('/');
				if (i < 0) { return null; }
				p = p.slice(i + 1);
			}
			return null;
		}
		p = p.replace(/^\//, '');
		var candidates = [resolveRel(baseDir || '', p),
			p.replace(/^(\.\.\/|\.\/)+/, '')];
		for (var j = 0; j < candidates.length; j++) {
			if (KEY2CHUNK[candidates[j]]) { return candidates[j]; }
		}
		return null;
	}

	function blobFor(key) {
		if (blobCache[key]) { return blobCache[key]; }
		var b64 = ASSETS[key];
		if (!b64) { return null; }
		var bin = atob(b64);
		var bytes = new Uint8Array(bin.length);
		for (var i = 0; i < bin.length; i++) { bytes[i] = bin.charCodeAt(i); }
		var blob = new Blob([bytes], { type: MIME[extOf(key)] || 'application/octet-stream' });
		blobCache[key] = blob;
		/* v14: libera a string base64 — o blob ja guarda os bytes.
		   Segurar os dois era metade do heap. */
		delete ASSETS[key];
		return blob;
	}
	function urlForKey(key) {
		if (!urlCache[key]) {
			var blob = blobFor(key);
			if (!blob) { return null; }
			urlCache[key] = URL.createObjectURL(blob);
		}
		return urlCache[key];
	}
	/* URL pronta agora, ou null (e dispara o download do chunk). */
	function urlFor(path, baseDir) {
		var key = keyFor(path, baseDir);
		if (!key) { return null; }
		var u = urlForKey(key);
		if (!u) { ensureChunk(KEY2CHUNK[key]); }
		return u;
	}

	function ensureChunk(chunk) {
		if (!chunk) { return Promise.resolve(); }
		if (chunkPromises[chunk]) { return chunkPromises[chunk]; }
		/* chunk do core ja veio no index.html */
		var keys = MANIFEST[chunk] || [];
		if (keys.length && (ASSETS[keys[0]] || blobCache[keys[0]])) {
			chunkPromises[chunk] = Promise.resolve();
			return chunkPromises[chunk];
		}
		chunkPromises[chunk] = new Promise(function (resolve, reject) {
			var script = document.createElement('script');
			script.src = chunk;
			script.onload = function () {
				afterChunkLoad();
				resolve();
			};
			script.onerror = function () {
				chunkPromises[chunk] = null; /* tenta de novo depois */
				reject(new Error(chunk));
			};
			document.head.appendChild(script);
		});
		return chunkPromises[chunk];
	}
	function afterChunkLoad() {
		retryPendingRules();
		scanStyles(document);
		flushPendingSrc();
	}
	function flushPendingSrc() {
		for (var i = pendingSrc.length - 1; i >= 0; i--) {
			var item = pendingSrc[i];
			var u = urlForKey(item.key);
			if (u) {
				pendingSrc.splice(i, 1);
				item.apply(u);
			}
		}
	}

	/* Shim: espera o asset existir antes de criar o <audio>. */
	window.BeemoEnsureAsset = function (path) {
		var key = keyFor(path);
		if (!key || ASSETS[key] || blobCache[key]) {
			return Promise.resolve();
		}
		return ensureChunk(KEY2CHUNK[key]);
	};
	/* Entrada em modulo (preloadSet): baixa os chunks dele em
	   sequencia, sem travar a tela — imagens/CSS chegam junto. */
	var SET_GROUPS = {
		camera: 'camera', wallpaper: 'wallpaper', parade: 'parade',
		soundboard: 'soundboard', music_open: 'musicopen',
		/* v15: sets antigos da Musica nao baixam mais tudo --
		   notas/loops sao por banco, sob demanda via ensureAsset. */
		music_all: 'musicopen', music_loops: 'musicopen',
		alarms: 'alarms', ringtones: 'ringtones',
		helpmenu: 'help', instructions: 'help', kompy: 'kompy',
		football: 'football', football_match: 'football'
	};
	window.BeemoEnsureGroup = function (setName) {
		var group = SET_GROUPS[setName];
		if (!group && /^sb_/.test(setName || '')) { group = 'soundboard'; }
		if (!group) { return Promise.resolve(); }
		var chunks = Object.keys(MANIFEST).filter(function (c) {
			return c.indexOf('assets-' + group + '-') === 0;
		}).sort();
		var chain = Promise.resolve();
		chunks.forEach(function (chunk) {
			chain = chain.then(function () {
				return ensureChunk(chunk).catch(function () {});
			});
		});
		return chain;
	};
	window.BeemoAssetKey = keyFor;
	window.BeemoAssetBlob = function (path, baseDir) {
		var key = keyFor(path, baseDir);
		return key ? blobFor(key) : null;
	};
	window.BeemoAssetURL = urlFor;

	/* ---- img/audio/source src: espera o chunk se precisar ---- */
	function interceptSrc(proto) {
		if (!proto) { return; }
		var desc = Object.getOwnPropertyDescriptor(proto, 'src');
		if (!desc || !desc.set || !desc.configurable) { return; }
		Object.defineProperty(proto, 'src', {
			configurable: true,
			enumerable: desc.enumerable,
			get: desc.get,
			set: function (value) {
				var key = keyFor(value);
				if (!key) { desc.set.call(this, value); return; }
				var u = urlForKey(key);
				if (u) { desc.set.call(this, u); return; }
				/* sem src ate o chunk chegar: caminho original
				   daria 404 e erro de audio/imagem a toa */
				var el = this;
				pendingSrc.push({ key: key, apply: function (url) {
					desc.set.call(el, url);
				} });
				ensureChunk(KEY2CHUNK[key]).catch(function () {});
			}
		});
	}
	interceptSrc(window.HTMLImageElement && HTMLImageElement.prototype);
	interceptSrc(window.HTMLMediaElement && HTMLMediaElement.prototype);
	interceptSrc(window.HTMLSourceElement && HTMLSourceElement.prototype);

	var origSetAttribute = Element.prototype.setAttribute;
	Element.prototype.setAttribute = function (name, value) {
		if ((name === 'src' || name === 'poster') && typeof value === 'string') {
			var key = keyFor(value);
			if (key) {
				var u = urlForKey(key);
				if (u) { value = u; }
				else {
					var el = this;
					pendingSrc.push({ key: key, apply: function (url) {
						origSetAttribute.call(el, name, url);
					} });
					ensureChunk(KEY2CHUNK[key]).catch(function () {});
					return;
				}
			}
		}
		return origSetAttribute.call(this, name, value);
	};

	/* ---- style inline com url(...) ---- */
	var URL_RE = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
	function rewriteCssText(cssText, baseDir, triggerLoad) {
		if (!cssText || cssText.indexOf('url(') < 0) { return cssText; }
		return cssText.replace(URL_RE, function (whole, quote, raw) {
			var key = keyFor(raw.trim(), baseDir);
			if (!key) { return whole; }
			var u = urlForKey(key);
			if (u) { return 'url("' + u + '")'; }
			/* style inline e de modulo aberto: vale baixar.
			   Folha de estilo nao dispara (senao baixa tudo). */
			if (triggerLoad) { ensureChunk(KEY2CHUNK[key]).catch(function () {}); }
			return whole;
		});
	}
	function rewriteStyleAttr(el) {
		var style = el.getAttribute && el.getAttribute('style');
		if (!style || style.indexOf('url(') < 0) { return; }
		var next = rewriteCssText(style, '', true);
		if (next !== style) { origSetAttribute.call(el, 'style', next); }
	}
	function scanStyles(root) {
		if (!root || !root.querySelectorAll) { return; }
		var els = root.querySelectorAll('[style]');
		for (var i = 0; i < els.length; i++) { rewriteStyleAttr(els[i]); }
		if (root.nodeType === 1) { rewriteStyleAttr(root); }
	}
	if (window.MutationObserver) {
		new MutationObserver(function (mutations) {
			mutations.forEach(function (m) {
				if (m.type === 'attributes' && m.target) { rewriteStyleAttr(m.target); }
				if (m.addedNodes) {
					for (var i = 0; i < m.addedNodes.length; i++) { scanStyles(m.addedNodes[i]); }
				}
			});
		}).observe(document.documentElement, {
			subtree: true, childList: true, attributes: true, attributeFilter: ['style']
		});
	}

	/* ---- folhas de estilo (backgrounds + @font-face) ---- */
	function sheetBaseDir(sheet) {
		if (!sheet.href) { return ''; }
		try {
			var path = new URL(sheet.href).pathname.replace(/^\//, '');
			var dir = path.split('/').slice(0, -1).join('/');
			var parts = dir ? dir.split('/') : [];
			while (parts.length > 1) { parts.shift(); }
			return parts.join('/');
		} catch (e) { return ''; }
	}
	/* Regras com asset ainda nao baixado viram placeholder
	   transparente (sem 404 de fundo de modulo fechado) e ficam
	   guardadas para reescrever quando o chunk chegar. */
	var pendingRules = [];
	var PLACEHOLDER = 'url("data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7")';
	function rewriteRules(rules, baseDir) {
		if (!rules) { return; }
		for (var i = 0; i < rules.length; i++) {
			var rule = rules[i];
			if (rule.cssRules) { rewriteRules(rule.cssRules, baseDir); }
			if (rule.style && rule.style.cssText && rule.style.cssText.indexOf('url(') >= 0 &&
					rule.style.cssText.indexOf('data:image/gif') < 0) {
				var original = rule.style.cssText;
				var next = rewriteCssText(original, baseDir, false);
				var stillPending = false;
				next = next.replace(URL_RE, function (whole, quote, raw) {
					if (keyFor(raw.trim(), baseDir)) {
						stillPending = true;
						return PLACEHOLDER;
					}
					return whole;
				});
				if (stillPending) {
					pendingRules.push({ rule: rule, original: original, baseDir: baseDir });
				}
				if (next !== original) {
					try { rule.style.cssText = next; } catch (e) {}
				}
			}
		}
	}
	function retryPendingRules() {
		for (var i = pendingRules.length - 1; i >= 0; i--) {
			var item = pendingRules[i];
			var next = rewriteCssText(item.original, item.baseDir, false);
			var stillPending = false;
			next = next.replace(URL_RE, function (whole, quote, raw) {
				if (keyFor(raw.trim(), item.baseDir)) {
					stillPending = true;
					return PLACEHOLDER;
				}
				return whole;
			});
			try { item.rule.style.cssText = next; } catch (e) {}
			if (!stillPending) { pendingRules.splice(i, 1); }
		}
	}
	function rewriteSheets() {
		for (var i = 0; i < document.styleSheets.length; i++) {
			var sheet = document.styleSheets[i];
			try { rewriteRules(sheet.cssRules, sheetBaseDir(sheet)); } catch (e) {}
		}
		scanStyles(document);
	}
	rewriteSheets();

	/* ---- fetch / XHR (downloads de ringtone/wallpaper) ---- */
	if (window.fetch) {
		var origFetch = window.fetch;
		window.fetch = function (input, init) {
			var path = typeof input === 'string' ? input : (input && input.url);
			var key = path ? keyFor(path) : null;
			if (key && (ASSETS[key] || blobCache[key])) {
				var blob = blobFor(key);
				return Promise.resolve(new Response(blob, {
					status: 200,
					headers: { 'Content-Type': blob.type }
				}));
			}
			if (key) {
				return ensureChunk(KEY2CHUNK[key]).then(function () {
					var blob = blobFor(key);
					return new Response(blob, {
						status: 200,
						headers: { 'Content-Type': blob.type }
					});
				});
			}
			return origFetch.call(this, input, init);
		};
	}
	if (window.XMLHttpRequest) {
		var origOpen = XMLHttpRequest.prototype.open;
		XMLHttpRequest.prototype.open = function (method, url) {
			var u = urlFor(url);
			var args = Array.prototype.slice.call(arguments);
			if (u) { args[1] = u; }
			return origOpen.apply(this, args);
		};
	}
})();
