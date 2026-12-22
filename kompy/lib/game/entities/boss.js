ig.module(
    'game.entities.boss'
)
.requires(
    'game.entities.enemy',
    'game.entities.fireball'
)
.defines(function () {
    EntityBoss = EntityEnemy.extend({
        size: {x: 48 * ig.pScale, y: 96 * ig.pScale},
        offset: {x: 16 * ig.pScale, y: 0 * ig.pScale},
                
        animSheet: new ig.AnimationSheet('media/boss.png', 80 * ig.pScale, 96 * ig.pScale),
        
        maxVel: {x: 96 * ig.pScale, y: 96 * ig.pScale},

        homePos: {x: false, y: false},

        points: 10000,

        hp: 3,

        wasJustHit: false,

        deathClipName: 'kompy_boss_defeated',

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

                /*
                this.weaponHitbox = ig.game.spawnEntity(EntityChildHitbox, x, y, {
                    name: this.name + '-weaponHitbox',
                    size: {x: 18, y: 8},
                    offset: {x: -21, y: 30},
                    showFlip: true,
                    parentEnt: this,
                    type: ig.Entity.TYPE.B
                });
                */
            }

            this.homePos = ig.copy(this.pos);

            this.mode = 'idle';
        },

        createAnimations: function () {
            this.parent();

            this.addAnim('idle', 1, [4]);
            this.addAnim('jump', 1, [7]);
            this.addAnim('walking', 0.1, [0, 1, 2, 3]);

            this.addAnim('attackhigh', 0.5, [9, 9, 9], true);
            this.addAnim('attacklow', 0.5, [8, 8, 8]), true;

            this.addAnim('death', 0.1, [10, 7, 7, 6, 5], true);

            this.addAnim('hurt', 0.2, [10, 7], true); 
        },

        triggeredBy: function (other, trigger) {
            this.hidden = false;

            this.mode = 'left';
        },

        determineAnim: function () {
            if ((this.nextAnim == 'hurt' || this.anim == 'hurt') && this.anims.hurt.loopCount < 1) {
                this.nextAnim = 'hurt';

            } else {
                if (this.anim == 'attackhigh' && this.anims.attackhigh.loopCount < 1) {
                    this.nextAnim = 'attackhigh';
                }

                if (this.anim == 'attacklow' && this.anims.attacklow.loopCount < 1) {
                    this.nextAnim = 'attacklow';
                }
            }

            this.parent();
        },

        hit: function () {
            if (!this.wasJustHit && this.anim != 'hurt' && this.nextAnim != 'hurt') {
                this.wasJustHit = 45;

                this.nextAnim = 'hurt';

                this.hp--;

                if (this.hp <= 0) {
                    this.parent();

                } else {
                    BMO.audio.play('kompy_boss_hit');
                }
            }
        },

        update: function () {
            var fireball;

            this.wasJustHit--;
            if (this.wasJustHit < 0) {
                this.wasJustHit = 0;
            }

            if (this.mode != 'idle' && this.mode != 'death') {
                if (this.pos.x < this.homePos.x - 75) {
                    this.pos.x = this.homePos.x - 75;
                    this.mode = 'right';

                } else if (this.pos.x > this.homePos.x + 75) {
                    this.pos.x = this.homePos.x + 75;
                    this.mode = 'left';
                }
            }
            
            if (Math.random() < 0.03 && this.mode == 'left' && !this.flip && this.anim.indexOf('attack') == -1 && this.anim != 'hurt' && this.nextAnim != 'hurt') {
                this.nextAnim = Math.random() < 0.5 ? 'attackhigh' : 'attacklow';

                if (this.nextAnim == 'attackhigh') {
                    fireball = {
                        x: this.pos.x,
                        y: this.pos.y + 18,
                        settings: {maxY: this.pos.y + 18}
                    };

                } else {
                    fireball = {
                        x: this.pos.x,
                        y: this.pos.y + 38,
                        settings: {maxY: this.pos.y + 58}
                    };
                }

                // this.anims[this.nextAnim].rewind();

                BMO.audio.play('kompy_boss_fireball');

                ig.game.spawnEntity(EntityFireball, fireball.x, fireball.y, fireball.settings);
            }

            this.accel.x = 0;

            if (this.anim == 'walking' || this.anim == 'idle') {
                if (this.mode == 'left') {
                    this.accel.x = -300;

                } else if (this.mode == 'right') {
                    this.accel.x = 300;
                }
            }
            
            this.parent();
        }
    });
});