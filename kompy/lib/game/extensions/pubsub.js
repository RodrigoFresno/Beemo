/**
 * Pub-Sub
 * MIT License
 */

ig.module(
	'game.extensions.pubsub'
)
.defines(function () {
    
    ig.pub = function (name, evt) {
        var i;
        
        evt = evt || {};
        
        ig.subscribers[name] = ig.subscribers[name] || [];

        for (i = 0; i < ig.subscribers[name].length; i++) {
            ig.subscribers[name][i](evt);
        }
    };
    
    ig.sub = function (name, handler) {
        ig.subscribers[name] = ig.subscribers[name] || [];

        ig.subscribers[name].push(handler);
    };
    
    ig.unsub = function (name, handler) {
        var i, subscribers;

        subscribers = ig.subscribers[name];

        for (i = 0; i < subscribers.length; i++) {
            if (subscribers[i] == handler) {
                subscribers.splice(i, 1);
            };
        }
    };
    
    ig.subscribers = {};
    
});