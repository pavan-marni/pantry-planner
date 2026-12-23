// Run with: node test.js   (no dependencies)
var assert = require('assert');
var P = require('./planner.js');
var D = require('./data.js');

var passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message); }
}
function plan(text, extra) {
  var parsed = P.parseList(text);
  var inv = P.makeInventory(parsed.items);
  var o = { inventory: inv, days: 5, meals: ['d'], filters: {}, maxMissing: 2, seed: 7, iterations: 200 };
  for (var k in (extra || {})) o[k] = extra[k];
  return { res: P.plan(o), inv: inv, opts: o };
}

var DEMO = ['2 chicken breasts, 3d', '1 dozen eggs', 'spinach, 2d', '1 bag rice', 'pasta', '2 onions',
  '3 tomatoes, 4d', 'garlic', '1 can chickpeas', '1 can coconut milk', 'cheese', 'milk, 5d', 'tortillas',
  'black beans', 'carrots', 'potatoes', 'soy sauce', 'bread, 3d', 'bananas, 2d', 'oats', 'yogurt, 4d',
  'cumin', 'curry powder'].join('\n');

console.log('Data');
test('every recipe ingredient exists in the dictionary', function () {
  D.recipes.forEach(function (r) { r.ing.forEach(function (id) { assert(P.ING[id], r.name + ' uses unknown ingredient ' + id); }); });
});
test('every recipe has 3+ ingredients, 1+ steps and a valid meal type', function () {
  D.recipes.forEach(function (r) {
    assert(r.ing.length >= 3, r.name + ' has too few ingredients');
    assert(r.steps.length >= 1, r.name + ' has no steps');
    r.meals.forEach(function (m) { assert('bld'.indexOf(m) >= 0, r.name + ' has bad meal type'); });
  });
});
test('recipe ids are unique', function () {
  var seen = {};
  D.recipes.forEach(function (r) { assert(!seen[r.id], 'duplicate id ' + r.id); seen[r.id] = 1; });
});

console.log('Parsing');
test('quantity and expiry: "2 chicken breasts, 3d"', function () {
  var r = P.parseList('2 chicken breasts, 3d');
  assert.deepStrictEqual(r.items, [{ id: 'chicken', uses: 2, expiry: 3 }]);
});
test('a dozen eggs is 6 uses (2 eggs per meal)', function () {
  assert.strictEqual(P.parseList('1 dozen eggs').items[0].uses, 6);
});
test('longest alias wins: coconut milk is not milk', function () {
  assert.strictEqual(P.parseList('coconut milk').items[0].id, 'coconutmilk');
  assert.strictEqual(P.parseList('peanut butter').items[0].id, 'peanutbutter');
  assert.strictEqual(P.parseList('sweet potatoes').items[0].id, 'sweetpotato');
});
test('weights convert to uses: 500g chicken is 2 uses', function () {
  assert.strictEqual(P.parseLine('500g chicken').uses, 2);
});
test('unknown items are reported, not guessed', function () {
  var r = P.parseList('dragonfruit\nrice');
  assert.deepStrictEqual(r.unknown, ['dragonfruit']);
  assert.strictEqual(r.items[0].id, 'rice');
});
test('same item twice is merged', function () {
  var r = P.parseList('2 onions\n1 onion, 2d');
  assert.strictEqual(r.items.length, 1);
  assert.strictEqual(r.items[0].uses, 3);
  assert.strictEqual(r.items[0].expiry, 2);
});
test('words that contain a unit letter are not read as expiry', function () {
  var r = P.parseLine('2 dal');
  assert.strictEqual(r.id, 'lentils');
  assert.strictEqual(r.expiry, null);
});

console.log('Planning rules');
test('vegetarian filter never picks meat or fish', function () {
  var p = plan(DEMO, { filters: { vegetarian: true } });
  p.res.slots.forEach(function (s) { if (s.recipe) assert(!s.recipe.flags.meat && !s.recipe.flags.fish, s.recipe.name); });
});
test('dairy-free and no-pork filters are respected', function () {
  var p = plan(DEMO, { filters: { dairyFree: true, noPork: true }, meals: ['b', 'l', 'd'] });
  p.res.slots.forEach(function (s) { if (s.recipe) assert(!s.recipe.flags.dairy && !s.recipe.flags.pork, s.recipe.name); });
});
test('max-time filter is respected', function () {
  var p = plan(DEMO, { filters: { maxTime: 20 }, meals: ['b', 'l', 'd'] });
  p.res.slots.forEach(function (s) { if (s.recipe) assert(s.recipe.time <= 20, s.recipe.name); });
});
test('with maxMissing 0 every planned meal is fully cookable', function () {
  var p = plan(DEMO, { maxMissing: 0 });
  p.res.slots.forEach(function (s) { if (s.recipe) assert.strictEqual(s.missing.length, 0, s.recipe.name); });
});
test('one chicken breast is only used once', function () {
  var p = plan('1 chicken breast\nrice\nonion\npasta\negg\nbell pepper\nsoy sauce\npeas\nnoodles\nbroccoli\ntortilla\nlettuce\ntomato\nyogurt', { maxMissing: 0, meals: ['l', 'd'] });
  var n = 0;
  p.res.slots.forEach(function (s) { if (s.recipe && s.have.indexOf('chicken') >= 0) n++; });
  assert(n <= 1, 'chicken used in ' + n + ' meals');
});
test('food is never used after it expires', function () {
  var p = plan('spinach, 0d\n2 eggs\ncheese\ntomato\nonion\nrice\nbread', { meals: ['b', 'l', 'd'], maxMissing: 3 });
  p.res.slots.forEach(function (s) {
    if (s.recipe && s.day >= 1) assert(s.have.indexOf('spinach') < 0, 'spinach used on day ' + s.day);
  });
});
test('food that expires soon is used early', function () {
  var p = plan(DEMO, { days: 3 });
  var spinachDay = null;
  p.res.slots.forEach(function (s) { if (s.recipe && s.have.indexOf('spinach') >= 0) spinachDay = s.day; });
  assert(spinachDay !== null && spinachDay <= 2, 'spinach (2 days left) was not used in time');
});
test('no repeated meals when there are enough recipes', function () {
  var p = plan(DEMO, { days: 7, meals: ['l', 'd'] });
  var seen = {};
  p.res.slots.forEach(function (s) { if (s.recipe) { assert(!seen[s.recipe.id], 'repeat: ' + s.recipe.name); seen[s.recipe.id] = 1; } });
});
test('locked meals stay where they are', function () {
  var base = plan(DEMO);
  var keep = base.res.slots[2].recipe.id;
  var again = plan(DEMO, { locked: { 2: keep }, seed: 99 });
  assert.strictEqual(again.res.slots[2].recipe.id, keep);
});
test('excluded recipe is not picked for that slot', function () {
  var base = plan(DEMO);
  var first = base.res.slots[0].recipe.id;
  var locked = {};
  base.res.slots.forEach(function (s, i) { if (i) locked[i] = s.recipe.id; });
  var swapped = plan(DEMO, { locked: locked, exclude: { 0: [first] } });
  assert.notStrictEqual(swapped.res.slots[0].recipe.id, first);
});
test('same seed gives the same plan', function () {
  var a = plan(DEMO).res.slots.map(function (s) { return s.recipe && s.recipe.id; });
  var b = plan(DEMO).res.slots.map(function (s) { return s.recipe && s.recipe.id; });
  assert.deepStrictEqual(a, b);
});
test('empty pantry with maxMissing 0 leaves slots empty instead of inventing meals', function () {
  var p = plan('', { maxMissing: 0 });
  p.res.slots.forEach(function (s) { assert.strictEqual(s.recipe, null); });
});

console.log('Summary and suggestions');
test('summary counts add up and the buy list matches missing items', function () {
  var p = plan(DEMO, { maxMissing: 2 });
  var s = P.summarize(p.res, p.inv);
  assert.strictEqual(s.total, 5);
  assert(s.ready <= s.filled && s.filled <= s.total);
  var missingTotal = 0;
  p.res.slots.forEach(function (x) { missingTotal += x.missing.length; });
  var buyTotal = 0;
  s.buy.forEach(function (b) { buyTotal += b.count; });
  assert.strictEqual(buyTotal, missingTotal);
});
test('unlock suggestions only name items that really unlock a recipe', function () {
  var parsed = P.parseList(DEMO);
  var inv = P.makeInventory(parsed.items);
  var sug = P.suggestUnlocks({ inventory: inv, meals: ['d'], filters: {} });
  assert(sug.length > 0);
  sug.forEach(function (u) { assert(!inv[u.id] || inv[u.id].uses <= 0, u.id + ' is already on hand'); assert(u.count >= 1); });
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
