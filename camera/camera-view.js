(function () {

	"use strict";


	BMO.camera = {
		view: null,

		// These persist after they are created:
		popoverOptions: false,
		inputImg: false,
		stickerImg: false,
		cacheBust: 0,

		output: {
			canvas: false,
			ctx: null,
			width: 768,
			height: 1136
		}
	};


	BMO.CameraView = BMO.View.extend({
		// So we don't call show() until after the menus are created
		shown: false,

		testing: false,

		state: 'pick_menu',

		stateTimer: null,
		stateDelay: 3000,

		$screens: null,
		$pick_menu: null,
		$backgrounds: null,
		$stickers: null,
		$overlay: null,
		$dialog: null,

		$dimmer: null,
		$flash: null,

		carouselBGs: null,
		carouselStickers: null,

		$stickersMover: null,

		sticker: null,

		canvasBg: null,
		canvasStickers: null,
		bgCtx: null,
		stickersCtx: null,

		hasCamera: true,

		onConfirm: false,

		// Once per Camera "app" run
		oneTimeInstructionsShown: false,

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.camera');

			this.testing = settings.testing || false;

			this._super(settings);

			BMO.camera.view = this;

			if (!BMO.camera.output.canvas) {
				BMO.camera.output.canvas = document.createElement('canvas');
				BMO.camera.output.canvas.width = BMO.camera.output.width;
				BMO.camera.output.canvas.height = BMO.camera.output.height;
				BMO.camera.output.ctx = BMO.camera.output.canvas.getContext('2d');
			}

			if (!BMO.camera.popoverOptions && window.CameraPopoverOptions) {
				BMO.camera.popoverOptions = new window.CameraPopoverOptions(300, 600, 200, 50, navigator.camera.PopoverArrowDirection.ARROW_ANY);
			}

			if (!BMO.camera.inputImg) {
				BMO.camera.inputImg = new Image();
			}

			if (!BMO.camera.stickerImg) {
				BMO.camera.stickerImg = new Image();
			}

			if (window.device && window.device.model == 'iPad1,1') {
				this.hasCamera = false;
			}

			BMO.fullscreenView = true;

			this.show();
		}, // init()

		addDOM: function () {
			var html = ''
				+ '<div class="screens">'
				+ '</div>' // .screens
				+ '<div class="flash"></div>';

			this.$view.html(html);

			this.$flash = this.$view.find('.flash');
			this.$screens = this.$view.find('.screens');
		}, // addDOM()

		addScreens: function () {
			var html = ''
				+ '<canvas class="image" width="' + BMO.camera.output.width + '" height="' + BMO.camera.output.height + '"></canvas>'
				+ '<canvas class="stickers" width="' + BMO.camera.output.width + '" height="' + BMO.camera.output.height + '"></canvas>'
				
				+ '<div class="screen stickers">'
					+ '<div class="sticker hide"><div class="frame"></div></div>'
					+ '<ul class="btns top_btns">'
						+ '<li class="btn quit">&nbsp;</li>'
						+ '<li class="btn restart">Restart</li>'
						+ '<li class="btn save">Save</li>'
					+ '</ul>'
					+ '<ul class="btns bottom_btns default">'
						+ '<li class="btn change_bg">Change<br />Background</li>'
						+ '<li class="btn pick_stickers">Stickers!</li>'
					+ '</ul>'
					+ '<ul class="btns bottom_btns placing">'
						+ '<li class="btn cancel_place">Cancel</li>'
						+ '<li class="btn place">Place!</li>'
					+ '</ul>'
				+ '</div>' // .screen.stickers

				+ '<div class="screen pick_menu">'
					+ '<ul>'
						+ '<li class="btn quit">&nbsp;</li>'
						+ '<li><h2>Pick An Option</h2></li>'
						+ '<li class="btn select_background">Select Background</li>'
						+ '<li class="btn take_photo">Take A Photo</li>'
						+ '<li class="btn pick_photo">Select A Photo</li>'
					+ '</ul>'
				+ '</div>' // .screen.pick_menu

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
						+ '<li class="btn quit">&nbsp;</li>'
						+ '<li class="btn restart">Restart</li>'
					+ '</ul>'
					+ '<ul class="btns bottom_btns">'
						+ '<li class="btn prev">&nbsp;</li>'
						+ '<li class="btn use_this">Use This!</li>'
						+ '<li class="btn next">&nbsp;</li>'
					+ '</ul>'
				+ '</div>' // .screen.backgrounds

				+ '<div class="dimmer"></div>'

				+ '<div class="overlay hide">'
					+ '<p class="back">&nbsp;</p>'
					+ '<p class="close">&nbsp;</p>'
					+ '<ul class="sticker_groups">'
						+ '<li data-group="accessories" class="group_acc"><p>Accessories</p></li>'
						+ '<li data-group="finn" class="group_finn"><p>Finn</p></li>'
						+ '<li data-group="jake" class="group_jake"><p>Jake</p></li>'
						+ '<li data-group="princessbubblegum" class="group_gum"><p>Princess Bubblegum</p></li>'
						+ '<li data-group="ladyrainicorn" class="group_rain"><p>Lady<br />Rainicorn</p></li>'
						+ '<li data-group="lumpyspaceprincess" class="group_lsp"><p>Lumpy Space Princess</p></li>'
						+ '<li data-group="marceline" class="group_mar"><p>Marceline</p></li>'
						+ '<li data-group="iceking" class="group_ice"><p>Ice King</p></li>'
						+ '<li data-group="group" class="group_group"><p>Group Shots</p></li>'
					+ '</ul>' // .sticker_groups
					+ '<div class="sticker_picker hide">'
						+ '<div class="carousel">'
							+ '<ul class="mover">'
								+ '<li></li>' // 3 li's to avoid marco polo cloning
								+ '<li></li>'
								+ '<li></li>'
							+ '</ul>'
						+ '</div>' // .carousel
						+ '<ul class="indicator"></ul>'
					+ '</div>' // .sticker_picker
				+ '</div>' // .overlay

				+ '<div class="dialog hide">'
					+ '<ul class="instructions">'
						+ '<li class="inst_move"><span></span>Drag to Move</li>'
						+ '<li class="inst_resize"><span></span>Pinch to Resize</li>'
						+ '<li class="inst_rotate"><span></span>Turn to Rotate</li>'
						+ '<li class="inst_flip"><span></span>Tap Twice to Flip</li>'
					+ '</ul>'
					+ '<p class="message"></p>'
					+ '<p class="btn ok">Okay!</p>'
					+ '<ul class="btns">'
						+ '<li class="btn cancel">Cancel</li>'
						+ '<li class="btn confirm"></li>'
					+ '</ul>'
				+ '</div>' // .dialog
				+ '';

			this.$screens.html(html);

			this.$pick_menu = this.$view.find('.pick_menu');
			this.$backgrounds = this.$view.find('.backgrounds');
			this.$stickers = this.$view.find('.stickers');
			this.$overlay = this.$view.find('.overlay');
			this.$dialog = this.$view.find('.dialog');

			this.$dialog.find('ul.instructions').hide();

			this.$dimmer = this.$view.find('.dimmer');

			if (!this.hasCamera) {
				this.$pick_menu.find('.take_photo').addClass('disabled');
			}

			this.carouselBGs = new RollingJiantCarousel(
                this.$view.find('.backgrounds .carousel'),
                {
                	$prevnext: this.$backgrounds.find('.bottom_btns'),
                    marcopolo: true,
                    forceLegacyPositioning: true,
                    rolling: {
                    	index: 0,
                    	count: 20,
                    	setContent: function (offset, $el) {
                    		var url,
                    			index = this.index + offset;

                    		if (index >= this.count) {
                    			index -= this.count;

                    		} else if (index < 0) {
                    			index += this.count;
                    		}

                    		url = 'camera/images/backgrounds/camera_bkg_' + ('00' + (index + 1)).slice(-2) + '.jpg';

                    		$el.attr('data-url', url);
                    		$el.css('background-image', 'url(' + url + ')');
                    	}
                    }
                }
            );

            this.sticker = new BMO.Sticker(this.$view.find('.sticker'), this.$view);

            this.carouselStickers = new JiantCarousel(
            	this.$overlay.find('.carousel'),
            	{
            	    marcopolo: true,
            	    forceLegacyPositioning: true,
            	    $indicator: this.$overlay.find('.indicator')
            	}
        	);

        	this.$stickersMover = this.$overlay.find('.carousel .mover');

        	this.canvasBg = this.$view.find('canvas.image').get(0);
			this.bgCtx = this.canvasBg.getContext('2d');

			this.canvasStickers = this.$view.find('canvas.stickers').get(0);
			this.stickersCtx = this.canvasStickers.getContext('2d');

			this.setState('pick_menu');
			/// Testing
			// this.sticker.setImage('camera/images/stickers/finn_01.png');///
			// this.setState('stickers');///
			// this.showDialog('instructions');///

			this.addScreenHandlers();
		},

		addHandlers: function () {},

		addScreenHandlers: function () {
			var self = this;

			this.$view.find('.quit').on('tap.camera', function () {
				if ($(this).parents('.pick_menu').length) {
					Bango.event('Click', 'Quit to Main Menu', 'Game');

					BMO.audio.play('uicancel');
					self.quit();
					return;
				}

				BMO.audio.play('uiconfirm');
				
				self.showDialog('leave', function () {
					Bango.event('Click', 'Quit to Main Menu', 'Game');
					
					self.quit();
				});
			});

			this.$view.find('.select_background').on('tap.camera', function () {
				BMO.audio.play('uiconfirm');
				self.setState('backgrounds');
			});

			this.$view.find('.use_this').on('tap.camera', function () {
				BMO.blockAll(true);

				BMO.audio.play('uiconfirm');

				var url = self.carouselBGs.makeSelection().attr('data-url');

				self.dimIn(function () {
					self.setStickerBackground(url);
				});
			});

			this.$view.find('.restart').on('tap.camera', function () {
				BMO.audio.play('uiconfirm');

				self.showDialog('restart', function () {
					self.setState('restart');
				});
			});

			this.$view.find('.pick_photo').on('tap.camera', function () {
				BMO.audio.play('uiconfirm');

				self.pickPhoto();
			});

			this.$view.find('.take_photo').on('tap.camera', function () {
				if (!self.hasCamera) {
					return;
				}

				BMO.audio.play('uiconfirm');

				self.takePhoto();
			});

			this.$view.find('.save').on('tap.camera', function () {
				BMO.audio.play('uiconfirm');

				if (self.sticker.shown) {
					self.sticker.place(self.stickersCtx);
				}

				self.dimIn(function () {
					self.showDialog('saving');

					self.sticker.save(
						BMO.camera.output.canvas,
						BMO.camera.output.ctx,
						self.canvasBg,
						self.canvasStickers,
						function () {
							self.showDialog('saved');
						}
					);
				});
			});

			this.$dialog.find('.ok').on('tap.camera', function () {
				BMO.audio.play('uiconfirm');

				self.hideDialog();
			});

			this.$dialog.find('.cancel').on('tap.camera', function () {
				BMO.audio.play('uicancel');

				self.hideDialog();
			});

			this.$dialog.find('.confirm').on('tap.camera', function () {
				BMO.audio.play('uiconfirm');

				self.hideDialog();
				
				if (self.onConfirm) {
					self.onConfirm();
				}
			});

			this.$view.find('.change_bg').on('tap.camera', function () {
				BMO.audio.play('uiconfirm');

				self.setState('change_bg');
			});

			this.$view.find('.pick_stickers').on('tap.camera', function () {
				BMO.audio.play('uiconfirm');

				self.showOverlay();
			});

			this.$overlay.find('.close').on('tap.camera', function () {
				self.hideOverlay('stickers');
			});

			this.$overlay.find('.back').on('tap.camera', function () {
				self.setState('sticker_groups');
			});

			this.$overlay.find('ul.sticker_groups').on('tap.camera', 'li', function (e) {
				var group = $(e.currentTarget).attr('data-group');
				self.setStickerCarousel(group);
				self.setState('sticker_picker');
			});

			this.$overlay.find('.sticker_picker ul.mover').on('tap.camera', 'div', function (e) {
				var image = 'camera/images/stickers_large/' + $(e.currentTarget).attr('data-image');

				self.sticker.setImage(image);

				if (self.oneTimeInstructionsShown) {
					self.hideOverlay('arrange_sticker');

				} else {
					self.hideOverlay('instructions');
				}
			});

			this.$view.find('.cancel_place').on('tap.camera', function () {
				BMO.audio.play('uicancel');

				self.sticker.hide();
				self.setState('stickers');
			});

			this.$view.find('.place').on('tap.camera', function () {
				BMO.audio.play('uiconfirm');

				self.sticker.place(self.stickersCtx);
				self.setState('stickers');
			});

			this.$view.find('.btn.prev').on('tap.camera', function () {
				BMO.audio.play('uiselect');
			});

			this.$view.find('.btn.next').on('tap.camera', function () {
				BMO.audio.play('uiselect');
			});
		}, // addScreenHandlers()

		removeHandlers: function () {
			this.$view.find('.quit').off('.camera');

			this.$view.find('.select_background').off('.camera');

			this.$view.find('.use_this').off('.camera');

			this.$view.find('.restart').off('.camera');

			this.$view.find('.pick_photo').off('.camera');

			this.$view.find('.take_photo').off('.camera');

			this.$view.find('.save').off('.camera');
			
			this.$dialog.find('.ok').off('.camera');
			
			this.$dialog.find('.cancel').off('.camera');

			this.$dialog.find('.confirm').off('.camera');

			this.$view.find('.change_bg').off('.camera');

			this.$view.find('.pick_stickers').off('.camera');

			this.$overlay.find('.close').off('.camera');

			this.$overlay.find('.back').off('.camera');

			this.$overlay.find('ul.sticker_groups').off('.camera');

			this.$overlay.find('.sticker_picker ul.mover').off('.camera');

			this.$view.find('.cancel_place').off('.camera');

			this.$view.find('.place').off('.camera');

			this.$view.find('.btn.prev').off('.camera');
			this.$view.find('.btn.next').off('.camera');
		}, // removeHandlers()

		setState: function (state) {
			var prevState = this.state;

			this.state = state;

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}

			if (this.state == 'pick_menu') {
				this.$pick_menu.show();
				this.$backgrounds.addClass('hide');
				this.$backgrounds.hide();
				this.$stickers.hide();

			} else if (this.state == 'backgrounds') {
				this.$backgrounds.show();
				this.setStateDelayed('backgrounds_reveal', 100);

			} else if (this.state == 'backgrounds_reveal') {
				this.$backgrounds.removeClass('hide');

			} else if (this.state == 'set_bg_to_stickers') {
				this.setState('stickers');

				this.dimOut(function () {
					BMO.blockAll(false);
				}.use(this));

			} else if (this.state == 'stickers') {
				this.$pick_menu.hide();
				this.sticker.hide();
				this.$stickers.show();
				this.$backgrounds.hide();

			} else if (this.state == 'arrange_sticker') {


			} else if (this.state == 'instructions') {				
				this.oneTimeInstructionsShown = true;

				this.showDialog('instructions', function () {
					this.setState('arrange_sticker');
				}.use(this));

			} else if (this.state == 'sticker_groups') {
				this.$overlay.find('.back').hide();
				this.$overlay.find('.sticker_picker').addClass('hide');
				this.$overlay.find('.sticker_picker').hide();
				this.setStateDelayed('sticker_groups_reveal', 50);

			} else if (this.state == 'sticker_groups_reveal') {
				this.$overlay.find('.sticker_groups').show();

			} else if (this.state == 'sticker_picker') {
				this.$overlay.find('.sticker_picker').show();
				this.$overlay.find('.sticker_groups').hide();
				this.setStateDelayed('sticker_picker_reveal', 100);

			} else if (this.state == 'sticker_picker_reveal') {
				this.$overlay.find('.back').show();
				this.$overlay.find('.sticker_picker').removeClass('hide');

			} else if (this.state == 'change_bg') {
				this.setState('pick_menu');

			} else if (this.state == 'restart') {
				this.setState('pick_menu');
				this.stickersCtx.clearRect(0, 0, BMO.camera.output.width, BMO.camera.output.height);
			}
		}, // setState()

		setStateDelayed: function (state, delay) {
			var self = this;

			delay = delay || this.stateDelay;

			this.stateTimer = setTimeout(function () {self.setState(state);}, delay);
		}, // setStateDelayed()

		showOverlay: function () {
			this.$overlay.find('.sticker_picker').hide();
			this.$overlay.find('.sticker_groups').show();

			this.dimIn(function () {
				this.$overlay.removeClass('hide');
				this.setState('sticker_groups');
			}.use(this));
		},

		hideOverlay: function (stateAfter) {
			this.$overlay.addClass('hide');

			this.dimOut(function () {
				this.setState(stateAfter);
			}.use(this));
		},

		showDialog: function (which, onConfirm) {
			this.onConfirm = onConfirm;

			if (which == 'saving') {
				this.$dialog.find('.message').html('Saving . . .');
				this.$dialog.find('.ok').hide();
				this.$dialog.find('.btns').hide();

			} else if (which == 'saved') {
				this.$dialog.find('.message').html('Photo saved<br />to your device.');
				this.$dialog.find('.ok').show();
				this.$dialog.find('.btns').hide();

			} else if (which == 'restart') {
				this.$dialog.find('.message').html('Would you like<br />to start over?');
				this.$dialog.find('.confirm').html('Restart');
				this.$dialog.find('.btns').show();
				this.$dialog.find('.ok').hide();

			} else if (which == 'leave') {
				this.$dialog.find('.message').html('Ready to leave<br />my camera mode?');
				this.$dialog.find('.confirm').html('&nbsp;Leave&nbsp;');
				this.$dialog.find('.btns').show();
				this.$dialog.find('.ok').hide();
				this.$dialog.addClass('leave');

			} else if (which == 'instructions') {
				this.$dialog.addClass('show_instructions');
				this.$dialog.find('.message').hide();
				this.$dialog.find('ul.instructions').show();
				this.$dialog.find('.ok').show();
				this.$dialog.find('.btns').hide();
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
				this.$dialog.removeClass('show_instructions leave');
				this.$dialog.find('ul.instructions').hide();
				this.$dialog.find('.message').show();
			}.use(this));
		},

		setStickerCarousel: function (character) {
			var i,
				img,
				html = '',
				characters = {
					'accessories': 8,
					'finn': 13,
					'jake': 12,
					'princessbubblegum': 9,
					'ladyrainicorn': 9,
					'lumpyspaceprincess': 18,
					'marceline': 9,
					'iceking': 4,
					'group': 20
				};

			for (i = 0; i < characters[character]; i++) {
				if (i % 4 == 0) {
					if (i > 0) {
						html += '</li>';
					}

					html += '<li>';
				}

				img = character + '_' + ('0' + (i + 1)).slice(-2) + '.png';
				html += '<div data-image="' + img + '" style="background-image: url(camera/images/stickers/' + img + ');"></div>'
			}

			html += '</li>';

			this.$stickersMover.html(html);
			this.carouselStickers.activeMover.refresh();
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
			if (!this.$dimmer.hasClass('fadeIn')) {
				after();
				return;
			}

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

		pickPhoto: function () {
			BMO.blockAll(true);

			this.dimIn(function () {
				this.photoHelper(false);
			}.use(this));
		},

		takePhoto: function () {
			BMO.blockAll(true);

			this.dimIn(function () {
				this.photoHelper(true);
			}.use(this));
		},

		photoHelper: function (camera) {
			var self = this;

			if (navigator.camera) {
				var options = {
					// "Set quality below 50 to avoid memory error on some devices."
					// http://docs.phonegap.com/en/2.5.0/cordova_camera_camera.md.html#Camera
					quality: 49,

					correctOrientation: true,

					// Temporary files are created for the FILE_URI type that should be deleted
					destinationType: navigator.camera.DestinationType.FILE_URI
				};

				if (!camera) {
					options.sourceType = navigator.camera.PictureSourceType.PHOTOLIBRARY;
					options.popoverOptions = BMO.camera.popoverOptions;
				}

				navigator.camera.getPicture(
					function (url) {
						self.setStickerBackground(url, true);
					},

					// User may have no photos or they may cancel picking/taking a photo
					function (failMsg) {
						// console.log('fail: ' + failMsg);

						self.cancelPhotoHelper();
					},

					options
				);
			}
		},

		cancelPhotoHelper: function () {
			this.dimOut(function () {
				BMO.blockAll(false);
			}.use(this));
		},

		prevTempFile: false, ///

		setStickerBackground: function (url, temp) {
			var thisView = this;

			BMO.camera.inputImg.onload = function () {
				thisView.fillIntoCanvas(this);
				
				if (temp) {
					// Delete previous temporary file after we load it into memory, but only if it is a new path.
					if (thisView.prevTempFile && thisView.prevTempFile != url) {
						thisView.removeTempFile(
							thisView.prevTempFile,
							function () {
								console.log('removed');///
								thisView.prevTempFile = url;
							},
							function (failure) {
								console.log(failure);///
							}
						);

					} else {
						thisView.prevTempFile = url;
					}
				}

				thisView.setStateDelayed('set_bg_to_stickers', 50);
			};

			// BMO.camera.inputImg.src = null;
			BMO.camera.inputImg.src = (url.indexOf('blob:') === 0 || url.indexOf('data:') === 0) ? url : url + '?c=' + (BMO.camera.cacheBust++);

			console.log('-----');///
			console.log('loading image: ' + url);///
		},

		// Draw the source image into the background canvas, filling the canvas completely while preserving aspect ratio of the original
		fillIntoCanvas: function (image) {
			var csx, csy,
				csw, csh,

				sw = image.width,
				sh = image.height,

				dw = BMO.camera.output.width,
				dh = BMO.camera.output.height,

				useFullHeight = false;

			console.log('source: ' + image.width + 'x' + image.height);///

			if (detectSubsampling(image)) {
				console.log('subsampling');///

				sw = Math.floor(sw / 2);
				sh = Math.floor(sh / 2);
			}

			// If we use the full height of the source image, will the source width be able to fill the canvas?
			if (Math.round(sw * (dh / sh)) > dw) {
				useFullHeight = true;
			}

			if (useFullHeight) {
				// Grab full height of source, starting at top of source
				csh = sh;
				csy = 0;

				// Grab only as much width from source as will fit in destination
				// Scale width appropriately for source size
				csw = Math.round(dw * (sh / dh));

				// Grab from source's horizontal center
				csx = Math.round((sw - csw) / 2);

			} else {
				// Grab full width of source, starting at left of source
				csw = sw;
				csx = 0;

				// Grab only as much height from source as will fit in destination
				// Scale height appropriately for source size
				csh = Math.round(dh * (sw / dw));

				// Grab from source's vertical center
				csy = Math.round((sh - csh) / 2);
			}			

			console.log([useFullHeight, 'drawImage', csx, csy, csw, csh, 0, 0, dw, dh].join(', '));///
			this.bgCtx.drawImage(image, csx, csy, csw, csh, 0, 0, dw, dh);
		},

		removeTempFile: function (url, success, fail) {
			success = success || function () {};
			fail = fail || function () {};

			window.resolveLocalFileSystemURI(
				url,
				function (fileEntry) {
					fileEntry.remove(
						success,
						fail
					);
				},
				fail
			);
		},

		show: function () {
			this.shown = true;

			// BMO.audio.preloadSet('camera');

			this.$flash.show();
			this.$flash.removeClass('fire');

			this.$view.show(); // still has hide class applied

			if (this.testing) {
				this.$view.removeClass('hide');
				
				this.addScreens();

				$('.faceplate').hide();
				$('.controls').hide();
				$('.faces').hide();

				this.$flash.hide();

			} else {
				// Blocking during camera iris makes handling alarms easier
				BMO.blockAll(true);

				var doShow = function () {

					// Blocking during camera iris makes handling alarms easier
					///BMO.blockAll(true);

					this.$view.removeClass('hide');

					if (BMO.face.shown) {
						BMO.face.hide();
					}

					// Finish building out DOM (will be covered by flash)
					this.addScreens();

					window.BeemoWeb.onTransitionEnd(this.$flash[0], function () {

						$('.faceplate').hide();
						$('.controls').hide();
						$('.faces').hide();

						BMO.blockAll(false);

						this.$flash.hide();

						BMO.audio.play('camera_intro');

					}.use(this), 1600);

					setTimeout(function () {
						BMO.audio.play('camera_enter');

						this.$flash.addClass('fire');
					}.use(this), 50);

				}.use(this);

				// Will call BMO.face.show()
				BMO.face.cameraIris(function () {
					BMO.audio.preloadSet('camera', doShow);
				});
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

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
			}

			BMO.audio.stop('camera_intro');

			this.bgCtx = null;
			this.stickersCtx = null;
			this.canvasBg = null;
			this.canvasStickers = null;

			this.sticker.destroy();
			this.sticker = null;

			this.carouselBGs = null;
			this.carouselStickers = null;

			// Clear image object memory
			BMO.camera.inputImg.onload = function () {};
			BMO.camera.inputImg.src = 'images/small.gif';
			BMO.camera.stickerImg.onload = function () {};
			BMO.camera.stickerImg.src = 'images/small.gif';

			// Remove any unremoved temp file
			if (this.prevTempFile) {
				this.removeTempFile(this.prevTempFile);
			}			

			// Make sure this always gets called, or create a separate Cancel and Stop/Exit.
			BMO.face.irisCancel();

			$('.faceplate').show();
			$('.controls').show();
			$('.faces').show();

			BMO.screenmenus.show();

			this.$flash.removeClass('fire');
			this.$flash.show();
			this.$screens.hide();

			var destroyAfterTransition = function () {

				/// TODO: what else to deallocate here?

				this.$view.addClass('hide');
				this.$view.hide();

				this.$view.empty();
				this.$view = null;
				
				this.$screens = null;
				this.$pick_menu = null;
				this.$backgrounds = null;
				this.$stickers = null;
				this.$overlay = null;
				this.$dialog = null;

				this.$dimmer = null;
				this.$flash = null;

				this.$stickersMover = null;

				BMO.camera.view = null;

				BMO.audio.unloadSet('camera');

				BMO.blockAll(false);

			}.use(this);

			if (this.$view.hasClass('hide')) {
				destroyAfterTransition();

			} else {
				window.BeemoWeb.onTransitionEnd(this.$flash[0], destroyAfterTransition, 1600);

				setTimeout(function () {
					BMO.audio.play('camera_exit');

					this.$flash.addClass('fire');
				}.use(this), 50);
			}
		} // destroy()
	}); // BMO.CameraView



	/**
	 *
	 */
	BMO.Sticker = BMO.Class.extend({
		$el: null,
		$container: null,

		shown: false,

		dragging: false,

		flip: 1,

		scale: {
			current: 1,
			base: 1,
			prev: 1,
			max: 2,
			min: 0.25,
			minPx: 40 * BMO.scale
		},

		rotation: {
			current: 0,
			base: 0
		},

		pos: {
			x: 0,
			y: 0
		},

		offset: {
			x: 0,
			y: 0
		},

		size: {
			x: 0,
			y: 0
		},

		init: function ($el, $container) {
			this.$el = $el;

			this.$container = $container;

			this.addHandlers();
		},

		addHandlers: function () {
			this.$el
				.on('touchstart.sticker', this.touchStartHandler.use(this))
				.on('doubleTap.sticker', this.flipSticker.use(this));

			this.$container
				.on('touchstart.sticker', this.touchStartHandler.use(this))
				.on('touchmove.sticker', this.touchMoveHandler.use(this))
				.on('touchend.sticker', this.touchEndHandler.use(this))
				.on('gesturechange.sticker', this.gestureChangeHandler.use(this))
				.on('gestureend.sticker', this.gestureEndHandler.use(this));
		},

		removeHandlers: function () {
			this.$el.off('.sticker');

			this.$container.off('.sticker');
		},

		touchStartHandler: function (e) {
			if (e.touches.length > 1) {
				/* Web pinch/rotate (replaces iOS gesturechange where absent).
				   The container also listens, so a second finger anywhere
				   starts the pinch. */
				var a = e.touches[0], b = e.touches[1];
				this.dragging = false;
				this.pinch = {
					dist: Math.hypot(b.pageX - a.pageX, b.pageY - a.pageY),
					angle: Math.atan2(b.pageY - a.pageY, b.pageX - a.pageX) * 180 / Math.PI
				};
				this.scale.base = this.scale.current;
				this.rotation.base = this.rotation.current;
				return;
			}

			this.dragging = true;
			this.dragStart = {
				x: e.changedTouches[0].pageX,
				y: e.changedTouches[0].pageY,
				posX: this.pos.x,
				posY: this.pos.y
			};
		},

		touchMoveHandler: function (e) {
			if (e.touches.length > 1) {
				if (this.pinch) {
					var a = e.touches[0], b = e.touches[1];
					var dist = Math.hypot(b.pageX - a.pageX, b.pageY - a.pageY);
					var angle = Math.atan2(b.pageY - a.pageY, b.pageX - a.pageX) * 180 / Math.PI;
					this.gestureChangeHandler({
						scale: this.pinch.dist ? dist / this.pinch.dist : 1,
						rotation: angle - this.pinch.angle
					});
				}
				return;
			}

			if (this.dragging && this.dragStart) {
				/* Page deltas are in scaled screen px; pos is in design px. */
				var s = (window.BeemoWeb && window.BeemoWeb.scale) || 1;
				this.pos.x = this.dragStart.posX + (e.changedTouches[0].pageX - this.dragStart.x) / s;
				this.pos.y = this.dragStart.posY + (e.changedTouches[0].pageY - this.dragStart.y) / s;

				this.update();
			}
		},

		touchEndHandler: function (e) {
			this.dragging = false;
			if (this.pinch && (!e.touches || e.touches.length < 2)) {
				this.pinch = null;
				this.gestureEndHandler(e);
			}
		},

		gestureChangeHandler: function (e) {
			var scale = this.scale.base * e.scale,
				rotation = this.rotation.base + e.rotation;

			this.scale.prev = this.scale.current;

			if (scale > this.scale.max) {
				scale = this.scale.max

			} else if (scale < this.scale.min) {
				scale = this.scale.min
			}

			if (this.size.x * scale < this.scale.minPx || this.size.y * scale < this.scale.minPx) {
				scale = this.scale.minPx / Math.min(this.size.x, this.size.y);
			}

			this.scale.current = scale;

			this.pos.x -= (this.size.x * (this.scale.current - this.scale.prev)) / 2;
			this.pos.y -= (this.size.y * (this.scale.current - this.scale.prev)) / 2;

			this.rotation.current = rotation;

			this.update();
		},

		gestureEndHandler: function (e) {
			this.scale.base = this.scale.current;
			this.rotation.base = this.rotation.current;
		},

		flipSticker: function () {
			console.log('flipSticker');///

			this.flip *= -1;
			this.update();
		},

		update: function () {
			this.$el.css({
				// '-webkit-transform': 'translate3d(' + this.pos.x + 'px, ' + this.pos.y + 'px, 0) scale(' + this.scale.current + ', ' + this.scale.current + ')'

				'width': Math.round(this.size.x * this.scale.current) + 'px',
				'height': Math.round(this.size.y * this.scale.current) +'px',
				'-webkit-transform': 'translate3d(' + this.pos.x + 'px, ' + this.pos.y + 'px, 0) rotate(' + this.rotation.current + 'deg) scale(' + this.flip + ', 1)',
					'transform': 'translate3d(' + this.pos.x + 'px, ' + this.pos.y + 'px, 0) rotate(' + this.rotation.current + 'deg) scale(' + this.flip + ', 1)'
			});
		},

		setImage: function (url) {
			var thisSticker = this;

			BMO.camera.stickerImg.onload = function () {
				console.log('sticker: ' + this.width + 'x' + this.height);///

				thisSticker.size.x = Math.floor(this.width * BMO.scale);
				thisSticker.size.y = Math.floor(this.height * BMO.scale);

				thisSticker.$el.css({
					'width': thisSticker.size.x + 'px',
					'height': thisSticker.size.y + 'px',
					'background-image': 'url(' + url + ')'
				});

				thisSticker.scale.current = 0.6;
				thisSticker.scale.base = 0.6;
				thisSticker.scale.prev = 0.6;

				thisSticker.rotation.current = 0;
				thisSticker.rotation.base = 0;

				thisSticker.flip = 1;

				thisSticker.pos.x = Math.floor((thisSticker.$container.width() - thisSticker.size.x * thisSticker.scale.current) / 2);
				thisSticker.pos.y = Math.floor((thisSticker.$container.height() - thisSticker.size.y * thisSticker.scale.current) / 2);

				thisSticker.update();

				thisSticker.show();
			};

			if (BMO.camera.stickerImg.src.indexOf(url) == -1) {
				BMO.camera.stickerImg.src = url;

			} else {
				BMO.camera.stickerImg.onload.apply(BMO.camera.stickerImg);
			}
		},

		place: function (ctx) {
			ctx.save();
			ctx.translate((this.pos.x + this.size.x * this.scale.current / 2) / BMO.scale, (this.pos.y + this.size.y * this.scale.current / 2) / BMO.scale);
			ctx.rotate(this.rotation.current * (Math.PI / 180));
			ctx.translate((-this.size.x * this.scale.current / 2) / BMO.scale, (-this.size.y * this.scale.current / 2) / BMO.scale);
			if (this.flip == -1) {
				ctx.translate(this.size.x * this.scale.current / BMO.scale, 0);
			}
			ctx.scale(this.flip * this.scale.current, this.scale.current);
			ctx.drawImage(BMO.camera.stickerImg, 0, 0);
			ctx.restore();

			this.hide();
		},

		save: function (outputCanvas, outputCtx, bgCanvas, stickersCanvas, callback) {
			outputCtx.drawImage(bgCanvas, 0, 0);
			outputCtx.drawImage(stickersCanvas, 0, 0);

			if (window.plugins && window.plugins.canvas2ImagePlugin) {
				window.plugins.canvas2ImagePlugin.saveImageDataToLibrary(
					callback,
					function (failMsg) {
						console.log(failMsg);///

						callback();
					},
					outputCanvas
				);

			} else {
				setTimeout(callback, 1000);
			}
		},

		show: function () {
			this.$el.removeClass('hide');
			this.$container.find('.bottom_btns.default').hide();
			this.$container.find('.bottom_btns.placing').show();
			this.shown = true;
		},

		hide: function () {
			this.shown = false;
			this.$el.addClass('hide');
			this.$container.find('.bottom_btns.placing').hide();
			this.$container.find('.bottom_btns.default').show();
		},

		destroy: function () {
			this.removeHandlers();

			this.$el = null;
		}
	}); // BMO.Sticker



	/**
	 * Mega pixel image rendering library for iOS6 Safari
	 *
	 * Fixes iOS6 Safari's image file rendering issue for large size image (over mega-pixel),
	 * which causes unexpected subsampling when drawing it in canvas.
	 * By using this library, you can safely render the image with proper stretching.
	 *
	 * Copyright (c) 2012 Shinichi Tomita <shinichi.tomita@gmail.com>
	 * Released under the MIT license
	 *
	 * https://github.com/stomita/ios-imagefile-megapixel
	 *
	 * detectSubsampling() extracted and modified by Zach Johnson, April 2013
	 *
	 */
	(function() {

		var _subsampleCanvas = document.createElement('canvas'),
			_subsampleCtx;

		_subsampleCanvas.width = _subsampleCanvas.height = 1;

		_subsampleCtx = _subsampleCanvas.getContext('2d');

		/**
		 * Detect subsampling in loaded image.
		 * In iOS, larger images than 2M pixels may be subsampled in rendering.
		 */
		window.detectSubsampling = function detectSubsampling(img) {
			var iw = img.naturalWidth, ih = img.naturalHeight;
			if (iw * ih > 1024 * 1024) { // subsampling may happen over megapixel image
				_subsampleCtx.clearRect(0, 0, 1, 1);
				_subsampleCtx.drawImage(img, -iw + 1, 0);
				// subsampled image becomes half smaller in rendering size.
				// check alpha channel value to confirm image is covering edge pixel or not.
				// if alpha value is 0 image is not covering, hence subsampled.
				return _subsampleCtx.getImageData(0, 0, 1, 1).data[3] === 0;

			} else {
				return false;
			}
		}

	}());



}());