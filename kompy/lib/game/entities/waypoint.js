/**
 * Waypoint
 *
 * Keys for Weltmeister:
 *
 * speed
 *      Speed entity will travel to get TO this waypoint. Zero means entity sets its own speed
 *      Default: 0
 *
 * wait
 *      Time in seconds that entity will wait once it reaches this waypoint
 *      Default: 0
 *
 */

ig.module(
	'game.entities.waypoint'
)
.requires(
    'game.extensions.constants',
	'impact.entity'
)
.defines(function () {
    EntityWaypoint = ig.Entity.extend({
    	size: {x: 16 * ig.pScale, y: 16 * ig.pScale},
	    
    	_wmDrawBox: true,
    	_wmBoxColor: 'rgba(255, 196, 196, 0.7)',
	    
	    speed: 0,
	    wait: 0,
	    
    	type: ig.Entity.TYPE.NONE,
    	collides: ig.Entity.COLLIDES.NEVER,
	
    	update: function () {}
    });
});