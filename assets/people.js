// 人数のカウンター（共通）
window.Counter = function (el, items, state, onChange) {
  el.innerHTML = items.map(function (it) {
    return '<div class="cnt"><span>' + it[1] + '</span><button data-k="' + it[0] + '" data-d="-1">−</button><b id="c_' + it[0] + '">' + (state[it[0]] || 0) + '</b><button data-k="' + it[0] + '" data-d="1">＋</button></div>';
  }).join('');
  el.querySelectorAll('button').forEach(function (b) {
    b.onclick = function () {
      var k = b.dataset.k; state[k] = Math.max(0, (state[k] || 0) + (+b.dataset.d));
      document.getElementById('c_' + k).textContent = state[k]; onChange();
    };
  });
};
