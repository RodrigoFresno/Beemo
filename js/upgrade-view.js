(function () {

	"use strict";

	BMO.upgrade = {
		view: null
	};


	// Totally unlocked: the purchase/restore screens are gone for good
	// (the .upgradeView DOM was removed from index.html, BMO.upgraded is
	// fixed true in base.js, and Help no longer lists Restore Purchases).
	// This view object only remains so any leftover caller in the
	// original code (old menu paths, IAP callbacks) resolves as a
	// harmless no-op that re-asserts the unlock -- it can never show a
	// store screen, request a product, start a purchase/restore, or
	// leave BMO.blockAll stuck on.

	function ensureUnlocked(view) {
		BMO.upgraded = true;
		if (BMO.ifUpgraded) {
			BMO.ifUpgraded();
		}
		if (view && view.$view) {
			view.$view.addClass('hide');
			view.$view.hide();
		}
		if (view) {
			view.shown = false;
			view.state = 'default';
		}
	}

	function noteUnlocked() {
		var msg = 'J\u00e1 est\u00e1 tudo desbloqueado: jogos, Música, Papel de parede, tudo.';
		if (window.__bmoNote) {
			window.__bmoNote(msg);
		} else if (window.BeemoWeb && window.BeemoWeb.toast) {
			window.BeemoWeb.toast(msg, 4000);
		}
	}


	// We are creating one instance of this and keeping it, not destroying and re-creating it

	BMO.UpgradeView = BMO.View.extend({
		shown: false,

		priceString: false,

		mode: 'upgrade',

		state: 'default',

		stateTimer: null,
		stateDelay: 3000,

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.upgradeView');

			this._super(settings);

			BMO.upgrade.view = this;

			ensureUnlocked(this);
		}, // init()

		addHandlers: function () {
			var self = this;

			$('.container').on('pauseForAlarm.upgrade', function () {
				ensureUnlocked(self);
			});

			// If a build still contains the old DOM, every button on it
			// just dismisses it; none of them can buy or restore anything.
			this.$view.find('.btn').on('tap.upgrade', function () {
				ensureUnlocked(self);
			});
		}, // addHandlers()

		setState: function (state) {
			// 'requestProduct' / 'message' / 'restoreProducts' no longer
			// exist as reachable states.
			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}
			ensureUnlocked(this);
		}, // setState()

		setStateDelayed: function (state, delay) {
			var self = this;

			delay = delay || this.stateDelay;

			this.stateTimer = setTimeout(function () {self.setState(state);}, delay);
		}, // setStateDelayed()

		iapSuccess: function () {
			ensureUnlocked(this);
			BMO.blockAll(false);
			BMO.deferAlarms(false, 'upgrade');
		},

		iapFail: function () {
			ensureUnlocked(this);
			BMO.blockAll(false);
			BMO.deferAlarms(false, 'upgrade');
		},

		showUpgrade: function () {
			ensureUnlocked(this);
			noteUnlocked();
		},

		restore: function () {
			ensureUnlocked(this);
			noteUnlocked();
		},

		hide: function () {
			ensureUnlocked(this);
		},

		show: function () {
			// Never shown. Kept so no caller can resurrect the screen.
			ensureUnlocked(this);
		} // show()
	}); // BMO.UpgradeView

}());
