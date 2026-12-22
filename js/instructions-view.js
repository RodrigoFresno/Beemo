(function () {

	"use strict";

	BMO.InstructionsView = BMO.View.extend({
		_stage: 0,

		stageTimer: null,

		delay: 3500,

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.instructionsView');

			this._super(settings);
		}, // init()

		addHandlers: function () {
			var self = this;

			this.$view.on('touchend', function () {
				if (this._stage > 0) {
					this.setStage(this._stage + 1);
				}
			}.use(this));

			$('.container').on('pauseForAlarm.instructions', function () {
				if (self.shown) {
					self.hide();
				}
			});
		}, // addHandlers()

		setStage: function (stage) {
			this._stage = stage;

			if (this.stageTimer) {
				clearTimeout(this.stageTimer);
				this.stageTimer = null;
			}

			if (this._stage <= 5) {
				this.$view.removeClass('help1 help2 help3 help4 help5');
				this.$view.addClass('help' + this._stage);

				BMO.audio.play('help' + this._stage);

				this.stageTimer = setTimeout(function () {
					this.setStage(this._stage + 1);
				}.use(this), this.delay);

			} else {
				this.hide();
			}
		}, // setStage()

		hide: function () {
			if (this.stageTimer) {
				clearTimeout(this.stageTimer);
				this.stageTimer = null;
			}

			BMO.audio.stop('help' + this._stage);

			BMO.audio.unloadSet('instructions');

			this.$view.removeClass('help1 help2 help3 help4 help5');
			this.$view.removeClass('fade');

			var _super = this._super;
			setTimeout(function () {
				_super.apply(this);

				this.$view.hide();
			}.use(this), 510);			
		},

		show: function () {
			this._super();
			this.$view.show();

			this._stage = 0;

			this.$view.addClass('fade');

			var self = this;

			BMO.blockAll(true);
			BMO.audio.preloadSet('instructions', function () {
				setTimeout(function () {
					BMO.blockAll(false);

					self.setStage(1);
				}, 510);
			});
		} // show()
	}); // BMO.InstructionsView

}());