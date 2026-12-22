ig.module(
    'game.entities.princess'
)
.requires(
    'game.entities.character'
)
.defines(function () {
    EntityPrincess = EntityCharacter.extend({
        size: {x: 22 * ig.pScale, y: 58 * ig.pScale},

        zIndex: 30,

        animSheet: new ig.AnimationSheet('media/princess.png', 22 * ig.pScale, 58 * ig.pScale),

        createAnimations: function () {
            this.addAnim('idle', 1, [0]);
        },

        determineAnim: function () {
            this.currentAnim = this.anims.idle;
        },

        triggeredBy: function (other, trigger) {
            if (!ig.game.freeze) {
                ig.game.freeze = true;

                ig.game.player.princessed = true;

                BMO.kompy.view.setStateDelayed('win', 750);
            }
        }
    });
});