ig.module(
    'game.entities.sewer-guard'
)
.requires(
    'game.entities.enemy'
)
.defines(function () {
    EntitySewerGuard = EntityEnemy.extend({
        size: {x: 18 * ig.pScale, y: 50 * ig.pScale},
        offset: {x: 23 * ig.pScale, y: 0 * ig.pScale},
                
        animSheet: new ig.AnimationSheet('media/enemy_3.png', 44 * ig.pScale, 50 * ig.pScale),
        
        maxVel: {x: 64 * ig.pScale, y: 64 * ig.pScale},

        points: 2500,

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
                    size: {x: 16, y: 9},
                    offset: {x: -18, y: 23},
                    wiggleOffset: {x: -4, y: 0},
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