/* Voice notes kept with a saved meal.
   The note lives in its own storage key per meal, never inside the food log,
   so a full phone cannot break the log. Each note is cut to 10 seconds and
   turned into 8 kHz mono, and the oldest notes are dropped once the budget is full. */
(function () {
  var MAX_SEC = 10;
  var BUDGET = 2000000;          /* characters of base64 kept in total */
  var IDX = 'klv.idx';

  function idx() {
    try { var v = JSON.parse(localStorage.getItem(IDX) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function saveIdx(v) { try { localStorage.setItem(IDX, JSON.stringify(v)); } catch (e) { } }

  function b64bytes(b64) {
    var bin = atob(b64), n = bin.length, a = new Uint8Array(n);
    for (var i = 0; i < n; i++) a[i] = bin.charCodeAt(i);
    return a;
  }
  function bytesB64(u) {
    var s = '', chunk = 8192;
    for (var i = 0; i < u.length; i += chunk) s += String.fromCharCode.apply(null, u.subarray(i, i + chunk));
    return btoa(s);
  }

  /* cut to MAX_SEC and halve the rate to 8 kHz; returns the new base64 */
  function shrink(b64, secs) {
    var u = b64bytes(b64);
    if (u.length < 44) return { b64: b64, secs: Math.min(secs || 0, MAX_SEC) };
    var dv = new DataView(u.buffer);
    var ch = dv.getUint16(22, true) || 1, rate = dv.getUint32(24, true) || 16000, bits = dv.getUint16(34, true) || 16;
    if (bits !== 16) return { b64: b64, secs: Math.min(secs || 0, MAX_SEC) };
    var body = u.subarray(44);
    var frames = Math.floor(body.length / (2 * ch));
    var src = new Int16Array(frames);
    var bdv = new DataView(body.buffer, body.byteOffset, body.byteLength);
    for (var i = 0; i < frames; i++) src[i] = bdv.getInt16(i * 2, true);
    var limit = Math.min(frames, Math.floor(rate * MAX_SEC));
    var step = rate > 9000 ? 2 : 1;                 /* 16 kHz -> 8 kHz */
    var outN = Math.floor(limit / step);
    var out = new Int16Array(outN);
    for (var k = 0; k < outN; k++) {
      if (step === 2) out[k] = ((src[k * 2] + src[k * 2 + 1]) / 2) | 0;
      else out[k] = src[k];
    }
    var nr = rate / step;
    var buf = new ArrayBuffer(44 + outN * 2), o = new DataView(buf);
    function w(p, s) { for (var q = 0; q < s.length; q++) o.setUint8(p + q, s.charCodeAt(q)); }
    w(0, 'RIFF'); o.setUint32(4, 36 + outN * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    o.setUint32(16, 16, true); o.setUint16(20, 1, true); o.setUint16(22, 1, true);
    o.setUint32(24, nr, true); o.setUint32(28, nr * 2, true); o.setUint16(32, 2, true);
    o.setUint16(34, 16, true); w(36, 'data'); o.setUint32(40, outN * 2, true);
    for (var m = 0; m < outN; m++) o.setInt16(44 + m * 2, out[m], true);
    return { b64: bytesB64(new Uint8Array(buf)), secs: Math.min(MAX_SEC, Math.round(outN / nr)) };
  }

  function prune(keep) {
    var list = idx(), total = 0;
    list.forEach(function (x) { total += x.bytes || 0; });
    while (list.length > 1 && total > BUDGET) {
      var old = list.shift();
      if (old.id !== keep) {
        try { localStorage.removeItem('klv.' + old.id); } catch (e) { }
        total -= (old.bytes || 0);
      }
    }
    saveIdx(list);
  }

  window.VoiceStore = {
    MAX_SEC: MAX_SEC,
    save: function (id, b64, secs) {
      if (!id || !b64) return 0;
      var r = shrink(b64, secs);
      try { localStorage.setItem('klv.' + id, r.b64); } catch (e) { return 0; }
      var list = idx().filter(function (x) { return x.id !== id; });
      list.push({ id: id, bytes: r.b64.length, ts: Date.now() });
      saveIdx(list);
      prune(id);
      return r.secs;
    },
    get: function (id) { try { return localStorage.getItem('klv.' + id) || ''; } catch (e) { return ''; } },
    secs: function (id) {
      var l = idx(), s = 0;
      l.forEach(function (x) { if (x.id === id) s = x.secs || 0; });
      return s;
    },
    del: function (id) {
      try { localStorage.removeItem('klv.' + id); } catch (e) { }
      saveIdx(idx().filter(function (x) { return x.id !== id; }));
    },
    count: function () { return idx().length; }
  };
})();
