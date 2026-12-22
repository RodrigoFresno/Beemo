ig.module(
    'game.entities.base'
)
.requires(
    'game.extensions.constants',
    'game.extensions.lib',
    'impact.entity'
)
.defines(function () {
    EntityBase = ig.Entity.extend({
        size: {x: 16 * ig.pScale, y: 16 * ig.pScale},
        offset: {x: 0 * ig.pScale, y: 0 * ig.pScale},
        
        collides: ig.Entity.COLLIDES.NEVER,

        type: ig.Entity.TYPE.NONE,

        frameOffset: 0, // Frame offset for defining animations
        
        state: '',
        
        zIndex: 10,
        
        _disabled: false,
        _disabledMethods: {},
        _disabledCollides: false,
        
        init: function (x, y, settings) {
            if (settings.disabled) {
                this.disable(true);

                // Deleting setting when in Weltmeister interferes with saving the setting in JSON
                if (typeof wm == 'undefined') {
                    delete settings.disabled;
                }
            }
            
            this.parent(x, y, settings);

            this.createAnimations();
        },
        
        disable: function (val) {
            if (typeof val === 'undefined') {
                return this._disabled;
            }
            
            var old = this._disabled;
            
            this._disabled = !!val;
            
            if (old != this._disabled && typeof wm == 'undefined') {
                if (this._disabled) {
                    this._disabledMethods.update = this.update;
                    this._disabledMethods.draw = this.draw;
                    this._disabledCollides = this.collides;
                    this.update = function () {};
                    this.draw = function () {};
                    this.collides = ig.Entity.COLLIDES.NEVER;
                    
                } else {
                    this.update = this._disabledMethods.update;
                    this.draw = this._disabledMethods.draw;
                    this.collides = this._disabledCollides;
                }
            }
        },
        
        createAnimations: function () {
            this.addAnim('idle', 1, [0]);
        },
        
        addAnim: function (name, frameTime, sequence, stop) {
            for (var i = 0; i < sequence.length; i++) {
                sequence[i] += this.frameOffset;
            }
            
            return this.parent(name, frameTime, sequence, stop);
    	},
        
        update: function () {
            if (ig.game.freeze) {

            }
            
            this.determineAnim();

            this.parent();
        },
        
        determineAnim: function () {
            this.currentAnim = this.anims.idle;
        }
    	
    });
});