(function () {

	"use strict";

	BMO.football.Ball = BMO.Sprite.extend({
		// size: {x: 60, y: 30},
		size: {x: 90, y: 90},

		hitbox: {x: 15, y: 30, w: 40, h: 30},

		zIndex: 19,

		soundPrefix: 'ball-',

		state: '',

		wasKicked: false,

		gravity: 1.1,
		useGravity: false,

		ballPoints: 33, // (about 999/30)

		animSheets: {
			'Ball': {
				offset: {x: 0, y: 0},
				src: 'football/images/football.png?v2',
				json: BMO.football.animJSON.Ball
			}
		},

		tweakAnimations: function () {
			this.addAnim(this.animSheets.Ball, 'idle', 1, [0], false);
			this.addAnim(this.animSheets.Ball, 'kicked', 0.05, [1, 1], false);

			this.setAnim('idle');
		},

		reset: function () {
			this.wasKicked = false;
			this.vel.x = 0;
			this.vel.y = 0;
			this.state = '';
			this.useGravity = false;
		},

		toss: function () {
			if (this.state != 'flying') {
				this.vel.x = -6 - Math.floor(Math.random() * 5);
				this.vel.y = -12 - Math.floor(Math.random() * 5);
				this.state = 'flying';
				this.useGravity = true;
			}
		},

		kicked: function () {
			if (this.wasKicked) {
				return;
			}

			BMO.audio.play('football_hit');

			this.vel.x = 16;
			this.vel.y = -20;

			this.wasKicked = true;

			this.setAnim('kicked', true);

			BMO.football.game.player.updateScore(this.ballPoints);
		},

		grounded: function () {
			this.vel.x = 0;
			this.vel.y = 0;
			this.state = '';
			this.useGravity = false;
			BMO.football.game.cpu.setAnim('idle', true);

			if (!this.wasKicked) {
				BMO.audio.play('football_miss');

				BMO.football.game.cpu.updateScore(this.ballPoints);
			}

			this.wasKicked = false;
		},

		update: function () {
			if (this.state == 'flying') {
				if (this.pos.x < 0 || this.pos.y > (BMO.football.game.size.y * 0.7)) {
					this.grounded();
				}

			} else if (this.state != 'gameover') {
				this.vel.x = 0;
				this.vel.y = 0;
				this.pos.x = BMO.football.game.cpu.pos.x - Math.round(this.size.x / 4);
				this.pos.y = 160;
			}

			if (this._animName == 'kicked' && this._anim.loopCount > 0) {
				this.setAnim('idle', true);
			}

			this._super();
		}
	}); // BMO.football.Ball

}());