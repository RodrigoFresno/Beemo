/* Beemo — resolvedor de assets embutidos.
   O pacote texto (GitHub) nao tem arquivos binarios: PNG/JPG/GIF/MP3/TTF
   vivem em base64 nos assets-*.js (window.__BEEMO_ASSETS__, chave =
   caminho relativo a raiz, igual ao pacote lite). Este arquivo traduz
   todo caminho que o app pede (img src, audio src, background CSS,
   @font-face, fetch/XHR, downloads) para uma blob: URL decodificada
   sob demanda e cacheada. Carrega depois dos chunks e antes do
   shim.js/app, entao nenhuma resolucao escapa. */
(function () {
	'use strict';
	var ASSETS = window.__BEEMO_ASSETS__ || {};
	var MIME = {
		png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
		gif: 'image/gif', mp3: 'audio/mpeg', ttf: 'font/ttf'
	};
	var blobCache = {};

	function extOf(path) {
		var m = /\.([a-z0-9]+)$/i.exec(path || '');
		return m ? m[1].toLowerCase() : '';
	}

	/* Resolve rel contra um diretorio base (relativo a raiz). */
	function resolveRel(baseDir, rel) {
		var parts = (baseDir ? baseDir.split('/') : []).filter(Boolean);
		rel.split('/').forEach(function (seg) {
			if (!seg || seg === '.') { return; }
			if (seg === '..') { parts.pop(); } else { parts.push(seg); }
		});
		return parts.join('/');
	}

	/* Normaliza qualquer caminho pedido pelo app para a chave do asset,
	   ou null se nao for um asset embutido. Aceita caminho relativo a
	   raiz, relativo a um CSS (baseDir), com ?query de cache-bust, e
	   URL absoluta da mesma origem (ex.: /Beemo/images/x.png). */
	function keyFor(path, baseDir) {
		if (!path || typeof path !== 'string') { return null; }
		if (/^(data:|blob:|javascript:|#)/i.test(path)) { return null; }
		var p = path.split('#')[0].split('?')[0];
		try { p = decodeURIComponent(p); } catch (e) {}
		if (/^https?:\/\//i.test(p)) {
			try { p = new URL(p).pathname; } catch (e) { return null; }
			p = p.replace(/^\//, '');
			/* Tira prefixos de pasta (repo do Pages) ate casar uma chave. */
			while (p) {
				if (ASSETS[p]) { return p; }
				var i = p.indexOf('/');
				if (i < 0) { return null; }
				p = p.slice(i + 1);
			}
			return null;
		}
		p = p.replace(/^\//, '');
		var candidates = [resolveRel(baseDir || '', p), p.replace(/^(\.\.\/|\.\/)+/, '')];
		for (var j = 0; j < candidates.length; j++) {
			if (ASSETS[candidates[j]]) { return candidates[j]; }
		}
		return null;
	}

	function blobFor(key) {
		if (blobCache[key]) { return blobCache[key]; }
		var b64 = ASSETS[key];
		var bin = atob(b64);
		var bytes = new Uint8Array(bin.length);
		for (var i = 0; i < bin.length; i++) { bytes[i] = bin.charCodeAt(i); }
		var blob = new Blob([bytes], { type: MIME[extOf(key)] || 'application/octet-stream' });
		blobCache[key] = blob;
		return blob;
	}

	var urlCache = {};
	function urlFor(path, baseDir) {
		var key = keyFor(path, baseDir);
		if (!key) { return null; }
		if (!urlCache[key]) { urlCache[key] = URL.createObjectURL(blobFor(key)); }
		return urlCache[key];
	}

	window.BeemoAssetKey = keyFor;
	window.BeemoAssetBlob = function (path, baseDir) {
		var key = keyFor(path, baseDir);
		return key ? blobFor(key) : null;
	};
	window.BeemoAssetURL = urlFor;

	/* ---- img/audio/source src (propriedade e setAttribute) ---- */
	function interceptSrc(proto) {
		if (!proto) { return; }
		var desc = Object.getOwnPropertyDescriptor(proto, 'src');
		if (!desc || !desc.set || !desc.configurable) { return; }
		Object.defineProperty(proto, 'src', {
			configurable: true,
			enumerable: desc.enumerable,
			get: desc.get,
			set: function (value) {
				var u = urlFor(value);
				desc.set.call(this, u || value);
			}
		});
	}
	interceptSrc(window.HTMLImageElement && HTMLImageElement.prototype);
	interceptSrc(window.HTMLMediaElement && HTMLMediaElement.prototype);
	interceptSrc(window.HTMLSourceElement && HTMLSourceElement.prototype);

	var origSetAttribute = Element.prototype.setAttribute;
	Element.prototype.setAttribute = function (name, value) {
		if ((name === 'src' || name === 'poster') && typeof value === 'string') {
			var u = urlFor(value);
			if (u) { value = u; }
		}
		return origSetAttribute.call(this, name, value);
	};

	/* ---- style inline com url(...) (zepto .css, innerHTML) ---- */
	var URL_RE = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
	function rewriteCssText(cssText, baseDir) {
		if (!cssText || cssText.indexOf('url(') < 0) { return cssText; }
		return cssText.replace(URL_RE, function (whole, quote, raw) {
			var u = urlFor(raw.trim(), baseDir);
			return u ? 'url("' + u + '")' : whole;
		});
	}
	function rewriteStyleAttr(el) {
		var style = el.getAttribute && el.getAttribute('style');
		if (!style || style.indexOf('url(') < 0) { return; }
		var next = rewriteCssText(style, '');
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

	/* ---- folhas de estilo ja carregadas (backgrounds + @font-face) ---- */
	function sheetBaseDir(sheet) {
		if (!sheet.href) { return ''; }
		try {
			var path = new URL(sheet.href).pathname.replace(/^\//, '');
			var dir = path.split('/').slice(0, -1).join('/');
			/* Tira o prefixo do repo (Pages) ate o dir fazer sentido:
			   os CSS do app vivem na raiz ou numa pasta de modulo. */
			var parts = dir ? dir.split('/') : [];
			while (parts.length > 1) { parts.shift(); }
			return parts.join('/');
		} catch (e) { return ''; }
	}
	function rewriteRules(rules, baseDir) {
		if (!rules) { return; }
		for (var i = 0; i < rules.length; i++) {
			var rule = rules[i];
			if (rule.cssRules) { rewriteRules(rule.cssRules, baseDir); }
			if (rule.style && rule.style.cssText && rule.style.cssText.indexOf('url(') >= 0) {
				var next = rewriteCssText(rule.style.cssText, baseDir);
				if (next !== rule.style.cssText) {
					try { rule.style.cssText = next; } catch (e) {}
				}
			}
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
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', rewriteSheets);
	}
	window.addEventListener('load', rewriteSheets);

	/* ---- fetch / XHR (downloads de ringtone/wallpaper, etc.) ---- */
	if (window.fetch) {
		var origFetch = window.fetch;
		window.fetch = function (input, init) {
			var path = typeof input === 'string' ? input : (input && input.url);
			var blob = path ? window.BeemoAssetBlob(path) : null;
			if (blob) {
				return Promise.resolve(new Response(blob, {
					status: 200,
					headers: { 'Content-Type': blob.type }
				}));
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

	/* ---- falas originais em inglês: chunks lazy ----
	   assets-en-0..3.js (chaves en/<caminho>) NÃO entram no index nem
	   no precache do service worker: a primeira carga não pesa mais.
	   Só baixam no primeiro desligamento da dublagem (Select), via
	   BeemoLoadEnglishAssets() chamado pelo shim; depois o service
	   worker guarda os chunks no cache runtime (stale-while-revalidate
	   de .js), então desligar de novo não baixa outra vez. */
	var englishLoad = null;
	window.BeemoLoadEnglishAssets = function () {
		if (ASSETS['en/audio/intro/Intro02_Hello_ItsMeBEEMO.mp3']) {
			return Promise.resolve();
		}
		if (!englishLoad) {
			englishLoad = Promise.all([0, 1, 2, 3].map(function (i) {
				return new Promise(function (resolve, reject) {
					var script = document.createElement('script');
					script.src = 'assets-en-' + i + '.js';
					script.onload = function () { resolve(); };
					script.onerror = function () {
						reject(new Error('assets-en-' + i + '.js'));
					};
					document.head.appendChild(script);
				});
			})).then(function () {
				/* Os chunks fazem Object.assign em __BEEMO_ASSETS__;
				   ASSETS é a mesma referência, já enxerga as chaves en/. */
				if (!ASSETS['en/audio/intro/Intro02_Hello_ItsMeBEEMO.mp3']) {
					throw new Error('chunks de inglês vazios');
				}
			}).catch(function (err) {
				englishLoad = null; /* permite tentar de novo */
				throw err;
			});
		}
		return englishLoad;
	};
})();
