// ダーツのアレンジ（上がり方）を計算する（共通）
// mode: 'double' = ダブルアウト（ブル50はダブル扱い） / 'open' = シングルアウト（ファットブル50）
window.Checkout = (function () {
  var FIN_D = {20: 0, 16: .1, 8: .3, 10: .3, 18: .4, 12: .4, 4: .6, 6: .7, 14: .7, 2: .9};
  var TRI = {20: 1.0, 19: 1.1, 18: 1.2, 17: 1.3, 16: 1.3, 15: 1.4};
  function segs(mode) {
    var a = [];
    for (var n = 1; n <= 20; n++) {
      a.push({label: 'S' + n, score: n, dbl: false, cost: .5 + (20 - n) * .002});
      a.push({label: 'D' + n, score: n * 2, dbl: true, cost: 1.6, fin: (FIN_D[n] !== undefined ? FIN_D[n] : (n === 1 ? 1.5 : 1))});
      a.push({label: 'T' + n, score: n * 3, dbl: false, cost: (TRI[n] || 1.6) + (mode === 'open' ? .3 : 0)});
    }
    if (mode === 'double') {
      a.push({label: '25', score: 25, dbl: false, cost: .9});
      a.push({label: 'BULL', score: 50, dbl: true, cost: 1.5, fin: 1.2});
    } else {
      a.push({label: 'BULL', score: 50, dbl: true, cost: .6});
    }
    return a;
  }
  var cache = {};
  function build(mode) {
    if (cache[mode]) return cache[mode];
    var S = segs(mode), max = 180, best = [];
    var perDart = mode === 'double' ? 10 : .3; // ダブルアウトは本数の少なさ優先
    // 1本で上がる
    var f1 = {};
    S.forEach(function (s) {
      if (mode === 'double' && !s.dbl) return;
      var c = mode === 'double' ? s.fin : s.cost;
      if (!f1[s.score] || f1[s.score].c > c) f1[s.score] = {c: c, r: [s.label]};
    });
    function ext(prev) {
      var f = {};
      S.forEach(function (s) {
        for (var k in prev) {
          var tot = +k + s.score; if (tot > max) continue;
          var c = prev[k].c + s.cost;
          if (!f[tot] || f[tot].c > c) f[tot] = {c: c, r: [s.label].concat(prev[k].r)};
        }
      });
      return f;
    }
    var f2 = ext(f1), f3 = ext(f2);
    for (var v = 1; v <= max; v++) {
      var opts = [];
      [[f1, 1], [f2, 2], [f3, 3]].forEach(function (p) { if (p[0][v]) opts.push({c: p[0][v].c + p[1] * perDart, r: p[0][v].r}); });
      opts.sort(function (a, b) { return a.c - b.c; });
      best[v] = opts.length ? order(opts[0].r, mode) : null;
    }
    cache[mode] = best;
    return best;
  }
  // 表示順：シングルアウトは「ブル以外 → ブル」、ダブルアウトは「大きい順 → 最後にダブル」
  function order(r, mode) {
    var last = r[r.length - 1], first = r.slice(0, -1);
    if (mode === 'open') {
      var all = r.slice(), bulls = all.filter(function (x) { return x === 'BULL'; }), rest = all.filter(function (x) { return x !== 'BULL'; });
      rest.sort(function (a, b) { return val(b) - val(a); });
      return rest.concat(bulls);
    }
    first.sort(function (a, b) { return val(b) - val(a); });
    return first.concat([last]);
  }
  function val(l) { if (l === 'BULL') return 50; if (l === '25') return 25; var m = {S: 1, D: 2, T: 3}[l[0]]; return m * +l.slice(1); }
  return {
    best: function (score, mode) { return build(mode)[score] || null; },
    canFinish: function (score, mode) { return !!build(mode)[score]; },
    val: val
  };
})();
