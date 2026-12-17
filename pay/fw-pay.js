/* Freightworks paywall: one-time purchase codes, checked in the browser.
 *
 * Each code is "<payload>.<signature>". The payload says what it unlocks
 * (B = all six games, or one game letter), and the signature is made with the
 * private key that only the seller holds (tools/make-codes.mjs). This page
 * only has the public key, so it can check codes but never make them.
 *
 * Include on a game page (as the first script in <head>):
 *   <script src="../pay/fw-pay.js" data-game="M"></script>
 * Include on other pages without data-game to get window.FW.
 */
(function () {
  'use strict';

  /* ---------- Settings: fill these in ---------- */
  var CONFIG = {
    // Public half of the signing key. Safe to publish.
    publicKey: { kty: 'EC', crv: 'P-256', x: 'UGVf4ZRW3IJRwca5OLT4B__aL13cZh7dkdsny4jwRPo', y: 'Lq4HYQ8Tt2h0V9aDy1hqzMEIi63w2zbWQfSAyJFCEcI' },
    // Checkout links from your store (Payhip product links). Leave '' until the product exists.
    checkout: { B: '', J: '', M: '', R: '', D: '', W: '', A: '' },
    // Where schools ask for a quote, e.g. 'mailto:you@example.com?subject=Freightworks%20school%20license'
    schools: '',
    // Payloads of codes you have cancelled (refunds, leaked school codes), e.g. ['M-000123']
    revoked: [],
    bundlePrice: '$10',
    gamePrice: '$4'
  };

  var GAMES = {
    J: { name: 'Jetstream', full: 'Jetstream Airline Tycoon', path: 'jetstream/' },
    M: { name: 'Mile Marker', full: 'Mile Marker Freight Tycoon', path: 'freight-tycoon/' },
    R: { name: 'Railhead', full: 'Railhead Freight Tycoon', path: 'rail-tycoon/' },
    D: { name: 'Deep Draft', full: 'Deep Draft Freight Tycoon', path: 'shipping-tycoon/' },
    W: { name: 'Warp & Weft', full: 'Warp & Weft Tycoon', path: 'textile-tycoon/' },
    A: { name: 'Warp & Weft Apparel', full: 'Warp & Weft Apparel', path: 'textile-tycoon/apparel/' }
  };
  var STORE_KEY = 'fw-codes';
  var me = document.currentScript;
  var gameId = me && me.getAttribute('data-game');
  // Site root, worked out from where this script lives (…/pay/fw-pay.js).
  var root = me ? me.src.replace(/pay\/fw-pay\.js(\?.*)?$/, '') : '';

  /* ---------- Code checking ---------- */
  function b64urlToBytes(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  var keyPromise = null;
  function getKey() {
    if (!keyPromise) {
      keyPromise = crypto.subtle.importKey('jwk', CONFIG.publicKey, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    }
    return keyPromise;
  }
  function today() {
    var d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }
  // Payload grammar: PRODUCT[-PART]...  PRODUCT is B or a game letter.
  // A part of 8 digits is an expiry date (YYYYMMDD). A part "S" marks a school license;
  // the part after it is the school label.
  function describe(payload) {
    var parts = payload.split('-');
    var info = { payload: payload, product: parts[0], games: [], expires: null, school: null };
    if (parts[0] === 'B') info.games = Object.keys(GAMES);
    else if (GAMES[parts[0]]) info.games = [parts[0]];
    for (var i = 1; i < parts.length; i++) {
      if (/^\d{8}$/.test(parts[i])) info.expires = +parts[i];
      if (parts[i] === 'S' && parts[i + 1]) info.school = parts[i + 1];
    }
    return info;
  }
  function clean(code) {
    return String(code || '').trim().replace(/\s+/g, '');
  }
  // Resolves to {ok:true, ...info} or {ok:false, reason}
  function check(code) {
    code = clean(code);
    var m = /^([BJMRDWA](?:-[A-Z0-9]+)*)\.([A-Za-z0-9_-]{80,90})$/.exec(code);
    if (!m) return Promise.resolve({ ok: false, reason: 'That doesn\u2019t look like a Freightworks code. Paste the whole code from your receipt.' });
    if (!window.crypto || !crypto.subtle) return Promise.resolve({ ok: false, reason: 'This browser can\u2019t check codes here. Open the site over https.' });
    var info = describe(m[1]);
    if (!info.games.length) return Promise.resolve({ ok: false, reason: 'Unknown product in this code.' });
    if (CONFIG.revoked.indexOf(info.payload) >= 0) return Promise.resolve({ ok: false, reason: 'This code has been cancelled.' });
    if (info.expires && info.expires < today()) return Promise.resolve({ ok: false, reason: 'This school code expired. Ask your teacher for a new one.' });
    var sig;
    try { sig = b64urlToBytes(m[2]); } catch (e) { return Promise.resolve({ ok: false, reason: 'That code is damaged. Copy it again.' }); }
    return getKey().then(function (key) {
      return crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sig, new TextEncoder().encode(info.payload));
    }).then(function (valid) {
      if (!valid) return { ok: false, reason: 'That code isn\u2019t valid. Check you copied all of it.' };
      info.ok = true; info.code = code;
      return info;
    }, function () { return { ok: false, reason: 'That code isn\u2019t valid.' }; });
  }

  /* ---------- Stored codes ---------- */
  function stored() {
    try { var a = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  // Checks a code and keeps it if valid.
  function redeem(code) {
    return check(code).then(function (r) {
      if (r.ok) {
        var list = stored();
        if (list.indexOf(r.code) < 0) { list.push(r.code); save(list); }
      }
      return r;
    });
  }
  // Resolves to {J:info, M:info, ...} for every game this device owns.
  function owned() {
    return Promise.all(stored().map(check)).then(function (results) {
      var have = {};
      results.forEach(function (r) {
        if (r.ok) r.games.forEach(function (g) { if (!have[g]) have[g] = r; });
      });
      return have;
    });
  }
  function forget() { try { localStorage.removeItem(STORE_KEY); } catch (e) {} }

  window.FW = { config: CONFIG, games: GAMES, root: root, check: check, redeem: redeem, owned: owned, stored: stored, forget: forget, describe: describe };

  if (!gameId || !GAMES[gameId]) return;

  /* ---------- Game page lock ---------- */
  var html = document.documentElement;
  html.classList.add('fw-locked');
  var style = document.createElement('style');
  style.textContent =
    'html.fw-locked>body{visibility:hidden!important;overflow:hidden!important}' +
    '#fw-wall{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(16,22,30,.96);color:#f2efe8;font:16px/1.5 Barlow,system-ui,sans-serif;overflow:auto;visibility:visible}' +
    '#fw-wall .box{background:#232a33;border:1px solid #4a5666;border-radius:16px;max-width:480px;width:100%;padding:26px 24px}' +
    '#fw-wall h2{font:800 30px/1.05 "Barlow Condensed",Barlow,sans-serif;margin:0 0 6px}' +
    '#fw-wall p{margin:0 0 16px;color:#cfd7e0}' +
    '#fw-wall .row{display:flex;flex-direction:column;gap:10px;margin-bottom:18px}' +
    '#fw-wall a.btn,#fw-wall button{display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 18px;border-radius:10px;font:700 17px Barlow,system-ui,sans-serif;text-decoration:none;cursor:pointer;border:0}' +
    '#fw-wall .main{background:#ffd23f;color:#14181e}' +
    '#fw-wall .sec{background:transparent;color:#f2efe8;border:2px solid #aeb8c4!important}' +
    '#fw-wall .off{opacity:.55;pointer-events:none}' +
    '#fw-wall label{display:block;font-weight:600;margin-bottom:6px}' +
    '#fw-wall .code{display:flex;gap:8px}' +
    '#fw-wall input{flex:1;min-width:0;min-height:48px;border-radius:10px;border:2px solid #4a5666;background:#1b2027;color:#f2efe8;padding:0 12px;font:15px ui-monospace,Menlo,monospace}' +
    '#fw-wall input:focus,#fw-wall a:focus-visible,#fw-wall button:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}' +
    '#fw-wall .msg{min-height:24px;margin:8px 0 0;font-size:15px}' +
    '#fw-wall .bad{color:#ff9b8a}#fw-wall .good{color:#8fe0b5}' +
    '#fw-wall .small{font-size:14px;color:#aeb8c4;margin:16px 0 0}#fw-wall .small a{color:#f2efe8}';
  html.appendChild(style);

  function unlock() {
    html.classList.remove('fw-locked');
    var w = document.getElementById('fw-wall');
    if (w) w.remove();
    window.dispatchEvent(new Event('resize'));
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function showWall() {
    if (document.getElementById('fw-wall')) return;
    var g = GAMES[gameId];
    var buy = function (id, label) {
      var url = CONFIG.checkout[id];
      return url ? '<a class="btn ' + (id === 'B' ? 'main' : 'sec') + '" href="' + esc(url) + '">' + label + '</a>'
                 : '<span class="btn ' + (id === 'B' ? 'main' : 'sec') + ' off" aria-disabled="true">' + label + ' \u00b7 checkout opens soon</span>';
    };
    var wall = document.createElement('div');
    wall.id = 'fw-wall';
    wall.setAttribute('role', 'dialog');
    wall.setAttribute('aria-modal', 'true');
    wall.setAttribute('aria-labelledby', 'fw-wall-title');
    wall.innerHTML =
      '<div class="box">' +
      '<h2 id="fw-wall-title">' + esc(g.full) + '</h2>' +
      '<p>Buy once and play on this device for good. No account needed.</p>' +
      '<div class="row">' + buy('B', 'Get all 6 games \u2014 ' + CONFIG.bundlePrice) + buy(gameId, 'Just ' + esc(g.name) + ' \u2014 ' + CONFIG.gamePrice) + '</div>' +
      '<form id="fw-form"><label for="fw-code">Have a code from your receipt or your school?</label>' +
      '<div class="code"><input id="fw-code" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste your code"><button class="main" type="submit">Unlock</button></div>' +
      '<p class="msg" id="fw-msg" role="status"></p></form>' +
      '<p class="small"><a href="' + esc(root) + '#games">All games</a> \u00b7 <a href="' + esc(root) + '#schools">School and class licenses</a></p>' +
      '</div>';
    // Styles for <span class="btn"> placeholders
    wall.querySelectorAll('span.btn').forEach(function (s) {
      s.style.cssText = 'display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 18px;border-radius:10px;font:700 16px Barlow,system-ui,sans-serif;text-align:center';
    });
    html.appendChild(wall);
    var form = wall.querySelector('#fw-form'), input = wall.querySelector('#fw-code'), msg = wall.querySelector('#fw-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.className = 'msg'; msg.textContent = 'Checking\u2026';
      redeem(input.value).then(function (r) {
        if (r.ok && r.games.indexOf(gameId) >= 0) { msg.className = 'msg good'; msg.textContent = 'Unlocked. Enjoy!'; setTimeout(unlock, 500); }
        else if (r.ok) { msg.className = 'msg bad'; msg.textContent = 'That code is for ' + r.games.map(function (k) { return GAMES[k].name; }).join(', ') + ', not this game. It\u2019s saved for that game.'; }
        else { msg.className = 'msg bad'; msg.textContent = r.reason; }
      });
    });
    setTimeout(function () { input.focus(); }, 50);
  }

  // A code in the address (…#code=XYZ) is redeemed on arrival, then removed from the address.
  var hashCode = /[#&]code=([^&]+)/.exec(location.hash);
  var start = hashCode ? redeem(decodeURIComponent(hashCode[1])).then(function () {
    history.replaceState(null, '', location.pathname + location.search);
  }) : Promise.resolve();

  start.then(owned).then(function (have) {
    if (have[gameId]) unlock();
    else if (document.body) showWall();
    else document.addEventListener('DOMContentLoaded', showWall);
  });
})();
