ig.module(
    'game.entities.outer-guard'
)
.requires(
    'game.entities.enemy'
)
.defines(function () {
    EntityOuterGuard = EntityEnemy.extend({
        size: {x: 16 * ig.pScale, y: 42 * ig.pScale},
        offset: {x: 12 * ig.pScale, y: 0 * ig.pScale},
        
        animSheet: new ig.AnimationSheet('media/enemy_1.png', 32 * ig.pScale, 42 * ig.pScale),
        
        maxVel: {x: 32 * ig.pScale, y: 32 * ig.pScale},

        points: 500,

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

                this.weaponHitbox = ig.game.spawnEntity(EntityChildHitbox, x, y, {
                    name: this.name + '-weaponHitbox',
                    size: {x: 8, y: 8},
                    offset: {x: -9, y: 21},
                    wiggleOffset: {x: -1, y: 0},
                    showFlip: true,
                    parentEnt: this,
                    type: ig.Entity.TYPE.B
                });
            }
        },

        createAnimations: function () {
            this.parent();

            this.addAnim('idle', 1, [3]);
            this.addAnim('jump', 1, [0]);
            this.addAnim('walking', 0.1, [4, 5, 6, 7]);
        }
    });
});