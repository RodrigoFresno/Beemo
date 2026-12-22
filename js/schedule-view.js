(function () {

	"use strict";


	BMO.schedule = {
		view: null
	};


	BMO.ScheduleView = BMO.View.extend({
		shown: false,

		state: 'loading',

		stateTimer: null,
		stateDelay: 3000,

		showtimes: {},

		onQuit: null,

		weekdays: [
			'Sun',
			'Mon',
			'Tue',
			'Wed',
			'Thu',
			'Fri',
			'Sat'
		],

		init: function (settings) {
			settings = settings || {};
			settings.$view = $('.screengame.schedule');

			this.showtimes = this.processShowtimes(settings.showtimes);
			this.onQuit = settings.onQuit;

			this.setState('loading');

			this._super(settings);

			BMO.schedule.view = this;
		}, // init()

		addDOM: function () {
			var html = ''
					+ '<div class="gamecontainer">'
						+ '<div class="copy">'
							+ '<h2>Watch</h2>'
							+ '<h3>on Cartoon Network</h3>'
							+ '<div class="showtimes">'
								+ '<h4>Upcoming Episodes:</h4>'
								+ (
									this.showtimes.today ?
									this.getShowtimesHTML(new Date(), this.showtimes.today)
									: ''
								)
								+ (
									this.showtimes.tomorrow ?
									this.getShowtimesHTML(new Date(Date.now() + 1000*60*60*24), this.showtimes.tomorrow)
									: ''
								)
							+ '</div>'
						+ '</div>'
					+ '</div>';

			if (this.showtimes.today || this.showtimes.tomorrow) {
				this.setStateDelayed('before_schedule', 50);

			} else {
				this.setStateDelayed('quit', 50);
			}

			this.$view.html(html);
		}, // addDOM()

		getShowtimesHTML: function (dateObj, times) {
			var i, max = 4, showtimesMarkup = [];

			for (i = 0; i < times.length; i++) {
				if (max == 0) {
					break;
				}

				showtimesMarkup.push(times[i].replace(/(\d+(:\d+)?)/, '<span>$1</span>'));
				max--;
			}

			return '<p><strong>' + this.weekdays[dateObj.getDay()] +  ' </strong> ' + showtimesMarkup.join(', ') + '</p>';
		},

		processShowtimes: function (showtimes) {
			var i,
				now = new Date(),
				todaysTimes = [],
				tomorrowsTimes = [],
				props;

			if (showtimes.today.length) {
				for (i = 0; i < showtimes.today.length; i++) {
					props = this.getShowtimeProps(showtimes.today[i]);

					if (props) {
						// Is this one of today's showtimes no later than 15 minutes ago?
						if (props.timeInt >= (now.getHours() * 100 + now.getMinutes()) - 15) {
							todaysTimes.push(props.timeStr);
						}
					}
				}
			}

			if (todaysTimes.length) {
				showtimes.today = todaysTimes;

			} else {
				showtimes.today = false;
			}

			if (showtimes.tomorrow.length) {
				for (i = 0; i < showtimes.tomorrow.length; i++) {
					props = this.getShowtimeProps(showtimes.tomorrow[i]);

					if (props) {
						tomorrowsTimes.push(props.timeStr);
					}
				}
			}

			if (tomorrowsTimes.length) {
				showtimes.tomorrow = tomorrowsTimes;

			} else {
				showtimes.tomorrow = false;
			}

			return showtimes;
		},

		getShowtimeProps: function (showtime) {
			var hr,
				ampm,
				matches = showtime.match(/([0-9]+):([0-9]+)\s*(a|p)/i);

			if (matches && matches.length == 4) {
				hr = parseInt(matches[1], 10);
				ampm = matches[3].toLowerCase() == 'a' ? 'am' : 'pm';
				if (hr == 12) {
					hr = 0;
				}
				if (ampm == 'pm') {
					hr += 12;
				}

				return {
					timeStr: matches[1] + (matches[2] == '00' ? '' : ':' + matches[2]) + ampm,
					timeInt: (hr * 100) + (matches[2] * 1)
				};
			}

			return false;
		},

		addHandlers: function () {
			var self = this;

			BMO.controlPanel.clear(250);

			self.$view.on('tap.schedule', function () {
				if (self.state == 'schedule') {
					self.quit();
				}
			});

			$(BMO.controls.any).on('down.schedule', function (e, controlEvent) {
				if (self.state == 'schedule') {
					self.quit();
				}
			});
		}, // addHandlers()

		removeHandlers: function () {
			this.$view.off('.schedule');

			$(BMO.controls.any).off('.schedule');
		}, // removeHandlers()

		setState: function (state) {
			this.state = state;

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
				this.stateTimer = null;
				this.prevStateAfterDelay = false;
			}

			if (this.state == 'loading') {

			} else if (this.state == 'before_schedule') {
				this.show();
				this.setStateDelayed('schedule', 500);

			} else if (this.state == 'schedule') {
				this.setStateDelayed('quit', 4000);

			} else if (this.state == 'quit') {
				this.quit();
			}
		}, // setState()

		setStateDelayed: function (state, delay) {
			var self = this;

			delay = delay || this.stateDelay;

			this.prevStateAfterDelay = state;
			this.prevDelay = delay;

			this.stateTimer = setTimeout(function () {self.prevStateAfterDelay = false; self.setState(state);}, delay);
		},

		quit: function () {
			this.destroy();

			// Mostly to make sure the menu down event clears before we add handlers
			setTimeout(
				this.onQuit.use(this),
				20
			);
		},

		destroy: function () {
			this._super();

			// TODO: make sure preloaded sounds are deallocated

			/// TODO: what else to deallocate here?

			if (this.stateTimer) {
				clearTimeout(this.stateTimer);
			}

			this.$view.empty();
			this.$view = null;
			BMO.schedule.view = null;
		} // destroy()
	}); // BMO.ScheduleView





	/**
	 * BMO.Showtimes
	 */
	BMO.showtimes = {
		showtimesCallback: null,
		skipCallback: null,

		checkTvSchedule: function (showtimesCallback, skipCallback) {
			var urlCN = '',
				tzCallback = function (format) {
					// Could have been an error, so make sure the data is here to read
					if (format && format.timezone) {
						var map = {
								'PDT': 'PST',
								'PST': 'PST',
								'MDT': 'MST',
								'MST': 'MST',
								'CDT': 'CST',
								'CST': 'CST',
								'EDT': 'EST',
								'EST': 'EST'
							},
							tz = map[format.timezone];

						if (tz) {
							this.getTvSchedule(
								(new Date()).getDate() + '.' + tz,
								(new Date(Date.now() + 1000*60*60*24)).getDate() + '.' + tz
							);
							return;
						}
					}

					this.skipTvSchedule('no tz match');
				}.use(this);

			this.showtimesCallback = showtimesCallback;
			this.skipCallback = skipCallback;

			if (navigator.globalization) {
				navigator.globalization.getDatePattern(tzCallback, tzCallback);

			} else {
				this.skipTvSchedule('no phonegap globalization');
			}
		}, // checkTvSchedule()

		skipTvSchedule: function (msg) {
			console.log('SKIP ' + msg);///TODO

			this.skipCallback();
		}, // skipTvSchedule()

		tvScheduleData: function (showtimes) {
			if (showtimes.today === true && showtimes.tomorrow === true) {
				this.skipTvSchedule('no data');
				return;
			}

			// console.log(showtimes);///TODO

			this.showtimesCallback(showtimes);
		}, // tvScheduleData()

		getTvSchedule: function (uriToday, uriTomorrow) {
			var errors = 0,
				contype = navigator.connection.type,
				showtimes = {},
				processData = function (when, data) {
					var i,
						times = [],
						matchesTime,
						matchesShow = data.match(/<show[^>]+title="Adventure\s+Time"[^>]+>/g);

					showtimes[when] = true;

					if (matchesShow) {
						for (i = 0; i < matchesShow.length; i++) {
							matchesTime = matchesShow[i].match(/time="([^"]+)"/);

							if (matchesTime && matchesTime[1]) {
								times.push(matchesTime[1]);
							}
						}

						if (times.length) {
							showtimes[when] = times;
						}
					}

					data = null;
				},
				after = function () {
					if (errors == 2) {
						this.skipTvSchedule('ajax errors');
						return;
					}

					if (showtimes.today && showtimes.tomorrow) {
						this.tvScheduleData(showtimes);
					}
				}.use(this);

			if (contype == Connection.NONE || contype == Connection.UNKNOWN) {
				this.skipTvSchedule('no network connection');
				return;
			}

			$.ajax({
				type: 'GET',
				url: 'http://www.cartoonnetwork.com/cnschedule/xmlServices/' + uriToday + '.xml',
				dataType: 'text',
				timeout: 1000,
				success: function (data) {
					processData('today', data);
					data = null;

					after();
				}.use(this),
				error: function (xhr, type) {
					errors++;
					showtimes.today = true;

					after();
				}.use(this)
			});

			$.ajax({
				type: 'GET',
				url: 'http://www.cartoonnetwork.com/cnschedule/xmlServices/' + uriTomorrow + '.xml',
				dataType: 'text',
				timeout: 1500,
				success: function (data) {
					processData('tomorrow', data);
					data = null;

					after();
				}.use(this),
				error: function (xhr, type) {
					errors++;
					showtimes.tomorrow = true;

					after();
				}.use(this)
			});
		} // getTvSchedule
	}; // BMO.showtimes

}());
