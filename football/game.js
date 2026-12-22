 (function () {
  
  "use strict";
  
  
  BMO.football.Game = BMO.Class.extend({
                                       $container: null,
                                       
                                       size: {x: 620, y: 510},
                                       
                                       player: null,
                                       cpu: null,
                                       ball: null,
                                       
                                       state: false,
                                       
                                       stateTimer: null,
                                       stateDelay: 3000,
                                       prevStateAfterDelay: false,
                                       prevDelay: false,
                                       
                                       againMenu: '.yes',
                                       
                                       confettiInterval: false,
                                       
                                       paused: false,
                                       stateToResume: false,
                                       
                                       init: function (settings) {
                                       BMO.football.game = this;
                                       
                                       this.$container = BMO.football.view.$view.find('.gamecontainer');
                                       
                                       this.addSprites();
                                       
                                       this.setState('title');
                                       
                                       this.addHandlers();
                                       
                                       BMO.blockAll(true);
                                       BMO.audio.preloadSet('football', function () {
                                                            BMO.blockAll(false);
                                                            
                                                            BMO.audio.play('football_intro');
                                                            });
                                       }, // init()
                                       
                                       addSprites: function () {
                                       this.player = new BMO.football.Abe(50, 136, {
                                                                          who: 'player',
                                                                          '$parent': this.$container,
                                                                          shown: false,
                                                                          flip: true,
                                                                          score: 0,
                                                                          $score: this.$container.find('.scores .p1 span')
                                                                          });
                                       this.cpu = new BMO.football.Abe(425, 136, {
                                                                       who: 'cpu',
                                                                       '$parent': this.$container,
                                                                       shown: false,
                                                                       vel: {x: -1, y: 0},
                                                                       throwTicks: 30,
                                                                       score: 0,
                                                                       $score: this.$container.find('.scores .cpu span')
                                                                       });
                                       
                                       var game = this;
                                       
                                       var proxy = this.cpu.update;
                                       this.cpu.update = function () {
                                       if (game.state == 'play') {
                                       if (this._animName == 'idle') {
                                       if (this.vel.x == 0) {
                                       this.vel.x = 1;
                                       }
                                       
                                       if (this.pos.x < 400) {
                                       this.vel.x = 1;
                                       this.pos.x = 400;
                                       }
                                       
                                       if (this.pos.x > 475) {
                                       this.vel.x = -1;
                                       this.pos.x = 475;
                                       }
                                       
                                       this.throwTicks--;
                                       
                                       if (this.throwTicks === 0) {
                                       if (game.ball.state != 'flying') {
                                       this.setAnim('throw', true);
                                       game.ball.toss();
                                       }
                                       
                                       this.throwTicks = Math.floor(30 + Math.random() * 90);
                                       }
                                       
                                       } else {
                                       this.vel.x = 0;
                                       }
                                       
                                       if (game.ball.state == 'flying' && game.ball.pos.y < this.pos.y && game.ball.pos.x - this.pos.x > 25) {
                                       this.setAnim('look', true);
                                       }
                                       }
                                       
                                       proxy.apply(this);
                                       };
                                       
                                       this.ball = new BMO.football.Ball(425, 190, {
                                                                         '$parent': this.$container,
                                                                         shown: false
                                                                         });
                                       },
                                       
                                       showSprites: function () {
                                       this.player.show();
                                       this.cpu.show();
                                       this.ball.show();
                                       },
                                       
                                       reset: function () {
                                       this.ball.reset();
                                       this.player.reset();
                                       this.cpu.reset();
                                       
                                       this.$container.removeClass('win lose');
                                       this.$container.find('.confetti').removeClass('shower');
                                       if (this.confettiInterval) {
                                       clearInterval(this.confettiInterval);
                                       this.confettiInterval = false;
                                       }
                                       
                                       this.$container.find('.play_again').hide();
                                       this.$container.find('.scores').show();
                                       
                                       this.setState('preload_match');
                                       },
                                       
                                       setState: function (state) {
                                       var self = this;
                                       
                                       this.state = state;
                                       
                                       if (this.stateTimer) {
                                       clearTimeout(this.stateTimer);
                                       this.stateTimer = null;
                                       this.prevStateAfterDelay = false;
                                       }
                                       
                                       if (this.state == 'title') {
                                       this.setStateDelayed('instructions');
                                       
                                       } else if (this.state == 'instructions') {
                                       this.$container.find('.instructions').show();
                                       this.$container.find('.title').hide();
                                       this.setStateDelayed('start');
                                       
                                       } else if (this.state == 'start') {
                                       this.$container.find('.start').show();
                                       this.$container.find('.instructions').hide();
                                       
                                       } else if (this.state == 'preload_match') {
                                       BMO.blockAll(true);
                                       
                                       BMO.audio.stop('football_replay');
                                       
                                       BMO.audio.unloadSet('football_match', function () {
                                                           BMO.audio.preloadSet('football_match', function () {
                                                                                BMO.blockAll(false);
                                                                                
                                                                                self.setState('play');
                                                                                });
                                                           });
                                       
                                       } else if (this.state == 'play') {
                                       Bango.event('Game_Start', 'Pro Football', 'Game', 'Game Play');
                                       
                                       this.$container.find('.start').hide();
                                       this.showSprites();
                                       
                                       } else if (this.state == 'gameover') {
                                       BMO.controlPanel.clear(2000);
                                       
                                       this.setStateDelayed('again', 6000);
                                       
                                       } else if (this.state == 'again') {
                                       BMO.controlPanel.clear(150);
                                       
                                       this.$container.find('.scores').hide();
                                       this.$container.find('.play_again').show();
                                       this.againMenu = '.yes';
                                       this.$container.find('.play_again span').removeClass('current');
                                       this.$container.find(this.againMenu).addClass('current');
                                       
                                       BMO.audio.play('football_replay');
                                       
                                       } else if (this.state == 'reset') {
                                       this.reset();
                                       
                                       } else if (this.state == 'pauseUntilResume') {
                                       this.pause();
                                       this.$container.find('.resume').show();
                                       
                                       } else if (this.state == 'resume') {
                                       this.state = this.stateToResume;
                                       this.$container.find('.resume').hide();
                                       this.unpause();
                                       }
                                       },
                                       
                                       setStateDelayed: function (state, delay) {
                                       var self = this;
                                       
                                       delay = delay || this.stateDelay;
                                       
                                       this.prevStateAfterDelay = state;
                                       this.prevDelay = delay;
                                       
                                       this.stateTimer = setTimeout(function () {self.prevStateAfterDelay = false; self.setState(state);}, delay);
                                       },
                                       
                                       gameover: function (winner) {
                                       this.setState('gameover');
                                       
                                       this.ball.state = 'gameover';
                                       
                                       if (winner == 'player') {
                                       this.player.afterKickAnim = 'win';
                                       this.cpu.setAnim('lose');
                                       this.$container.addClass('win');
                                       this.$container.find('.confetti').addClass('shower');
                                       this.confettiInterval = setInterval(function () {
                                                                           this.$container.find('.confetti').toggleClass('alt');
                                                                           }.use(this), 500);
                                       
                                       BMO.audio.play('football_win');
                                       
                                       Bango.event('Game_Complete', 'Pro Football:success', 'Game', 'Game Complete');
                                       
                                       } else {
                                       this.player.setAnim('lose');
                                       this.cpu.setAnim('win');
                                       this.$container.addClass('lose');
                                       
                                       BMO.audio.play('football_lose');
                                       
                                       Bango.event('Game_Complete', 'Pro Football:failure', 'Game', 'Game Complete');
                                       }
                                       },
                                       
                                       quit: function (menu) {
                                       BMO.football.view.destroy();
                                       BMO.screenmenus.resume();
                                       
                                       Bango.event('Game_Complete', 'Pro Football', 'Game', 'Game Stop During Play');
                                       },
                                       
                                       addHandlers: function () {
                                       var self = this,
                                       changeMenu = function () {
                                       self.againMenu = (self.againMenu == '.yes') ? '.no' : '.yes';
                                       self.$container.find('.play_again span').removeClass('current');
                                       self.$container.find(self.againMenu).addClass('current');
                                       },
                                       selectMenu = function () {
                                       if (self.againMenu == '.yes') {
                                       self.setState('reset');
                                       
                                       } else {
                                       Bango.event('Click', 'Quit to Main Menu', 'Game');
                                       
                                       self.quit();
                                       }
                                       };
                                       
                                       BMO.controlPanel.clear(250);
                                       
                                       $('.container').on('pauseForResign.football', function () {
                                                          if (self.state == 'play') {
                                                          if (self.state != 'pauseUntilResume') {
                                                          self.stateToResume = self.state;
                                                          }
                                                          
                                                          self.setState('pauseUntilResume');
                                                          }
                                                          });
                                       
                                       $('.container').on('pauseForAlarm.football', function () {
                                                          self.pause();
                                                          });
                                       
                                       $('.container').on('unpauseFromAlarm.football', function () {
                                                          self.unpause();
                                                          });
                                       
                                       this.$container.on('tap.football', function () {
                                                          if (self.state == 'start') {
                                                          self.setState('reset');
                                                          
                                                          } else if (self.state == 'pauseUntilResume') {
                                                          self.setState('resume');
                                                          }
                                                          });
                                       
                                       this.$container.find('.yes').on('tap.football', function () {
                                                                       self.againMenu = '.yes';
                                                                       selectMenu();
                                                                       });
                                       
                                       this.$container.find('.no').on('tap.football', function () {
                                                                      self.againMenu = '.no';
                                                                      selectMenu();
                                                                      });
                                       
                                       $(BMO.controls.menu).on('down.football', function () {
                                                               Bango.event('Click', 'Quit to Main Menu', 'Game');
                                                               
                                                               self.quit();
                                                               });
                                       
                                       $(BMO.controls.any).on('down.football', function (e, controlEvent) {
                                                              if (controlEvent.name == 'menu') {
                                                              return;
                                                              }
                                                              
                                                              // We don't want to change state and then have this button's down event get captured immediately... then we could end up selecting the "again" menu option, for example, the moment we switch to the "again" state here
                                                              setTimeout(function () {
                                                                         if (self.state == 'title') {
                                                                         self.setState('instructions');
                                                                         
                                                                         } else if (self.state == 'instructions') {
                                                                         self.setState('start');
                                                                         
                                                                         } else if (self.state == 'start') {
                                                                         self.setState('reset');
                                                                         
                                                                         } else if (self.state == 'gameover') {
                                                                         self.setState('again');
                                                                         }
                                                                         }, 1);
                                                              });
                                       
                                       $(BMO.controls.left).on('down.football', function () {
                                                               if (self.state == 'again') {
                                                               changeMenu();
                                                               
                                                               } else {
                                                               self.player.vel.x = -2;
                                                               }
                                                               });
                                       
                                       $(BMO.controls.left).on('up.football', function () {
                                                               self.player.vel.x = 0;
                                                               });
                                       
                                       $(BMO.controls.right).on('down.football', function () {
                                                                if (self.state == 'again') {
                                                                changeMenu();
                                                                
                                                                } else {
                                                                self.player.vel.x = 2;
                                                                }
                                                                });
                                       
                                       $(BMO.controls.right).on('up.football', function () {
                                                                self.player.vel.x = 0;
                                                                });
                                       
                                       $(BMO.controls.red).on('down.football', function () {
                                                              if (self.state == 'again') {
                                                              selectMenu();
                                                              
                                                              } else if (self.state == 'pauseUntilResume') {
                                                              self.setState('resume');
                                                              
                                                              } else {
                                                              self.player.kick();
                                                              }
                                                              });
                                       }, // addHandlers()
                                       
                                       removeHandlers: function () {
                                       $('.container').off('.football');
                                       
                                       this.$container.off('.football');
                                       
                                       this.$container.find('.yes').off('.football');
                                       this.$container.find('.no').off('.football');
                                       
                                       $(BMO.controls.menu).off('.football');
                                       
                                       $(BMO.controls.any).off('.football');
                                       $(BMO.controls.left).off('.football');
                                       $(BMO.controls.right).off('.football');
                                       $(BMO.controls.red).off('.football');
                                       },
                                       
                                       pause: function () {
                                       this.paused = true;
                                       BMO.Sprite.paused = true;
                                       
                                       this.player.vel.x = 0;
                                       
                                       BMO.controlPanel.clear(500);
                                       
                                       if (this.stateTimer) {
                                       clearTimeout(this.stateTimer);
                                       this.stateTimer = null;
                                       }
                                       },
                                       
                                       unpause: function () {
                                       this.paused = false;
                                       BMO.Sprite.paused = false;
                                       
                                       if (this.prevStateAfterDelay) {
                                       this.setStateDelayed(this.prevStateAfterDelay, this.prevDelay);
                                       }
                                       },
                                       
                                       destroy: function () {
                                       if (this.paused) {
                                       this.unpause();
                                       }
                                       
                                       if (this.stateTimer) {
                                       clearTimeout(this.stateTimer);
                                       }
                                       
                                       if (this.confettiInterval) {
                                       clearInterval(this.confettiInterval);
                                       this.confettiInterval = false;
                                       }
                                       
                                       BMO.audio.stop('football_intro');
                                       
                                       this.player.destroy();
                                       this.cpu.destroy();
                                       this.ball.destroy();
                                       
                                       this.removeHandlers();
                                       } // destroy()
                                       }); // BMO.football.Game
  
  }());