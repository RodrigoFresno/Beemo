ig.module(
    'game.extensions.lib'
)
.defines(function () {
    
    // global JS helpers
    
    window.offset = function (offset, sequence) {
        var i;
        
        i = sequence.length;
        
        while (i--) {
            sequence[i] += offset;
        }
        
        return sequence;
    };
    
    // https://gist.github.com/3838175
    window.resolve = function (obj, path) {
        var prop;

        path = path.split('.');

        while (obj = obj[path.shift()]) {
            prop = obj;
        }

        return prop;
    };
    
});