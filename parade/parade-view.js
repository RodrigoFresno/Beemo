(function () {

	"use strict";


	BMO.parade = {
		view: null
	};


	BMO.ParadeView = BMO.View.extend({
		shown: true,

		testing: false,

		state: 'start',

		stateTimer: null,
		stateDelay: 3000,
		prevStateAfterDelay: false,
		prevDelay: false,

		paused: false,
		stateWhenPaused: false,

		balloons: [],

		messageTimer: null,

		questions: [
			{fontSize: '50%', audio: 'parade_starters31', msg: "O que aconteceria se | você comesse uma almôndega apimentada?", timing: [0,1643,4833]},
			{fontSize: '60%', audio: 'parade_starters30', msg: "Quantos tipos de | fruta você sabe falar?", timing: [0,1329,3037]},
			{fontSize: '80%', audio: 'parade_starters29', msg: "O que você acha | de aranhas gigantes?", timing: [0,1345,3250]},
			{fontSize: '50%', audio: 'parade_starters28', msg: "O que você acha | de melancia sem semente?", timing: [0,1155,3081]},
			{fontSize: '60%', audio: 'parade_starters27', msg: "O que aconteceria se | você se perdesse no | oceano dos sonhos | dentro da sua mente?", timing: [0,1527,2964,4311,5748]},
			{fontSize: '80%', audio: 'parade_starters26', msg: "Qual é a sua roupa | favorita de usar?", timing: [0,1415,2830]},
			{fontSize: '55%', audio: 'parade_starters25', msg: "Fala alguma coisa | com voz engraçada.", timing: [0,1543,3086]},
			{fontSize: '75%', audio: 'parade_starters24', msg: "Me conta de | um sonho irado | que você teve.", timing: [0,878,2048,3120]},
			{fontSize: '80%', audio: 'parade_starters23', msg: "Se você fosse um robô, | que tipo de robô | você seria?", timing: [0,1762,3109,4042]},
			{fontSize: '65%', audio: 'parade_starters22', msg: "O que | o seu nome significa?", timing: [0,484,2541]},
			{fontSize: '80%', audio: 'parade_starters21', msg: "Como é | ter um nariz?", timing: [0,831,2492]},
			{fontSize: '70%', audio: 'parade_starters20', msg: "Qual foi a coisa | mais irada que você | já fez na vida?", timing: [0,1110,2477,3416]},
			{fontSize: '80%', audio: 'parade_starters19', msg: "Qual videogame | você mais gosta?", timing: [0,1398,2795]},
			{fontSize: '60%', audio: 'parade_starters18', msg: "Como é ser | um ser humano de verdade?", timing: [0,881,3083]},
			{fontSize: '70%', audio: 'parade_starters17', msg: "Com quem você acha que | o Finn devia namorar?", timing: [0,1474,2866]},
			{fontSize: '80%', audio: 'parade_starters16', msg: "Você sabe alguma | piada boa?", timing: [0,1746,2744]},
			{fontSize: '50%', audio: 'parade_starters15', msg: "Conta uma história pro Beemo.", timing: [0,2457]},
			// No support for showing an image with this question, so disabling it.
			// {fontSize: '80%', audio: 'parade_starters14', msg: "O que isso | parece pra você?", timing: [0,918,2411]},
			{fontSize: '80%', audio: 'parade_starters13', msg: "O que você acha | do meu rosto?", timing: [0,1452,2662]},
			{fontSize: '65%', audio: 'parade_starters12', msg: "E aí, o que você acha | daquele acontecimento atual?", timing: [0,1296,3457]},
			{fontSize: '65%', audio: 'parade_starters11', msg: "E aí, como é que você tá?", timing: [0,2080]},
			{fontSize: '80%', audio: 'parade_starters10', msg: "Como você tá hoje?", timing: [0,1502]},
			{fontSize: '80%', audio: 'parade_starters09', msg: "O que você faria | se se apaixonasse | por um marciano?", timing: [0,1203,2591,3794]},
			{fontSize: '80%', audio: 'parade_starters08', msg: "O que você faria | com 3 desejos mágicos | de 3 peixes mágicos?", timing: [0,1441,3436,5209]},
			{fontSize: '50%', audio: 'parade_starters07', msg: "O que você faria | com uma nota de cem reais?", timing: [0,1295,3288]},
			{fontSize: '60%', audio: 'parade_starters06', msg: "Você já cometeu | um crime... passional?", timing: [0,1328,2962]},
			{fontSize: '60%', audio: 'parade_starters05', msg: "O que você acha | do tempo de hoje?", timing: [0,1301,2710]},
			{fontSize: '50%', audio: 'parade_starters04', msg: "Você prefere ser | um Drácula ou um Frankenstein?", timing: [0,1303,3631]},
			{fontSize: '60%', audio: 'parade_starters03', msg: "O que você acha | dos filhotinhos do Jake?", timing: [0,1077,2871]},
			{fontSize: '70%', audio: 'parade_starters02', msg: "Qual é a sua cor | favorita de sorvete?", timing: [0,1238,2993]},
			{fontSize: '70%', audio: 'parade_starters01', msg: "O que você acha | das estrelas no céu?", timing: [0,1234,2880]}
		],

		// Use level == -10 for Sleep and level > -10 for anything else.  Try to make each level unique (including wakes).
		answers: [],

		answersCategorized: {
			again_interested: [
				// Interested, listen again (non-rhetorical question responses)
				{mood: 'again', meter: 70, face: 'Ahh', fontSize: '80%', audio: 'parade_interested16', msg: "Me conta mais.", timing: [0,1581], listen: true},
				{mood: 'again', meter: 68, face: 'Happy01', fontSize: '60%', audio: 'parade_interested15', msg: "Me conta tudo.", timing: [0,1374], listen: true},
				{mood: 'again', meter: 66, face: 'Brow_Raise', fontSize: '70%', audio: 'parade_interested14', msg: "Você tá brincando comigo?", timing: [0,2542], listen: true},
				{mood: 'again', meter: 64, face: 'Giggle01', fontSize: '80%', audio: 'parade_interested13', msg: "Isso é verdade?", timing: [0,1876], listen: true},
				{mood: 'again', meter: 54, face: 'Smile', fontSize: '100%', audio: 'parade_interested07', msg: "Continua.", timing: [0,871], listen: true}
			],

			interested: [
				// Interested, regular
				{mood: 'pos', meter: 62, face: 'Brow_Raise', fontSize: '60%', audio: 'parade_interested12', msg: "Não acredito!", timing: [0,1416]},
				{mood: 'pos', meter: 60, face: 'Smile', fontSize: '70%', audio: 'parade_interested11', msg: "O que você tá falando | faz total sentido pra mim.", timing: [0,1437,3213]},
				{mood: 'pos', meter: 58, face: 'Giggle01', fontSize: '55%', audio: 'parade_interested10', msg: "Você tá começando a fazer sentido.", timing: [0,2872]},
				{mood: 'pos', meter: 56, face: 'Ahhh', fontSize: '70%', audio: 'parade_interested09', msg: "Isso SIM computa!", timing: [0,2331]},
				{mood: 'pos', meter: 72, face: 'Smile', fontSize: '60%', audio: 'parade_interested08', msg: "Isso é fantástico.", timing: [0,2039]},
				{mood: 'pos', meter: 52, face: 'Oh', fontSize: '100%', audio: 'parade_interested06', msg: "Oh.", timing: [0,344]},
				{mood: 'pos', meter: 50, face: 'Giggle01', fontSize: '100%', audio: 'parade_interested05', msg: "Aham.", timing: [0,605]},
				{mood: 'pos', meter: 48, face: 'Ahh', fontSize: '100%', audio: 'parade_interested04', msg: "Tá bom.", timing: [0,499]},
				{mood: 'pos', meter: 74, face: 'Happy01', fontSize: '60%', audio: 'parade_interested03', msg: "Oh, isso parece maravilhoso.", timing: [0,3128]},
				{mood: 'pos', meter: 44, face: 'Happy01', fontSize: '55%', audio: 'parade_interested02', msg: "Muito interessante.", timing: [0,1659]},
				{mood: 'pos', meter: 42, face: 'Giggle01', fontSize: '60%', audio: 'parade_interested01', msg: "Essa é uma | resposta interessante.", timing: [0,845,2959]}
			],
			
			again_bored: [
				// Bored, listen again (non-rhetorical question responses)
				{mood: 'again', meter: 24, face: 'Frown', fontSize: '55%', audio: 'parade_bored12', msg: "Você falou alguma coisa?", timing: [0,2045], listen: true},
				{mood: 'again', meter: 14, face: 'Frown', fontSize: '55%', audio: 'parade_bored07', msg: "Me conta de | alguma coisa mais emocionante.", timing: [0,878,3413], listen: true}
			],
			
			bored: [
				// Bored, regular
				{mood: 'neg', meter: 28, face: 'Frown', fontSize: '60%', audio: 'parade_bored16', msg: "Você tá me entediando demais.", timing: [0,2960]},
				{mood: 'neg', meter: 26, face: 'Squint01', fontSize: '60%', audio: 'parade_bored15', msg: "Você não tem outra história?", timing: [0,2451]},
				{mood: 'neg', meter: 22, face: 'Disgust', fontSize: '80%', audio: 'parade_bored11', msg: "Isso é terrível.", timing: [0,2202]},
				{mood: 'neg', meter: 20, face: 'Disgust', fontSize: '70%', audio: 'parade_bored10', msg: "A conta, por favor.", timing: [0,1874]},
				{mood: 'neg', meter: 18, face: 'Bored', fontSize: '100%', audio: 'parade_bored09', msg: "Que tédio.", timing: [0,1170]},
				{mood: 'neg', meter: 16, face: 'Blink_Bored', fontSize: '55%', audio: 'parade_bored08', msg: "O Beemo tá entediado agora.", timing: [0,3127]},
				{mood: 'neg', meter: 12, face: 'Frown', fontSize: '60%', audio: 'parade_bored06', msg: "Nível de interesse baixo.", timing: [0,2498]},
				{mood: 'neg', meter: 10, face: 'Bored', fontSize: '70%', audio: 'parade_bored05', msg: "Nível de interesse caindo.", timing: [0,2328]},
				{mood: 'neg', meter: 8, face: 'Frown', fontSize: '80%', audio: 'parade_bored04', msg: "Isso não computa.", timing: [0,1916]},
				//{mood: 'neg', meter: 30, face: 'Sleepy', fontSize: '70%', audio: 'parade_bored03', msg: "(Yawn)", timing: [0,1180], noText:true},
				{mood: 'neg', meter: 6, face: 'Bored', fontSize: '70%', audio: 'parade_bored02', msg: "Não sei o que isso significa.", timing: [0,2291]},
				{mood: 'neg', meter: 4, face: 'Bored', fontSize: '100%', audio: 'parade_bored01', msg: "Hmm.", timing: [0,892]}
			],
			
			random: [
				// Random
				{mood: 'neg', meter: 2, face: 'Bored', fontSize: '50%', audio: 'parade_random03', msg: "Eu preferia estar comendo uma pizza.", timing: [0,2917]},
				{mood: 'neg', meter: 1, face: 'Squint01', fontSize: '60%', audio: 'parade_random01', msg: "Você andou falando com a | Lorraine, não foi?!", timing: [0,1594,2710]}
			]
			
			/*
			meta: [
				// Meta
				{meter: 32, face: 'Blink_Bored', fontSize: '70%', audio: 'parade_random01', msg: "Try a quieter room.", timing: [0,1430]},
				{meter: 34, face: 'Blink_Bored', fontSize: '70%', audio: 'parade_random01', msg: "I can't hear you | with all that racket.", timing: [0,745,1960]},
				{meter: 35, face: 'Blink_Bored', fontSize: '80%', audio: 'parade_random01', msg: "It is too noisy in here.", timing: [0,1690]},
				{meter: 38, face: 'Smile', fontSize: '70%', audio: 'parade_random01', msg: "Would you mind | speaking a little louder?", timing: [0,630,1990]},
				{meter: 36, face: 'Smile', fontSize: '60%', audio: 'parade_random01', msg: "Could you spell that, please?", timing: [0,1460]},
				{meter: 31, face: 'Blink_Bored', fontSize: '70%', audio: 'parade_random01', msg: "Can you repeat that?", timing: [0,1010]}
			]
			*/
		},

		// Sleep sequences
		sleeps: [
			{meter: -10, face: 'Sleep', fontSize: '70%', audio: 'parade_sleep04', msg: "Caindo no sono. Boa noite.", timing: [0,2706]},
			{meter: -10, face: 'Sleep', fontSize: '90%', audio: 'parade_sleep03', msg: "Acabou o tempo.", timing: [0,1374]},
			{meter: -10, face: 'Sleep', fontSize: '70%', audio: 'parade_sleep02', msg: "Beemo desligando.", timing: [0,1918]},
			{meter: -10, face: 'Sleep', fontSize: '60%', audio: 'parade_sleep01', msg: "Sem interesse — | iniciando sequência do sono.", timing: [0,1041,3123]},
			//{meter: -10, face: 'Sleep', fontSize: '70%', audio: 'parade_bored14', msg: "(Snoring)", timing: [0,1960], noText:true},
			{meter: -10, face: 'Sleep', fontSize: '70%', audio: 'parade_bored13', msg: "Que chato. | Iniciando sequência do sono.", timing: [0,812,3250]}
		],

		// Level should be > -10.  Try to make each level unique (including answers.
		wakes: [
			{mood: 'wake', meter: 25, face: 'Happy01', fontSize: '60%', audio: 'parade_wake04', msg: "Oh, oi! Você ainda tá aí.", timing: [0,2792]},
			{mood: 'wake', meter: 25, face: 'Blink', fontSize: '80%', audio: 'parade_wake03', msg: "Ligando de novo!", timing: [0,1705]},
			{mood: 'wake', meter: 5, face: 'Bored', fontSize: '60%', audio: 'parade_wake02', msg: "Tô de pé!", timing: [0,1202]},
			{mood: 'wake', meter: 5, face: 'Bored', fontSize: '50%', audio: 'parade_wake01', msg: "Tá bom! Tá bom! Mais uma tentativa.", timing: [0,2872]}
		],

		lastQuestion: -1,
		lastAnswer: -1,
		lastSleep: -1,
		lastWake: -1,

		meterValue: 40,
		$meter: null,

		micInterval: null,

		startTime: null,
		lastTime: null,
		quietTime: null,
		maxLevel: null, // for MicLevel

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.screengame.parade');

			this._super(settings);

			this.testing = settings.testing || false;

			BMO.parade.view = this;

			this.addSprites();

			this.shuffle();

			this.setState('start');
			// this.setState('question');///test

			BMO.face.paradeMode = true;

			// Start blocking for the rest of this init stuff
			BMO.blockAll(true);

			var preloadAudio = function () {
				BMO.audio.preloadSet('parade', function () {
					// Stop blocking
					BMO.blockAll(false);

					BMO.audio.play('parade_intro');
				});
			};

			if (window.MicLevel) {
				setTimeout(function () {
					MicLevel.enablePlayAndRecord(preloadAudio, preloadAudio);
				}, 100);

            } else {
            	preloadAudio();
            }
		}, // init()

		shuffle: function () {
			if (!this.testing) {
				this.answersCategorized.interested = _.shuffle(this.answersCategorized.interested);
			}

			var k, firstAnswer = this.answersCategorized.interested.pop();

			this.answers = [];

			for (k in this.answersCategorized) {
				this.answers = this.answers.concat(this.answersCategorized[k]);
			}

			if (!this.testing) {
				this.questions = _.shuffle(this.questions);
				this.answers = _.shuffle(this.answers);
				this.wakes = _.shuffle(this.wakes);
			}

			this.answers.unshift(firstAnswer);

			this.answersCategorized.interested.push(firstAnswer);
		},

		addDOM: function () {
			var html = ''
				+ '<div class="gamecontainer">'
					+ '<div class="screen start"></div>'
					+ '<div class="screen words question">'
						+ '<p><span>Erro.</span></p>'
					+ '</div>'
					+ '<div class="talk"></div>'
					+ '<div class="meter"><span></span></div>'
					+ '<div class="screen resume"><p><span>Continuar</span></p></div>'
				+ '</div>';

			this.$view.html(html);

			this.$meter = this.$view.find('.meter span');

			this.$meter.css('left', this.meterValue + '%');
		}, // addDOM()

		addSprites: function () {
			this.balloons.push(new BMO.parade.Balloon({
				'$parent': this.$view.find('.words'),
				color: 'blue',
				shown: false
			}));

			this.balloons.push(new BMO.parade.Balloon({
				'$parent': this.$view.find('.words'),
				color: 'green',
				shown: false
			}));

			this.balloons.push(new BMO.parade.Balloon({
				'$parent': this.$view.find('.words'),
				color: 'orange',
				shown: false
			}));

			this.balloons.push(new BMO.parade.Balloon({
				'$parent': this.$view.find('.words'),
				color: 'pink',
				shown: false
			}));

			this.balloons.push(new BMO.parade.Balloon({
				'$parent': this.$view.find('.words'),
				color: 'yellow',
				shown: false
			}));
		},

		addHandlers: function () {
			var self = this;

			BMO.controlPanel.clear(250);

			$('.container').on('pauseForResign.parade', function () {
				if (self.state != 'start') {
					if (self.state != 'pauseUntilResume') {
						self.stateWhenPaused = self.state;
					}

					self.setState('pauseUntilResume');
				}
			});

			$('.container').on('pauseForAlarm.parade', function () {
				self.stateWhenPaused = self.state;
				self.pause();
			});

			$('.container').on('unpauseFromAlarm.parade', function () {
				self.unpause();
			});

			self.$view.on('tap.parade', function () {
				if (self.state == 'start') {
					self.setState('play');

				} else if (self.state == 'pauseUntilResume') {
					self.setState('resume');
				}
			});

			$(BMO.controls.menu).on('down.parade', function () {
				Bango.event('Click', 'Quit to Main Menu', 'Game');
				
				self.quit();
			});

			$(BMO.controls.any).on('down.parade', function (e, controlEvent) {
				if (controlEvent.name == 'menu') {
					return;
				}

				if (self.state == 'start') {
					self.setState('play');
					
				} else if (self.state == 'pauseUntilResume') {
					self.setState('resume');
				}
			});
		}, // addHandlers()

		removeHandlers: function () {
			$('.container').off('.parade');

			this.$view.off('.parade');

			$(BMO.controls.menu).off('.parade');

			$(BMO.controls.any).off('.parade');
		}, // removeHandlers()

		setState: function (state) {
			this.state = state;

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
				this.prevStateAfterDelay = false;
			}

			if (this.state == 'start') {

			} else if (this.state == 'play') {
				Bango.event('Game_Start', 'Conversation', 'Game', 'Game Play');

				// So BMO's intro VO doesn't talk over first question.
				BMO.audio.stop('parade_intro');

				this.setStateDelayed('question', 1);

			} else if (this.state == 'question') {
				this.$view.find('.meter').hide();

				this.showBalloons();

				this.$view.find('.words').removeClass('answer').addClass('question').show();
				this.$view.find('.start').hide();

				this.$view.find('.talk').hide();

				BMO.face.hide();

				this.nextQuestion();

			} else if (this.state == 'answer' || this.state == 'wake') {
				if (this.micInterval) {
					clearInterval(this.micInterval);
					this.micInterval = null;

					if (window.MicLevel) {
						MicLevel.stop();
					}
				}

				this.$view.find('.talk').hide();
				this.$view.find('.meter').hide();

				this.showBalloons();

				this.$view.find('.words').removeClass('question').addClass('answer').show();

				BMO.face.hide();

				if (this.state == 'answer') {
					this.nextAnswer();
				} else {
					this.nextWake();
				}

			} else if (this.state == 'listen') {
				BMO.face.show(true);

				BMO.face.setAnim('Blink_Smirk', true);

				this.hideBalloons();

				this.$view.find('.words').hide();

				this.$view.find('.talk').show();

				if (window.MicLevel) {
					this.quietTime = 0;
					this.startTime = Date.now();
					this.lastTime = this.startTime;
					this.maxLevel = 0.15;

					// We don't want the user to quit Parade before the MicLevel.start() callback completes because then MicLevel may not be stopped correctly and the level interval may not be cancelled correctly.
					BMO.blockAll(true);

					MicLevel.start(function () {
						BMO.blockAll(false);

						this.micInterval = setInterval(function () {
							MicLevel.level(function (level) {this.checkMicLevel(level);}.use(this));
						}.use(this), 140);
					}.use(this));

				} else { // used for testing mode since we don't have a mic
					this.setStateDelayed('answer', 750);
				}

			} else if (this.state == 'react' || this.state == 'react_sleep' || this.state == 'react_wake') {
				var lastReaction;

				if (this.state == 'react') {
					lastReaction = this.answers[this.lastAnswer];

				} else if (this.state == 'react_sleep') {
					lastReaction = this.sleeps[this.lastSleep];

				} else if (this.state == 'react_wake') {
					lastReaction = this.wakes[this.lastWake];
				}

				BMO.face.show(true);

				this.hideBalloons();

				BMO.face.setAnim(lastReaction.face, true);

				this.$view.find('.words').hide();

				this.$view.find('.meter').show();

				setTimeout(function () {
					this.$meter.css('left', this.meterValue + '%');
				}.use(this), 50);

				if (this.meterValue > -15) {
					this.setStateDelayed('question', 3000);

				} else {
					// Sleeping...

					// TODO... test mode code
					if (this.testing) {
						this.setStateDelayed('question', 1500);
					}
				}

			} else if (this.state == 'pauseUntilResume') {
				this.pause();
				this.$view.find('.resume').show();

			} else if (this.state == 'resume') {
				this.$view.find('.resume').hide();
				this.unpause();
			}
		}, // setState()

		setStateDelayed: function (state, delay) {
			var self = this;

			delay = delay || this.stateDelay;

			this.prevStateAfterDelay = state;
			this.prevDelay = delay;

			this.stateTimer = setTimeout(function () {self.prevStateAfterDelay = false; self.setState(state);}, delay);
		},

		// Must shake to wake! Called by BMO.face.setAnimFromGroup()
		wake: function () {
			if (BMO.face._animName == 'Sleep') {
				BMO.audio.stop('Sleep');
				this.setState('wake');
			}
		},

		checkMicLevel: function (level) {
			var now = Date.now();

			// console.log(level);

			this.maxLevel = Math.max(level, this.maxLevel);
            if (this.maxLevel == level) {
            	// Just fixed bug 6/19 where it was quietTime instead of this.quietTime here
                this.quietTime = 0;
            }
            
            // If current level is > 25% of max level, user is talking
            if (level > this.maxLevel * 0.25) {
				this.$view.find('.talk').toggleClass('pulse');

			// Otherwise they are not talking
			} else {
				this.$view.find('.talk').removeClass('pulse');

				// If the user has set a decent max level (meaning we can be pretty sure they actually said something) and now they've gotten really quiet (level is less than 40% of max level) then speed up the wait for an answer
				this.quietTime += (now - this.lastTime) * (this.maxLevel > 0.5 && level < this.maxLevel * 0.4 ? 10 : 1);
			}

			if (this.quietTime > 3 * 1000 || now - this.startTime > 30 * 1000) {
				this.setState('answer');
			}

			this.lastTime = now;
		},

		showBalloons: function () {
			var i = this.balloons.length;
			while (i--) {
				this.balloons[i].show();
			}
		},

		hideBalloons: function () {
			var i = this.balloons.length;
			while (i--) {
				this.balloons[i].hide();
			}
		},

		nextQuestion: function () {
			if (this.lastQuestion >= 0 && this.questions[this.lastQuestion].audio) {
				BMO.audio.unload(this.questions[this.lastQuestion].audio);
			}

			this.lastQuestion++;

			if (this.lastQuestion >= this.questions.length) {
				this.questions = _.shuffle(this.questions);
				this.lastQuestion = 0;
			}

			var question = this.questions[this.lastQuestion],
				msgFn = function () {
					this.message(question, function () {
						this.setStateDelayed('listen', 100);
					}.use(this));
				}.use(this);

			if (this.questions[this.lastQuestion].audio) {
				BMO.audio.preload(this.questions[this.lastQuestion].audio, msgFn);

			} else {
				msgFn();
			}
		},

		nextAnswer: function () {
			if (this.lastAnswer >= 0 && this.answers[this.lastAnswer].audio) {
				BMO.audio.unload(this.answers[this.lastAnswer].audio);
			}

			this.lastAnswer++;

			if (this.lastAnswer >= this.answers.length) {
				this.answers = _.shuffle(this.answers);
				this.lastAnswer = 0;
			}

			var answer = this.answers[this.lastAnswer],
				msgFn = function () {
					this.message(answer, function () {
						if (answer.listen) {
							this.setStateDelayed('listen', 100);

						} else {
							this.setStateDelayed('react', 100);
						}
					}.use(this));
				}.use(this);

			this.stepMeter(answer.mood);

			if (this.meterValue == -15) {
				this.nextSleep();
				return;
			}

			if (this.answers[this.lastAnswer].audio) {
				BMO.audio.preload(this.answers[this.lastAnswer].audio, msgFn);

			} else {
				msgFn();
			}
		},

		nextSleep: function () {
			if (this.lastSleep >= 0 && this.sleeps[this.lastSleep].audio) {
				BMO.audio.unload(this.sleeps[this.lastSleep].audio);
			}

			this.lastSleep++;

			if (this.lastSleep >= this.sleeps.length) {
				this.sleeps = _.shuffle(this.sleeps);
				this.lastSleep = 0;
			}

			var sleep = this.sleeps[this.lastSleep],
				msgFn = function () {
					this.message(sleep, function () {
						this.setStateDelayed('react_sleep', 100);
					}.use(this));
				}.use(this);

			if (this.sleeps[this.lastSleep].audio) {
				BMO.audio.preload(this.sleeps[this.lastSleep].audio, msgFn);

			} else {
				msgFn();
			}
		},

		nextWake: function () {
			if (this.lastWake >= 0 && this.wakes[this.lastWake].audio) {
				BMO.audio.unload(this.wakes[this.lastWake].audio);
			}

			this.lastWake++;

			if (this.lastWake >= this.wakes.length) {
				this.wakes = _.shuffle(this.wakes);
				this.lastWake = 0;
			}

			var wake = this.wakes[this.lastWake],
				msgFn = function () {
					this.message(wake, function () {
						this.setStateDelayed('react_wake', 100);
					}.use(this));
				}.use(this);

			this.stepMeter(wake.mood);

			if (this.wakes[this.lastWake].audio) {
				BMO.audio.preload(this.wakes[this.lastWake].audio, msgFn);

			} else {
				msgFn();
			}
		},

		message: function (message, callback) {
			var $text = this.$view.find('.words p span'),
				i = -1,
				messageBits = message.msg.split(/\s*\|\s*/g),
				fn = function () {
					if (i >= 0) {
						$text.html(messageBits[i]);

					} else {
						$text.html('&nbsp;');
					}

					if (i == 0) {
						if (message.audio) {
							BMO.audio.play(message.audio);
						}
					}

					i++;

					var delay = message.timing[i] - (i > 0 ? message.timing[i - 1] : 0);

					if (i < messageBits.length) {
						this.messageTimer = setTimeout(fn, delay);
					} else {
						this.messageTimer = setTimeout(callback, delay);
					}
				}.use(this);

			$text.css('font-size', message.fontSize);

			if (this.paused) {
				return;
			}

			fn();

			// if (message.audio) {
			// 	BMO.audio.play(message.audio);
			// }
		},

		stepMeter: function (mood) {
			if (mood == 'pos') {
				this.meterValue += 5 + Math.random() * 25;

			} else if (mood == 'wake') {
				// Minimum value after wake > max value a single negative response can remove
				this.meterValue += 26 + Math.random() * 10;

			} else if (mood == 'neg') {
				this.meterValue -= 5 + Math.random() * 20;

				// 5% chance immediate sleep instead of negative response
				if (Math.random() < 0.05) {
					this.meterValue = -15;
				}
			}

			// Do nothing with mood == 'again'

			if (this.meterValue < -15) {
				this.meterValue = -15;

			} else if (this.meterValue > 95) {
				this.meterValue = 95;
			}
		},

		pause: function () {
			this.paused = true;
			BMO.Sprite.paused = true;

			BMO.controlPanel.clear(500);

			// Cancel everything:

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}

			if (this.messageTimer) {
				clearTimeout(this.messageTimer);
				this.messageTimer = null;
			}

			if (this.micInterval) {
				clearInterval(this.micInterval);
				this.micInterval = null;

				if (window.MicLevel) {
					MicLevel.stop();
				}
			}

			BMO.audio.stop('Sleep');

			if (this.lastQuestion >= 0 && this.questions[this.lastQuestion].audio) {
				BMO.audio.stop(this.questions[this.lastQuestion].audio);
			}

			if (this.lastAnswer >= 0 && this.answers[this.lastAnswer].audio) {
				BMO.audio.stop(this.answers[this.lastAnswer].audio);
			}

			if (this.lastSleep >= 0 && this.sleeps[this.lastSleep].audio) {
				BMO.audio.stop(this.sleeps[this.lastSleep].audio);
			}

			if (this.lastWake >= 0 && this.wakes[this.lastWake].audio) {
				BMO.audio.stop(this.wakes[this.lastWake].audio);
			}
		},

		unpause: function () {
			this.paused = false;
			BMO.Sprite.paused = false;

			// It is possible for pause() to be called before MicLevel.start()'s callback has fired, in which case the mic will need to be stopped now
			if (this.micInterval) {
				clearInterval(this.micInterval);
				this.micInterval = null;

				if (window.MicLevel) {
					MicLevel.stop();
				}
			}

			// Resume with new question (unless we were still on start state):

			if (this.stateWhenPaused != 'start') {
				this.setStateDelayed('question', 100);
			}
		},

		quit: function () {
			this.destroy();
			BMO.screenmenus.resume();

			Bango.event('Game_Complete', 'Conversation', 'Game', 'Game Stop During Play');
		},

		destroy: function () {
			this._super();

			// TODO: make sure preloaded sounds are deallocated

			/// TODO: what else to deallocate here?

			if (this.paused) {
				BMO.Sprite.paused = false;
			}

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
			}

			if (this.messageTimer) {
				clearTimeout(this.messageTimer);
			}

			BMO.face.paradeMode = false;

			if (this.micInterval) {
				clearInterval(this.micInterval);
				this.micInterval = null;

				if (window.MicLevel) {
					MicLevel.stop();
				}
			}

			if (window.MicLevel) {
				MicLevel.kill();
			}

			BMO.audio.stop('parade_intro');

			// In case BMO is actively snoring when we exit parade
			BMO.audio.stop('Sleep');

			if (this.lastQuestion >= 0 && this.questions[this.lastQuestion].audio) {
				BMO.audio.stop(this.questions[this.lastQuestion].audio);
				BMO.audio.unload(this.questions[this.lastQuestion].audio);
			}

			if (this.lastAnswer >= 0 && this.answers[this.lastAnswer].audio) {
				BMO.audio.stop(this.answers[this.lastAnswer].audio);
				BMO.audio.unload(this.answers[this.lastAnswer].audio);
			}

			if (this.lastSleep >= 0 && this.sleeps[this.lastSleep].audio) {
				BMO.audio.stop(this.sleeps[this.lastSleep].audio);
				BMO.audio.unload(this.sleeps[this.lastSleep].audio);
			}

			if (this.lastWake >= 0 && this.wakes[this.lastWake].audio) {
				BMO.audio.stop(this.wakes[this.lastWake].audio);
				BMO.audio.unload(this.wakes[this.lastWake].audio);
			}

			BMO.audio.unloadSet('parade');

			var i = this.balloons.length;
			while (i--) {
				this.balloons[i].destroy();
			}

			this.questions = null;
			this.answers = null;
			this.wakes = null;

			if (window.MicLevel) {
				MicLevel.setAmbient();
            }

            this.$meter = null;

			this.$view.empty();
			this.$view = null;
			BMO.parade.view = null;

			BMO.face.hide();
		} // destroy()
	}); // BMO.ParadeView

}());


/**
 * Tools
 */
/*


var n,
	nn,
	lines = [];


for (var n = 1; n <= 4; n++) {
	nn = ('0' + n).slice(-2);
	lines.push("'parade_sleep" + nn + "': {name: 'parade_sleep" + nn + "', path: 'parade/audio/Conversation_Parade_Sleep" + nn + ".mp3'},");
}

console.log(lines.join("\n"));

*/