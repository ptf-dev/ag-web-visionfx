// anduelgega.com, shared by the pages that sell Gold EA.
// 1. While the app has an offer running (e.g. New Year -50% until 25 Dec): the bar on top with a countdown, the old
//    prices crossed out on every [data-plan][data-price], and "ends in" under each robot price and in [data-offer-line].
// 2. Small pop-ups with real recent activity from the app: packages paid in the last days and winning trades the
//    robots closed. Nothing is made up and nothing identifies a customer.
(function () {
  if (!window.fetch) return;
  var API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://127.0.0.1:3911' : 'https://app.anduelgega.com';
  var MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
  var ROBOT = { vision: 'Gold EA Vision', 'vision-pro': 'Gold EA Vision Pro' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var tirana = function (d) { var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Tirane', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; }); return p; };
  var css = document.createElement('style');
  css.textContent = '.cdl{margin-top:8px;font-size:13px;font-weight:700;color:#FFE9A8}.cdl b,[data-cd]{font-variant-numeric:tabular-nums}'
    + '.offer-line{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;font-size:14px;font-weight:700;color:#FFE9A8;border:1px solid rgba(232,194,98,.5);background:rgba(232,194,98,.1)}'
    + '.offer-line i{width:8px;height:8px;border-radius:50%;background:#FF6B60;box-shadow:0 0 10px #FF6B60;animation:agblink 1.4s infinite}'
    + '.offer-line{flex-wrap:wrap;row-gap:2px}@media (max-width:560px){.offer-line{border-radius:16px;font-size:13px}}'
    + '@keyframes agblink{50%{opacity:.3}}'
    + '.agtoast{position:fixed;left:18px;bottom:18px;z-index:50;display:flex;gap:12px;align-items:center;max-width:360px;padding:12px 38px 12px 12px;border-radius:16px;'
    + 'background:rgba(16,18,26,.94);border:1px solid rgba(232,194,98,.35);box-shadow:0 20px 50px -20px rgba(0,0,0,.9);backdrop-filter:blur(14px);color:#fff;font-family:Inter,system-ui,sans-serif;'
    + 'transform:translateY(140%);opacity:0;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .45s}'
    + '.agtoast.on{transform:none;opacity:1}'
    + '.agtoast .ti{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center}'
    + '.agtoast .ti.s{background:linear-gradient(160deg,#FFF3C9,#C9A24A)}.agtoast .ti.t{background:linear-gradient(160deg,#C9F4E4,#26A17B)}'
    + '.agtoast p{margin:0;font-size:14px;line-height:1.35}.agtoast small{display:block;margin-top:2px;font-size:12px;color:rgba(255,255,255,.55)}'
    + '.agtoast b.g{color:#4ADE80}.agtoast button{position:absolute;top:6px;right:6px;width:26px;height:26px;border:0;border-radius:50%;background:transparent;color:rgba(255,255,255,.5);font-size:18px;cursor:pointer}'
    + '@media (max-width:560px){.agtoast{left:10px;right:84px;bottom:12px;max-width:none}}'
    + '@media (prefers-reduced-motion:reduce){.agtoast{transition:opacity .2s}.offer-line i{animation:none}}';
  document.head.appendChild(css);

  // ---- a customer's invite link (anduelgega.com/?ref=CODE): the code goes along on every link to the app, so the
  // friend signs up with it (-10% for them, 20% for the customer). The giveaway page uses ?ref for its own invites.
  var ref = '';
  try {
    if (!/giveaway/.test(location.pathname)) {
      var r = (new URLSearchParams(location.search).get('ref') || '').toUpperCase();
      if (/^[A-Z0-9_-]{3,30}$/.test(r)) {
        localStorage.setItem('ag_ref', r);
        fetch(API + '/api/ref/' + encodeURIComponent(r), { method: 'POST', mode: 'no-cors' }).catch(function () {});
      }
    }
    ref = localStorage.getItem('ag_ref') || '';
  } catch (x) { /* storage off: links stay as they are */ }
  function withRef() {
    if (!ref) return;
    [].forEach.call(document.querySelectorAll('a[href^="https://app.anduelgega.com"]'), function (a) {
      var h = a.getAttribute('href');
      if (/[?&]ref=/.test(h)) return;
      var i = h.indexOf('#'), base = i < 0 ? h : h.slice(0, i), hash = i < 0 ? '' : h.slice(i);
      a.setAttribute('href', base + (base.indexOf('?') < 0 ? '?' : '&') + 'ref=' + encodeURIComponent(ref) + hash);
    });
  }
  withRef();
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="https://app.anduelgega.com"]'); if (a) withRef(); }, true);

  // ---- the offer and its countdown
  var endAt = 0;
  function left() {
    var s = Math.max(0, Math.floor((endAt - Date.now()) / 1000)), z = function (n) { return String(n).padStart(2, '0'); };
    var d = Math.floor(s / 86400), t = z(Math.floor(s % 86400 / 3600)) + ':' + z(Math.floor(s % 3600 / 60)) + ':' + z(s % 60);
    return (d ? d + ' ditë ' : '') + t;
  }
  function tick() {
    if (!endAt) return;
    if (Date.now() >= endAt) { [].forEach.call(document.querySelectorAll('#promo,.cdl,[data-offer-line]'), function (el) { el.hidden = true; el.style.display = 'none'; }); endAt = 0; return; }
    var txt = left();
    [].forEach.call(document.querySelectorAll('[data-cd]'), function (el) { el.textContent = txt; });
  }
  fetch(API + '/api/public/stats').then(function (r) { return r.json(); }).then(function (d) {
    var pr = d.promo;
    if (!pr || pr.kind !== 'percent') return;
    var eur = function (n) { n = Math.round(n * 100) / 100; return '\u20ac' + (n % 1 ? n.toFixed(2) : n.toLocaleString('en-US')); };
    [].forEach.call(document.querySelectorAll('[data-plan][data-price]'), function (el) {
      if (pr.plans.indexOf(el.getAttribute('data-plan')) < 0) return;
      var p = Number(el.getAttribute('data-price')), big = el.tagName !== 'SPAN';
      el.innerHTML = '<s style="opacity:.5;font-size:' + (big ? '.45em' : '1em') + ';font-weight:700;margin-right:' + (big ? '10px' : '4px') + ';vertical-align:middle">' + eur(p) + '</s>' + eur(p * (1 - pr.value / 100));
      if (big && pr.ends_at) { var c = document.createElement('div'); c.className = 'cdl'; c.innerHTML = '\u2212' + pr.value + '% mbaron për <b data-cd></b>'; el.parentNode.insertBefore(c, el.nextSibling); }
    });
    var end = '';
    if (pr.ends_at) {
      endAt = new Date(pr.ends_at).getTime();
      var e = tirana(new Date(pr.ends_at));
      end = ' deri më ' + e.day + ' ' + MONTHS[e.month - 1];
      [].forEach.call(document.querySelectorAll('[data-offer-line]'), function (el) {
        el.innerHTML = '<span class="offer-line"><i aria-hidden="true"></i><span>\u2212' + pr.value + '% vetëm' + end + '</span><span style="white-space:nowrap">mbaron për <b data-cd></b></span></span>';
        el.hidden = false;
      });
    }
    var b = document.getElementById('promo');
    if (b) {
      var t = /^NEWYEAR/.test(pr.code) ? 'Oferta e Vitit t\u00eb Ri' : 'Ofert\u00eb speciale';
      b.innerHTML = '<b>' + t + ': \u2212' + pr.value + '%</b> p\u00ebr t\u00eb gjitha paketat Gold EA' + (end ? end + '. Mbaron p\u00ebr <b data-cd></b>' : '') + '. Kodi <b>' + esc(pr.code.replace(/[^A-Z0-9_-]/gi, '')) + '</b> aplikohet vet\u00eb n\u00eb pages\u00eb. <a href="https://app.anduelgega.com/#/bli" style="color:#1F1605;font-weight:800;text-decoration:underline;white-space:nowrap">Merre me \u2212' + pr.value + '%</a>';
      b.hidden = false;
    }
    tick(); setInterval(tick, 1000);
  }).catch(function () {});

  // ---- pop-ups with real activity
  try { if (sessionStorage.getItem('ag_toast_off')) return; } catch (e) { /* private mode */ }
  function when(iso) {
    var d = new Date(iso), mins = Math.round((Date.now() - d) / 60000);
    if (mins < 60) return 'para ' + Math.max(1, mins) + (mins <= 1 ? ' minute' : ' minutash');
    var a = tirana(d), n = tirana(new Date()), y = tirana(new Date(Date.now() - 864e5)), at = ', ora ' + a.hour + ':' + a.minute;
    if (a.day === n.day && a.month === n.month) return 'sot' + at;
    if (a.day === y.day && a.month === y.month) return 'dje' + at;
    return 'para ' + Math.max(2, Math.round((Date.now() - d) / 864e5)) + ' ditësh';
  }
  var ICON_S = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1F1605" stroke-width="2.2" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>';
  var ICON_T = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#04241A" stroke-width="2.4" aria-hidden="true"><path d="M4 17l5-6 4 3 7-8"/><path d="M15 6h5v5"/></svg>';
  function saleText(x) {
    var robots = x.robots.map(function (c) { return ROBOT[c]; }).filter(Boolean);
    if (x.kind === 'upgrade') return 'Një klient kaloi te paketa <b>' + esc(x.plan_name) + '</b>';
    if (x.kind === 'slot') return 'Një klient shtoi një llogari MT5 për robotin';
    if (x.plan === 'starter' && robots.length === 1) return 'Dikush bleu <b>' + robots[0] + '</b>';
    return 'Dikush bleu paketën <b>' + esc(x.plan_name) + '</b> me të dy robotët';
  }
  fetch(API + '/api/public/activity').then(function (r) { return r.json(); }).then(function (a) {
    var s = (a.sales || []).map(function (x) { return { c: 's', html: saleText(x), sub: when(x.at) }; });
    var t = (a.trades || []).filter(function (x) { return ROBOT[x.robot]; }).map(function (x) {
      return { c: 't', html: 'Një llogari me <b>' + ROBOT[x.robot] + '</b> mbylli <b class="g">+$' + Number(x.profit).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</b>', sub: when(x.at) };
    });
    var list = [];
    for (var i = 0; i < Math.max(s.length, t.length); i++) { if (s[i]) list.push(s[i]); if (t[i]) list.push(t[i]); }
    if (!list.length) return;
    var box = document.createElement('div');
    box.className = 'agtoast'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
    document.body.appendChild(box);
    var k = 0, shown = 0, timer = null;
    function show() {
      if (shown >= 10) return;
      var m = list[k++ % list.length]; shown++;
      box.innerHTML = '<div class="ti ' + m.c + '">' + (m.c === 's' ? ICON_S : ICON_T) + '</div><p>' + m.html + '<small>' + esc(m.sub) + '</small></p><button type="button" aria-label="Mbyll">\u00d7</button>';
      box.querySelector('button').onclick = function () { box.classList.remove('on'); clearTimeout(timer); try { sessionStorage.setItem('ag_toast_off', '1'); } catch (e) { /* ignore */ } };
      requestAnimationFrame(function () { box.classList.add('on'); });
      timer = setTimeout(function () { box.classList.remove('on'); timer = setTimeout(show, 16000); }, 6500);
    }
    timer = setTimeout(show, 7000);
  }).catch(function () {});
})();
