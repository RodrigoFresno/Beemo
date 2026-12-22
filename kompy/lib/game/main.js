ig.module(
	'game.main' 
)
.requires(
	'impact.game',
	// 'impact.font',
    // 'impact.debug.debug', /// TODO: disable debugging in production

    'game.extensions.lib',
    'game.extensions.pubsub',
	'game.extensions.constants',
	'game.extensions.camera-trap',
	
	// 'game.levels.test-zach', /// TODO: testing, remove!
	// 'game.levels.test-two', /// TODO: testing, remove!

	'game.levels.level-one',
	'game.levels.level-two',
	'game.levels.level-three',
	'game.levels.level-four',
	'game.levels.the-end'
)
.defines(function () {

BMO.kompy.Game = ig.Game.extend({
	// Load a font
	// fontHUD: new ig.Font('media/04b03.font.png'),
    
	// Store a shortcut to player entity
	player: null,
	
	freeze: false, // true to stop all Entities in their tracks
	
	gravity: 600,
	resetGravity: 600,

	levelNum: 1,

	levels: [
		false,					// 0
		
		// LevelLevelFour,///
		// LevelTheEnd,///
		// LevelTestZach,///

		LevelLevelOne,			// 1
		LevelLevelTwo,			// 2
		LevelLevelThree,		// 3
		LevelLevelFour,			// 4
		LevelTheEnd				// 5
	],

	init: function () {
	    // My debug defaults
        // ig.Entity._debugShowBoxes = true;
        // ig.Entity._debugShowVelocities = true;
        // ig.Entity._debugShowNames = true;
        
		ig.Map.inject({
		    init: function (tilesize, data) {
		    	// TODO: there may be different sizes that are more optimal between iphone and ipad screen sizes
		    	this.chunkSize = 1024;///130;

		        this.parent(tilesize, data);
		        
		        this.pxWidth = this.width * this.tilesize;
		        this.pxHeight = this.height * this.tilesize;
		    }
		});
		
		
		// Initialize your game here; bind keys etc.
		ig.input.bind(ig.KEY.LEFT_ARROW, 'left');
		ig.input.bind(ig.KEY.RIGHT_ARROW, 'right');
		ig.input.bind(ig.KEY.X, 'jump');
		ig.input.bind(ig.KEY.C, 'attack');

		/// TODO: testing
		ig.input.bind(ig.KEY.W, 'weapon');
		
		ig.system.halfWidth = ig.system.width / 2;
		ig.system.halfHeight = ig.system.height / 2;

		this.createCameraTraps();


		// Need to successfully destroy the game even if we quit (and destroy) the kompyview WHILE the game is still being loaded!
		if (BMO.kompy.pendingDestruction) {
			setTimeout(function () {this.destroy();}.use(this), 10);

		} else {
			BMO.kompy.game = this;

			setTimeout(function () {$('#kompycanvas').trigger('gamecreated');}, 10);
		}
	},

	loadLevel: function (number) {
		this.levelNum = number;

		this.player = null;

	    this.parent(this.levels[this.levelNum]);
	    // TODO: make sure level layers are preRender where appropriate
		
		this.player = this.getEntitiesByType(EntityPlayer)[0];
	},
	
	createCameraTraps: function () {
		///ig.CameraTrap.addNamedTrap('example', {x: 0, y: 0, width: 256, height: 208});
	},
	
	destroy: function () {
		ig.system.stopRunLoop();

		// TODO! Deallocate impact game stuff
	},

	update: function () {
		if (this.freeze) {
			this.gravity = 0;
			
		} else {
			this.gravity = this.resetGravity;
		}

		// Update all entities and backgroundMaps
		this.parent();

		if (BMO.kompy.view) {
			BMO.kompy.view.update();
		}
	},
	
	draw: function () {
		// Draw all entities and backgroundMaps
		this.parent();
        
        ///this.fontHUD.draw('Test', 8, 8);
	}
});

if (BMO.kompy.impactOnLoad) {
	BMO.kompy.impactOnLoad();
}

});