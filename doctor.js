/* Doctor summary: builds the payload from the log and hands it to the phone, which renders
   assets/doctor.html at 1080x1920 and shares the PNG. This file does not draw anything. */
(function () {
  var SLOTS = ['breakfast', 'lunch', 'dinner', 'snack'];
  function iso(d) { var m = d.getMonth() + 1, x = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (x < 10 ? '0' : '') + x; }
  function r(v) { return Math.round(v || 0); }

  window.buildDoctorPayload = function (n) {
    n = (n === 14) ? 14 : 7;
    var S = Data.get(), T = Data.targets(), now = new Date(), days = [];
    var from = null, to = null;
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      var k = Data.key(d), day = Data.getDay(k), items = day.items || [];
      if (from === null) from = k;
      to = k;
      var by = {}, p = 0, f = 0, photos = [];
      items.forEach(function (it) {
        var s = SLOTS.indexOf(it.meal) >= 0 ? it.meal : 'snack';
        if (!by[s]) by[s] = { kcal: 0, c: 0, names: [] };
        by[s].kcal += it.kcal || 0;
        by[s].c += it.c || 0;
        if (it.name) by[s].names.push(it.name);
        p += it.p || 0;
        f += it.f || 0;
        if (it.th && photos.length < 3 && String(it.th).length < 120000) photos.push({ src: it.th, caption: it.name || '' });
      });
      var meals = [];
      SLOTS.forEach(function (s) {
        var m = by[s];
        if (m && m.kcal > 0) meals.push([s, r(m.kcal), r(m.c), m.names.slice(0, 6)]);
      });
      if (meals.length) days.push({ date: k, protein: r(p), fat: r(f), meals: meals, photos: photos });
    }
    var ws = (S.weights || []).filter(function (x) { return x && x.d && x.kg && x.d >= from && x.d <= to; })
      .sort(function (a, b) { return a.d < b.d ? -1 : 1; })
      .map(function (x) { return { date: x.d, kg: x.kg }; });
    var pr = S.profile || {};
    return {
      lang: (function(){ try { return localStorage.getItem('kl.doclang') === 'en' ? 'en' : 'ar'; } catch(e) { return 'ar'; } })(),
      user: { name: pr.name || '' },
      period: { days: n, from: from, to: to },
      targets: { calories: T.kcal, protein: T.p, carbs: T.c, fat: T.f },
      units: { breadCarbG: 50, riceCupCarbG: 45 },
      weight: { unit: 'kg', start: ws.length ? ws[0].kg : null, series: ws },
      days: days
    };
  };

  window.makeSummary = function (n) {
    var pl = window.buildDoctorPayload(n || 7);
    if (!pl.days.length) {
      /* still open the sheet: it now says in plain words that nothing is logged yet */
      if (window.toast) toast('No meals logged in the last ' + pl.period.days + ' days yet.');
    }
    var json = JSON.stringify(pl).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    if (window.AndroidApp && AndroidApp.doctorSheet) { AndroidApp.doctorSheet(json); return; }
    if (window.toast) toast('The summary is made inside the app on your phone.');
  };
})();
