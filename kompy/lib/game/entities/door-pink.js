ig.module(
	'game.entities.door-pink'
)
.requires(
    'game.entities.door'
)
.defines(function () {
    EntityDoorPink = EntityDoor.extend({
        size: {x: 40 * ig.pScale, y: 75 * ig.pScale},
        offset: {x: 5 * ig.pScale, y: 0 * ig.pScale},

        animSheet: new ig.AnimationSheet('media/door_pink.png', 50 * ig.pScale, 75 * ig.pScale),
    });
});