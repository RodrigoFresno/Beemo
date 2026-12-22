/**
 * Extra hitbox an entity can use for weapons or smaller body targets
 * TODO: make sure parent that creates these also kill()'s them
 */

ig.module(
	'game.entities.child-hitbox'
)
.requires(
	'impact.entity'
)
.defines(function () {
    EntityChildHitbox = ig.Entity.extend({
        // Used here to offset hitbox position relative to parent entity, rather than standard behavior.
        offset: {x: 0, y: 0},

    	size: {x: 16 * ig.pScale, y: 16 * ig.pScale},
	
        flippedOffset: {x: false, y: false},
        unflippedOffset: {x: false, y: false},

        showFlip: false,

        parentEnt: null,

        collides: ig.Entity.COLLIDES.NEVER,

        checkAgainst: ig.Entity.TYPE.NONE,

        zIndex: 50,

        wiggle: false,
        wiggleOffset: {x: 0, y: 0},

    	init: function (x, y, settings) {
            this.parent(x, y, settings);

            if (ig.debug) {
                this.colors.boxes = '#ff0';

            } else {
                this.draw = function () {};
            }

            this.offset = ig.copy(this.offset);

            this.resize(this.size, this.offset);
    	},

        resize: function (size, offset) {
            this.size.x = size.x;
            this.size.y = size.y;
            
            this.changeOffset(offset);
        },

        changeOffset: function (offset) {
            this.offset.x = offset.x;
            this.offset.y = offset.y;

            this.unflippedOffset.x = this.offset.x;
            this.unflippedOffset.y = this.offset.y;

            this.flippedOffset.x = (this.parentEnt.size.x - this.size.x) - this.offset.x;
            this.flippedOffset.y = this.offset.y;

            this.flipOffset();
        },

        flipOffset: function () {
            if (this.showFlip) {
                if (this.parentEnt.flip) {
                    this.offset.x = this.flippedOffset.x;
                } else {
                    this.offset.x = this.unflippedOffset.x;
                }
            }
        },

        setPos: function (x, y) {
            this.flipOffset();

            var wiggleX = 0,
                wiggleY = 0;

            if (this.wiggle) {
                wiggleX = (this.showFlip && this.parentEnt.flip) ? -this.wiggleOffset.x : this.wiggleOffset.x;
                wiggleY = this.wiggleOffset.y;
            }

            this.pos.x = x + this.offset.x + wiggleX;
            this.pos.y = y + this.offset.y + wiggleY;
        },

        check: function (other) {
            this.parentEnt.checkChild(this, other);
        },

        update: function () {}
    });
});