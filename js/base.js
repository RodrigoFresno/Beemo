/*!
/**
 * TM & (c) Copyright Cartoon Network
 * (s13)
 */

var BMO = {};


(function () {

	"use strict";

	var MAINMENU = false,/// TODO... these are all for direct-access testing
		HELPMENU = false,/// TODO
		COMING_SOON = false,/// TODO
		FOOTBALL = false,/// TODO
		KOMPY = false,/// TODO
		PARADE = false,/// TODO
		MUSIC = false,///TODO
		SOUNDBOARD = false,///TODO
		CAMERA = false,/// TODO
		WALLPAPER = false,/// TODO
		ALARMS = false,/// TODO
		ALARM_ALERT = false, /// TODO
		RINGTONES = false;/// TODO


	$.extend(BMO, {
		// This is synced wth real app version from Xcode via a plugin, see call in BMOs
		version: '1,0,0',

		// Used to downsample CSS spritesheet animations and stickers (and maybe elsewhere?)
		scale: 1,

		// Via BeemoStorage (safe wrapper): raw localStorage can throw on
		// access and used to kill this whole file before BMO.init existed.
		tutorialShownOnce: window.parseStorage(window.BeemoStorage.getItem('BMO_tutorialShownOnce')),

		// Totally unlocked, always: the formerly paid content (Kompy, Parade,
		// Music, Wallpaper) already ships inside the package, so there is no
		// purchase state to read -- and nothing here may depend on storage
		// surviving on the phone.
		upgraded: true,

		// State
		pausedForAlarm: false,

		// State
		alarmsDeferred: false,

		// State
		fullscreenView: false,

		init: function () {
			// Disable all default link behavior via delegate
			$('body').on('touchstart', 'a', function (e) {
				e.preventDefault();
			});

			// Prevent window scrolling
			$('body').on('touchmove', function (e) {
				e.preventDefault();
			});

			BMO.initIAP();

			// Determine scale
			// NOTE: using this.scale to set impact size and I am assuming it will either be 1 or 0.5 only!
			this.scale = $('.container').width() == 768 ? 1 : 0.5;

			// If we don't blockAll here then we'll want to at least make sure we're deferring alarms during BMOs/preloading
			BMO.blockAll(true);

			// Audio clip objects need to be named by init()
			BMO.audio.init();

			// Load to the point where we can display the loader as fast as possible
			// And then load everything else we need for the beginning of the app
			BMO.preloader.loadBMOs(
				function () {
					// if (false && KOMPY) {
					// 	BMO.startHome();
					// 	return;
					// }

					BMO.BMOs.start();

					// BMO-wide alarms stuff
					BMO.Alarm.unserializeAll();

					BMO.preloader.loadHome(
						function () {
							BMO.face = new BMO.Face(0, 0, {
								$parent: $('.faces'),
								onload: function () {BMO.startHome();}
							});
						}
					);
				}
			);
		}, // init()

		startHome: function () {
			// Free up main animation JSON memory
			BMO.animJSON = null;

			this.controlPanel = new BMO.ControlPanel();

			this.screenmenus = new BMO.MainMenu();

			this.instructionsView = new BMO.InstructionsView();


			if (BMO.upgraded) {
				BMO.ifUpgraded();
			}


			// // Will be stored in BMO.comingSoon.view
			// new BMO.ComingSoonView();

			// Will be stored in BMO.upgrade.view
			new BMO.UpgradeView();


			/// These are all for jumping into a mode directly for testing:

			if (FOOTBALL) {///TODO
				new BMO.FootballView();
			}

			if (KOMPY) {///TODO
				new BMO.KompyView();
			}

			if (PARADE) {///TODO
				new BMO.ParadeView({testing: true});
			}

			if (MUSIC) {///TODO
				BMO.tutorialShownOnce = true;
				new BMO.MusicView();
			}

			if (SOUNDBOARD) {///TODO
				new BMO.SoundboardView();
			}

			if (CAMERA) {///TODO
				new BMO.CameraView({testing: true});
			}

			if (WALLPAPER) {///TODO
				new BMO.WallpaperView({testing: true});
			}

			if (ALARMS) {///TODO
				new BMO.AlarmsView({testing: true});
			}

			if (ALARM_ALERT) {
				BMO.activeAlarm.testNextAlarm();
			}

			if (RINGTONES) {///TODO
				new BMO.RingtonesView({testing: true});
			}

			if (MAINMENU) {///TODO
				BMO.screenmenus.show();
			}

			if (HELPMENU) {///TODO
				new BMO.HelpMenuView({testing: true});
			}

			if (COMING_SOON) {
				// No coming-soon/upgrade screen any more: everything is
				// unlocked. This testing flag is now a no-op.
				console.log('COMING_SOON flag ignored: everything is unlocked');
			}

			/// End testing helpers


			var showtimes = false,
				introFn = function () {
					if (!BMO.tutorialShownOnce) {
						BMO.blockAll(true);
						BMO.audio.preloadSet('intro', function () {
							BMO.blockAll(false);

							BMO.face.introMode = true;
							
							faceFn();
						});

					} else {
						faceFn();
					}
				},
				faceFn = function () {
					// TODO: this could be made longer for tutorial mode if we want to make sure BMO has a chance to say something before getting interrupted.
					this.controlPanel.clear(100);

					this.addHandlers();

					BMO.face.show();

					// Here is where app is officially on the "home" view for the first time... well BMO's face anyway.  The user hasn't gotten to the Main Menu yet.
					Bango.event('BGO_APP_PAGEVIEW', 'Home', 'Home');
                    PlayHaven.startRequest('game_launch');
				}.use(this),
				beginFn = function () {
					
					$('.circuitboard').attr('data-programmer', 'Zachstronaut');

					BMO.blockAll(false);
					
					if (!FOOTBALL && !KOMPY && !PARADE && !SOUNDBOARD && !CAMERA && !WALLPAPER && !ALARMS && !RINGTONES && !MAINMENU && !HELPMENU && !COMING_SOON) {/// TODO

						// ///TODO testing
						// showtimes = {
						// 	today: ['8:00 p.m.', '10:00 p.m.'],
						// 	tomorrow: ['8:30 a.m.', '9:30 a.m.', '12:30 p.m.', '1:30 p.m.']
						// };

						if (showtimes) {
							new BMO.ScheduleView({
								'showtimes': showtimes,
								onQuit: introFn
							});

						} else {
							introFn();
						}

					}

				}.use(this);


			// DOM needs to catch up before we actually begin
			setTimeout(function () {
				/// TODO: probably want to skip the tv schedule promo the first time the app is run?
				/// TODO: or do we?
				if (false && !BMO.tutorialShownOnce) {
					BMO.BMOs.stop(beginFn);

				} else {
					BMO.showtimes.checkTvSchedule(
						function (showtimesArg) {
							showtimes = showtimesArg;
							BMO.BMOs.stop(beginFn);
						},
						function () {
							BMO.BMOs.stop(beginFn);
						}
					);
				}
			}.use(this), 300);
		}, // startHome()

		addHandlers: function () {
			if (!FOOTBALL && !KOMPY && !PARADE && !MUSIC && !SOUNDBOARD && !CAMERA && !WALLPAPER && !ALARMS && !RINGTONES && !MAINMENU && !HELPMENU && !COMING_SOON) {///TODO

				if (!BMO.tutorialShownOnce) {
					$(BMO.controls.any)
						.on('down.launch', function (e, controlEvent) {
							$(BMO.controls.any).off('down.launch');

							controlEvent.cancel();

							BMO.screenmenus.show();
							
							BMO.instructionsView.show();

							BMO.face.introMode = false;

							BMO.tutorialShownOnce = true;
							window.BeemoStorage.setItem('BMO_tutorialShownOnce', 'true');

							BMO.audio.unloadSet('intro');
						});
				}


				document.addEventListener('resign', function () {
					$('.container').trigger('pauseForResign');
				}, false);


				$(BMO.controls.menu)
					.on('down.launch', function (e, controlEvent) {
						if (controlEvent.cancelled) {
							return;
						}

						if (BMO.face.shown && !BMO.face.paradeMode) {
							controlEvent.cancel();
							BMO.screenmenus.show();
						}
					});

			}
		}, // addHandlers()


		initIAP: function () {
			if (window.plugins && window.plugins.inAppPurchaseManager) {
				var successFn = function (transactionIdentifier, productId, transactionReceipt) {
						// console.log('success: ' + productId);/// TODO

						if (productId == 'com.turner.ATSoundboardApp.iapunlock') {
							BMO.upgraded = true;

							window.BeemoStorage.setItem('BMO_upgraded', 'true');

							Bango.event('Success_Event', 'Store purchase', BMO.screenmenus.getBangoSection());

							BMO.ifUpgraded();

							if (BMO.upgrade.view && BMO.upgrade.view.shown) {
								BMO.upgrade.view.iapSuccess();
							}

						} else {
							if (BMO.upgrade.view && BMO.upgrade.view.shown) {
								BMO.upgrade.view.iapFail();
							}
						}
					},
					handleErrorEnum = function (errorEnum) {
						/*
						enum {
						    SKErrorUnknown,
						    SKErrorClientInvalid,               // client is not allowed to issue the request, etc.
						    SKErrorPaymentCancelled,            // user cancelled the request, etc.
						    SKErrorPaymentInvalid,              // purchase identifier was invalid, etc.
						    SKErrorPaymentNotAllowed,           // this device is not allowed to make the payment
						    SKErrorStoreProductNotAvailable,    // Product is not available in the current storefront
						}
						*/

						switch (errorEnum) {
							// System provides its own alert box for SKErrorPaymentNotAllowed
							// User pressed cancel for SKErrorPaymentCancelled so no alert is needed

							// These errors we should deal with
							// SKErrorUnknown can happen if there is no network connection
							case 'SKErrorUnknown':
							case 'SKErrorClientInvalid':
							case 'SKErrorPaymentInvalid':
							case 'SKErrorStoreProductNotAvailable':
								navigator.notification.alert(
									'Your request could not be completed at this time.',
									function () {},
									'Store Unavailable'
								);
								break;
						}
					};

				// Register IAP callbacks

				window.plugins.inAppPurchaseManager.onPurchased = successFn;

			    window.plugins.inAppPurchaseManager.onRestored = successFn;

			    // This does not fire if restoreCompletedTransactions() fails
			    window.plugins.inAppPurchaseManager.onFailed = function(errno, errtext, errorEnum) {
			    	if (errorEnum == 'SKErrorPaymentCancelled') {
			    		Bango.event('Click', 'Cancel store purchase', BMO.screenmenus.getBangoSection());
			    	}

			    	handleErrorEnum(errorEnum);

			    	// console.log('onFailed: ' + [errno, errtext, errorEnum].toString());///TODO

			        if (BMO.upgrade.view && BMO.upgrade.view.shown) {
			        	BMO.upgrade.view.iapFail();
			        }
			    };

			    // This seems to fire in the case where there is nothing to restore, but also no error
			    // TODO: does it fire in the case where there IS something to restore? (need to make sure the after-restore code only fires once) ... see below, I believe this is mitigated
			    window.plugins.inAppPurchaseManager.onRestoreCompletedTransactionsFinished = function () {
			    	// console.log('onRestoreCompletedTransactionsFinished');///TODO

			    	// I suppose that if onRestored() fires first then iapSuccess() will have already been called in onRestore()
			    	// This check should be enough to stop this from running a second duplicate time
			    	if (BMO.upgrade.view && BMO.upgrade.view.shown && BMO.upgrade.view.state != 'hiding') {
			    		BMO.upgrade.view.iapSuccess();
			    	}
			    };

			    window.plugins.inAppPurchaseManager.onRestoreCompletedTransactionsFailed = function (code, errorEnum) {
			    	// console.log('onRestoreCompletedTransactionsFailed: ' + code + ', ' + errorEnum);///TODO

			    	handleErrorEnum(errorEnum);

			    	if (BMO.upgrade.view && BMO.upgrade.view.shown) {
			    		BMO.upgrade.view.iapFail();
			    	}
			    };
			}
		},

		// Call if BMO is upgraded (during launch init or when the unlock happens)
		ifUpgraded: function () {
			$('.screenmenus').find('li.locked').removeClass('locked');
		},



		/**
		 * BMO.blockAll(true || false)
		 */
		blockAll: function (show, debugMsg) {
			if (debugMsg) {
				console.log('blockAll ' + show.toString() + ' ' + debugMsg);///TODO, debug logging
			}

			if (show) {
				$('.blockAll').show();
				this.deferAlarms(true, 'blockAll');

			} else {
				$('.blockAll').hide();
				this.deferAlarms(false, 'blockAll');
			}
		}, // BMO.blockAll()



		/**
		 * Global stuff for alarms
		 */
		pauseForAlarm: function (pause) {
			this.pausedForAlarm = true;
			BMO.Sprite.paused = true;
			$('.container').trigger('pauseForAlarm');
		},

		unpauseFromAlarm: function () {
			this.pausedForAlarm = false;
			BMO.Sprite.paused = false;
			$('.container').trigger('unpauseFromAlarm');
		},

		_deferLocks: {},

		deferAlarms: function (defer, locker) {
			if (!locker) {
				throw "deferAlarms needs locker!";
			}

			if (defer) {
				this._deferLocks[locker] = true;

			} else {
				delete this._deferLocks[locker];
			}

			if (!defer && _.size(this._deferLocks) == 0) {
				this.alarmsDeferred = false;
				// console.log('alarms are NOT deferred... dequeueing...');///
				if (BMO.activeAlarm && BMO.activeAlarm.dequeueAlarms) {
					BMO.activeAlarm.dequeueAlarms();
				}

			} else {
				this.alarmsDeferred = true;
				// console.log('alarms are deferred');///
			}
		}

	}); // extend window.BMO object



	Function.prototype.use = function (context) {
		return $.proxy(this, context);
	};




	/**
	 *
	 * Begin Execution
	 * App starts here!
	 *
	 */
	if (window.cordova) {
		document.addEventListener('deviceready', onReady, false);
		/// rjk testing.  Force a reload when the app is resumed.
        /// document.addEventListener('resume', onResume, false);

	} else {
		$(onReady);
	}

	function onReady() {
		BMO.init();
	}

	function onResume() {
	    console.log('Resumed');
	    document.location.reload(true);
	}






	/**
	 * BMO.BMOs
	 */
	BMO.BMOs = {
		$bmos: null,

		interval: null,

        timing: 225,

		messages: [
			'Practicing combo move',
			'De-smudging faceplate',
			'Cooking up sassages ',
			'Pixelating graphics',
			'Mashing buttons',
			'Loading emoticons',
			'Generating conversations',
			'Cranking speakers',
			'Designing wallpapers',
			'Connecting circuits',
			'Bringing the thunder',
			'Pumping the bass',
			'Dancing a jig',
			'Synthesizing beats',
			'Plugging in controllers',
			'Synchronizing watches',
			'Wallpapering desktop',
			'Chopping intruders',
			'Listening to motherboard',
			'Polishing D-pad',
			'Kicking footballs',
			'Energizing circuits',
			'Visualizing success',
			'Initiating dance sequence',
			'Networking devices',
			'Buffing Buffers',
			'Accessing Main-Brain-Game-Frame',
			'Rebooting CPU',
			'Reviving Kompy',
			'Yearning for emotions',
			'Making bacon pancakes',
			'Chocolating loading bars'
		],

		mi: 0,

		start: function () {
			if (window.AppVersion) {
				window.AppVersion.get(this.updateVersion.use(this), this.updateVersion.use(this));

			} else {
				this.updateVersion(BMO.version);
			}
		},

		updateVersion: function (versionStr) {
			if (versionStr) {
				BMO.version = versionStr;
			}

			this.startLines();
		},

		startLines: function () {
			this.$bmos = $('.bmos');

			this.$bmos.append('<p>BMOs v' + BMO.version + '</p>');

			this.messages = _.shuffle(this.messages);

			// this.messages.unshift('<p>&lt;s13&gt;</p>');
			this.messages.unshift('<p><sup>TM</sup> &amp; &lt;c&gt; Cartoon Network<br />&lt;s13&gt;</p>');

			this.interval = setInterval(this.tick.use(this), this.timing);
		},

		tick: function () {
			if (this.mi >= this.messages.length) {
				return;
			}

			if (this.mi >= 9) {
				this.$bmos.find('p:first-child').remove();
			}

			this.$bmos.append('<p>' + this.messages[this.mi] + '</p>');

			this.mi++;
		},

		oncomplete: function () {},

		stop: function (callback) {
			clearInterval(this.interval);
			this.interval = null;

			this.messages = null;

			setTimeout(function () {
				$('.bmos').addClass('hide');

				this.$bmos.remove();

				/// TODO: unload bmos audio? (if there is any...)

				callback();
			}.use(this), this.timing);
		}
	}; // BMO.BMOs




	/**
	 * BMO.Promise
	 */
	BMO.Promise = function Promise() {
		var _state = false,
			_doneCallbacks = [],
			_failCallbacks = [],
			_alwaysCallbacks = [];

		this.done = function (fn) {
			if (_state == 'resolved') {
				fn();

			} else {
				_doneCallbacks.push(fn);
			}

			return this;
		};

		this.fail = function (fn) {
			if (_state == 'rejected') {
				fn();
			} else {
				_failCallbacks.push(fn);
			}

			return this;
		};

		this.always = function (fn) {
			if (_state !== false) {
				fn();
			} else {
				_alwaysCallbacks.push(fn);
			}

			return this;
		};

		this.resolve = function () {
			var i;

			_state = 'resolved';

			for (i = 0; i < _doneCallbacks.length; i++) {
				(_doneCallbacks[i])();
			}
			_doneCallbacks.length = 0;

			for (i = 0; i < _alwaysCallbacks.length; i++) {
				(_alwaysCallbacks[i])();
			}
			_alwaysCallbacks.length = 0;

			return this;
		};

		this.reject = function () {
			var i;

			_state = 'rejected';

			for (i = 0; i < _failCallbacks.length; i++) {
				(_failCallbacks[i])();
			}
			_failCallbacks.length = 0;

			for (i = 0; i < _alwaysCallbacks.length; i++) {
				(_alwaysCallbacks[i])();
			}
			_alwaysCallbacks.length = 0;

			return this;
		};
	}; // BMO.Promise

}());
