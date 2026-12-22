/**
 * Portal
 *
 * Edited from Biolab Disaster Entity Pack's Trigger Entity by Zachary Johnson on Sat Oct 22 23:23:09 CDT 2011.
 *
 * == Biolab Disaster Entity Pack
 * 
 * This pack contains some of Biolab Disaster's entities. Most of them are
 * used for logic purposes only and thus are not visible in the game. The
 * two exceptions are EntityMover and EntityDebris - these also require 
 * the graphics in the media/ directory.
 * 
 * See the source for each of the entities for a description of what they
 * do and how to use them.
 * 
 * Many entities work in conjunction with the EntityTrigger entity: they
 * have a special triggeredBy() method, that is usually called by such
 * a trigger.
 * 
 * The source code for these entities is licensed under the MIT License:
 * http://www.opensource.org/licenses/mit-license.php
 *
 * This entity calls the triggeredBy( entity, trigger ) method of one target.
 * #entity# is the entity that triggered this trigger and #trigger# 
 * is the trigger entity itself.
 *
 * For this special Portal subclass of Trigger, only one target is allowed,
 * and that target should be another Portal.  The TRIGGERING entity will be
 * moved in the map to the coordinates of the target portal.
 * 
 * 
 * Keys for Weltmeister:
 *
 * exitOffset.x, exitOffset.y
 *      Offset from portal center where entity should exit
 *      Default: 0, 0
 *
 * checks
 *      Specifies which type of entity can trigger this trigger. A, B or BOTH 
 *      Default: A
 * 
 * continuous
 *      Almost certainly should always be false!!!
 *      Whether or not this trigger should repeatly fire, or only once per check/uncheck
 *      Default: false
 *
 * wait
 *      Time in seconds before this trigger can be triggered again. Set to -1
 *      to specify "never" - e.g. the trigger can only be triggered once.
 *      Default: 0
 * 	
 * target.1
 *      Name of the entity whose triggeredBy() method will be called.
 *
 * follow
 *      Name of the entity that this target will follow.
 */

ig.module(
	'game.entities.portal'
)
.requires(
    'game.entities.trigger'
)
.defines(function () {
    EntityPortal = EntityTrigger.extend({
    	exitOffset: {x: 0, y: 0},
        
        wait: 0,
	    continuous: false,
	    
	    after: false,
	    
		init: function (x, y, settings) {
            this.parent(x, y, settings);
            
            // Why only allow one target?  I guess because portaling to two places makes no sense?
            // if (this.target) {
            //     this.target = {1: this.target[1]};
            // }
    	},
    	
        triggeredBy: function (other, trigger) {
            this.checkedTicker[other.name] = 1;
            this.checked[other.name] = true;
            
            var warp = (function (self, parentFunc) {
                return function () {
                    this.checkedTicker[other.name] = 1;
                    this.checked[other.name] = true;
                
                    var offsetFactor = 1;
                    if (other.name != 'player') {
                        offsetFactor = 2;
                    }
                    
                    other.currentWaypoint = null;
                
                    other.pos.x = this.pos.x - (other.size.x / 2 - this.size.x / 2).round() + this.exitOffset.x * offsetFactor;
                    other.pos.y = this.pos.y - (other.size.y / 2 - this.size.y / 2).round() + this.exitOffset.y * offsetFactor;
                    
                    if (other.name == 'player' && this.exitOffset.y > 0) {
                        other.direction = 'down';
                    }
                    
                    if (trigger.after) {
                        if (typeof trigger.after != 'function') {
                            trigger.after = resolve(window, trigger.after);
                        }
                        
                        if (typeof trigger.after == 'function') {
                            trigger.after();
                        }
                    }
                    
                    if (typeof parentFunc == 'function') {
                        parentFunc(other, trigger);
                    }
                }.bind(self);
            }(this, this.parent));
            
            if (other.name == 'player') {
                // //
                // // Mouse / Touch Control
                // //
                // ig.game.player.visit.x = false;
                // ig.game.player.visit.y = false;
                
            } else {
                warp();
            }
        }
    });
});