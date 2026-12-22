/**
 * Trigger
 *
 * Edited from Biolab Disaster Entity Pack by Zachary Johnson.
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
 * This entity calls the triggeredBy( entity, trigger ) method of each of its
 * targets. #entity# is the entity that triggered this trigger and #trigger# 
 * is the trigger entity itself.
 * 
 * 
 * Keys for Weltmeister:
 * 
 * checks
 *      Specifies which type of entity can trigger this trigger. A, B or BOTH 
 *      Default: A
 * 
 * continuous
 *      Whether or not this trigger should repeatedly fire, or only once per check/uncheck
 *      Default: false
 *
 * wait
 *      Time in seconds before this trigger can be triggered again. Set to -1
 *      to specify "never" - e.g. the trigger can only be triggered once.
 *      Default: -1
 * 	
 * target.1, target.2 ... target.n
 *      Names of the entities whose triggeredBy() method will be called.
 *      Or, "run functionName"
 *
 * follow
 *      Name of the entity that this target will follow.
 *
 * trap.x, trap.y, trap.width, trap.height
 *      Must all be set... will update ig.CameraTrap if defined when triggered
 *
 */

ig.module(
	'game.entities.trigger'
)
.requires(
    'game.extensions.constants',
	'impact.entity'
)
.defines(function () {
    EntityTrigger = ig.Entity.extend({
    	size: {x: 16 * ig.pScale, y: 16 * ig.pScale},
	    
    	_wmScalable: true,
    	_wmDrawBox: true,
    	_wmBoxColor: 'rgba(196, 255, 0, 0.5)',
	
    	target: null,
    	wait: -1,
    	waitTimer: null,
    	canFire: true,
	
	    continuous: false,
	
	    checkedTicker: {},
	    checked: {},

        doesUpdate: false,

        triggersSelf: false,
	    
    	follow: null,
	    followEntity: null, // Reference to the entity that will be followed
	    followOffset: {x: 0, y: 0},
	    
    	type: ig.Entity.TYPE.NONE,
    	checkAgainst: ig.Entity.TYPE.A,
    	collides: ig.Entity.COLLIDES.NEVER,
	
    	init: function (x, y, settings) {
    		if (settings.checks) {
    			this.checkAgainst = ig.Entity.TYPE[settings.checks.toUpperCase()] || ig.Entity.TYPE.A;
    			delete settings.check;
    		}
		
    		this.parent(x, y, settings);
    		
    		this.waitTimer = new ig.Timer();
    	},
	
    	check: function (other) {
    	    var t, targetName, ent, func, entWasDisabled = false;
            
    	    if (this.canFire) {
        	    if (!this.continuous && typeof this.checked[other.name] != 'undefined' && this.checked[other.name]) {
        	        this.waitTimer.set(this.wait);
    	            
        	    } else if (this.waitTimer.delta() >= 0) {
        			if (typeof(this.target) == 'object') {
        				for (t in this.target) {
        				    targetName = this.target[t];
        				    
        				    // [r][u][n][ ]
        				    if (targetName[0] == 'r' && targetName[3] == ' ') {
        				        func = resolve(window, targetName.slice(4));
            				    
        				        if (typeof func == 'function') {
        				            func();
        				        }
        				        
        				    } else {
        				        ent = ig.game.getEntityByName(targetName);
        				        if (ent && ent.disable && ent.disable()) {
        				            entWasDisabled = true;
        				            
        				        } else if (ent && typeof(ent.triggeredBy) == 'function') {
            						ent.triggeredBy(other, this);
            					}
        				    }
        				}
        			}

                    if (this.triggersSelf) {
                        this.triggeredBy(other, this);
                    }

        			if (this.wait == -1 && !entWasDisabled) {
        				this.canFire = false;

        			} else {
        				this.waitTimer.set(this.wait);
        			}
        		}
    	    }
    	    
    	    this.checkedTicker[other.name] = 1;
    	    this.checked[other.name] = true;
    	},
    	
    	triggeredBy: function (other, trigger) {
    	    if (other == ig.game.player && ig.CameraTrap) {
			    ig.CameraTrap.set(trigger.trap);
			}
    	},
	
    	update: function () {
    	    for (var name in this.checkedTicker) {
                this.checkedTicker[name]--;
                
                if (this.checkedTicker[name] < 0) {
                    this.checked[name] = false;
                }
    	    }
    	    
	        if (!this.followEntity && this.follow) {
	            this.followEntity = ig.game.getEntityByName(this.follow);
	            
	            if (this.followEntity) {
	                this.followOffset.x = this.pos.x - this.followEntity.pos.x;
	                this.followOffset.y = this.pos.y - this.followEntity.pos.y;
	            }
	        }
	        
	        if (this.followEntity) {
	            this.pos.x = this.followEntity.pos.x + this.followOffset.x;
	            this.pos.y = this.followEntity.pos.y + this.followOffset.y;
	        }

            if (this.doesUpdate) {
                this.parent();
            }
    	}
    });
});