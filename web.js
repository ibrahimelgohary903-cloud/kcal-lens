/* Kcal Lens, web build glue.
   The app is the same code as the Android build. This file supplies the handful of things the
   Android shell used to provide (camera, microphone, share, the summary sheet) with browser
   equivalents, and adds what a web build needs of its own: the Home Screen first-run screen and
   meal reminders as a real calendar alarm. No key is ever asked for here. */
(function () {
  var W = window;
  var D = document;

  function standalone() {
    try {
      return (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches) || W.navigator.standalone === true;
    } catch (e) { return false; }
  }
  W.__WEB__ = true;
  W.__STANDALONE__ = standalone();

  function L() { try { return (W.__L && W.__L()) || 'en'; } catch (e) { return 'en'; } }
  var T = {
    en: {
      addT: 'Add Kcal Lens to your Home Screen',
      addWhy: 'Reminders and your log only work properly from the Home Screen icon.',
      addHow: 'In Safari: tap Share, then Add to Home Screen.',
      addLater: 'Continue in Safari anyway',
      addNow: 'It is on my Home Screen',
      remT: 'Meal reminders',
      remSub: 'Times, and a real alarm in your Calendar',
      remBody: 'An iPhone does not let a web page ring an alarm, so your meal reminders are added to the Calendar app instead, where they ring like any other alarm.',
      b: 'Breakfast', l: 'Lunch', d: 'Dinner',
      addIcs: 'Add to Calendar (.ics)',
      made: 'The file is ready. Open it and tap Add All.',
      pushNote: 'Notifications from the Home Screen icon come in the next version.',
      popup: 'Allow pop-ups so the summary can open.',
      aiT: 'Reading photos and voice notes',
      aiBody: 'Kcal Lens reads them on its own service. There is nothing to set up here.',
      aiOff: 'Reading photos and voice notes is not connected in this build yet.',
      aiSub: 'How Kcal Lens reads your food',
      ver: 'Web version'
    },
    ar: {
      addT: 'ضيف Kcal Lens على الشاشة الرئيسية',
      addWhy: 'التنبيهات والسجل بيشتغلوا صح من أيقونة الشاشة الرئيسية بس.',
      addHow: 'في سفاري: دوس على زر المشاركة، وبعدين إضافة إلى الشاشة الرئيسية.',
      addLater: 'كمّل في سفاري برضه',
      addNow: 'الأيقونة بقت على الشاشة الرئيسية',
      remT: 'منبه الوجبات',
      remSub: 'الأوقات، ومنبه حقيقي في التقويم',
      remBody: 'الآيفون مش بيسمح لصفحة إنها ترن منبه، فالمنبه بيتضاف في تطبيق التقويم وبيرن زي أي منبه.',
      b: 'الفطار', l: 'الغدا', d: 'العشا',
      addIcs: 'ضيفه في التقويم (.ics)',
      made: 'الملف جاهز. افتحه ودوس إضافة الكل.',
      pushNote: 'إشعارات من أيقونة الشاشة الرئيسية جاية في النسخة الجاية.',
      popup: 'اسمح بالنوافذ المنبثقة عشان الملخص يفتح.',
      aiT: 'قراءة الصور والملاحظات الصوتية',
      aiBody: 'Kcal Lens بيقراها من خدمته هو. مفيش حاجة تتظبط هنا.',
      aiOff: 'قراءة الصور والملاحظات الصوتية مش متوصلة في النسخة دي لسه.',
      aiSub: 'إزاي Kcal Lens بيقرا أكلك',
      ver: 'نسخة الويب'
    }
  };
  function t(k) { var l = L(); return (T[l] && T[l][k]) || T.en[k] || k; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- microphone ---------- */
  var rec = null;
  function b64(u8) {
    var s = '', c = 8192;
    for (var i = 0; i < u8.length; i += c) s += String.fromCharCode.apply(null, u8.subarray(i, i + c));
    return btoa(s);
  }
  function wavBytes(f32, sr) {
    var n = f32.length, o = new DataView(new ArrayBuffer(44 + n * 2));
    function w(p, s) { for (var i = 0; i < s.length; i++) o.setUint8(p + i, s.charCodeAt(i)); }
    w(0, 'RIFF'); o.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    o.setUint32(16, 16, true); o.setUint16(20, 1, true); o.setUint16(22, 1, true);
    o.setUint32(24, sr, true); o.setUint32(28, sr * 2, true); o.setUint16(32, 2, true); o.setUint16(34, 16, true);
    w(36, 'data'); o.setUint32(40, n * 2, true);
    for (var i = 0; i < n; i++) {
      var v = Math.max(-1, Math.min(1, f32[i]));
      o.setInt16(44 + i * 2, v < 0 ? v * 32768 : v * 32767, true);
    }
    return b64(new Uint8Array(o.buffer));
  }
  function resample(buf, from, to) {
    if (!from || from === to) return buf;
    var r = from / to, n = Math.floor(buf.length / r), out = new Float32Array(n);
    for (var i = 0; i < n; i++) out[i] = buf[Math.floor(i * r)];
    return out;
  }
  function stopTracks(s) { try { s.getTracks().forEach(function (x) { x.stop(); }); } catch (e) { } }

  function startRec() {
    if (rec) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (W.onRecErr) W.onRecErr('Recording is not available in this browser.');
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var mr;
      try {
        mr = (W.MediaRecorder && W.MediaRecorder.isTypeSupported && W.MediaRecorder.isTypeSupported('audio/mp4'))
          ? new W.MediaRecorder(stream, { mimeType: 'audio/mp4' })
          : new W.MediaRecorder(stream);
      } catch (e) {
        stopTracks(stream);
        if (W.onRecErr) W.onRecErr('Recording is not available in this browser.');
        return;
      }
      var chunks = [], t0 = Date.now();
      mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = function () {
        stopTracks(stream);
        var secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
        var blob = new Blob(chunks, { type: mr.mimeType || 'audio/mp4' });
        var AC = W.AudioContext || W.webkitAudioContext;
        var ac = new AC();
        blob.arrayBuffer().then(function (ab) {
          return new Promise(function (res, rej) {
            ac.decodeAudioData(ab, function (b) { res(b); }, function () { rej(new Error('decode')); });
          });
        }).then(function (buf) {
          var pcm = resample(buf.getChannelData(0), buf.sampleRate, 16000);
          try { ac.close(); } catch (e) { }
          rec = null;
          if (pcm.length < 8000) { if (W.onRecErr) W.onRecErr('Too short'); return; }
          if (W.onRec) W.onRec(wavBytes(pcm, 16000), secs);
        }).catch(function () {
          try { ac.close(); } catch (e) { }
          rec = null;
          if (W.onRecErr) W.onRecErr('Could not save that recording.');
        });
      };
      rec = { mr: mr };
      mr.start();
      if (W.onRecStart) W.onRecStart();
    }).catch(function (err) {
      var denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
      if (W.onRecDenied) W.onRecDenied(denied);
    });
  }
  function stopRec() {
    if (rec && rec.mr && rec.mr.state !== 'inactive') { try { rec.mr.stop(); } catch (e) { } }
  }

  /* ---------- camera and gallery ---------- */
  var camIn = null, galIn = null;
  function inputs() {
    if (camIn) return;
    function mk(capture) {
      var i = D.createElement('input');
      i.type = 'file';
      i.accept = 'image/*';
      if (capture) i.setAttribute('capture', 'environment');
      i.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none';
      i.onchange = function () {
        var f = i.files && i.files[0];
        i.value = '';
        if (!f) return;
        var r = new FileReader();
        r.onload = function () {
          var s = String(r.result || ''), k = s.indexOf(',');
          if (W.onPhoto) W.onPhoto(k >= 0 ? s.slice(k + 1) : s);
        };
        r.onerror = function () { if (W.onPhotoErr) W.onPhotoErr('Could not read that photo.'); };
        r.readAsDataURL(f);
      };
      D.body.appendChild(i);
      return i;
    }
    camIn = mk(true);
    galIn = mk(false);
  }
  function takePhoto() { inputs(); camIn.click(); }
  function pickPhoto() { inputs(); galIn.click(); }

  /* ---------- share and the summary sheet ---------- */
  function shareText(title, text) {
    if (navigator.share) { navigator.share({ title: title || 'Kcal Lens', text: text }).catch(function () { }); return; }
    try {
      navigator.clipboard.writeText(text);
      if (W.toast) toast('Copied');
    } catch (e) { if (W.toast) toast('Sharing is not available here.'); }
  }
  function doctorSheet(json) {
    try { localStorage.setItem('kl.doc.payload', json); } catch (e) { }
    var w = W.open('doctor.html?print=1', '_blank');
    if (!w) { if (W.toast) toast(t('popup')); }
  }
  function device() {
    var u = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(u);
    var v = (/OS (\d+)[._](\d+)/.exec(u) || []);
    return (ios ? 'iPhone' : 'Browser') + (v[1] ? ' - iOS ' + v[1] + '.' + v[2] : '') + (W.__STANDALONE__ ? ' (Home Screen)' : '');
  }

  W.AndroidApp = {
    startRec: startRec,
    stopRec: stopRec,
    takePhoto: takePhoto,
    pickPhoto: pickPhoto,
    shareText: shareText,
    doctorSheet: doctorSheet,
    device: device,
    versionName: function () { return W.WEB_VERSION || '1.9.0-web'; },
    setLang: function () { }
  };

  /* ---------- meal reminders as a calendar file ---------- */
  var RKEY = 'kl.rem';
  function times() {
    var d = { b: { on: 1, h: 9, m: 0 }, l: { on: 1, h: 14, m: 0 }, d: { on: 1, h: 20, m: 0 } };
    try {
      var s = JSON.parse(localStorage.getItem(RKEY) || 'null');
      if (s && s.b && s.l && s.d) return s;
    } catch (e) { }
    return d;
  }
  function saveTimes(o) { try { localStorage.setItem(RKEY, JSON.stringify(o)); } catch (e) { } }

  function ics() {
    var s = times(), now = new Date();
    var stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' +
      pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + pad(now.getUTCSeconds()) + 'Z';
    function day(h, m) {
      return now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + 'T' + pad(h) + pad(m) + '00';
    }
    var rows = [['b', t('b')], ['l', t('l')], ['d', t('d')]];
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kcal Lens//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    rows.forEach(function (r) {
      var m = s[r[0]];
      if (!m || !m.on) return;
      var m2 = (m.m + 30) % 60, h3 = m.h + (m.m + 30 >= 60 ? 1 : 0);
      out.push('BEGIN:VEVENT');
      out.push('UID:kcallens-' + r[0] + '-' + now.getTime() + '@kcal-lens');
      out.push('DTSTAMP:' + stamp);
      out.push('DTSTART:' + day(m.h, m.m));
      out.push('DTEND:' + day(h3 % 24, m2));
      out.push('RRULE:FREQ=DAILY');
      out.push('SUMMARY:' + r[1] + ' - Kcal Lens');
      out.push('BEGIN:VALARM');
      out.push('ACTION:DISPLAY');
      out.push('DESCRIPTION:' + r[1] + ' - Kcal Lens');
      out.push('TRIGGER:-PT0M');
      out.push('END:VALARM');
      out.push('END:VEVENT');
    });
    out.push('END:VCALENDAR');
    return out.join('\r\n') + '\r\n';
  }

  function downloadIcs() {
    var blob = new Blob([ics()], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = D.createElement('a');
    a.href = url;
    a.download = 'kcal-lens-reminders.ics';
    D.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
  }
  W.__kcalIcs = ics;

  /* ---------- the settings card for reminders ---------- */
  function renderRemind() {
    var host = D.getElementById('rmcard');
    if (!host) return;
    var s = times();
    host.innerHTML = '';
    function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    host.appendChild(el('h2', null, t('remT')));
    host.appendChild(el('p', 'note', t('remBody')));
    var rows = [['b', t('b')], ['l', t('l')], ['d', t('d')]];
    rows.forEach(function (r) {
      var m = s[r[0]];
      var row = el('div', 'row');
      row.style.cssText = 'align-items:center;justify-content:space-between;gap:10px;margin:6px 0';
      var lb = el('b', null, r[1]);
      var inp = D.createElement('input');
      inp.type = 'time';
      inp.step = 300;
      inp.value = pad(m.h) + ':' + pad(m.m);
      inp.style.cssText = 'max-width:130px';
      inp.onchange = function () {
        var v = String(inp.value || '').split(':');
        var h = parseInt(v[0], 10), mi = parseInt(v[1], 10);
        if (isNaN(h) || isNaN(mi)) { inp.value = pad(m.h) + ':' + pad(m.m); return; }
        m.h = h; m.m = mi; saveTimes(s);
      };
      row.appendChild(lb);
      row.appendChild(inp);
      host.appendChild(row);
    });
    var b = el('button', 'btn', t('addIcs'));
    b.style.width = '100%';
    b.style.marginTop = '10px';
    b.onclick = function () {
      downloadIcs();
      var n = D.getElementById('rmmsg');
      if (n) n.textContent = t('made');
    };
    host.appendChild(b);
    var msg = el('p', 'note', '');
    msg.id = 'rmmsg';
    host.appendChild(msg);
    host.appendChild(el('p', 'note', t('pushNote')));
  }

  function installRemindSection() {
    var st = D.getElementById('tab-settings');
    if (!st || D.getElementById('rmcard')) return;
    var sec = D.createElement('section');
    sec.className = 'sec';
    sec.setAttribute('data-sec', 'remind');
    sec.innerHTML =
      '<button class="grp" type="button"><span class="gico"><svg viewBox="0 0 24 24">' +
      '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/></svg></span>' +
      '<span class="gname">' + t('remT') + '<small>' + t('remSub') + '</small></span><i class="gchev">+</i></button>' +
      '<div class="gbody"><div class="card" id="rmcard"></div></div>';
    var notif = st.querySelector('.sec[data-sec="notif"]');
    if (notif) st.insertBefore(sec, notif); else st.appendChild(sec);
    renderRemind();
    if (W.__settingsPaint) W.__settingsPaint();
  }

  /* ---------- the first-run Home Screen screen ---------- */
  function firstRun() {
    if (standalone()) return;
    try { if (sessionStorage.getItem('kl.web.skip') === '1') return; } catch (e) { }
    var d = D.createElement('div');
    d.id = 'homescr';
    d.setAttribute('dir', L() === 'ar' ? 'rtl' : 'ltr');
    d.style.cssText = 'position:fixed;inset:0;z-index:400;background:#05070d;display:flex;align-items:center;justify-content:center;padding:24px';
    d.innerHTML =
      '<div class="card" style="max-width:380px;width:100%;text-align:center;background:#0d1226;border-color:rgba(255,255,255,.14);color:#f2f5ff">' +
      '<button class="ic sm" id="hslang" style="position:absolute;top:18px;' + (L() === 'ar' ? 'left:18px' : 'right:18px') + ';color:#f2f5ff;border-color:rgba(255,255,255,.28)">' + (L() === 'ar' ? 'EN' : 'ع') + '</button>' +
      '<img src="icon-192.png" alt="" width="72" height="72" style="border-radius:18px;display:block;margin:0 auto 14px">' +
      '<h2 style="margin:0 0 8px">' + t('addT') + '</h2>' +
      '<p class="note" style="margin:0 0 10px">' + t('addWhy') + '</p>' +
      '<p class="note" style="margin:0 0 16px;opacity:.75">' + t('addHow') + '</p>' +
      '<button class="btn" id="hsok" style="width:100%">' + t('addNow') + '</button>' +
      '<button class="btn ghost" id="hslater" style="width:100%;margin-top:8px;color:#cfd6e6;border-color:rgba(255,255,255,.22)">' + t('addLater') + '</button>' +
      '</div>';
    D.body.appendChild(d);
    D.getElementById('hsok').onclick = function () { location.reload(); };
    D.getElementById('hslater').onclick = function () {
      try { sessionStorage.setItem('kl.web.skip', '1'); } catch (e) { }
      d.remove();
    };
    var lg = D.getElementById('hslang');
    if (lg) lg.onclick = function () {
      var lb = D.getElementById('langbtn');
      if (lb) lb.click();
      d.remove();
      firstRun();
    };
  }

  /* ---------- boot ---------- */
  function boot() {
    installRemindSection();
    var diag = D.querySelector('#tab-settings .sec[data-sec="diag"]');
    if (diag) diag.remove();
    var appSec = D.querySelector('#tab-settings .sec[data-sec="app"]');
    if (appSec) appSec.remove();
    var notifSec = D.querySelector('#tab-settings .sec[data-sec="notif"]');
    if (notifSec) notifSec.remove();
    /* nobody is ever asked for a key on the web: either the server holds it or reading is off */
    var aiSec = D.querySelector('#tab-settings .sec[data-sec="ai"]');
    if (aiSec) {
      var C = W.MM_CONFIG || {};
      var kb = D.getElementById('keybox');
      if (kb && kb.parentNode) {
        var card = kb.parentNode;
        card.innerHTML = '<h2>' + t('aiT') + '</h2><p class="note">' + (C.geminiProxy ? t('aiBody') : t('aiOff')) + '</p>';
      }
      var gn = aiSec.querySelector('.gname small');
      if (gn) gn.textContent = t('aiSub');
    }
    var lb2 = D.getElementById('langbtn');
    if (lb2) lb2.addEventListener('click', function () {
      setTimeout(function () {
        var old = D.querySelector('#tab-settings .sec[data-sec="remind"]');
        if (old) old.remove();
        installRemindSection();
        renderRemind();
        var hs = D.getElementById('homescr');
        if (hs) { hs.remove(); firstRun(); }
      }, 60);
    });
    if (!D.getElementById('homescr')) firstRun();
    if ('serviceWorker' in navigator) {
      try { navigator.serviceWorker.register('sw.js'); } catch (e) { }
    }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
