(function () {

	"use strict";


	BMO.activeAlarm = {
		view: null,

		queuedGUIDs: [],

		testNextAlarm: function () {
			var guid1 = false;
			for (guid1 in BMO.alarms.objs) {break;}
			if (guid1) {
				BMO.activeAlarm.queuedGUIDs.push(guid1);
				BMO.activeAlarm.dequeueAlarms();
			}
		},

		requestAlarm: function (lnid) {
			var guid = BMO.alarms.LNIDsToGUIDs[lnid];

			if (guid && BMO.alarms.objs[guid]) {
				BMO.activeAlarm.queuedGUIDs.push(guid);

			} else {
				console.log('Cannot find alarm object for lnid/guid: ' + lnid + '/' + guid);
			}

			if (!BMO.alarmsDeferred) {
				BMO.activeAlarm.dequeueAlarms();
			}
		},

		dequeueAlarms: function () {
			var guid;

			if (BMO.activeAlarm.queuedGUIDs && BMO.activeAlarm.queuedGUIDs.length > 0) {
				BMO.pauseForAlarm();

				// View's might respond to the pauseForAlarm event by requesting we defer alarms further
				if (BMO.alarmsDeferred) {
					return;
				}

				guid = BMO.activeAlarm.queuedGUIDs.shift();

				if (BMO.fullscreenView) {
					new BMO.FullscreenActiveAlarmView({alarmGUID: guid});

				} else {
					new BMO.ActiveAlarmView({alarmGUID: guid});
				}
			}
		}
	};


	/// TODO: delete me, testing code
	window.testAlarm = function () {
		BMO.activeAlarm.queuedGUIDs.push(1);
		BMO.activeAlarm.dequeueAlarms();
	};



	/**
	 * ActiveAlarmView for in-screen alarms
	 */
	BMO.ActiveAlarmView = BMO.View.extend({
		shown: true,

		viewSelector: '.screengame.activeAlarm',

		state: 'start',

		stateTimer: null,
		stateDelay: 3000,

		alarmObj: null,

		alarmClip: false,

		init: function (settings) {
			settings = settings || {};
			settings.$view = $(this.viewSelector);

			this.alarmObj = BMO.alarms.objs[settings.alarmGUID];

			if (!this.alarmObj) {
				this.setStateDelayed('quit', 100);
			}

			this._super(settings);

			BMO.activeAlarm.view = this;

			BMO.deferAlarms(true, 'activeAlarmView');

			this.setState('start');

			if (this.alarmObj) {
				this.alarmClip = this.alarmObj.getClip();

				if (this.alarmClip) {
					BMO.audio.preload(this.alarmClip, function () {
						BMO.audio.play(this.alarmClip);
					}.use(this));
				}
			}
		}, // init()

		addDOM: function () {
			var html = ''
				+ '<div class="gamecontainer menuparent menu ' + this.alarmObj.getKind() + '">'
					+ '<div class="alarm_img_extra"></div>'
					+ '<p class="alarm_info">' + this.getAlarmInfo() + '</p>'
					+ '<ul><li><span>Okay!</span></li></ul>'
				+ '</div>'
				+ '';

			this.$view.html(html);
		}, // addDOM()

		getAlarmInfo: function () {
			return this.alarmObj.getTime() + this.alarmObj.getAMPM() + ' - ' + this.alarmObj.getSafeName();
		},

		addHandlers: function () {
			var self = this;

			BMO.controlPanel.clear(250); // see also delay until 'idle' state

			this._super();

			this.$view.on('tap.activeAlarm', function () {
				if (self.state == 'idle') {
					self.quit();
				}
			});

			$(BMO.controls.menu).on('downPaused.activeAlarm', function () {
				if (self.state == 'idle') {
					self.quit();
				}
			});

			$(BMO.controls.red).on('downPaused.activeAlarm', function () {
				if (self.state == 'idle') {
					self.quit();
				}
			});
		}, // addHandlers()

		removeHandlers: function () {
			this.$view.off('.activeAlarm');

			$(BMO.controls.menu).off('.activeAlarm');

			$(BMO.controls.red).off('.activeAlarm');
		}, // removeHandlers()

		setState: function (state) {
			this.state = state;

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}

			if (this.state == 'start') {
				this.setStateDelayed('idle', 500);

			} else if (this.state == 'quit') {
				this.quit();
			}
		}, // setState()

		setStateDelayed: function (state, delay) {
			var self = this;

			delay = delay || this.stateDelay;

			this.stateTimer = setTimeout(function () {self.setState(state);}, delay);
		},

		quit: function () {
			this.destroy();
		},

		destroy: function () {
			this._super();

			if (this.alarmClip) {
				BMO.audio.stop(this.alarmClip);
			}

			// TODO: make sure preloaded sounds are deallocated
			BMO.audio.unload(this.alarmClip);

			/// TODO: what else to deallocate here?

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
			}

			this.alarmObj = null;

			this.$view.empty();
			this.$view = null;
			BMO.activeAlarm.view = null;

			BMO.unpauseFromAlarm();

			// Do this after destroy is complete since it could cause another one of these views to appear right away
			BMO.deferAlarms(false, 'activeAlarmView');
		} // destroy()
	}); // BMO.ActiveAlarmView (in-screen alarms)




	/**
	 * FullscreenActiveAlarmView
	 */
	BMO.FullscreenActiveAlarmView = BMO.ActiveAlarmView.extend({
		viewSelector: '.fullscreen.activeAlarm',

		addDOM: function () {
			var html = ''
				+ '<div class="menu menuparent ' + this.alarmObj.getKind() + '">'
					+ '<div class="alarm_img_extra"></div>'
					+ '<p class="alarm_info">' + this.getAlarmInfo() + '</p>'
					+ '<ul><li><span>Okay!</span></li></ul>'
				+ '</div>'
				+ '';

			this.$view.html(html);
		}, // addDOM()

		show: function () {
			this.$view.show();

			// Will remove 'hide' class
			this._super();
		},

		destroy: function () {
			this.$view.addClass('hide');
			this.$view.hide();

			this._super();
		}
	}); // BMO.FullscreenActiveAlarmView

}());