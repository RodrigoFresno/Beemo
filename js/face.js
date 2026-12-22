(function () {

	"use strict";

	BMO.Face = BMO.Sprite.extend({
		size: {x: 626, y: 516},

		soundPrefix: '',

		// Note: If you add animations you may want/need to disable them in paradeMode in the setAnim method.
		animSheets: {
			'Ahh': {
				persist: true,
				offset: {x: 0, y: 25},
				src: 'images/faces/Beemo_Face_Ahh.png',
				json: BMO.animJSON.Beemo_Face_Ahh,
				sound: ['Ahh', 'Ahh_2']
			},

			/// TODO: testing
			// 'AhhInverse': {
			// 	///cache: true,
			// 	offset: {x: 0, y: 25},
			// 	src: 'images/faces/Beemo_Face_Ahh-inverse.png',
			// 	json: BMO.animJSON.Beemo_Face_Ahh
			// },

			'Angry': {
				offset: {x: -2, y: -75},
				src: 'images/faces/Beemo_Face_Angry.png',
				json: BMO.animJSON.Beemo_Face_Angry
			},

			'PokeEye_left': {
				///cache: true,
				persist: true,
				offset: {x: -11, y: 33},
				src: 'images/faces/Beemo_Face_Poke_Right_Eye.png',
				json: BMO.animJSON.Beemo_Face_Poke_Right_Eye,
				sound: ['Ouch', 'SquishFace', 'Ouch2', 'Owww2']
			},

			'PokeEye_right': {
				///cache: true,
				persist: true,
				offset: {x: 11, y: 33},
				src: 'images/faces/Beemo_Face_Poke_Left_Eye.png',
				json: BMO.animJSON.Beemo_Face_Poke_Left_Eye,
				sound: ['Ouch', 'SquishFace', 'Ouch2', 'Owww2']
			},

			'SquishFace': {
				persist: true,
				offset: {x: 2, y: -14}, 
				src: 'images/faces/Beemo_Face_SquishFace.png',
				json: BMO.animJSON.Beemo_Face_SquishFace,
				sound: ['Ouch', 'SquishFace', 'Ouch2', 'Owww2']
			},

			/* Removed because we don't have suitable VO /*
			'Buzz': {
				offset: {x: 1, y: -23}, 
				src: 'images/faces/Beemo_Face_Buzz.png',
				json: BMO.animJSON.Beemo_Face_Buzz
			},
			*/

			'Ahhh': {
				offset: {x: 0, y: 22}, 
				src: 'images/faces/Beemo_Face_Ahhh.png',
				json: BMO.animJSON.Beemo_Face_Ahhh
			},

			'Grimace': {
				offset: {x: 2, y: -42}, 
				src: 'images/faces/Beemo_Face_Grimace.png',
				json: BMO.animJSON.Beemo_Face_Grimace
			},

			'Touch_Ouch': {
				persist: true,
				offset: {x: 2, y: 38}, 
				src: 'images/faces/Beemo_Face_Touch_Ouch.png',
				json: BMO.animJSON.Beemo_Face_Touch_Ouch,
				sound: ['Ouch', 'SquishFace', 'Ouch2', 'Owww2']
			},

			'Blink': {
				persist: true,
				offset: {x: 1, y: -1}, 
				src: 'images/faces/Beemo_Face_Blink.png',
				json: BMO.animJSON.Beemo_Face_Blink
			},

			'Blink_Bored': {
				offset: {x: 0, y: 0}, 
				src: 'images/faces/Beemo_Face_Blink_Bored.png',
				json: BMO.animJSON.Beemo_Face_Blink_Bored
			},

			'Sleep': {
				offset: {x: 0, y: 28}, 
				src: 'images/faces/Beemo_Face_Sleep.png',
				json: BMO.animJSON.Beemo_Face_Sleep
			},

			'Bashful': {
				offset: {x: 0, y: 32}, 
				src: 'images/faces/Beemo_Face_Bashful.png',
				json: BMO.animJSON.Beemo_Face_Bashful,
				sound: ['Bashful', 'Bashful_2']
			},

			'Giggle01': {
				offset: {x: 1, y: -1}, 
				src: 'images/faces/Beemo_Face_Giggle01.png',
				json: BMO.animJSON.Beemo_Face_Giggle01,
				sound: ['Giggle01', 'Giggle01_2']
			},

			/* Removed because we don't have suitable VO /*
			'Dizzy': {
				offset: {x: -1, y: -18}, 
				src: 'images/faces/Beemo_Face_Dizzy.png',
				json: BMO.animJSON.Beemo_Face_Dizzy
			},
			*/

			'Whoa': {
				offset: {x: 1, y: 22}, 
				src: 'images/faces/Beemo_Face_Whoa.png',
				json: BMO.animJSON.Beemo_Face_Whoa,
				sound: ['Whoa', 'Whoa_2']
			},

			'Falling': {
				offset: {x: 10, y: -94}, 
				src: 'images/faces/Beemo_Face_Falling.png',
				json: BMO.animJSON.Beemo_Face_Falling,
				sound: 'Ahhh'
			},

			'Whee': {
				offset: {x: 2, y: 18}, 
				src: 'images/faces/Beemo_Face_Whee.png',
				json: BMO.animJSON.Beemo_Face_Whee,
				sound: ['Whee', 'Whee_2']
			},

			'Wink': {
				offset: {x: -7, y: 7}, 
				src: 'images/faces/Beemo_Face_Wink.png',
				json: BMO.animJSON.Beemo_Face_Wink
			},

			'Oh': {
				offset: {x: 0, y: 3}, 
				src: 'images/faces/Beemo_Face_Oh.png',
				json: BMO.animJSON.Beemo_Face_Oh
			},

			'Blink_Smirk': {
				offset: {x: 1, y: -11}, 
				src: 'images/faces/Beemo_Face_Blink_Smirk.png',
				json: BMO.animJSON.Beemo_Face_Blink_Smirk
			},

			'Bored': {
				offset: {x: 0, y: -9}, 
				src: 'images/faces/Beemo_Face_Bored.png',
				json: BMO.animJSON.Beemo_Face_Bored
			},

			'Iris': {
				offset: {x: 6, y: -9}, 
				src: 'images/faces/camera_shutter.png',
				json: BMO.animJSON.Beemo_Face_Shutter
			},

			'Happy01': {
				offset: {x: 0, y: 11}, 
				src: 'images/faces/Beemo_Face_Happy01.png',
				json: BMO.animJSON.Beemo_Face_Happy01
			},

			'Brow_Raise': {
				offset: {x: 0, y: -87}, 
				src: 'images/faces/Beemo_Face_Brow_Raise.png',
				json: BMO.animJSON.Beemo_Face_Brow_Raise
			},

			'Smile': {
				offset: {x: 0, y: 6}, 
				src: 'images/faces/Beemo_Face_Smile.png',
				json: BMO.animJSON.Beemo_Face_Smile
			},

			'Frown': {
				offset: {x: 0, y: -5}, 
				src: 'images/faces/Beemo_Face_Frown.png',
				json: BMO.animJSON.Beemo_Face_Frown
			},

			'Disgust': {
				offset: {x: 0, y: -53}, 
				src: 'images/faces/Beemo_Face_Disgust.png',
				json: BMO.animJSON.Beemo_Face_Disgust
			},

			'Squint01': {
				offset: {x: 0, y: 0}, 
				src: 'images/faces/Beemo_Face_Squint01.png',
				json: BMO.animJSON.Beemo_Face_Squint01
			},

			'Talking_Happy': {
				offset: {x: 1, y: -4}, 
				src: 'images/faces/Beemo_happy_talk.png',
				json: BMO.animJSON.Talking_intro_hello, // default animation / 'Talking_Happy'
				// additional animations for the same sheet
				animations: {
					// These array frames sequences are obtained by loading the JSON file for the particular VO animation and grabbing the value of BMO.face.anims.Talking_Happy.frames.toString() from the console

					// Hello it's me Beemo
					'Talking_intro_hello': [0,0,1,0,2,0,1,0,2,2,2,0,1,0,2,0,1,0,2,0,1,2,0,1,0,2,2,2],

					// Push in my buttons
					'Talking_intro_push_buttons': [0,0,1,0,2,0,1,0,2,0,1,2,0,1,0,2,0,1,0,2,0,2,2,2,2,2],

					// Hello there
					'Talking_idle1': [0,0,1,1,1,0,2,2,0,1,2,0,1,2,0,1,0,2,2,2],

					// It's Beemo time
					'Talking_idle2': [0,0,1,0,2,2,2,2,0,1,0,2,0,2,1,1,0,0,2,2,2,2,2,2],

					// Let's play
					'Talking_idle3': [0,0,1,0,2,2,2,0,1,1,1,1,0,0,2,2,2],

					// Boop boop
					'Talking_idle4': [0,0,1,0,2,0,1,0,2,2,2,2,0,1,0,2,0,1,0,2,2,2,2],

					// That tickles 1
					'Talking_react_tickle1': [0,0,1,1,0,2,2,0,1,0,2,0,1,1,0,2,2,2,2,2,2],

					// That tickles 2
					'Talking_react_tickle2': [0,0,1,0,2,0,1,0,2,0,1,1,0,2,2,2,2,2],

					// Cut that out
					'Talking_react_tickle3': [0,0,1,0,2,0,2,0,1,1,1,0,2,2,2],

					// Too much tickling
					'Talking_react_tickle4': [0,0,1,2,0,1,0,2,0,1,0,2,0,1,2,0,1,0,2,2,2],

					// That was fun
					'Talking_react_accel1': [0,0,1,2,0,1,0,2,2,0,1,0,2,2],

					// Dancing machine
					'Talking_react_accel2': [0,0,1,0,2,0,1,2,0,1,0,2,0,1,2,1,0,2,0,2,2,2,2,2],

					// Music: Music
					'Talking_music_intro1': [0,0,1,0,2,0,1,1,0,2,2,2,2],

					// Music: Make music with circuit board
					'Talking_music_intro2': [0,0,1,1,0,2,0,1,2,0,1,2,0,1,2,0,1,2,2,0,1,0,2,2,0,1,1,0,2,2,2,2],

					// Music: Like 8bit
					'Talking_music_intro3': [0,1,0,2,0,2,0,1,0,2,0,1,0,2,0,1,0,2,2,0,1,0,2,2,2,2],

					// Music: Dance party
					'Talking_music_intro4': [0,1,0,2,0,1,0,2,0,1,0,2,2,0,1,0,2,2,2,0,1,0,2,0,1,2,2,2],

					// Music: Chip tunes
					'Talking_music_intro5': [0,0,1,0,2,2,2,0,1,1,1,1,0,2,2,2,2,2],

					// Music: Bend circuits
					'Talking_music_intro6': [0,1,1,1,0,2,0,1,0,2,0,1,0,2,0,1,0,2,2,2,2,2,2,2,2,2,2,2,2,2,0,1,0,2,0,1,2,0,1,2,0,1,1,0,2,2,2,2],

					// Music: Dancing machine
					'Talking_music_react1': [0,0,1,0,2,0,1,2,0,1,0,2,0,1,2,1,0,2,0,2,2,2,2,2],

					// Music: That one tickled
					'Talking_music_react2': [0,1,0,2,0,1,2,0,1,0,2,2,2,0,1,2,0,1,0,2,2,0,1,0,2,0,1,0,2,2,2,2],

					// Music: Sounds good
					'Talking_music_react3': [0,1,1,1,1,1,0,2,2,2,2,2,2,0,1,0,2,0,1,0,2,2,2,0,1,1,1,0,2,2,2]
				}
			},

			'Talking_Grumpy': {
				offset: {x: 0, y: -6}, 
				src: 'images/faces/beemo_grumpy_talk.png',
				json: BMO.animJSON.Talking_react_poke4, // default animation / 'Talking_Grumpy'
				// additional animations for the same sheet
				animations: {
					// My face
					'Talking_react_poke1': [0,0,1,0,2,0,1,1,1,0,2,2,2,2],

					// Be Gentle
					'Talking_react_poke2': [0,0,1,1,1,0,2,0,1,0,2,0,1,0,2,0,1,0,2,0,1,0,2,0,1,1,0,0,2,2,2],

					// Knock it off
					'Talking_react_poke3': [0,0,1,0,2,0,1,1,1,0,2,2,2,2],

					// Why are you poking
					'Talking_react_poke4': [0,0,1,1,1,0,2,0,1,0,2,0,1,0,2,0,1,2,1,0,2,0,1,0,2,2],

					// easy on the merch
					'Talking_react_accel3': [0,0,1,0,2,0,1,0,2,0,1,0,2,0,1,0,2,0,1,1,0,2,2,2,2],

					// don't shake me too hard
					'Talking_react_shake1': [0,0,1,0,2,0,1,2,0,2,0,2,0,1,1,0,2,2,2],

					// please stop shaking Beemo
					'Talking_react_shake2': [0,0,1,1,0,2,2,0,2,2,0,1,0,2,0,1,0,2,0,2,0,1,0,2,0,1,0,2,2,2],

					// easy on the merch (same as above)
					'Talking_react_shake3': [0,0,1,0,2,0,1,0,2,0,1,0,2,0,1,0,2,0,1,1,0,2,2,2,2]
				}
			},

			// Intentionally avoiding 'Talking_' string in this name
			'End_Happy_Talking': {
				offset: {x: 1, y: 7}, 
				src: 'images/faces/Beemo_happy_talk_trans.png',
				json: BMO.animJSON.Beemo_happy_talk_trans
			},

			// Intentionally avoiding 'Talking_' string in this name
			'End_Grumpy_Talking': {
				offset: {x: 0, y: 0}, 
				src: 'images/faces/Beemo_grumpy_talk_trans.png',
				json: BMO.animJSON.Beemo_grumpy_talk_trans
			}
		},

		// Take longer between each PNG for Face since it has so many sheets
		sheetPreloadDelay: 60,

		// debugAnim: 'End_Grumpy_Talking',
		debugAnim: false,

		lazyAnimSleep: true,

		animGroups: {
			'fast': [
				'Grimace',
				'Whee',
				'Whoa'
			],
			'shake': [
				// 'Buzz',
				// 'Dizzy'
				'Whee',
				'Whoa'
			],
			'drop': [
				'Ahhh',
				'Falling'
			]
		},
		animGroupsTicker: 0,

		state: false,
		state_for: false,

		pokes: 0,
		tickles: 0,

		didIdleAfterShow: false,

		nextTalking: [], // array of audio clips names for next VO BMO should say

		reactionClipName: false,

		inactiveTimer: null,
		inactiveLength: 0, // how long have we been inactive total?
		sleepDelay: 25000, // num milliseconds before sleep

		// Kind of a hack that lets us limit BMO's Face's behavior
		// I suppose it would have made more sense in retrospect maybe to have mode = 'parade|camera|intro' ;p
		paradeMode: false,
		cameraMode: false,
		introMode: false,

		irisCallback: false,

		init: function (x, y, settings) {
			/// TODO: remove this testing line
			// BMO.accel.addGraphs();

			if (this.debugAnim) {
				this.lazyAnimSleep = false;
			}


			this._super(x, y, settings);
		},

		tweakAnimations: function () {
			var k;

			if (this.lazyAnimSleep) {
				for (k in this.anims) {
					this.anims[k].lazyify();
				}
			}

			///this.anims.Foo.loop = true;


			/*
			/// TODO: testing
			var self = this,
				fn = function (f) {
					self.setAnim('foo' + f);
					f++;
					if (f < window.MORELEN) {
						setTimeout(function () {fn(f);}, 1500);
					} else {
						self.setAnim('Ahh');
					}
				};
			fn(0);
			*/


			/* You can only create so many canvases that have been drawn to (drawing to them actually seems to be what creates the memory) before you run out of RAM /*
			/// Testing
			this.canvases = [];
			var self = this,
				fn = function (f) {
					var canvas = document.createElement('canvas');
					canvas.width = 1024*2;
					canvas.height = 1024*2;
					var ctx = canvas.getContext('2d');
					ctx.fillStyle = 'black';
					ctx.fillRect(512, 512, 1, 1);
					self.canvases.push(canvas);
					console.log('canvas added');

					f++;
					if (f < 10) {
						setTimeout(function () {fn(f);}, 100);
					}
				};
			fn(0);
			*/
		},

		addHandlers: function () {
			var self = this,
				touchStartPos,
				touchIsTap;


			$('.container').on('pauseForAlarm.face', function () {
				if (self.shown) {
					self.resetInactivity(true);
				}
			});

			$('.container').on('unpauseFromAlarm.face', function () {
				if (self.shown) {
					self.resetInactivity();
				}
			});


			// Sleep
			$('body').on('touchstart.face', function () {
				if (self.shown) {
					// Other touch handlers may have already woke BMO... so wait to allow them to do that
					setTimeout(function () {
						// Still sleeping? Wake up!
						if (self._animName == 'Sleep') {
							if (!self.paradeMode) {
								// TODO: change to a yawn?
								self.setAnim('Ahh', true);
							}

						// Any touch while BMO is shown should reset his sleep timer
						} else {
							self.resetInactivity();
						}
					}, 10);
				}
			});
			$('body').on('touchmove.face', function () {
				self.resetInactivity();
			});
			this.resetInactivity();


			// Eye Pokes
			this.$parent.on('touchstart.face', function (e) {
			// this.$parent.on('mousedown', function (e) {
				var $target = $(e.target),
					eye,
					anim;

				if ($target.is('.eye')) {
					eye = $target.attr('class').replace('eye ', '');

					if (eye == 'center') {
						anim = 'SquishFace';

					} else {
						anim = 'PokeEye_' + eye;
						///anim = 'AhhInverse';///

						///MARK('poke2');
					}

				} else {
					touchStartPos = [e.changedTouches[0].pageX, e.changedTouches[0].pageY];
					touchIsTap = true;
				}

				if (anim) {
					self.setAnim(anim, true);

					self.afterPoke();
				}
			});

			// Face Poke has to be tap or it interferes with tickle
			// Can't be zepto tap because zepto tap fires if you move your finger away but then come back to your starting point (as you might do with a tickle)
			this.$parent.on('touchmove.face', function (e) {
				if (touchStartPos && (Math.abs(e.changedTouches[0].pageX - touchStartPos[0]) > 20 || Math.abs(e.changedTouches[0].pageY - touchStartPos[1]) > 20)) {
					touchIsTap = false;
				}
			});

			this.$parent.on('touchend.face', function (e) {
				var $target = $(e.target);

				if (!touchIsTap || $target.is('.eye')) {
					return;
				}

				self.setAnim('Touch_Ouch', true);

				self.afterPoke();
			});


			// Tickles
			this.addTickles();


			// Accelerometer stuff
			BMO.accel.$src
				.on('drop.face', self.accelHandler.use(self))
				.on('shake.face', self.accelHandler.use(self))
				.on('fastx.face', self.accelHandler.use(self))
				.on('fasty.face', self.accelHandler.use(self));
				///.on('fastz.face', self.accelHandler.use(self));
				// NOTE: z movement can get triggered by tapping the screen hard... so ignore it in terms of triggering the "fast" accel responses
		},

		addTickles: function () {
			var self = this,
				startX,
				startY,
				count,
				prevX,
				prevY,
				deltaX,
				deltaY,
				tickled,
				direction,
				axis,
				tickleStartFn = function (e) {
					if ($(e.target).is('.btn') || $(e.target).parents('.btn').length) {
						return;
					}

					startX = e.changedTouches[0].pageX;
					startY = e.changedTouches[0].pageY;

					count = 0;

					direction = false;

					tickled = false;

					prevX = startX;
					prevY = startY;

					deltaX = 0;
					deltaY = 0;

					axis = false;
				},
				tickleMoveFn = function (e) {
					var x = e.changedTouches[0].pageX,
						y = e.changedTouches[0].pageY;

					if (tickled) {
						return;
					}

					deltaX += prevX - x;
					deltaY += prevY - y;

					if (direction === false) {
						if (Math.abs(deltaY) > 20) {
							direction = deltaY < 0 ? -1 : 1;
							axis = 'y';

						} else if (Math.abs(deltaX) > 20) {
							direction = deltaX < 0 ? -1 : 1;
							axis = 'x';
						}
					}

					if (
						(axis == 'x' && Math.abs(deltaX) > 20 && Math.abs(deltaX) / deltaX == direction)
						|| (axis == 'y' && Math.abs(deltaY) > 20 && Math.abs(deltaY) / deltaY == direction)
					) {
						direction *= -1;

						deltaX = 0;
						deltaY = 0;

						count++;
					}

					if (count > 2) {
						tickled = true;
						tickleAnimFn(this);
					}

					prevX = x;
					prevY = y;
				},
				tickleAnimFn = function (element) {
					if (self.paradeMode) {
						return;
					}
					
					if ($(element).is('.faces')) {
						self.setAnim('Bashful', true);

					} else {
						self.setAnim('Giggle01', true);
					}

					self.afterTickle();
				};


			// Tickle Screen/Face
			this.$parent.on('touchstart.face', tickleStartFn);
			this.$parent.on('touchmove.face', tickleMoveFn);

			// Tickle Belly
			$('.controls').on('touchstart.face', tickleStartFn);
			$('.controls').on('touchmove.face', tickleMoveFn);
		},

		accelHandler: function (e) {
			if (e.type == 'drop') {
				if (!this.animIsPlayingFromGroup('drop')) {
					this.setAnimFromGroup('drop');

					this.afterAccel();
				}

			} else if (e.type == 'shake') {
				if (!this.animIsPlayingFromGroup('shake') && !this.animIsPlayingFromGroup('drop')) {
					if (this.animIsPlayingFromGroup('fast')) {
						// TODO: queue to play after

					} else {
						this.setAnimFromGroup('shake');

						this.afterShake();
					}
				}

			} else {
				if (!this.animIsPlayingFromGroup('fast') && !this.animIsPlayingFromGroup('drop') && !this.animIsPlayingFromGroup('shake')) {
					this.setAnimFromGroup('fast');

					this.afterAccel();
				}
			}
		},

		setAnimFromGroup: function (group) {
			if (this.paradeMode && group == 'shake' && BMO.parade.view) {
				BMO.parade.view.wake();
			}

			// No drop, shake, or fast (accel) interactions while in Parade or while doing Intro
			if (this.paradeMode || this.introMode) {
				return;
			}

			var anim = this.animGroups[group][this.animGroupsTicker % this.animGroups[group].length];

			this.setAnim(anim, true);

			this.animGroupsTicker++;
		},

		animIsPlayingFromGroup: function (group) {
			return (this._anim.loopCount < 1 && $.inArray(this._animName, this.animGroups[group]) !== -1);
		},

		afterPoke: function () {
			this.pokes++;

			if (Math.random() < 0.1 || this.pokes >= 4) {
				this.pokes = 0;

				this.state_for = 'poke';

				if (Math.random() < 0.2) {
					this.state = 'angry';

				} else {
					this.randomReactionClip(['react_poke1', 'react_poke2', 'react_poke3', 'react_poke4']);
				}
			}
		},

		afterTickle: function () {
			this.tickles++;

			if (Math.random() < 0.33 || this.tickles >= 3) {
				this.tickles = 0;

				this.state_for = 'tickle';

				this.randomReactionClip(['react_tickle1', 'react_tickle2', 'react_tickle3', 'react_tickle4']);
			}
		},

		afterAccel: function () {
			if (Math.random() < 0.40) {
				this.state_for = 'accel';

				this.randomReactionClip(['react_accel1', 'react_accel2', 'react_accel3']);
			}
		},

		afterShake: function () {
			if (Math.random() < 0.50) {
				this.state_for = 'shake';

				this.randomReactionClip(['react_shake1', 'react_shake2', 'react_shake3']);
			}
		},

		randomReactionClip: function (names) {
			var self = this,
				loadRandom = function () {
					self.reactionClipName = names[Math.floor(Math.random() * names.length)];

					BMO.audio.preload(self.reactionClipName, function () {
						self.state = 'reaction';
					});
				};

			if (this.paradeMode || this.introMode) {
				return;
			}

			if (this.reactionClipName) {
				BMO.audio.unload(this.reactionClipName, loadRandom);

			} else {
				loadRandom();
			}
		},

		resetInactivity: function (stop) {
			if (this.inactiveTimer) {
				clearTimeout(this.inactiveTimer);
				this.inactiveTimer = null;
			}

			if (this.paradeMode) {
				stop = true;
			}

			this.inactiveLength = 0;
			
			// When stop == true resetting inactivity turns off the inactivity timer completely
			if (!stop) {
				this.stepInactivity();
			}
		},

		stepInactivity: function () {
			if (this.inactiveTimer) {
				clearTimeout(this.inactiveTimer);
				this.inactiveTimer = null;
			}

			if (this.inactiveLength >= this.sleepDelay) {
				this.sleepytime();
				return;
			}

			if (!this.debugAnim && this.inactiveLength > 0) {
				// TODO: We're currently resetting inactivity when a new animation is triggered... so if an animation were longer than the minimum delay below then an inactivity state could trigger while that animation is still playing.  I feel like it would be expensive to resetInactivity on every frame of an animation, so perhaps it would be better to check here inside stepInactivity to see if there's an animation running?
				// For now let's not blink during a Talking animation that hasn't played all the way through
				if (this._animName.indexOf('Talking_') == -1 || this._anim.loopCount > 0) {
					if (this.inactiveLength > this.sleepDelay * 0.25) {
						var r = Math.random();
						// These reset inactivity
						if (r < 0.05) {
							this.setAnim('Wink', true);

						} else if (r < 0.33) {
							this.randomReactionClip(['idle1', 'idle2', 'idle3', 'idle4']);

						// This continues on our way to falling asleep
						} else {
							if (this.inactiveLength > this.sleepDelay * 0.5) {
								this.setAnim('Blink_Bored', true);

							} else {
								this.setAnim('Blink', true);
							}
						}

					} else {
						this.setAnim('Blink', true);
					}
				}
			}

			// Delay until first inactivity reaction, but also delay between reaction and the next one in an inactivity cycle
			var delay = 1500 + Math.floor(Math.random() * this.sleepDelay * 0.2);

			this.inactiveLength += delay;

			this.inactiveTimer = setTimeout(this.stepInactivity.use(this), delay);
		},

		sleepytime: function () {
			this.setAnim('Sleep', true);
		},

		afterShowIdle: function () {
			if (!BMO.tutorialShownOnce) {
				this.say('intro_hello', ['intro_push_buttons']);
			}
		},

		update: function () {
			this._super();

			/* Weirdly, this stops lag in canvas! (but so does writing img to off screen canvas, however loading to off screen canvases will hit memory limit) /*
			/// This block is here now for reference only, could be deleted really
			if (this._anim) {
				var data = this.anims.PokeEye_right.animSheet.frameData[5];
				this.anims.PokeEye_right.animSheet.ctx.drawImage(this.anims.PokeEye_right.animSheet.img, 1, 1, 1, 1, 1, 1, 1,1);
				data = this.anims.PokeEye_left.animSheet.frameData[5];
				this.anims.PokeEye_left.animSheet.ctx.drawImage(this.anims.PokeEye_left.animSheet.img, 1, 1, 1, 1, 1, 1, 1,1);
			}
			*/

			// Do stuff if the current animation has ended
			if (this._anim && this._anim.loopCount > 0) {
				// Note: be careful of creating code here that executes continuously because an animation stays in its loops > 1 state!
				if (this.state == 'angry') {
					this.pokes = 0;
					this.setAnim('Angry', true);
					this.state = '';
					this.state_for = '';

				} else if (this.state == 'reaction') {
					if (this.reactionClipName) {
						if (this.state_for == 'poke') {
							this.pokes = 0;

						} else if (this.state_for == 'tickle') {
							this.tickles = 0;
						}

						this.say(this.reactionClipName);

						this.state = '';
						this.state_for = '';
					}

				} else if (!this.didIdleAfterShow && this._animName == 'Ahh') {
					this.didIdleAfterShow = true;
					this.afterShowIdle();

				} else if (this._animName.indexOf('Talking_') != -1) {
					// End intro mode (allow accel interactions again) once the last bit of intro VO is played.
					// TODO: the problem with this is if the intro talking is interrupted by poking BMO then introMode doesn't get set to false until the users presses a button and goes to the Help overlays.
					if (this.animSounds[this._animName] == 'intro_push_buttons') {
						this.introMode = false;
					}

					var endTalkingAnim,
						nextTalking = this.nextTalking.shift();

					if (nextTalking) {
						this.say(nextTalking, true);

					} else {
						// Grab the mood
						endTalkingAnim = 'End_' + this._anim.animSheet.name.replace('Talking_', '') + '_Talking';

						if (this.anims[endTalkingAnim]) {
							this.setAnim(endTalkingAnim, true);
						}
					}

				} else if (this._animName == 'Sleep' && !BMO.pausedForAlarm) {
					this._anim.rewind();

				} else if (this._animName == 'Iris' && this.irisCallback) {
					this.irisCallback();
					this.irisCallback = false; // otherwise this would keep executing!
				}
			}
		},

		say: function (audioClipName, followupClips) {
			var i,
				talkingAnimName = 'Talking_' + audioClipName;

			this.animSounds[talkingAnimName] = audioClipName;

			// Set followupClips to true to persist what's in the nextTalking queue
			if (followupClips !== true) {
				this.nextTalking.length = 0;
			}

			if (followupClips && followupClips.length) {
				this.nextTalking = followupClips;
			}
			
			this.setAnim(talkingAnimName, true);
		},

		setAnim: function (name, rewind) {
			if (!this.shown) {
				return;
			}

			if (this.introMode && name.indexOf('Talking_intro_') == -1 && name != 'Ahh') {
				this.introMode = false;
			}

			if (name != 'Sleep' && name != 'Blink' && name != 'Blink_Bored') {
				this.resetInactivity();
			}

			if (this.cameraMode) {
				if (name != 'Iris') {
					return;
				}
			}

			this._super.apply(this, arguments);

			// We don't want a follow-up reaction that is pending for one type of interaction to happen after some other interaction
			if (
				(this.state_for == 'poke' && name != 'PokeEye_left' && name != 'PokeEye_right' && name != 'SquishFace' && name != 'Touch_Ouch')
				|| (this.state_for == 'tickle' && name != 'Bashful' && name != 'Giggle01')
				|| (this.state_for == 'accel' && name != 'Whee' && name != 'Whoa' && name != 'Ahhh' && name != 'Falling')
				// || (this.state_for == 'shake' && name != 'Buzz' && name != 'Dizzy')
				|| (this.state_for == 'shake' && name != 'Whee' && name != 'Whoa')
			) {
				this.state = '';
				this.state_for = '';
			}
		},

		cameraIris: function (callback) {
			this.irisCallback = callback;

			this.cameraMode = true;

			// Avoid seeing bit of previous animation just before Iris animation
			// Although it is worth noting that the Iris animation itself has been lazified, and if we skip that then there are some issues with exiting the menu back to a blank BMO face
			this.lazyAnimSleep = false;

			// Since show() calls update() before setAnim('Iris', true) rewinds the animation, we want to make sure the above loop condition isn't true if we exit Camera and then relaunch it, or we might skip our Iris animation.  So rewind now.
			this.anims['Iris'].rewind();

			this.$parent.addClass('iris');

			this.show('Iris');
		},

		irisCancel: function () {
			this.irisCallback = false;

			this.cameraMode = false;

			this.lazyAnimSleep = true;

			// Avoid seeing a little bit of the Iris before the next face animation
			// We're manually sleeping the Iris now since we also have to re-enable lazyAnimSleep for the regular faces mode
			if (this._animName == 'Iris') {
				this._anim.sleep();
			}

			if (this.shown) {
				this.hide();
			}

			this.$parent.removeClass('iris');
		},

		positionDebugAnim: function () {
			this.anims.Ahh.update();
			this.anims.Ahh.sleep = function () {};

			this.setAnim(this.debugAnim);
			this.anims[this.debugAnim].frames = [0];
			this.anims[this.debugAnim].update();

			var dragging = false,
				sheet = this.anims[this.debugAnim].animSheet,
				transform = sheet.$sheet.css('-webkit-transform'),
				sx = parseInt(transform.match(/(-?\d+)px/g)[0], 10),
				sy = parseInt(transform.match(/(-?\d+)px/g)[1], 10),
				x = sx, y = sy,
				ox, oy;

			

			sheet.$sheet[0].onmousedown = function (e) {
				dragging = true;

				ox = (e.pageX - x);
				oy = (e.pageY - y);
			};

			document.body.onmousemove = function (e) {
				if (dragging) {
					x = (e.pageX - ox);
					y = (e.pageY - oy);

					sheet.$sheet.css('-webkit-transform', 'translate3d(' + x + 'px, ' + y + 'px, 0px)');	
				}
			};

			document.body.onmouseup = function () {
				dragging = false;

				if (typeof x === 'undefined') {
					return;
				}

				console.log("offset: {x: " + (x - sx) +", y: " + (y - sy) +"},");
			};
		},

		show: function (noreact) {
			this.shown = true; // so setAnim will work

			if (noreact === 'Iris') {
				this.setAnim('Iris', true);

			} else if (noreact !== true) {
				this.didIdleAfterShow = false;
				this.setAnim('Ahh', true);
			}

			// TODO: this is a feature to help with dev; could be removed in production
			if (this.debugAnim) {
				this.positionDebugAnim();
			}

			this._super();

			this.$parent.removeClass('hide');

			BMO.accel.startWatch();

			this.resetInactivity();
		},

		hide: function () {
			this._super();

			this.$parent.addClass('hide');

			BMO.accel.stopWatch();

			this.resetInactivity(true);

			BMO.audio.stop('Sleep');
		}
	}); // BMO.Face





	/**
	 * Accelerometer Gestures
	 */
	BMO.accel = (function () {
		var _accel = {},
			_watchId = null,
			_options = {frequency: 100},
			_data = [],
			_ctx, _ts = 0,
			_evtstates,
			_evtbuffer = {
				names: null,
				times: null
			},
			_aLowPass = 0.8;
		
		// Zepto custom events only work on DOM nodes
		_accel.$src = $('<div></div>');

		_accel.startWatch = function () {
			if (window.cordova) {
				_watchId = navigator.accelerometer.watchAcceleration(_getAccelerationSnapshot, _handleError, _options);

			} else {
				window.addEventListener('devicemotion', _deviceMotionHandler, false);
			}

			_evtstates = {
				'drop': 0,
				'fastx': 0,
				'fasty': 0,
				'fastz': 0,
				'shake': 0
			};

			_evtbuffer.names = [];
			_evtbuffer.times = [];
		};
		
		_accel.stopWatch = function () {
			if (window.cordova && _watchId !== null) {
				navigator.accelerometer.clearWatch(_watchId);
				_watchId = null;
			}

			if (!window.cordova) {
				window.removeEventListener('devicemotion', _deviceMotionHandler, false);
			}
		};
		
		_accel.addGraphs = function () {
			$('.container').append('<canvas id="graphAccel" width="768" height="450"></canvas>');

			_ctx = $('#graphAccel').get(0).getContext('2d');
			_ctx.fillStyle = '#f00';

			// var foo = 0;
			// setInterval(function () {
			// 	foo += 2;
			// 	_ctx.fillRect(foo, 0, 1, 1);
			// }, 1000/10);
		};

		function _getAccelerationSnapshot() {
			navigator.accelerometer.getCurrentAcceleration(_assessCurrentAcceleration, _handleError);
		}

		function _deviceMotionHandler(e) {
			/* Web: accelerationIncludingGravity can be null (desktop / no permission). */
			if (e.accelerationIncludingGravity && e.accelerationIncludingGravity.x !== null) {
				_assessCurrentAcceleration(e.accelerationIncludingGravity);
			}
		}
		
		function _assessCurrentAcceleration(acceleration) {
			var copy = {x: acceleration.x, y: acceleration.y, z: acceleration.z},
				nextEvent = false,
				triggerEvent = false,
				now = Date.now();


			/*
			if (_data[0]) {
				copy.x = (copy.x * _aLowPass) + (_data[0].x * (1 - _aLowPass));
				copy.y = (copy.y * _aLowPass) + (_data[0].y * (1 - _aLowPass));
				copy.z = (copy.z * _aLowPass) + (_data[0].z * (1 - _aLowPass));
			}
			*/

			_data.unshift(copy);
			if (_data.length > 10) {
				_data.pop();
			}



			// Check the last 3-4 values and sum up the abs values of their differences, and if there is a change greater than some threshold, that's a fast movement in one direction
			if (_data.length > 5 && Math.abs(_data[0].x - _data[1].x) + Math.abs(_data[1].x - _data[2].x) > 9) {
				if (0 == _evtstates.fastx) {
					//_evtbuffer.names.push('fastx');
					nextEvent = 'fastx';
				}
				_evtstates.fastx += 2;

			} else {
				_evtstates.fastx--;
				if (_evtstates.fastx < 0) {
					_evtstates.fastx = 0;
				}
			}

			if (_data.length > 5 && Math.abs(_data[0].y - _data[1].y) + Math.abs(_data[1].y - _data[2].y) > 7) {
				if (0 == _evtstates.fasty) {
					//_evtbuffer.names.push('fasty');
					nextEvent = 'fasty';
				}
				_evtstates.fasty += 2;

			} else {
				_evtstates.fasty--;
				if (_evtstates.fasty < 0) {
					_evtstates.fasty = 0;
				}
			}

			if (_data.length > 5 && Math.abs(_data[0].z - _data[1].z) + Math.abs(_data[1].z - _data[2].z) > 8) {
				if (0 == _evtstates.fastz) {
					//_evtbuffer.names.push('fastz');
					nextEvent = 'fastz';
				}
				_evtstates.fastz += 2;

			} else {
				_evtstates.fastz--;
				if (_evtstates.fastz < 0) {
					_evtstates.fastz = 0;
				}
			}


			// If the abs val of all accelerations is zero, that's free fall; so if the sum of the abs values of all accelerations is less than some threshold, that's a drop
			if (Math.abs(_data[0].x) + Math.abs(_data[0].y) + Math.abs(_data[0].z) < 5) {
				if (0 == _evtstates.drop) {
					//_evtbuffer.names.push('drop');
					nextEvent = 'drop';
				}
				_evtstates.drop += 2;
				
			} else {
				_evtstates.drop--;
				if (_evtstates.drop < 0) {
					_evtstates.drop = 0;
				}
			}

			// If the state counts for any of the fast movements get high, that implies high frequency fast movement, which then implies shaking! =)  We could actually detect shaking on a particular axis independently here if we wanted easily
			if (_evtstates.fastx > 12 || _evtstates.fasty > 12 || _evtstates.fastz > 12) {
				if (0 == _evtstates.shake) {
					//_evtbuffer.names.push('shake');
					nextEvent = 'shake';
				}
				_evtstates.shake += 4;

				// Clear the state buildup by reducing to a smaller number
				_evtstates.fastx = 2;
				_evtstates.fasty = 2;
				_evtstates.fastz = 2;

			} else {
				_evtstates.shake--;
				if (_evtstates.shake < 0) {
					_evtstates.shake = 0;
				}
			}


			// TODO: don't want to fire a jillion of these events at a time... need some delay between them, also the handler that cues the animation probably should ignore new ones while the animation is playing?


			// In this case, since we're overriding the nextEvent name, drop and shake have higher precendence over the fastx/y type events if they're detected at the same time
			if (nextEvent) {
				_evtbuffer.names.push(nextEvent);
				_evtbuffer.times.push(now);
			}


			// Fire off drops and shakes as they happen
			if (nextEvent == 'drop' || nextEvent == 'shake') {
				triggerEvent = nextEvent;

			// For the fast movement events, build in a delay so that drop/shake have a chance to be detected
			} else {
				var i = _evtbuffer.times.length;
				while (i--) {
					if (now - _evtbuffer.times[i] > 250) {
						triggerEvent = _evtbuffer.names[i];
						break;
					}
				}
			}

			if (triggerEvent) {
				_evtbuffer.names.length = 0; // truncate
				_evtbuffer.times.length = 0; // truncate

				_accel.$src.trigger(triggerEvent);
				///console.log(triggerEvent;
			}


			// Helpful for debugging / designing the events
			_visualize(acceleration, triggerEvent);
		}

		var _vty = 0;
		function _visualize(acceleration, name) {
			if (!_ctx) {
				return;
			}

			_ts++;

			if (_ts >= 768) {
				_ts = 0;
			}

			// if (_ts % 2 == 0) {
			// 	return;
			// }

			_ctx.clearRect(_ts, 1, 20, 350);
			_ctx.fillStyle = '#666';
			_ctx.fillRect(_ts, 50, 1, 1);
			_ctx.fillRect(_ts, 150, 1, 1);
			_ctx.fillRect(_ts, 250, 1, 1);
			_ctx.fillStyle = '#f00';
			_ctx.fillRect(_ts, 50 + -acceleration.x * 3, 1, 1);
			_ctx.fillRect(_ts, 150 + -acceleration.y * 3, 1, 1);
			_ctx.fillRect(_ts, 250 + -acceleration.z * 3, 1, 1);

			/*
			if (_evtbuffer.names.length) {
				_ctx.fillText(_evtbuffer.names[0], _ts, 375);
				if (_evtbuffer.names[1]) _ctx.fillText(_evtbuffer.names[1], _ts, 390);
				if (_evtbuffer.names[2]) _ctx.fillText(_evtbuffer.names[2], _ts, 405);
				if (_evtbuffer.names[3]) _ctx.fillText(_evtbuffer.names[3], _ts, 420);
				if (_evtbuffer.names[4]) _ctx.fillText(_evtbuffer.names[4], _ts, 435);
			}
			*/

			if (name) {
				_ctx.fillText(name, _ts, 375 + ((_vty % 5) * 15));
				_vty++;
			}
		}
	 
		function _handleError() {
		}
		
		return _accel;
	})();


}());
