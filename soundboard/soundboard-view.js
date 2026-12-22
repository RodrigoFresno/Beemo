(function () {

	"use strict";


	BMO.soundboard = {
		view: null
	};


	/* Rótulos pt-BR do soundboard (id do clipe -> texto na tela).
	   Os ids em js/audio.js não mudam; só o rótulo visível. */
	var rotulosPt = {
		/* bmo */
		'bmo_1_ItsBMOTime': "Hora do Beemo!",
		'bmo_2_PlayVideogames': "Quer jogar videogame?",
		'bmo_3_DancingMachine': "Máquina de dançar",
		'bmo_4_ReadyDanceParty': "Pronto pra festa dançante?",
		'bmo_5_BeingTooBoring': "Você tá me entediando",
		'bmo_6_ThatsTerrible': "Isso é terrível",
		'bmo_7_ThatDOESCompute': "Isso SIM computa!",
		'bmo_8_ThatsFantastic': "Isso é fantástico",
		'bmo_9_TalkingLorraine': "Falando com a Lorraine",
		'bmo_10_EatingPizza': "Comendo pizza",
		'bmo_11_StateChamp': "Campeão estadual",
		'bmo_12_BMOLikes': "O Beemo gosta",
		/* finn */
		'finn_1_Bam': "Bam!",
		'finn_2_ComeOverHere': "Vem cá!",
		'finn_3_Diggy': "Cava, cava!",
		'finn_4_DooDoo': "Cocô!",
		'finn_5_ItsVampire': "É um vampiro!",
		'finn_6_MathThis': "Que matemático!",
		'finn_7_NoOneFlicks': "Ninguém belisca",
		'finn_8_OhGlobMan': "Ai, meu Glob!",
		'finn_9_PooBrain': "Cérebro de cocô",
		'finn_10_ReleaseFinnBomb': "Solta a bomba do Finn!",
		'finn_11_SeeYouNightosphere': "Te vejo na Noitosfera!",
		'finn_12_Skadow': "Skadow!",
		'finn_13_SoProtected': "Tão protegido",
		'finn_14_SuperGood': "Superlegal!",
		'finn_15_ThankYouPB': "Obrigado, Princesa Jujuba!",
		'finn_16_ThatsGross': "Que nojo!",
		'finn_17_Warcry': "Grito de guerra",
		'finn_18_YayKnights': "Viva os cavaleiros!",
		/* jake */
		'jake_1_CheckPlease': "A conta, por favor",
		'jake_2_DieUnholy': "Morre, profano!",
		'jake_3_FinnJakeStyle': "Estilo Finn e Jake",
		'jake_4_OhMyGrod': "Ai, meu Grod!",
		'jake_5_Romance': "Romance",
		'jake_6_ScaresFilling': "Assusta o recheio",
		'jake_7_Skadow': "Skadow!",
		'jake_8_Suspense': "Suspense...",
		'jake_9_TakeBath': "Tomar banho",
		'jake_10_ThisHorseWhack': "Esse cavalo é doido",
		'jake_11_TossJakesploder': "Joga o Jakeplosivo!",
		'jake_12_WhatABumbleberry': "Que frutinha é essa?!",
		/* iceking */
		'iceking_1_BeautifulPrincess': "Princesa linda",
		'iceking_2_Humming': "Cantarolando",
		'iceking_3_IceKingFine': "O Rei Gelado tá bem",
		'iceking_4_IsSomeone': "Tem alguém aí?",
		'iceking_5_NeverTakeAlive': "Nunca me pegam vivo!",
		'iceking_6_PhoneSound': "Som de telefone",
		'iceking_7_RaisedFrostyDander': "Mexeu com meu gelo",
		'iceking_8_Scream': "Grito",
		'iceking_9_Smooth': "Suave...",
		'iceking_10_SoiledTunic': "Túnica suja",
		'iceking_11_StillNotHappy': "Ainda não tô feliz",
		'iceking_12_WantHappy': "Quero ser feliz",
		/* lsp */
		'lsp_1_DramaBomb': "Bomba de drama!",
		'lsp_2_GetTouchFeelings': "Toca nos meus sentimentos",
		'lsp_3_HeyImHere': "Oi, cheguei!",
		'lsp_4_LookHot': "Tô linda?",
		'lsp_5_OhMyGlob': "Ai, meu Glob!",
		'lsp_6_OhYeah': "Ah, é!",
		'lsp_7_Smooth': "Suave...",
		'lsp_8_ThisBod': "Esse corpão",
		'lsp_9_TimeLife': "Tempo de vida",
		'lsp_10_WhatTheLump': "Que caroçada é essa?!",
		'lsp_11_WhatTheStuff': "Que troço é esse?!",
		'lsp_12_WhyDoThat': "Por que você fez isso?",
		/* bubblegum */
		'bubblegum_1_Aufwiedersehen': "Auf Wiedersehen!",
		'bubblegum_2_AwFudge': "Ai, caramba!",
		'bubblegum_3_Awesome': "Incrível!",
		'bubblegum_4_BeCareful': "Cuidado!",
		'bubblegum_5_CheckPlease': "A conta, por favor",
		'bubblegum_6_ILovePink': "Eu amo rosa!",
		'bubblegum_7_LookOut': "Cuidado aí!",
		'bubblegum_8_MySpaghetti': "Meu espaguete!",
		'bubblegum_9_NoHardFeelings': "Sem ressentimentos",
		'bubblegum_10_Skree': "Skree!",
		'bubblegum_11_Sneeze': "Espirro",
		'bubblegum_12_ThatWasAwesome': "Isso foi incrível!",
		'bubblegum_13_WhatHaveYouDone': "O que vocês fizeram?!",
		'bubblegum_14_WhatTheHey': "Que que é isso?!",
		'bubblegum_15_WhatWasPoint': "Qual foi o sentido disso?",
		'bubblegum_16_YouGuysBest': "Vocês são os melhores!",
		/* marceline */
		'marceline_1_EmotionalExhaust': "Exausta emocionalmente",
		'marceline_2_MalosoSpiritum': "Maloso Spiritum!",
		'marceline_3_VampireKick': "Chute de vampira!",
		'marceline_4_StopActingCrazy': "Para com essa loucura!",
		'marceline_5_StuffLikeWhat': "Coisas tipo o quê?",
		'marceline_6_LeadEvilArmy': "Liderar um exército do mal",
		'marceline_7_StranglePixies': "Estrangular duendes",
		'marceline_8_HelpBeFunny': "Me ajuda a ser engraçada",
		'marceline_9_RockPaperGhosts': "Pedra, papel, fantasmas!",
		'marceline_10_OverYouPsycho': "Já superei você, psicopata",
		'marceline_11_EvilLaugh': "Risada maligna"
	};

	BMO.SoundboardView = BMO.MenuView.extend({
		menuName: 'soundboardmenu',

		// So we don't call show() until after the menus are created
		shown: false,

		state: 'characters',

		stateTimer: null,
		stateDelay: 3000,

		carousel: null,

		lastAudio: false,
		lastCharacter: false,

		// leftIsBack: true, // Using Triangle now

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.screengame.soundboard');

			this._super(settings);

			this.show();

			BMO.soundboard.view = this;

			BMO.blockAll(true);
			BMO.audio.preloadSet('soundboard', function () {
				BMO.blockAll(false);

				BMO.audio.play('soundboard_intro');
			});
		}, // init()

		addDOM: function () {
			var html = ''
				+ '<div class="gamecontainer menuparent animated">'
					+ '<div class="menu characters">'
						+ '<div class="carousel">'
							+ '<ul class="mover">'
								+ '<li class="bmo" data-character="bmo">Beemo<div class="bitmap"></div></li>'
								+ '<li class="finn" data-character="finn">Finn<div class="bitmap"></div></li>'
								+ '<li class="jake" data-character="jake">Jake<div class="bitmap"></div></li>'
								+ '<li class="iceking" data-character="iceking">Rei Gelado<div class="bitmap"></div></li>'
								+ '<li class="lsp" data-character="lsp">Princesa Caroço<div class="bitmap"></div></li>'
								+ '<li class="bubblegum" data-character="bubblegum">Princesa Jujuba<div class="bitmap"></div></li>'
								+ '<li class="marceline" data-character="marceline">Marceline<div class="bitmap"></div></li>'
							+ '</ul>'
						+ '</div>' // .carousel
						+ '<span class="prev"></span>'
						+ '<span class="next"></span>'
						+ '<ul>'
							+ '<li data-type="sub" data-value="sounds">Selecionar</li>'
						+ '</ul>'
					+ '</div>' // .menu.characters
					+ '<div class="menu submenu sounds hide">'
						+ '<p>Carregando . . .</p>'
						+ '<ul>'
						+ '</ul>'
						+ '<div class="scrollbar"><span class="handle"></span></div>'
					+ '</div>' // .menu.sounds
				+ '</div>';

			this.$view.html(html);

			this.carousel = new JiantCarousel(
                this.$view.find('.carousel'),
                {
                    marcopolo: true,
                    // peekSpeed: 1.5,
                    // $prevnext: _self.$container.find('ul.buttons'),
                    forceLegacyPositioning: true
                }
            );

            this._super();
		}, // addDOM()

		createMenus: function () {
			this.menus.top = new BMO.Menu(this, this.$view.find('.characters'), function () {});
		},

		addHandlers: function () {
			var self = this;

			BMO.controlPanel.clear(150);

			this._super();

			$('.container').on('pauseForAlarm.soundboard', function () {
				if (self.lastAudio) {
					BMO.audio.stop(self.lastAudio);
				}
			});

			$(BMO.controls.menu).on('down.soundboard', function () {
				Bango.event('Click', 'Quit to Main Menu', 'Game');
				
				self.quit();
			});

			$(BMO.controls.left).on('down.soundboard', function (e, btnEvent) {
				if (btnEvent.cancelled) {
					return;
				}

				if (self.activemenu == self.menus.top) {
					self.carousel.goPrev();
					BMO.audio.play('uiselect');
				}
			});

			$(BMO.controls.right).on('down.soundboard', function () {
				if (self.activemenu == self.menus.top) {
					self.carousel.goNext();
					BMO.audio.play('uiselect');
				}
			});

			$(BMO.controls.triangle).on('down.soundboard', function (e, btnEvt) {
				if (self.level == 0 && !btnEvt.cancelled) {
					BMO.audio.play('uicancel');
					
					Bango.event('Click', 'Quit to Main Menu', 'Game');
					
					self.quit();
				}
			});

			this.$view.find('.prev').on('tap.soundboard', function () {
				self.carousel.goPrev();
				BMO.audio.play('uiselect');
			});

			this.$view.find('.next').on('tap.soundboard', function () {
				self.carousel.goNext();
				BMO.audio.play('uiselect');
			});
		}, // addHandlers()

		removeHandlers: function () {
			this._super();

			$('.container').off('.soundboard');

			$(BMO.controls.menu).off('.soundboard');

			$(BMO.controls.left).off('.soundboard');
			$(BMO.controls.right).off('.soundboard');

			$(BMO.controls.triangle).off('.soundboard');

			this.$view.find('.prev').off('.soundboard');
			this.$view.find('.next').off('.soundboard');
		}, // removeHandlers()

		subshow: function (menu) {
			if (this.activemenu == this.menus[menu]) {
				return;
			}
			
			if (menu == 'sounds') {
				this.populateSounds();
			}

			this._super(menu);
		},

		subhide: function () {
			if (this.lastAudio) {
				BMO.audio.stop(this.lastAudio);
			}

			this._super();
		},

		selectSounds: function (value) {
			if (value == 'surprise') {
				var set = BMO.audio.sets['sb_' + this.lastCharacter];
				this.lastAudio = set[Math.floor(Math.random() * set.length)];
				
			} else {
				this.lastAudio = value;
			}

			BMO.audio.play(this.lastAudio);
		},

		populateSounds: function () {
			if (this.menus.sounds) {
				this.menus.sounds.destroy();
			}

			if (this.lastCharacter) {
				BMO.audio.unloadSet('sb_' + this.lastCharacter);
				this.lastCharacter = false;
			}

			var i,
				// character = this.$view.find('.carousel .current').attr('data-character'),
				$selection = this.carousel.makeSelection(),
				character = $selection ? $selection.attr('data-character') : 'finn',
				$sounds = this.$view.find('.sounds'),
				html = '<li data-type="view" data-value="surprise">*Me Surpreende*</li>',
				prefix = character + '_';

			for (i = 0; i < BMO.audio.sets['sb_' + character].length; i++) {
				html += '<li data-type="view" data-value="' + BMO.audio.sets['sb_' + character][i] + '">' + (rotulosPt[BMO.audio.sets['sb_' + character][i]] || BMO.audio.sets['sb_' + character][i].replace(prefix, '')) + '</li>'
			}

			html += '<li data-type="back">Voltar</li>';

			$sounds.children('ul').html(html);

			this.menus.sounds = new BMO.Menu(
				this,
				$sounds,
				this.selectSounds.use(this),
				{
					silentConfirm: true,
					
					scroll: true,
					scrollRows: 11,
					$scrollbar: this.$view.find('.scrollbar')
				}
			);

			// If I add this class before calling new BMO.Menu, the menu won't be able to get the height of a row.
			$sounds.addClass('loading');

			// So people can't hit menu button and exit this view during audio preload (destroy would not run correctly)
			BMO.blockAll(true);

			BMO.audio.preloadSet('sb_' + character, function () {
				this.lastCharacter = character;

				$sounds.removeClass('loading');

				BMO.blockAll(false);
			}.use(this));

			// TODO: does the character have to be a specific string... if so, need to map
			Bango.delayedEvent(500, 'Click', 'Character Select', 'Game', character);
		},

		setState: function (state) {
			this.state = state;

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}

			if (this.state == 'characters') {

			} else if (this.state == 'sounds') {

			}
		}, // setState()

		setStateDelayed: function (state, delay) {
			var self = this;

			delay = delay || this.stateDelay;

			this.stateTimer = setTimeout(function () {self.setState(state);}, delay);
		},

		quit: function () {
			this.destroy();
			BMO.screenmenus.resume();
		},

		destroy: function () {
			this._super();

			/// TODO: what else to deallocate here?

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
			}

			if (this.lastAudio) {
				BMO.audio.stop(this.lastAudio);
			}

			if (this.lastCharacter) {
				BMO.audio.unloadSet('sb_' + this.lastCharacter);
				this.lastCharacter = false;
			}

			BMO.audio.stop('soundboard_intro');

			// TODO: make sure sounds are deallocated
			BMO.audio.unloadSet('soundboard');

			this.carousel = null;

			this.$view.empty();
			this.$view = null;
			BMO.soundboard.view = null;
		} // destroy()
	}); // BMO.SoundboardView

}());

/**
 * Tool
 */
/*


var character = 'bubblegum';

var mp3s = [
'1_AthenasIn.mp3',
'2_AwFudge.mp3',
'3_Awesome.mp3',
'4_BeCareful.mp3',
'5_CheckPlease.mp3',
'6_ILovePink.mp3',
'7_LookOut.mp3',
'8_MySpaghetti.mp3',
'9_NoHardFeelings.mp3',
'10_Skree.mp3',
'11_Sneeze.mp3',
'12_ThatWasAwesome.mp3',
'13_WhatHaveYouDone.mp3',
'14_WhatTheHey.mp3',
'15_WhatWasPoint.mp3',
'16_YouGuysBest.mp3'
];

var output1 = "",
	output2 = "",
	name;

for (var i = 0; i < mp3s.length; i++) {
	name = character + '_' + mp3s[i].replace('.mp3', '');
	///name = mp3s[i].replace('.mp3', '');

	output1 += "\t\t\t'" + name + "': {name: '" + name + "', path: 'soundboard/audio/" + character + "/" + mp3s[i] + "', stop: true},\n";

	output2 += "\t\t\t\t'" + name + "',\n";
}

console.log(output1);

console.log(output2);

*/
