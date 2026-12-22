(function () {

	"use strict";


	BMO.wallpaper = {
		view: null
	};


	BMO.WallpaperView = BMO.View.extend({
		// So we don't call show() until after the menus are created
		shown: false,

		testing: false,

		state: 'backgrounds',

		stateTimer: null,
		stateDelay: 3000,

		$screens: null,
		$backgrounds: null,
		$dialog: null,

		$page_effect: null,

		$dimmer: null,

		carouselBGs: null,

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.camera'); // Reuse .camera container!

			this.testing = settings.testing || false;

			this._super(settings);

			BMO.wallpaper.view = this;

			BMO.fullscreenView = true;

			this.show();
		}, // init()

		addDOM: function () {
			var html = ''
				+ '<div class="screens hide">'
				+ '</div>' // .screens
				+ '<div class="page_effect uncover">'
					+ '<div class="sheet sheet3 position3"></div>'
					+ '<div class="sheet sheet2 position2"></div>'
					+ '<div class="sheet sheet1 position1"></div>'
				+ '</div>' // .page_effect
				+ '';

			this.$view.html(html);

			this.$view.addClass('wallpaper');

			this.$screens = this.$view.find('.screens');
			this.$page_effect = this.$view.find('.page_effect');
		}, // addDOM()

		addScreens: function () {
			var html = ''
				+ '<div class="screen backgrounds hide">'
					+ '<div class="carousel">'
						+ '<ul class="mover">'
							+ '<li></li>'
							+ '<li></li>'
							+ '<li></li>'
							+ '<li></li>'
							+ '<li></li>'
						+ '</ul>'
					+ '</div>' // .carousel
					+ '<ul class="btns top_btns">'
						+ '<li class="btn quit">Back</li>'
					+ '</ul>'
					+ '<ul class="btns bottom_btns">'
						+ '<li class="btn prev">&nbsp;</li>'
						+ '<li class="btn use_this">Use This!</li>'
						+ '<li class="btn next">&nbsp;</li>'
					+ '</ul>'
				+ '</div>' // .screen.backgrounds

				+ '<div class="dimmer"></div>'

				+ '<div class="dialog hide">'
					+ '<p class="message"></p>'
					+ '<div class="instructions hide">'
						+ '<p class="i_home"><span></span>Save the shared image to Photos</p>'
						+ '<p class="i_photos"><span></span>Open Photos and find the image</p>'
						+ '<p class="i_menu"><span></span>Tap Share, then &ldquo;Use as Wallpaper&rdquo;</p>'
					+ '</div>'
					+ '<p class="btn what_now">What now?</p>'
					+ '<p class="btn ok">Okay!</p>'
				+ '</div>' // .dialog
				+ '';

			this.$screens.html(html);

			this.$backgrounds = this.$view.find('.backgrounds');
			this.$dialog = this.$view.find('.dialog');

			this.$dimmer = this.$view.find('.dimmer');

			this.carouselBGs = new RollingJiantCarousel(
                this.$view.find('.backgrounds .carousel'),
                {
                	$prevnext: this.$backgrounds.find('.bottom_btns'),
                    marcopolo: true,
                    forceLegacyPositioning: true,
                    rolling: {
                    	index: 0,
                    	count: 15, // Number of wallpapers
                    	setContent: function (offset, $el) {
                    		var url,
                    			index = this.index + offset;

                    		if (index >= this.count) {
                    			index -= this.count;

                    		} else if (index < 0) {
                    			index += this.count;
                    		}

                    		url = 'wallpaper/images/previews/wallpaper_' + ('00' + (index + 1)).slice(-2) + '.jpg';

                    		$el.attr('data-url', url);
                    		$el.css('background-image', 'url(' + url + ')');
                    	}
                    }
                }
            );

			this.setState('backgrounds');

			this.addScreenHandlers();
		},

		addHandlers: function () {},

		addScreenHandlers: function () {
			var self = this;

			this.$view.find('.quit').on('tap.wallpaper', function () {
				Bango.event('Click', 'Quit to Main Menu', 'Game');
				
				BMO.audio.play('uicancel');
				self.quit();
			});

			this.$view.find('.use_this').on('tap.wallpaper', function () {
				BMO.audio.play('uiconfirm');
				self.saveWallpaper();
			});

			this.$dialog.find('.ok').on('tap.wallpaper', function () {
				BMO.audio.play('uiconfirm');
				self.hideDialog();
			});

			this.$dialog.find('.what_now').on('tap.wallpaper', function () {
				BMO.audio.play('uiselect');
				self.showDialog('instructions');
			});

			this.$view.find('.btn.prev').on('tap.wallpaper', function () {
				BMO.audio.play('uiselect');
			});

			this.$view.find('.btn.next').on('tap.wallpaper', function () {
				BMO.audio.play('uiselect');
			});
		}, // addScreenHandlers()

		removeHandlers: function () {
			this.$view.find('.quit').off('.wallpaper');

			this.$view.find('.use_this').off('.wallpaper');
			
			this.$dialog.find('.ok').off('.wallpaper');
			
			this.$dialog.find('.what_now').off('.wallpaper');

			this.$view.find('.btn.prev').off('.wallpaper');
			this.$view.find('.btn.next').off('.wallpaper');
		}, // removeHandlers()

		setState: function (state) {
			var prevState = this.state;

			this.state = state;

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}

			if (this.state == 'backgrounds') {
				this.$backgrounds.show();
				this.setStateDelayed('backgrounds_reveal', 100);

			} else if (this.state == 'backgrounds_reveal') {
				this.$backgrounds.removeClass('hide');
			}
		}, // setState()

		setStateDelayed: function (state, delay) {
			var self = this;

			delay = delay || this.stateDelay;

			this.stateTimer = setTimeout(function () {self.setState(state);}, delay);
		}, // setStateDelayed()

		showDialog: function (which) {
			if (which == 'saving') {
				this.$dialog.find('.instructions').addClass('hide');
				this.$dialog.removeClass('show_instructions');
				this.$dialog.find('.message').removeClass('hide').html('Saving . . .');
				this.$dialog.find('.btn').hide();

			} else if (which == 'saved') {
				this.$dialog.find('.message').html('Share/save the image, then set it as wallpaper in Photos.');
				this.$dialog.find('.btn').show();

			} else if (which == 'instructions') {
				this.$dialog.find('.what_now').hide();
				this.$dialog.find('.message').addClass('hide');
				this.$dialog.addClass('show_instructions');
				this.$dialog.find('.instructions').removeClass('hide');
			}

			if (this.$dimmer.hasClass('beforeFadeIn')) {
				this.$dialog.removeClass('hide');

			} else {
				this.dimIn(function () {
					this.$dialog.removeClass('hide');
				}.use(this));
			}
		},

		hideDialog: function () {
			this.$dialog.addClass('hide');

			this.dimOut(function () {

			}.use(this));
		},

		dimIn: function (after) {
			this.$dimmer.addClass('beforeFadeIn');

			window.BeemoWeb.onTransitionEnd(this.$dimmer[0], function () {
				after();
			}, 1200);

			setTimeout(function () {
				this.$dimmer.addClass('fadeIn');
			}.use(this), 25);
		},

		dimOut: function (after) {
			this.$dimmer.addClass('beforeFadeOut');
			this.$dimmer.removeClass('beforeFadeIn fadeIn');

			window.BeemoWeb.onTransitionEnd(this.$dimmer[0], function () {
				this.$dimmer.removeClass('beforeFadeOut fadeOut');
				after();
			}.use(this), 1200);

			setTimeout(function () {
				this.$dimmer.addClass('fadeOut');
			}.use(this), 25);
		},

		saveWallpaper: function () {
			var wallpaper = this.carouselBGs.makeSelection().attr('data-url'),
				afterFn = function () {
					this.showDialog('saved');
				}.use(this);

			this.showDialog('saving');

			if (window.SaveImage) {
				// We're no longer using the full iPad Retina resolution wallpapers in the app GUI because of their performance.  But we can still give the end user the nicer wallpapers that they paid for.
				wallpaper = wallpaper.replace('previews', 'wallpaper');

				SaveImage.save(
					'www/' + wallpaper,
					afterFn,
					function () {
						console.log('err');
						afterFn();
					}
				);

			} else {
				setTimeout(afterFn, 1000);
			}

			Bango.event('Click', 'Wallpaper Saved', '');
		},

		show: function () {
			this.shown = true;

			// BMO.audio.preloadSet('wallpaper');

			this.$view.show();
			this.$view.removeClass('hide');

			if (this.testing) {
				$('.faceplate').hide();
				$('.controls').hide();
				$('.faces').hide();

				this.$screens.removeClass('hide');

				this.addScreens();

				this.$page_effect.addClass('hide');
				this.$page_effect.hide();

			} else {
				BMO.blockAll(true);

				window.BeemoWeb.onTransitionEnd(this.$page_effect.find('.sheet1')[0], function () {

					if (BMO.face.shown) {
						BMO.face.hide();
					}

					BMO.screenmenus.hide();

					$('.faceplate').hide();
					$('.controls').hide();
					$('.faces').hide();

					this.$screens.removeClass('hide');

					this.addScreens();

					setTimeout(function () {
						this.$page_effect.addClass('hide');
						this.$page_effect.hide();

						// blockAll is already true here
						BMO.audio.preloadSet('wallpaper', function () {
							BMO.blockAll(false);

							BMO.audio.play('wallpaper_intro');
						});
					}.use(this), 100);

				}.use(this), 1600);

				setTimeout(function () {
					this.$page_effect.removeClass('uncover');
				}.use(this), 250);
			}
		}, // show()

		hide: function () {
			// View is always destroyed instead of hidden!
		}, // hide()

		quit: function () {
			this.destroy();
			// BMO.screenmenus.resume();
		},

		destroy: function () {
			this._super();

			BMO.blockAll(true);

			BMO.fullscreenView = false;

			// BMO.audio.unloadSet('wallpaper');

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
			}

			$('.faceplate').show();
			$('.controls').show();
			$('.faces').show();

			BMO.screenmenus.show();

			var destroyAfterTransition = function () {

				/// TODO: what else to deallocate here?

				BMO.audio.stop('wallpaper_intro');

				// TODO: make sure sounds are deallocated
				BMO.audio.unloadSet('wallpaper');

				this.carouselBGs = null;

				this.$view.addClass('hide');
				this.$view.hide();

				this.$view.empty();
				this.$view.removeClass('wallpaper');
				this.$view = null;
				
				this.$screens = null;
				this.$backgrounds = null;
				this.$dialog = null;

				this.$page_effect = null;

				this.$dimmer = null;

				BMO.wallpaper.view = null;

				BMO.blockAll(false);

			}.use(this);

			if (this.$view.hasClass('hide')) {
				destroyAfterTransition();

			} else {
				window.BeemoWeb.onTransitionEnd(this.$page_effect.find('.sheet1')[0], destroyAfterTransition, 1600);

				this.$page_effect.addClass('out');

				var $current_wall = this.carouselBGs.makeSelection(),
					$mover = this.carouselBGs.activeMover.$mover,
					wall_i = $current_wall.index();

				this.$page_effect.find('.sheet1').css('background-image', 'url(' + $mover.find('li').eq(wall_i - 2).attr('data-url') + ')');
				this.$page_effect.find('.sheet2').css('background-image', 'url(' + $mover.find('li').eq(wall_i - 1).attr('data-url') + ')');
				this.$page_effect.find('.sheet3').css('background-image', 'url(' + $current_wall.attr('data-url') + ')');

				setTimeout(function () {
					this.$page_effect.show();
					this.$page_effect.removeClass('hide');

					this.$screens.addClass('hide');

					setTimeout(function () {
						this.$page_effect.addClass('uncover');
					}.use(this), 50);
				}.use(this), 100);
			}
		} // destroy()
	}); // BMO.WallpaperView


}());