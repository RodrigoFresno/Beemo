ig.module(
    'game.entities.player'
)
.requires(
    'game.entities.character'
)
.defines(function () {
    EntityPlayer = EntityCharacter.extend({
        size: {x: 11 * ig.pScale, y: 50 * ig.pScale},
        offset: {x: 42 * ig.pScale, y: 0 * ig.pScale},
        
        animSheet: new ig.AnimationSheet('media/kompy.png', 67 * ig.pScale, 50 * ig.pScale),

        collides: ig.Entity.COLLIDES.ACTIVE, // You can push anything else set to ACTIVE, but you can't push FIXED things

        zIndex: 40,

        flip: true,

        dead: 0,

        weapon: 'fist',

        wi: 0,
        weapons: [
            'fist',
            'sword',
            'hammer',
            'mace',
            'key'
        ],

        ticks: 0,

        weaponBoxes: {
            'fist': {
                size: {x: 8, y: 8},
                offset: {x: -15, y: 20}
            },
            'sword': {
                size: {x: 18, y: 8},
                offset: {x: -30, y: 20}
            },
            'hammer': {
                size: {x: 20, y: 8},
                offset: {x: -32, y: 20}
            },
            'mace': {
                size: {x: 24, y: 8},
                offset: {x: -42, y: 20}
            },
            'key': {
                size: {x: 8, y: 8},
                offset: {x: -15, y: 20}
            }
        },

        // gravityFactor: 0,///
        
        // //
        // // Mouse / Touch Control
        // //
        // visit: {x: false, y: false},

        // Freeze just the player
        freeze: false,

        princessed: false,
        
        init: function (x, y, settings) {
            this.parent(x, y, settings);

            if (ig.game.spawnEntity) {
                this.bodyHitbox = ig.game.spawnEntity(EntityChildHitbox, x, y, {
                    name: this.name + '-bodyHitbox',
                    size: {x: 17, y: 40},
                    offset: {x: -3, y: 0},
                    parentEnt: this,
                    type: ig.Entity.TYPE.A,
                    checkAgainst: ig.Entity.TYPE.B,
                    isBody: true
                });

                this.weaponHitbox = ig.game.spawnEntity(EntityChildHitbox, x, y, {
                    name: this.name + '-weaponHitbox',
                    size: this.weaponBoxes[this.weapon].size,
                    offset: this.weaponBoxes[this.weapon].offset,
                    showFlip: true,
                    parentEnt: this,
                    type: ig.Entity.TYPE.A,
                    checkAgainst: ig.Entity.TYPE.B
                });
            }
        },
        
        createAnimations: function () {
            this.parent();

            this.addAnim('deadhead', 1, [0]);

            this.addAnim('idle', 1, [4]);

            this.addAnim('fist-idle', 1, [4]);
            this.addAnim('fist-attack', 0.2, [2], true);
            this.addAnim('fist-jump', 1, [3]);
            this.addAnim('fist-walking', 0.1, [5, 6, 7, 8, 9]);

            this.addAnim('sword-idle', 1, [36]);
            this.addAnim('sword-attack', 0.2, [34], true);
            this.addAnim('sword-jump', 1, [35]);
            this.addAnim('sword-walking', 0.1, [37, 38, 39, 40, 41]);

            this.addAnim('hammer-idle', 1, [12]);
            this.addAnim('hammer-attack', 0.2, [10], true);
            this.addAnim('hammer-jump', 1, [11]);
            this.addAnim('hammer-walking', 0.1, [13, 14, 15, 16, 17]);

            this.addAnim('mace-idle', 1, [21]);
            this.addAnim('mace-attack', 0.1, [18, 19], true);
            this.addAnim('mace-jump', 1, [20]);
            this.addAnim('mace-walking', 0.1, [22, 23, 24, 25, 26]);

            this.addAnim('key-idle', 1, [28]);
            this.addAnim('key-attack', 0.2, [28], true);
            this.addAnim('key-jump', 1, [27]);
            this.addAnim('key-walking', 0.1, [29, 30, 31, 32, 33]);
        },

        hit: function () {
            // Don't do default behavior since we're doing something special if player dies
            // this.parent();

            if (this.dead) {
                return;
            }

            this.dying();
        },

        fell: function () {
            if (this.dead) {
                return;
            }

            this.dying();
        },

        dying: function () {
            if (this.dead == 0) {
                BMO.audio.stop('kompy_music');

                BMO.audio.play('kompy_death');
            }
            
            this.dead += 2;

            if (this.dead > 2) {
                this.dead *= 1.1;

                if (this.dead >= 100) {
                    ig.system.stopRunLoop();
                }

                return;
            }

            // TODO: does this zIndex change work?
            this.zIndex = 999;
            ig.game.sortEntitiesDeferred();

            BMO.kompy.view.died();

            ig.game.freeze = true;
        },

        // //
        // // Mouse / Touch Control
        // //
        // visitPoint: function (x, y) {
        //     x -= this.size.x / 2;
        //     y -= this.size.y;

        //     this.visit.x = x;
        //     this.visit.y = y;
        // },
        
        checkChild: function (box, other) {
            if (other.pickup) {
                var oldWeapon = this.weapon;

                this.weapon = other.anim;
                this.weaponHitbox.resize(this.weaponBoxes[this.weapon].size, this.weaponBoxes[this.weapon].offset);
                
                if (oldWeapon == 'fist') {
                    other.kill();

                } else {
                    other.anim = oldWeapon;
                    other.animSet = false;
                }

                if (this.weapon == 'key') {
                    BMO.audio.play('kompy_acquire_key');

                } else {
                    BMO.audio.play('kompy_acquire_weapon');
                }
                

            } else if (other.door) {
                if (this.weapon == 'key') {
                    this.weapon = 'fist';
                    other.state = 'open';

                    BMO.audio.play('kompy_door_open');

                } else if (other.isOpen() && box == this.bodyHitbox) {
                    if (BMO.kompy.view) {
                        BMO.kompy.view.loadLevel(ig.game.levelNum + 1);

                    } else {
                        ig.game.loadLevelDeferred(ig.game.levelNum + 1);
                    }
                }

            } else {
                // If something of the enemy's hit our body box, we die
                if (box == this.bodyHitbox) {
                    /// TODO: change this to dying/death check instead... player can't be killed by enemy in their death animation sequence (is this TODO done??)
                    if (other.parentEnt.mode != 'death' && !other.parentEnt.hidden) {
                        this.hit();
                    }

                } else if (box == this.weaponHitbox) {
                    // Wait for attack to be on last frame of animation because some attacks wind up (like mace)
                    if (this.anim == 'attack' && this.currentAnim.frame == this.currentAnim.sequence.length - 1) {
                        other.parentEnt.checkChild(other, box);
                    }
                }
            }
        },

        update: function () {
            if (this.ticks < 5) {
                this.ticks++;

                if (this.ticks == 5) {
                    $('#kompycanvas').trigger('kompyrunning');
                }
            }

            this.accel.x = 0;
            
            if (ig.input.state('left')) {
                this.accel.x = -600;
                //this.direction = 'left';

            } else if (ig.input.state('right')) {
                this.accel.x = 600;
                //this.direction = 'right';
            }

            if (this.vel.y == 0 && ig.input.pressed('attack') && this.weapon != 'key') {
                this.nextAnim = 'attack';

                if (this.anim != 'attack') {
                    BMO.audio.play('kompy_' + this.weapon);
                }
            }

            if (this.standing && ig.input.pressed('jump')) {
                this.vel.y = -350;
                BMO.audio.play('kompy_jump');
            }

            if (ig.input.pressed('weapon')) {
                this.wi++;
                this.weapon = this.weapons[this.wi % this.weapons.length];
                this.weaponHitbox.resize(this.weaponBoxes[this.weapon].size, this.weaponBoxes[this.weapon].offset);
            }
            
            if (this.freeze) {
                this.vel.x = 0;
                this.vel.y = 0;
                this.accel.x = 0;
                this.accel.y = 0;
            }
            
            // Parent handles ig.game.freeze
            if (this.dead) {
                this.dying();

            } else {
                this.parent();
            }
        },
        
        /*
        deadSquares: [],

        makeDeadSquares: function () {
            var sq,
                w = 75,
                h = 75,
                grid = [],
                ox = Math.round((w - this.size.x) / 2),
                oy = Math.round((h - this.size.y) / 2),
                x = this.pos.x - ox,
                y = this.pos.y - oy,
                row = 0,
                col = 0;

            for (y = 0; y < ig.system.height; y += h) {
                grid[row++] = [];

                for (x = 0; x < ig.system.width; x += w) {
                    grid[row][col++] = [x - ox, y - oy];
                }
            }

            while (???) {
                sq = [x, y, w, h];
                this.deadSquares.shift(sq);

                if ()
            }
        },
    */

        draw: function () {
            if (this.dead) {
                ig.system.context.fillStyle = 'rgba(255, 0, 0, ' + Math.min(1, this.dead / 100) + ')';
                ig.system.context.fillRect(0, 0, ig.system.width *  ig.system.scale, ig.system.height * ig.system.scale);

                /*
                ig.system.context.fillStyle = '#f00';
                for (var i = 0; i < this.deadSquares.length && i < this.dead; i++) {
                    ig.system.context.fillRect(this.deadSquares[i][0], this.deadSquares[i][1], this.deadSquares[i][2], this.deadSquares[i][3]);
                }
                */
            }
            
            this.parent();

            if (this.dead) {
                if (this.flip) {
                    this.anims.deadhead.flip.x = true;
                }

                // TODO: this is gonna be a pixel off on the y-axis sometimes, but will anybody really notice?
                this.anims.deadhead.draw(
                    this.pos.x - this.offset.x - ig.game._rscreen.x,
                    this.pos.y - this.offset.y - ig.game._rscreen.y
                );
            }
        },

        determineAnim: function () {            
            if (this.anim == 'attack' && this.currentAnim.loopCount < 1) {
                this.nextAnim = 'attack';
            }

            if (this.princessed) {
                this.nextAnim = 'idle';
            }

            this.parent();
        }
    });
});