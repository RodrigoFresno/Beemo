(function () {

"use strict";


var ISTOUCH = (typeof document.body.ontouchstart != 'undefined');


/*!
/**
 * Carouselstronaut - It's out of this world!
 * 2011-2013 Zachstronaut LLC www.zachstronaut.com
 * Dual MIT and GPL license, same as jQuery: http://jquery.org/license/
 *
 * -April 2013, Modified for Zepto / iOS-Only use
 */
function Carouselstronaut($container, options) {
    this.$container = $container;
    this.options = options || null;

    this.init();
}

Carouselstronaut.prototype = {
    actionQueue: new ActionQueue(),
    
    init: function () {
        if (!this.$container || !this.$container.length || this.$container.hasClass('initialized')) {
            return;
        }

        var self = this,
        
            defaultOptions = {
                $prevnext: false,
                $indicator: false,
                marcopolo: false,
                forceLegacyPositioning: false,
                // forceLegacyAnimation: false,
                // legacyAnimationDuration: 500, 
                activeMover: 0,
                peekSpeed: 1
            };

        this.options = $.extend({}, defaultOptions, this.options);
        
        this.$prevnext = this.options.$prevnext;
        this.$indicator = this.options.$indicator;
        
        this.movers = [];

        this.$container.find('ul.mover').each(function () {
            self.movers.push(self.createMover($(this)));
        });
        
        if (this.movers.length == 0) {
            return;
        }
        
        this.initItemPlaces();

        this.initClasses();

        this.setActiveMover(this.options.activeMover);

        this.setListeners();

        this.$container.addClass('initialized');
    },
    
    createMover: function ($mover) {
        return new CarouselMover(this, $mover, this.options);
    },
    
    setActiveMover: function (i) {
        if (this.activeMover) {
            this.activeMover.$mover.removeClass('active');
        }
        
        this.activeMover = this.movers[i];
        
        this.activeMover.$mover.addClass('active');
    },
    
    initItemPlaces: function () {
        $.each(this.movers, function () {
            this.initItemPlaces();
        });
    },
    
    initClasses: function () {
        $.each(this.movers, function () {
            this.setClasses();
        });
    },
    
    mouseToTouchEvent: function (e, handler) {
    	var evt = {changedTouches: [{identifier: 1, pageX: e.pageX, pageY: e.pageY}], target: e.target};

    	handler.call(this, evt);
    },

    setListeners: function () {
        var self = this;

        if (ISTOUCH) {
            this.$container.get(0).addEventListener('touchstart', function (e) {self.startPeekHandler(e);}, false);
            document.body.addEventListener('touchmove', function (e) {self.movePeekHandler(e);}, false);
            document.body.addEventListener('touchend', function (e) {self.endPeekHandler(e);}, false);

        } else {
            this.$container.bind('mousedown', function (e) {
                // Don't start peeking with right-clicks
                if (typeof e.button != 'undefined' && e.button != 0) {
                    return;
                }
                
                self.mouseToTouchEvent(e, self.startPeekHandler);
            });
            $(document).bind('mousemove', function (e) {self.mouseToTouchEvent(e, self.movePeekHandler);});
            $(document).bind('mouseup', function (e) {self.mouseToTouchEvent(e, self.endPeekHandler);});
        }

        this.$container.bind('swipeLeft', function (e) {self.flickHandler('left');});
        this.$container.bind('swipeRight', function (e) {self.flickHandler('right');});

        this.$container.bind('tap', function (e) {self.tapHandler(e);});

        if (this.$prevnext) {
            this.$prevnext.find('li').first().tap(function (e) {self.goPrev();});
            this.$prevnext.find('li').last().tap(function (e) {self.goNext();});
            this.$prevnext.find('a').click(function (e) {
                e.preventDefault();
            });
        }

        // TODO: is this fixed?
        if (this.$indicator) {
            this.$indicator.on('tap', 'a', function (e) {
                e.preventDefault();

                self.$indicator.find('li').removeClass('current');
                $(this).parent().addClass('current');

                self.activeMover.goToIndex($(this).attr('data-index'));
            });
        }
    },
    
    tapHandler: function (e) {
        this.goNext();
    },
    
    flickHandler: function (direction) {
        if (this.activeMover.count == 1) {
            return;
        }

        if (direction == 'right') {
            this.goPrev();
        } else if (direction == 'left') {
            this.goNext();
        }
    },
    
    startPeekHandler: function (e) {
        this.activeMover.startPeekHandler(e);
    },

    movePeekHandler: function (e) {
        this.activeMover.movePeekHandler(e);
    },

    endPeekHandler: function (e) {
        this.activeMover.endPeekHandler(e);
    },
    
    goNext: function () {
        this.activeMover.goNext();
    },

    goPrev: function () {
        this.activeMover.goPrev();
    }
}; // Carouselstronaut


/**
 *
 */
function CarouselMover(carousel, $mover, options) {
    this.carousel = carousel;
    this.$container = this.carousel.$container;
    this.$mover = $mover;
    this.options = options || null;
    
    this.init();
}

CarouselMover.prototype = {
    init: function () {
        var self = this,
        
            defaultOptions = {
                marcopolo: false,
            };

        this.options = $.extend({}, defaultOptions, this.options);
        
        this.$moverLis = this.$mover.find('li');

        this.count = this.$moverLis.length;

        this.initIndicator();

        this.index = 0;
        this.offsetPercent = 0;

        this.animating = false;

        this.peekOffset = false;
        this.prevPeekX = false;
        this.peeking = false;

        if (this.count <= 1) {
            return;
        }

    	this.$moverLis.each(function (i) {
            if ($(this).hasClass('current')) {
                self.goToIndex(i, true);
            }
        });
    },

    initIndicator: function () {
        // TODO: is this fixed?
        // TODO: is this multi-mover compatible?
        
        if (this.carousel.$indicator && this.carousel.$indicator.length) {
            this.carousel.$indicator.empty();

            for (var i = 0; i < this.count; i++) {
                this.carousel.$indicator.append('<li><a data-index="' + i + '" href="#"></a></li>');
            }
        }
    },
    
    initItemPlaces: function () {
        this.$moverLis.each(function (i) {
            $(this).css('left', (i * 100) + '%');
        });

        if (this.options.marcopolo) {
            var $prepend = this.$moverLis.last().clone().css('left', '-100%');
            var $append = this.$moverLis.first().clone().css('left', (this.count * 100) + '%');
            this.$mover.prepend($prepend);
            this.$mover.append($append);
            this.$moverLis = this.$mover.find('li');
            // Do not update this.count
        }
    },
    
    setClasses: function () {
        // TODO: is this fixed?
        
        if (this.carousel.$indicator && this.carousel.$indicator.length) {
            this.carousel.$indicator.find('li').removeClass('current');
            this.carousel.$indicator.find('li').eq(this.index % this.count).addClass('current');
        }
    },
    
    refresh: function () {
        this.init();

        this.initItemPlaces();

        this.setClasses();

        if (this.index == 0) {
            this.goToIndex(0, true);
        }
    },

    startPeekHandler: function (e) {
        if (!this.animating && e.changedTouches.length > 0) {
            this.peeking = true;
            this.prevPeekX = e.changedTouches[0].pageX;
            this.peekOffset = 0;
            
        } else if (e.changedTouches.length > 0) {
            // I like this better when it doesn't queue up a ton actually.
            if (!$(e.target).is('a') && $(e.target).parents('a').length == 0) {
                this.carousel.actionQueue.clear();
            }
        }
    },

    movePeekHandler: function (e) {
        if (this.peeking && !this.animating && e.changedTouches.length > 0) {
            this.peekOffset += this.options.peekSpeed * ((e.changedTouches[0].pageX - this.prevPeekX) / ((window.BeemoWeb && window.BeemoWeb.scale) || 1));
    		this.prevPeekX = e.changedTouches[0].pageX;

    		this.translatePeek();
        }
    },

    endPeekHandler: function (e) {
        if (this.peeking && !this.animating && e.changedTouches.length > 0) {
            if (this.count == 1) {
                this.goToIndex(this.index);
                return;
            }

            var p = (this.peekOffset / this.$container.width()) * 100;
            if (p > 33) {
                this.goPrev();
            } else if (p < -33) {
                this.goNext();
            } else {
                this.goToIndex(this.index);
            }
        }

        this.peeking = false;
    },

    translatePeek: function () {
        var peek = (this.peekOffset / this.$container.width()) * 100;
        if (Math.abs(peek) > 99) {
            peek = 99 * (peek / Math.abs(peek));
        }

        if (this.options.forceLegacyPositioning) {
            this.$mover.css('left', (this.offsetPercent + peek) + '%');

        } else {
            // TODO
            // this.$mover.translate3d((this.offsetPercent + peek) + '%', 0, 0);
        }
    },
    
    afterChange: function () {
        if (this.options.marcopolo) {
            this.setIndex(this.index);
            this.offsetPercent = this.index * -100;
            this.peekOffset = 0;
            this.translatePeek();
        }

        this.setClasses();

        this.animating = false;
        
        this.carousel.actionQueue.run();

        if (this.options.afterChangeCallback) {
            this.options.afterChangeCallback();
        }
    },

    setIndex: function (newIndex) {
        newIndex = newIndex % this.count;
        if (newIndex < 0) {
            newIndex = newIndex + this.count;
        }

        this.index = newIndex;
    },

    goOffsetIndex: function (delta) {
        this.goToIndex(this.index + delta);
    },
    
    goToIndex: function (index, noAnimate) {
        if (this.options.marcopolo) {
            this.index = index;

        } else {
            this.setIndex(index);
        }

        if ((this.offsetPercent + ((this.peekOffset / this.$container.width()) * 100)) == (this.index * -100)) {
            // transition won't fire callback if we are already at our destination value
            // and we don't want to set animating to true in that case
            return;
        }

        this.animating = true;

        this.offsetPercent = this.index * -100;

        var self = this;

        if (noAnimate) {
            if (this.options.forceLegacyPositioning) {
                this.$mover.css('left', this.offsetPercent + '%');

            } else {
                // TODO
            }

            this.afterChange();
            
        } else {
            this.$mover.addClass('snap');

            window.BeemoWeb.onTransitionEnd(this.$mover[0], function () {
                self.$mover.removeClass('snap');
                self.afterChange();
            }, 900);

            if (this.options.forceLegacyPositioning) {
                this.$mover.css('left', this.offsetPercent + '%');

            } else {
                // TODO
            }
        }
    },

    goNext: function () {
        var self = this;
        
        this.carousel.actionQueue.queueSame('next', function () {
            self.goToIndex(self.index + 1);
        });
        
        if (!this.animating) {
            this.carousel.actionQueue.run();
        }
    },

    goPrev: function () {
        var self = this;
        
        this.carousel.actionQueue.queueSame('prev', function () {
            self.goToIndex(self.index - 1);
        });
        
        if (!this.animating) {
            this.carousel.actionQueue.run();
        }
    }
}; // CarouselMover


/*!
/**
 * JiantCarousel
 * 2011-2013 Zachstronaut LLC www.zachstronaut.com
 * Dual MIT and GPL license, same as jQuery: http://jquery.org/license/
 *
 * -Fullscreen fixed position carousel
 * -Supports being resized by changing window dimensions and all the
 *   resizing/repositioning is off-loaded to 100% CSS! No JS processing delay!
 * -Move only +1/-1 via click, touch, flick, swipe, or prev/next arrows
 * -Loops and repeats at the ends
 */
function JiantCarousel($container, options) {
    this.$container = $container;
    this.options = options;
    
    this.init();
}

$.extend(JiantCarousel.prototype, Carouselstronaut.prototype, {
    createMover: function ($mover) {
        return new JiantCarouselMover(this, $mover, this.options);
    },
    
    activeMoverIndex: false,
    
    setActiveMover: function (i) {
        var self = this;
        
        if (this.activeMover) {
            this.actionQueue.clear();
            this.actionQueue.queueSame('category', function () {
                self.deactivateMover(self.activeMoverIndex);
                
                self.activeMoverIndex = i;
                self.activeMover = self.movers[i];
                self.activateMover(i, 501);
            });
            
            if (!this.activeMover.animating) {
                this.actionQueue.run();
            }
            
        } else {            
            this.activeMoverIndex = i;
            this.activeMover = this.movers[i];
            this.activateMover(i, 0);
        }
    },
    
    deactivateMover: function (i) {
        var mover = this.movers[i];
        
        mover.$mover.removeClass('active');
    },
    
    activateMover: function (i, delay) {
        var self = this,
            mover = this.movers[i];
        
        ///this.activeMover = this.movers[i];
        
        mover.$mover.addClass('active');
        
        self.actionQueue.run();
    },

    makeSelection: function () {
        this.actionQueue.clear();
        return this.activeMover.makeSelection();
    },
    
    tapHandler: function (e) {
        /*
        if (e.pageX - this.$container.offset().left < this.$container.width() * 0.25) {
            this.goPrev();

        } else {
            this.goNext();
        }
        */
        
        // If somebody taps left or right a bunch, and wants to stop the moving, they'll likely try to click the thing they want it to stop on... so if they click the carousel, cancel the queue of actions
        if (!$(e.target).is('a') && $(e.target).parents('a').length == 0) {
            this.actionQueue.clear();
        }
    }
}); // JiantCarousel


/**
 *
 */
function JiantCarouselMover(carousel, $mover, options) {
    this.carousel = carousel;
    this.$container = this.carousel.$container;
    this.$mover = $mover;
    this.options = options || null;
    
    this.init();
}

$.extend(JiantCarouselMover.prototype, CarouselMover.prototype, {
    initItemPlaces: function () {
        // If there's only two li's, will need to duplicate the lis
        // to make smooth marco polo navigation
        if (this.count == 2) {
            var clone1 = this.$moverLis.eq(0).clone();
            var clone2 = this.$moverLis.eq(1).clone();
            this.$mover.append(clone1);
            this.$mover.append(clone2);
            this.$moverLis = this.$mover.find('li');

            // TODO: this seems to cause probs when using indicators, not sure why I did this?
            // this.count = this.$moverLis.length;
        }
        
        // TODO: this is potentially a lot of DOM manipulation all at once
        var count = this.$moverLis.length,
            hCount = Math.round(this.$moverLis.length / 2);
        
        this.$moverLis.each(function (i) {
            // Split the items, half to the right and half to the left
            if (i < hCount) {
                $(this).css('left', (i * 100) + '%').addClass('inuse');
                
            } else {
                $(this).css('left', ((i - count) * 100) + '%').addClass('inuse');
            }
        });
    },

    makeSelection: function () {
        return this.$moverLis.eq(this.index % this.$moverLis.length) || $(null);
    },
    
    setClasses: function () {
        // TODO: faster probably to keep track of props and only set them if they've changed
        var $current = this.$moverLis.eq(this.index % this.$moverLis.length),
            $next = this.$moverLis.eq((this.index + 1) % this.$moverLis.length),
            $prev = this.$moverLis.eq((this.index - 1) % this.$moverLis.length);
        
        this.$moverLis.removeClass('current prev next');
        
        this.setDeltaClasses(0, $current);

        $current.addClass('current');

        if (this.count > 1) {
            this.setDeltaClasses(-1, $prev);
            this.setDeltaClasses(1, $next);
            // this.setDeltaClasses(-2);
            // this.setDeltaClasses(2);

            $next.addClass('next');
            $prev.addClass('prev');
        }
        
        CarouselMover.prototype.setClasses.apply(this);
    },
    
    setDeltaClasses: function (delta, $el) {
        $el = $el || this.$moverLis.eq((this.index + delta) % this.$moverLis.length);
        
        if (this.options.forceLegacyPositioning) {
            $el.css('left', (-this.offsetPercent + 100 * delta) + '%');
            
        } else {
            // TODO
            // $el.translate3d((-this.offsetPercent + 100 * delta) + '%', 0, 0);
        }
    },
    
    goOffsetIndex: function (delta) {
        var d = delta;
        
        if (delta < 0 && delta > -8) {
            d -= 2; // Covers 3-up scenario
            while (d++) {
                this.setDeltaClasses(d);
            }
            
        } else if (delta > 0 && delta < 8) {
            d += 2;
            while (d--) {
                this.setDeltaClasses(d);
            }
        }
        
        CarouselMover.prototype.goOffsetIndex.apply(this, arguments);
    }
    
    /* Breaks indicators, not sure why I ever wanted it this way? /*
    setIndex: function(newIndex) {
        this.index = newIndex;
    }*/
}); // JiantCarouselMover




/*!
/**
 * RollingJiantCarousel
 * 2011-2013 Zachstronaut LLC www.zachstronaut.com
 * Dual MIT and GPL license, same as jQuery: http://jquery.org/license/
 */
function RollingJiantCarousel($container, options) {
    this.$container = $container;
    this.options = options;
    
    this.init();
}

$.extend(RollingJiantCarousel.prototype, JiantCarousel.prototype, {
    createMover: function ($mover) {
        return new RollingJiantCarouselMover(this, $mover, this.options);
    }
}); // RollingJiantCarousel


/**
 *
 */
function RollingJiantCarouselMover(carousel, $mover, options) {
    this.carousel = carousel;
    this.$container = this.carousel.$container;
    this.$mover = $mover;
    this.options = options || null;
    
    this.init();
}

$.extend(RollingJiantCarouselMover.prototype, JiantCarouselMover.prototype, {
    init: function () {
        JiantCarouselMover.prototype.init.apply(this);

        this.options.rolling.setContent(0, this.$moverLis.eq(0));
        this.options.rolling.setContent(1, this.$moverLis.eq(1));
        this.options.rolling.setContent(2, this.$moverLis.eq(2));
        this.options.rolling.setContent(-2, this.$moverLis.eq(3));
        this.options.rolling.setContent(-1, this.$moverLis.eq(4));
    },

    afterChange: function () {
        JiantCarouselMover.prototype.afterChange.apply(this);

        this.setContent(this.contentOffset);
    },

    setContent: function (offset) {
        var liIndex = (this.index % this.count) + offset;
        if (liIndex >= this.count) {
            liIndex -= this.count;

        } else if (liIndex < 0) {
            liIndex += this.count;
        }

        this.options.rolling.setContent(offset, this.$moverLis.eq(liIndex));
    },

    goNext: function () {
        var self = this;
        
        this.carousel.actionQueue.queueSame('next', function () {
            self.goToIndex(self.index + 1);

            self.options.rolling.index = (self.options.rolling.index + 1) % self.options.rolling.count;
            self.contentOffset = 2;
        });
        
        if (!this.animating) {
            this.carousel.actionQueue.run();
        }
    },

    goPrev: function () {
        var self = this;
        
        this.carousel.actionQueue.queueSame('prev', function () {
            self.goToIndex(self.index - 1);

            self.options.rolling.index--;
            if (self.options.rolling.index < 0) {
                self.options.rolling.index = self.options.rolling.count - 1;
            }
            self.contentOffset = -2;
        });
        
        if (!this.animating) {
            this.carousel.actionQueue.run();
        }
    }
}); // RollingJiantCarouselMover




/**
 *
 */
function ActionQueue() {
    var queue = [];
    
    this.freeze = false;
    
    this.add = function (name, fn) {
        if (queue.length >= 3) {
            return;
        }

        queue.push([name, fn]);
    };
    
    this.queueSame = function (name, fn) {
        if (name != this.peek()) {
            this.clear();
        }
        
        this.add(name, fn);
    };
    
    this.peek = function () {
        if (queue.length) {
            return queue[0][0];
        }
        
        return false;
    };
    
    this.clear = function () {
        queue = [];
    };
    
    this.run = function () {
        if (!this.freeze && queue.length) {
            ((queue.shift()[1])());
        }
    };
} // ActionQueue


window.Carouselstronaut = Carouselstronaut;
window.JiantCarousel = JiantCarousel;
window.RollingJiantCarousel = RollingJiantCarousel;

}());