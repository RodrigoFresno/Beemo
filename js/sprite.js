(function () {
	
	"use strict";

	var _uid = 0,

		_sprites = {},

		_interval = setInterval(function () {
			var k;
			for (k in _sprites) {
				_sprites[k].update();
			}
		}, 1000 / 45);


	BMO.Sprite = BMO.Class.extend({
		uid: null,

		$parent: null,

		$sprite: null,

		$canvas: null,
		ctx: null,
		useCanvas: false,

		// Issue when 100% sprite dimensions are odd numbers, thus being fractional pixel values at 50% scale... creates problems for image scaling.  Falling back to transforming entire sprite down.  TODO: could also cut multiple PNGs at different resolutions
		transformScale: null,

        size: {x: 0, y: 0},

        hitbox: {
        	x: 0,
        	y: 0,
        	w: 0,
        	h: 0
        },

        pos: {x: 0, y: 0},
        last: {x: false, y: false},

        vel: {x: 0, y: 0},

        shown: false,

        loaded: false,

        flip: false,

        // Force x/y/scale/flip redraw
        changed: false,

        soundPrefix: '',

        animSheets: {}, // data by name, will be converted to AnimationSheet objects by name
        anims: {}, // Animation objects by name
        _anim: null, // current Animation object
        _animName: '', // name of current animation
        _newAnimName: false,

        sheetPreloadDelay: 25,

        animSounds: {}, // animation names to sound names

        zIndex: 20,

        lastUpdate: 0,

        updateTiming: 1000/30,

        smoothMovement: false,

        gravity: 0,
        useGravity: false,

        // This has a bug where sometimes an animation won't ever get a sleep() call and will be left on the screen
        lazyAnimSleep: false,
        _animsToSleep: [],

        init: function (x, y, settings) {
        	this.pos.x = x;
        	this.pos.y = y;

        	$.extend(this, settings);
    
    		if (this.transformScale === null) {
				this.transformScale = BMO.scale;
        	}

		    if (!this.$sprite) {
		    	this.$sprite = $('<div></div>');
		    }

		    this.$sprite.addClass('sprite');
		    this.$sprite.css({
		    	'width': this.size.x + 'px',
		    	'height': this.size.y + 'px',
		    	'z-index': this.zIndex
		    });

		    if (this.useCanvas) {
		    	this.$canvas = $('<canvas width="' + this.size.x + '" height="' + this.size.y + '"></canvas>');
		    	this.$sprite.append(this.$canvas);
		    	this.ctx = this.$canvas.get(0).getContext('2d');
		    }

		    this.uid = (_uid++).toString();

		    _sprites[this.uid] = this;

		    this.load();
        }, // init()

        // user supplied
        onload: function () {},

        load: function () {
        	this.loadAnimSheets(this.afterLoad.use(this));
        }, // load()

        tweakAnimations: function () {

        }, // tweakAnimations()

        addHandlers: function () {

        }, // addHandlers()

        removeHandlers: function () {

        }, // removeHandlers()

        afterLoad: function () {
        	this.tweakAnimations();

        	this.update();

        	this.addHandlers();

        	this.$parent.append(this.$sprite);

        	this.loaded = true;

        	if (this.shown) {
        		this.show();
        	} else {
        		this.hide();
        	}

        	this.onload();
        }, // afterLoad()

        hide: function () {
			this.$sprite.addClass('hide');

			this.shown = false;
		}, // hide()

		show: function () {
			this.$sprite.removeClass('hide');

			this.shown = true;

			this.update();
		}, // show()

		setAnim: function (name, rewind) {
			if (rewind) {
				this.anims[name].rewind();
			}

			// We don't want to set _newAnimName if we're already playing this anim... don't want to cause a sleep to happen on our current anim if we're staying with it
			if (this._animName != name) {
				this._newAnimName = name;

				/*
				if (this.animSounds[name]) {
					BMO.audio.play(this.soundPrefix + this.animSounds[name]);
				}
				*/
			}
		},

		loadAnimSheets: function (callback) {
			var k,

				keys = [],

				fn = function (i) {
					this.addAnimSheet(
						keys[i],
						this.animSheets[keys[i]].src,
						this.animSheets[keys[i]].json,
						this.animSheets[keys[i]].offset,
						this.animSheets[keys[i]].sound,
						this.animSheets[keys[i]].cache,
						this.animSheets[keys[i]].persist,
						this.animSheets[keys[i]].animations
					);

					this.animSheets[keys[i]].json = null;

					i--;

					if (i >= 0) {
						setTimeout(function () {fn(i);}, this.sheetPreloadDelay);

					} else {
						callback();
					}
				}.use(this);

			for (k in this.animSheets) {
				keys.push(k);
			}

			fn(keys.length - 1);
		},

		addAnimSheet: function (name, src, json, offset, sound, cache, persist, animations) {
			var k,
				sheet,
				speed = 0.04;

			if (this.useCanvas) {
				sheet = new BMO.AnimationSheetCanvas({
					ctx: this.ctx,
					name: name,
					src: src,
					framesJSON: json,
					size: {x: this.size.x, y: this.size.y},
					offset: offset,
					cache: cache || false
				});

			} else {
				sheet = new BMO.AnimationSheetTZOne({
					name: name,
					src: src,
					framesJSON: json,
					size: {x: this.size.x, y: this.size.y},
					offset: offset,

					// Appears to negatively impact memory-related stability on iPad
					persist: false///persist || false
				});
			}

			this.animSheets[name] = sheet;

			// Run all Talking animations, including end transitions, at 15 FPS
			if (name.indexOf('Talking') != -1) {
				speed = 0.06;
			}

			this.addAnim(sheet, name, speed, sheet.defaultAnimation, false, sound);

			if (animations) {
				for (k in animations) {
					this.addAnim(sheet, k, speed, animations[k], false, k);
				}
			}

			if (sheet.$sheet) {
				this.$sprite.append(sheet.$sheet);
			}
		},

		addAnim: function (sheet, name, speed, frames, loop, sound) {
			this.anims[name] = new BMO.Animation({
				animSheet: sheet,
				speed: speed,
				frames: frames,
				loop: (typeof loop == 'undefined') ? true : loop,
				sound: (typeof sound == 'undefined') ? name : sound
			});

			this.animSounds[name] = ((typeof sound == 'undefined') ? name : sound);
		},

		hits: function (ent) {
			var box1 = ent.hitbox,
				box2 = this.hitbox;

			/* visualize hitbox for DOM sprites /*
			var $box = $('<div style="position: absolute; left: ' + (ent.pos.x + box1.x) + 'px; top: ' + (ent.pos.y + box1.y) + 'px; width: ' + box1.w + 'px; height: ' + box1.h + 'px; background: rgba(255, 0, 0, 0.5);"></div>');
			BMO.football.game.$container.append($box);
			$box = $('<div style="position: absolute; left: ' + (this.pos.x + box2.x) + 'px; top: ' + (this.pos.y + box2.y) + 'px; width: ' + box2.w + 'px; height: ' + box2.h + 'px; background: rgba(255, 0, 0, 0.5);"></div>');
			BMO.football.game.$container.append($box);
			*/

			return (
				ent.pos.x + box1.x + box1.w > this.pos.x + box2.x
				&& ent.pos.x + box1.x < this.pos.x + box2.x + box2.w
				&& ent.pos.y + box1.y + box1.h > this.pos.y + box2.y
				&& ent.pos.y + box1.y < this.pos.y + box2.y + box2.h
			);
		},

        update: function () {
        	var soundName,
        		playAudio = false,
        		animToSleep;

        	if (!this.loaded || !this.shown || BMO.Sprite.paused) {
        		return;
        	}

        	if (this._newAnimName && this._newAnimName != this._animName) {
        		if (this._anim) {
        			// Sleep current animation if both it and the new animation have different names AND don't share a common sheet
        			if (this.anims[this._newAnimName].animSheet.name != this.anims[this._animName].animSheet.name) {
        				if (this.lazyAnimSleep) {
        					this._animsToSleep.push(this._anim);

        				} else {
        					this._anim.sleep();
        				}
        			}
        		}

        		this._animName = this._newAnimName;
        		this._anim = this.anims[this._animName];
        		this._anim.lastFrame = false;
        		///this._anim.flip = this.flip;
        	}

        	if (this._anim) {
        		// Note: it seems like when I changed this to cue audio on frame 1 instead of frame 0 it caused playAudio to be true multiple times in a row since this update() method gets calls more frequently than the Sprite changes its animation frame, particularly for 15 FPS Talking animations... so it would be frame 1 for multiple calls to this update() and thus playAudio would be true multiple times
        		if (this.animSounds[this._animName] && this._anim.frame === 0 && this._anim.lastFrame !== 0) {
        			playAudio = true;
        		}

        		// If this animation is about to be shown for the first time, make sure we don't skip this update call... make sure this update call results in a showFrame()
        		if (this.lazyAnimSleep && this._animsToSleep.length && this._anim.animSheet.ready) {
        			this._anim.lastUpdate = 0;
        		}

        		this._anim.update();

        		if (this.lazyAnimSleep) {
	        		if (this._animsToSleep.length && this._anim.animSheet.ready) {
	        			while (this._animsToSleep.length) {	        				
	        				animToSleep = this._animsToSleep.pop();
	        				if (animToSleep != this._anim) {
	        					animToSleep.sleep();
	        				}
	        			}
	        		}
	        	}

        		if (playAudio) {
        			soundName = this.animSounds[this._animName];

        			// playAudio is only true if (this.animSounds[this._animName]) so we don't need to check that here again before checking for a length property
        			if (_.isArray(soundName)) {
        				// Pick random sound name
        				soundName = soundName[
	        					Math.floor(Math.random() * soundName.length)
	        				];
        			}

        			BMO.audio.play(this.soundPrefix + soundName);
        		}
        	}

        	/*
        	///
        	if (window.POKE > 0) {
                MARK('update ' + this._anim.frame);
                window.POKE--;
                if (window.POKE == 0) {
                    console.log('---');
                }
            }
            */

            
            if (this.isUpdate()) {
            	if (this.useGravity) {
            		this.vel.y += this.gravity;
            	}

            	this.pos.x += this.vel.x;
		        this.pos.y += this.vel.y;
            }

            if (!this.smoothMovement) {
            	this.pos.x = Math.round(this.pos.x);
            	this.pos.y = Math.round(this.pos.y);
            }

	        if (this.changed || this.last.x !== this.pos.x || this.last.y !== this.pos.y) {
	        	this.$sprite.css({
	        		'transform': 'scale(' + ((this.flip ? -1 : 1) * this.transformScale) + ', ' + this.transformScale + ') translate3d(' + ((this.flip ? -this.size.x : 0) + (this.flip ? -1 : 1) * this.pos.x) + 'px, ' + this.pos.y + 'px, 0)',
	        		'-webkit-transform': 'scale(' + ((this.flip ? -1 : 1) * this.transformScale) + ', ' + this.transformScale + ') translate3d(' + ((this.flip ? -this.size.x : 0) + (this.flip ? -1 : 1) * this.pos.x) + 'px, ' + this.pos.y + 'px, 0)'
	        	});
	        }
	    	
	       	this.last.x = this.pos.x;
	       	this.last.y = this.pos.y;

	       	if (this.isUpdate()) {
	       		this.lastUpdate = Date.now();
	       	}

	       	this.changed = false;
	    }, // update()

	    isUpdate: function () {
            return (Date.now() - this.lastUpdate > this.updateTiming);
	    },

	    destroy: function () {
	    	delete _sprites[this.uid];

	    	// TODO: probably ought to be destroying the Sheet objects?

	    	this.removeHandlers();
	    }
	}); // BMO.Sprite


	/**
	 *
	 */
	BMO.Sprite.paused = false;
	
}());