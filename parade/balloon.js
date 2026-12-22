(function () {

	"use strict";

	var _next = {
		x: 0,
		xv: -2
	};


	BMO.parade.Balloon = BMO.Sprite.extend({
		size: {x: 95, y: 305},

		animSheets: {
			'balloon': {
				offset: {x: 0, y: 0},
				src: 'parade/images/balloons_burst.png',
				json: BMO.parade.animJSON.balloon
			}
		},

		color: 'blue',

		burst: false,

		init: function (settings) {
			this._super(0, 0, settings);

			this.reset();
		},

		reset: function () {
			_next.x += Math.floor((this.size.x / 2) * (1 + Math.random() * 3));
			_next.x = _next.x % (620 - this.size.x);

			this.pos.x = _next.x;
			this.pos.y = 500;/// + Math.floor(Math.random() * 200);

			this.vel.y = -Math.floor(2 + Math.random() * 6);

			this.burst = this.burst || Math.floor(100 + Math.random() * 500);

			this.setAnim(this.color, true);
		},

		tweakAnimations: function () {
			this.addAnim(this.animSheets.balloon, 'blue', 1, [0], false);
			this.addAnim(this.animSheets.balloon, 'green', 1, [1], false);
			this.addAnim(this.animSheets.balloon, 'orange', 1, [2], false);
			this.addAnim(this.animSheets.balloon, 'pink', 1, [3], false);
			this.addAnim(this.animSheets.balloon, 'yellow', 1, [4], false);
			this.addAnim(this.animSheets.balloon, 'burst', 0.1, [5, 6, 7, 8, 9, 10, 11], false);
		},

		update: function () {
			if (!this.loaded || !this.shown) {
        		return;
        	}
        	
			if (this.pos.y < -this.size.y) {
				this.reset();
			}

			if (this.burst > 0) {
				this.burst--;

				if (this.burst == 0) {
					this.setAnim('burst', true);
				}
			}

			if (this._animName == 'burst' && this._anim.loopCount > 0) {
				this.reset();
			}

			this._super();
		}
	}); // BMO.parade.Balloon

}());