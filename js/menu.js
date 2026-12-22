(function () {

	"use strict";


	BMO.MenuView = BMO.View.extend({
		menus: {},

		activemenu: null,

		menuName: false,

		leftIsBack: false,///true, // Using Triangle now for back

		level: 0,

		$menuparent: null,

		menuStack: [],

		init: function (settings) {
			this._super(settings);

			if (!this.menuName) {
				throw "Each MenuView needs a unique menuName!";
			}

			if (!this.menus.top) {
				throw "Each MenuView needs a top menu.";
			}
		},

		addDOM: function () {
			this._super();

			if (this.$view.hasClass('menuparent')) {
				this.$menuparent = this.$view;

			} else {
				this.$menuparent = this.$view.find('.menuparent');
			}

			// Sometimes needs to use this.$menuparent, such as AlarmsView subclass of MenuView
			this.createMenus();
		},

		createMenus: function () {
		},

		addHandlers: function () {
			var self = this;

			this._super();

			$(BMO.controls.left).on('down.' + this.menuName, function (e, btnEvent) {
				if (!self.leftIsBack) {
					return;
				}

				if (self.shown && self.level > 0) {
					btnEvent.cancel();
					self.subhide();
				}
			});

			$(BMO.controls.triangle).on('down.' + this.menuName, function (e, btnEvent) {
				if (self.shown && self.level > 0) {
					btnEvent.cancel();
					self.subhide();
				}
			});

			$(BMO.controls.up).on('down.' + this.menuName, function () {
				if (self.shown) {
					self.activemenu.up();
				}
			});

			$(BMO.controls.down).on('down.' + this.menuName, function () {
				if (self.shown) {
					self.activemenu.down();
				}
			});

			$(BMO.controls.red).on('down.' + this.menuName, function () {
				if (self.shown) {
					self.activemenu.select();
				}
			});
		},

		removeHandlers: function () {
			this._super();

			$(BMO.controls.left).off('.' + this.menuName);
			$(BMO.controls.triangle).off('.' + this.menuName);
			$(BMO.controls.up).off('.' + this.menuName);
			$(BMO.controls.down).off('.' + this.menuName);
			$(BMO.controls.red).off('.' + this.menuName);
		},

		subshow: function (menu) {
			// This is important... otherwise if you tap a menu list item fast enough you can potentially trigger a duplicate subshow
			if (this.activemenu == this.menus[menu]) {
				return;
			}

			this.$view.find('.submenu').not(this.activemenu.$menu).addClass('hide');

			this.menuStack.push(this.activemenu);

			this.activemenu = this.menus[menu];
			this.activemenu.setActive(0, true);

			this.activemenu.showAsSub();

			this.level++;
			this.setLevel(this.level);
		},

		subhide: function () {
			// Similar to issue with subshow... tap fast enough and you can double trigger a back/subhide
			if (this.activemenu == this.menus.top) {
				return;
			}

			this.activemenu = this.menuStack.pop();
			this.activemenu.$menu.removeClass('hide');

			BMO.audio.play('uicancel');
			
			this.level--;
			if (this.level < 0) {
				console.log('duplicate subhide call detected');
				this.level = 0;
			}
			this.setLevel(this.level);
		},

		setLevel: function (level) {
			this.level = level;
			this.$menuparent.css('left', (-this.level * 100) + '%');
		},

		gotoTop: function () {
			this.activemenu = this.menus['top'];
			this.menuStack.length = 0;

			this.$menuparent.removeClass('animated');
			this.setLevel(0);
			setTimeout(function () {
				this.$menuparent.addClass('animated');
			}.use(this), 1);
		},

		show: function () {
			this.activemenu = this.menus['top'];
			this.activemenu.setActive(0);
			this.activemenu.show();

			this._super();
		}, // show()

		destroy: function () {
			var k;
			for (k in this.menus) {
				if (this.menus[k]) {
					this.menus[k].destroy();
					this.menus[k] = null;
				}
			}

			this.setLevel(0);
			this.$menuparent = null;

			this.menuStack = null;

			this._super();
		}
	}); // BMO.MenuView



	/**
	 * BMO.Menu
	 */
	BMO.Menu = BMO.Class.extend({
		$menu: null,

		$list: null,

		$items: null,

		count: null,

		_current: false,

		shown: false,

		selectViews: null,

		options: {
			activateCallback: null,

			showAsSubCallback: null,

			silentConfirm: false,

			scroll: false,
			$scrollbar: null,
			scrollOffset: 0,
			scrollDeltaHeight: null,
			scrollRows: 0,

			// Skip one row by its index number
			skipRowNumbered: false
		},

		init: function (parent, $menu, selectViews, options) {
			this.parent = parent;

			this.$menu = $($menu);

			this.$list = this.$menu.children('ul');

			this.refresh();

			this.options = $.extend({}, this.options, options);

			if (this.options.scroll && this.options.scrollDeltaHeight === null) {
				this.options.scrollDeltaHeight = parseInt(this.$items.first().height(), 10);
			}

			this.setActive(0);

			this.selectViews = selectViews;

			this.addHandlers();
		}, // init()

		/* Row under a touch point, or -1. elementFromPoint needs
		   client (viewport) coords -- pageX/pageY are shifted by any
		   scroll/visual-viewport offset. The hit element is often a
		   child of the row (span.opt_val in Alarms, span.taprow,
		   div.bitmap, the Okay! span): the original code only
		   accepted the <li> itself (plus span.taprow), so tapping
		   the middle of those rows silently did nothing. Walk up
		   to the row, but only within this menu's own list. */
		rowIndexAt: function (touchPt) {
			var clientX, clientY, el;

			if (!touchPt) { return -1; }

			clientX = (touchPt.clientX != null) ? touchPt.clientX : touchPt.pageX;
			clientY = (touchPt.clientY != null) ? touchPt.clientY : touchPt.pageY;

			el = document.elementFromPoint(clientX, clientY);

			while (el && el !== this.$list.get(0)) {
				/* Alarms option arrows act on touchstart themselves;
				   lifting on one must not also select the row. */
				if (el.className && /(^|\s)(prev_opt|next_opt)(\s|$)/.test(el.className)) {
					return -1;
				}
				if (el.tagName && el.tagName.toLowerCase() == 'li') {
					return this.$items.index(el);
				}
				el = el.parentNode;
			}

			return -1;
		},

		addHandlers: function () {
			var self = this;

			this.$list.on('touchstart.menu', 'li', function () {
				self.userSetActive(self.$items.index(this));
			});

			this.$list.on('touchmove.menu', function (e) {
				var i = self.rowIndexAt(e.changedTouches && e.changedTouches[0]);

				if (i >= 0) {
					self.userSetActive(i);
				}
			});

			this.$list.on('touchend.menu', function (e) {
				var i = self.rowIndexAt(e.changedTouches && e.changedTouches[0]),
					$item;

				if (i < 0) { return; }

				$item = self.$items.eq(i);

				/* Spacer/decorative rows carry no action: never
				   "select" them (and never leave them highlighted
				   as if a press had landed). */
				if (!$item.attr('data-type')) { return; }

				/* Select the row the finger actually lifted on,
				   even if touchmove never updated the highlight. */
				self.setActive(i);
				self.select();
			});

			if (this.options.scroll && this.options.$scrollbar) {
				this.scrollTouchHandlers();
			}
		}, // addHandlers

		removeHandlers: function () {
			this.$list.off('.menu');

			if (this.options.scroll && this.options.$scrollbar) {
				this.options.$scrollbar.off('.menu');
			}
		},

		refresh: function () {
			this.$items = this.$list.children('li');

			this.count = this.$items.length;
		},

		userSetActive: function (i, forceCallback) {
			if (this._current !== i) {
				BMO.audio.play('uiselect');
			}
			
			this.setActive(i, forceCallback);
		},

		setActive: function (i, forceCallback) {
			var $item = this.$items.eq(i);

			if (this._current !== i) {
				if (this._current !== false) {
					this.$items.eq(this._current).removeClass('active');
				}

				$item.addClass('active');

				this._current = i;

				if (this.options.scroll) {
					this.calcScrollOffset();
				}

				forceCallback = true;
			}

			if (this._current !== i || forceCallback) {
				if (this.options.activateCallback) {
					this.options.activateCallback($item);
				}
			}
		},

		scrollTouchHandlers: function () {
			var self = this,
				startY,
				startOffset;

			this.options.$scrollbar.on('touchstart.menu', function (e) {
				startY = e.changedTouches[0].pageY;
				startOffset = self.options.scrollOffset;
			});

			this.options.$scrollbar.on('touchmove.menu', function (e) {
				var offset = startOffset + Math.round(((e.changedTouches[0].pageY - startY) / ((window.BeemoWeb && window.BeemoWeb.scale) || 1)) / self.options.scrollDeltaHeight);

				if (offset != self.options.scrollOffset && offset >= 0 && offset <= self.count - self.options.scrollRows) {
					self.adjustScroll(offset);

					if (self._current < offset) {
						self.setActive(offset);

					} else if (self._current >= offset + self.options.scrollRows) {
						self.setActive(offset + self.options.scrollRows - 1);
					}
				}
			});
		},

		calcScrollOffset: function () {
			if (this._current == 0) {
				this.adjustScroll(0);

			} else if (this._current >= this.options.scrollOffset + this.options.scrollRows) {
				this.options.scrollOffset = this._current - this.options.scrollRows + 1;
				this.adjustScroll(this.options.scrollOffset);

			} else if (this._current < this.options.scrollOffset) {
				this.options.scrollOffset--;
				this.adjustScroll(this.options.scrollOffset);
			}
		},

		adjustScroll: function (offset) {
			this.options.scrollOffset = offset;
			this.$list.css('top', (-this.options.scrollOffset * this.options.scrollDeltaHeight) + 'px');
			if (this.options.$scrollbar) {
				this.options.$scrollbar.find('.handle').css('top', (55 * (this.options.scrollOffset / (this.count - this.options.scrollRows))) + '%');
			}
		},

		select: function () {
			var $item = this.$items.eq(this._current),
				type = $item.attr('data-type'),
				value = $item.attr('data-value');

			if (type == 'sub') {
				if (value) {
					this.parent.subshow(value);

				// // TODO: this is testing code
				// } else if (this.$items.eq(this._current).hasClass('locked')) {
				// 	///this.parent.subshow('upgrade');
				// 	this.parent.subshow('coming_soon');///

				} else {
					this.parent.subshow('generic');
				}

				if (!this.options.silentConfirm) {
					BMO.audio.play('uiconfirm');
				}

			} else if (type == 'view') {
				this.selectViews(value);

				if (!this.options.silentConfirm) {
					BMO.audio.play('uiconfirm');
				}

			} else if (type == 'back') {
				this.parent.subhide();

			} else if (type == 'opts' && this.options.optsClicked) {
				this.options.optsClicked();

				if (!this.options.silentConfirm) {
					BMO.audio.play('uiconfirm');
				}
			}
		},

		up: function () {
			var up = this._current - 1;
			
			if (this.options.skipRowNumbered === up) {
				up = this._current - 2;
			}

			if (up < 0) {
				up += this.count;
			}

			this.userSetActive(up);
		},

		down: function () {
			var down = (this._current + 1) % this.count;

			if (this.options.skipRowNumbered === down) {
				down = (this._current + 2) % this.count;
			}

			this.userSetActive(down);
		},

		hide: function () {
			this.$menu.addClass('hide');
			this.shown = false;
		}, // hide()

		show: function () {
			this.$menu.removeClass('hide');
			this.shown = true;
		}, // show()

		// showAsSub is called from a MenuView's subshow method
		showAsSub: function () {
			this.$menu.removeClass('hide');

			if (this.options.showAsSubCallback) {
				this.options.showAsSubCallback();
			}
		},

		destroy: function () {
			this.removeHandlers();

			this.$menu = null;
			this.$list = null;
			this.$items = null;
		} // destroy()
	}); // BMO.Menu

}());