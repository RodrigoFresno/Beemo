ig.module(
    'game.entities.fireball'
)
.requires(
    'game.entities.enemy'
)
.defines(function () {
    EntityFireball = EntityEnemy.extend({
        size: {x: 26 * ig.pScale, y: 6 * ig.pScale},
        offset: {x: 0 * ig.pScale, y: 26 * ig.pScale},
                
        animSheet: new ig.AnimationSheet('media/decorations.png', 32 * ig.pScale, 32 * ig.pScale),
        
        maxVel: {x: 96 * ig.pScale, y: 96 * ig.pScale},

        gravityFactor: 0,

        ttl: 30 * 30,

        maxY: 0,

        init: function (x, y, settings) {
            this.parent(x, y, settings);
            
            if (ig.game.spawnEntity) {
                this.bodyHitbox = ig.game.spawnEntity(EntityChildHitbox, x, y, {
                    name: this.name + '-bodyHitbox',
                    size: {x: this.size.x, y: this.size.y},
                    offset: {x: 0, y: 0},
                    parentEnt: this,
                    type: ig.Entity.TYPE.B
                });
            }
        },

        createAnimations: function () {
            this.parent();

            this.addAnim('idle', 0.3, [4, 5]);
        },

        determineAnim: function () {            
            this.currentAnim = this.anims.idle;
        },

        hit: function () {
        },

        handleMovementTrace: function () {
            var mx = this.vel.x * ig.system.tick,
                my = this.vel.y * ig.system.tick;

            this.pos.x += mx;
            this.pos.y += my;
        },

        update: function () {
            this.ttl--;
            if (this.ttl <= 0) {
                this.kill();
            }

            this.accel.x = -300;

            if (this.pos.y < this.maxY) {
                this.accel.y = 50;

            } else {
                this.accel.y = 0;
            }
            
            this.parent();
        }
    });
});