/**
 * Keys for Weltmeister:
 *
 * waypoint.1, waypoint.2 ... waypoint.n
 *      Names of the Waypoint entities that will be visited in order
 */

ig.module(
    'game.entities.npc'
)
.requires(
    'game.entities.character'
)
.defines(function () {
    EntityNpc = EntityCharacter.extend({
        friction: {x: 0, y: 0}, // So we can use simple constant velocity based movement
        
        collides: ig.Entity.COLLIDES.FIXED, // This lets NPCs push you, but you can't push NPCs or change their velocity
        
        waypoint: null,
        waypoints: [],
        currentWaypoint: null,
        waypointSpeed: null,
        skipBlockedWaypoint: false,
        prevWaypointDistance: 0,
        waitTimerWaypoint: null,
        
        init: function (x, y, settings) {
            this.parent(x, y, settings);
            
            // Transform the waypoint object into an ordered array of waypoints
    		this.waypoints = ig.ksort(this.waypoint);
        },
        
        update: function () {
    		if (this.currentWaypoint) {
    		    // If we're not stopped, issue velocity correction (in case we were bumped off our path)
    		    if (this.vel.x != 0 || this.vel.y != 0) {
                    var angle = this.angleTo(this.currentWaypoint);
        			this.vel.x = (Math.cos(angle) * this.waypointSpeed);
        			this.vel.y = (Math.sin(angle) * this.waypointSpeed);
        			
        			if (this.skipBlockedWaypoint) {
                        this.vel.x = this.vel.x.round();
                        this.vel.y = this.vel.y.round();
                    }
			    }
                
    		    var distance = this.distanceTo(this.currentWaypoint);
        		
        		// Close enough to waypoint, or overshot it
    		    if (distance > this.prevWaypointDistance || distance < 0.5) {
    		        this.pos.x = this.currentWaypoint.pos.x + this.currentWaypoint.size.x / 2 - this.size.x / 2;
        			this.pos.y = this.currentWaypoint.pos.y + this.currentWaypoint.size.y / 2 - this.size.y / 2;
        			
        			this.vel.x = 0;
        			this.vel.y = 0;
        			
        			this.waitTimerWaypoint = new ig.Timer(this.currentWaypoint.wait);
        			
        			this.reachedWaypoint(this.currentWaypoint);
        			
        			this.currentWaypoint = null;
        			this.waypoints.shift();
        		}
        		
        		this.prevWaypointDistance = distance;
    		}
    		
    		if (this.vel.x == 0 && this.vel.y == 0 && (!this.waitTimerWaypoint || this.waitTimerWaypoint.delta() >= 0)) {
    		    this.waitTimerWaypoint = null;
    		    
    		    if (this.currentWaypoint && this.skipBlockedWaypoint) {
    		        this.waitTimerWaypoint = new ig.Timer(this.currentWaypoint.wait);
        			
        			this.skippedWaypoint(this.currentWaypoint);
        			
    		        this.currentWaypoint = null;
        			this.waypoints.shift();
    		    }
    		    
    		    if (this.waypoints.length) {
		            this.currentWaypoint = ig.game.getEntityByName(this.waypoints[0]);
    		        this.prevWaypointDistance = this.distanceTo(this.currentWaypoint);

    		        var angle = this.angleTo(this.currentWaypoint);
    		        this.waypointSpeed = (this.currentWaypoint.speed * ig.pScale) || this.walkVel;
        			this.vel.x = (Math.cos(angle) * this.waypointSpeed).round();
        			this.vel.y = (Math.sin(angle) * this.waypointSpeed).round();
        			/// We round our inital velocities so that if we are skipping blocked waypoints
        			// we can come to a full stop on x and y and not be traveling some 0.01 velocity or something.
        			
    		    } else {
    		        this.outOfWaypoints();
    		    }
    		}
    		
    		this.parent();
        },
        
        outOfWaypoints: function () {},
        
        reachedWaypoint: function (waypoint) {},
        
        skippedWaypoint: function (waypoint) {}
    });
});