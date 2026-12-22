/* Beemo 2.2.15 — web shim layer.
   Loaded BEFORE the original app code. The original www/ HTML/CSS/JS is
   reused as-is; this file provides everything Cordova/PhoneGap used to
   provide (LowLatencyAudio, MicLevel, camera, notifications, IAP, ...)
   using plain web APIs, plus the fullscreen scaling for modern iPhones.
   v8: Select troca só a voz (dublado pt-BR / inglês original, textos
   sempre pt-BR); playback confiável com fila/retry e unlock em lotes.
   v9: clique físico em todo botão da faceplate no aperto (direcional
   e botões com sons diferentes derivados dos clipes originais de UI),
   sem duplicar o clique de ação do mesmo aperto.
   v12: Music abre sem esperar o preload das 57 notas (gate de até
   10s no iPhone) e nota/loop toca sob demanda no toque.
   v13: anti-lag — fila de voz com prazo curto e sem prorrogação,
   som para ao sair do app, preload leve (só o 1º elemento carrega),
   unlock sem varrer todos os pools a cada toque. Versão visível na
   tela de boot sobe a cada publicação (regra do Rodrigo). */
(function () {
	'use strict';

	var BeemoWeb = window.BeemoWeb = {
		version: 'v13',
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
		return fetch(voicePath(path))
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

	/* ------------------------------------------------------------------ */
	/* Voz: dublagem pt-BR liga/desliga no primeiro Select (o azul        */
	/* alongado da esquerda, embaixo da faceplate). Ligado = falas        */
	/* dubladas nos caminhos originais; desligado = falas originais em    */
	/* inglês em en/<mesmo caminho> (lite/Space: arquivos reais; pacote   */
	/* texto: chunks assets-en-*.js baixados só no primeiro              */
	/* desligamento, fora do precache). Reações/música/efeitos/cliques    */
	/* são únicos e nunca duplicam. Textos da tela NÃO mudam: sempre      */
	/* pt-BR, a chave troca só a voz. Padrão: dublado ligado; estado      */
	/* persistido no storage seguro do shim (BMO_dublado). Feedback:      */
	/* uiconfirm (menu_select) ao ligar, uicancel (menu_cancel) ao        */
	/* desligar — cliques originais, pelo mesmo caminho confiável.        */
	/* ------------------------------------------------------------------ */
	var SPEECH_PATHS = {
		'alarms/audio/Alarms01.mp3': 1,
		'alarms/audio/alarm_LSP.mp3': 1,
		'alarms/audio/alarm_adventuretime.mp3': 1,
		'alarms/audio/alarm_beemo.mp3': 1,
		'alarms/audio/alarm_bus.mp3': 1,
		'alarms/audio/alarm_class.mp3': 1,
		'alarms/audio/alarm_generic.mp3': 1,
		'alarms/audio/alarm_iceking.mp3': 1,
		'alarms/audio/alarm_lesson.mp3': 1,
		'alarms/audio/alarm_lunchtime.mp3': 1,
		'alarms/audio/alarm_practise.mp3': 1,
		'alarms/audio/alarm_princessbubblegum.mp3': 1,
		'alarms/audio/alarm_snack.mp3': 1,
		'alarms/audio/alarm_wake.mp3': 1,
		'audio/games/General_Games01_whoWantsToPlayVideoGames.mp3': 1,
		'audio/games/General_Games02_madeThisJustForYou.mp3': 1,
		'audio/games/General_Games11_thatWasAWESOME.mp3': 1,
		'audio/games/General_Games29_PONEAGE.mp3': 1,
		'audio/games/Player_Lose01_iWin.mp3': 1,
		'audio/games/Player_Lose02_beemoWins.mp3': 1,
		'audio/games/Player_Lose03_bowToSensei.mp3': 1,
		'audio/games/Player_Lose04_BeemoNo_1.mp3': 1,
		'audio/games/Player_Lose05_TotalDomination.mp3': 1,
		'audio/games/Player_Lose06_betterLuckNextTime.mp3': 1,
		'audio/games/Player_Lose09_GAMEOVER.mp3': 1,
		'audio/games/Player_Win01_defeated_notDeleted.mp3': 1,
		'audio/games/Player_Win02_youWin.mp3': 1,
		'audio/games/Player_Win03_player1No1.mp3': 1,
		'audio/games/Player_Win04_NiceJob.mp3': 1,
		'audio/games/Player_Win05_youWonIt.mp3': 1,
		'audio/games/Player_Win06_congratulations.mp3': 1,
		'audio/games/Player_Win07_VICTORY.mp3': 1,
		'audio/games/Player_Win09_DoYouWantToPLayAgain.mp3': 1,
		'audio/help/HELP_App_Instructions04_d_pad.mp3': 1,
		'audio/help/HELP_App_Instructions05_select_btn.mp3': 1,
		'audio/help/HELP_App_Instructions06_mainMenu_btn.mp3': 1,
		'audio/help/HELP_App_push_triangle_Btn.mp3': 1,
		'audio/help/HELP_Other29_touch_menu_items_alt.mp3': 1,
		'audio/intro/HELP_App_Instructions02_touchMenu_items.mp3': 1,
		'audio/intro/Intro02_Hello_ItsMeBEEMO.mp3': 1,
		'audio/reactions/Game_Select09_Lets_Play.mp3': 1,
		'audio/reactions/Intro01_HELLO_there.mp3': 1,
		'audio/reactions/Intro06_Its_beemo_Time.mp3': 1,
		'audio/reactions/Poke05_MyFace.mp3': 1,
		'audio/reactions/Poke06_BeGentle.mp3': 1,
		'audio/reactions/Poke07_knockItOff.mp3': 1,
		'audio/reactions/Poke08_whyAreYouPoking.mp3': 1,
		'audio/reactions/Shake04_thatWasFun.mp3': 1,
		'audio/reactions/Shake05_DancingMachine.mp3': 1,
		'audio/reactions/Shake06_dontShakeMeTooHard.mp3': 1,
		'audio/reactions/Shake07_easyOnTheMerch.mp3': 1,
		'audio/reactions/Shake09_pleaseStopShakingBeemo.mp3': 1,
		'audio/reactions/Tickle01_ThatTickles1.mp3': 1,
		'audio/reactions/Tickle01_ThatTickles2.mp3': 1,
		'audio/reactions/Tickle05_cutThatOut.mp3': 1,
		'audio/reactions/Tickle06_tooMuchTickling.mp3': 1,
		'camera/audio/Camera01_camera.mp3': 1,
		'camera/audio/Camera02_beemoIsCamera.mp3': 1,
		'camera/audio/Camera05_beemoCam.mp3': 1,
		'football/audio/Game_Select03_proFootball1861.mp3': 1,
		'football/audio/Game_Select04_profootball_alt2.mp3': 1,
		'football/audio/Game_Select05_proFootball_alt1.mp3': 1,
		'help/audio/Other03_word.mp3': 1,
		'help/audio/Other18_makeAChoice.mp3': 1,
		'help/audio/Other19_touchYourChoice.mp3': 1,
		'kompy/audio/Game_Select01_KompiesKastle.mp3': 1,
		'kompy/audio/General_Games04_kompiesKastle_alt1.mp3': 1,
		'music/audio/Music01_MUSIC.mp3': 1,
		'music/audio/Music02_MakeMusicWithCircuitBoard.mp3': 1,
		'music/audio/Music04_Like8bit.mp3': 1,
		'music/audio/Music05_danceParty.mp3': 1,
		'music/audio/Music06_thatOneTickled.mp3': 1,
		'music/audio/Music07_soundsGood.mp3': 1,
		'music/audio/Music10_chipTunes.mp3': 1,
		'music/audio/Music11_bendCircuits.mp3': 1,
		'parade/audio/Conversation_Parade_Bored02.mp3': 1,
		'parade/audio/Conversation_Parade_Bored04.mp3': 1,
		'parade/audio/Conversation_Parade_Bored05.mp3': 1,
		'parade/audio/Conversation_Parade_Bored06.mp3': 1,
		'parade/audio/Conversation_Parade_Bored07.mp3': 1,
		'parade/audio/Conversation_Parade_Bored08.mp3': 1,
		'parade/audio/Conversation_Parade_Bored09.mp3': 1,
		'parade/audio/Conversation_Parade_Bored10.mp3': 1,
		'parade/audio/Conversation_Parade_Bored11.mp3': 1,
		'parade/audio/Conversation_Parade_Bored12.mp3': 1,
		'parade/audio/Conversation_Parade_Bored13.mp3': 1,
		'parade/audio/Conversation_Parade_Bored15.mp3': 1,
		'parade/audio/Conversation_Parade_Bored16.mp3': 1,
		'parade/audio/Conversation_Parade_Interested01.mp3': 1,
		'parade/audio/Conversation_Parade_Interested02.mp3': 1,
		'parade/audio/Conversation_Parade_Interested03.mp3': 1,
		'parade/audio/Conversation_Parade_Interested04.mp3': 1,
		'parade/audio/Conversation_Parade_Interested07.mp3': 1,
		'parade/audio/Conversation_Parade_Interested08.mp3': 1,
		'parade/audio/Conversation_Parade_Interested09.mp3': 1,
		'parade/audio/Conversation_Parade_Interested10.mp3': 1,
		'parade/audio/Conversation_Parade_Interested11.mp3': 1,
		'parade/audio/Conversation_Parade_Interested12.mp3': 1,
		'parade/audio/Conversation_Parade_Interested13.mp3': 1,
		'parade/audio/Conversation_Parade_Interested14.mp3': 1,
		'parade/audio/Conversation_Parade_Interested15.mp3': 1,
		'parade/audio/Conversation_Parade_Interested16.mp3': 1,
		'parade/audio/Conversation_Parade_Random01.mp3': 1,
		'parade/audio/Conversation_Parade_Random03.mp3': 1,
		'parade/audio/Conversation_Parade_Sleep01.mp3': 1,
		'parade/audio/Conversation_Parade_Sleep02.mp3': 1,
		'parade/audio/Conversation_Parade_Sleep03.mp3': 1,
		'parade/audio/Conversation_Parade_Sleep04.mp3': 1,
		'parade/audio/Conversation_Parade_Starters01.mp3': 1,
		'parade/audio/Conversation_Parade_Starters02.mp3': 1,
		'parade/audio/Conversation_Parade_Starters03.mp3': 1,
		'parade/audio/Conversation_Parade_Starters04.mp3': 1,
		'parade/audio/Conversation_Parade_Starters05.mp3': 1,
		'parade/audio/Conversation_Parade_Starters06.mp3': 1,
		'parade/audio/Conversation_Parade_Starters07.mp3': 1,
		'parade/audio/Conversation_Parade_Starters08.mp3': 1,
		'parade/audio/Conversation_Parade_Starters09.mp3': 1,
		'parade/audio/Conversation_Parade_Starters10.mp3': 1,
		'parade/audio/Conversation_Parade_Starters11.mp3': 1,
		'parade/audio/Conversation_Parade_Starters12.mp3': 1,
		'parade/audio/Conversation_Parade_Starters13.mp3': 1,
		'parade/audio/Conversation_Parade_Starters14.mp3': 1,
		'parade/audio/Conversation_Parade_Starters15.mp3': 1,
		'parade/audio/Conversation_Parade_Starters16.mp3': 1,
		'parade/audio/Conversation_Parade_Starters17.mp3': 1,
		'parade/audio/Conversation_Parade_Starters18.mp3': 1,
		'parade/audio/Conversation_Parade_Starters19.mp3': 1,
		'parade/audio/Conversation_Parade_Starters20.mp3': 1,
		'parade/audio/Conversation_Parade_Starters21.mp3': 1,
		'parade/audio/Conversation_Parade_Starters22.mp3': 1,
		'parade/audio/Conversation_Parade_Starters23.mp3': 1,
		'parade/audio/Conversation_Parade_Starters24.mp3': 1,
		'parade/audio/Conversation_Parade_Starters25.mp3': 1,
		'parade/audio/Conversation_Parade_Starters26.mp3': 1,
		'parade/audio/Conversation_Parade_Starters27.mp3': 1,
		'parade/audio/Conversation_Parade_Starters28.mp3': 1,
		'parade/audio/Conversation_Parade_Starters29.mp3': 1,
		'parade/audio/Conversation_Parade_Starters30.mp3': 1,
		'parade/audio/Conversation_Parade_Starters31.mp3': 1,
		'parade/audio/Conversation_Parade_Wake01.mp3': 1,
		'parade/audio/Conversation_Parade_Wake02.mp3': 1,
		'parade/audio/Conversation_Parade_Wake03.mp3': 1,
		'parade/audio/Conversation_Parade_Wake04.mp3': 1,
		'parade/audio/Game_Select07_ConversationParade.mp3': 1,
		'parade/audio/Game_Select08_conversationParade_alt.mp3': 1,
		'ringtones/audio/CheckPlease_FINAL.mp3': 1,
		'ringtones/audio/DramaBomb_FINAL.mp3': 1,
		'ringtones/audio/Finn_PartyStarted_FINAL.mp3': 1,
		'ringtones/audio/HeyGirlHeyGirl_FINAL.mp3': 1,
		'ringtones/audio/PunchaYoBuns_FINAL.mp3': 1,
		'ringtones/audio/Ringtones01_ringtones.mp3': 1,
		'ringtones/audio/Ringtones02_ringRingRing.mp3': 1,
		'soundboard/audio/MainMenu_Soundboard01.mp3': 1,
		'soundboard/audio/MainMenu_soundboard_Promotion10.mp3': 1,
		'soundboard/audio/Soundboard04_lookWhosTalking.mp3': 1,
		'soundboard/audio/bmo/Camera13.mp3': 1,
		'soundboard/audio/bmo/General_Games01.mp3': 1,
		'soundboard/audio/bmo/Intro06.mp3': 1,
		'soundboard/audio/bmo/Music05.mp3': 1,
		'soundboard/audio/bmo/Player_Win06.mp3': 1,
		'soundboard/audio/bmo/Shake05.mp3': 1,
		'soundboard/audio/bubblegum/12_ThatWasAwesome.mp3': 1,
		'soundboard/audio/bubblegum/13_WhatHaveYouDone.mp3': 1,
		'soundboard/audio/bubblegum/14_WhatTheHey.mp3': 1,
		'soundboard/audio/bubblegum/15_WhatWasPoint.mp3': 1,
		'soundboard/audio/bubblegum/16_YouGuysBest.mp3': 1,
		'soundboard/audio/bubblegum/1_AthenasIn.mp3': 1,
		'soundboard/audio/bubblegum/2_AwFudge.mp3': 1,
		'soundboard/audio/bubblegum/3_Awesome.mp3': 1,
		'soundboard/audio/bubblegum/4_BeCareful.mp3': 1,
		'soundboard/audio/bubblegum/5_CheckPlease.mp3': 1,
		'soundboard/audio/bubblegum/6_ILovePink.mp3': 1,
		'soundboard/audio/bubblegum/7_LookOut.mp3': 1,
		'soundboard/audio/bubblegum/8_MySpaghetti.mp3': 1,
		'soundboard/audio/bubblegum/9_NoHardFeelings.mp3': 1,
		'soundboard/audio/finn/10_ReleaseFinnBomb.mp3': 1,
		'soundboard/audio/finn/11_SeeYouNightosphere.mp3': 1,
		'soundboard/audio/finn/12_Skadow.mp3': 1,
		'soundboard/audio/finn/13_SoProtected.mp3': 1,
		'soundboard/audio/finn/14_SuperGood.mp3': 1,
		'soundboard/audio/finn/15_ThankYouPB.mp3': 1,
		'soundboard/audio/finn/16_ThatsGross.mp3': 1,
		'soundboard/audio/finn/18_YayKnights.mp3': 1,
		'soundboard/audio/finn/1_Bam.mp3': 1,
		'soundboard/audio/finn/2_ComeOverHere.mp3': 1,
		'soundboard/audio/finn/3_Diggy.mp3': 1,
		'soundboard/audio/finn/5_ItsVampire.mp3': 1,
		'soundboard/audio/finn/6_MathThis.mp3': 1,
		'soundboard/audio/finn/7_NoOneFlicks.mp3': 1,
		'soundboard/audio/finn/8_OhGlobMan.mp3': 1,
		'soundboard/audio/finn/9_PooBrain.mp3': 1,
		'soundboard/audio/iceking/10_SoiledTunic.mp3': 1,
		'soundboard/audio/iceking/11_StillNotHappy.mp3': 1,
		'soundboard/audio/iceking/12_WantHappy.mp3': 1,
		'soundboard/audio/iceking/1_BeautifulPrincess.mp3': 1,
		'soundboard/audio/iceking/3_IceKingFine.mp3': 1,
		'soundboard/audio/iceking/4_IsSomeone.mp3': 1,
		'soundboard/audio/iceking/5_NeverTakeAlive.mp3': 1,
		'soundboard/audio/iceking/7_RaisedFrostyDander.mp3': 1,
		'soundboard/audio/iceking/9_Smooth.mp3': 1,
		'soundboard/audio/jake/10_ThisHorseWhack.mp3': 1,
		'soundboard/audio/jake/11_TossJakesploder.mp3': 1,
		'soundboard/audio/jake/12_WhatABumbleberry.mp3': 1,
		'soundboard/audio/jake/1_CheckPlease.mp3': 1,
		'soundboard/audio/jake/2_DieUnholy.mp3': 1,
		'soundboard/audio/jake/3_FinnJakeStyle.mp3': 1,
		'soundboard/audio/jake/4_OhMyGrod.mp3': 1,
		'soundboard/audio/jake/5_Romance.mp3': 1,
		'soundboard/audio/jake/6_ScaresFilling.mp3': 1,
		'soundboard/audio/jake/7_Skadow.mp3': 1,
		'soundboard/audio/jake/8_Suspense.mp3': 1,
		'soundboard/audio/jake/9_TakeBath.mp3': 1,
		'soundboard/audio/lsp/10_WhatTheLump.mp3': 1,
		'soundboard/audio/lsp/11_WhatTheStuff.mp3': 1,
		'soundboard/audio/lsp/12_WhyDoThat.mp3': 1,
		'soundboard/audio/lsp/1_DramaBomb.mp3': 1,
		'soundboard/audio/lsp/2_GetTouchFeelings.mp3': 1,
		'soundboard/audio/lsp/3_HeyImHere.mp3': 1,
		'soundboard/audio/lsp/4_LookHot.mp3': 1,
		'soundboard/audio/lsp/5_OhMyGlob.mp3': 1,
		'soundboard/audio/lsp/6_OhYeah.mp3': 1,
		'soundboard/audio/lsp/7_Smooth.mp3': 1,
		'soundboard/audio/lsp/8_ThisBod.mp3': 1,
		'soundboard/audio/lsp/9_TimeLife.mp3': 1,
		'soundboard/audio/marceline/MarcieAudio_01.mp3': 1,
		'soundboard/audio/marceline/MarcieAudio_02.mp3': 1,
		'soundboard/audio/marceline/MarcieAudio_03.mp3': 1,
		'soundboard/audio/marceline/MarcieAudio_04.mp3': 1,
		'soundboard/audio/marceline/MarcieAudio_05.mp3': 1,
		'soundboard/audio/marceline/MarcieAudio_06.mp3': 1,
		'soundboard/audio/marceline/MarcieAudio_07.mp3': 1,
		'soundboard/audio/marceline/MarcieAudio_08.mp3': 1,
		'soundboard/audio/marceline/MarcieAudio_09.mp3': 1,
		'soundboard/audio/marceline/MarcieAudio_10.mp3': 1,
		'wallpaper/audio/MainMenu_Wallpapers01.mp3': 1,
		'wallpaper/audio/Wallpapers02_putThemOnYourScreen.mp3': 1,
		'wallpaper/audio/Wallpapers03_paperAllOverYourWall.mp3': 1,
		'wallpaper/audio/Wallpapers04_specialWallpapers.mp3': 1
	};
	var UI_PATHS = {
		'audio/ui/menu_select.mp3': 'uiconfirm',
		'audio/ui/menu_select2.mp3': 'uiselect',
		'audio/ui/menu_cancel.mp3': 'uicancel'
	};
	/* Clique físico da faceplate (v9): todo aperto faz clique na hora,
	   dentro ou fora de menu/jogo. Sons derivados dos clipes originais
	   de UI, só com altura/volume próprios por botão (playbackRate no
	   elemento nativo; nenhum arquivo novo, nenhum som de fora):
	   direcional = menu_select2 na altura original; botões = outro
	   clipe ou outra altura, para distinguir do direcional de ouvido.
	   Volume discreto, abaixo da voz; pool próprio por som, então o
	   clique nunca atrasa nem corta fala. O primeiro Select não tem
	   entrada aqui: o clique dele é o feedback confirmar/cancelar da
	   chave de dublagem, tocado já no touchstart (um som por aperto). */
	var CLICK_DEFS = {
		phys_dpad:     { path: 'audio/ui/menu_select2.mp3', rate: 1.00, volume: 1.00 },
		phys_triangle: { path: 'audio/ui/menu_cancel.mp3',  rate: 1.18, volume: 1.00 },
		phys_red:      { path: 'audio/ui/menu_select.mp3',  rate: 1.00, volume: 1.00 },
		phys_green:    { path: 'audio/ui/menu_select.mp3',  rate: 1.28, volume: 1.00 },
		phys_menu:     { path: 'audio/ui/menu_select2.mp3', rate: 0.82, volume: 1.00 },
		phys_select2:  { path: 'audio/ui/menu_cancel.mp3',  rate: 0.88, volume: 1.00 }
	};
	var BUTTON_CLICKS = {
		up: 'phys_dpad', down: 'phys_dpad',
		left: 'phys_dpad', right: 'phys_dpad',
		triangle: 'phys_triangle', red: 'phys_red',
		green: 'phys_green', menu: 'phys_menu',
		select2: 'phys_select2'
	};
	/* Enquanto um clique físico acabou de tocar, o clique de ação do
	   mesmo aperto (uiselect/uiconfirm/uicancel do menu etc.) é
	   suprimido: um clique só por aperto, sem dois sobrepostos. */
	var suppressUiUntil = 0;
	var suppressFeedbackUntil = 0;
	function voiceStorage() {
		return window.BeemoStorage || window.__bmoStorage || null;
	}
	var dubbed = true;
	try {
		var savedDub = voiceStorage() && voiceStorage().getItem('BMO_dublado');
		if (savedDub === 'false' || savedDub === '0') { dubbed = false; }
	} catch (e) { dubbed = true; }
	function isSpeechPath(path) { return !!SPEECH_PATHS[path]; }
	function isReliablePath(path) { return isSpeechPath(path) || !!UI_PATHS[path]; }
	function voicePath(path) {
		return (!dubbed && isSpeechPath(path)) ? 'en/' + path : path;
	}
	/* v14: asset sob demanda. No pacote texto (GitHub) os binários
	   vivem em chunks base64 por módulo e só o core carrega na
	   abertura; pedir um som de módulo (ou o inglês do Select)
	   baixa só o chunk dele. Lite/Space: arquivos reais, resolve
	   na hora. Era o parse de 42MB de base64 a cada abertura —
	   heap de 104MB contra 10MB do lite — que travava o iPhone. */
	function ensureAsset(path) {
		if (window.BeemoEnsureAsset) {
			return window.BeemoEnsureAsset(path);
		}
		return Promise.resolve();
	}
	function ensureEnglish() {
		return ensureAsset('en/audio/intro/Intro02_Hello_ItsMeBEEMO.mp3');
	}

	var clips = {}; /* id -> entry {canonical, path, voices, pool, pending...} */
	var extraAudio = []; /* native elements owned elsewhere (Kompy) */
	window.BeemoWeb.registerAudio = function (el) {
		if (el && extraAudio.indexOf(el) < 0) {
			el.muted = false; el.volume = 1;
			el._beemoUnlocked = false; el._beemoPlaying = false;
			el._beemoPriority = 3;
			extraAudio.push(el);
		}
	};

	function makeElement(path, priority, volume, rate) {
		var el = document.createElement('audio');
		el.preload = 'none'; /* v13: preload auto em centenas de elementos pesava tudo */
		el.playsInline = true;
		el.muted = false;
		el._beemoVolume = (volume == null ? 1 : volume);
		el._beemoRate = (rate == null ? 1 : rate);
		el.volume = el._beemoVolume;
		try { el.playbackRate = el._beemoRate; } catch (e) {}
		el.src = path;
		el._beemoUnlocked = false;
		el._beemoPlaying = false;
		el._beemoPriority = priority;
		el.addEventListener('ended', function () { el._beemoPlaying = false; });
		el.addEventListener('pause', function () {
			if (!el._beemoUnlocking) { el._beemoPlaying = false; }
		});
		return el;
	}

	/* Playback confiável: fala/clique nunca é descartado em silêncio.   */
	/* Se o clipe ainda não carregou (preload lento, watchdog do módulo, */
	/* chunks de inglês baixando) ou o play() é rejeitado (pool criado   */
	/* depois do gesto, iOS), o pedido entra em fila por clipe e         */
	/* retenta em intervalos curtos e imediatamente no próximo           */
	/* toque/gesto, até um timeout generoso. stop()/unload()/troca de    */
	/* voz cancelam a fila (generation), então nada velho toca depois.   */
	var RETRY_DELAYS = [300, 600, 1200, 2400, 4000];
	function clearPending(entry) {
		if (entry.pending && entry.pending.timer) {
			clearTimeout(entry.pending.timer);
		}
		entry.pending = null;
	}
	function stopEntry(entry) {
		if (!entry) { return; }
		entry.generation++;
		clearPending(entry);
		entry.pool.forEach(function (el) {
			el._beemoPlaying = false;
			el.loop = false;
			/* v15: sem seek aqui. Nota do Music faz prestop+play a
			   cada toque: dois seeks por toque no iOS = latencia.
			   Quem busca e o attemptPlay, uma vez, e so se o
			   elemento nao terminou (play apos ended ja recomeca). */
			try { el.pause(); } catch (e) {}
		});
	}
	function scheduleRetry(entry) {
		var pending = entry.pending;
		if (!pending || pending.timer) { return; }
		if (Date.now() > pending.deadline) {
			if (window.console && console.log) {
				console.log('Beemo voz: desistindo de ' + entry.id +
					' após timeout generoso sem conseguir tocar');
			}
			clearPending(entry);
			return;
		}
		var delay = RETRY_DELAYS[Math.min(pending.attempts, RETRY_DELAYS.length - 1)];
		pending.timer = setTimeout(function () {
			pending.timer = null;
			attemptPlay(entry);
		}, delay);
	}
	function attemptPlay(entry) {
		var pending = entry.pending;
		if (!pending || pending.generation !== entry.generation) { return; }
		/* v15: um toque = um som. Sem esta trava, o retryPending do
		   touchstart seguinte (ou o timer) chamava attemptPlay de novo
		   enquanto a promessa do play() ainda nao tinha resolvido --
		   a nota do Music tocava DUAS vezes juntas, provado no
		   harness (retryPending 1-11ms depois do play original). */
		if (pending.inFlight) { return; }
		if (Date.now() > pending.deadline) { scheduleRetry(entry); return; }
		if (!entry.pool.length || entry.failed) {
			/* v12: espera só o POOL existir (elementos criados),
			   não o loadeddata do preload. No iPhone o preload de
			   <audio> é só uma dica e loadeddata pode não disparar
			   sem play() no gesto -- esperar ele aqui prendia a
			   nota do Music até o timeout do loadClip, mesmo com o
			   dedo já no botão. Com o elemento criado, o play()
			   abaixo é quem carrega e toca, ainda perto do gesto;
			   rejeição entra no retry normal. Chunks de inglês
			   continuam segurando o pool até baixar. */
			if (pending.waitingLoad) { return; }
			pending.waitingLoad = true;
			loadClip(entry.id, entry.canonical, entry.voices);
			var current = clips[entry.id] || entry;
			var waitPool = current.poolReady || current.ready;
			waitPool.then(function () {
				pending.waitingLoad = false;
				if (entry.pending === pending) { attemptPlay(entry); }
			}, function () {
				pending.waitingLoad = false;
				if (entry.pending === pending) {
					pending.attempts++;
					scheduleRetry(entry);
				}
			});
			return;
		}
		/* Prefer a paused element; steal round-robin when all busy. */
		var el = null;
		for (var i = 0; i < entry.pool.length; i++) {
			var cand = entry.pool[(entry.next + i) % entry.pool.length];
			if (!cand._beemoPlaying) {
				el = cand;
				entry.next = (entry.next + i + 1) % entry.pool.length;
				break;
			}
		}
		if (!el) {
			el = entry.pool[entry.next % entry.pool.length];
			entry.next = (entry.next + 1) % entry.pool.length;
		}
		el.loop = !!pending.loop;
		el.muted = false;
		el.volume = (el._beemoVolume == null ? 1 : el._beemoVolume);
		try { el.playbackRate = el._beemoRate || 1; } catch (e) {}
		el._beemoPlaying = true;
		if (el.readyState > 0 && el.currentTime > 0.05 && !el.ended) {
			try { el.currentTime = 0; } catch (e) {}
		}
		pending.inFlight = true;
		var p;
		try { p = el.play(); } catch (e) {
			pending.inFlight = false;
			el._beemoPlaying = false;
			pending.attempts++;
			scheduleRetry(entry);
			return;
		}
		if (p && p.then) {
			p.then(function () {
				pending.inFlight = false;
				el._beemoUnlocked = true;
				if (entry.pending === pending) { clearPending(entry); }
			}, function () {
				pending.inFlight = false;
				el._beemoPlaying = false;
				el._beemoUnlocked = false;
				if (entry.pending === pending) {
					pending.attempts++;
					scheduleRetry(entry);
				}
			});
		} else {
			pending.inFlight = false;
			el._beemoUnlocked = true;
			clearPending(entry);
		}
	}
	function requestPlay(id, loop, force) {
		var entry = clips[id];
		if (!entry) { return; }
		/* Clique de ação logo depois do clique físico do mesmo aperto:
		   suprimido (um clique só). force = feedback do Select. */
		if (!force && !entry.click &&
				(id === 'uiselect' || id === 'uiconfirm' || id === 'uicancel') &&
				Date.now() < suppressUiUntil) {
			return;
		}
		/* Voz trocou depois do preload: recarrega na fonte nova e a
		   próxima fala já sai no idioma escolhido, sem reiniciar. */
		if (entry.path !== voicePath(entry.canonical)) {
			loadClip(id, entry.canonical, entry.voices);
			entry = clips[id];
		}
		if (loop && entry.pool.some(function (el) {
			return el._beemoPlaying && el.loop;
		})) { return; }
		/* Fala nova cancela fala represada antiga: nada de rajada de
		   sons velhos tocando todos de uma vez na abertura. */
		if (isSpeechPath(entry.canonical)) {
			Object.keys(clips).forEach(function (otherId) {
				var other = clips[otherId];
				if (other !== entry && other.pending &&
						isSpeechPath(other.canonical)) {
					clearPending(other);
				}
			});
		}
		clearPending(entry);
		entry.pending = {
			loop: !!loop,
			generation: entry.generation,
			attempts: 0,
			timer: null,
			waitingLoad: false,
			/* Clique físico atrasado demais não faz sentido: prazo
			   curto; fala/clique de ação mantêm o prazo generoso. */
			deadline: Date.now() + (entry.click ? 900 :
				(entry.reliable ? 20000 : 8000))
		};
		attemptPlay(entry);
	}
	function retryPending() {
		Object.keys(clips).forEach(function (id) {
			var entry = clips[id];
			if (!entry.pending || entry.click) { return; }
			if (entry.pending.timer) {
				clearTimeout(entry.pending.timer);
				entry.pending.timer = null;
			}
			/* v13: gesto novo retenta, mas NÃO prorroga o prazo —
			   prorrogar fazia fala represada tocar muito depois,
			   já fora do módulo/app. Venceu o prazo, descarta. */
			if (Date.now() > entry.pending.deadline) {
				clearPending(entry);
				return;
			}
			attemptPlay(entry);
		});
	}

	/* Unlock UNMUTED dentro do gesto, em lotes pequenos (máx. 4 por    */
	/* gesto, cliques > falas > resto): dezenas de play() simultâneos    */
	/* faziam o iOS rejeitar parte e a voz sumia de forma intermitente.  */
	/* Os próximos toques continuam o lote; play real pendente retenta   */
	/* antes de qualquer unlock decorativo.                              */
	/* v14: sem destrave decorativo. O play/pause em elementos de
	   clique a cada toque custava decode/seek no meio do gesto e
	   virava rajada de sonzinhos; o clique físico toca no próprio
	   aperto (gesto) e destrava o elemento dele, e a fala tem
	   fila/retry retentada no toque. Toque só retenta pendentes. */
	function unlockAudio() {
		retryPending();
	}
	/* Every tap/click/key is a chance to unlock + retry (passive,      */
	/* never preventDefault, never synthesizes clicks: no ghost taps).  */
	var gestureDone = false;
	var lastGestureAt = 0;
	function onGesture() {
		/* Um toque só gera touchstart+pointerdown+touchend+pointerup+
		   click: sem dedupe, o destrave rodava 5x por toque e dezenas
		   de elementos davam play/pause audível em rajada na abertura
		   (os "sonzinhos batendo no rosto"). Um destrave por toque. */
		var now = Date.now();
		if (now - lastGestureAt < 600) { return; }
		lastGestureAt = now;
		unlockAudio();
		if (!gestureDone) {
			gestureDone = true;
			if (window.BeemoWeb.requestMotionPermission) {
				window.BeemoWeb.requestMotionPermission();
			}
		}
	}
	window.__bmoUnlockAudio = unlockAudio;
	/* v14: um handler só por toque (touchstart). Antes eram cinco
	   (touchstart+pointerdown+touchend+pointerup+click) disputando
	   o mesmo gesto no iPhone. */
	document.addEventListener('touchstart', onGesture, { passive: true });
	document.addEventListener('keydown', onGesture, false);

	function loadClip(id, canonicalPath, voices) {
		var resolved = voicePath(canonicalPath);
		var entry = clips[id];
		if (entry && entry.path === resolved && !entry.failed) {
			return entry.ready;
		}
		var count = Math.min(4, Math.max(1, voices || 1));
		if (entry && entry.path === resolved && entry.failed) {
			/* Recarrega no mesmo entry: a fila de play pendente
			   sobrevive e retenta quando a fonte nova chegar. */
			entry.failed = false;
			entry.pool.forEach(function (el) {
				el._beemoPlaying = false;
				try { el.pause(); } catch (e) {}
			});
			entry.pool = [];
		} else {
			if (entry) { stopEntry(entry); }
			entry = clips[id] = {
			id: id,
			canonical: canonicalPath,
			path: resolved,
			voices: count,
			pool: [],
			next: 0,
			ready: null,
			pending: null,
			generation: 0,
			failed: false,
			click: !!CLICK_DEFS[id],
			volume: CLICK_DEFS[id] ? CLICK_DEFS[id].volume : 1,
			rate: CLICK_DEFS[id] ? CLICK_DEFS[id].rate : 1,
			reliable: isReliablePath(canonicalPath),
			priority: (UI_PATHS[canonicalPath] || CLICK_DEFS[id]) ? 0 :
				(isSpeechPath(canonicalPath) ? 1 : 2)
			};
		}
		/* poolReady: elementos criados (play sob demanda já pode
		   acontecer). ready: preload "terminou" (loadeddata ou
		   timeout) -- só o preloadSet/callback espera isso, nunca
		   um toque. */
		entry.poolReady = ensureAsset(resolved).then(function () {
			if (clips[id] !== entry) { return entry; } /* voz trocou no meio */
			for (var i = 0; i < count; i++) {
				entry.pool.push(makeElement(resolved, entry.priority, entry.volume, entry.rate));
			}
			return entry;
		});
		entry.ready = entry.poolReady.then(function () {
			if (clips[id] !== entry || !entry.pool.length) { return entry; }
			/* Ready when the first element can play; a load error fails
			   the preload (same contract as before), but a slow network
			   must not hang the app: after 3s resolve anyway (v12:
			   era 8s; com 57 notas em lotes de 6 isso virava dezenas
			   de segundos de preload no iPhone) — a queued play keeps
			   retrying until it actually sounds. */
			return new Promise(function (resolve, reject) {
				var first = entry.pool[0];
				var settled = false;
				var timer = setTimeout(function () {
					if (!settled) { settled = true; cleanup(); resolve(entry); }
				}, 700); /* v13: era 3s; preload é dica, não gate */
				function cleanup() {
					clearTimeout(timer);
					first.removeEventListener('canplaythrough', ok);
					first.removeEventListener('loadeddata', ok);
					first.removeEventListener('error', bad);
				}
				function ok() {
					if (!settled) { settled = true; cleanup(); resolve(entry); }
				}
				function bad() {
					if (!settled) {
						settled = true; cleanup();
						entry.failed = true;
						reject(new Error('audio load ' + resolved));
					}
				}
				first.addEventListener('canplaythrough', ok);
				first.addEventListener('loadeddata', ok);
				first.addEventListener('error', bad);
				/* v13: só o primeiro elemento carrega no preload;
				   os outros nascem sob demanda no play. Carregar
				   todos os pools de todos os módulos era o lag. */
				try { first.load(); } catch (e) {}
				if (first.readyState >= 2) { ok(); }
			});
		});
		/* Quem pediu play sem preload não pode gerar unhandled
		   rejection; preload de verdade anexa os próprios handlers. */
		entry.ready.catch(function () {});
		return entry.ready;
	}

	/* v13: sair do app cala tudo — pendentes cancelados, loops e
	   falas pausados. Sem isso o som continuava depois de sair. */
	function stopAllAudio() {
		Object.keys(clips).forEach(function (id) { stopEntry(clips[id]); });
		extraAudio.forEach(function (el) {
			el._beemoPlaying = false;
			el.loop = false;
			try { el.pause(); } catch (e) {}
		});
	}
	window.BeemoWeb.stopAllAudio = stopAllAudio;
	function stopSpeech() {
		Object.keys(clips).forEach(function (id) {
			if (isSpeechPath(clips[id].canonical)) { stopEntry(clips[id]); }
		});
	}
	function playFeedback(id, path) {
		if (!clips[id]) { loadClip(id, path, id === 'uiselect' ? 2 : 1); }
		requestPlay(id, false, true);
	}
	/* Clique físico: chamado no aperto (controls.js setButton, só na
	   transição para baixo — arrasto segurando não repete; trocar de
	   direção no D-pad é um aperto novo e clica de novo). */
	function physicalClick(name) {
		var id = BUTTON_CLICKS[name];
		if (!id) { return; }
		if (!clips[id]) { loadClip(id, CLICK_DEFS[id].path, 2); }
		suppressUiUntil = Date.now() + 400;
		requestPlay(id, false, true);
	}
	window.BeemoWeb.physicalClick = physicalClick;
	function preloadClicks() {
		Object.keys(CLICK_DEFS).forEach(function (id) {
			if (!clips[id]) { loadClip(id, CLICK_DEFS[id].path, 2); }
		});
		/* Feedback do Select também pronto antes do primeiro aperto. */
		if (!clips.uiconfirm) { loadClip('uiconfirm', 'audio/ui/menu_select.mp3', 2); }
		if (!clips.uicancel) { loadClip('uicancel', 'audio/ui/menu_cancel.mp3', 2); }
		if (!clips.uiselect) { loadClip('uiselect', 'audio/ui/menu_select2.mp3', 2); }
	}

	var dubSelectEl = null;
	var select2El = null;
	var lastToggleAt = 0;
	function updateDubSelect() {
		if (!dubSelectEl) { return; }
		if (dubbed) { dubSelectEl.classList.add('on'); }
		else { dubSelectEl.classList.remove('on'); }
		dubSelectEl.setAttribute('aria-pressed', dubbed ? 'true' : 'false');
	}
	function setDubbed(next, feedback) {
		next = !!next;
		if (next === dubbed) { updateDubSelect(); return dubbed; }
		dubbed = next;
		window.BeemoWeb.voice.generation++;
		try {
			var store = voiceStorage();
			if (store) { store.setItem('BMO_dublado', dubbed ? 'true' : 'false'); }
		} catch (e) {}
		updateDubSelect();
		stopSpeech(); /* para a fala atual; a próxima já sai no idioma novo */
		if (!dubbed) { ensureEnglish().catch(function () {}); }
		if (feedback !== false && Date.now() > suppressFeedbackUntil) {
			if (dubbed) { playFeedback('uiconfirm', 'audio/ui/menu_select.mp3'); }
			else { playFeedback('uicancel', 'audio/ui/menu_cancel.mp3'); }
		}
		return dubbed;
	}
	window.BeemoWeb.voice = {
		generation: 0,
		isDubbed: function () { return dubbed; },
		setDubbed: setDubbed,
		toggle: function () { return setDubbed(!dubbed, true); },
		isSpeechPath: isSpeechPath,
		isReliablePath: isReliablePath,
		voicePath: voicePath,
		ensureEnglish: ensureEnglish,
		stopSpeech: stopSpeech
	};

	/* Hotspot invisível sobre o primeiro Select. Coordenadas medidas   */
	/* na faceplate_detached.png (768x1136 = 2x o container 384x568):   */
	/* azul da esquerda x134-245, y999-1014 -> container x67-122.5,     */
	/* y499.5-507. Hotspot generoso x57-133, y490-524 (não rouba o      */
	/* D-pad, cuja caixa termina em y489); a pílula azul-clara acesa    */
	/* cobre exatamente o desenho quando dublado, some quando inglês.   */
	/* Filho do .container (acima de .controls, que cobre a área) e     */
	/* acompanha a faceplate quando ela desce no Music (detached).      */
	function installDubSelect() {
		if (dubSelectEl || !document.querySelector) { return; }
		var container = document.querySelector('.container');
		var faceplate = document.querySelector('.faceplate');
		if (!container || !faceplate) { return; }
		dubSelectEl = document.createElement('button');
		dubSelectEl.type = 'button';
		dubSelectEl.id = 'beemo-dub-select';
		dubSelectEl.setAttribute('aria-label', 'Dublagem em português');
		dubSelectEl.title = 'Dublagem em português';
		var pill = document.createElement('span');
		pill.className = 'beemo-dub-pill';
		dubSelectEl.appendChild(pill);
		container.appendChild(dubSelectEl);
		updateDubSelect();
		/* Preload dos cliques adiado para depois da tela inicial
		   (idle), para não pesar a abertura; o primeiro aperto cria
		   sob demanda se ainda não tiver carregado. */
		if (window.requestIdleCallback) {
			window.requestIdleCallback(preloadClicks, { timeout: 3000 });
		} else {
			setTimeout(preloadClicks, 1500);
		}
		/* Segundo Select: continua sem função no app, mas agora é
		   botão físico de verdade — hotspot invisível sobre o azul
		   da direita (faceplate x291-402 -> container x145.5-201,
		   mesmo y do primeiro) que só faz o clique dele no aperto. */
		select2El = document.createElement('button');
		select2El.type = 'button';
		select2El.id = 'beemo-select2';
		select2El.setAttribute('aria-label', 'Select');
		var pill2 = document.createElement('span');
		pill2.className = 'beemo-dub-pill';
		select2El.appendChild(pill2);
		container.appendChild(select2El);
		var syncDetached = function () {
			var detached = faceplate.classList.contains('detached');
			if (detached) {
				dubSelectEl.classList.add('detached');
				select2El.classList.add('detached');
			} else {
				dubSelectEl.classList.remove('detached');
				select2El.classList.remove('detached');
			}
		};
		syncDetached();
		if (window.MutationObserver) {
			new MutationObserver(syncDetached).observe(faceplate, {
				attributes: true, attributeFilter: ['class']
			});
		}
		var toggleFromEvent = function (e) {
			if (e) { e.preventDefault(); e.stopPropagation(); }
			var now = Date.now();
			/* Um toque só: o click fantasma pós-touchend cai no lockout. */
			if (now - lastToggleAt < 400) { return; }
			lastToggleAt = now;
			setDubbed(!dubbed, true);
		};
		dubSelectEl.addEventListener('touchstart', function (e) {
			e.stopPropagation();
			/* v14: :active no iOS com touch-action:none falha; a
			   pílula acende por classe, no aperto e apaga ao soltar. */
			dubSelectEl.classList.add('pressed');
			/* Clique físico do Select já no aperto: o som é o próprio
			   feedback da chave (confirmar se vai ligar a dublagem,
			   cancelar se vai desligar) e o toggle no touchend não
			   repete — um clique só por aperto. */
			suppressUiUntil = Date.now() + 400;
			suppressFeedbackUntil = Date.now() + 900;
			if (dubbed) { playFeedback('uicancel', 'audio/ui/menu_cancel.mp3'); }
			else { playFeedback('uiconfirm', 'audio/ui/menu_select.mp3'); }
		}, { passive: true });
		var lastSelect2At = 0;
		var select2Press = function (e) {
			if (e) { e.preventDefault(); e.stopPropagation(); }
			select2El.classList.add('pressed');
			var now = Date.now();
			if (now - lastSelect2At < 400) { return; } /* clique fantasma */
			lastSelect2At = now;
			physicalClick('select2');
		};
		select2El.addEventListener('touchstart', select2Press,
			{ passive: false });
		var unpress = function () {
			dubSelectEl.classList.remove('pressed');
			select2El.classList.remove('pressed');
		};
		dubSelectEl.addEventListener('touchend', unpress, { passive: true });
		dubSelectEl.addEventListener('touchcancel', unpress, { passive: true });
		select2El.addEventListener('touchend', unpress, { passive: true });
		select2El.addEventListener('touchcancel', unpress, { passive: true });
		select2El.addEventListener('click', select2Press, false);
		dubSelectEl.addEventListener('touchend', toggleFromEvent,
			{ passive: false });
		dubSelectEl.addEventListener('click', toggleFromEvent, false);
		dubSelectEl.addEventListener('keydown', function (e) {
			if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); }
		}, false);
	}
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', installDubSelect);
	} else {
		installDubSelect();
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
		play: function (id) { requestPlay(id, false); },
		loop: function (id) { requestPlay(id, true); },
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
		get: function (success) { if (success) { success('2.2.15'); } }
	};
	window.device = {
		model: 'Web',
		platform: 'Web',
		version: '2.2.15',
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
			stopAllAudio();
			try { document.dispatchEvent(new Event('resign')); } catch (e) {}
		}
	});
	window.addEventListener('pagehide', function () {
		stopAllAudio();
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
		/* Atualização confiável: sem cache HTTP no sw.js, checagem de
		   update a cada abertura/volta ao app e recarrega UMA vez
		   quando um service worker novo assume (sem loop: só se já
		   havia controller e uma vez por sessão). Era isso que faltava:
		   a versão nova instalava em segundo plano mas a página aberta
		   continuava rodando o código velho sem clique. */
		var hadController = !!navigator.serviceWorker.controller;
		var swReloaded = false;
		navigator.serviceWorker.addEventListener('controllerchange', function () {
			if (!hadController || swReloaded) { return; }
			try {
				if (window.sessionStorage.getItem('beemo-sw-reloaded')) { return; }
				window.sessionStorage.setItem('beemo-sw-reloaded', '1');
			} catch (e) {}
			swReloaded = true;
			window.location.reload();
		});
		window.addEventListener('load', function () {
			navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
				.then(function (reg) {
					/* v14: uma checagem por abertura. Checar a cada
					   volta ao app (visibilitychange/pageshow) fazia
					   o SW competir com o uso e recarregar no meio. */
					try { reg.update(); } catch (e) {}
				}).catch(function () {});
		});
	}
})();
