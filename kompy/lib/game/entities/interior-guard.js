ig.module(
    'game.entities.interior-guard'
)
.requires(
    'game.entities.enemy'
)
.defines(function () {
    EntityInteriorGuard = EntityEnemy.extend({
        size: {x: 20 * ig.pScale, y: 58 * ig.pScale},
        offset: {x: 26 * ig.pScale, y: 0 * ig.pScale},
                
        animSheet: new ig.AnimationSheet('media/enemy_4.png', 52 * ig.pScale, 58 * ig.pScale),
        
        maxVel: {x: 96 * ig.pScale, y: 96 * ig.pScale},

        points: 5000,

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
                    size: {x: 18, y: 8},
                    offset: {x: -20, y: 30},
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