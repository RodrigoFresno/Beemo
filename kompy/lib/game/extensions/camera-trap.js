/**
 * Camera Trap
 * MIT License
 */

ig.module(
	'game.extensions.camera-trap'
)
.requires(
	'impact.game'
)
.defines(function() {
    ig.Game.inject({
        update: function () {
            this.parent();
            
            // Make camera follow the player
    		if (this.player) {
                ig.CameraTrap.trap(this, this.player);
    		}
        }
    });

     // Static
    ig.CameraTrap = {
        prevSettings: false,
        settings: false,
        
        namedTraps: {},
        
        addNamedTrap: function (name, trap) {
            this.namedTraps[name] = trap;
        },
        
        set: function (settings) {
            if (settings == 'false') {
                settings = false;
            }
            
            if (settings == 'previous') {
                var temp = this.settings;
                this.settings = this.prevSettings;
                this.prevSettings = temp;
                
            } else {
                if (typeof settings == 'string') {
                    var name = settings;
                    settings = this.namedTraps[name];
                    
                    if (!settings) {
                        throw 'No trap named: ' + name;
                    }
                }
                
                this.prevSettings = this.settings;
                this.settings = settings;
            }
            
            if (settings && typeof settings.yOffset == 'undefined') {
                this.settings.yOffset = 0;
            }
            
            if (this.settings) {
                this.settings.x2 = this.settings.x + this.settings.width - ig.system.width;
                this.settings.y2 = this.settings.y + this.settings.height - ig.system.height;
            }
        },
        
        trap: function (game, entity) {
            if (this.settings) {
                game.screen.x = (entity.pos.x - ig.system.halfWidth).limit(this.settings.x, this.settings.x2);
                game.screen.y = (entity.pos.y + this.settings.yOffset - ig.system.halfHeight).limit(this.settings.y, this.settings.y2);
                
            } else {
                game.screen.x = (entity.pos.x + 6 - ig.system.halfWidth).limit(0, game.collisionMap.pxWidth - ig.system.width);
                game.screen.y = (entity.pos.y - ig.system.halfHeight).limit(0, game.collisionMap.pxHeight - ig.system.height);
            }
        }
    };
});