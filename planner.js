/* Pantry Planner: parsing, filtering and meal-plan search.
   Pure logic with no DOM, so it runs in the browser and in Node tests. */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./data.js') : root.PantryData);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Planner = api;
})(typeof self !== 'undefined' ? self : this, function (D) {
  var ING = {}, RB = {}, RECIPES = D.recipes;
  D.ingredients.forEach(function (i) { ING[i.id] = i; });
  var LEGUMES = { lentils: 1, chickpeas: 1, blackbeans: 1, beans: 1 };

  // Precompute what each recipe contains (flags used by the diet filters) and its main protein.
  RECIPES.forEach(function (r) {
    RB[r.id] = r;
    r.flags = {};
    r.main = null;
    r.ing.forEach(function (id) {
      ING[id].flags.forEach(function (f) { r.flags[f] = true; });
      if (!r.main && (ING[id].cat === 'protein' || LEGUMES[id])) r.main = id;
    });
  });

  // ---------- Parsing what the user types ----------
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var ALIASES = [];
  D.ingredients.forEach(function (i) {
    i.aliases.forEach(function (a) {
      ALIASES.push({ id: i.id, len: a.length, re: new RegExp('\\b' + esc(a) + '(?:s|es)?\\b') });
    });
  });
  ALIASES.sort(function (a, b) { return b.len - a.len; }); // longest alias wins ("coconut milk" beats "milk")

  function findIngredient(text) {
    for (var i = 0; i < ALIASES.length; i++) if (ALIASES[i].re.test(text)) return ALIASES[i].id;
    return null;
  }

  var NUMW = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, half: 0.5, dozen: 12 };
  var UNIT_W = { kg: 1000, g: 1, gram: 1, grams: 1, lb: 454, lbs: 454, pound: 454, pounds: 454, oz: 28 };
  var UNIT_PACK = { can: 1, cans: 1, tin: 1, tins: 1, pack: 1, packs: 1, packet: 1, packets: 1, bag: 1, bags: 1, bunch: 1, bunches: 1, loaf: 1, loaves: 1, box: 1, boxes: 1, dozen: 1, head: 1, heads: 1, carton: 1, jar: 1, bottle: 1 };
  var UNIT_IGN = { cup: 1, cups: 1, tbsp: 1, tsp: 1, tablespoon: 1, tablespoons: 1, teaspoon: 1, teaspoons: 1, clove: 1, cloves: 1, slice: 1, slices: 1, piece: 1, pieces: 1, pcs: 1, large: 1, medium: 1, small: 1, of: 1, ripe: 1, fresh: 1, frozen: 1, some: 1, few: 1, the: 1 };
  var EXPONLY = /^(?:(?:exp(?:ires?|iring)?|use by|in|good for)\s*)?\d+\s*(?:d|days?)(?:\s*left)?$|^(?:today|tomorrow)$/;

  // One line such as "2 chicken breasts 3d" -> { id, uses, expiry } (expiry = days from today, or null)
  function parseLine(raw) {
    var s = String(raw).toLowerCase().replace(/[()]/g, ' ').trim();
    if (!s) return null;
    var expiry = null;
    s = s.replace(/\btoday\b/, function () { expiry = 0; return ' '; })
         .replace(/\btomorrow\b/, function () { expiry = 1; return ' '; });
    s = s.replace(/(?:\b(?:exp(?:ires?|iring)?|use by|good for|in|for)\b\s*)?(\d+)\s*(?:d|days?)\b(?:\s*left)?/, function (m, n) { expiry = +n; return ' '; });
    s = s.replace(/[,:\-]+/g, ' ').replace(/\s+/g, ' ').trim();
    s = s.replace(/^(\d+)\s*x\s+/, '$1 ');
    var qty = null, unit = null;
    var tail = s.match(/\s+x\s*(\d+)$/);
    if (tail) { qty = +tail[1]; s = s.slice(0, tail.index); }
    var m = s.match(/^(\d+\/\d+|\d+(?:\.\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|half|dozen)\b\s*/);
    if (m && qty == null) {
      var tok = m[1];
      qty = /\//.test(tok) ? (+tok.split('/')[0] / +tok.split('/')[1]) : (NUMW[tok] != null ? NUMW[tok] : parseFloat(tok));
      if (tok === 'dozen') unit = 'dozen';
      s = s.slice(m[0].length);
    }
    for (var k = 0; k < 3; k++) {
      var w = s.match(/^([a-z]+)\b\s*/);
      if (!w) break;
      var word = w[1];
      if (UNIT_W[word] || UNIT_PACK[word]) { if (!unit) unit = word; s = s.slice(w[0].length); }
      else if (UNIT_IGN[word]) { s = s.slice(w[0].length); }
      else break;
    }
    var id = findIngredient(s) || findIngredient(raw.toLowerCase());
    if (!id) return { unknown: String(raw).trim() };
    var ing = ING[id], uses;
    if (qty == null) uses = ing.uses;
    else if (unit && UNIT_W[unit]) uses = qty * UNIT_W[unit] / ing.gper;
    else if (unit === 'dozen') uses = qty * 12 / ing.per;
    else if (unit && UNIT_PACK[unit]) uses = qty * ing.pack;
    else uses = qty / ing.per;
    uses = Math.min(14, Math.max(1, Math.round(uses)));
    return { id: id, uses: uses, expiry: expiry };
  }

  // Pasted text -> { items, unknown }. Items are separated by new lines, semicolons or commas;
  // a lone "3d" or "2 days" after a comma belongs to the item before it.
  function parseList(text) {
    var parts = [];
    String(text || '').split(/[\n;]+/).forEach(function (chunk) {
      chunk.split(',').forEach(function (p) {
        p = p.trim();
        if (!p) return;
        if (parts.length && EXPONLY.test(p.toLowerCase())) parts[parts.length - 1] += ' ' + p;
        else parts.push(p);
      });
    });
    var byId = {}, items = [], unknown = [];
    parts.forEach(function (p) {
      var r = parseLine(p);
      if (!r) return;
      if (r.unknown) { unknown.push(r.unknown); return; }
      var ex = byId[r.id];
      if (ex) {
        ex.uses = Math.min(14, ex.uses + r.uses);
        if (r.expiry != null) ex.expiry = ex.expiry == null ? r.expiry : Math.min(ex.expiry, r.expiry);
      } else { byId[r.id] = { id: r.id, uses: r.uses, expiry: r.expiry }; items.push(byId[r.id]); }
    });
    return { items: items, unknown: unknown };
  }

  function makeInventory(items) {
    var inv = {};
    (items || []).forEach(function (it) { inv[it.id] = { uses: it.uses, expiry: it.expiry == null ? null : it.expiry }; });
    return inv;
  }
  function cloneInv(inv) {
    var c = {};
    for (var k in inv) c[k] = { uses: inv[k].uses, expiry: inv[k].expiry };
    return c;
  }

  // ---------- Rules ----------
  function urgency(e) { return e == null ? 0 : e <= 1 ? 5 : e <= 3 ? 3 : e <= 5 ? 1 : 0; }

  // An ingredient is usable on a day if some of it is left and it has not expired by then.
  function usable(inv, id, day) {
    var it = inv[id];
    return !!it && it.uses > 0 && (it.expiry == null || day <= it.expiry);
  }

  function passes(r, f) {
    f = f || {};
    if (f.vegetarian && (r.flags.meat || r.flags.fish)) return false;
    if (f.noPork && r.flags.pork) return false;
    if (f.dairyFree && r.flags.dairy) return false;
    if (f.maxTime && r.time > f.maxTime) return false;
    return true;
  }

  // What would cooking recipe r on a given day need, given the inventory?
  function evaluate(r, inv, day) {
    var missing = [], have = [], expiring = [], spice = [], urg = 0;
    r.ing.forEach(function (id) {
      var g = ING[id];
      if (g.cat === 'spice') { if (inv[id]) spice.push(id); return; } // spices never block a meal
      if (usable(inv, id, day)) {
        have.push(id);
        var u = urgency(inv[id].expiry);
        if (u > 0) { urg += u; expiring.push(id); }
      } else missing.push(id);
    });
    return { missing: missing, have: have, expiring: expiring, spice: spice, urg: urg };
  }

  function consume(inv, ids) { ids.forEach(function (id) { inv[id].uses -= 1; }); }

  function rand(seed) { // small seeded generator so plans are repeatable
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Score for putting recipe r into slot i, given what is already planned.
  function value(r, ev, used, res, i) {
    var v = ev.urg                         // use up food that expires soon
          + ev.have.length                 // prefer meals built from what you already have
          - 4 * ev.missing.length          // every item you must buy costs points
          - 8 * (used[r.id] || 0);         // avoid repeating the same meal
    for (var back = 1; back <= 2; back++) { // avoid the same main protein twice in a row
      var prev = res[i - back];
      if (prev && prev.recipe && r.main && prev.recipe.main === r.main) v -= 3;
    }
    return v;
  }

  function mk(s, r, ev, locked) {
    return { day: s.day, meal: s.meal, recipe: r,
             missing: ev ? ev.missing : [], have: ev ? ev.have : [],
             expiring: ev ? ev.expiring : [], spice: ev ? ev.spice : [], locked: !!locked };
  }

  // Build a plan. Options: inventory, days, meals (['b','l','d']), filters, maxMissing,
  // seed, iterations, locked {slotIndex: recipeId}, exclude {slotIndex: [recipeId]}.
  function plan(o) {
    var meals = o.meals || ['d'], days = o.days || 5, f = o.filters || {};
    var maxMissing = o.maxMissing == null ? 2 : o.maxMissing;
    var locked = o.locked || {}, excl = o.exclude || {};
    var slots = [];
    for (var d = 0; d < days; d++) meals.forEach(function (m) { slots.push({ day: d, meal: m }); });
    var cand = {};
    meals.forEach(function (m) {
      cand[m] = RECIPES.filter(function (r) { return r.meals.indexOf(m) >= 0 && passes(r, f); });
    });
    var rng = rand(o.seed || 1), N = o.iterations || 300, best = null;

    for (var it = 0; it < N; it++) {
      var noise = it === 0 ? 0 : 2.5;     // first pass is pure greedy, later passes explore
      var inv = cloneInv(o.inventory), used = {}, res = new Array(slots.length), total = 0;

      slots.forEach(function (s, i) {       // reserve food for locked meals first
        var id = locked[i];
        if (id && RB[id]) {
          var r = RB[id], ev = evaluate(r, inv, s.day);
          consume(inv, ev.have);
          used[r.id] = (used[r.id] || 0) + 1;
          res[i] = mk(s, r, ev, true);
        }
      });

      slots.forEach(function (s, i) {
        if (res[i]) return;
        var ex = excl[i] || [], bestV = -1e9, pick = null, pev = null, pv = 0;
        cand[s.meal].forEach(function (r) {
          if (ex.indexOf(r.id) >= 0) return;
          var ev = evaluate(r, inv, s.day);
          if (ev.missing.length > maxMissing) return;
          var v = value(r, ev, used, res, i), vn = v + rng() * noise;
          if (vn > bestV) { bestV = vn; pick = r; pev = ev; pv = v; }
        });
        if (pick) {
          consume(inv, pev.have);
          used[pick.id] = (used[pick.id] || 0) + 1;
          res[i] = mk(s, pick, pev, false);
          total += pv;
        } else { res[i] = mk(s, null, null, false); total -= 10; }
      });

      if (!best || total > best.total) best = { total: total, slots: res };
    }
    return best;
  }

  // Totals shown above the plan: what is ready to cook, what to buy, what expires unused.
  function summarize(result, inventory) {
    var filled = 0, ready = 0, buy = {}, usedExp = {};
    result.slots.forEach(function (s) {
      if (!s.recipe) return;
      filled++;
      if (!s.missing.length) ready++;
      s.missing.forEach(function (id) {
        buy[id] = buy[id] || { id: id, count: 0, meals: [] };
        buy[id].count++;
        buy[id].meals.push(s.recipe.name);
      });
      s.expiring.forEach(function (id) { usedExp[id] = true; });
    });
    var expTotal = [], unused = [];
    for (var id in inventory) {
      if (urgency(inventory[id].expiry) > 0) {
        expTotal.push(id);
        if (!usedExp[id]) unused.push({ id: id, days: inventory[id].expiry });
      }
    }
    return { total: result.slots.length, filled: filled, ready: ready,
             buy: Object.keys(buy).map(function (k) { return buy[k]; }).sort(function (a, b) { return b.count - a.count; }),
             expiringTotal: expTotal.length, expiringUsed: Object.keys(usedExp).length, unusedExpiring: unused };
  }

  // "Buy one thing, unlock more meals": recipes that are exactly one item short today.
  function suggestUnlocks(o) {
    var f = o.filters || {}, meals = o.meals || ['d'], counts = {};
    RECIPES.forEach(function (r) {
      if (!passes(r, f) || !meals.some(function (m) { return r.meals.indexOf(m) >= 0; })) return;
      var ev = evaluate(r, o.inventory, 0);
      if (ev.missing.length === 1) {
        var id = ev.missing[0];
        counts[id] = counts[id] || { id: id, count: 0, examples: [] };
        counts[id].count++;
        if (counts[id].examples.length < 3) counts[id].examples.push(r.name);
      }
    });
    return Object.keys(counts).map(function (k) { return counts[k]; })
      .sort(function (a, b) { return b.count - a.count; }).slice(0, 5);
  }

  return { parseLine: parseLine, parseList: parseList, makeInventory: makeInventory, plan: plan,
           summarize: summarize, suggestUnlocks: suggestUnlocks, evaluate: evaluate, passes: passes,
           urgency: urgency, ING: ING, RECIPES: RECIPES, ASSUMED: D.assumed };
});
