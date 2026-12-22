ig.module(
    'game.entities.enemy'
)
.requires(
    'game.entities.character'
)
.defines(function () {
    EntityEnemy = EntityCharacter.extend({
        zIndex: 30,
        
        mode: '',

        points: 500,

        turnAtWall: true,

        atWallCount: 0,

        xDirection: -1,

        hidden: false,

        deathClipName: 'kompy_enemy_death',

        triggeredBy: function (other, trigger) {
            this.hidden = false;

            this.mode = 'roam';
        },

        update: function () {
            if (this.mode == 'roam') {
                this.accel.x = this.xDirection * 300;

                if (this.vel.x == 0) {
                    this.atWallCount++;

                } else{
                    this.atWallCount = 0;
                }

                if (this.atWallCount > 4) {
                    this.atWallCount = 0;
                    this.xDirection *= -1;
                }

            } else if (this.mode == 'death') {
                this.nextAnim = 'death';

                this.accel.x = 0;
                this.vel.x = 0;

                if (this.anims.death.loopCount > 0) {
                    this.kill();
                }
            }

            if (this.xDirection > 0) {
                this.flip = true;
            }

            this.parent();

            if (this.weaponHitbox) {
                if (this.anim == 'walking' && this.anims.walking.frame == 1) {
                    this.weaponHitbox.wiggle = true;

                } else {
                    this.weaponHitbox.wiggle = false;
                } 
            }

            this.accel.x = 0;
        },

        checkChild: function (box, other) {
            if (this.mode == 'death' || this.hidden) {
                return;
            }

            // This method is being called from the player's checkChild because their weapon hit something
            // If it is hitting the enemy body hit box, then they are dead
            if (box == this.bodyHitbox) {
                this.hit();

            // If player's weapon hit the enemy's weapon, deflect them
            // BUT, only do this if player is attacking enemy face on... we don't want deflect behavior
            // if the player weapon hit box hits the enemy weapon hit box from behind
            } else if (box == this.weaponHitbox && this.flip != other.parentEnt.flip) {
                this.vel.x = 150 * (this.flip ? -1 : 1);

                this.deflecting = true;
            }
        },

        hit: function () {
            if (this.mode == 'death') {
                return false;
            }

            this.mode = 'death';
            BMO.audio.play(this.deathClipName);

            if (BMO.kompy.view) {
                BMO.kompy.view.updateScore(this.points);
            }

            return true;
        },

        fell: function () {
            if (this.mode == 'death') {
                return false;
            }

            this.mode = 'death';

            return true;
        },

        createAnimations: function () {
            this.parent();

            this.addAnim('death', 0.1, [0, 0, 1, 2], true);
        },

        draw: function () {
            if (this.hidden && typeof wm == 'undefined') {
                return;
            }

            this.parent();
        }
    });
});