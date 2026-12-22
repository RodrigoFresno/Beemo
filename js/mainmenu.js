(function () {

	"use strict";


	// Everything is unlocked (BMO.upgraded is fixed true in base.js);
	// there is no purchase/coming-soon screen. If a module script ever
	// fails to load, say so honestly and stay in the menu -- never
	// present a load failure as a locked/paid item.
	function noteMissingModule(name) {
		console.error('[Beemo] module failed to load: ' + name +
			' (everything is unlocked; this is a loading error, not a purchase)');
		var msg = 'Esse item n\u00e3o carregou. Fecha e abre o Beemo de novo, por favor.';
		if (window.__bmoNote) {
			window.__bmoNote(msg);
		} else if (window.BeemoWeb && window.BeemoWeb.toast) {
			window.BeemoWeb.toast(msg, 5000);
		}
	}


	BMO.MainMenu = BMO.MenuView.extend({
		menuName: 'mainmenu',

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.screenmenus');
			
			this._super(settings);
                                       
		},

		createMenus: function () {
			var selectViews = function (value) {
				var constructors = {
					help: 'HelpMenuView', football: 'FootballView',
					kompy: 'KompyView', parade: 'ParadeView',
					music: 'MusicView', soundboard: 'SoundboardView',
					camera: 'CameraView', wallpaper: 'WallpaperView',
					alarms: 'AlarmsView', ringtones: 'RingtonesView'
				};
				if (constructors[value] && !BMO[constructors[value]]) {
					noteMissingModule(value);
					return;
				}

				if (value == 'help') {
					Bango.event('Click', 'Help', 'Home');

					new BMO.HelpMenuView();
					BMO.screenmenus.hide();

				} else if (value == 'football') {
					Bango.event('Click', 'Play', 'Home', 'Pro Football');

					new BMO.FootballView();
					BMO.screenmenus.hide();
				
				} else if (value == 'kompy') {
					Bango.event('Click', 'Play', 'Home', 'Kompy');


					new BMO.KompyView();
					BMO.screenmenus.hide();

				} else if (value == 'parade') {
					Bango.event('Click', 'Play', 'Home', 'Conversation');


					new BMO.ParadeView();
					BMO.screenmenus.hide();

				} else if (value == 'music') {
					Bango.event('Click', 'Music', 'Home');


					new BMO.MusicView();
					BMO.screenmenus.hide();

				} else if (value == 'soundboard') {
					Bango.event('Click', 'Soundboard', 'Home');

					new BMO.SoundboardView();
					BMO.screenmenus.hide();

				} else if (value == 'camera') {
					Bango.event('Click', 'Camera', 'Home');

					new BMO.CameraView();
					BMO.screenmenus.hide();

				} else if (value == 'wallpaper') {
					Bango.event('Click', 'Wallpaper', 'Home');


					new BMO.WallpaperView();
					// Do not hide screenmenus here for Wallpaper because of transition effect
					// BMO.screenmenus.hide();

				} else if (value == 'alarms') {
					Bango.event('Click', 'Alarms', 'Home');

					new BMO.AlarmsView();
					BMO.screenmenus.hide();

				} else if (value == 'ringtones') {
					Bango.event('Click', 'Ringtones', 'Home');

					new BMO.RingtonesView();
					BMO.screenmenus.hide();

				} else if (value == 'privacy') {
					window.open('https://www.cartoonnetwork.com/legal/privacy.html', '_blank');

				} else if (value == 'terms') {
					window.open('https://www.cartoonnetwork.com/legal/termsofuse.html', '_blank');
				}
			}.use(this);

			this.menus['top'] = new BMO.Menu(
				this,
				'#mainmenu',
				selectViews,
				{
					scroll: true,
					scrollRows: 8,
					$scrollbar: this.$view.find('.scrollbar'),
					skipRowNumbered: this.$view.find('li.spacer_only').index()
				}
			);

			this.menus['games'] = new BMO.Menu(this, '#sub_games', selectViews, {
				showAsSubCallback: function () {
					Bango.delayedEvent(500, 'Click', 'Games', 'Home');
				}
			});
		},

		subshow: function (menu) {
			if (menu == 'coming_soon' || menu == 'upgrade') {
				// Legacy path only: there is no upgrade/coming-soon
				// screen any more. Stay in the menu and say so.
				noteMissingModule(menu);
				return;
			}

			this._super(menu);
		},

		resume: function () {
			// This is more to clear any events from arrows/buttons that might for some weird reason be pressed down while the user is playing a game (and they crazily press the menu button too?)
			// Probably not honestly necessary
			BMO.controlPanel.clear(150);

			this.activemenu.show();

			this.$view.removeClass('hide');
			this.shown = true;
		},

		getBangoSection: function () {
			if (this.activemenu == this.menus.games) {
				return 'Game';

			} else {
				return 'Home';
			}
		},

		addHandlers: function () {
			var self = this;

			this._super();

			$(BMO.controls.menu).on('down', function (e, btnEvt) {
				if (btnEvt.cancelled) {
					return;
				}

				if (self.shown && self.level > 0) {
					self.subhide();
					btnEvt.cancel();

				} else if (self.shown) {
					self.hide();
					BMO.face.show();
					btnEvt.cancel();

					// Here is where the app is returning to BMO's face from the main menu
					// This BGO_APP_PAGEVIEW event shouldn't fire here.
					///Bango.event('BGO_APP_PAGEVIEW', 'Home', 'Home');
				}
			});
		},

		// removeHandlers -- MainMenu instance currently never destroyed
		// destroy -- MainMenu instance currently never destroyed

		show: function () {
			this._super();

			BMO.face.hide();
            
            PlayHaven.startRequest('game_menu');

                                       
		} // show()
	}); // BMO.MainMenu

}());