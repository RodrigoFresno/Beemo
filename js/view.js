(function () {

	"use strict";


	/**
	 * View constructor / instance stuff
	 */
	BMO.View = BMO.Class.extend({
		$view: null,

		shown: false,

		callback: function () {},

		init: function (settings) {
			this.$view = $(settings.$view);

			this.$view.addClass('view');

			if (this.shown) {
				this.show();

			} else {
				this.hide();
			}

			this.addDOM();

			this.addHandlers();
		}, // init()

		addDOM: function () {

		}, // addDOM()

		addHandlers: function () {
			var self = this;

			self.$view.one('ready', function () {
				self.callback();
			});
		}, // addHandlers()

		removeHandlers: function () {

		}, // removeHandlers()

		hide: function () {
			this.$view.addClass('hide');
			this.shown = false;
		}, // hide()

		show: function () {
			this.$view.removeClass('hide');
			this.shown = true;
		}, // show()

		destroy: function () {
			this.removeHandlers();
		} // destroy()
	}); // BMO.View


	/**
	 * Static / Class stuff
	 */
	$.extend(BMO.View, {
		
	});

}());