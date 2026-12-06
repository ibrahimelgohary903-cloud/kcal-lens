/* Settings sections: each group opens and closes, and the choice is remembered. */
(function () {
  var KEY = 'kl.setsec';
  var open = {};
  try { open = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { open = {}; }

  function secs() { return document.querySelectorAll('#tab-settings .sec'); }

  function paint() {
    var all = secs();
    for (var i = 0; i < all.length; i++) {
      var s = all[i], id = s.getAttribute('data-sec');
      var on = (open[id] === undefined) ? (id === 'appearance') : !!open[id];
      s.classList.toggle('open', on);
      var ch = s.querySelector('.gchev');
      if (ch) ch.textContent = on ? '\u2212' : '+';
      var hd = s.querySelector('.grp');
      if (hd) hd.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
  }

  function wire() {
    var all = secs();
    for (var i = 0; i < all.length; i++) {
      (function (s) {
        var hd = s.querySelector('.grp');
        if (!hd || hd.dataset.wired) return;
        hd.dataset.wired = '1';
        hd.onclick = function () {
          var id = s.getAttribute('data-sec');
          open[id] = !s.classList.contains('open');
          try { localStorage.setItem(KEY, JSON.stringify(open)); } catch (e) { }
          paint();
        };
      })(all[i]);
    }
  }

  window.__settingsPaint = function () { wire(); paint(); };
  wire();
  paint();
})();
