(function () {

	"use strict";


	BMO.ringtones = {
		view: null
	};


	BMO.RingtonesView = BMO.MenuView.extend({
		menuName: 'ringtonesmenu',

		// So we don't call show() until after the menus are created
		shown: false,

		state: 'tones',

		stateTimer: null,
		stateDelay: 3000,

		lastAudio: false,

		leftIsBack: false,

		/* Web: iOS cannot install a ringtone from a web app, so the
		   preview screen offers the MP3 itself via share/download. */
		ringtoneFiles: {
			'checkplease': 'ringtones/audio/CheckPlease_FINAL.mp3',
			'dramabomb': 'ringtones/audio/DramaBomb_FINAL.mp3',
			'heygirl': 'ringtones/audio/HeyGirlHeyGirl_FINAL.mp3',
			'partystarted': 'ringtones/audio/Finn_PartyStarted_FINAL.mp3',
			'punchabuns': 'ringtones/audio/PunchaYoBuns_FINAL.mp3'
		},

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.screengame.ringtones');

			this._super(settings);

			this.show();

			BMO.ringtones.view = this;
		}, // init()

		addDOM: function () {
			var html = ''
				+ '<div class="gamecontainer menuparent animated">'
					+ '<div class="menu tones">'
						+ '<ul>'
							+ '<li data-type="sub" data-value="checkplease">Check Please</li>'
							+ '<li data-type="sub" data-value="dramabomb">Drama Bomb</li>'
							+ '<li data-type="sub" data-value="heygirl">Hey Girl Hey Girl</li>'
							+ '<li data-type="sub" data-value="partystarted">Get Party Started</li>'
							+ '<li data-type="sub" data-value="punchabuns">Puncha Yo Buns</li>'
						+ '</ul>'
					+ '</div>' // .menu.tones
					+ '<div class="menu submenu store_confirm">'
						+ '<h3>Save this<br />ringtone?</h3>'
						+ '<p class="web-note">iPhone can\'t install ringtones from a web app. Save or share the MP3 instead.</p>'
						+ '<ul>'
							+ '<li data-type="sub" data-value="store">Download / Share</li>'
							+ '<li data-type="back">Back</li>'
						+ '</ul>'
					+ '</div>' // .menu.store_confirm
				+ '</div>';

			this.$view.html(html);

            this._super();
		}, // addDOM()

		createMenus: function () {
			this.menus.top = new BMO.Menu(this, this.$view.find('.tones'), function () {});
			this.menus.store_confirm = new BMO.Menu(this, this.$view.find('.store_confirm'), function () {});
		},

		addHandlers: function () {
			var self = this;

			BMO.controlPanel.clear(150);

			this._super();

			$('.container').on('pauseForAlarm.ringtones', function () {
				if (self.lastAudio) {
					BMO.audio.stop(self.lastAudio);
				}
			});

			$(BMO.controls.menu).on('down.ringtones', function () {
				Bango.event('Click', 'Quit to Main Menu', 'Game');
				
				self.quit();
			});

			$(BMO.controls.triangle).on('down.ringtones', function (e, btnEvt) {
				if (self.level == 0 && !btnEvt.cancelled) {
					BMO.audio.play('uicancel');
					
					Bango.event('Click', 'Quit to Main Menu', 'Game');
					
					self.quit();
				}
			});
		}, // addHandlers()

		removeHandlers: function () {
			this._super();

			$('.container').off('.ringtones');
			
			$(BMO.controls.menu).off('.ringtones');

			$(BMO.controls.triangle).off('.ringtones');
		}, // removeHandlers()

		subshow: function (menu) {
			if (this.activemenu == this.menus[menu]) {
				return;
			}
			
			if (menu == 'store') {
				var file = this.ringtoneFiles[this.lastAudio];
				if (file && window.BeemoWeb) {
					window.BeemoWeb.shareOrDownloadFile(
						file,
						file.split('/').pop(),
						'Beemo ringtone'
					).then(function (how) {
						if (how === 'downloaded') {
							window.BeemoWeb.toast('Ringtone MP3 downloaded. iOS cannot install it as a ringtone from here.');
						}
					}).catch(function () {
						window.BeemoWeb.toast('Could not download that ringtone.');
					});
				}
				return;

			} else {
				this.lastAudio = menu;

				BMO.audio.play(this.lastAudio);

				menu = 'store_confirm';
			}

			this._super(menu);
		},

		setState: function (state) {
			this.state = state;

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}

			if (this.state == 'tktk') {

			}
		}, // setState()

		setStateDelayed: function (state, delay) {
			var self = this;

			delay = delay || this.stateDelay;

			this.stateTimer = setTimeout(function () {self.setState(state);}, delay);
		},

		show: function () {
			this._super();

			BMO.blockAll(true);

			BMO.audio.preloadSet('ringtones', function () {
				BMO.blockAll(false);

				BMO.audio.play('ringtones_intro');
			}.use(this));
		}, // show()

		quit: function () {
			this.destroy();
			BMO.screenmenus.resume();
		},

		destroy: function () {
			this._super();

			/// TODO: what else to deallocate here?

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
			}

			if (this.lastAudio) {
				BMO.audio.stop(this.lastAudio);
			}

			BMO.audio.stop('ringtones_intro');

			// TODO: make sure preloaded sounds are deallocated

			BMO.audio.unloadSet('ringtones');

			this.$view.empty();
			this.$view = null;
			BMO.ringtones.view = null;
		} // destroy()
	}); // BMO.RingtonesView

}());
