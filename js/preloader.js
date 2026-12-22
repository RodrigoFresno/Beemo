(function () {

	"use strict";

	/**
	 *
	 */
	BMO.preloader = {
		loadBMOs: function (callback) {
			BMO.images.preload('bmos', function () {
				/// If this is going to be covered by the splash screen it doesn't really need to also be hidden, right?
				///$('.crop').removeClass('hide');

				if (window.MicLevel) {
					MicLevel.setAmbient();
                }

				setTimeout(function () {
					if (window.cordova) {
						navigator.splashscreen.hide();
					}

					BMO.audio.preloadSet('bmos', function () {
						callback();
					});
				}, 50);
			});
		},

		loadHome: function (callback) {
			/*
			/// TODO: Testing
			/// TODO: Note... loading PNGs can create memory spikes, so it is unwise to ever try to load so many at once over such a short period of time... so in that regard this test is a bit unfair
			var more = [
				//'Beemo_Face_Ahh.png',
				'Beemo_Face_Ahhh.png',
				//'Beemo_Face_Angry.png',
				'Beemo_Face_Angry_Smile.png',
				'Beemo_Face_Bashful.png',
				'Beemo_Face_Blink.png',
				'Beemo_Face_Blink_Bored.png',
				'Beemo_Face_Blink_Excited.png',
				'Beemo_Face_Bored.png',
				//'Beemo_Face_Brow_Raise.png', // > 2048x2048
				'Beemo_Face_Buzz.png',
				'Beemo_Face_Disgust.png',
				'Beemo_Face_Dizzy.png',
				'Beemo_Face_Eeh.png',
				'Beemo_Face_Evil.png',
				'Beemo_Face_Falling.png',
				'Beemo_Face_Frown.png',
				'Beemo_Face_Giggle01.png',
				'Beemo_Face_Goggle02.png',
				'Beemo_Face_Grimace.png',
				'Beemo_Face_Happy01.png',
				'Beemo_Face_Lick_Lips.png',
				'Beemo_Face_Oh.png',
				'Beemo_Face_Ooh.png',
				//'Beemo_Face_Poke_Left_Eye.png',
				//'Beemo_Face_Poke_Right_Eye.png',
				'Beemo_Face_Pout.png',
				'Beemo_Face_Sad_Extreme.png',
				'Beemo_Face_Scared.png',
				'Beemo_Face_Sleep.png',
				//'Beemo_Face_Sleepy.png', // > 2048x2048
				'Beemo_Face_Smile.png',
				'Beemo_Face_Squint01.png',
				'Beemo_Face_SquishFace.png',
				'Beemo_Face_Talking01.png',
				'Beemo_Face_Talking02.png',
				'Beemo_Face_Talking02_Bored.png',
				'Beemo_Face_Talking02_Excited.png',
				'Beemo_Face_Talking_Question.png',
				'Beemo_Face_Talking_Question_Bored.png',
				'Beemo_Face_Talking_Question_Excited.png',
				//'Beemo_Face_Thinking.png', // > 2048x2048
				'Beemo_Face_TongueOut.png',
				'Beemo_Face_Touch_Ahhh.png',
				'Beemo_Face_Touch_Ouch.png',
				'Beemo_Face_Touch_oh.png',
				'Beemo_Face_Whee.png',
				'Beemo_Face_Whoa.png',
				'Beemo_Face_Wink.png'
			];
			var i = more.length;
			while (i--) {
				BMO.images.sets.home.push('images/faces/' + more[i]);
			}
			console.log('more images');
			*/

			BMO.images.preload('home', function () {
				BMO.audio.preloadSet('home', function () {
					BMO.audio.preloadSet('face', function () {
						callback();
					});
				});
			});
		}
	}; // BMO.preloader


	/**
	 *
	 */
	BMO.images = {
		// TODO: detect Retina iPad and automatically preload @2x files instead?
		// NOTE: I'm not doing much preloading below because it seems that Webkit does a bad job of garbage collecting Image objects so in essense by preloading an image with an Image object and also loading it as a CSS background image we double memory consumption (definitely during load, if not indefinitely) and that's no good.  Loading the CSS background images from the iOS device's disk/app bundle is almost instantaneous... there can be occasional draw in, which *could* be mitigated via Image and onload, but it would be best to recycle the Image objects we use for preloading and clear out their memory by pointing their src at a tiny gif when they are not in use.
		sets: {
			'bmos': [
				'css/images/faceplate_detached.png',
				'css/images/all_buttons_unpacked.png'
			],

			'home': [
				// TODO: better to have animsheets preload their own during their load phase?
				'images/faces/Beemo_Face_Ahh.png'///,
				// 'images/faces/Beemo_Face_Angry.png',
				// 'images/faces/Beemo_Face_Poke_Right_Eye.png',
				// 'images/faces/Beemo_Face_Poke_Left_Eye.png'///,
				// 'images/faces/Beemo_Face_Ahh-inverse.png',///

				// 'css/images/inst_dpad_btn.png',
				// 'css/images/inst_red_btn.png',
				// 'css/images/inst_menu_item.png',
				// 'css/images/inst_main_menu.png'
			]
		},

		// TODO: things to possibly test/consider... 1. single Image object 2. saving the objects and explicitly deleting them
		// NOTE: The iOS PNG loader can create memory spikes, so it is good to avoid loading a ton of PNGs at once or in a tight loop... this preloading is sequential/serial rather than parallel which will be slower but hopefully more stable.
		preload: function (setName, callback, progress) {
			var set = this.sets[setName] || [],
				i = 0,
				load = function () {
					if (i >= set.length) {
						if (callback) {
							callback();
						}
						return;
					}
					var img = new Image(),
						done = false,
						finish = function () {
							if (done) {
								return;
							}
							done = true;
							clearTimeout(timer);
							img.onload = null;
							img.onerror = null;
							onload();
						},
						/* web: a hung image (neither load nor error --
						   e.g. faceplate_detached.png stalling) must
						   never leave boot stuck on the dark screen.
						   The CSS background still loads on its own. */
						timer = setTimeout(finish, 4000);
					img.onload = finish;
					img.onerror = finish;
					img.src = set[i];
				},
				onload = function () {
					i++;

					if (progress) {
						progress(i / set.length);
					}

					if (i == set.length) {
						if (callback) {
							callback();
						}

					} else {
						setTimeout(load, 25);
					}
				};

			load();
		} // preload()
	}; // BMO.images

}());