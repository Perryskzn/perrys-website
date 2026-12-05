// One video at a time: pause others when one starts, pause when scrolled away or the tab is hidden.
(function () {
  var vids = Array.prototype.slice.call(document.querySelectorAll('video'));
  if (!vids.length) return;
  vids.forEach(function (v) {
    v.addEventListener('play', function () {
      vids.forEach(function (o) { if (o !== v && !o.paused) o.pause(); });
    });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.intersectionRatio < 0.3 && !e.target.paused) e.target.pause();
      });
    }, { threshold: [0, 0.3] });
    vids.forEach(function (v) { io.observe(v); });
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) vids.forEach(function (v) { if (!v.paused) v.pause(); });
  });
  window.addEventListener('pagehide', function () {
    vids.forEach(function (v) { if (!v.paused) v.pause(); });
  });
})();
