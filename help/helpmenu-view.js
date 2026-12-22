(function () {

	"use strict";


	BMO.helpMenu = {
		view: null
	};


	BMO.HelpMenuView = BMO.MenuView.extend({
		menuName: 'helpmenu_menu',

		// So we don't call show() until after the menus are created
		shown: false,

		state: '',

		stateTimer: null,
		stateDelay: 3000,

		leftIsBack: false,

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.screengame.helpmenu');

			this._super(settings);

			this.show();

			BMO.helpMenu.view = this;
		}, // init()

		addDOM: function () {
			var html = ''
				+ '<div class="gamecontainer menuparent animated">'
					+ '<div class="menu helpitems">'
						+ '<ul>'
							+ '<li data-type="view" data-value="rate">Rate This App</li>'
							+ '<li data-type="view" data-value="instructions">Instructions</li>'
									+ '<li data-type="view" data-value="morecn">More Cartoon Network</li>'
							+ '<li data-type="sub" data-value="credits">Credits</li>'
							+ '<li class="bottomBack" data-type="back">Back</li>'
						+ '</ul>'
					+ '</div>' // .menu.helpitems
					+ '<div class="menu submenu credits">'
						+ '<div class="credits_full">'
							+ '<div class="credits_half">'
								+ '<p>Developed By</p>'
								+ '<h3>Ham in the Fridge</h3>'
							+ '</div>'
							+ '<div class="credits_half">'
								+ '<p>Produced By</p>'
								+ '<h3>Cartoon Network</h3>'
							+ '</div>'
						+ '</div>'
						+ '<ul>'
							+ '<li class="bottomBack" data-type="back">Back</li>'
						+ '</ul>'
					+ '</div>' // .menu.credits
				+ '</div>';

			this.$view.html(html);

            this._super();
		}, // addDOM()

		createMenus: function () {
			this.menus.top = new BMO.Menu(this, this.$view.find('.helpitems'), this.selectViews.use(this));
			this.menus.credits = new BMO.Menu(this, this.$view.find('.credits'), function () {});
		},

		addHandlers: function () {
			var self = this;

			BMO.controlPanel.clear(150);

			this._super();

			$('.container').on('pauseForAlarm.helpmenu', function () {
			});

			$(BMO.controls.menu).on('down.helpmenu', function () {
				Bango.event('Click', 'Quit to Main Menu', 'Game');
				
				self.quit();
			});

			$(BMO.controls.triangle).on('down.helpmenu', function (e, btnEvt) {
				if (self.level == 0 && !btnEvt.cancelled) {
					BMO.audio.play('uicancel');

					Bango.event('Click', 'Quit to Main Menu', 'Game');
					
					self.quit();
				}
			});
		}, // addHandlers()

		removeHandlers: function () {
			this._super();

			$('.container').off('.helpmenu');
			
			$(BMO.controls.menu).off('.helpmenu');

			$(BMO.controls.triangle).off('.helpmenu');
		}, // removeHandlers()

		subhide: function () {
			if (this.activemenu == this.menus.top) {
				BMO.audio.play('uicancel');
				
				Bango.event('Click', 'Quit to Main Menu', 'Game');
				
				this.quit();

				return;
			}

			this._super();
		},

		selectViews: function (value) {
			if (value == 'instructions') {
				Bango.event('Click', 'Instructions', 'Home');

				BMO.instructionsView.show();
			
			} else if (value == 'rate') {
				window.open('https://itunes.apple.com/us/app/adventure-time-soundboard/id402791902?ls=1&mt=8', '_blank');

			} else if (value == 'morecn') {
				Bango.event('Click', 'More CN button clicked', '');
                PlayHaven.startRequest('game_morecn');
				window.open('https://www.cartoonnetwork.com/', '_blank');

			} else if (value == 'restore') {
				// Legacy value only (the menu item is gone): everything
				// is already unlocked, there is nothing to restore and
				// no purchase screen to show.
				if (BMO.upgrade && BMO.upgrade.view) {
					BMO.upgrade.view.restore();
				}
			}
		},

		subshow: function (menu) {
			if (this.activemenu == this.menus[menu]) {
				return;
			}
			
			if (menu == 'tktk') {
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

			BMO.audio.preloadSet('helpmenu', function () {
				BMO.blockAll(false);

				BMO.audio.play('helpmenu_intro');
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

			BMO.audio.stop('helpmenu_intro');

			// TODO: make sure preloaded sounds are deallocated

			BMO.audio.unloadSet('helpmenu');

			this.$view.empty();
			this.$view = null;
			BMO.helpMenu.view = null;
		} // destroy()
	}); // BMO.HelpMenuView

}());
