/// TODO: just here for kompy development... remove when integrated
if (typeof BMO === 'undefined') {
	BMO = {};
}


(function () {

	"use strict";


	BMO.kompy = {
		view: null,
		game: null,

		pendingDestruction: false,

		impactLoaded: false,
		impactOnLoad: function () {
			this.impactLoaded = true;
		}
	};


	window.ImpactPrefix = 'kompy/'


	BMO.KompyView = BMO.View.extend({
		shown: true,

		state: 'start',

		stateTimer: null,
		stateDelay: 3000,
		prevStateAfterDelay: false,
		prevDelay: false,

		lives: 3,
		maxLives: 3,

		// 25000 seems reasonable as a default hiscore... I think ~90000 is possible in theory...
		hiscore: parseInt(window.parseStorage(window.BeemoStorage.getItem('BMO_kompy_hiscore')), 10) || 25000,
		score: 0,
		displayScore: 0,
		$score: null,

		againMenu: '.yes',

		ticks: 0,

		currentLevelNum: 0,

		// OK, so there's impact loading async, there's creating a game object async, and then there's having a level running... Can't try to create a game until we've got impact.  Can't configure ig.game until we've created a game.
		impactLoadedPromise: null,
		impactGamePromise: null,
		impactLevelPromise: null,

		paused: false,
		stateToResume: false,

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.screengame.kompy');

			this._super(settings);

			BMO.kompy.view = this;

			this.$score = this.$view.find('.score');			

			this.setState('start');
			///TODO: testing, temporary
			// this.setState('instructions');
			// this.$view.find('.start').hide();

			this.drawScore();

			this.impactLoadedPromise = new BMO.Promise();
			this.impactGamePromise = new BMO.Promise();

			BMO.kompy.pendingDestruction = false;

			BMO.blockAll(true);
			BMO.audio.preloadSet('kompy', function () {
				BMO.blockAll(false);

				BMO.audio.play('kompy_intro');
			});
		}, // init()

		addDOM: function () {
			var html = ''
				+ '<div class="gamecontainer">'
					+ '<canvas id="kompycanvas"></canvas>'
    				+ '<p class="score">0</p>'

					+ '<div class="screen leveltitle">'
						+ '<p>Level 1</p>'
						+ '<div>x # lives go here</div>'
					+ '</div>'

					+ '<div class="screen gameover">'
						+ '<p class="your_score"><span class="your_score_label">Your Score:</span> <span class="your_score_val">0</span></p>'
						+ '<p class="hi_score">Hi-Score: <span class="hi_score_val">0</span></p>'
					+ '</div>'

					+ '<div class="bottombar">'
						+ '<div class="play_again">'
							+ '<p>Play Again? <span class="yes">Y</span><span>/</span><span class="no">N</span></p>'
						+ '</div>'
					+ '</div>'

					+ '<div class="screen instructions">'
						+ '<p>'
							+ '<span class="inst_move">Move</span>'
							+ '<span class="inst_attack">Attack</span>'
							+ '<span class="inst_jump">Jump</span>'
						+ '</p>'
					+ '</div>'

					+ '<div class="screen smooch">'
						+ '<p>Save Smooch The</p>'
						+ '<div class="screen"></div>'
					+ '</div>'

					+ '<div class="screen start">'
						+ '<p class="inst_start"><span>Start</span></p>'
					+ '</div>'

					+ '<div class="screen youwin"><div></div></div>'

					+ '<div class="screen resume"><p><span>Resume</span></p></div>'
				+ '</div>';

			this.$view.html(html);
		}, // addDOM()

		addHandlers: function () {
			var self = this,
				changeMenu = function () {
					self.againMenu = (self.againMenu == '.yes') ? '.no' : '.yes';
					self.$view.find('.play_again span').removeClass('current');
					self.$view.find(self.againMenu).addClass('current');
				},
				selectMenu = function () {
					if (self.againMenu == '.yes') {
						self.setState('reset');

					} else {
						Bango.event('Click', 'Quit to Main Menu', 'Game');

						self.quit();
					}
				},
				ki = 0,
				kode = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'red', 'green'];

			BMO.controlPanel.clear(250);

			$('.container').on('pauseForResign.kompy', function () {
				if (self.state != 'start') {
					if (self.state != 'pauseUntilResume') {
						self.stateToResume = self.state;
					}

					self.setState('pauseUntilResume');
				}
			});

			$('.container').on('pauseForAlarm.kompy', function () {
				self.pause();
			});

			$('.container').on('unpauseFromAlarm.kompy', function () {
				self.unpause();
			});

			self.$view.on('tap.kompy', function () {
				if (self.state == 'start') {
					self.setState('smooch');

				} else if (self.state == 'pauseUntilResume') {
					self.setState('resume');
				}
			});

			self.$view.find('.yes').on('tap.kompy', function () {
				self.againMenu = '.yes';
				selectMenu();
			});

			self.$view.find('.no').on('tap.kompy', function () {
				self.againMenu = '.no';
				selectMenu();
			});

			$(BMO.controls.menu).on('down.kompy', function () {
				Bango.event('Click', 'Quit to Main Menu', 'Game');
				
				self.quit();
			});

			$(BMO.controls.any).on('down.kompy', function (e, controlEvent) {
				if (controlEvent.name == 'menu') {
					return;
				}				

				if (self.state != 'play' && controlEvent.name == kode[ki]) {
					ki++;

					if (ki == kode.length) {
						self.maxlives = 30;
						self.lives = 30;

					} else {
						return;
					}

				} else {
					ki = 0;
				}

				if (self.state == 'start') {
					self.setState('smooch');
					controlEvent.cancel();

				} else if (self.state == 'smooch') {
					self.setState('instructions');
					controlEvent.cancel();

				} else if (self.state == 'instructions') {
					self.setState('begin');
					controlEvent.cancel();

				} else if (self.state == 'leveltitle') {
					// Don't want to be able to skip ahead to a point where we need the game object before it has been fully created.
					if (BMO.kompy.game) {
						self.setState('play');
					}
					
					controlEvent.cancel();
				}
			});

			$(BMO.controls.left).on('down.kompy', function () {
				if (self.state == 'gameover') {
					changeMenu();
				}

				if (self.state == 'play') {
					self.igButtonDown('left');
				}
			});

			$(BMO.controls.left).on('up.kompy', function () {
				if (self.state == 'play') {
					self.igButtonUp('left');
				}
			});

			$(BMO.controls.right).on('down.kompy', function () {
				if (self.state == 'gameover') {
					changeMenu();
				}

				if (self.state == 'play') {
					self.igButtonDown('right');
				}
			});

			$(BMO.controls.right).on('up.kompy', function () {
				if (self.state == 'play') {
					self.igButtonUp('right');
				}
			});

			$(BMO.controls.red).on('down.kompy', function () {
				if (self.state == 'gameover') {
					selectMenu();

				} else if (self.state == 'pauseUntilResume') {
					self.setState('resume');
				}

				if (self.state == 'play') {
					self.igButtonDown('attack');
					self.igButtonUp('attack');///
				}
			});

			$(BMO.controls.red).on('up.kompy', function () {
				if (self.state == 'play') {
					// self.igButtonUp('attack');
				}
			});

			$(BMO.controls.green).on('down.kompy', function () {
				if (self.state == 'gameover') {
					selectMenu();
				}

				if (self.state == 'play') {
					self.igButtonDown('jump');
					self.igButtonUp('jump');///
				}
			});

			$(BMO.controls.green).on('up.kompy', function () {
				if (self.state == 'play') {
					// self.igButtonUp('jump');
				}
			});
		}, // addHandlers()

		removeHandlers: function () {
			$('.container').off('.kompy');

			this.$view.off('.kompy');

			this.$view.find('.yes').off('.kompy');
			this.$view.find('.no').off('.kompy');

			$(BMO.controls.menu).off('.kompy');

			$(BMO.controls.any).off('.kompy');
			$(BMO.controls.left).off('.kompy');
			$(BMO.controls.right).off('.kompy');
			$(BMO.controls.red).off('.kompy');
			$(BMO.controls.green).off('.kompy');
		},

		igButtonDown: function (action) {
			ig.input.actions[action] = true;
			if (!ig.input.locks[action]) {
				ig.input.presses[action] = true;
				ig.input.locks[action] = true;
			}
		},

		igButtonUp: function (action) {
			ig.input.delayedKeyup[action] = true;	
		},

		igButtonReset: function () {
			var i, actions = ['left', 'right', 'attack', 'jump'];

			for (i = 0; i < actions.length; i++) {
				ig.input.actions[actions[i]] = false;
				ig.input.presses[actions[i]] = false;
				ig.input.locks[actions[i]] = false;
			}
		},

		pause: function () {
			this.paused = true;

			if (BMO.kompy.game) {
				BMO.kompy.game.freeze = true;
			}

			BMO.audio.stop('kompy_music');

			BMO.controlPanel.clear(500);
			
			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}
		},

		unpause: function () {
			this.paused = false;

			if (BMO.kompy.game && this.state == 'play') {
				BMO.kompy.game.freeze = false;

				BMO.audio.loop('kompy_music');
			}

			if (this.prevStateAfterDelay) {
				this.setStateDelayed(this.prevStateAfterDelay, this.prevDelay);
			}
		},

		startImpact: function () {
			this.impactGamePromise
				.done(function () {
					ig.system.stopRunLoop();
				});


			if (BMO.kompy.game) {
				return;
			}

			// Impact loading process tends to block... TODO: any way to make it more stable/async?
			// NOTE: Could actually have impact preloader running in background while user is going through title/instructions... and it might be done by the time the user gets through though.  But... if we need to asynchronously pull in impact, and asynchronously load the sound files... might still need a loading step for the game

			if (BMO.kompy.impactLoaded) {
				this.impactLoadedPromise.resolve();

			} else {
				BMO.kompy.impactOnLoad = function () {
					BMO.kompy.impactLoaded = true;
					this.impactLoadedPromise.resolve();
				}.use(this);
			}

			$('#kompycanvas').on('gamecreated', function () {
				this.impactGamePromise.resolve();
			}.use(this));

			this.impactLoadedPromise
				.done(function () {
					setTimeout(function () {
						// TODO: this isn't actually running retina res on retina iphone...
						ig.main('#kompycanvas', BMO.kompy.Game, 60, 2 * 160, 2 * 130, 2 * BMO.scale);
					}, 50);
				});
		},

		reset: function () {
			this.score = 0;
			this.displayScore = 0;
			this.drawScore();
			this.lives = this.maxLives;

			this.loadLevel(1);
		},

		died: function () {
			this.$score.hide();

			this.lives--;

			if (this.lives == 0) {
				this.setStateDelayed('gameover', 1500);

			} else {
				this.setStateDelayed('retry', 1500);
			}
		},

		updateScore: function (points) {
			this.score += points;
		},

		update: function () {
			// Throttle down DOM painting since update() is called by impact
			if (this.ticks % 6 == 0) {
				if (this.score > this.displayScore) {
					this.displayScore += 127;
					if (this.displayScore > this.score) {
						this.displayScore = this.score;
					}

					this.drawScore();
				}
			}

			this.ticks++;
		},

		drawScore: function () {
			///this.$score.text(('00000' + this.displayScore).slice(-5));
			this.$score.html((('     ' + this.displayScore).slice(-5)).replace(/\s/g, '&nbsp;&nbsp;'));
		},

		setState: function (state) {
			this.state = state;

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
				this.prevStateAfterDelay = false;
			}

			if (this.state == 'start') {

			} else if (this.state == 'smooch') {
				this.$view.find('.smooch').show();
				this.$view.find('.start').hide();
				this.setStateDelayed('instructions');

			} else if (this.state == 'instructions') {
				this.$view.find('.instructions').show();
				this.$view.find('.smooch').hide();
				this.setStateDelayed('begin');

			} else if (this.state == 'begin') {
				Bango.event('Game_Start', 'Kompy', 'Game', 'Game Play');

				this.loadLevel(1);

			} else if (this.state == 'retry') {
				this.loadLevel(this.currentLevelNum);

			} else if (this.state == 'leveltitle') {
				BMO.controlPanel.clear(1000);

				BMO.audio.stop('kompy_music');

				this.$view.find('.leveltitle p').html('Level ' + this.currentLevelNum);
				this.$view.find('.leveltitle div').html('x ' + this.lives);
				this.$view.find('.leveltitle').show();
				this.$view.find('.instructions').hide();
				this.$view.find('.gameover').hide();
				this.$view.find('.bottombar').hide();

				BMO.audio.play('kompy_new_life');

				this.startImpact();

				var ts = Date.now();

				this.impactGamePromise
					.done(function () {
						this.setStateDelayed('play', Math.max(1, 2000 - (Date.now() - ts)));
					}.use(this));

			} else if (this.state == 'play') {
				ig.system.startRunLoop();

				// Don't want to display the impact canvas until the level is actually really running.
				this.impactLevelPromise
					.done(function () {
						BMO.kompy.game.freeze = false;
						this.$score.show();
						this.$view.find('.leveltitle').hide();

						BMO.audio.loop('kompy_music');
					}.use(this));

			} else if (this.state == 'gameover') {
				BMO.controlPanel.clear(250);

				this.$view.find('.gameover').removeClass('win');
				this.showGameover();

			} else if (this.state == 'win') {
				BMO.audio.stop('kompy_music');

				this.$view.find('.youwin').show().attr('data-win', '1');

				this.setStateDelayed('win2', 1500);

			} else if (this.state == 'win2') {
				this.$view.find('.youwin').attr('data-win', '2');

				BMO.audio.play('kompy_smooch');

				this.setStateDelayed('win3', 1500);

			} else if (this.state == 'win3') {
				this.$view.find('.youwin').attr('data-win', '3');

				this.setStateDelayed('win4', 2000);

			} else if (this.state == 'win4') {
				this.$view.find('.gameover').addClass('win');
				this.state = 'gameover';
				this.showGameover();

				this.$view.find('.youwin').hide();

			} else if (this.state == 'reset') {
				this.reset();
			
			} else if (this.state == 'pauseUntilResume') {
				this.pause();
				this.$view.find('.resume').show();

			} else if (this.state == 'resume') {
				this.state = this.stateToResume;
				this.$view.find('.resume').hide();
				this.unpause();
			}
		}, // setState()

		showGameover: function () {
			if (this.score >= this.hiscore) {
				this.hiscore = this.score;

				window.BeemoStorage.setItem('BMO_kompy_hiscore', this.hiscore);
				
				this.$view.find('.your_score_label').text('New Hi-Score!');

			} else {
				this.$view.find('.your_score_label').text('Your Score:');
			}

			this.$view.find('.your_score_val').text(this.score);
			this.$view.find('.hi_score_val').text(this.hiscore);
			this.$view.find('.gameover').show();
			this.$view.find('.bottombar').show();
			this.againMenu = '.yes';
			this.$view.find('.play_again span').removeClass('current');
			this.$view.find(this.againMenu).addClass('current');


			if (this.$view.find('.gameover').hasClass('win')) {
				BMO.audio.play('kompy_win');

				Bango.event('Game_Complete', 'Kompy:success', 'Game', 'Game Complete');

			} else {
				BMO.audio.play('kompy_lose');

				Bango.event('Game_Complete', 'Kompy:failure', 'Game', 'Game Complete');
			}
		},

		setStateDelayed: function (state, delay) {
			var self = this;

			delay = delay || this.stateDelay;

			this.prevStateAfterDelay = state;
			this.prevDelay = delay;

			this.stateTimer = setTimeout(function () {self.prevStateAfterDelay = false; self.setState(state);}, delay);
		},

		loadLevel: function (num) {
			this.impactGamePromise
				.done(function () {
					this.igButtonReset();

					BMO.kompy.game.freeze = true;
					BMO.kompy.game.loadLevelDeferred(num);
				}.use(this));

			this.impactLevelPromise = new BMO.Promise();

			$('#kompycanvas').on('kompyrunning', function () {
				this.impactLevelPromise.resolve();
			}.use(this));

			this.currentLevelNum = num;

			this.setState('leveltitle');
		},

		quit: function (menu) {
			this.destroy();
			BMO.screenmenus.resume();

			Bango.event('Game_Complete', 'Kompy', 'Game', 'Game Stop During Play');
		},

		destroy: function () {
			this._super();

			BMO.audio.stop('kompy_intro');

			BMO.audio.stop('kompy_music');

			// TODO: make sure sounds are deallocated
			BMO.audio.unloadSet('kompy');

			// TODO! Deallocate impact game stuff
			if (BMO.kompy.game) {
				if (this.impactLevelPromise) {
					this.impactLevelPromise.reject();
				}

				BMO.kompy.game.destroy();
				BMO.kompy.game = null;

			// Need to successfully destroy the game even if we quit (and destroy) the kompyview WHILE the game is still being loaded!
			} else {
				this.impactLoadedPromise.reject();
				this.impactGamePromise.reject();

				BMO.kompy.pendingDestruction = true;
			}

			if (this.paused) {
				this.unpause();
			}
			
			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
			}

			this.$view.empty();
			this.$view = null;
			BMO.kompy.view = null;
		} // destroy()
	}); // BMO.KompyView

}());