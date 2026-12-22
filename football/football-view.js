(function () {

	"use strict";


	BMO.football = {
		view: null,
		game: null
	};


	BMO.FootballView = BMO.View.extend({
		shown: true,

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.screengame.football');

			this._super(settings);

			BMO.football.view = this;

			BMO.football.game = new BMO.football.Game();
		}, // init()

		addDOM: function () {
			var html = ''
				+ '<div class="gamecontainer">'
					+ '<div class="screen confetti"></div>'
					+ '<div class="screen title"></div>'
					+ '<div class="screen instructions">'
							+ '<p class="inst_move">Move</p>'
							+ '<p class="inst_kick">Kick</p>'
					+ '</div>'
					+ '<div class="screen start">'
							+ '<p class="inst_one">Kick <span>CPU Abe\'s</span> Passes to Score</p>'
							+ '<p class="inst_two">First to 999</p>'
							+ '<p class="inst_start"><span>Start</span></p>'
					+ '</div>'
					+ '<div class="topbar"></div>'
					+ '<div class="bottombar">'
						+ '<div class="scores">'
							+ '<p class="score p1">P1-<span>000</span></p>'
							+ '<p class="score cpu">CPU-<span>000</span></p>'
						+ '</div>'
						+ '<div class="play_again">'
							+ '<p>Play Again? <span class="yes">Y</span><span>/</span><span class="no">N</span></p>'
						+ '</div>'
					+ '</div>'
					+ '<div class="screen resume"><p><span>Resume</span></p></div>'
				+ '</div>';

			this.$view.html(html);
		}, // addDOM()

		destroy: function () {
			this._super();
			
			BMO.football.game.destroy();
			BMO.football.game = null;

			BMO.audio.stop('football_replay');
			
			// TODO: make sure sounds are deallocated
			BMO.audio.unloadSet('football');
			BMO.audio.unloadSet('football_match');

			this.$view.empty();
			this.$view = null;
			BMO.football.view = null;
		} // destroy()
	}); // BMO.FootballView

}());