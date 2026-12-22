/**
 * Resizeable collision thinger
 * Blocker blocks things
 */

ig.module(
	'game.entities.blocker'
)
.requires(
	'impact.entity'
)
.defines(function () {
    EntityBlocker = ig.Entity.extend({
    	size: {x: 16 * ig.pScale, y: 16 * ig.pScale},
	    
    	_wmScalable: true,
    	_wmDrawBox: true,
    	_wmBoxColor: 'rgba(255, 0, 255, 0.5)',
	    
    	type: ig.Entity.TYPE.NONE,
    	collides: ig.Entity.COLLIDES.FIXED,
	
    	init: function (x, y, settings) {
            this.parent(x, y, settings);
    	}
    });
});