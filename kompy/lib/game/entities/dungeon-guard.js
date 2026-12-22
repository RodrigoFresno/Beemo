ig.module(
    'game.entities.dungeon-guard'
)
.requires(
    'game.entities.enemy'
)
.defines(function () {
    EntityDungeonGuard = EntityEnemy.extend({
        size: {x: 18 * ig.pScale, y: 52 * ig.pScale},
        offset: {x: 18 * ig.pScale, y: 0 * ig.pScale},
                
        animSheet: new ig.AnimationSheet('media/enemy_2.png', 38 * ig.pScale, 52 * ig.pScale),
        
        maxVel: {x: 48 * ig.pScale, y: 48 * ig.pScale},

        points: 1500,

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
                    size: {x: 12, y: 8},
                    offset: {x: -14, y: 25},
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