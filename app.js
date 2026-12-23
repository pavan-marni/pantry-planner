/* Pantry Planner: user interface. All planning logic lives in planner.js. */
(function () {
  'use strict';
  var P = window.Planner;
  var KEY = 'pantry-planner-v1';
  var DEMO = ['2 chicken breasts, 3d', '1 dozen eggs', 'spinach, 2d', '1 bag rice', 'pasta', '2 onions',
    '3 tomatoes, 4d', 'garlic', '1 can chickpeas', '1 can coconut milk', 'cheese', 'milk, 5d', 'tortillas',
    'black beans', 'carrots', 'potatoes', 'soy sauce', 'bread, 3d', 'bananas, 2d', 'oats', 'yogurt, 4d',
    'cumin', 'curry powder'].join('\n');
  var MEAL = { b: 'Breakfast', l: 'Lunch', d: 'Dinner' };

  var S = { items: [], unknown: [], days: 5, meals: 1, vegetarian: false, noPork: false, dairyFree: false,
            maxTime: 0, maxMissing: 2, seed: 1, locked: {}, exclude: {}, result: null };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nm(id) { return P.ING[id].name; }
  function mealsFor(n) { return n === 1 ? ['d'] : n === 2 ? ['l', 'd'] : ['b', 'l', 'd']; }
  function dayLabel(i) {
    if (i === 0) return 'Today';
    if (i === 1) return 'Tomorrow';
    var d = new Date(); d.setDate(d.getDate() + i);
    return d.toLocaleDateString(undefined, { weekday: 'long' });
  }
  function inventory() { return P.makeInventory(S.items); }
  function opts(extra) {
    var o = { inventory: inventory(), days: S.days, meals: mealsFor(S.meals),
              filters: { vegetarian: S.vegetarian, noPork: S.noPork, dairyFree: S.dairyFree, maxTime: S.maxTime },
              maxMissing: S.maxMissing, seed: S.seed, iterations: 300, locked: S.locked, exclude: S.exclude };
    for (var k in (extra || {})) o[k] = extra[k];
    return o;
  }

  // ---- saving between visits (skipped quietly if the browser blocks storage) ----
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ items: S.items, unknown: S.unknown, days: S.days, meals: S.meals,
      vegetarian: S.vegetarian, noPork: S.noPork, dairyFree: S.dairyFree, maxTime: S.maxTime, maxMissing: S.maxMissing })); } catch (e) {}
  }
  function load() {
    try {
      var j = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (j) for (var k in j) if (k in S) S[k] = j[k];
    } catch (e) {}
  }

  // ---- changing the pantry ----
  function addText(text) {
    var r = P.parseList(text);
    r.items.forEach(function (n) {
      var ex = S.items.filter(function (i) { return i.id === n.id; })[0];
      if (ex) {
        ex.uses = Math.min(14, ex.uses + n.uses);
        if (n.expiry != null) ex.expiry = ex.expiry == null ? n.expiry : Math.min(ex.expiry, n.expiry);
      } else S.items.push(n);
    });
    r.unknown.forEach(function (u) { if (S.unknown.indexOf(u) < 0) S.unknown.push(u); });
    replan(true);
  }

  function replan(clearMarks) {
    if (clearMarks) { S.locked = {}; S.exclude = {}; }
    S.result = S.items.length ? P.plan(opts()) : null;
    render(); save();
  }

  // ---- drawing the page ----
  function renderPantry() {
    var html = '';
    if (S.items.length) {
      html += '<div class="rowhead"><span>Item</span><span>Enough for (meals)</span><span>Expires in (days)</span><span></span></div>';
      S.items.forEach(function (it, i) {
        var spice = P.ING[it.id].cat === 'spice';
        html += '<div class="row"><span class="nm">' + esc(nm(it.id)) + '</span>';
        if (spice) html += '<span class="opt">optional spice</span>';
        else html += '<input type="number" min="1" max="14" value="' + it.uses + '" data-i="' + i + '" data-f="uses" aria-label="Meals worth of ' + esc(nm(it.id)) + '">' +
          '<input type="number" min="0" max="30" value="' + (it.expiry == null ? '' : it.expiry) + '" placeholder="none" data-i="' + i + '" data-f="expiry" aria-label="Days until ' + esc(nm(it.id)) + ' expires">';
        html += '<button class="x" data-rm="' + i + '" aria-label="Remove ' + esc(nm(it.id)) + '">&times;</button></div>';
      });
    }
    $('rows').className = S.items.length ? 'rows' : '';
    $('rows').innerHTML = html;
    $('unknown').innerHTML = S.unknown.length
      ? '<div class="note warn">Not recognized yet: ' + S.unknown.map(esc).join(', ') + '. They are kept out of the plan.</div>' : '';
  }

  function slotHtml(s, i) {
    var h = '<div class="meal"><div class="mealtag">' + MEAL[s.meal] + '</div>';
    if (!s.recipe) {
      return h + '<div><div class="rname muted">No match for this meal</div><div class="meta">Add more food, or allow more items to buy per meal.</div></div><div></div></div>';
    }
    var r = s.recipe;
    h += '<div><div class="rname">' + esc(r.name) + '</div><div class="meta">' + r.time + ' min</div>';
    h += s.missing.length
      ? '<span class="badge need">Buy: ' + s.missing.map(function (id) { return esc(nm(id)); }).join(', ') + '</span>'
      : '<span class="badge ok">Ready to cook</span>';
    if (s.expiring.length) h += '<span class="badge soon">Uses up: ' + s.expiring.map(function (id) { return esc(nm(id)); }).join(', ') + '</span>';
    h += '<details><summary>Ingredients and steps</summary><div class="chips">';
    r.ing.forEach(function (id) {
      var spice = P.ING[id].cat === 'spice', need = s.missing.indexOf(id) >= 0;
      h += '<span class="chip' + (spice ? ' spice' : need ? ' need' : '') + '">' + esc(nm(id)) + (spice ? ' (optional)' : need ? ' (buy)' : '') + '</span>';
    });
    h += '</div><ol>' + r.steps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></details></div>';
    h += '<div class="btns"><button class="btn small ghost" data-act="swap" data-i="' + i + '">Swap</button>' +
         '<button class="btn small ' + (s.locked ? 'on' : 'ghost') + '" data-act="lock" data-i="' + i + '" aria-pressed="' + !!s.locked + '">' + (s.locked ? 'Locked' : 'Lock') + '</button></div></div>';
    return h;
  }

  function renderResults() {
    var box = $('results');
    if (!S.items.length) {
      box.innerHTML = '<div class="card empty"><b>Your plan will show up here.</b><br>Add what you have, or try the demo pantry to see how it works.<div class="actions" style="justify-content:center"><button class="btn" data-act="demo">Load demo pantry</button></div></div>';
      return;
    }
    var res = S.result, inv = inventory(), sum = P.summarize(res, inv), h = '';
    h += '<div class="stats">' +
      '<div class="stat"><b>' + sum.filled + ' of ' + sum.total + '</b><span>meals planned</span></div>' +
      '<div class="stat"><b>' + sum.ready + '</b><span>ready to cook with what you have</span></div>' +
      '<div class="stat"><b>' + (sum.expiringTotal ? sum.expiringUsed + ' of ' + sum.expiringTotal : 'none') + '</b><span>' +
        (sum.expiringTotal ? 'items expiring within 5 days are used' : 'no expiry days added') + '</span></div></div>';
    if (sum.unusedExpiring.length) {
      h += '<div class="note warn"><b>Not used in time:</b> ' + sum.unusedExpiring.map(function (u) { return esc(nm(u.id)) + ' (' + u.days + 'd)'; }).join(', ') +
        '. Cook these first, freeze them, or plan more days or meals.</div>';
    }
    if (sum.filled < sum.total) {
      h += '<div class="note warn">Only ' + sum.filled + ' of ' + sum.total + ' meals could be planned with these filters. Add more food or allow more items to buy per meal.</div>';
    }
    h += '<div style="height:12px"></div>';
    var byDay = {};
    res.slots.forEach(function (s, i) { (byDay[s.day] = byDay[s.day] || []).push([s, i]); });
    Object.keys(byDay).forEach(function (d) {
      h += '<div class="day"><h3>' + esc(dayLabel(+d)) + '</h3>' + byDay[d].map(function (p) { return slotHtml(p[0], p[1]); }).join('') + '</div>';
    });
    h += '<div class="two-col">';
    h += '<div class="card"><h2>Shopping list</h2>';
    if (sum.buy.length) {
      h += '<ul class="plain">' + sum.buy.map(function (b) {
        return '<li><b>' + esc(nm(b.id)) + '</b>' + (b.count > 1 ? ' (' + b.count + ' meals)' : '') + '</li>'; }).join('') + '</ul>' +
        '<div class="actions"><button class="btn small" data-act="copy">Copy list</button><span id="copied" class="hint" style="align-self:center;margin:0"></span></div>';
    } else h += '<p class="hint">Nothing to buy. Everything in this plan is already in your kitchen.</p>';
    h += '</div>';
    var un = P.suggestUnlocks(opts());
    h += '<div class="card"><h2>Buy one thing, cook more</h2>';
    if (un.length) {
      h += '<p class="hint">Meals that are exactly one item short today:</p><ul class="plain">' + un.map(function (u) {
        return '<li><b>' + esc(nm(u.id)) + '</b> unlocks ' + u.count + (u.count > 1 ? ' meals' : ' meal') + ': ' + u.examples.map(esc).join(', ') + '</li>'; }).join('') + '</ul>';
    } else h += '<p class="hint">No single item would unlock a new meal with these filters.</p>';
    h += '</div></div>';
    box.innerHTML = h;
  }

  function render() { renderPantry(); renderResults(); }

  function syncControls() {
    $('days').value = S.days; $('daysOut').textContent = S.days;
    var r = document.querySelector('input[name=meals][value="' + S.meals + '"]'); if (r) r.checked = true;
    $('veg').checked = S.vegetarian; $('nopork').checked = S.noPork; $('dairyfree').checked = S.dairyFree;
    $('maxTime').value = S.maxTime; $('maxMissing').value = S.maxMissing;
  }

  // ---- events ----
  $('add').addEventListener('click', function () { var t = $('paste').value; if (t.trim()) { addText(t); $('paste').value = ''; } });
  $('paste').addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') $('add').click(); });
  $('demo').addEventListener('click', function () { S.items = []; S.unknown = []; addText(DEMO); });
  $('clear').addEventListener('click', function () { S.items = []; S.unknown = []; replan(true); });

  $('rows').addEventListener('change', function (e) {
    var t = e.target, i = t.getAttribute('data-i'), f = t.getAttribute('data-f');
    if (i == null) return;
    var v = t.value === '' ? null : Math.max(f === 'uses' ? 1 : 0, Math.min(f === 'uses' ? 14 : 30, parseInt(t.value, 10) || 0));
    if (f === 'uses') S.items[i].uses = v == null ? 1 : v; else S.items[i].expiry = v;
    replan(true);
  });
  $('rows').addEventListener('click', function (e) {
    var rm = e.target.getAttribute && e.target.getAttribute('data-rm');
    if (rm != null) { S.items.splice(+rm, 1); replan(true); }
  });

  $('days').addEventListener('input', function () { S.days = +this.value; $('daysOut').textContent = S.days; replan(true); });
  $('meals').addEventListener('change', function (e) { S.meals = +e.target.value; replan(true); });
  [['veg', 'vegetarian'], ['nopork', 'noPork'], ['dairyfree', 'dairyFree']].forEach(function (p) {
    $(p[0]).addEventListener('change', function () { S[p[1]] = this.checked; replan(true); });
  });
  $('maxTime').addEventListener('change', function () { S.maxTime = +this.value; replan(true); });
  $('maxMissing').addEventListener('change', function () { S.maxMissing = +this.value; replan(true); });
  $('shuffle').addEventListener('click', function () { S.seed += 1; S.exclude = {}; replan(false); });

  $('results').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!b || !S.result) return;
    var act = b.getAttribute('data-act'), i = +b.getAttribute('data-i');
    if (act === 'demo') { $('demo').click(); return; }
    if (act === 'lock') {
      var s = S.result.slots[i];
      if (S.locked[i]) { delete S.locked[i]; s.locked = false; } else { S.locked[i] = s.recipe.id; s.locked = true; }
      renderResults(); return;
    }
    if (act === 'swap') {
      var cur = S.result.slots[i], keep = {};
      S.result.slots.forEach(function (x, k) { if (k !== i && x.recipe) keep[k] = x.recipe.id; });
      S.exclude[i] = (S.exclude[i] || []).concat(cur.recipe ? [cur.recipe.id] : []);
      delete S.locked[i];
      S.result = P.plan(opts({ locked: keep }));
      Object.keys(S.locked).forEach(function (k) { if (S.result.slots[k]) S.result.slots[k].locked = true; });
      renderResults(); return;
    }
    if (act === 'copy') {
      var sum = P.summarize(S.result, inventory());
      var text = 'Shopping list\n' + sum.buy.map(function (x) { return '- ' + nm(x.id) + (x.count > 1 ? ' (' + x.count + ' meals)' : ''); }).join('\n');
      var done = function (msg) { var c = $('copied'); if (c) c.textContent = msg; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done('Copied'); }, function () { done('Copy blocked: select the list and copy by hand'); });
      else done('Copy is not available in this browser');
    }
  });

  load();
  syncControls();
  replan(true);
})();
