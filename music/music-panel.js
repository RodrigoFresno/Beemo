(function () {

	"use strict";


	BMO.music.MusicPanel = BMO.Class.extend({
		buttonInfo: {
			up: {
				selector: '.mbtnup',
				down: false
			},

			down: {
				selector: '.mbtndown',
				down: false
			},

			left: {
				selector: '.mbtnleft',
				down: false
			},

			right: {
				selector: '.mbtnright',
				down: false
			},

			triangle: {
				selector: '.mbtntriangle',
				down: false
			},

			red: {
				selector: '.mbtnred',
				down: false
			},

			green: {
				selector: '.mbtngreen',
				down: false
			},

			menu: {
				selector: '.mbtnmainmenu',
				down: false
			},

			wires1: {
				selector: '.mwires1',
				down: false
			},

			wires2: {
				selector: '.mwires2',
				down: false
			},

			wires3: {
				selector: '.mwires3',
				down: false
			},

			soundbank1: {
				selector: '.msbank1',
				down: false,
				sticky: true,
				sticky_down: false,
				sticky_group: 'soundbank'
			},

			soundbank2: {
				selector: '.msbank2',
				down: false,
				sticky: true,
				sticky_down: false,
				sticky_group: 'soundbank'
			},

			soundbank3: {
				selector: '.msbank3',
				down: false,
				sticky: true,
				sticky_down: false,
				sticky_group: 'soundbank'
			},

			soundbank4: {
				selector: '.msbank4',
				down: false,
				sticky: true,
				sticky_down: false,
				sticky_group: 'soundbank'
			},

			rhythmbank1: {
				selector: '.mrbank1',
				down: false,
				sticky: true,
				sticky_down: false,
				sticky_group: 'rhythmbank'
			},

			rhythmbank2: {
				selector: '.mrbank2',
				down: false,
				sticky: true,
				sticky_down: false,
				sticky_group: 'rhythmbank'
			},

			rhythmbank3: {
				selector: '.mrbank3',
				down: false,
				sticky: true,
				sticky_down: false,
				sticky_group: 'rhythmbank'
			}
		},

		sticky_groups_active: {},

		fingers: {},

		clearAll: false,

		eventObj: {
			name: null,
			cancelled: false,
			reset: function (name) {
				this.name = name;
				this.cancelled = false;
			},

			// Use this mostly from an any key handler to stop the subsequent actual key handlers from firing
			cancel: function () {
				this.cancelled = true;
			}
		},

		// Pass in as setting
		$container: null,

		// Pass in as setting... pass in an object from a higher scope that can be used to do event listening on button events
		// Will become a dictionary of button names pointing to button dom elements
		buttonEls: null,

		init: function (settings) {
			$.extend(this, settings);

			/* v13: buttonInfo/fingers são do protótipo (compartilhados
			   entre entradas na Música): sem reset, botão nascia
			   "apertado" da visita anterior e não animava nem
			   disparava. Estado limpo a cada entrada. */
			this.fingers = {};
			this.sticky_groups_active = {};
			for (var bn in this.buttonInfo) {
				this.buttonInfo[bn].down = false;
				if (this.buttonInfo[bn].sticky) {
					this.buttonInfo[bn].sticky_down = false;
				}
			}

			this.initButtons();

			this.addHandlers();
		}, // init()

		initButtons: function () {
			var name, button, $el;

			for (name in this.buttonInfo) {
				button = this.buttonInfo[name];

				$el = $(button.selector)

				$el.attr('data-btn-name', name);

				this.buttonEls[name] = $el;
			}
		},

		// When switching from one view to another it may be important to clear out any button events, since for example you might press the red button down to trigger views to switch, but that new view might have a listener for the red button up event... but we don't want to receive the up event that's going to happen because the user pressed the red button down in the previous view
		clear: function (timeout) {
			this.clearAll = true;

			setTimeout(
				function () {this.clearAll = false;}.use(this),
				timeout
			);
		},

		addHandlers: function () {
			var self = this;

			this.$container.on('touchstart', this.downHandler.use(this));
			this.$container.on('touchmove', this.downHandler.use(this));
			this.$container.on('touchend', this.upHandler.use(this));
			/* See js/controls.js: touchcancel must release buttons. */
			this.$container.on('touchcancel', this.upHandler.use(this));
		}, // addHandlers()

		removeHandlers: function () {
			this.$container.off('touchstart');
			this.$container.off('touchmove');
			this.$container.off('touchend');
			this.$container.off('touchcancel');
		}, // removeHandlers()

		heldByOtherFinger: function (name, exceptId) {
			var id;

			for (id in this.fingers) {
				if (id != exceptId && this.fingers[id] == name) {
					return true;
				}
			}

			return false;
		},

		releaseFinger: function (identifier) {
			var name = this.fingers[identifier];

			this.fingers[identifier] = false;

			if (name && !this.heldByOtherFinger(name, identifier)) {
				this.setButton(name, false);
			}
		},

		upHandler: function (e) {
			var i;

			if (e.preventDefault) { e.preventDefault(); }

			for (i = 0; i < e.changedTouches.length; i++) {
				this.releaseFinger(e.changedTouches[i].identifier);
			}
		}, // upHandler()

		/* The four music D-pad buttons are separate 40px circles
		   with dead gaps between/around them (centre included).
		   When a touch lands in their bounding region but on no
		   button, resolve by dominant axis from the region centre,
		   like the faceplate cross in js/controls.js. */
		dpadNameAt: function (clientX, clientY) {
			var up = $('.mbtnup').get(0),
				down = $('.mbtndown').get(0),
				left = $('.mbtnleft').get(0),
				right = $('.mbtnright').get(0),
				ru, rd, rl, rr, cx, cy, dx, dy;

			if (!up || !down || !left || !right ||
					!up.getBoundingClientRect) { return null; }

			ru = up.getBoundingClientRect();
			rd = down.getBoundingClientRect();
			rl = left.getBoundingClientRect();
			rr = right.getBoundingClientRect();

			if (!ru.width || clientX < rl.left || clientX > rr.right ||
					clientY < ru.top || clientY > rd.bottom) {
				return null;
			}

			cx = (rl.left + rr.right) / 2;
			cy = (ru.top + rd.bottom) / 2;
			dx = (clientX - cx) / ((rr.right - rl.left) / 2);
			dy = (clientY - cy) / ((rd.bottom - ru.top) / 2);

			if (Math.abs(dx) > 0.85 && Math.abs(dy) > 0.85) {
				return null;
			}

			if (Math.abs(dx) >= Math.abs(dy)) {
				return dx < 0 ? 'left' : 'right';
			}

			return dy < 0 ? 'up' : 'down';
		},

		downHandler: function (e) {
			var i, targetEl, $target, touch, name, $parents, clientX, clientY;

			if (e.preventDefault) { e.preventDefault(); }

			for (i = 0; i < e.changedTouches.length; i++) {
				touch = e.changedTouches[i];

				/* elementFromPoint: client coords, not page coords. */
				clientX = (touch.clientX != null) ? touch.clientX : touch.pageX;
				clientY = (touch.clientY != null) ? touch.clientY : touch.pageY;

				/* v15: touchmove sem freio fazia elementFromPoint +
				   zepto + 4 getBoundingClientRect a cada movimento do
				   dedo arrastando nos pads -- travava tocando. So
				   reprocessa se o dedo andou >8px (trocar de pad
				   continua imediato). */
				if (e.type === 'touchmove' && this._touchPos &&
						this._touchPos[touch.identifier]) {
					var lp = this._touchPos[touch.identifier];
					if (Math.abs(clientX - lp.x) < 8 &&
							Math.abs(clientY - lp.y) < 8) {
						continue;
					}
				}
				if (!this._touchPos) { this._touchPos = {}; }
				this._touchPos[touch.identifier] = { x: clientX, y: clientY };

				targetEl = document.elementFromPoint(clientX, clientY);

				$target = $(targetEl);

				name = $target.attr('data-btn-name');

				if (!name) {
					$parents = $target.parents('.btn');

					if ($parents.length) {
						name = $parents.attr('data-btn-name');
					}
				}

				if (!name) {
					name = this.dpadNameAt(clientX, clientY);
				}

				if (this.fingers[touch.identifier] != name) {
					this.releaseFinger(touch.identifier);
				}

				if (name) {
					this.fingers[touch.identifier] = name;

					this.setButton(name, true);
				}
			}
		}, // downHandler()

		setButton: function (name, down) {
			if (this.buttonInfo[name].down != down) {
				/* v13/v15: animação de apertado antes dos handlers
				   (nota/loop), com mínimo visível em toque rápido, em
				   TODOS os pads da plaquinha (bancos sticky também:
				   classe .pressed separada do .down do banco ligado). */
				this.paintButton(name, down);
				// Detect that down was cancelled
				var cancelUp = (this.eventObj.cancelled && this.eventObj.name == name && !down);

				this.eventObj.reset(name);

				if (!this.clearAll) {
					$(this.buttonEls.any).trigger(down ? 'down' : 'up', this.eventObj);

					if (!cancelUp && !this.eventObj.cancelled) {
						$(this.buttonEls[name]).trigger(down ? 'down' : 'up', this.eventObj);
					}
				}

				this.buttonInfo[name].down = down;

				if (this.buttonInfo[name].parent) {
					var classes = $(this.buttonInfo[name].parent).attr('class');

					classes = classes.replace(/\s?child_[^\s]+\s?/, ' ').replace(/\s?down\s?/, ' ');
					if (down) {
						classes += ' down';
						classes += ' child_' + name;
					}
					
					classes = classes.split(/\s+/).join(' ');

					$(this.buttonInfo[name].parent).attr('class', classes);

				} else {
					if (this.buttonInfo[name].sticky && down) {
						this.setStickyButton(name, !this.buttonInfo[name].sticky_down);
					}
				}
			}
		}, // setButton()

		paintButton: function (name, down) {
			var btn = this.buttonInfo[name], self = this;
			var paint = function (on) {
				self.buttonEls[name].toggleClass('pressed', on);
				if (!btn.sticky) {
					self.buttonEls[name].toggleClass('down', on);
				}
			};
			if (down) {
				btn._downAt = Date.now();
				if (btn._paintTimer) {
					clearTimeout(btn._paintTimer);
					btn._paintTimer = null;
				}
				paint(true);
			} else if (btn._downAt && Date.now() - btn._downAt < 110) {
				btn._paintTimer = setTimeout(function () {
					btn._paintTimer = null;
					if (!self.buttonInfo[name].down) { paint(false); }
				}, 110 - (Date.now() - btn._downAt));
			} else {
				paint(false);
			}
		},

		setStickyButton: function (name, sticky_down) {
			var sticky_group,
				last_sticky_group_button,
				// Detect that down was cancelled
				cancelUp = (this.eventObj.cancelled && this.eventObj.name == name && !down);

			this.buttonInfo[name].sticky_down = sticky_down;

			this.eventObj.reset(name);
		
			if (!this.clearAll && !cancelUp && !this.eventObj.cancelled) {
				$(this.buttonEls[name]).trigger(this.buttonInfo[name].sticky_down ? 'sticky_down' : 'sticky_up', this.eventObj);
			}

			this.buttonEls[name].toggleClass('down', this.buttonInfo[name].sticky_down);

			if (this.buttonInfo[name].sticky_down && this.buttonInfo[name].sticky_group) {
				sticky_group = this.buttonInfo[name].sticky_group;
				last_sticky_group_button = this.sticky_groups_active[sticky_group];
				
				if (last_sticky_group_button && last_sticky_group_button != name) {
					this.setStickyButton(last_sticky_group_button, false);
				}

				this.sticky_groups_active[sticky_group] = name;
			}
		},

		destroy: function () {
			this.removeHandlers();

			// TODO: what else to destroy?

			this.$container = null;
			this.buttonEls = null;
		}
	}); // BMO.music.MusicPanel

}());