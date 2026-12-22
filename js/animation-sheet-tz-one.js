(function () {
	
	"use strict";


    /**
     * Animation sheet that uses CSS transforms to attempt graphics acceleration
     * Uses single element instead of film strip method... less DOM complexity, at expense of latency
     */
	BMO.AnimationSheetTZOne = BMO.Class.extend({
		$sheet: null,

        name: '',

		src: '',

        persist: false,

        ready: false,

        wasSleeping: true,

		framesJSON: null,

        frameStyles: [],

		// Issue when 100% sprite dimensions are odd numbers, thus being fractional pixel values at 50% scale... creates problems for image scaling.  Falling back to transforming entire sprite down.  TODO: could also cut multiple PNGs at different resolutions
		imgScale: 1, // Downsample via background-size
		// transformScale: null, // Downsample via transform scale

		size: {x: 0, y: 0},

		offset: {x: 0, y: 0},

		count: 0,

		// Hash to find unique frames
		uniqueFrames: {},

		defaultAnimation: [],

        init: function (settings) {
        	$.extend(this, settings);

        	// if (this.transformScale === null) {
			//     this.transformScale = BMO.scale;
        	// }

        	if (!this.$sheet) {
				this.$sheet = $('<div></div>');
		    }

		    this.$sheet.addClass('sheet frame tz');
            ///this.$sheet.addClass('sheet tz');///
            this.$sheet.attr('data-name', this.name);

            if (!this.persist) {
                this.$sheet.css('display', 'none');
            }

            ///TODO: testing
            ///this.$sheet.css('background-color', 'rgb(' + Math.floor(Math.random() * 255) + ', 0, 0)');

		    this.processFramesJSON(this.framesJSON);
        }, // init()

        processFramesJSON: function (json) {
        	var self = this,
        		html = '',
        		i = 0,
        		bgSize = (json.meta.size.w * self.imgScale),
        		hash,
                frameProps,
                spriteSourceSize,
                sourceSize;

        	self.count = 0;

            this.$sheet.css({
                'background-image': 'url(' + self.src + ')',
                /// 'background-size': bgSize + 'px'
            });

        	$.each(json.frames, function (key, val) {
                frameProps = val.f || val.frame;
                spriteSourceSize = val.spsz || val.spriteSourceSize;
                sourceSize = val.sz || val.sourceSize;

        		hash = self.getFrameHash(frameProps);

        		if (self.uniqueFrames[hash] || self.uniqueFrames[hash] === 0) {
        			self.defaultAnimation.push(self.uniqueFrames[hash]);

        		} else {
                    self.frameStyles.push({
                        'background-position': (-1 * frameProps.x * self.imgScale) + 'px ' + (-1 * frameProps.y * self.imgScale) + 'px',
                        'width': (frameProps.w * self.imgScale) + 'px',
                        'height': (frameProps.h * self.imgScale) + 'px',
                        'transform': 'translate3d(' + ((spriteSourceSize.x * self.imgScale) + Math.ceil((self.size.x - sourceSize.w) / 2) + self.offset.x) + 'px, ' + ((spriteSourceSize.y * self.imgScale) + Math.ceil((self.size.y - sourceSize.h) / 2) + self.offset.y) + 'px, 0)',
                        '-webkit-transform': 'translate3d(' + ((spriteSourceSize.x * self.imgScale) + Math.ceil((self.size.x - sourceSize.w) / 2) + self.offset.x) + 'px, ' + ((spriteSourceSize.y * self.imgScale) + Math.ceil((self.size.y - sourceSize.h) / 2) + self.offset.y) + 'px, 0)'
                    });

        			self.uniqueFrames[hash] = i;

        			self.defaultAnimation.push(i);

	        		i++;
        		}
        	});

        	self.count = i;

            // Prime the sheet so it is less of a change the first time it is moved into view
            this.$sheet.css(this.frameStyles[0]);

        	// No longer needed
        	json = null;
        	this.framesJSON = null;
        }, // processFramesJSON()

        getFrameHash: function (frame) {
        	// x/y coordinates in src image seem like enough to identify uniqueness
        	return frame.x + ',' + frame.y;
        }, // getFrameHash()

        showFrame: function (frame, lazy) {
            var self = this,
                prevTransform;

            if (frame == -1) {
                var css = {
                    '-webkit-transform': 'translate3d(-2000px, 0, 0)',
                    'transform': 'translate3d(-2000px, 0, 0)'
                };

                if (!this.persist) {
                    css.display = 'none';
                }

                this.$sheet.css(css);

                this.wasSleeping = true;

            } else {
                if (this.wasSleeping && !this.persist) {
                    this.frameStyles[frame].display = 'block';

                    // The Iris animation is in this weird spot where it is lazified but runs when BMO.face's lazyAnimSleep is set to false
                    // If you go into Camera and exit Camera and then go back into Camera again the Iris animation had been sleeped, and lazy is true here for Iris, but the onload callback was never getting fired because the last image src was also the Iris anim so it was already loaded... hence we check for that now
                    if (lazy && BMO.AnimationSheetTZOne.image.src.indexOf(this.src) == -1) {
                        this.ready = false;

                        BMO.AnimationSheetTZOne.image.onload = function () {
                            self.ready = true;
                        };
                        BMO.AnimationSheetTZOne.image.src = this.src;

                    } else {
                        this.ready = true;
                    }
                }

                if (!this.ready) {
                    prevTransform = this.frameStyles[frame]['-webkit-transform'];
                    this.frameStyles[frame]['-webkit-transform'] = 'translate3d(-1999px, -1px, 0)';
                    this.frameStyles[frame]['transform'] = 'translate3d(-1999px, -1px, 0)';
                }

                this.$sheet.css(this.frameStyles[frame]);

                if (this.wasSleeping && !this.persist) {
                    delete this.frameStyles[frame].display;
                }

                if (prevTransform) {
                    this.frameStyles[frame]['-webkit-transform'] = prevTransform;
                    this.frameStyles[frame]['transform'] = prevTransform;
                }

                this.wasSleeping = false;
            }
        } // showFrame()
	}); // BMO.AnimationSheetTZOne


    BMO.AnimationSheetTZOne.image = new Image();
	
}());