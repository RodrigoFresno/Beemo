ig.module(
	'game.entities.pickup'
)
.requires(
    'game.entities.trigger'
)
.defines(function () {
    EntityPickup = EntityTrigger.extend({
        size: {x: 22 * ig.pScale, y: 22 * ig.pScale},
        offset: {x: 10 * ig.pScale, y: 10 * ig.pScale},

        _wmScalable: false,
        _wmDrawBox: false,

        wait: 0,
        
        animSheet: new ig.AnimationSheet('media/items.png', 42 * ig.pScale, 42 * ig.pScale),
                
        anim: 'key',
        animSet: false,

        gravityFactor: 0,

        // collides: ig.Entity.COLLIDES.NEVER,
        // type: ig.Entity.TYPE.B,
        // checkAgainst: ig.Entity.TYPE.A,
        zIndex: 10,

        pickup: true,

        doesUpdate: true,

        triggersSelf: true,
        
    	init: function (x, y, settings) {
    		this.parent(x, y, settings);
    		
            this.reset = function () {
                this.pos.x = x;
                this.pos.y = y;
            };
            
            this.createAnimations();

    		this.determineAnim();
    	},
    	
    	createAnimations: function () {
    	    this.addAnim('key', 0.3, [0, 1]);
            this.addAnim('hammer', 0.3, [2, 3]);
            this.addAnim('mace', 0.3, [4, 5]);
            this.addAnim('sword', 0.3, [6, 7]);
    	},
    	
    	determineAnim: function () {
    	    if (!this.animSet && this.anim) {
    	        this.currentAnim = this.anims[this.anim];
    	        this.animSet = true;
    	    }
    	},

        update: function () {
            if (ig.game.freeze) {

            }
            
            this.determineAnim();

            this.parent();
        },

        triggeredBy: function (other, trigger) {
            if (other.isBody) {
                other.parentEnt.checkChild(other, this);
            }
        }
    });
});