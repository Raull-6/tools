// 言葉をランダムに出す（共通）
// sets: {key:[ラベル,[言葉...]]}, opt: {key:保存名, tag:シェア用ハッシュタグ, def:{n}の代わり}
window.Words = function (sets, opt) {
  opt = opt || {};
  var $ = function (id) { return document.getElementById(id); };
  var keys = Object.keys(sets), cur = 'all', bag = [], last = '';
  var n = +(localStorage.getItem(opt.key + '.n') || 0);
  function pool() {
    return cur === 'all' ? keys.reduce(function (a, k) { return a.concat(sets[k][1]); }, []) : sets[cur][1].slice();
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fill(s) {
    var nm = $('name') && $('name').value.trim();
    return s.replace(/\{n\}/g, nm || opt.def || 'あなた');
  }
  function show() { $('word').textContent = fill(last); }
  function next() {
    if (!bag.length) { bag = shuffle(pool()); if (bag.length > 1 && bag[bag.length - 1] === last) bag.unshift(bag.pop()); }
    last = bag.pop();
    var w = $('word'); w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop');
    show(); n++; localStorage.setItem(opt.key + '.n', n); $('count').textContent = n;
  }
  var items = [['all', 'ぜんぶ']].concat(keys.map(function (k) { return [k, sets[k][0]]; }));
  function pills() {
    $('mood').innerHTML = '';
    items.forEach(function (it) {
      var b = document.createElement('button'); b.textContent = it[1]; b.className = cur === it[0] ? 'on' : '';
      b.onclick = function () { cur = it[0]; bag = []; pills(); next(); };
      $('mood').appendChild(b);
    });
  }
  $('next').onclick = next;
  $('share').onclick = function () {
    var t = '「' + fill(last) + '」\n' + (opt.tag || '');
    window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(location.href.split('#')[0]), '_blank');
  };
  $('copy').onclick = function () {
    var b = this; navigator.clipboard && navigator.clipboard.writeText(fill(last)).then(function () { b.textContent = 'コピーした！'; setTimeout(function () { b.textContent = 'コピー'; }, 1200); });
  };
  if ($('name')) { $('name').value = localStorage.getItem(opt.key + '.name') || ''; $('name').oninput = function () { localStorage.setItem(opt.key + '.name', this.value); show(); }; }
  pills(); next();
};
