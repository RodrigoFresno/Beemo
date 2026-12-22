ig.module(
	'game.entities.decoration'
)
.requires(
    'game.entities.base',
    'game.extensions.pubsub'
)
.defines(function () {
    EntityDecoration = EntityBase.extend({
        size: {x: 32 * ig.pScale, y: 32 * ig.pScale},
        offset: {x: 0 * ig.pScale, y: 0 * ig.pScale},
        
        animSheet: new ig.AnimationSheet('media/decorations.png', 32 * ig.pScale, 32 * ig.pScale),
        
    	_wmDrawBox: true,
    	_wmBoxColor: 'rgba(128, 128, 128, 0.33)',
        
        anim: 'torch',
        animSet: false,

        gravityFactor: 0,
        
    	init: function (x, y, settings) {
    		this.parent(x, y, settings);
    		
            this.reset = function () {
                this.pos.x = x;
                this.pos.y = y;
            };
            
    		this.determineAnim();
    	},
    	
    	createAnimations: function () {
    	    this.addAnim('torch', 0.15, [0, 1, 2]);
    	},
    	
    	determineAnim: function () {
    	    if (!this.animSet && this.anim) {
    	        this.currentAnim = this.anims[this.anim];
    	        this.animSet = true;
    	        
    	        this.size = {x: 32 * ig.pScale, y: 32 * ig.pScale};
                this.offset = {x: 0 * ig.pScale, y: 0 * ig.pScale};
                this.collides = ig.Entity.COLLIDES.NEVER;
                this.type = ig.Entity.TYPE.NONE;
                this.checkAgainst = ig.Entity.TYPE.NONE;
	            this.zIndex = 10;
	            
    	        switch (this.anim) {
    	            case 'torch':
                        this.zIndex = 1;
        	            break;
    	        }
    	        
    	        if (this.usize){
    	            if (typeof this.usize.x !== 'undefined') {
        	            this.size.x = this.usize.x;
        	        }
        	        if (typeof this.usize.y !== 'undefined') {
        	            this.size.y = this.usize.y;
        	        }
    	        }
                if (this.uoffset) {
                    if (typeof this.uoffset.x !== 'undefined') {
        	            this.offset.x = this.uoffset.x;
        	        }
        	        if (typeof this.uoffset.y !== 'undefined') {
        	            this.offset.y = this.uoffset.y;
        	        }
                }
                if (this.uzIndex) {
                    this.zIndex = this.uzIndex;
                }
    	    }
    	}
    });
});