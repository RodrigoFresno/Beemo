ig.module(
	'game.entities.door-purple'
)
.requires(
    'game.entities.door'
)
.defines(function () {
    EntityDoorPurple = EntityDoor.extend({
        animSheet: new ig.AnimationSheet('media/door_purple.png', 44 * ig.pScale, 66 * ig.pScale),
    });
});