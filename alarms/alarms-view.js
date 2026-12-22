(function () {

	"use strict";


	BMO.alarms = {
		view: null,

		// These values are unserialized from localStroage at app launch
		nextGUID: false, // Next Alarm object GUID
		nextLNID: false, // Next local notification ID
		objs: {}, // Alarm objects by guid
		LNIDsToGUIDs: {}, // Alarm object guids by location notification id
		
		
		// I should be able to store the notification id and the date serialized in localStorage, and then I can unserialize the date by feeding the string version to the Date constructor... and then I think by doing that and comparing it to a new Date() I can figure out which notifications have gone off since the app last ran.
		// Of course the issue with that is then I'll bring up any alarms that the user got the notification but chose to ignore the alarm... maybe I should only bring up the alarm display inside BMO if the alarm is only like 15 minutes old or less.
		// Actually doesn't really make sense to show old unhandled alarms because the user would have seen the iOS local notification



		// Local Notification received while app is in background (app is running but user is doing something else / in some other app) and now the user has chosen to return to BMO from the notification, and that's when this callback fires.
		// User will have heard the notification audio clip and seen the notification message pop up
		// NEITHER of these fire if the app isn't running at all, but you do come back into the app.
		// NEITHER of these fire if the user ignores or cancels the notification
		bgNotification: function (lnid) {
			///TODO
			console.log('received bgNotification ' + lnid);///
			console.log('alarm message: ' + BMO.alarms.objs[BMO.alarms.LNIDsToGUIDs[lnid]].name);///

			BMO.activeAlarm.requestAlarm(lnid);
		},

		// Local Notification received while in app
		// Sound does NOT auto-play in this case and a notification message is NOT auto-displayed.
		// This should be the ONLY time we play the sound ourselves? (I guess it isn't the end of the world to play the audio clip again if the user comes back into the app when it is backgrounded...)
		fgNotification: function (lnid) {
			///TODO
			console.log('received fgNotification ' + lnid);///
			console.log('alarm message: ' + BMO.alarms.objs[BMO.alarms.LNIDsToGUIDs[lnid]].name);///

			BMO.activeAlarm.requestAlarm(lnid);
		}
	};



	/**
	 * BMO.AlarmsView
	 */
	BMO.AlarmsView = BMO.MenuView.extend({
		menuName: 'alarmsmenu',

		// So we don't call show() until after the menus are created
		shown: false,

		state: 'list',

		stateTimer: null,
		stateDelay: 3000,

		carousel: null,

		leftIsBack: false,

		$nameInput: null,

		alarmObj: null,

		mode: 'new', // 'new' or 'edit'

		$activeLi: null,
		activeOpts: null,
		activeOptsIndex: null,
		activeOptsName: null,

		timeTimer: null,

		subTimer: null,

		lastAudio: null,

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.screengame.alarms');

			this._super(settings);

			this.show();

			BMO.alarms.view = this;

			BMO.blockAll(true, 100);
			BMO.audio.preloadSet('alarms', function () {
				BMO.blockAll(false, 101);

				BMO.audio.play('alarms_intro');
			});

			///TODO... testing
			// setTimeout(function () {this.selectAlarm('*new');}.use(this), 200);
			// setTimeout(function () {this.subshow('alarm_name');}.use(this), 201);
			// setTimeout(function () {this.subshow('alarm_settings');}.use(this), 202);
		}, // init()

		addDOM: function () {
			var html = ''
				+ '<div class="gamecontainer menuparent animated">'
					+ '<div class="menu list">'
						+ '<p>Loading . . .</p>'
						+ '<ul>'
						+ '</ul>'
						+ '<div class="scrollbar"><span class="handle"></span></div>'
						+ '<p class="web-note">Web alarms only ring while Beemo stays open.</p>'
					+ '</div>' // .menu.list
					+ '<div class="menu submenu alarm_type hide" data-level="1">'
						+ '<div class="carousel">'
							+ '<ul class="mover">'
								+ '<li class="adventure_time" data-kind="adventure_time"></li>'
								+ '<li class="bus_time" data-kind="bus_time"></li>'
								+ '<li class="class_time" data-kind="class_time"></li>'
								+ '<li class="lesson_time" data-kind="lesson_time"></li>'
								+ '<li class="lunch_time" data-kind="lunch_time"></li>'
								+ '<li class="practice_time" data-kind="practice_time"></li>'
								+ '<li class="snack_time" data-kind="snack_time"></li>'
								+ '<li class="wake_time" data-kind="wake_time"></li>'
								// + '<li class="custom_time" data-kind="custom_time"></li>'
								+ '<li class="bmo" data-kind="bmo"></li>'
								+ '<li class="finn" data-kind="finn"></li>'
								+ '<li class="jake" data-kind="jake"></li>'
								+ '<li class="iceking" data-kind="iceking"></li>'
								+ '<li class="lsp" data-kind="lsp"></li>'
								+ '<li class="bubblegum" data-kind="bubblegum"></li>'
							+ '</ul>'
						+ '</div>' // .carousel
						+ '<span class="prev"></span>'
						+ '<span class="next"></span>'
						+ '<ul>'
							+ '<li class="ok_type" data-type="sub" data-value="ok_type" data-default="Select Image">Select Image</li>'
							+ '<li data-type="back">Back</li>'
						+ '</ul>'
					+ '</div>' // .menu.alarm_type
					+ '<div class="menu submenu alarm_name hide" data-level="2">'
						+ '<h3>Alarm Name:</h3>'
						+ '<form>'
							+ '<p class="input"><input class="name_input" type="text" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" maxlength="14" size="16" /></p>'
							+ '<input type="submit" value="foo" class="hide" />'
						+ '</form>'
						+ '<ul>'
							+ '<li class="ok_name" data-type="sub" data-value="ok_name" data-default="Continue">Continue</li>'
							+ '<li data-type="back">Back</li>'
						+ '</ul>'
					+ '</div>' // .menu.alarm_name
					+ '<div class="menu submenu alarm_settings hide" data-level="3">'
						+ '<h3>Alarm</h3>'
						+ '<ul>'
							+ '<li class="has_opts" data-type="opts" data-opts="time" data-opts-name="time"><span class="alarm_time opt_val">12:00</span><span class="prev_opt"></span><span class="next_opt"></span></li>'
							+ '<li class="has_opts" data-type="opts" data-opts="am,pm" data-opts-name="ampm"><span class="alarm_ampm opt_val">am</span><span class="prev_opt"></span><span class="next_opt"></span></li>'
							+ '<li class="has_opts" data-type="opts" data-opts="once,daily,mon-fri,weekends,mondays,tuesdays,wednesdays,thursdays,fridays,saturdays,sundays" data-opts-name="repeat"><span class="alarm_repeat opt_val">once</span><span class="prev_opt"></span><span class="next_opt"></span></li>'

							+ '<li class="after_opts ok_settings" data-type="sub" data-value="ok_settings" data-default="Save!">Save!</li>'
							+ '<li data-type="back">Back</li>'
						+ '</ul>'
					+ '</div>' // .menu.alarm_settings
					+ '<div class="menu submenu alarm_review hide" data-level="1">'
						+ '<h3>Alarm</h3>'
						+ '<h4>12:00pm Saturdays</h4>'
						+ '<ul>'
							+ '<li class="has_opts" data-type="opts" data-opts="on,off" data-opts-name="onoff"><span class="alarm_onoff opt_val taprow">on</span><span class="prev_opt"></span><span class="next_opt"></span></li>'

							+ '<li class="after_opts" data-type="sub" data-value="alarm_edit">Edit</li>'
							+ '<li data-type="sub" data-value="alarm_confirm_delete">Delete</li>'
							+ '<li data-type="sub" data-value="ok_update">Save!</li>'
						+ '</ul>'
					+ '</div>' // .menu.alarm_review
					+ '<div class="menu submenu alarm_edit hide" data-level="2">'
						+ '<h3>Alarm</h3>'
						+ '<h4>12:00pm Saturdays</h4>'
						+ '<ul>'
							+ '<li data-type="sub" data-value="alarm_type">Edit Image</li>'
							+ '<li data-type="sub" data-value="alarm_name">Edit Name</li>'
							+ '<li data-type="sub" data-value="alarm_settings">Edit Time</li>'
							+ '<li data-type="back">Back</li>'
						+ '</ul>'
					+ '</div>' // .menu.alarm_edit
					+ '<div class="menu submenu alarm_confirm_delete hide" data-level="2">'
						+ '<h3>Delete this alarm?</h3>'
						+ '<ul>'
							+ '<li class="centerli" data-type="back">No, Cancel</li>'
							+ '<li class="centerli" data-type="sub" data-value="delete">Yes, Delete</li>'
							+ '<li class="after_opts" data-type="back">Back</li>'
						+ '</ul>'
					+ '</div>' // .menu.alarm_confirm_delete
				+ '</div>';

			this.$view.html(html);

			this.$nameInput = this.$view.find('.name_input');

			this.carousel = new JiantCarousel(
                this.$view.find('.carousel'),
                {
                    marcopolo: true,
                    // peekSpeed: 1.5,
                    // $prevnext: _self.$container.find('ul.buttons'),
                    forceLegacyPositioning: true,
                    afterChangeCallback: this.playTypeClip.use(this)
                }
            );

            this._super();
		}, // addDOM()

		playTypeClip: function () {
			if (this.activemenu != this.menus.alarm_type) {
				return;
			}

			var kind = this.carousel.activeMover.$mover.find('li.current').attr('data-kind'),
				clip;

			if (kind) {
				clip = BMO.Alarm.sounds[kind];

				if (clip) {
					this.lastAudio = clip;
					BMO.audio.play(this.lastAudio);
				}
			}
		},

		createMenus: function () {
			// Will be overwritten
			this.menus.top = new BMO.Menu(this, this.$view.find('.list'), function () {});

			this.populateList();
			
			this.menus.alarm_type = new BMO.Menu(this, this.$view.find('.alarm_type'), function () {});
			this.menus.alarm_name = new BMO.Menu(this, this.$view.find('.alarm_name'), function () {});
			this.menus.alarm_settings = new BMO.Menu(this, this.$view.find('.alarm_settings'), function () {}, {activateCallback: this.activeRowOpts.use(this)});
			this.menus.alarm_review = new BMO.Menu(this, this.$view.find('.alarm_review'), function () {}, {activateCallback: this.activeRowOpts.use(this), optsClicked: function () {this.nextOpt();}.use(this)});
			this.menus.alarm_confirm_delete = new BMO.Menu(this, this.$view.find('.alarm_confirm_delete'), function () {});
			this.menus.alarm_edit = new BMO.Menu(this, this.$view.find('.alarm_edit'), function () {});
		},

		addHandlers: function () {
			var self = this;

			BMO.controlPanel.clear(150);

			this._super();

			$('.container').on('pauseForAlarm.alarms', function () {
				// Blur the keyboard if an alarm goes off while the keyboard is up
				console.log('blur');
				self.$nameInput.blur();
			});

			$(BMO.controls.menu).on('down.alarms', function () {
				Bango.event('Click', 'Quit to Main Menu', 'Game');
				
				self.quit();
			});

			$(BMO.controls.left).on('down.alarms', function (e, btnEvent) {
				if (btnEvent.cancelled) {
					return;
				}

				if (self.activemenu == self.menus.alarm_type) {
					self.carousel.goPrev();
					BMO.audio.play('uiselect');

				} else if (self.activemenu == self.menus.alarm_settings || self.activemenu == self.menus.alarm_review) {
					self.prevOpt();
					BMO.audio.play('uiselect');
					self.$activeLi.find('span.prev_opt').addClass('active');
				}
			});

			$(BMO.controls.right).on('down.alarms', function () {
				if (self.activemenu == self.menus.alarm_type) {
					self.carousel.goNext();
					BMO.audio.play('uiselect');

				} else if (self.activemenu == self.menus.alarm_settings || self.activemenu == self.menus.alarm_review) {
					self.nextOpt();
					BMO.audio.play('uiselect');
					self.$activeLi.find('span.next_opt').addClass('active');
				}
			});

			$(BMO.controls.left).on('up.alarms', function (e, btnEvent) {
				if (self.activemenu == self.menus.alarm_settings || self.activemenu == self.menus.alarm_review) {
					self.$activeLi.find('span.prev_opt').removeClass('active');
					self.stopTimeTimer();
				}
			});

			$(BMO.controls.right).on('up.alarms', function (e, btnEvent) {
				if (self.activemenu == self.menus.alarm_settings || self.activemenu == self.menus.alarm_review) {
					self.$activeLi.find('span.next_opt').removeClass('active');
					self.stopTimeTimer();
				}
			});

			$(BMO.controls.triangle).on('down.alarms', function (e, btnEvt) {
				if (self.level == 0 && !btnEvt.cancelled) {
					BMO.audio.play('uicancel');
					
					Bango.event('Click', 'Quit to Main Menu', 'Game');
					
					self.quit();
				}
			});

			this.$view.find('.prev').on('tap.alarms', function () {
				self.carousel.goPrev();
				BMO.audio.play('uiselect');
			});

			this.$view.find('.next').on('tap.alarms', function () {
				self.carousel.goNext();
				BMO.audio.play('uiselect');
			});

			this.$view.find('.prev_opt').on('touchstart.alarms', function () {
				self.prevOpt();
				BMO.audio.play('uiselect');
			});

			this.$view.find('.next_opt').on('touchstart.alarms', function () {
				self.nextOpt();
				BMO.audio.play('uiselect');
			});

			$('body').on('touchend.alarms', function () {
				self.stopTimeTimer();
			});

			this.$view.find('form').on('submit.alarms', function (e) {
				e.preventDefault();

				self.subshow('ok_name');
			});
		}, // addHandlers()

		removeHandlers: function () {
			this._super();

			$('.container').off('.alarms');

			$(BMO.controls.menu).off('.alarms');

			$(BMO.controls.left).off('.alarms');
			$(BMO.controls.right).off('.alarms');

			$(BMO.controls.triangle).off('.alarms');

			this.$view.find('.prev').off('.alarms');
			this.$view.find('.next').off('.alarms');

			this.$view.find('.prev_opt').off('.alarms');
			this.$view.find('.next_opt').off('.alarms');

			$('body').off('.alarms');

			this.$view.find('form').off('.alarms');
		}, // removeHandlers()

		populateList: function () {
			var alarmKeys = _.keys(BMO.alarms.objs),
				numAlarms = alarmKeys.length,
				i = numAlarms,
				$list = this.$view.find('.list'),
				$ul = $list.children('ul'),
				$scrollbar = $list.find('.scrollbar'),
				processAlarm = function () {
					i--;

					var obj = BMO.alarms.objs[alarmKeys[i]];

					obj.checkExpiration(function () {
						$ul.append(obj.getListItemHTML());

						if (i > 0) {
							setTimeout(processAlarm, 15);

						} else {
							doneProcessing();
						}
					});
				}.use(this),
				doneProcessing = function () {
					if (this.menus.top) {
						this.menus.top.destroy();
					}

					// The menu won't be able to get the height of a row if this class is applied
					$list.removeClass('loading');

					this.menus.top = new BMO.Menu(
						this,
						$list,
						this.selectAlarm.use(this),
						{
							scroll: true,
							scrollRows: 11,
							$scrollbar: $scrollbar
						}
					);

					if (numAlarms > 11) {
						$scrollbar.show();
					}

					this.gotoTop();

					BMO.blockAll(false, 1);
				}.use(this);

			$scrollbar.hide();

			$list.addClass('loading');

			// So people can't hit menu button and exit this view during audio preload (destroy would not run correctly)
			BMO.blockAll(true, 2);

			$ul.append('<li data-type="view" data-value="*new">*New Alarm*</li>');

			if (numAlarms > 0) {
				processAlarm();

			} else {
				doneProcessing();
			}
		},

		subshow: function (menu) {
			var delay = 0;

			if (this.subTimer) {
				clearTimeout(this.subTimer);
				this.subTimer = null;
			}

			if (menu == 'alarm_type') {

			} else if (menu == 'ok_type') {
				this.updateAlarmObj('kind');

				if (this.mode == 'new') {
					this.subshow('alarm_name');

				} else {
					this.subhide();
				}
				return;

			} else if (menu == 'alarm_name') {
				/// TODO: it's going to cause problems if this timeout happens after or just before destroy, right?
				console.log('focus');
				setTimeout(function () {this.$nameInput.focus();}.use(this), 400);

			} else if (menu == 'ok_name') {
				this.updateAlarmObj('name');

				if (this.mode == 'new') {
					// Showing the blockAll *after* blurring was creating this weird black screen on iPad
					// TODO: Actually it is still happening sometimes... but if only iPad 1 might not be worth fixing
					BMO.blockAll(true, 3);

					console.log('blur');
					this.$nameInput.blur();

					delay = 200;
					this.subTimer = setTimeout(function () {BMO.blockAll(false, 4); this.subshow('alarm_settings');}.use(this), delay);

				} else {
					this.subhide();
				}
				return;

			} else if (menu == 'alarm_settings') {
				this.paintAlarmObj('name');

				delay = 100;

			} else if (menu == 'ok_settings') {
				this.updateAlarmObj('settings');

				if (this.mode == 'edit') {
					this.subhide();
					return;
				}

				BMO.blockAll(true, 5);

				this.paintAlarmObj('new_listrow');

				var callback = function () {
					this.alarmObj = null;

					BMO.blockAll(false, 6);

					this.gotoTop();
				}.use(this);

				setTimeout(function () {
					this.alarmObj.saveAlarm(callback, true);

					Bango.event('Click', 'Alarm Set', '');
					
				}.use(this), 200);

				return;

			} else if (menu == 'ok_update') {
				BMO.blockAll(true, 13);

				this.paintAlarmObj('update_listrow');

				var callback = function () {
					this.alarmObj = null;

					BMO.blockAll(false, 14);

					this.subhide();
				}.use(this);

				setTimeout(function () {
					this.alarmObj.saveUpdates(callback);
				}.use(this), 100);

				return;

			} else if (menu == 'delete') {
				BMO.blockAll(true, 7);

				this.paintAlarmObj('delete_listrow');

				var callback = function () {
					this.alarmObj = null;

					BMO.blockAll(false, 8);

					this.gotoTop();
				}.use(this);

				setTimeout(function () {
					this.alarmObj.deleteAlarm(callback);
				}.use(this), 100);

				return;
			}


			if (delay) {
				var fn = this._super.use(this);

				BMO.blockAll(true, 9);

				this.subTimer = setTimeout(function () {
					BMO.blockAll(false, 10);
					fn(menu);

					if (menu == 'alarm_type') {
						this.playTypeClip();
					}
				}.use(this), delay);

			} else {
				this._super(menu);

				if (menu == 'alarm_type') {
					this.playTypeClip();
				}
			}
		},

		subhide: function () {
			if (this.activemenu == this.menus.top) {
				return;
			}

			if (this.activemenu == this.menus.alarm_name) {
				console.log('blur');
				this.$nameInput.blur();

			} else if (this.activemenu == this.menus.alarm_settings) {

			} else if (this.activemenu == this.menus.alarm_review) {

			} else if (this.activemenu == this.menus.alarm_confirm_delete || this.activemenu == this.menus.alarm_edit) {
				this.menus.alarm_review.setActive(0);
			}

			this._super();

			if (this.activemenu == this.menus.alarm_name) {
				console.log('focus');
				setTimeout(function () {this.$nameInput.focus();}.use(this), 100);

			} else if (this.activemenu == this.menus.alarm_edit) {
				this.paintAlarmObj('all');
			}
		},

		selectAlarm: function (alarm) {
			var subtoshow;

			BMO.blockAll(true, 15);

			if (alarm == '*new') {
				this.mode = 'new';

				this.menus.alarm_type.$menu.attr('data-level', 1);
				this.menus.alarm_name.$menu.attr('data-level', 2);

				var $ok_type = this.$view.find('.ok_type'),
					$ok_name = this.$view.find('.ok_name'),
					$ok_settings = this.$view.find('.ok_settings');

				$ok_type.html($ok_type.attr('data-default'));
				$ok_name.html($ok_name.attr('data-default'));
				$ok_settings.html($ok_settings.attr('data-default'));

				this.alarmObj = new BMO.Alarm();

				this.paintAlarmObj('all');

				subtoshow = 'alarm_type';

			} else {
				this.mode = 'edit';
				this.menus.alarm_type.$menu.attr('data-level', 3);
				this.menus.alarm_name.$menu.attr('data-level', 3);

				this.$view.find('.ok_type').html('Update!');
				this.$view.find('.ok_name').html('Update!');
				this.$view.find('.ok_settings').html('Update!');

				this.alarmObj = BMO.alarms.objs[alarm];

				this.paintAlarmObj('all');

				subtoshow = 'alarm_review';
			}

			setTimeout(function () {
				BMO.blockAll(false, 16);

				this.subshow(subtoshow);
			}.use(this), 100);
		},

		paintAlarmObj: function (what) {
			var all = (what == 'all'),
				$settings_menu = this.menus.alarm_settings.$menu,
				$review_menu = this.menus.alarm_review.$menu,
				top = this.menus.top;

			if (!this.alarmObj) {
				console.log('tried to paint null alarm');
				return;
			}

			if (all || what == 'kind') {
				var mover = this.carousel.activeMover,
					kind = this.alarmObj.getKind(),
					i = kind ? mover.$mover.find('li[data-kind="' + kind + '"]').index() : 0;
				mover.goToIndex(i, true);
			}

			if (all || what == 'name') {
				$settings_menu.find('h3').html(this.alarmObj.getSafeName());

				this.$nameInput.val(this.alarmObj.getName());

				if (this.mode == 'edit') {
					$review_menu.find('h3').html(this.alarmObj.getSafeName());
					this.menus.alarm_edit.$menu.find('h3').html(this.alarmObj.getSafeName());
				}
			}

			if (all || what == 'settings') {
				$settings_menu.find('.alarm_time').html(this.alarmObj.getTime());
				$settings_menu.find('.alarm_ampm').html(this.alarmObj.getAMPM());
				$settings_menu.find('.alarm_repeat').html(this.alarmObj.getRepeat());

				if (this.mode == 'edit') {
					$review_menu.find('h4').html(this.alarmObj.getTime() + this.alarmObj.getAMPM() + (this.alarmObj.getRepeat() == 'once' ? '' : ' ' + this.alarmObj.getRepeat()));
					this.menus.alarm_edit.$menu.find('h4').html(this.alarmObj.getTime() + this.alarmObj.getAMPM() + (this.alarmObj.getRepeat() == 'once' ? '' : ' ' + this.alarmObj.getRepeat()));
				}
			}

			if (all || what == 'onoff') {
				var onoff = this.alarmObj.getONOFF(),
					$onoff = $review_menu.find('.alarm_onoff');

				$onoff.html(onoff);

				if (onoff == 'on') {
					$onoff.addClass('enabled');

				} else {
					$onoff.removeClass('enabled');
				}
			}


			//
			// These are special and don't apply to "all" scenario
			//
			if (what == 'new_listrow') {
				top.$items.first().after(this.alarmObj.getListItemHTML(true));
				top.refresh();
				if (top.count > 11) {
					this.$view.find('.list .scrollbar').show();
				}
				
			} else if (what == 'update_listrow') {
				top.$list.find('li[data-value="' + this.alarmObj.getGUID() + '"]').html(this.alarmObj.getInnerHTML());

			} else if (what == 'delete_listrow') {
				top.$list.find('li[data-value="' + this.alarmObj.getGUID() + '"]').remove();
				top.setActive(0);
				top.refresh();
				if (top.count <= 11) {
					this.$view.find('.list .scrollbar').hide();
				}
			}
		},

		updateAlarmObj: function (what) {
			if (what == 'kind') {
				var $selection = this.carousel.makeSelection();
				this.alarmObj.setKind($selection.attr('data-kind'));
				this.alarmObj.setChanged(true);

			} else if (what == 'name') {
				this.alarmObj.setName(this.$nameInput.val());
				this.alarmObj.setChanged(true);

			} else if (what == 'settings') {
				this.alarmObj.setTime(this.menus.alarm_settings.$menu.find('.alarm_time').html());
				this.alarmObj.setAMPM(this.menus.alarm_settings.$menu.find('.alarm_ampm').html());
				this.alarmObj.setRepeat(this.menus.alarm_settings.$menu.find('.alarm_repeat').html());
				this.alarmObj.setChanged(true);
			}
		},

		activeRowOpts: function ($item) {
			this.stopTimeTimer();

			this.$activeLi = $item;

			if (!this.$activeLi.hasClass('has_opts')) {
				return;
			}

			this.activeOpts = this.$activeLi.attr('data-opts').split(',');

			this.activeOptsName = this.$activeLi.attr('data-opts-name');

			if (this.activeOpts[0] == 'time') {
				return;
			}

			this.activeOptsIndex = $.inArray(this.$activeLi.find('span.opt_val').html(), this.activeOpts);

			if (this.activeOptsIndex == -1) {
				console.log('bad opts value, not found in opts array');
				this.activeOptsIndex = 0;
			}
		},

		prevOpt: function () {
			if (this.activeOpts[0] == 'time') {
				this.resetTimeTimer(-1);
				return;
			}

			this.setOptIndex(this.activeOptsIndex - 1);
		},

		nextOpt: function () {
			if (this.activeOpts[0] == 'time') {
				this.resetTimeTimer(1);
				return;
			}

			this.setOptIndex(this.activeOptsIndex + 1);
		},

		setOptIndex: function (index) {
			if (index < 0) {
				index = this.activeOpts.length + index;

			} else if (index >= this.activeOpts.length) {
				index = this.activeOpts.length - index;
			}

			this.activeOptsIndex = index;

			var val = this.activeOpts[this.activeOptsIndex],
				$val = this.$activeLi.find('span.opt_val');

			$val.html(val);

			if (this.activeOptsName == 'onoff') {
				if (val == 'on') {
					$val.addClass('enabled');
					this.alarmObj.enable();

				} else {
					$val.removeClass('enabled');
					this.alarmObj.disable();
				}

				this.alarmObj.setChanged(true);
			}
		},

		resetTimeTimer: function (direction) {
			var $span = this.$activeLi.find('span.opt_val'),
				lastChange = Date.now(),
				i = 0,
				intervals =	[true,400,400,400,300,300,200,100,50,1,1,1,1,1,0],
				amount = 1,
				timeVal = timeStrToInt($span.html()),
				tick = function () {
					var now = Date.now();

					if (i == 0 || intervals[i] == 0 || now - lastChange > intervals[i]) {
						if (intervals[i] == 0) {
							amount += 0.5;
							if (amount > 2 * 60) {
								amount = 2 * 60;
							}

						} else {
							i++;
							lastChange = now;
						}

						timeVal += Math.round(amount) * direction;

						if (timeVal < 0) {
							timeVal = timeStrToInt('11:59');
						}

						$span.html(timeIntToStr(timeVal));
					}

					this.timeTimer = setTimeout(tick, 1000/10);
				}.use(this);

			if (this.timeTimer) {
				clearTimeout(this.timeTimer);
				this.timeTimer = null;
			}

			tick();
		},

		stopTimeTimer: function () {
			if (this.timeTimer) {
				clearTimeout(this.timeTimer);
				this.timeTimer = null;
			}
		},

		setState: function (state) {
			this.state = state;

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}

			if (this.state == 'list') {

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

			if (this.lastAudio) {
				BMO.audio.stop(this.lastAudio);
			}

			BMO.audio.stop('alarms_intro');
			
			// TODO: make sure preloaded sounds are deallocated
			BMO.audio.unloadSet('alarms');

			/// TODO: what else to deallocate here?

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}

			if (this.subTimer) {
				clearTimeout(this.subTimer);
				this.subTimer = null;
			}

			this.stopTimeTimer();

			this.carousel = null;

			this.$nameInput = null;

			this.$view.empty();
			this.$view = null;
			BMO.alarms.view = null;
		} // destroy()
	}); // BMO.AlarmsView







	/**
	 * Helpers
	 */

	// 12 hr time
	function timeIntToStr(val) {
		var hr = (Math.floor(val / 60)) % 12,
			min = val % 60;

		if (hr == 0) {
			hr = 12;
		}

		return hr + ':' + ('0' + min).slice(-2);
	}

	// 12 hr time
	function timeStrToInt(str) {
		var temp = str.split(':'),
			hr = parseInt(temp[0], 10),
			min = parseInt(temp[1], 10);

		if (hr == 12) {
			hr = 0;
		}

		return hr * 60 + min;
	}

	var _wd2n = {
		'sundays': 0,
		'mondays': 1,
		'tuesdays': 2,
		'wednesdays': 3,
		'thursdays': 4,
		'fridays': 5,
		'saturdays': 6
	};

	// Input should be plural
	function weekdayToNum(weekday) {
		return _wd2n[weekday.toLowerCase()];
	}







	/**
	 * BMO.Alarm
	 */
	BMO.Alarm = BMO.Class.extend({
		// Identifies this alarm object
		guid: null,

		// All the lower level local notification ids
		lnids: [],

		kind: '',
		defaultName: '',
		name: '',
		timeStr: '12:00',
		ampm: 'am',
		repeat: 'once',
		enabled: false,

		changed: false,

		// Store the Date object representing when a once / one-time alarm should go off
		// We need to persist this datetime in order to expire these one time alarms
		onceDatetime: null,

		init: function (options) {
			if (options && options.data) {
				this.loadFromData(options.data);
				return;
			}

			this.guid = 'a' + BMO.alarms.nextGUID;

			// console.log('init ' + this.guid);///

			BMO.alarms.nextGUID++;

			// Make sure nextGUID is persisted via BeemoStorage
			window.BeemoStorage.setItem('alarms_nextGUID', BMO.alarms.nextGUID);
		},

		loadFromData: function (data) {
			_.extend(this, data);

			this.onceDatetime = new Date(this.onceDatetime);

			this.addLNIDsToGUIDs();
		},

		getData: function () {
			var data = {
				guid: this.guid,
				lnids: this.lnids,
				kind: this.kind,
				defaultName: this.defaultName,
				name: this.name,
				timeStr: this.timeStr,
				ampm: this.ampm,
				repeat: this.repeat,
				enabled: this.enabled,
				onceDatetime: this.onceDatetime
			};

			return data;
		},

		getGUID: function () {
			return this.guid;
		},

		addLNIDsToGUIDs: function () {
			var i;

			for (i = 0; i < this.lnids.length; i++) {
				BMO.alarms.LNIDsToGUIDs[this.lnids[i].toString()] = this.getGUID();
			}
		},

		enable: function () {
			this.enabled = true;
		},

		disable: function () {
			this.enabled = false;
		},

		checkExpiration: function (callback) {
			if (this.repeat != 'once' || !this.enabled) {
				callback();
				return;
			}

			var now = new Date();

			if (now > this.onceDatetime) {
				this.disable();
				this.deleteNotifications(callback);
				return;
			}

			callback();
			return;
		},

		createNotifications: function (callback) {
			// I read that the local notifications plugin does not overwrite plugins with the same id, so it is important that we cancel before we modify!
			this.deleteNotifications(function () {

				var i,
					all_options = [];

				if (this.repeat == 'once') {
					var datetime = this.getNotificationDatetime();
					this.onceDatetime = datetime;
					all_options.push(this.getNotificationOptions(datetime));

				} else if (this.repeat == 'daily') {
					all_options.push(this.getNotificationOptions(this.getNotificationDatetime(), 'daily'));

				} else { // Weekly repeats
					if (this.repeat == 'mon-fri') {
						all_options.push(this.getNotificationOptions(this.getNotificationDatetime('mondays'), 'weekly'));
						all_options.push(this.getNotificationOptions(this.getNotificationDatetime('tuesdays'), 'weekly'));
						all_options.push(this.getNotificationOptions(this.getNotificationDatetime('wednesdays'), 'weekly'));
						all_options.push(this.getNotificationOptions(this.getNotificationDatetime('thursdays'), 'weekly'));
						all_options.push(this.getNotificationOptions(this.getNotificationDatetime('fridays'), 'weekly'));

					} else if (this.repeat == 'weekends') {
						all_options.push(this.getNotificationOptions(this.getNotificationDatetime('saturdays'), 'weekly'));
						all_options.push(this.getNotificationOptions(this.getNotificationDatetime('sundays'), 'weekly'));

					} else {
						all_options.push(this.getNotificationOptions(this.getNotificationDatetime(this.repeat), 'weekly'));
					}
				}

				if (window.plugins) {
					for (i = 0; i < all_options.length; i++) {
						window.plugins.localNotification.add(all_options[i]);
					}
				}

				this.addLNIDsToGUIDs();

				// Make sure nextLNID is persisted via BeemoStorage
				window.BeemoStorage.setItem('alarms_nextLNID', BMO.alarms.nextLNID);

				if (callback) {callback();}

			}.use(this));
		},

		getNotificationOptions: function (datetime, notificationRepeat) {
			var lnid = BMO.alarms.nextLNID,
				options = {
					date: datetime,
					message: this.name,
					id: lnid.toString(),
					sound: this.getLNSound(),
					background: 'BMO.alarms.bgNotification',
					foreground: 'BMO.alarms.fgNotification'
				};

			if (notificationRepeat) {
				options.repeat = notificationRepeat;
			}

			// Record the local notification ids related to this alarm so we can cancel them
			this.lnids.push(lnid);

			BMO.alarms.nextLNID++;

			console.log((notificationRepeat || 'one time') + ' alarm on ' + datetime);///

			return options;
		},

		getNotificationDatetime: function (weekday) {
			var tDay,
				dDay,
				datetime = new Date(),
				parts = this.timeStr.split(':'),
				hrs = parseInt(parts[0], 10),
				mins = parseInt(parts[1], 10);

			// To 24-hr time
			if (this.ampm == 'am') {
				if (hrs == 12) {
					hrs = 0;
				}

			} else { // pm
				if (hrs != 12) {
					hrs += 12;
				}
			}

			datetime.setMilliseconds(0);
			datetime.setSeconds(0);
			datetime.setMinutes(mins);
			datetime.setHours(hrs);

			// For weekly alarms a weekday ('mondays', 'tuesdays', etc) will be supplied
			if (weekday) {
				tDay = weekdayToNum(weekday);
				dDay = datetime.getDay();

				// Make sure datetime object shares our target day of the week
				if (tDay != dDay) {
					datetime.setDate(datetime.getDate() + (-dDay + tDay));
				}

				// For weekly alarms, if the alarm time is in the past, set it for next week
				if (datetime < new Date()) {
					datetime.setDate(datetime.getDate() + 7);
				}

			// For daily and one-time 'once' alarms, if the alarm time is in the past, set it for tomorrow
			} else if (datetime < new Date()) {
				datetime.setDate(datetime.getDate() + 1);
			}

			return datetime;
		},

		deleteNotifications: function (callback) {
			var i;
			
			for (i = 0; i < this.lnids.length; i++) {
				if (window.plugins) {
					window.plugins.localNotification.cancel(this.lnids[i].toString());
				}

				delete BMO.alarms.LNIDsToGUIDs[this.lnids[i].toString()];
			}

			this.lnids.length = 0; // Truncate array

			if (callback) {callback();}
		},

		setChanged: function (changed) {
			this.changed = changed;
		},

		getChanged: function () {
			return this.changed;
		},

		getONOFF: function () {
			return this.enabled ? 'on' : 'off';
		},

		setKind: function (kind) {
			this.kind = kind;

			if (kind.indexOf('_') !== -1) {
				this.defaultName = kind.replace(/_/g, ' ');

			} else {
				this.defaultName = 'alarm';
			}
		},

		getKind: function () {
			return this.kind;
		},

		getLNSound: function () {
			return (BMO.Alarm.sounds[this.kind] || 'alarm_generic') + '.mp3'; /* web: was .caf for native notifications */
		},

		getClip: function () {
			return (BMO.Alarm.sounds[this.kind] || 'alarm_generic');
		},

		setName: function (name) {
			// Trim
			this.name = name.replace(/^\s+/, '').replace(/\s+$/, '');

			this.name = this.name || this.defaultName;
		},

		getName: function () {
			return this.name;
		},

		getSafeName: function () {
			var name = this.name;/// || this.defaultName;

			return name.replace(/&/g, '&amp;').replace(/>/g, '&gt;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
		},

		getListItemHTML: function (forceEnabled) {
			return '<li data-type="view" data-value="' + this.getGUID() + '">' + this.getInnerHTML(forceEnabled) + '</li>';
		},

		getInnerHTML: function (forceEnabled) {
			return '<span class="taprow' + ((this.enabled || forceEnabled) ? ' enabled' : '') + '">' + this.getTime() + this.getAMPM() + '</span> ' + this.getSafeName();
		},

		setTime: function (time) {
			this.timeStr = time;
		},

		getTime: function () {
			return this.timeStr;
		},

		setAMPM: function (ampm) {
			this.ampm = ampm;
		},

		getAMPM: function () {
			return this.ampm;
		},

		setRepeat: function (repeat) {
			this.repeat = repeat;
		},

		getRepeat: function () {
			return this.repeat;
		},

		saveAlarm: function (callback, andEnable) {
			var nextFn = function () {
					BMO.Alarm.serializeAll();

					callback();
				}.use(this);

			///this.name = this.name || this.defaultName;

			// console.log('save ' + this.getGUID());///
			BMO.alarms.objs[this.getGUID()] = this;

			if (andEnable) {
				this.enable();
				this.createNotifications(nextFn);

			} else {
				nextFn();
			}
		},

		saveUpdates: function (callback) {
			var nextFn = function () {
					BMO.Alarm.serializeAll();

					callback();
				}.use(this);

			if (this.getChanged()) {
				this.setChanged(false);

				if (this.enabled) {
					this.createNotifications(nextFn);

				} else {
					this.deleteNotifications(nextFn);
				}

			} else {
				nextFn();
			}
		},

		deleteAlarm: function (callback) {
			var nextFn = function () {
					delete BMO.alarms.objs[this.getGUID()];

					BMO.Alarm.serializeAll();

					callback();
				}.use(this);

			if (this.enabled) {
				this.disable();
				this.deleteNotifications(nextFn);

			} else {
				nextFn();
			}
		}
	}); // BMO.Alarm









	/**
	 * Static alarm helpers
	 */

	// The alarm type points to an audio clip name from audio.js, but there must also be a <clip name>.caf file in the Xcode project's Resources/ folder for the local notifications audio to work.  This .caf file MUST BE DRAGGED INTO the Resources/ folder in the Xcode project while it is open in Xcode!
	BMO.Alarm.sounds = {
		'adventure_time': 	'alarm_adventuretime',
		'bus_time': 		'alarm_bus',
		'class_time': 		'alarm_class',
		'lesson_time': 		'alarm_lesson',
		'lunch_time': 		'alarm_lunchtime',
		'practice_time': 	'alarm_practise',
		'snack_time': 		'alarm_snack',
		'wake_time': 		'alarm_wake',
		'bmo': 				'alarm_beemo',
		'finn': 			'alarm_finn',
		'jake': 			'alarm_jake',
		'iceking': 			'alarm_iceking',
		'lsp': 				'alarm_LSP',
		'bubblegum': 		'alarm_princessbubblegum',
	};


	BMO.Alarm.unserializeAll = function () {
		// var start = Date.now();///

		var alarmObj,
			i,
			alarmsData = window.BeemoStorage.getItem('alarms_objsData');

		if (alarmsData) {
			try {
				alarmsData = JSON.parse(alarmsData);

			} catch (e) {
				alarmsData = false;
			}
		}

		BMO.alarms.nextGUID = parseInt(window.BeemoStorage.getItem('alarms_nextGUID'), 10);
		if (!(BMO.alarms.nextGUID > 0)) {
			BMO.alarms.nextGUID = 1;
		}

		BMO.alarms.nextLNID = parseInt(window.BeemoStorage.getItem('alarms_nextLNID'), 10);
		if (!(BMO.alarms.nextLNID > 0)) {
			BMO.alarms.nextLNID = 1;
		}

		if (alarmsData && alarmsData.length) {
			// console.log(alarmsData);///

			if (BMO.alarms.nextGUID > 1 && BMO.alarms.nextLNID > 1) {
				for (i = 0; i < alarmsData.length; i++) {
					alarmObj = new BMO.Alarm({data: alarmsData[i]});

					if (alarmObj.guid) {
						// console.log('restore ' + alarmObj.getGUID());///
						BMO.alarms.objs[alarmObj.getGUID()] = alarmObj;
					}
				}

			} else {
				console.log('Alarms data found but GUID or LNID was zero.');
			}
		}

		// console.log('unseralize in ' + ((Date.now() - start)/1000));///
	};

	BMO.Alarm.serializeAll = function () {
		// var start = Date.now();///

		var guid,
			alarmsData = [];

		for (guid in BMO.alarms.objs) {
			// console.log('serialize ' + guid);///
			alarmsData.push(BMO.alarms.objs[guid].getData());
		}

		window.BeemoStorage.setItem('alarms_objsData', JSON.stringify(alarmsData));

		// console.log('seralize in ' + ((Date.now() - start)/1000));///
	};


}());
