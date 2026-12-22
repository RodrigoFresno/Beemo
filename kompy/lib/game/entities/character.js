ig.module(
    'game.entities.character'
)
.requires(
    'game.entities.base',
    'game.entities.child-hitbox'
)
.defines(function () {
    EntityCharacter = EntityBase.extend({
        size: {x: 32 * ig.pScale, y: 32 * ig.pScale},
        offset: {x: 0 * ig.pScale, y: 0 * ig.pScale},
        
        flippedOffset: null,
        unflippedOffset: null,
        
        type: ig.Entity.TYPE.NONE,

        frameOffset: 0,
        
        zIndex: 30,
        
        // animSheet: new ig.AnimationSheet('media/sprites.png', 32 * ig.pScale, 32 * ig.pScale),
        
        // String name of currentAnim object
        anim: 'idle',

        nextAnim: '',

        // Only used by player right now to change animations
        weapon: '',
        lastWeapon: '',

        deflecting: false,
        
        flip: false,
        showFlip: true,

        health: 1,

        bodyHitbox: null,
        weaponHitbox: null,
        
        // For more Dragon Warrior style (and you probably need to set friction to zero for this kind of movement)
        walkVel: 44 * ig.pScale,
        
        // Use with acceleration based movement
        maxVel: {x: 96 * ig.pScale, y: 96 * ig.pScale},
        friction: {x: 300, y: 300},
        
        init: function (x, y, settings) {
            this.parent(x, y, settings);
            
            if (typeof this.name == 'undefined') {
                this.name = 'id' + this.id;
            }

            this.unflippedOffset = ig.copy(this.offset);
            this.flippedOffset = ig.copy(this.offset);
            this.flippedOffset.x = this.animSheet.width - this.size.x - this.offset.x;
        },
        
        createAnimations: function () {
            this.addAnim('idle', 1, [4]);
            this.addAnim('walking', 1, [0]);
            this.addAnim('jump', 1, [0]);
        },
        
        checkChild: function (box, other) {
        },

        hit: function () {
            return false;
        },

        fell: function () {
            return false;
        },

        kill: function  () {
            if (this.bodyHitbox) {
                this.bodyHitbox.kill();
            }

            if (this.weaponHitbox) {
                this.weaponHitbox.kill();
            }

            this.parent();
        },

        update: function () {
            if (ig.game.freeze) {
                this.vel.x = 0;
                this.vel.y = 0;
                this.accel.x = 0;
                this.accel.y = 0;
            }

            if (this.pos.y > ig.game.backgroundMaps[0].pxHeight - this.size.y) {
                this.fell();
            }

            if (this.deflecting) {
                this.accel.x = 0;
            }

            var nextAnim = '';
            
            if (this.vel.x > 0) {
                if (!this.deflecting) {
                    this.flip = true;
                }
                
                nextAnim = 'walking';

            } else if (this.vel.x < 0) {
                if (!this.deflecting) {
                    this.flip = false;
                }
                
                nextAnim = 'walking';
            }

            if (this.deflecting && this.vel.x == 0) {
                this.deflecting = false;
            }

            if (!this.standing && this.mode != 'death') {
                nextAnim = 'jump';
            }

            this.nextAnim = this.nextAnim || nextAnim;
            
            this.parent();

            this.nextAnim = '';

            if (this.bodyHitbox) {
                this.bodyHitbox.setPos(this.pos.x, this.pos.y);
            }

            if (this.weaponHitbox) {
                this.weaponHitbox.setPos(this.pos.x, this.pos.y);
            }
        },
    	
        determineAnim: function () {
            // if (this.currentAnim == this.anims.blink && this.currentAnim.loopCount < 1) {
            //     this.nextAnim = 'blink';
            // }

            var anim;

            if (this.nextAnim) {
                anim = this.nextAnim;
                
            } else {
                anim = 'idle';
            }

            if (anim && anim != this.anim || this.lastWeapon != this.weapon) {
                this.anim = anim;

                if (this.weapon) {
                    anim = this.weapon + '-' + anim;
                }

                this.currentAnim = this.anims[anim];
                this.currentAnim.rewind();
            }

            if (this.showFlip) {
                if (this.flip) {
                    this.offset.x = this.flippedOffset.x;
                } else {
                    this.offset.x = this.unflippedOffset.x;
                }

                this.currentAnim.flip.x = this.flip;
            }

            this.lastWeapon = this.weapon
        }
    });
});