(function () {
	
	"use strict";

	BMO.Animation = BMO.Class.extend({
		animSheet: null,

		frames: [],

		speed: 1,
		lastUpdate: 0,

		frame: 0,
        lastFrame: false,

		loop: true,

		loopCount: 0,

        sound: false,

        lazy: false,

        init: function (settings) {
        	$.extend(this, settings);

        	this.sleep();
        }, // init()

        lazyify: function () {
            // Duplicate first frame
            var frame = this.frames[0];
            this.frames.unshift(frame);

            this.lazy = true;
        },

        sleep: function () {
        	this.animSheet.showFrame(-1);
        }, // sleep()

        rewind: function () {
        	this.frame = 0;
        	this.loopCount = 0;
            this.lastUpdate = 0;

            // Was there a reason I wasn't setting lastFrame to false here?!?!
            // Not setting it to false seems like it could cause problems where you set an animation but it's lastFrame was still 0 for some reason, and then it wouldn't get properly woken up from sleep.
            ///this.lastFrame = false;
            // Oh, Sprite seems to do this in update()
        }, // rewind()

        update: function () {
        	var now = Date.now();

        	if (now - this.lastUpdate > this.speed * 1000) {
                // false == 0, so make sure to use === here
                if (this.lastFrame !== this.frame) {
                    this.animSheet.showFrame(this.frames[this.frame], this.lazy);
                }

        		this.lastUpdate = now;

                /*
                if (this.sound && this.frame == 0 && this.frame != this.lastFrame) {
                    BMO.audio.play(this.sound);
                }
                */

                this.lastFrame = this.frame;

        		this.frame++;

        		if (this.frame >= this.frames.length) {
        			if (this.loop) {
        				this.loopCount++;
	        			this.frame = 0;

        			} else {
        				this.frame = this.frames.length - 1;
        				this.loopCount = 1;
        			}
        		}
        	}
        } // update()
	}); // BMO.Animation
	
}());