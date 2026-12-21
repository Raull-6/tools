// ダーツを部屋に置けるか計算（日本語・英語共通）
(function () {
  var T = window.ROOM_TEXT, $ = function (id) { return document.getElementById(id); };
  var KEY = 'dartsRoom.v1.' + document.documentElement.lang;
  var st = Object.assign({type: T.defType, unit: T.defUnit, preset: T.defPreset, L: '', W: '', thick: 10, back: 50}, JSON.parse(localStorage.getItem(KEY) || '{}'));
  function applyPreset() {
    var p = T.presets.filter(function (x) { return x[0] === st.preset; })[0];
    if (p && p[2]) { st.L = st.unit === 'ft' ? (p[2] / 30.48).toFixed(1) : (p[2] / 100).toFixed(2); st.W = st.unit === 'ft' ? (p[3] / 30.48).toFixed(1) : (p[3] / 100).toFixed(2); }
  }
  if (st.L === '') applyPreset();
  var DIST = {soft: 244, hard: 237};
  function pills(el, items, cur, set) {
    el.innerHTML = '';
    items.forEach(function (it) { var b = document.createElement('button'); b.textContent = it[1]; b.className = it[0] === cur ? 'on' : ''; b.onclick = function () { set(it[0]); save(); render(); }; el.appendChild(b); });
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(st)); }
  function cm2(v) { // 表示
    if (st.unit === 'ft') { var inch = v / 2.54, ft = Math.floor(inch / 12), i = Math.round(inch - ft * 12); if (i === 12) { ft++; i = 0; } return ft + "'" + i + '"'; }
    return v >= 100 ? (v / 100).toFixed(2) + ' m' : Math.round(v) + ' cm';
  }
  function inCm(v) { v = parseFloat(v); if (isNaN(v)) return NaN; return st.unit === 'ft' ? v * 30.48 : v * 100; }
  function render() {
    pills($('typeP'), T.types, st.type, function (v) { st.type = v; });
    pills($('unitP'), T.units, st.unit, function (v) {
      var L = inCm(st.L), W = inCm(st.W); st.unit = v;
      if (!isNaN(L)) st.L = v === 'ft' ? (L / 30.48).toFixed(1) : (L / 100).toFixed(2);
      if (!isNaN(W)) st.W = v === 'ft' ? (W / 30.48).toFixed(1) : (W / 100).toFixed(2);
    });
    pills($('presetP'), T.presets.map(function (p) { return [p[0], p[1]]; }), st.preset, function (v) { st.preset = v; applyPreset(); });
    $('uL').textContent = $('uW').textContent = st.unit === 'ft' ? 'ft' : 'm';
    $('L').value = st.L; $('W').value = st.W; $('thick').value = st.thick; $('back').value = st.back;
    calc();
  }
  function calc() {
    var L = inCm(st.L), W = inCm(st.W), d = DIST[st.type], th = +st.thick || 0, bk = +st.back || 0;
    var need = th + d + bk;
    $('need').textContent = cm2(need);
    $('needSub').innerHTML = T.needBreak(cm2(th), cm2(d), cm2(bk));
    $('height').textContent = cm2(173);
    if (isNaN(L) || isNaN(W)) { $('verdict').innerHTML = T.enter; $('opts').innerHTML = ''; draw(null); return; }
    var long = Math.max(L, W), short = Math.min(L, W), diag = Math.hypot(L, W);
    var o = [[T.longSide, long], [T.shortSide, short], [T.diag, diag * 0.92]]; // 対角は角にボードを置く分を少し引く
    var okLong = long >= need, okShort = short >= need, okDiag = o[2][1] >= need;
    $('verdict').innerHTML = okShort ? T.okAny : okLong ? T.okLong : okDiag ? T.okDiag : T.ng(cm2(need - long));
    $('opts').innerHTML = o.map(function (x) { var m = x[1] - need; return '<div class="stat">' + x[0] + '<b class="' + (m >= 0 ? 'good' : 'bad') + '">' + (m >= 0 ? '○' : '×') + '</b><small>' + (m >= 0 ? T.spare : T.short) + ' ' + cm2(Math.abs(m)) + '</small></div>'; }).join('');
    draw({L: L, W: W, need: need, th: th, d: d, mode: okLong ? 'long' : okDiag ? 'diag' : 'long'});
  }
  function draw(p) {
    var svg = $('fig');
    if (!p) { svg.innerHTML = ''; return; }
    var long = Math.max(p.L, p.W), short = Math.min(p.L, p.W), s = 280 / Math.max(long, short), w = long * s, h = short * s, ox = (300 - w) / 2, oy = 10;
    var g = '<rect x="' + ox + '" y="' + oy + '" width="' + w + '" height="' + h + '" fill="#11141a" stroke="#9aa3b2" stroke-width="2"/>';
    if (p.mode === 'long') {
      var cy = oy + h / 2, bx = ox + p.th * s, lx = bx + p.d * s, ex = ox + p.need * s;
      g += '<rect x="' + ox + '" y="' + (cy - 12) + '" width="' + Math.max(3, p.th * s) + '" height="24" fill="#d6303c"/>';
      g += '<line x1="' + lx + '" y1="' + (cy - 22) + '" x2="' + lx + '" y2="' + (cy + 22) + '" stroke="#ffc542" stroke-width="3"/>';
      g += '<line x1="' + bx + '" y1="' + cy + '" x2="' + lx + '" y2="' + cy + '" stroke="#ffc542" stroke-dasharray="4 4"/>';
      g += '<rect x="' + lx + '" y="' + (cy - 18) + '" width="' + Math.max(0, ex - lx) + '" height="36" fill="rgba(127,178,255,.25)"/>';
      g += '<text x="' + ((bx + lx) / 2) + '" y="' + (cy - 8) + '" fill="#ffc542" font-size="11" text-anchor="middle">' + cm2(p.d) + '</text>';
      if (ex > ox + w) g += '<rect x="' + (ox + w) + '" y="' + (cy - 18) + '" width="' + (ex - ox - w) + '" height="36" fill="rgba(255,77,90,.5)"/>';
    } else {
      var x1 = ox + 8, y1 = oy + 8, ang = Math.atan2(h, w), lx2 = x1 + Math.cos(ang) * p.d * s, ly2 = y1 + Math.sin(ang) * p.d * s;
      g += '<circle cx="' + x1 + '" cy="' + y1 + '" r="8" fill="#d6303c"/><line x1="' + x1 + '" y1="' + y1 + '" x2="' + lx2 + '" y2="' + ly2 + '" stroke="#ffc542" stroke-dasharray="4 4"/>';
      g += '<circle cx="' + lx2 + '" cy="' + ly2 + '" r="6" fill="#ffc542"/>';
    }
    svg.setAttribute('viewBox', '0 0 300 ' + (h + 20));
    svg.innerHTML = g;
  }
  ['L', 'W', 'thick', 'back'].forEach(function (k) {
    $(k).oninput = function () {
      st[k] = $(k).value;
      if (k === 'L' || k === 'W') { st.preset = 'custom'; Array.prototype.forEach.call($('presetP').children, function (b, i) { b.className = T.presets[i][0] === 'custom' ? 'on' : ''; }); }
      save(); calc();
    };
  });
  render();
})();
