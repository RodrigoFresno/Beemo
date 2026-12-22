(function () {


	// Safe storage fallback: shim.js normally installs window.BeemoStorage
	// before any app code. If it is ever missing (e.g. a build that inlines
	// the app without the shim), install the same hybrid here so no app
	// file ever touches raw localStorage -- which can throw on access
	// (sandboxed iframe), throw on setItem (private mode/quota), or
	// silently not persist. Writes mirror in memory; reads still see
	// real persisted data (alarms, Kompy hiscore, tutorial) when the
	// real store works.
	if (!window.BeemoStorage) {
		var memStore = {};
		window.BeemoStorage = {
			getItem: function (key) {
				if (Object.prototype.hasOwnProperty.call(memStore, key)) {
					return memStore[key];
				}
				try { return window.localStorage.getItem(key); }
				catch (e) { return null; }
			},
			setItem: function (key, value) {
				memStore[key] = String(value);
				try { window.localStorage.setItem(key, String(value)); }
				catch (e) {}
			},
			removeItem: function (key) {
				delete memStore[key];
				try { window.localStorage.removeItem(key); } catch (e) {}
			}
		};
	}


	// TODO: not exactly sure how reliable this will truly be
	window.parseStorage = function (val) {
		if (val === '' || typeof val == 'undefined') {
			return val;
		}

		try {
			return JSON.parse(val);

		} catch (e) {
			return val;
		}
	};



	//
	// Debug Tools
	// TODO: make sure debug code is disabled in production
	window.MARKTS = Date.now();
	window.MARK = function (msg) {
		var now = Date.now();
		console.log(msg);
		console.log(now - window.MARKTS);
		window.MARKTS = now;
	};

}());