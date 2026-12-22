 (function () {
  
  "use strict";
  
  
  BMO.music = {
  view: null,
  inputs: null,
  musicPanel: null
  };
  
  
  BMO.MusicView = BMO.View.extend({
                                  shown: true,
                                  
                                  // $circuitboard: null,
                                  
                                  reactionAnims: ['Blink', 'Blink', 'Blink', 'Blink', 'Blink', 'Blink', 'Oh', 'Oh', 'Oh', 'Giggle01', 'Whee', 'Wink', 'Wink', 'VO', 'VO', 'VO'],
                                  
                                  gotAlarm: false,
                                  
                                  sb: 1,
                                  rb: 1,
                                  oct: 1,
                                  
                                  init: function (settings) {
                                  settings = settings || {};
                                  settings.$view = $('.music');
                                  
                                  this._super(settings);
                                  
                                  BMO.music.view = this;
                                  
                                  BMO.music.inputs = {};
                                  BMO.music.musicPanel = new BMO.music.MusicPanel({'$container': this.$view, 'buttonEls': BMO.music.inputs});
                                  
                                  this.addMusicHandlers();
                                  }, // init()
                                  
                                  addDOM: function () {
                                  var html = ''
                                  + '<div class="btn mbtnmainmenu"><span></span></div>'
                                  + '<div class="btn mbtnlight mbtnup"><span></span></div>'
                                  + '<div class="btn mbtnlight mbtndown"><span></span></div>'
                                  + '<div class="btn mbtnlight mbtnleft"><span></span></div>'
                                  + '<div class="btn mbtnlight mbtnright"><span></span></div>'
                                  + '<div class="btn mbtndark mbtntriangle"><span></span></div>'
                                  + '<div class="btn mbtndark mbtnred"><span></span></div>'
                                  + '<div class="btn mbtndark mbtngreen"><span></span></div>'
                                  + '<div class="btn mwires mwires1"><span></span></div>'
                                  + '<div class="btn mwires mwires2"><span></span></div>'
                                  + '<div class="btn mwires mwires3"><span></span></div>'
                                  + '<div class="bank_numbers"></div>'
                                  + '<div class="btn msbanks msbank1"><span></span></div>'
                                  + '<div class="btn msbanks msbank2"><span></span></div>'
                                  + '<div class="btn msbanks msbank3"><span></span></div>'
                                  + '<div class="btn msbanks msbank4"><span></span></div>'
                                  + '<div class="btn mrbanks mrbank1"><span></span></div>'
                                  + '<div class="btn mrbanks mrbank2"><span></span></div>'
                                  + '<div class="btn mrbanks mrbank3"><span></span></div>';
                                  
                                  
                                  // this.$circuitboard = $('<div class="circuitboard"></div>');
                                  
                                  this.$view.html(html);
                                  
                                  // SIBLING! of $view (so that it can be pointer-events: none and overlap face)
                                  // this.$view.before(this.$circuitboard);
                                  }, // addDOM()
                                  
                                  addHandlers: function () {
                                  var self = this;
                                  
                                  $('.container').on('pauseForAlarm.music', function () {
                                                     BMO.deferAlarms(true, 'music');
                                                     
                                                     self.gotAlarm = true;
                                                     
                                                     self.quit();
                                                     });
                                  }, // addHandlers()
                                  
                                  addMusicHandlers: function () {
                                  var self = this;
                                  
                                  $(BMO.music.inputs.soundbank1)
                                  .add(BMO.music.inputs.soundbank2)
                                  .add(BMO.music.inputs.soundbank3)
                                  .add(BMO.music.inputs.soundbank4)
                                  .add(BMO.music.inputs.rhythmbank1)
                                  .add(BMO.music.inputs.rhythmbank2)
                                  .add(BMO.music.inputs.rhythmbank3)
                                  .on('sticky_down.music', this.musicButtonDown.use(this))
                                  .on('sticky_up.music', this.musicButtonUp.use(this));
                                  
                                  $(BMO.music.inputs.up)
                                  .add(BMO.music.inputs.down)
                                  .add(BMO.music.inputs.left)
                                  .add(BMO.music.inputs.right)
                                  .add(BMO.music.inputs.triangle)
                                  .add(BMO.music.inputs.green)
                                  .add(BMO.music.inputs.red)
                                  .add(BMO.music.inputs.wires1)
                                  .add(BMO.music.inputs.wires2)
                                  .add(BMO.music.inputs.wires3)
                                  .on('down.music', this.musicButtonDown.use(this))
                                  .on('up.music', this.musicButtonUp.use(this));
                                  
                                  $(BMO.music.inputs.menu).on('down.music', function () {
                                                              Bango.event('Click', 'Quit to Main Menu', 'Game');
                                                              
                                                              self.quit();
                                                              });
                                  }, // addMusicHandlers()
                                  
                                  removeHandlers: function () {
                                  $('.container').off('.music');
                                  
                                  $(BMO.music.inputs.up)
                                  .add(BMO.music.inputs.down)
                                  .add(BMO.music.inputs.left)
                                  .add(BMO.music.inputs.right)
                                  .add(BMO.music.inputs.triangle)
                                  .add(BMO.music.inputs.green)
                                  .add(BMO.music.inputs.red)
                                  .add(BMO.music.inputs.wires1)
                                  .add(BMO.music.inputs.wires2)
                                  .add(BMO.music.inputs.wires3)
                                  .add(BMO.music.inputs.soundbank1)
                                  .add(BMO.music.inputs.soundbank2)
                                  .add(BMO.music.inputs.soundbank3)
                                  .add(BMO.music.inputs.soundbank4)
                                  .add(BMO.music.inputs.rhythmbank1)
                                  .add(BMO.music.inputs.rhythmbank2)
                                  .add(BMO.music.inputs.rhythmbank3)
                                  .off('.music');
                                  
                                  $(BMO.music.inputs.menu).off('.music');
                                  }, // removeHandlers()
                                  
                                  musicButtonDown: function (e, btnEvt) {
                                  ///console.log(BMO.music.musicPanel.buttonInfo);
                                  
                                  switch (btnEvt.name) {
                                  case 'down': BMO.audio.play('music_sb' + this.sb + '_o' + this.oct + '_note1'); break;
                                  case 'left': BMO.audio.play('music_sb' + this.sb + '_o' + this.oct + '_note2'); break;
                                  case 'right': BMO.audio.play('music_sb' + this.sb + '_o' + this.oct + '_note3'); break;
                                  case 'up': BMO.audio.play('music_sb' + this.sb + '_o' + this.oct + '_note4'); break;
                                  
                                  case 'wires1': this.oct = 1; this.warmCurrent(); break;
                                  case 'wires2': this.oct = 2; this.warmCurrent(); break;
                                  case 'wires3': this.oct = 3; this.warmCurrent(); break;
                                  
                                  case 'triangle': BMO.audio.play('music_rb' + this.rb + '_cymbal'); break;
                                  case 'green': BMO.audio.play('music_rb' + this.rb + '_snare'); break;
                                  case 'red': BMO.audio.play('music_rb' + this.rb + '_kick'); break;
                                  
                                  case 'soundbank1': this.sb = 1; BMO.audio.loop('music_sb1_loop'); this.warmCurrent(); break;
                                  case 'soundbank2': this.sb = 2; BMO.audio.loop('music_sb2_loop'); this.warmCurrent(); break;
                                  case 'soundbank3': this.sb = 3; BMO.audio.loop('music_sb3_loop'); this.warmCurrent(); break;
                                  case 'soundbank4': this.sb = 4; BMO.audio.loop('music_sb4_loop'); this.warmCurrent(); break;
                                  case 'rhythmbank1': this.rb = 1; BMO.audio.loop('music_rb1_loop'); this.warmCurrent(); break;
                                  case 'rhythmbank2': this.rb = 2; BMO.audio.loop('music_rb2_loop'); this.warmCurrent(); break;
                                  case 'rhythmbank3': this.rb = 3; BMO.audio.loop('music_rb3_loop'); this.warmCurrent(); break;
                                  }
                                  
                                  this.randomReaction();
                                  }, // musicButtonDown()
                                  
                                  musicButtonUp: function (e, btnEvt) {
                                  ///console.log(this, e, btnEvt);
                                  
                                  switch (btnEvt.name) {
                                  case 'soundbank1': BMO.audio.stop('music_sb1_loop'); break;
                                  case 'soundbank2': BMO.audio.stop('music_sb2_loop'); break;
                                  case 'soundbank3': BMO.audio.stop('music_sb3_loop'); break;
                                  case 'soundbank4': BMO.audio.stop('music_sb4_loop'); break;
                                  case 'rhythmbank1': BMO.audio.stop('music_rb1_loop'); break;
                                  case 'rhythmbank2': BMO.audio.stop('music_rb2_loop'); break;
                                  case 'rhythmbank3': BMO.audio.stop('music_rb3_loop'); break;
                                  }
                                  }, // musicButtonUp()
                                  
                                  randomReaction: function () {
                                  var animName;
                                  
                                  if (Math.random() < 0.4) {
                                  if (BMO.face._anim.loopCount > 0) {
                                  animName = this.reactionAnims[Math.floor(Math.random() * this.reactionAnims.length)];
                                  
                                  if (animName == 'VO') {
                                  BMO.face.randomReactionClip(['music_react1', 'music_react2', 'music_react3']);
                                  
                                  } else {
                                  BMO.face.setAnim(animName, true);
                                  }
                                  }
                                  }
                                  }, // randomReaction()

                                  /* v15: nada de preload em massa. Antes, entrar na
                                     Musica disparava preloadSet de 7 loops + 57 notas:
                                     64 elementos <audio> e 64 load() competindo com o
                                     toque por dezenas de segundos no iPhone (watchdog
                                     de 10s estourava com 24-42/57), frame p95 de 200ms
                                     com a plaquinha PARADA e nota atrasada/duplicada.
                                     Agora so aquece, um por vez e espacado, as 4 notas
                                     do banco/oitava atual + 3 baterias do rhythm atual;
                                     o resto carrega sob demanda no toque (chunk do
                                     banco baixa sozinho) e fica em cache pra reentrada. */
                                  _warmTimers: null,

                                  warmNames: function (names) {
                                  var self = this;
                                  if (!this._warmTimers) { this._warmTimers = []; }
                                  names.forEach(function (name, i) {
                                  self._warmTimers.push(setTimeout(function () {
                                  if (!self.destroyed && BMO.music.view === self) {
                                  BMO.audio.preload(name);
                                  }
                                  }, 150 * (i + 1)));
                                  });
                                  },

                                  warmCurrent: function () {
                                  var names = [], i;
                                  for (i = 1; i <= 4; i++) {
                                  names.push('music_sb' + this.sb + '_o' + this.oct + '_note' + i);
                                  }
                                  names.push('music_rb' + this.rb + '_kick');
                                  names.push('music_rb' + this.rb + '_snare');
                                  names.push('music_rb' + this.rb + '_cymbal');
                                  this.warmNames(names);
                                  },
                                  
                                  show: function () {
                                  var self = this;
                                  
                                  BMO.blockAll(true);

                                  /* v15: so o chunk de abertura (imagens da plaquinha
                                     + vozes de intro) baixa ao entrar; notas/loops
                                     sao por banco, sob demanda. */
                                  if (window.BeemoEnsureGroup) {
                                  window.BeemoEnsureGroup('music_open');
                                  }
                                  this.warmCurrent();
                                  
                                  BMO.face.show();
                                  
                                  window.BeemoWeb.onTransitionEnd(document.querySelector('.faceplate'), function () {
                                                      /* Saiu durante o deslize: o destroy ja
                                                         esta trazendo a faceplate de volta;
                                                         este callback velho nao pode esconder
                                                         nada nem destravar por cima dele. */
                                                      if (self.destroyed || BMO.music.view !== self) {
                                                      return;
                                                      }
                                                      
                                                      $('.faceplate').hide();
                                                      $('.controls').hide();
                                                      
                                                      self.$view.find('.btn.mbtnlight')
                                                      .add('.btn.mbtndark')
                                                      .add('.btn.mwires1')
                                                      .add('.btn.msbank1')
                                                      .add('.btn.mrbank1')
                                                      .addClass('down');
                                                      
                                                      BMO.face.randomReactionClip(['music_intro1', 'music_intro2', 'music_intro3', 'music_intro4', 'music_intro5', 'music_intro6']);
                                                      
                                                      /* v12/v15: abre ao fim do deslize, sem esperar
                                                         preload; nota/loop sob demanda no toque. */
                                                      
                                                      self.$view.find('.btn').removeClass('down');
                                                      
                                                      BMO.blockAll(false);
                                                      }, 1600);
                                  
                                  setTimeout(function () {
                                             $('.faceplate, .controls').addClass('detached');
                                             }, 100);
                                  }, // show()
                                  
                                  hide: function () {
                                  
                                  }, // hide()
                                  
                                  quit: function () {
                                  this.destroy();
                                  // BMO.screenmenus.resume();
                                  },
                                  
                                  destroy: function () {
                                  this.destroyed = true;
                                  
                                  this._super();
                                  
                                  BMO.blockAll(true);
                                  
                                  this.$view.find('.btn').removeClass('down');
                                  
                                  // Stop possibly looping stuff
                                  BMO.audio.stop('music_sb1_loop');
                                  BMO.audio.stop('music_sb2_loop');
                                  BMO.audio.stop('music_sb3_loop');
                                  BMO.audio.stop('music_sb4_loop');
                                  BMO.audio.stop('music_rb1_loop');
                                  BMO.audio.stop('music_rb2_loop');
                                  BMO.audio.stop('music_rb3_loop');
                                  
                                  /* v15: sem unloadSet -- descarregar tudo fazia a
                                     reentrada recriar 41 elementos e recarregar as
                                     57 notas de novo. Elementos ja usados ficam em
                                     cache (so os tocados); loops parados acima e
                                     aquecimentos pendentes cancelados. */
                                  if (this._warmTimers) {
                                  this._warmTimers.forEach(clearTimeout);
                                  this._warmTimers = null;
                                  }
                                  
                                  $('.faceplate').show();
                                  $('.controls').show();
                                  
                                  window.BeemoWeb.onTransitionEnd(document.querySelector('.faceplate'), function () {
                                                      
                                                      /* Reentrou na Musica antes deste
                                                         callback: quem manda agora e a view
                                                         nova -- nao destruir o painel dela,
                                                         nao esvaziar a .music dela, nao
                                                         mostrar o menu por cima dela. */
                                                      if (BMO.music.view && BMO.music.view !== this) {
                                                      return;
                                                      }
                                                      
                                                      BMO.screenmenus.show();
                                                      
                                                      /// TODO: what else to deallocate here?
                                                      
                                                      if (BMO.music.musicPanel) {
                                                      BMO.music.musicPanel.destroy();
                                                      }
                                                      BMO.music.musicPanel = null;
                                                      
                                                      BMO.music.inputs = null;
                                                      
                                                      // this.$circuitboard.remove();
                                                      // this.$circuitboard = null;
                                                      
                                                      this.$view.empty();
                                                      this.$view = null;
                                                      BMO.music.view = null;
                                                      
                                                      BMO.blockAll(false);
                                                      
                                                      if (this.gotAlarm) {
                                                      BMO.deferAlarms(false, 'music');
                                                      }
                                                      }.use(this), 1600);
                                  
                                  $('.faceplate, .controls').removeClass('detached');
                                  } // destroy()
                                  }); // BMO.MusicView
  
  }());