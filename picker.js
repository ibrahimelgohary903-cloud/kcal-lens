/* Colour picker: a real one. Saturation/value area, hue slider, hex field, presets, and a live
   preview on a sample button and a sample card, so the choice is made while looking at the app's
   own shapes. Opened from Settings, one sheet for each of the three colours. */
(function () {
  var open = false, which = 'a1', hex = '#2AA8FF', hue = 210, sat = 0.9, val = 1.0;
  var LBL = { a1: 'Accent colour', a2: 'Second colour', a3: 'Highlight' };
  var PRESETS = ['#2AA8FF', '#7B5CFF', '#FF7A3D', '#22C55E', '#EF4444', '#F59E0B', '#14B8A6', '#EC4899', '#0EA5E9', '#A3E635', '#8B5CF6', '#F97316'];

  function hx2rgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function rgb2hex(r, g, b) { function p(n) { n = Math.max(0, Math.min(255, Math.round(n))); return (n < 16 ? '0' : '') + n.toString(16); } return '#' + p(r) + p(g) + p(b); }
  function rgb2hsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
    if (d) {
      if (mx === r) h = ((g - b) / d) % 6;
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return [h, mx ? d / mx : 0, mx];
  }
  function hsv2hex(h, s, v) {
    var c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c, r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    return rgb2hex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var root, sv, svk, hueEl, huek, hexIn, prevBtn, prevCard, msg;

  function build() {
    if (root) return;
    root = el('div', 'cpk');
    root.id = 'cpk';
    root.hidden = true;
    root.innerHTML =
      '<div class="cpkw">' +
        '<div class="cpkh"><b id="cpkt">Accent colour</b><button class="ic sm" id="cpkx" aria-label="Close">' +
          '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
        '<div class="cpsv" id="cpsv"><div class="cpsvk" id="cpsvk"></div></div>' +
        '<div class="cphue" id="cphue"><div class="cphuek" id="cphuek"></div></div>' +
        '<div class="cprow">' +
          '<div class="cphex"><span>#</span><input id="cphex" maxlength="6" spellcheck="false" autocapitalize="characters"></div>' +
          '<button class="btn cpuse" id="cpuse">Use this colour</button>' +
        '</div>' +
        '<div class="cpprev">' +
          '<button class="cpbtn" id="cpprevbtn">Sample button</button>' +
          '<div class="cpcard"><b id="cpprevnum">1,450</b><span id="cpprevlbl">kcal today</span></div>' +
        '</div>' +
        '<div class="cppresets" id="cppresets"></div>' +
        '<p class="note" id="cpmsg"></p>' +
      '</div>';
    document.body.appendChild(root);
    sv = root.querySelector('#cpsv'); svk = root.querySelector('#cpsvk');
    hueEl = root.querySelector('#cphue'); huek = root.querySelector('#cphuek');
    hexIn = root.querySelector('#cphex'); prevBtn = root.querySelector('#cpprevbtn');
    prevCard = root.querySelector('.cpcard'); msg = root.querySelector('#cpmsg');

    root.querySelector('#cpkx').onclick = close;
    root.querySelector('#cpuse').onclick = function () { close(); };
    drag(sv, function (x, y, w, h) { sat = Math.max(0, Math.min(1, x / w)); val = 1 - Math.max(0, Math.min(1, y / h)); paint(); });
    drag(hueEl, function (x, y, w) { hue = Math.max(0, Math.min(359, x / w * 360)); paint(); });
    hexIn.oninput = function () {
      var v = hexIn.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
      hexIn.value = v.toUpperCase();
      if (v.length === 6) { hex = '#' + v; var hsv = rgb2hsv.apply(null, hx2rgb(hex)); hue = hsv[0]; sat = hsv[1]; val = hsv[2]; paint(false); }
    };

    var pr = root.querySelector('#cppresets');
    PRESETS.forEach(function (p) {
      var b = el('button', 'cpsw');
      b.style.background = p;
      b.setAttribute('aria-label', p);
      b.onclick = function () { hex = p; var hsv = rgb2hsv.apply(null, hx2rgb(p)); hue = hsv[0]; sat = hsv[1]; val = hsv[2]; paint(); };
      pr.appendChild(b);
    });
  }

  function drag(area, cb) {
    var on = false;
    function pos(e) {
      var r = area.getBoundingClientRect();
      var t = e.touches ? e.touches[0] : e;
      cb(t.clientX - r.left, t.clientY - r.top, r.width, r.height);
    }
    area.addEventListener('pointerdown', function (e) { on = true; try { area.setPointerCapture(e.pointerId); } catch (x) { } pos(e); e.preventDefault(); });
    area.addEventListener('pointermove', function (e) { if (on) { pos(e); e.preventDefault(); } });
    area.addEventListener('pointerup', function () { on = false; });
    area.addEventListener('pointercancel', function () { on = false; });
  }

  function paint(fromPicker) {
    if (fromPicker !== false) hex = hsv2hex(hue, sat, val);
    sv.style.background =
      'linear-gradient(to top, #000, rgba(0,0,0,0)), linear-gradient(to right, #fff, hsl(' + hue + ',100%,50%))';
    svk.style.left = 'calc(' + (sat * 100) + '% + ' + (10 - sat * 20) + 'px)';
    svk.style.top = 'calc(' + ((1 - val) * 100) + '% + ' + (10 - (1 - val) * 20) + 'px)';
    huek.style.left = (hue / 360 * 100) + '%';
    if (document.activeElement !== hexIn) hexIn.value = hex.replace('#', '').toUpperCase();
    prevBtn.style.background = hex;
    prevCard.style.borderColor = hex;
    prevCard.querySelector('b').style.color = hex;
    msg.textContent = (window.__tooPale && window.__tooPale(hex) && which === 'a1')
      ? 'That colour is very pale, so it is hard to read on the light theme.'
      : '';
    try { if (window.__setAccentColor) window.__setAccentColor(which, hex); } catch (e) { }
  }

  function openFor(k) {
    build();
    which = k || 'a1';
    root.querySelector('#cpkt').textContent = LBL[which] || 'Colour';
    var cur = '#2AA8FF';
    try { var a = window.__accColors ? window.__accColors() : null; if (a && a[which]) cur = a[which]; } catch (e) { }
    hex = cur;
    var hsv = rgb2hsv.apply(null, hx2rgb(hex));
    hue = hsv[0]; sat = hsv[1]; val = hsv[2];
    root.hidden = false;
    document.body.style.overflow = 'hidden';
    paint(false);
    open = true;
  }
  function close() {
    if (!root) return;
    root.hidden = true;
    document.body.style.overflow = '';
    open = false;
    if (window.renderSettings) renderSettings();
  }

  window.__openPicker = openFor;
  window.__pickerOpen = function () { return open; };
})();
