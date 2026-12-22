/* Beemo 2.2.5 — web shim layer.
   Loaded BEFORE the original app code. The original www/ HTML/CSS/JS is
   reused as-is; this file provides everything Cordova/PhoneGap used to
   provide (LowLatencyAudio, MicLevel, camera, notifications, IAP, ...)
   using plain web APIs, plus the fullscreen scaling for modern iPhones.
   v6: all playback through native <audio> elements unlocked unmuted
   in the tap gesture (WebAudio route was silent on iPhone). */
(function () {
	'use strict';

	var BeemoWeb = window.BeemoWeb = {
		version: 'v6',
		scale: 1,
		standalone: false,
		physH: 0,
		physW: 0
	};

	/* ------------------------------------------------------------------ */
	/* Safe storage. Everything is unlocked locally (the "locked"        */
	/* content already ships inside the package; BMO.upgraded is fixed   */
	/* true in js/base.js and never read from storage), but alarms, the  */
	/* Kompy hiscore and the tutorial flag still use storage -- and raw  */
	/* localStorage can throw on ACCESS (sandboxed iframe), throw on     */
	/* setItem (Safari private / quota), or silently not persist. Any   */
	/* of those used to kill base.js / kompy-view.js at load or trap     */
	/* the user on the old purchase screen. So: every read/write in the  */
	/* app goes through BeemoStorage, which mirrors writes in memory,    */
	/* falls back to memory when the real store misbehaves, and still    */
	/* reads real persisted data (alarms/hiscore) when it works. We do   */
	/* NOT rely on redefining window.localStorage (unreliable in         */
	/* WebKit); no app code touches it directly any more.                */
	/* ------------------------------------------------------------------ */
	var memStore = {};
	var storageMode = 'local';
	try {
		var probeStore = window.localStorage;
		if (!probeStore) { throw new Error('no localStorage'); }
		probeStore.setItem('__beemo_probe__', '1');
		if (probeStore.getItem('__beemo_probe__') !== '1') {
			throw new Error('localStorage does not persist');
		}
		probeStore.removeItem('__beemo_probe__');
	} catch (e) {
		storageMode = 'memory';
	}
	var BeemoStorage = {
		getItem: function (key) {
			if (Object.prototype.hasOwnProperty.call(memStore, key)) {
				return memStore[key];
			}
			try { return window.localStorage.getItem(key); }
			catch (e) { return null; }
		},
		setItem: function (key, value) {
			memStore[key] = String(value);
			try { window.localStorage.setItem(key, String(value)); }
			catch (e) { /* memory mirror above keeps the session working */ }
		},
		removeItem: function (key) {
			delete memStore[key];
			try { window.localStorage.removeItem(key); } catch (e) {}
		}
	};
	window.BeemoStorage = BeemoStorage;
	BeemoWeb.storage = BeemoStorage;
	BeemoWeb.storageMode = storageMode;
	/* Kept for any legacy reader; the unlock itself no longer depends
	   on this value surviving. */
	BeemoStorage.setItem('BMO_upgraded', 'true');

	/* ------------------------------------------------------------------ */
	/* Layout: 320x568 design window scaled to fill the phone.            */
	/* Standalone portrait: innerHeight can be shorter than the physical */
	/* screen (leaving a band); extend the wrap to window.screen.height. */
	/* NOTE: never name a variable `screen` here — it shadows             */
	/* window.screen and breaks exactly this standalone path.             */
	/* ------------------------------------------------------------------ */
	function safeInset(name) {
		var v = '';
		try {
			v = window.getComputedStyle(document.documentElement).getPropertyValue(name);
		} catch (e) {}
		var n = parseFloat(v);
		return isFinite(n) ? n : 0;
	}

	function layout() {
		var wrap = document.getElementById('beemo-wrap');
		var crop = document.querySelector('.crop');
		if (!wrap || !crop) { return; }

		var vw = window.innerWidth || document.documentElement.clientWidth;
		var vh = window.innerHeight || document.documentElement.clientHeight;
		var standalone = !!(window.navigator.standalone ||
			(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches));
		BeemoWeb.standalone = standalone;

		var physH = vh;
		var portrait = vw <= vh;
		if (standalone && portrait && window.screen && window.screen.height) {
			/* Physical height wins over a short innerHeight. */
			physH = Math.max(vh, window.screen.height);
		}
		BeemoWeb.physW = vw;
		BeemoWeb.physH = physH;

		wrap.style.height = physH + 'px';

		/* The 320x568 design window is the original 4" crop; on a
		   390x844 phone the scale is width-limited (390/320 =
		   1.21875, window 390x692) -- any larger would crop the
		   green/menu buttons or the screen edge, any taller design
		   would distort the body. The leftover height is the same
		   teal as the body, edge to edge (viewport-fit=cover). */
		var designW = 320, designH = 568;
		var s = Math.min(vw / designW, physH / designH);
		if (!(s > 0)) { s = 1; }
		BeemoWeb.scale = s;
		BeemoWeb.designW = designW;
		BeemoWeb.designH = designH;
		BeemoWeb.winW = designW * s;
		BeemoWeb.winH = designH * s;
		document.documentElement.style.setProperty('--beemo-scale', String(s));

		var sat = safeInset('--sat');
		var sab = safeInset('--sab');
		var tx = Math.round((vw - designW * s) / 2);
		var ty = Math.round((physH - designH * s) / 2);
		/* Keep the window clear of the clock when there is room to. */
		if (ty < sat && designH * s + sat <= physH) { ty = Math.round(sat); }
		if (ty + designH * s > physH - sab && ty > 0 && designH * s + sab <= physH) {
			ty = Math.round(physH - sab - designH * s);
		}
		if (ty < 0) { ty = 0; }
		if (tx < 0) { tx = 0; }
		/* Standalone with a short innerHeight: physH centres the
		   window on the physical screen, but never push it past
		   the actually visible viewport when it fits inside it --
		   a button under the toolbar/home indicator reads as a
		   dead button. */
		if (designH * s <= vh && ty + designH * s > vh) {
			ty = Math.floor(vh - designH * s);
		}
		if (designW * s <= vw && tx + designW * s > vw) {
			tx = Math.floor(vw - designW * s);
		}

		crop.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
		crop.style.webkitTransform = crop.style.transform;
		BeemoWeb.tx = tx;
		BeemoWeb.ty = ty;
	}
	BeemoWeb.layout = layout;

	/* Fullscreen camera/wallpaper: match leftover bands to the screen. */
	function watchFullscreen() {
		var wrap = document.getElementById('beemo-wrap');
		var cam = document.querySelector('.camera');
		if (!wrap || !cam || !window.MutationObserver) { return; }
		var update = function () {
			var open = !cam.classList.contains('hide') && cam.style.display !== 'none';
			wrap.setAttribute('data-fullscreen', open ? '1' : '0');
		};
		new MutationObserver(update).observe(cam, { attributes: true, attributeFilter: ['class', 'style'] });
		update();
	}

	/* ------------------------------------------------------------------ */
	/* Small UI: toast + dialog (navigator.notification replacement)      */
	/* ------------------------------------------------------------------ */
	var toastTimer = null;
	function toast(msg, ms) {
		var el = document.getElementById('beemo-toast');
		if (!el) { return; }
		el.textContent = msg;
		el.classList.add('open');
		if (toastTimer) { clearTimeout(toastTimer); }
		toastTimer = setTimeout(function () { el.classList.remove('open'); }, ms || 3600);
	}
	BeemoWeb.toast = toast;

	function dialog(title, message, buttons, callback) {
		var ui = document.getElementById('beemo-dialog');
		if (!ui) { if (callback) { callback(1); } return; }
		ui.querySelector('h3').textContent = title || '';
		ui.querySelector('h3').style.display = title ? '' : 'none';
		ui.querySelector('p').textContent = message || '';
		var btns = ui.querySelector('.beemo-shim-btns');
		btns.innerHTML = '';
		(buttons && buttons.length ? buttons : ['Okay']).forEach(function (label, i) {
			var b = document.createElement('button');
			b.type = 'button';
			b.textContent = label;
			if (i > 0) { b.className = 'secondary'; }
			b.addEventListener('click', function () {
				ui.classList.remove('open');
				if (callback) { callback(i + 1); } /* Cordova is 1-based */
			});
			btns.appendChild(b);
		});
		ui.classList.add('open');
	}
	BeemoWeb.dialog = dialog;

	/* ------------------------------------------------------------------ */
	/* Share / download helpers (SaveImage, Canvas2Image, ringtones,      */
	/* wallpaper). navigator.share with files when available (iOS share   */
	/* sheet can save to Photos/Files); plain download otherwise.         */
	/* ------------------------------------------------------------------ */
	function shareOrDownloadBlob(blob, filename, title) {
		var file = null;
		try { file = new File([blob], filename, { type: blob.type || 'application/octet-stream' }); } catch (e) {}
		if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
			return navigator.share({ files: [file], title: title || filename })
				.then(function () { return 'shared'; })
				.catch(function (err) {
					if (err && err.name === 'AbortError') { return 'cancelled'; }
					return downloadBlob(blob, filename);
				});
		}
		return Promise.resolve(downloadBlob(blob, filename));
	}
	function downloadBlob(blob, filename) {
		var url = URL.createObjectURL(blob);
		var a = document.createElement('a');
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
		return 'downloaded';
	}
	function shareOrDownloadFile(path, filename, title) {
		return fetch(path)
			.then(function (r) { if (!r.ok) { throw new Error('fetch ' + r.status); } return r.blob(); })
			.then(function (blob) { return shareOrDownloadBlob(blob, filename, title); });
	}
	/* transitionend with a timeout fallback: if the event never fires
	   (display:none, interrupted animation), the flow must not hang. */
	BeemoWeb.onTransitionEnd = function (el, fn, timeoutMs) {
		var done = false;
		function finish() {
			if (done) return;
			done = true;
			if (el && el.removeEventListener) el.removeEventListener('transitionend', finish);
			fn();
		}
		if (el && el.addEventListener) el.addEventListener('transitionend', finish);
		setTimeout(finish, timeoutMs || 1500);
	};
	BeemoWeb.shareOrDownloadBlob = shareOrDownloadBlob;
	BeemoWeb.shareOrDownloadFile = shareOrDownloadFile;

	/* ------------------------------------------------------------------ */
	/* LowLatencyAudio via native <audio> elements.                       */
	/* preloadAudio(id, path, voices, ok, fail) / preloadFX / play /      */
	/* loop / stop / unload — same surface the original plugin exposed.   */
	/* v6 audio fix: v5 routed ALL sound through one WebAudio             */
	/* AudioContext (fetch + decodeAudioData + BufferSource), which is    */
	/* silent on Rodrigo's iPhone (same failure as Pintows69/XP: single   */
	/* AudioContext / muted unlock fail silently on iOS). Native <audio>  */
	/* elements, unlocked UNMUTED inside the first tap gesture, are the   */
	/* route proven on his phone. Each clip owns a small pool of          */
	/* elements (its voice count); play() reuses a paused element,        */
	/* stealing the oldest voice when all are busy.                       */
	/* ------------------------------------------------------------------ */
	var audioCtx = null;

	/* AudioContext now exists ONLY for the MicLevel analyser          */
	/* (Conversation Parade); no playback goes through it.             */
	function ensureCtx() {
		if (!audioCtx) {
			var AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) { return null; }
			audioCtx = new AC();
		}
		if (audioCtx.state === 'suspended') {
			var p = audioCtx.resume();
			if (p && p.catch) { p.catch(function () {}); }
		}
		return audioCtx;
	}
	BeemoWeb.audioContext = ensureCtx;

	var clips = {}; /* id -> {path, voices, pool:[audio], next:0, ready:Promise} */
	var extraAudio = []; /* native elements owned elsewhere (Kompy) */
	BeemoWeb.registerAudio = function (el) {
		if (el && extraAudio.indexOf(el) < 0) {
			el.muted = false; el.volume = 1;
			el._beemoUnlocked = false; el._beemoPlaying = false;
			extraAudio.push(el);
		}
	};

	function makeElement(path) {
		var el = document.createElement('audio');
		el.preload = 'auto';
		el.playsInline = true;
		el.muted = false;
		el.volume = 1;
		el.src = path;
		el._beemoUnlocked = false;
		el._beemoPlaying = false;
		el.addEventListener('ended', function () { el._beemoPlaying = false; });
		el.addEventListener('pause', function () {
			if (!el._beemoUnlocking) { el._beemoPlaying = false; }
		});
		return el;
	}

	/* Unlock every pooled element UNMUTED inside the tap gesture:     */
	/* play() then immediately pause+rewind, unless the app actually   */
	/* wants that element playing. Elements created after the first    */
	/* gesture get unlocked on the next tap, and their first real      */
	/* play() normally happens inside a tap handler anyway.            */
	function unlockAudio() {
		var all = extraAudio.slice();
		Object.keys(clips).forEach(function (id) {
			clips[id].pool.forEach(function (el) { all.push(el); });
		});
		all.forEach(function (el) {
				if (el._beemoUnlocked || el._beemoPlaying || el._beemoUnlocking) { return; }
				el._beemoUnlocking = true;
				el.muted = false;
				el.volume = 1;
				var p;
				try { p = el.play(); } catch (e) { el._beemoUnlocking = false; return; }
				var done = function (ok) {
					el._beemoUnlocking = false;
					if (ok) { el._beemoUnlocked = true; }
					if (!el._beemoPlaying) {
						try { el.pause(); el.currentTime = 0; } catch (e) {}
					}
				};
				if (p && p.then) { p.then(function () { done(true); }, function () { done(false); }); }
				else { done(true); }
		});
	}
	/* Every tap/click/key is a chance to unlock (passive, never       */
	/* preventDefault, never synthesizes clicks: no ghost taps). The   */
	/* first gesture also asks motion permission (iOS gesture rule).   */
	var gestureDone = false;
	function onGesture() {
		unlockAudio();
		if (!gestureDone) {
			gestureDone = true;
			requestMotionPermission();
		}
	}
	document.addEventListener('touchend', onGesture, { passive: true });
	document.addEventListener('pointerup', onGesture, { passive: true });
	document.addEventListener('click', onGesture, { passive: true });
	document.addEventListener('keydown', onGesture, false);

	function loadClip(id, path, voices) {
		var entry = clips[id];
		if (entry && entry.path === path) { return entry.ready; }
		if (entry) { stopEntry(entry); }
		var count = Math.min(4, Math.max(1, voices || 1));
		entry = clips[id] = {
			path: path,
			voices: count,
			pool: [],
			next: 0,
			ready: null
		};
		for (var i = 0; i < count; i++) { entry.pool.push(makeElement(path)); }
		/* Ready when the first element can play; a load error fails    */
		/* the preload (same contract as before), but a slow network    */
		/* must not hang the app: after 8s resolve anyway, the element  */
		/* can still start playing when tapped.                         */
		entry.ready = new Promise(function (resolve, reject) {
			var first = entry.pool[0];
			var settled = false;
			var timer = setTimeout(function () {
				if (!settled) { settled = true; cleanup(); resolve(entry); }
			}, 8000);
			function cleanup() {
				clearTimeout(timer);
				first.removeEventListener('canplaythrough', ok);
				first.removeEventListener('loadeddata', ok);
				first.removeEventListener('error', bad);
			}
			function ok() { if (!settled) { settled = true; cleanup(); resolve(entry); } }
			function bad() {
				if (!settled) {
					settled = true; cleanup();
					reject(new Error('audio load ' + path));
				}
			}
			first.addEventListener('canplaythrough', ok);
			first.addEventListener('loadeddata', ok);
			first.addEventListener('error', bad);
			entry.pool.forEach(function (el) { try { el.load(); } catch (e) {} });
			if (first.readyState >= 2) { ok(); }
		});
		return entry.ready;
	}

	function stopEntry(entry) {
		if (!entry) { return; }
		entry.pool.forEach(function (el) {
			el._beemoPlaying = false;
			el.loop = false;
			try { el.pause(); el.currentTime = 0; } catch (e) {}
		});
	}

	function startEntry(entry, loop) {
		if (!entry || !entry.pool.length) { return; }
		/* Prefer a paused element; steal round-robin when all busy. */
		var el = null;
		for (var i = 0; i < entry.pool.length; i++) {
			var cand = entry.pool[(entry.next + i) % entry.pool.length];
			if (!cand._beemoPlaying) { el = cand; entry.next = (entry.next + i + 1) % entry.pool.length; break; }
		}
		if (!el) {
			el = entry.pool[entry.next % entry.pool.length];
			entry.next = (entry.next + 1) % entry.pool.length;
		}
		el.loop = !!loop;
		el.muted = false;
		el.volume = 1;
		el._beemoPlaying = true;
		try { el.currentTime = 0; } catch (e) {}
		var p;
		try { p = el.play(); } catch (e) { el._beemoPlaying = false; return; }
		if (p && p.then) {
			p.then(function () { el._beemoUnlocked = true; },
				function () { el._beemoPlaying = false; });
		} else {
			el._beemoUnlocked = true;
		}
	}

	window.LowLatencyAudio = {
		preloadAudio: function (id, path, voices, success, fail) {
			loadClip(id, path, voices).then(
				function () { if (success) { success(); } },
				function (err) { if (fail) { fail(err); } }
			);
		},
		preloadFX: function (id, path, success, fail) {
			loadClip(id, path, 1).then(
				function () { if (success) { success(); } },
				function (err) { if (fail) { fail(err); } }
			);
		},
		play: function (id) {
			var entry = clips[id];
			if (entry) { startEntry(entry, false); }
		},
		loop: function (id) {
			var entry = clips[id];
			if (!entry) { return; }
			var already = entry.pool.some(function (el) { return el._beemoPlaying && el.loop; });
			if (!already) { startEntry(entry, true); }
		},
		stop: function (id) { stopEntry(clips[id]); },
		unload: function (id, success, fail) {
			var entry = clips[id];
			stopEntry(entry);
			delete clips[id];
			if (success) { success(); }
		}
	};

	/* ------------------------------------------------------------------ */
	/* MicLevel via getUserMedia + AnalyserNode (Conversation Parade).    */
	/* Level is RMS scaled to roughly the original 0..1 range. If the     */
	/* mic is denied/unavailable, level() reports a gentle synthetic      */
	/* "someone talked, then stopped" pattern so Parade still answers     */
	/* instead of hanging — and the user is told honestly.                */
	/* ------------------------------------------------------------------ */
	var mic = {
		stream: null,
		source: null,
		analyser: null,
		data: null,
		running: false,
		failed: false,
		startedAt: 0,
		warned: false
	};

	function micFail(success) {
		mic.failed = true;
		mic.running = true;
		mic.startedAt = Date.now();
		if (!mic.warned) {
			mic.warned = true;
			toast('Microfone indisponível — o Beemo vai fingir que você respondeu. Permita o microfone pra conversar de verdade com ele.', 5000);
		}
		if (success) { success(); }
	}

	window.MicLevel = {
		setAmbient: function (success) {
			/* Back to normal audio routing: just stop capturing. */
			window.MicLevel.stop();
			if (success) { success(); }
		},
		enablePlayAndRecord: function (success, fail) {
			/* Ask early (entering Parade) so the prompt is not mid-game.
			   The stream is kept and reused by start(). */
			if (mic.stream) { if (success) { success(); } return; }
			if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
				micFail(success);
				return;
			}
			navigator.mediaDevices.getUserMedia({ audio: true })
				.then(function (stream) {
					mic.stream = stream;
					mic.failed = false;
					if (success) { success(); }
				})
				.catch(function () { micFail(success); });
		},
		start: function (success, fail) {
			var begin = function () {
				var ctx = ensureCtx();
				if (ctx && mic.stream && !mic.analyser) {
					try {
						mic.source = ctx.createMediaStreamSource(mic.stream);
						mic.analyser = ctx.createAnalyser();
						mic.analyser.fftSize = 1024;
						mic.data = new Float32Array(mic.analyser.fftSize);
						mic.source.connect(mic.analyser);
						/* Deliberately NOT connected to destination:
						   no monitoring/feedback, and nothing is recorded. */
					} catch (e) { mic.analyser = null; }
				}
				mic.running = true;
				mic.startedAt = Date.now();
				if (success) { success(); }
			};
			if (mic.stream || mic.failed) { begin(); }
			else { window.MicLevel.enablePlayAndRecord(begin, begin); }
		},
		stop: function (success) {
			mic.running = false;
			if (success) { success(); }
		},
		kill: function (success) {
			mic.running = false;
			if (mic.source) { try { mic.source.disconnect(); } catch (e) {} mic.source = null; }
			mic.analyser = null;
			if (mic.stream) {
				mic.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
				mic.stream = null;
			}
			mic.failed = false;
			if (success) { success(); }
		},
		level: function (success, fail) {
			if (!success) { return; }
			if (mic.analyser && mic.data) {
				mic.analyser.getFloatTimeDomainData(mic.data);
				var sum = 0;
				for (var i = 0; i < mic.data.length; i++) { sum += mic.data[i] * mic.data[i]; }
				var rms = Math.sqrt(sum / mic.data.length);
				/* Speech RMS is ~0.02..0.25; map to the game's 0..1
				   (its "talking" logic keys off fractions of the max). */
				success(Math.min(1, rms * 4));
			} else {
				/* Fallback pattern: "talk" for ~1.2s, then quiet, so
				   Parade's quietTime logic answers after a few seconds. */
				var t = Date.now() - mic.startedAt;
				success(t < 1200 ? 0.7 : 0.02);
			}
		}
	};

	/* ------------------------------------------------------------------ */
	/* Camera / photo library.                                            */
	/* navigator.camera.getPicture(success, fail, options):               */
	/*  - PHOTOLIBRARY -> <input type=file accept=image/*>                */
	/*  - CAMERA       -> live getUserMedia view with a snap button,      */
	/*                    falling back to file input capture=environment  */
	/* Success receives a blob: URL (the app draws it into its canvas).   */
	/* ------------------------------------------------------------------ */
	var fileInput = null;
	function pickFile(capture, success, fail) {
		if (!fileInput) {
			fileInput = document.createElement('input');
			fileInput.type = 'file';
			fileInput.accept = 'image/*';
			fileInput.style.display = 'none';
			document.body.appendChild(fileInput);
		}
		if (capture) { fileInput.setAttribute('capture', 'environment'); }
		else { fileInput.removeAttribute('capture'); }
		fileInput.value = '';
		var done = false;
		fileInput.onchange = function () {
			done = true;
			var f = fileInput.files && fileInput.files[0];
			if (f) { success(URL.createObjectURL(f)); }
			else if (fail) { fail('no photo selected'); }
		};
		/* Cancel detection (focus returns with no file). */
		var onFocus = function () {
			setTimeout(function () {
				if (!done && !(fileInput.files && fileInput.files.length)) {
					if (fail) { fail('cancelled'); }
				}
			}, 600);
			window.removeEventListener('focus', onFocus);
		};
		window.addEventListener('focus', onFocus);
		fileInput.click();
	}

	var liveStream = null;
	function liveCamera(success, fail) {
		var ui = document.getElementById('beemo-livecam');
		var video = ui ? ui.querySelector('video') : null;
		if (!ui || !video || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
			pickFile(true, success, fail);
			return;
		}
		navigator.mediaDevices.getUserMedia({
			video: { facingMode: 'environment' },
			audio: false
		}).then(function (stream) {
			liveStream = stream;
			video.srcObject = stream;
			ui.classList.add('open');
			var p = video.play();
			if (p && p.catch) { p.catch(function () {}); }

			var cleanup = function () {
				ui.classList.remove('open');
				if (liveStream) {
					liveStream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
					liveStream = null;
				}
				video.srcObject = null;
			};
			ui.querySelector('.snap').onclick = function () {
				var canvas = document.createElement('canvas');
				canvas.width = video.videoWidth || 768;
				canvas.height = video.videoHeight || 1136;
				canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
				cleanup();
				if (canvas.toBlob) {
					canvas.toBlob(function (blob) {
						if (blob) { success(URL.createObjectURL(blob)); }
						else if (fail) { fail('capture failed'); }
					}, 'image/jpeg', 0.92);
				} else {
					success(canvas.toDataURL('image/jpeg', 0.92));
				}
			};
			ui.querySelector('.cancel').onclick = function () {
				cleanup();
				if (fail) { fail('cancelled'); }
			};
			ui.querySelector('.library').onclick = function () {
				cleanup();
				pickFile(false, success, fail);
			};
		}).catch(function () {
			/* No permission / no camera: the system picker still works. */
			pickFile(true, success, fail);
		});
	}

	function CameraPopoverOptions(x, y, w, h, arrowDir) {
		this.x = x; this.y = y; this.width = w; this.height = h; this.arrowDir = arrowDir;
	}
	window.CameraPopoverOptions = CameraPopoverOptions;

	var cameraShim = {
		DestinationType: { DATA_URL: 0, FILE_URI: 1, NATIVE_URI: 2 },
		PictureSourceType: { PHOTOLIBRARY: 0, CAMERA: 1, SAVEDPHOTOALBUM: 2 },
		EncodingType: { JPEG: 0, PNG: 1 },
		PopoverArrowDirection: { ARROW_UP: 1, ARROW_DOWN: 2, ARROW_LEFT: 4, ARROW_RIGHT: 8, ARROW_ANY: 15 },
		getPicture: function (success, fail, options) {
			options = options || {};
			if (options.sourceType === cameraShim.PictureSourceType.PHOTOLIBRARY ||
				options.sourceType === cameraShim.PictureSourceType.SAVEDPHOTOALBUM) {
				pickFile(false, success, fail);
			} else {
				liveCamera(success, fail);
			}
		}
	};
	try {
		Object.defineProperty(navigator, 'camera', { value: cameraShim, configurable: true });
	} catch (e) {
		navigator.camera = cameraShim;
	}

	window.resolveLocalFileSystemURI = function (url, success, fail) {
		/* Only used to delete the temp photo file; revoke blob URLs. */
		if (typeof url === 'string' && url.indexOf('blob:') === 0) {
			try { URL.revokeObjectURL(url); } catch (e) {}
		}
		if (success) {
			success({ remove: function (ok) { if (ok) { ok(); } } });
		}
	};

	/* SaveImage (wallpaper) + Canvas2Image (camera photo): share/download. */
	window.SaveImage = {
		save: function (path, success, fail) {
			/* Original passes 'www/wallpaper/images/wallpaper/wallpaper_NN.jpg'. */
			var clean = String(path).replace(/^www\//, '');
			var filename = clean.split('/').pop() || 'beemo-wallpaper.jpg';
			shareOrDownloadFile(clean, filename, 'Beemo wallpaper')
				.then(function () { if (success) { success(); } })
				.catch(function (err) { if (fail) { fail(err); } else if (success) { success(); } });
		}
	};

	var canvas2Image = {
		saveImageDataToLibrary: function (success, fail, canvas) {
			if (!canvas || !canvas.toBlob) {
				if (fail) { fail('no canvas'); }
				return;
			}
			canvas.toBlob(function (blob) {
				if (!blob) { if (fail) { fail('toBlob failed'); } return; }
				shareOrDownloadBlob(blob, 'beemo-photo.png', 'Beemo photo')
					.then(function () { if (success) { success(); } })
					.catch(function () { if (success) { success(); } });
			}, 'image/png');
		}
	};

	/* ------------------------------------------------------------------ */
	/* LocalNotification -> in-page timers. Alarms only fire while the    */
	/* app is open (a web app cannot wake the phone); the Alarms screen   */
	/* says so. Persisted alarms are rescheduled on boot from the same    */
	/* localStorage the original app writes.                              */
	/* ------------------------------------------------------------------ */
	var notifTimers = {}; /* id -> {date, repeat, message, foreground, background} */
	var notifToastShown = false;

	function fireNotification(id, entry) {
		/* Reschedule repeats first so a throwing handler can't kill them. */
		if (entry.repeat === 'daily' || entry.repeat === 'weekly') {
			var step = entry.repeat === 'daily' ? 86400000 : 7 * 86400000;
			var next = new Date(entry.date.getTime() + step);
			while (next.getTime() <= Date.now()) { next = new Date(next.getTime() + step); }
			entry.date = next;
		} else {
			delete notifTimers[id];
		}
		var fn = null;
		var name = document.hidden ? (entry.background || entry.foreground) : entry.foreground;
		if (typeof name === 'function') { fn = name; }
		else if (typeof name === 'string') {
			fn = name.split('.').reduce(function (obj, key) { return obj && obj[key]; }, window);
		}
		if (typeof fn === 'function') {
			try { fn(id); } catch (e) {}
		}
		if (document.hidden && window.Notification && Notification.permission === 'granted') {
			try { new Notification('Beemo', { body: entry.message || 'Alarm!' }); } catch (e) {}
		}
	}
	function checkNotifications() {
		var now = Date.now();
		Object.keys(notifTimers).forEach(function (id) {
			var entry = notifTimers[id];
			if (entry && entry.date.getTime() <= now) { fireNotification(id, entry); }
		});
	}
	setInterval(checkNotifications, 1000);
	document.addEventListener('visibilitychange', checkNotifications);

	var localNotification = {
		add: function (options) {
			if (!options || options.id == null || !options.date) { return; }
			var date = options.date instanceof Date ? options.date : new Date(options.date);
			if (isNaN(date.getTime())) { return; }
			notifTimers[String(options.id)] = {
				date: date,
				repeat: options.repeat || null,
				message: options.message || '',
				foreground: options.foreground,
				background: options.background
			};
			if (!notifToastShown) {
				notifToastShown = true;
				toast('Alarme marcado. Na web, o Beemo só toca enquanto este app estiver aberto.', 5000);
			}
			if (window.Notification && Notification.permission === 'default') {
				try { Notification.requestPermission(); } catch (e) {}
			}
		},
		cancel: function (id) { delete notifTimers[String(id)]; },
		cancelAll: function () { notifTimers = {}; }
	};

	/* Reschedule persisted alarms (original keys: alarms_objsData). */
	function restoreAlarms() {
		var raw = null;
		raw = BeemoStorage.getItem('alarms_objsData');
		if (!raw) { return; }
		var list;
		try { list = JSON.parse(raw); } catch (e) { return; }
		if (!list || !list.length) { return; }
		var dayNums = { sundays: 0, mondays: 1, tuesdays: 2, wednesdays: 3, thursdays: 4, fridays: 5, saturdays: 6 };
		list.forEach(function (a) {
			if (!a || !a.enabled || !a.lnids || !a.lnids.length) { return; }
			var parts = String(a.timeStr || '12:00').split(':');
			var hrs = parseInt(parts[0], 10) || 0;
			var mins = parseInt(parts[1], 10) || 0;
			if (a.ampm === 'am') { if (hrs === 12) { hrs = 0; } }
			else if (hrs !== 12) { hrs += 12; }
			var mk = function (addDays) {
				var d = new Date();
				d.setHours(hrs, mins, 0, 0);
				d.setDate(d.getDate() + addDays);
				return d;
			};
			var entries = [];
			if (a.repeat === 'once') {
				var when = a.onceDatetime ? new Date(a.onceDatetime) : mk(0);
				if (when.getTime() > Date.now()) { entries.push({ date: when, repeat: null }); }
			} else if (a.repeat === 'daily') {
				var d0 = mk(0);
				if (d0.getTime() <= Date.now()) { d0 = mk(1); }
				entries.push({ date: d0, repeat: 'daily' });
			} else {
				var days = a.repeat === 'mon-fri' ? [1, 2, 3, 4, 5]
					: a.repeat === 'weekends' ? [0, 6]
					: [dayNums[a.repeat]];
				days.forEach(function (dayNum, i) {
					if (dayNum == null) { return; }
					var d = mk(0);
					var diff = (dayNum - d.getDay() + 7) % 7;
					d.setDate(d.getDate() + diff);
					if (d.getTime() <= Date.now()) { d.setDate(d.getDate() + 7); }
					entries.push({ date: d, repeat: 'weekly', lnid: a.lnids[i] != null ? a.lnids[i] : a.lnids[0] });
				});
			}
			entries.forEach(function (en, i) {
				var id = String(en.lnid != null ? en.lnid : (a.lnids[i] != null ? a.lnids[i] : a.lnids[0]));
				/* Don't clobber a fresher add() from this session. */
				if (!notifTimers[id]) {
					notifTimers[id] = {
						date: en.date,
						repeat: en.repeat,
						message: a.name || '',
						foreground: 'BMO.alarms.fgNotification',
						background: 'BMO.alarms.bgNotification'
					};
				}
			});
		});
	}

	/* ------------------------------------------------------------------ */
	/* IAP: everything is already unlocked (see top); there is no        */
	/* purchase/restore UI any more. The manager only remains so any     */
	/* leftover original-code caller gets a harmless success answer.     */
	/* ------------------------------------------------------------------ */
	var iapManager = {
		onPurchased: null,
		onRestored: null,
		onFailed: null,
		onRestoreCompletedTransactionsFinished: null,
		onRestoreCompletedTransactionsFailed: null,
		requestProductData: function (productId, success, fail) {
			setTimeout(function () {
				if (success) { success(productId, 'Beemo Upgrade', 'All features unlocked', 'Free'); }
			}, 50);
		},
		makePurchase: function (productId) {
			setTimeout(function () {
				if (iapManager.onPurchased) {
					iapManager.onPurchased('web-unlock', productId, '');
				}
			}, 50);
		},
		restoreCompletedTransactions: function (success) {
			setTimeout(function () {
				if (iapManager.onRestored) {
					iapManager.onRestored('web-unlock', 'com.turner.ATSoundboardApp.iapunlock', '');
				}
				if (iapManager.onRestoreCompletedTransactionsFinished) {
					iapManager.onRestoreCompletedTransactionsFinished();
				}
				if (success) { success(); }
			}, 50);
		}
	};

	window.plugins = window.plugins || {};
	window.plugins.localNotification = localNotification;
	window.plugins.canvas2ImagePlugin = canvas2Image;
	window.plugins.inAppPurchaseManager = iapManager;

	/* ------------------------------------------------------------------ */
	/* No-op / stub plugins                                               */
	/* ------------------------------------------------------------------ */
	window.Bango = {
		event: function () {},
		delayedEvent: function () {}
	};
	/* PlayHaven is called WITHOUT a guard in base/mainmenu/help —
	   this no-op is load-bearing. */
	window.PlayHaven = {
		startRequest: function () {}
	};
	window.AppVersion = {
		get: function (success) { if (success) { success('2.2.5'); } }
	};
	window.device = {
		model: 'Web',
		platform: 'Web',
		version: '2.2.5',
		uuid: 'beemo-web'
	};
	window.Connection = {
		UNKNOWN: 'unknown', ETHERNET: 'ethernet', WIFI: 'wifi',
		CELL_2G: '2g', CELL_3G: '3g', CELL_4G: '4g', CELL: 'cellular', NONE: 'none'
	};
	try {
		if (!navigator.connection || typeof navigator.connection.type === 'undefined') {
			Object.defineProperty(navigator, 'connection', {
				configurable: true,
				get: function () { return { type: navigator.onLine ? 'wifi' : 'none' }; }
			});
		}
	} catch (e) {}
	/* Schedule: returning a non-US timezone makes the original code take
	   its own "skip" fallback — no Cartoon Network XML is ever fetched. */
	try {
		Object.defineProperty(navigator, 'globalization', {
			configurable: true,
			value: {
				getDatePattern: function (success) {
					if (success) { success({ timezone: 'America/Sao_Paulo' }); }
				}
			}
		});
	} catch (e) {}
	try {
		Object.defineProperty(navigator, 'splashscreen', {
			configurable: true,
			value: { hide: function () {}, show: function () {} }
		});
	} catch (e) {}
	try {
		Object.defineProperty(navigator, 'notification', {
			configurable: true,
			value: {
				alert: function (message, callback, title, buttonName) {
					dialog(title || '', message, [buttonName || 'Okay'], callback);
				},
				confirm: function (message, callback, title, buttonLabels) {
					var labels = Array.isArray(buttonLabels)
						? buttonLabels
						: String(buttonLabels || 'Cancel,OK').split(',');
					dialog(title || '', message, labels, callback);
				},
				prompt: function (message, callback, title, buttonLabels, defaultText) {
					dialog(title || '', message, ['Okay'], function () {
						if (callback) { callback({ buttonIndex: 1, input1: defaultText || '' }); }
					});
				},
				beep: function () {},
				vibrate: function (ms) { if (navigator.vibrate) { navigator.vibrate(ms); } }
			}
		});
	} catch (e) {}

	/* Accelerometer: face.js already listens to devicemotion when there
	   is no Cordova; iOS just needs permission from a user gesture.
	   This stub only exists so nothing can throw on navigator.accelerometer. */
	try {
		Object.defineProperty(navigator, 'accelerometer', {
			configurable: true,
			value: {
				watchAcceleration: function () { return 1; },
				clearWatch: function () {},
				getCurrentAcceleration: function (success) {
					if (success) { success({ x: 0, y: 0, z: -9.8, timestamp: Date.now() }); }
				}
			}
		});
	} catch (e) {}
	function requestMotionPermission() {
		if (typeof DeviceMotionEvent !== 'undefined' &&
			typeof DeviceMotionEvent.requestPermission === 'function') {
			DeviceMotionEvent.requestPermission().catch(function () {});
		}
	}
	BeemoWeb.requestMotionPermission = requestMotionPermission;

	/* Cordova 'resign' (games/parade pause) -> page visibility. */
	document.addEventListener('visibilitychange', function () {
		if (document.hidden) {
			try { document.dispatchEvent(new Event('resign')); } catch (e) {}
		}
	});
	window.addEventListener('pagehide', function () {
		try { document.dispatchEvent(new Event('resign')); } catch (e) {}
	});

	/* ------------------------------------------------------------------ */
	/* Mouse + keyboard for desktop testing. Touch devices use the        */
	/* original native touch handlers untouched — synthesis only happens  */
	/* for mouse/pen pointers, and the click that follows a synthesized  */
	/* tap is swallowed so nothing fires twice.                           */
	/* ------------------------------------------------------------------ */
	function synthTouch(type, target, x, y, id) {
		var touchObj = {
			identifier: id == null ? 1 : id,
			target: target,
			pageX: x, pageY: y,
			clientX: x, clientY: y,
			screenX: x, screenY: y
		};
		var evt;
		try {
			var t = new Touch({
				identifier: touchObj.identifier,
				target: target,
				pageX: x, pageY: y,
				clientX: x, clientY: y,
				screenX: x, screenY: y
			});
			evt = new TouchEvent(type, {
				bubbles: true,
				cancelable: true,
				changedTouches: [t],
				touches: (type === 'touchend' || type === 'touchcancel') ? [] : [t],
				targetTouches: (type === 'touchend' || type === 'touchcancel') ? [] : [t]
			});
		} catch (e) {
			evt = new Event(type, { bubbles: true, cancelable: true });
			evt.changedTouches = [touchObj];
			evt.touches = (type === 'touchend' || type === 'touchcancel') ? [] : [touchObj];
			evt.targetTouches = evt.touches;
		}
		target.dispatchEvent(evt);
	}

	var mouseDownTarget = null;
	var suppressClickUntil = 0;
	function isShimUi(el) {
		return !el || !el.closest || el.closest('.beemo-shim-ui, #beemo-livecam, input, textarea, select, a, button');
	}
	document.addEventListener('pointerdown', function (e) {
		if (e.pointerType === 'touch') { return; }
		if (e.button != null && e.button !== 0) { return; }
		if (isShimUi(e.target)) { return; }
		mouseDownTarget = e.target;
		synthTouch('touchstart', e.target, e.clientX, e.clientY, e.pointerId);
	}, false);
	document.addEventListener('pointermove', function (e) {
		if (e.pointerType === 'touch' || !mouseDownTarget) { return; }
		synthTouch('touchmove', mouseDownTarget, e.clientX, e.clientY, e.pointerId);
	}, false);
	function mouseUp(e) {
		if (e.pointerType === 'touch' || !mouseDownTarget) { return; }
		synthTouch(e.type === 'pointercancel' ? 'touchcancel' : 'touchend',
			mouseDownTarget, e.clientX, e.clientY, e.pointerId);
		mouseDownTarget = null;
		suppressClickUntil = Date.now() + 700;
	}
	document.addEventListener('pointerup', mouseUp, false);
	document.addEventListener('pointercancel', mouseUp, false);
	/* Ghost click after a real touch: Safari synthesises a click
	   where the finger lifted, after the tap/touchend handlers have
	   already acted and possibly swapped the view -- the click can
	   land on whatever just appeared underneath. Every app button
	   acts on touch/tap, never on click, so swallow that synthetic
	   click near the lift point. Real click targets (shim dialog /
	   live-camera buttons, inputs, links) are exempt. */
	var lastTouchEnd = null;
	document.addEventListener('touchend', function (e) {
		var t = e.changedTouches && e.changedTouches[0];
		if (t) {
			lastTouchEnd = {
				at: Date.now(),
				x: (t.clientX != null) ? t.clientX : t.pageX,
				y: (t.clientY != null) ? t.clientY : t.pageY
			};
		}
	}, { passive: true });
	document.addEventListener('click', function (e) {
		if (isShimUi(e.target)) { return; }
		if (Date.now() < suppressClickUntil) {
			e.preventDefault();
			e.stopPropagation();
			return;
		}
		if (lastTouchEnd && Date.now() - lastTouchEnd.at < 700 &&
				Math.abs(e.clientX - lastTouchEnd.x) < 32 &&
				Math.abs(e.clientY - lastTouchEnd.y) < 32) {
			e.preventDefault();
			e.stopPropagation();
		}
	}, true);
	/* Pinch gestures must never zoom the body away from the
	   hit areas (controls.js only guarded its own subtree). */
	document.addEventListener('gesturestart', function (e) {
		e.preventDefault();
	}, false);

	var keyMap = {
		ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
		Enter: 'red', ' ': 'red', c: 'red', C: 'red',
		x: 'green', X: 'green',
		Escape: 'triangle', Backspace: 'triangle',
		m: 'menu', M: 'menu'
	};
	var keySelectors = {
		up: ['.btnup', '.mbtnup'],
		down: ['.btndown', '.mbtndown'],
		left: ['.btnleft', '.mbtnleft'],
		right: ['.btnright', '.mbtnright'],
		triangle: ['.btntriangle', '.mbtntriangle'],
		red: ['.btnred', '.mbtnred'],
		green: ['.btngreen', '.mbtngreen'],
		menu: ['.btnmainmenu', '.mbtnmainmenu']
	};
	var keysDown = {};
	function keyButton(name) {
		var faceplate = document.querySelector('.faceplate');
		var musicMode = faceplate && faceplate.classList.contains('detached');
		var sel = keySelectors[name][musicMode ? 1 : 0];
		return document.querySelector(sel) || document.querySelector(keySelectors[name][0]);
	}
	function keyTouch(name, type) {
		var el = keyButton(name);
		if (!el) { return; }
		var r = el.getBoundingClientRect();
		synthTouch(type, el, r.left + r.width / 2, r.top + r.height / 2, 4242);
	}
	document.addEventListener('keydown', function (e) {
		var tag = e.target && e.target.tagName;
		if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') { return; }
		var name = keyMap[e.key];
		if (!name) { return; }
		e.preventDefault();
		if (keysDown[name]) { return; }
		keysDown[name] = true;
		keyTouch(name, 'touchstart');
	}, false);
	document.addEventListener('keyup', function (e) {
		var name = keyMap[e.key];
		if (!name || !keysDown[name]) { return; }
		keysDown[name] = false;
		keyTouch(name, 'touchend');
	}, false);

	/* ------------------------------------------------------------------ */
	/* Boot                                                               */
	/* ------------------------------------------------------------------ */
	function boot() {
		layout();
		watchFullscreen();
		restoreAlarms();
		if (window.requestAnimationFrame) {
			window.requestAnimationFrame(layout);
		}
	}
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', boot);
	} else {
		boot();
	}
	window.addEventListener('resize', layout);
	window.addEventListener('orientationchange', function () {
		setTimeout(layout, 50);
		setTimeout(layout, 350);
	});
	if (window.visualViewport) {
		window.visualViewport.addEventListener('resize', layout);
	}

	if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
		window.addEventListener('load', function () {
			navigator.serviceWorker.register('sw.js').catch(function () {});
		});
	}
})();
