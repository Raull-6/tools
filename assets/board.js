// ダーツボードの描画とタップ判定（共通）
window.DartBoard = function (svg, opts) {
  opts = opts || {};
  var ORDER = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  var R = {inBull:10,outBull:22,trIn:92,trOut:110,dbIn:150,dbOut:170,num:188};
  var NS = 'http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox', '-200 -200 400 400');
  function pt(r, deg) { var a = deg * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; }
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; }
  function sector(r1, r2, a1, a2, fill) {
    var p1 = pt(r2, a1), p2 = pt(r2, a2), p3 = pt(r1, a2), p4 = pt(r1, a1);
    el('path', {d: 'M' + p1 + 'A' + r2 + ',' + r2 + ' 0 0 1 ' + p2 + 'L' + p3 + 'A' + r1 + ',' + r1 + ' 0 0 0 ' + p4 + 'Z', fill: fill, stroke: '#888', 'stroke-width': .6});
  }
  el('circle', {r: 199, fill: '#111'});
  ORDER.forEach(function (n, i) {
    var a1 = i * 18 - 9, a2 = i * 18 + 9, dark = i % 2 === 0;
    var base = dark ? '#1b1b1b' : '#efe3c4', ring = dark ? '#d6303c' : '#1f9e57';
    sector(R.dbIn, R.dbOut, a1, a2, ring); sector(R.trOut, R.dbIn, a1, a2, base);
    sector(R.trIn, R.trOut, a1, a2, ring); sector(R.outBull, R.trIn, a1, a2, base);
    var t = pt(R.num, i * 18);
    el('text', {x: t[0], y: t[1], fill: '#fff', 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central'}).textContent = n;
  });
  el('circle', {r: R.outBull, fill: '#1f9e57', stroke: '#888', 'stroke-width': .6});
  el('circle', {r: R.inBull, fill: '#d6303c', stroke: '#888', 'stroke-width': .6});
  var marks = el('g', {});
  function bullMode() { return opts.bull ? opts.bull() : 'fat'; }
  function hitAt(x, y) {
    var r = Math.hypot(x, y);
    if (r > R.dbOut) return {score: 0, label: 'MISS', mult: 0};
    if (r <= R.inBull) return {score: 50, label: 'BULL', mult: 2, isBull: true, inner: true};
    if (r <= R.outBull) { var s = bullMode() === 'fat' ? 50 : 25; return {score: s, label: s === 50 ? 'BULL' : '25', mult: s === 50 ? 2 : 1, isBull: true, inner: false}; }
    var ang = Math.atan2(x, -y) * 180 / Math.PI; if (ang < 0) ang += 360;
    var n = ORDER[Math.floor(((ang + 9) % 360) / 18)];
    if (r >= R.dbIn) return {score: n * 2, label: 'D' + n, mult: 2, n: n};
    if (r >= R.trIn && r <= R.trOut) return {score: n * 3, label: 'T' + n, mult: 3, n: n};
    return {score: n, label: 'S' + n, mult: 1, n: n};
  }
  svg.style.touchAction = 'manipulation';
  svg.addEventListener('pointerdown', function (e) {
    var rect = svg.getBoundingClientRect();
    var x = (e.clientX - rect.left) / rect.width * 400 - 200, y = (e.clientY - rect.top) / rect.height * 400 - 200;
    var h = hitAt(x, y); h.x = x; h.y = y;
    if (opts.onHit) opts.onHit(h);
  });
  return {
    hitAt: hitAt,
    clearMarks: function () { marks.innerHTML = ''; },
    mark: function (h, color) { if (h.x !== undefined) el('circle', {cx: h.x, cy: h.y, r: 5, fill: color || '#ffc542', stroke: '#000', 'stroke-width': 1.5}, marks); }
  };
};
