ig.module(
	'game.entities.waterfall'
)
.requires(
    'game.entities.base'
)
.defines(function () {
    EntityWaterfall = EntityBase.extend({
        size: {x: 36 * ig.pScale, y: 108 * ig.pScale},
        offset: {x: 0 * ig.pScale, y: 0 * ig.pScale},
        
        animSheet: new ig.AnimationSheet('media/waterfall.png', 36 * ig.pScale, 108 * ig.pScale),

        anim: 'idle',

        collides: ig.Entity.COLLIDES.NEVER,
        type: ig.Entity.TYPE.NONE,
        checkAgainst: ig.Entity.TYPE.NONE,

        zIndex: 50,

    	init: function (x, y, settings) {
    		this.parent(x, y, settings);
    		
    		this.determineAnim();
    	},
    	
    	createAnimations: function () {
    	    this.addAnim('idle', 0.1, [5, 4, 3, 2, 1, 0]);
    	}
    });
});