ig.module(
	'game.entities.door'
)
.requires(
    'game.entities.base'
)
.defines(function () {
    EntityDoor = EntityBase.extend({
        size: {x: 34 * ig.pScale, y: 66 * ig.pScale},
        offset: {x: 5 * ig.pScale, y: 0 * ig.pScale},
        
        animSheet: new ig.AnimationSheet('media/door_grey.png', 44 * ig.pScale, 66 * ig.pScale),

    	state: 'closed',
        anim: '',

        collides: ig.Entity.COLLIDES.NEVER,
        type: ig.Entity.TYPE.B,
        checkAgainst: ig.Entity.TYPE.NONE,

        door: true,
    	
    	init: function (x, y, settings) {
    		this.parent(x, y, settings);
    		
    		this.determineAnim();
    	},
    	
    	createAnimations: function () {
    	    this.addAnim('open', 0.05, [1, 2, 3, 4, 5], true);
    	    this.addAnim('closed', 1, [0]);
            this.addAnim('static_open', 1, [5]);
    	},
    	
    	determineAnim: function () {
            if (this.anim != this.state) {
                this.anim = this.state;
                this.currentAnim = this.anims[this.anim];
                this.currentAnim.rewind();
            }
        },

        isOpen: function () {
            return (this.state == 'open' && this.anims.open.loopCount > 0);
        }
    });
});