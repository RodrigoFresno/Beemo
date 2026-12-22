(function () {

	"use strict";


	// For custom events.  Note that zepto only does events on DOM nodes.
	BMO.controls = {
		any: $('<div></div>')
	};


	BMO.ControlPanel = BMO.Class.extend({
		buttons: {
			up: {
				selector: '.btnup',
				parent: '.btnarrows',
				down: false
			},

			down: {
				selector: '.btndown',
				parent: '.btnarrows',
				down: false
			},

			left: {
				selector: '.btnleft',
				parent: '.btnarrows',
				down: false
			},

			right: {
				selector: '.btnright',
				parent: '.btnarrows',
				down: false
			},

			triangle: {
				selector: '.btntriangle',
				down: false
			},

			red: {
				selector: '.btnred',
				down: false
			},

			green: {
				selector: '.btngreen',
				down: false
			},

			menu: {
				selector: '.btnmainmenu',
				down: false
			}
		},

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

		init: function () {
			this.fingers = {};
			for (var bn in this.buttons) { this.buttons[bn].down = false; }
			this.initButtons();

			this.addHandlers();
		}, // init()

		initButtons: function () {
			var name, button, $el;

			for (name in this.buttons) {
				button = this.buttons[name];

				$el = $(button.selector)

				$el.attr('data-btn-name', name);

				BMO.controls[name] = $el;

				/*
				if (BMO.controls.any) {
					BMO.controls.any = BMO.controls.any.add($el);

				} else {
					BMO.controls.any = $el;
				}
				*/
			}
		},

		// When switching from one view to another it may be important to clear out any button events, since for example you might press the red button down to trigger views to switch, but that new view might have a listener for the red button up event... but we don't want to receive the up event that's going to happen because the user pressed the red button down in the previous view
		// Hrm... but I think this actually only clears unfired events... ie it won't clear a DOWN event but it would clear the following UP event
		clear: function (timeout) {
			this.clearAll = true;

			setTimeout(
				function () {this.clearAll = false;}.use(this),
				timeout
			);
		},

		addHandlers: function () {
			var self = this;

			$('.controls').on('touchstart', this.downHandler.use(this));
			$('.controls').on('touchmove', this.downHandler.use(this));
			$('.controls').on('touchend', this.upHandler.use(this));
			/* touchcancel (call, gesture takeover, finger leaving the
			   window) must release the button exactly like touchend;
			   without it a button could stay logically "down" forever
			   and the next real press was swallowed. */
			$('.controls').on('touchcancel', this.upHandler.use(this));

			$('.controls').get(0).addEventListener('gesturestart', function (e) {e.preventDefault();}, false);
		},

		/* True while some other finger still holds this button, so
		   lifting one of two fingers on the same button does not
		   release it (the original boolean state did). */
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

			/* No ghost click / scroll / zoom from a physical button. */
			if (e.preventDefault) { e.preventDefault(); }

			for (i = 0; i < e.changedTouches.length; i++) {
				this.releaseFinger(e.changedTouches[i].identifier);
			}
		},

		/* D-pad direction from geometry, not from which invisible
		   span happens to be on top. The original four spans left a
		   dead diamond in the drawn centre of the cross and let
		   left/right steal the overlaps; here the whole padded
		   cross box is tiled by dominant axis (diagonals split at
		   45 degrees, centre included) except the far corners,
		   which are not drawn and stay dead. Ratios come from the
		   scaled rect, so this is exact at any fullscreen scale. */
		arrowsNameAt: function (clientX, clientY) {
			var el = $('.btnarrows').get(0),
				r, dx, dy;

			if (!el || !el.getBoundingClientRect) { return null; }

			/* v14: rect em cache por 1s — getBoundingClientRect a
			   cada touchmove forçava layout no meio do arrasto. */
			var now = Date.now();
			if (this._arrowsRect && now - this._arrowsRectAt < 1000) {
				r = this._arrowsRect;
			} else {
				r = el.getBoundingClientRect();
				this._arrowsRect = r;
				this._arrowsRectAt = now;
			}

			if (!r.width || !r.height ||
					clientX < r.left || clientX > r.right ||
					clientY < r.top || clientY > r.bottom) {
				return null;
			}

			dx = ((clientX - r.left) / r.width) * 2 - 1;
			dy = ((clientY - r.top) / r.height) * 2 - 1;

			if (Math.abs(dx) > 0.8 && Math.abs(dy) > 0.8) {
				return null; /* undrawn corner */
			}

			if (Math.abs(dx) >= Math.abs(dy)) {
				return dx < 0 ? 'left' : 'right';
			}

			return dy < 0 ? 'up' : 'down';
		},

		downHandler: function (e) {
			var i, targetEl, $target, touch, name, $parents, clientX, clientY;

			/* v14: touchmove dispara dezenas de vezes por arrasto e
			   cada um fazia elementFromPoint + zepto. Só reprocessa
			   quando o dedo andou de verdade (>8px) ou é touchstart. */
			if (e.type === 'touchmove' && e.changedTouches.length === 1) {
				var t0 = e.changedTouches[0],
					lx = (t0.clientX != null) ? t0.clientX : t0.pageX,
					ly = (t0.clientY != null) ? t0.clientY : t0.pageY;
				if (this._lastMove &&
						Math.abs(lx - this._lastMove.x) < 8 &&
						Math.abs(ly - this._lastMove.y) < 8) {
					if (e.preventDefault) { e.preventDefault(); }
					return;
				}
				this._lastMove = { x: lx, y: ly };
			} else if (e.type === 'touchstart') {
				this._lastMove = null;
				this._arrowsRect = null;
			}

			/* Respond on touch down, and never let the browser turn
			   it into a scroll/zoom/ghost click. */
			if (e.preventDefault) { e.preventDefault(); }

			for (i = 0; i < e.changedTouches.length; i++) {
				touch = e.changedTouches[i];

				/* elementFromPoint takes viewport (client) coords.
				   The original pageX/pageY are offset by any scroll /
				   visual-viewport shift (Safari toolbar, standalone),
				   which shifted every hit test off the drawn button. */
				clientX = (touch.clientX != null) ? touch.clientX : touch.pageX;
				clientY = (touch.clientY != null) ? touch.clientY : touch.pageY;

				targetEl = document.elementFromPoint(clientX, clientY);

				$target = $(targetEl);

				name = $target.attr('data-btn-name');

				if (!name) {
					$parents = $target.parents('.btn');

					if ($parents.length) {
						name = $parents.attr('data-btn-name');
					}
				}

				/* Anywhere on the drawn/padded cross (including its
				   centre and the sprite span itself, which carries no
				   data-btn-name) resolves geometrically. */
				if (!name || name == 'up' || name == 'down' ||
						name == 'left' || name == 'right') {
					name = this.arrowsNameAt(clientX, clientY) || name;
				}

				if (this.fingers[touch.identifier] != name) {
					this.releaseFinger(touch.identifier);
				}

				if (name) {
					this.fingers[touch.identifier] = name;

					this.setButton(name, true);
				}
			}
		},

		setButton: function (name, down) {
			if (this.buttons[name].down != down) {
				/* v13: animação de apertado PRIMEIRO, antes de clique
				   e handlers da ação — handler pesado (troca de
				   módulo, áudio) atrasava o paint e o botão parecia
				   não apertar. Toque rápido mantém o .down por
				   ~110ms para a animação ser vista. */
				this.paintButton(name, down);
				if (down && window.BeemoWeb && window.BeemoWeb.physicalClick) {
					window.BeemoWeb.physicalClick(name);
				}
				// Detect that down was cancelled
				var special = '',
					cancelUp = (this.eventObj.cancelled && this.eventObj.name == name && !down);

				this.eventObj.reset(name);

				if (!this.clearAll) {
					if (BMO.pausedForAlarm) {
						special = 'Paused';
					}

					$(BMO.controls.any).trigger((down ? 'down' : 'up') + special, this.eventObj);

					if (!cancelUp && !this.eventObj.cancelled) {
						$(BMO.controls[name]).trigger((down ? 'down' : 'up') + special, this.eventObj);
					}
				}

				this.buttons[name].down = down;
			}
		},

		paintButton: function (name, down) {
			var btn = this.buttons[name];
			if (down) {
				btn._downAt = Date.now();
				if (btn._paintTimer) {
					clearTimeout(btn._paintTimer);
					btn._paintTimer = null;
				}
			} else if (btn._downAt && Date.now() - btn._downAt < 110) {
				var self = this;
				btn._paintTimer = setTimeout(function () {
					btn._paintTimer = null;
					if (!self.buttons[name].down) {
						self.applyButtonClass(name, false);
					}
				}, 110 - (Date.now() - btn._downAt));
				return;
			}
			this.applyButtonClass(name, down);
		},

		applyButtonClass: function (name, down) {
			if (this.buttons[name].parent) {
				var classes = $(this.buttons[name].parent).attr('class');
				classes = classes.replace(/\s?child_[^\s]+\s?/, ' ').replace(/\s?down\s?/, ' ');
				if (down) {
					classes += ' down';
					classes += ' child_' + name;
				}
				classes = classes.split(/\s+/).join(' ');
				$(this.buttons[name].parent).attr('class', classes);
			} else {
				BMO.controls[name].toggleClass('down', down);
			}
		}
	}); // BMO.ControlPanel

}());