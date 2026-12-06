/* Review / complaint screen: stars, words, optional voice note. The review is written into
   the project first, and that is the whole job of the app; what happens to the row after
   that is not the phone's business. */
(function () {
  var st = { rating: 0, audio: '', secs: 0, open: false, busy: false, firstRun: false };

  function $(id) { return document.getElementById(id); }
  function acct() { try { return (window.__acctEmail && window.__acctEmail()) || ''; } catch (e) { return ''; } }
  function ver() { try { return (window.AndroidApp && AndroidApp.versionName()) || ''; } catch (e) { return ''; } }
  function dev() { try { return (window.AndroidApp && AndroidApp.device && AndroidApp.device()) || ''; } catch (e) { return ''; } }
  function msg(t, bad) { var m = $('rmsg'); if (!m) return; m.textContent = t; m.className = 'note' + (bad ? ' err' : ''); }

  function build() {
    if ($('rscr')) return;
    var d = document.createElement('div');
    d.id = 'rscr';
    d.className = 'rscr';
    d.hidden = true;
    d.innerHTML =
      '<div class="rwrap">' +
      '<div class="row" style="justify-content:space-between;align-items:center">' +
        '<h2 style="margin:0">Review or complaint</h2>' +
        '<button class="btn ghost" id="rclose">Close</button>' +
      '</div>' +
      '<p class="note">Write your review or complaint, and record a voice note if you like.</p>' +
      '<div class="card" id="rcardBody"></div></div>';
    document.body.appendChild(d);
    $('rclose').onclick = close;
    renderForm();
    if (window.__translate) window.__translate();
  }

  var FORM =
    '<div class="sect">Your rating</div>' +
    '<div class="stars" id="rstars"></div>' +
    '<div class="sect">Your words</div>' +
    '<textarea id="rtext" rows="6" dir="auto" placeholder="What works, what does not, what you want next..."></textarea>' +
    '<div class="sect">Voice note (optional)</div>' +
    '<div class="row" id="rrecrow"></div>' +
    '<audio id="rplay" controls style="width:100%;display:none"></audio>' +
    '<button class="btn save" id="rsend">Send</button>' +
    '<p class="note" id="rmsg"></p>';

  function renderForm() {
    var body = $('rcardBody');
    if (!body) return;
    body.innerHTML = FORM;
    var stars = $('rstars');
    for (var i = 1; i <= 5; i++) {
      (function (n) {
        var b = document.createElement('button');
        b.className = 'star';
        b.type = 'button';
        b.setAttribute('aria-label', n + ' out of 5');
        b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.7 5.5 6 .9-4.35 4.2 1.03 6-5.38-2.85L6.62 20.1l1.03-6L3.3 9.9l6-.9z"/></svg>';
        b.onclick = function () { st.rating = n; paintStars(); };
        stars.appendChild(b);
      })(i);
    }
    paintStars();
    if (window.__translate) window.__translate();
    var pl0 = $('rplay');
    if (pl0) { pl0.onplay = repaintSoon; pl0.onpause = repaintSoon; pl0.onended = repaintSoon; }
    paintRec();
    $('rsend').onclick = send;
  }

  function paintStars() {
    var bs = document.querySelectorAll('#rstars .star');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', i < st.rating);
  }

  var IC = {
    mic:  '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18.2v2.8M8.6 21h6.8"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2.4" fill="currentColor" stroke="none"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8.6 5.4v13.2L18.4 12z" fill="currentColor" stroke="none"/></svg>',
    pause:'<svg viewBox="0 0 24 24"><rect x="7.4" y="5.4" width="3.4" height="13.2" rx="1.5" fill="currentColor" stroke="none"/><rect x="13.2" y="5.4" width="3.4" height="13.2" rx="1.5" fill="currentColor" stroke="none"/></svg>',
    redo: '<svg viewBox="0 0 24 24"><path d="M20.2 12a8.2 8.2 0 1 1-2.7-6.1"/><path d="M20.2 4.4V10h-5.6"/></svg>',
    trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M9.5 7V4.8h5V7M6.6 7l.9 12.1a2 2 0 0 0 2 1.9h5a2 2 0 0 0 2-1.9L17.4 7"/><path d="M10.2 11v6M13.8 11v6"/></svg>'
  };

  function recBtn(cls, svg, label, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ic sm ' + cls;
    b.setAttribute('aria-label', label);
    b.title = label;
    b.innerHTML = svg;
    b.onclick = fn;
    return b;
  }

  function paintRec() {
    var row = $('rrecrow');
    if (!row) return;
    row.innerHTML = '';
    var pl = $('rplay');
    var lab = document.createElement('span');
    lab.className = 'rreclab';

    if (window.__rRec) {
      row.appendChild(recBtn('recstop', IC.stop, 'Stop recording', stop));
      lab.textContent = 'Recording';
      row.appendChild(lab);
      return;
    }
    if (st.audio) {
      var playing = !!(pl && pl.src && !pl.paused && !pl.ended);
      row.appendChild(recBtn('recplay', playing ? IC.pause : IC.play, playing ? 'Pause the voice note' : 'Play the voice note', togglePlay));
      row.appendChild(recBtn('recagain', IC.redo, 'Record again', function () {
        st.audio = ''; st.secs = 0;
        if (pl) { try { pl.pause(); } catch (e) { } pl.removeAttribute('src'); }
        start();
      }));
      row.appendChild(recBtn('recdel', IC.trash, 'Delete the voice note', function () {
        st.audio = ''; st.secs = 0;
        if (pl) { try { pl.pause(); } catch (e) { } pl.removeAttribute('src'); pl.style.display = 'none'; }
        paintRec();
      }));
      lab.textContent = st.secs + 's';
      row.appendChild(lab);
      if (pl) {
        pl.style.display = 'none';
        if (!pl.getAttribute('src')) pl.src = 'data:audio/wav;base64,' + st.audio;
      }
    } else {
      row.appendChild(recBtn('recstart', IC.mic, 'Record a voice note', start));
      lab.textContent = 'Tap the mic to record';
      row.appendChild(lab);
      if (pl) { pl.style.display = 'none'; }
    }
  }

  function togglePlay() {
    var pl = $('rplay');
    if (!pl || !st.audio) return;
    if (!pl.getAttribute('src')) pl.src = 'data:audio/wav;base64,' + st.audio;
    if (pl.paused || pl.ended) { try { pl.play(); } catch (e) { } } else { pl.pause(); }
    setTimeout(paintRec, 80);
  }

  function repaintSoon() {
    if (paintRec._q) return;
    paintRec._q = 1;
    setTimeout(function () { paintRec._q = 0; paintRec(); }, 0);
  }

  function start() {
    if (window.AndroidApp && AndroidApp.startRec) {
      window.__rRec = {
        start: function () { msg(''); paintRec(); },
        on: function (b, s) { st.audio = b; st.secs = s; window.__rRec = null; msg(''); paintRec(); },
        err: function (t) { window.__rRec = null; msg(t || 'Could not record.', 1); paintRec(); },
        denied: function (perm) { window.__rRec = null; msg(perm ? 'The microphone is blocked for Kcal Lens. Allow it in phone settings.' : 'Microphone permission is needed.', 1); paintRec(); }
      };
      AndroidApp.startRec();
      return;
    }
    msg('Recording needs the phone app.', 1);
  }

  function stop() { if (window.AndroidApp && AndroidApp.stopRec) AndroidApp.stopRec(); }

  function wavBlob(b64) {
    var bin = atob(b64), len = bin.length, a = new Uint8Array(len);
    for (var i = 0; i < len; i++) a[i] = bin.charCodeAt(i);
    return new Blob([a], { type: 'audio/wav' });
  }


  function profName() { try { var p = (window.Data && Data.get().profile) || {}; return String(p.name || '').trim(); } catch (e) { return ''; } }

  /* The review is written to the project first, and that is the whole job of the app:
     what happens after the row exists is not the phone's business. name and email go along
     when this phone already has them (profile name, signed-in account). If the table does
     not carry those columns yet the insert is retried without them, so a review is never
     lost over a schema mismatch. A voice note is uploaded first, best effort, so the row can
     point at it; when the bucket is not there the row still lands with no recording. */
  function ep(path) { var C = window.MM_CONFIG || {}; return String(C.supabaseUrl).replace(/\/$/, '') + path; }

  function upload(b64) {
    var C = window.MM_CONFIG || {};
    var path = 'reviews/' + Date.now() + '.wav';
    return fetch(ep('/storage/v1/object/' + path), {
      method: 'POST',
      headers: {
        apikey: C.anonKey,
        Authorization: 'Bearer ' + C.anonKey,
        'Content-Type': 'audio/wav',
        'x-upsert': 'false'
      },
      body: wavBlob(b64)
    }).then(function (r) { if (!r || !r.ok) throw new Error('audio ' + (r ? r.status : '')); return path; });
  }

  function store(text) {
    var C = window.MM_CONFIG || {};
    if (!C.supabaseUrl || !C.anonKey) return Promise.reject(new Error('Reviews are not connected in this build.'));
    var audio = st.audio ? upload(st.audio).catch(function () { return null; }) : Promise.resolve(null);
    return audio.then(function (path) {
      var base = {
        rating: st.rating,
        body: text,
        recording_path: path,
        app_version: ver(),
        lang: (window.__L ? window.__L() : 'en'),
        device: dev()
      };
      var full = {}, k;
      for (k in base) full[k] = base[k];
      var nm = profName(), em = acct();
      if (nm) full.name = nm;
      if (em) full.email = em;
      var extra = !!(full.name || full.email);
      function post(b) {
        return fetch(ep('/rest/v1/reviews'), {
          method: 'POST',
          headers: {
            apikey: C.anonKey,
            Authorization: 'Bearer ' + C.anonKey,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          },
          body: JSON.stringify(b)
        });
      }
      return post(full).then(function (r) {
        if (extra && r && (r.status === 400 || r.status === 404)) return post(base);
        return r;
      }).then(function (r) {
        if (!r || !r.ok) throw new Error('HTTP ' + (r ? r.status : ''));
      });
    });
  }

  function send() {
    if (st.busy) return;
    var text = ($('rtext').value || '').trim();
    if (!st.rating) { msg('Pick a star rating first.', 1); return; }
    if (!text && !st.audio) { msg('Write something or record a voice note.', 1); return; }
    st.busy = true;
    $('rsend').disabled = true;
    msg('');
    store(text || '(voice note only)').then(function () {
      st.busy = false;
      if ($('rsend')) $('rsend').disabled = false;
      thanks();
    }, function (e) {
      st.busy = false;
      if ($('rsend')) $('rsend').disabled = false;
      msg('The review did not save. ' + (e && e.message ? e.message : '') + ' Try again in a moment.', 1);
    });
  }

  function thanks() {
    var card = $('rcardBody');
    if (!card) return;
    card.innerHTML = '<div class="sect">Thank you</div>' +
      '<p class="note">Your review is saved and on its way to Ibrahim.' + (acct() ? ' He can reply to ' + acct() + '.' : '') + '</p>' +
      '<p class="note" dir="rtl" style="text-align:right">شكراً! رأيك وصل.</p>' +
      '<button class="btn" id="rdone">Done</button>';
    $('rdone').onclick = close;
    if (window.__translate) window.__translate();
  }

  function open() {
    build();
    if (!$('rsend')) { st.rating = 0; st.firstRun = false; st.audio = ''; st.secs = 0; renderForm(); }
    st.open = true;
    $('rscr').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function close() {
    st.open = false;
    if ($('rscr')) $('rscr').hidden = true;
    document.body.style.overflow = '';
    stop();
  }

  window.openReview = open;
  window.closeReview = close;
  window.__rRec = null;
  window.__revStop = stop;
  var ro = document.getElementById('ropen');
  if (ro) ro.onclick = open;
})();
