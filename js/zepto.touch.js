//     Zepto.js
//     (c) 2010-2012 Thomas Fuchs
//     Modifications to Touch Module, April 2013, Zachary Johnson, Zachstronaut LLC
//     Zepto.js may be freely distributed under the MIT license.

;(function($){
  var touch = {},
      lastTap = false,
      lastTapEl = false;/*,
    touchTimeout, tapTimeout, swipeTimeout,
    longTapDelay = 750, longTapTimeout*/

  $.touchOptions = {
      doubleTapSpeed: 400,        // two taps within this many ms is a double tap
      longTapSpeed: 2500,        // v3: was 1000 -- a slightly slow press on a module button produced no tap at all         // finger must be released after more than _longTapSpeed milliseconds to trigger longtap, and less than _longTapSpeed to trigger a tap
      tapMaxDeviance: 24,         // v3: was 13 screen px -- normal finger drift on a scaled-up button cancelled the tap         // finger must move less than _tapMaxDeviance pixels between start+end
      flickSpeed: 500,            // start+move_end must happen in less than _flickSpeed milliseconds
      flickMinDistance: 50,       // finger must move more than _flickMinDistance pixels (must be > _tapMaxDeviance)
      flickAxisMaxDeviance: 200   // must be less than this amount of change on Y access to trigger a left/right flick event, must be less than this amount of change on X access to trigger a up/down flick event
  };

  function parentIfText(node) {
    return 'tagName' in node ? node : node.parentNode
  }

  // function swipeDirection(x1, x2, y1, y2) {
  //   var xDelta = Math.abs(x1 - x2), yDelta = Math.abs(y1 - y2)
  //   return xDelta >= yDelta ? (x1 - x2 > 0 ? 'Left' : 'Right') : (y1 - y2 > 0 ? 'Up' : 'Down')
  // }

  function swipeDirection(dx, dy) {
    if (Math.abs(dy) < $.touchOptions.flickAxisMaxDeviance) {
      if (dx > $.touchOptions.flickMinDistance) {
        return 'Right';

      } else if (dx < -$.touchOptions.flickMinDistance) {
        return 'Left';
      }
    }
    
    if (Math.abs(dx) < $.touchOptions.flickAxisMaxDeviance) {
      if (dy > $.touchOptions.flickMinDistance) {
        return 'Down';

      } else if (dy < -$.touchOptions.flickMinDistance) {
        return 'Up';
      }
    }

    return false;
  }

  // function longTap() {
  //   // longTapTimeout = null
  //   if (touch.last) {
  //     touch.el.trigger('longTap')
  //     touch = {}
  //   }
  // }

  // function cancelLongTap() {
  //   if (longTapTimeout) clearTimeout(longTapTimeout)
  //   longTapTimeout = null
  // }

  function cancelAll() {
    // if (touchTimeout) clearTimeout(touchTimeout)
    // if (tapTimeout) clearTimeout(tapTimeout)
    // if (swipeTimeout) clearTimeout(swipeTimeout)
    // if (longTapTimeout) clearTimeout(longTapTimeout)
    // touchTimeout = tapTimeout = swipeTimeout = null//longTapTimeout = null
    touch = {}
  }

  $(document).ready(function(){
    var now;//, delta

    $(document.body)
      .bind('touchstart', function(e){
        now = Date.now();
        // delta = now - (touch.last || now)
        if (touch.el) { return; } // v3: one tracked finger; others don't steal the tap
        touch.id = e.changedTouches[0].identifier
        touch.el = $(parentIfText(e.changedTouches[0].target))
        // touchTimeout && clearTimeout(touchTimeout)
        touch.x1 = e.changedTouches[0].pageX
        touch.y1 = e.changedTouches[0].pageY
        // if (delta > 0 && delta <= 250) touch.isDoubleTap = true
        touch.last = now
        // longTapTimeout = setTimeout(longTap, longTapDelay)
      })
      // .bind('touchmove', function(e){
      //   cancelLongTap()
      //   touch.x2 = e.touches[0].pageX
      //   touch.y2 = e.touches[0].pageY
      //   if (Math.abs(touch.x1 - touch.x2) > 10)
      //     e.preventDefault()
      // })
      .bind('touchend', function(e){
        var newEvt, swipeDir;

        // v3: only the finger that started this tap can finish it
        if (!touch.el || e.changedTouches[0].identifier !== touch.id) { return; }

        // cancelLongTap()

        now = Date.now();

        touch.x2 = e.changedTouches[0].pageX;
        touch.y2 = e.changedTouches[0].pageY;

        touch.dx = touch.x2 - touch.x1;
        touch.dy = touch.y2 - touch.y1;

        if (now - touch.last < $.touchOptions.flickSpeed) {
          swipeDir = swipeDirection(touch.dx, touch.dy);

          if (swipeDir) {
            touch.el.trigger('swipe');
            touch.el.trigger('swipe' + swipeDir);
            touch = {};
          }
        }

        if (Math.abs(touch.dx) + Math.abs(touch.dy) < $.touchOptions.tapMaxDeviance) {
          if (now - touch.last < $.touchOptions.longTapSpeed) {
            var now = Date.now(),
                newEvt;

            if (lastTapEl && lastTapEl[0] == touch.el[0] && lastTap && now - lastTap < $.touchOptions.doubleTapSpeed) {
              newEvt = $.Event('doubleTap');
              newEvt.cancelTouch = cancelAll;
              touch.el.trigger(newEvt);

            }

            newEvt = $.Event('tap');

            newEvt.cancelTouch = cancelAll;
            touch.el.trigger(newEvt);
            lastTap = Date.now();
            lastTapEl = touch.el;
            touch = {}; // v3: free the tracked finger for the next tap

          } else {
            touch.el.trigger('longTap');
            touch = {};
          }
        }

        touch = {}; // v3: a dragged-off touch must not block the next tap


        /*
        // swipe
        if ((touch.x2 && Math.abs(touch.x1 - touch.x2) > 30) ||
            (touch.y2 && Math.abs(touch.y1 - touch.y2) > 30))

          swipeTimeout = setTimeout(function() {
            touch.el.trigger('swipe')
            touch.el.trigger('swipe' + (swipeDirection(touch.x1, touch.x2, touch.y1, touch.y2)))
            touch = {}
          }, 0)

        // normal tap
        else if ('last' in touch) {

          if () {
          }

            // delay by one tick so we can cancel the 'tap' event if 'scroll' fires
            // ('tap' fires before 'scroll')
            tapTimeout = setTimeout(function() {

              // trigger universal 'tap' with the option to cancelTouch()
              // (cancelTouch cancels processing of single vs double taps for faster 'tap' response)
              var event = $.Event('tap')
              event.cancelTouch = cancelAll
              touch.el.trigger(event)

              // trigger double tap immediately
              if (touch.isDoubleTap) {
                touch.el.trigger('doubleTap')
                touch = {}
              }

              // trigger single tap after 250ms of inactivity
              else {
                touchTimeout = setTimeout(function(){
                  touchTimeout = null
                  touch.el.trigger('singleTap')
                  touch = {}
                }, 250)
              }

            }, 0)

        }*/

      })
      .bind('touchcancel', cancelAll)

    // $(window).bind('scroll', cancelAll)
  })

  ;['swipe', 'swipeLeft', 'swipeRight', 'swipeUp', 'swipeDown', 'tap', 'longTap', 'doubleTap'].forEach(function(m){
    $.fn[m] = function(callback){ return this.bind(m, callback) }
  })
})(Zepto)
