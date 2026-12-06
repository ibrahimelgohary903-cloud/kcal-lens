/* Accent colours: presets for one tap, or any colour the user picks.
   The choice is kept on the phone and repaints the buttons, the active tab, the charts and the summary page. */
(function () {
  var A = [
    { id: 'blue',   name: 'Blue',   a1: '#2aa8ff', a2: '#7b5cff', a3: '#ff7a3d' },
    { id: 'green',  name: 'Green',  a1: '#2fd07a', a2: '#12a48f', a3: '#ffc247' },
    { id: 'orange', name: 'Orange', a1: '#ffb03a', a2: '#ff6a5c', a3: '#ff4d94' },
    { id: 'violet', name: 'Violet', a1: '#a56bff', a2: '#ec5fa8', a3: '#ffb03a' },
    { id: 'teal',   name: 'Teal',   a1: '#22d3ee', a2: '#3b82f6', a3: '#a56bff' },
    { id: 'red',    name: 'Red',    a1: '#ff5a5f', a2: '#e11d48', a3: '#ffb03a' }
  ];

  function hex2rgb(h) {
    h = String(h || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function norm(h) {
    var c = hex2rgb(h);
    if (!c) return null;
    return '#' + c.map(function (v) { var s = v.toString(16); return s.length === 1 ? '0' + s : s; }).join('');
  }
  function save(v) { try { localStorage.setItem('kl.accent', JSON.stringify(v)); } catch (e) { } }

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem('kl.accent') || '"blue"');
      if (v && typeof v === 'object' && v.a1) {
        return { id: v.id || 'custom', a1: norm(v.a1) || '#2aa8ff', a2: norm(v.a2) || '#7b5cff', a3: norm(v.a3) || '#ff7a3d' };
      }
      var p = null;
      for (var i = 0; i < A.length; i++) if (A[i].id === v) p = A[i];
      return p || A[0];
    } catch (e) { return A[0]; }
  }

  function apply() {
    var a = read(), r = document.documentElement.style;
    var c1 = hex2rgb(a.a1), c2 = hex2rgb(a.a2);
    r.setProperty('--a1', a.a1);
    r.setProperty('--a2', a.a2);
    r.setProperty('--a3', a.a3 || '#ff7a3d');
    r.setProperty('--a1rgb', c1 ? c1.join(',') : '42,168,255');
    r.setProperty('--a2rgb', c2 ? c2.join(',') : '123,92,255');
  }

  function repaint(settingsToo) {
    if (settingsToo && window.renderSettings) window.renderSettings();
    if (window.renderToday) window.renderToday();
    if (window.renderProgress) window.renderProgress();
    if (window.renderProfile) window.renderProfile();
  }

  /* a readable partner colour: rotate the hue by 38 degrees, keep the weight */
  function partner(hex) {
    var c = hex2rgb(hex);
    if (!c) return '#7b5cff';
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    var h = 0, s = 0, l = (mx + mn) / 2;
    if (d > 0) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    h = (h + 0.105) % 1;
    function hue2rgb(p, q, t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    var q2 = l < 0.5 ? l * (1 + s) : l + s - l * s, p2 = 2 * l - q2;
    var out = [hue2rgb(p2, q2, h + 1 / 3), hue2rgb(p2, q2, h), hue2rgb(p2, q2, h - 1 / 3)]
      .map(function (v) { var s2 = Math.round(v * 255).toString(16); return s2.length === 1 ? '0' + s2 : s2; });
    return '#' + out.join('');
  }

  function tooPale(hex) {
    var c = hex2rgb(hex);
    if (!c) return false;
    var l = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
    return l > 0.72;
  }

  window.ACCENTS = A;
  window.__accColors = read;
  window.__accent = function () { return read().id || 'custom'; };
  window.__applyAccent = apply;
  window.__hexToRgb = hex2rgb;
  window.__tooPale = tooPale;
  window.__autoPartner = partner;

  window.__setAccent = function (id) {
    var a = A[0];
    for (var i = 0; i < A.length; i++) if (A[i].id === id) a = A[i];
    save(a.id);
    apply();
    repaint(true);
    if (window.toast) toast('Accent: ' + a.name);
  };

  /* which: 'a1' accent, 'a2' second colour, 'a3' highlight */
  window.__setAccentColor = function (which, hex) {
    var h = norm(hex);
    if (!h || ['a1', 'a2', 'a3'].indexOf(which) < 0) return;
    var a = read();
    var next = { id: 'custom', a1: a.a1, a2: a.a2, a3: a.a3 };
    next[which] = h;
    save(next);
    apply();
    repaint(false);
  };

  window.__matchAccent = function () {
    var a = read();
    save({ id: 'custom', a1: a.a1, a2: partner(a.a1), a3: a.a3 });
    apply();
    repaint(true);
  };

  apply();
})();
