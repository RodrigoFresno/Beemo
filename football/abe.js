 (function () {
  
  "use strict";
  
  BMO.football.Abe = BMO.Sprite.extend({
                                       size: {x: 145, y: 235},
                                       
                                       hitbox: {x: 125, y: 164, w: 20, h: 5},
                                       
                                       soundPrefix: 'abe-',
                                       
                                       animSheets: {
                                       'Abe': {
                                       offset: {x: 0, y: 0},
                                       src: 'football/images/abraham.png',
                                       json: BMO.football.animJSON.Abe
                                       }
                                       },
                                       
                                       score: 0,
                                       displayScore: 0,
                                       $score: null,
                                       
                                       afterKickAnim: 'idle',
                                       
                                       gamePoints: 999,
                                       
                                       resetPos: {x: 0, y: 0},
                                       
                                       lastMoveSFX: Date.now(),
                                       
                                       init: function (x, y, settings) {
                                       this._super(x, y, settings);
                                       
                                       this.resetPos.x = this.pos.x;
                                       this.resetPos.y = this.pos.y;
                                       },
                                       
                                       tweakAnimations: function () {
                                       this.addAnim(this.animSheets.Abe, 'idle', 1, [4], false);
                                       this.addAnim(this.animSheets.Abe, 'kick', 0.3, [2, 4], false);
                                       this.addAnim(this.animSheets.Abe, 'throw', 0.75, [5], false);
                                       this.addAnim(this.animSheets.Abe, 'look', 1, [3, 4], false);
                                       this.addAnim(this.animSheets.Abe, 'win', 0.5, [1, 0], true);
                                       this.addAnim(this.animSheets.Abe, 'lose', 1, [0, 0], false);
                                       
                                       this.setAnim('idle');
                                       },
                                       
                                       reset: function () {
                                       this.score = 0;
                                       this.displayScore = 0;
                                       this.$score.text('000');
                                       
                                       this.afterKickAnim = 'idle';
                                       
                                       this.pos.x = this.resetPos.x;
                                       this.pos.y = this.resetPos.y;
                                       
                                       this.setAnim('idle', true);
                                       },
                                       
                                       kick: function () {
                                       if (BMO.football.game.state != 'play') {
                                       return;
                                       }
                                       
                                       this.setAnim('kick', true);
                                       },
                                       
                                       updateScore: function (points) {
                                       this.score += points;
                                       
                                       if (this.score >= this.gamePoints) {
                                       this.score = this.gamePoints;
                                       
                                       BMO.football.game.gameover(this.who);
                                       }
                                       },
                                       
                                       update: function () {
                                       var now = Date.now(),
                                       game = BMO.football.game;
                                       
                                       if (BMO.football.game.state != 'play') {
                                       this.vel.x = 0;
                                       }
                                       
                                       if (this.isUpdate()) {
                                       if (this.score > this.displayScore) {
                                       this.displayScore += 11;
                                       if (this.displayScore > this.score) {
                                       this.displayScore = this.score;
                                       }
                                       
                                       this.$score.text(('000' + this.displayScore).slice(-3));
                                       }
                                       }
                                       
                                       if (this.vel.x != 0 && now - this.lastMoveSFX > 500 && !BMO.football.game.paused) {
                                       BMO.audio.play('football_move_' + this.who);
                                       this.lastMoveSFX = now;
                                       }
                                       
                                       this._super();
                                       
                                       if (this._animName == 'kick' && this._anim.loopCount > 0) {
                                       this.setAnim(this.afterKickAnim, true);
                                       }
                                       
                                       if (
                                           game.ball
                                           && game.ball.state == 'flying'
                                           && this._animName == 'kick'
                                           && this._anim.lastFrame == 0
                                           && this.hits(game.ball)
                                           ) {
                                       game.ball.kicked();
                                       }
                                       }
                                       }); // BMO.football.Abe
  
  }());