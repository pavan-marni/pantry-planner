/* Ingredient dictionary and recipe book for Pantry Planner.
   Works in the browser (window.PantryData) and in Node (module.exports). */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.PantryData = data;
})(typeof self !== 'undefined' ? self : this, function () {
  var ingredients = [];

  // add(id, display name, category, default number of meals it covers, aliases, options)
  // Categories: protein, produce, dairy, staple, bakery, pantry, spice.
  // Spices are optional in recipes: a missing spice never blocks a meal.
  function add(id, name, cat, uses, aliases, o) {
    var d = { id: id, name: name, cat: cat, uses: uses, aliases: aliases || [name],
              per: 1, gper: 250, pack: 2, flags: [] };
    for (var k in (o || {})) d[k] = o[k];
    ingredients.push(d);
  }

  // Proteins
  add('chicken', 'chicken', 'protein', 2, ['chicken breast', 'chicken thigh', 'chicken drumstick', 'chicken wing', 'chicken'], { flags: ['meat'] });
  add('beef', 'beef', 'protein', 2, ['ground beef', 'minced beef', 'beef mince', 'stew meat', 'beef', 'mince', 'steak'], { flags: ['meat'] });
  add('pork', 'pork', 'protein', 2, ['pork chop', 'pork mince', 'pork loin', 'pork'], { flags: ['meat', 'pork'] });
  add('bacon', 'bacon', 'protein', 2, ['bacon'], { flags: ['meat', 'pork'] });
  add('sausage', 'sausage', 'protein', 2, ['sausage', 'chorizo', 'hot dog', 'bratwurst'], { flags: ['meat', 'pork'] });
  add('fish', 'white fish', 'protein', 2, ['white fish', 'fish fillet', 'fish', 'tilapia', 'cod', 'haddock'], { flags: ['fish'] });
  add('salmon', 'salmon', 'protein', 2, ['salmon'], { flags: ['fish'] });
  add('tuna', 'canned tuna', 'protein', 2, ['canned tuna', 'tuna'], { flags: ['fish'], pack: 2 });
  add('shrimp', 'shrimp', 'protein', 2, ['shrimp', 'prawn'], { flags: ['fish'] });
  add('egg', 'eggs', 'protein', 3, ['egg'], { per: 2, pack: 6 });
  add('tofu', 'tofu', 'protein', 2, ['tofu']);

  // Staples (long-lasting)
  add('lentils', 'lentils', 'staple', 5, ['red lentil', 'green lentil', 'lentil', 'dal', 'dhal'], { gper: 150, pack: 5 });
  add('chickpeas', 'chickpeas', 'staple', 3, ['chickpea', 'garbanzo bean', 'garbanzo', 'chana'], { pack: 2 });
  add('blackbeans', 'black beans', 'staple', 3, ['black bean'], { pack: 2 });
  add('beans', 'kidney beans', 'staple', 3, ['kidney bean', 'red bean', 'pinto bean', 'bean'], { pack: 2 });
  add('rice', 'rice', 'staple', 6, ['rice', 'basmati', 'jasmine'], { gper: 150, pack: 8 });
  add('pasta', 'pasta', 'staple', 4, ['pasta', 'spaghetti', 'penne', 'macaroni', 'fusilli'], { gper: 150, pack: 4 });
  add('noodles', 'noodles', 'staple', 3, ['rice noodle', 'egg noodle', 'noodle', 'ramen'], { gper: 150, pack: 3 });
  add('oats', 'oats', 'staple', 5, ['rolled oat', 'oatmeal', 'oat'], { gper: 100, pack: 6 });
  add('flour', 'flour', 'staple', 6, ['wheat flour', 'chapati flour', 'atta', 'flour'], { gper: 150, pack: 6 });
  add('maizeflour', 'maize flour', 'staple', 5, ['maize flour', 'ugali flour', 'corn flour', 'cornmeal', 'posho', 'unga'], { gper: 150, pack: 5 });

  // Bakery
  add('bread', 'bread', 'bakery', 3, ['sandwich bread', 'bread', 'toast'], { per: 2, pack: 3 });
  add('tortilla', 'tortillas', 'bakery', 3, ['tortilla', 'wrap'], { pack: 3 });

  // Produce
  add('potato', 'potatoes', 'produce', 3, ['potato'], { pack: 3 });
  add('sweetpotato', 'sweet potatoes', 'produce', 2, ['sweet potato'], { pack: 2 });
  add('onion', 'onions', 'produce', 4, ['onion'], { pack: 4 });
  add('garlic', 'garlic', 'produce', 6, ['garlic'], { pack: 6 });
  add('tomato', 'tomatoes', 'produce', 3, ['tomato'], { pack: 3 });
  add('spinach', 'spinach', 'produce', 2, ['spinach'], { pack: 2 });
  add('kale', 'kale (sukuma wiki)', 'produce', 2, ['sukuma wiki', 'collard green', 'collard', 'kale'], { pack: 2 });
  add('cabbage', 'cabbage', 'produce', 3, ['cabbage'], { pack: 3 });
  add('carrot', 'carrots', 'produce', 3, ['carrot'], { pack: 3 });
  add('bellpepper', 'bell pepper', 'produce', 2, ['bell pepper', 'capsicum'], { pack: 2 });
  add('broccoli', 'broccoli', 'produce', 2, ['broccoli'], { pack: 2 });
  add('mushroom', 'mushrooms', 'produce', 2, ['mushroom'], { pack: 2 });
  add('cucumber', 'cucumber', 'produce', 2, ['cucumber'], { pack: 2 });
  add('lettuce', 'lettuce', 'produce', 2, ['salad green', 'mixed green', 'lettuce', 'salad'], { pack: 2 });
  add('avocado', 'avocado', 'produce', 2, ['avocado'], { pack: 2 });
  add('lemon', 'lemon', 'produce', 3, ['lemon', 'lime'], { pack: 3 });
  add('banana', 'bananas', 'produce', 3, ['banana'], { pack: 3 });
  add('zucchini', 'zucchini', 'produce', 2, ['zucchini', 'courgette'], { pack: 2 });
  add('corn', 'corn', 'produce', 2, ['sweetcorn', 'corn', 'maize'], { pack: 2 });
  add('peas', 'peas', 'produce', 3, ['green pea', 'frozen pea', 'pea'], { pack: 3 });
  add('ginger', 'ginger', 'produce', 5, ['ginger'], { pack: 5 });
  add('cilantro', 'cilantro', 'produce', 2, ['cilantro', 'coriander', 'parsley', 'dhania'], { pack: 2 });
  add('chili', 'green chili', 'produce', 3, ['green chili', 'green chilli', 'chilli', 'chili', 'jalapeno'], { pack: 3 });
  add('berries', 'berries', 'produce', 2, ['strawberries', 'strawberry', 'blueberries', 'blueberry', 'berries', 'berry', 'raspberries'], { pack: 2 });

  // Dairy
  add('milk', 'milk', 'dairy', 4, ['milk'], { flags: ['dairy'], pack: 4 });
  add('cheese', 'cheese', 'dairy', 3, ['cheddar', 'mozzarella', 'parmesan', 'feta', 'cheese'], { flags: ['dairy'], pack: 3 });
  add('yogurt', 'yogurt', 'dairy', 3, ['yogurt', 'yoghurt', 'curd'], { flags: ['dairy'], pack: 3 });
  add('butter', 'butter', 'dairy', 6, ['butter'], { flags: ['dairy'], pack: 6 });
  add('paneer', 'paneer', 'dairy', 2, ['paneer'], { flags: ['dairy'], pack: 2 });

  // Pantry
  add('soy', 'soy sauce', 'pantry', 8, ['soy sauce', 'soya sauce'], { pack: 8 });
  add('cantomato', 'canned tomatoes', 'pantry', 4, ['canned tomato', 'tinned tomato', 'tomato paste', 'tomato sauce', 'passata', 'crushed tomato', 'chopped tomato'], { pack: 2 });
  add('coconutmilk', 'coconut milk', 'pantry', 2, ['coconut milk', 'coconut cream'], { pack: 2 });
  add('stock', 'stock', 'pantry', 6, ['stock cube', 'chicken stock', 'vegetable stock', 'broth', 'bouillon', 'stock'], { pack: 6 });
  add('peanutbutter', 'peanut butter', 'pantry', 6, ['peanut butter'], { pack: 6 });
  add('honey', 'honey', 'pantry', 8, ['honey'], { pack: 8 });
  add('mayo', 'mayonnaise', 'pantry', 6, ['mayonnaise', 'mayo'], { pack: 6 });
  add('salsa', 'salsa', 'pantry', 3, ['salsa'], { pack: 3 });

  // Spices (optional in recipes)
  add('cumin', 'cumin', 'spice', 99, ['cumin', 'jeera']);
  add('currypowder', 'curry powder', 'spice', 99, ['curry powder', 'masala powder', 'curry']);
  add('garammasala', 'garam masala', 'spice', 99, ['garam masala']);
  add('paprika', 'paprika', 'spice', 99, ['paprika']);
  add('turmeric', 'turmeric', 'spice', 99, ['turmeric']);
  add('italian', 'Italian seasoning', 'spice', 99, ['italian seasoning', 'mixed herbs', 'oregano', 'basil', 'thyme']);
  add('chiliflakes', 'chili flakes', 'spice', 99, ['chili flakes', 'chilli flakes', 'red pepper flakes', 'cayenne']);
  add('cinnamon', 'cinnamon', 'spice', 99, ['cinnamon']);
  add('tacoseasoning', 'taco seasoning', 'spice', 99, ['taco seasoning']);

  // Salt, pepper, cooking oil, water and sugar are always assumed to be on hand.
  var assumed = ['salt', 'pepper', 'cooking oil', 'water', 'sugar'];

  var recipes = [];
  // R(name, meals as letters b/l/d, minutes, ingredient ids, steps separated by |)
  function R(name, meals, time, ing, steps) {
    recipes.push({
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name: name,
      meals: meals.split(''),
      time: time,
      ing: ing.split(','),
      steps: steps.split('|')
    });
  }

  // Breakfast
  R('Veggie scramble', 'b', 10, 'egg,onion,tomato,spinach', 'Soften chopped onion and tomato in a little oil.|Add the spinach and stir until it wilts.|Pour in beaten eggs and stir gently until just set.');
  R('Cheese omelette', 'bl', 10, 'egg,cheese,tomato', 'Beat the eggs with a pinch of salt.|Cook in a hot, oiled pan until the edges set.|Add cheese and tomato, fold, and serve.');
  R('Masala omelette', 'bl', 12, 'egg,onion,tomato,chili,cilantro,turmeric', 'Chop the onion, tomato, chili and cilantro finely.|Mix into beaten eggs with a pinch of turmeric and salt.|Cook in an oiled pan, flipping once.');
  R('Banana oatmeal', 'b', 8, 'oats,milk,banana,cinnamon', 'Simmer the oats in milk for 4 minutes.|Slice in the banana and add a pinch of cinnamon.');
  R('Berry yogurt bowl', 'b', 5, 'yogurt,berries,oats,honey', 'Spoon yogurt into a bowl.|Top with berries, oats and a drizzle of honey.');
  R('Peanut butter banana toast', 'b', 5, 'bread,peanutbutter,banana', 'Toast the bread.|Spread with peanut butter and top with sliced banana.');
  R('Avocado egg toast', 'bl', 10, 'bread,avocado,egg,lemon', 'Toast the bread and mash the avocado with lemon juice.|Fry or boil the egg.|Pile avocado and egg on the toast.');
  R('Bacon and egg sandwich', 'bl', 12, 'bread,egg,bacon,cheese', 'Fry the bacon until crisp.|Fry the egg.|Stack bacon, egg and cheese between toasted bread.');
  R('Potato and egg hash', 'bld', 25, 'potato,onion,egg,bellpepper', 'Dice the potato and fry until golden, about 12 minutes.|Add onion and pepper and cook until soft.|Make wells, crack in the eggs and cover until set.');
  R('Banana pancakes', 'b', 20, 'flour,egg,milk,banana', 'Mash the banana and whisk with the egg, milk and flour.|Cook ladlefuls in an oiled pan until golden on both sides.');
  R('French toast', 'b', 15, 'bread,egg,milk,cinnamon', 'Whisk the egg, milk and cinnamon.|Soak the bread slices, then fry until golden on both sides.');
  R('Breakfast burritos', 'bl', 15, 'tortilla,egg,blackbeans,cheese,salsa', 'Scramble the eggs.|Warm the beans, then fill tortillas with eggs, beans, cheese and salsa.|Roll up and toast in a dry pan.');

  // Lunch and dinner
  R('Chicken fried rice', 'ld', 25, 'chicken,rice,egg,peas,onion,soy', 'Cook the rice ahead (cold rice works best).|Stir-fry diced chicken and onion until cooked.|Push aside, scramble the egg, then add rice, peas and soy sauce.');
  R('Veggie fried rice', 'ld', 20, 'rice,egg,carrot,peas,onion,soy', 'Cook the rice ahead.|Stir-fry diced carrot and onion, then add peas.|Push aside, scramble the egg, then add rice and soy sauce.');
  R('Chicken noodle stir-fry', 'ld', 25, 'chicken,noodles,bellpepper,broccoli,soy', 'Cook the noodles and drain.|Stir-fry sliced chicken until cooked, then add the vegetables.|Toss with the noodles and soy sauce.');
  R('Tofu and broccoli stir-fry', 'd', 25, 'tofu,broccoli,carrot,soy,rice', 'Press and cube the tofu, then fry until crisp.|Add broccoli and carrot and stir-fry for 4 minutes.|Add soy sauce and serve over rice.');
  R('Simple tomato spaghetti', 'ld', 25, 'pasta,cantomato,onion,garlic,italian', 'Soften onion and garlic in oil.|Add canned tomato and simmer for 10 minutes.|Toss with the cooked pasta.');
  R('Spinach and garlic pasta', 'ld', 20, 'pasta,spinach,garlic,cheese', 'Cook the pasta.|Saute garlic, then wilt in the spinach.|Toss with the pasta and top with cheese.');
  R('Garlic mushroom pasta', 'ld', 20, 'pasta,mushroom,garlic,butter', 'Cook the pasta.|Fry the mushrooms in butter until golden, then add garlic.|Toss with the pasta and a splash of pasta water.');
  R('Beef bolognese', 'd', 40, 'beef,pasta,cantomato,onion,garlic,italian', 'Brown the beef with onion and garlic.|Add canned tomato and simmer for 20 minutes.|Serve over the cooked pasta.');
  R('Beef tacos', 'ld', 25, 'beef,tortilla,tomato,cheese,lettuce,tacoseasoning', 'Brown the beef with taco seasoning.|Warm the tortillas.|Fill with beef, tomato, lettuce and cheese.');
  R('Bean quesadillas', 'ld', 15, 'tortilla,blackbeans,cheese,salsa', 'Mash half the beans and mix with the rest.|Spread on a tortilla with cheese, fold, and toast until crisp.|Serve with salsa.');
  R('Chicken wraps', 'ld', 20, 'chicken,tortilla,lettuce,tomato,yogurt', 'Pan-cook sliced chicken until done.|Fill warm tortillas with chicken, lettuce, tomato and a spoon of yogurt.');
  R('Tuna salad sandwich', 'l', 10, 'tuna,bread,mayo,cucumber', 'Mix the tuna with mayo.|Layer on bread with sliced cucumber.');
  R('Egg salad sandwich', 'l', 15, 'egg,bread,mayo,lettuce', 'Boil the eggs for 9 minutes, cool and chop.|Mix with mayo and serve on bread with lettuce.');
  R('Grilled cheese with tomato soup', 'ld', 20, 'bread,cheese,cantomato,butter', 'Simmer canned tomato with a splash of water, then mash or blend.|Butter the bread, fill with cheese and toast until golden.');
  R('Dal with rice', 'ld', 40, 'lentils,rice,onion,tomato,garlic,cumin,turmeric', 'Simmer rinsed lentils with turmeric until soft, about 25 minutes.|Fry onion, garlic, tomato and cumin, then stir into the lentils.|Serve with rice.');
  R('Chana masala', 'ld', 35, 'chickpeas,onion,tomato,garlic,ginger,rice,garammasala', 'Fry onion, garlic and ginger until golden.|Add tomato and garam masala and cook down, then add the chickpeas and a splash of water.|Simmer for 15 minutes and serve with rice.');
  R('Egg curry with rice', 'ld', 30, 'egg,onion,tomato,rice,garlic,ginger,currypowder', 'Boil and peel the eggs.|Fry onion, garlic and ginger, then add tomato and curry powder and cook down.|Add the eggs, simmer for 5 minutes, and serve with rice.');
  R('Sukuma wiki with ugali', 'ld', 30, 'kale,onion,tomato,maizeflour', 'Stir maize flour into boiling water until thick, for the ugali.|Fry onion and tomato, add shredded kale and cook for 5 minutes.|Serve the greens with the ugali.');
  R('Beef pilau', 'd', 50, 'beef,rice,onion,garlic,ginger,cumin,cinnamon', 'Brown the beef with onion, garlic and ginger.|Add the spices and water and simmer until the beef is tender.|Stir in the rice and cook covered until done.');
  R('Githeri', 'ld', 45, 'corn,beans,onion,tomato', 'Simmer the beans and corn until tender.|Fry onion and tomato, then stir into the pot.|Cook 10 more minutes and season.');
  R('Chicken and rice bowl', 'ld', 30, 'chicken,rice,bellpepper,onion', 'Cook the rice.|Sear chicken with onion and pepper until cooked.|Serve over the rice.');
  R('Chicken curry with rice', 'd', 40, 'chicken,onion,tomato,rice,garlic,ginger,currypowder', 'Brown the chicken, then set aside.|Fry onion, garlic and ginger, add tomato and curry powder, and return the chicken.|Simmer for 20 minutes and serve with rice.');
  R('Lemon garlic salmon with potatoes', 'd', 30, 'salmon,potato,lemon,garlic', 'Roast diced potatoes for 15 minutes.|Add the salmon with garlic and lemon.|Roast 12 more minutes.');
  R('Baked fish with vegetables', 'd', 25, 'fish,zucchini,tomato,lemon', 'Lay the vegetables in a baking dish and top with the fish.|Squeeze over lemon and bake at 200C (400F) for 15 minutes.');
  R('Garlic shrimp rice', 'ld', 20, 'shrimp,rice,garlic,lemon', 'Cook the rice.|Saute garlic, then the shrimp for 3 minutes.|Finish with lemon and toss with the rice.');
  R('Coconut chickpea curry', 'ld', 30, 'chickpeas,coconutmilk,spinach,onion,rice,currypowder', 'Fry the onion, add curry powder, then chickpeas and coconut milk.|Simmer for 15 minutes and stir in the spinach.|Serve with rice.');
  R('Coconut lentil soup', 'ld', 30, 'lentils,coconutmilk,carrot,onion,stock', 'Soften the onion and carrot.|Add lentils, stock and coconut milk and simmer for 20 minutes.');
  R('Chicken noodle soup', 'ld', 35, 'chicken,noodles,carrot,onion,stock', 'Simmer chicken, onion and carrot in stock for 20 minutes.|Shred the chicken, add the noodles and cook for 5 minutes.');
  R('Vegetable soup', 'ld', 30, 'potato,carrot,onion,cabbage,stock', 'Chop everything small.|Simmer in stock until tender, about 20 minutes.');
  R('Potato frittata', 'bld', 25, 'egg,potato,onion,cheese', 'Fry thin potato slices and onion until soft.|Pour over beaten eggs, top with cheese, and cook on low until set.|Finish under the grill or flip.');
  R('Sausage pasta', 'ld', 25, 'sausage,pasta,bellpepper,onion', 'Cook the pasta.|Brown sliced sausage with onion and pepper.|Toss together.');
  R('Pork chops with cabbage', 'd', 35, 'pork,cabbage,potato,garlic', 'Boil or roast the potatoes.|Sear the pork chops, then cook the cabbage with garlic in the same pan.|Serve together.');
  R('Stuffed sweet potatoes', 'ld', 45, 'sweetpotato,blackbeans,cheese,salsa', 'Bake the sweet potatoes until soft, about 40 minutes.|Split and fill with warm beans, cheese and salsa.');
  R('Bean chili', 'd', 40, 'beans,cantomato,onion,bellpepper,garlic,paprika,chiliflakes', 'Soften onion, pepper and garlic.|Add the beans, canned tomato and spices and simmer for 25 minutes.');
  R('Chickpea salad', 'l', 10, 'chickpeas,cucumber,tomato,lemon,avocado', 'Combine everything in a bowl.|Dress with lemon juice, oil, salt and pepper.');
  R('Cheesy salad bowl', 'l', 10, 'lettuce,cucumber,tomato,cheese', 'Chop the vegetables and toss together.|Crumble the cheese on top and dress with oil and lemon or vinegar.');
  R('Peanut noodles', 'ld', 15, 'noodles,peanutbutter,soy,cucumber', 'Cook the noodles.|Whisk peanut butter, soy sauce and a splash of hot water.|Toss with the noodles and sliced cucumber.');
  R('Egg and cabbage noodles', 'ld', 15, 'noodles,egg,cabbage,soy', 'Cook the noodles.|Stir-fry shredded cabbage, push aside, and scramble the eggs.|Add noodles and soy sauce and toss.');
  R('Tomato egg stir-fry', 'ld', 15, 'egg,tomato,onion,rice', 'Scramble the eggs and set aside.|Cook tomato and onion until saucy, return the eggs, and serve with rice.');
  R('Paneer bhurji with chapati', 'ld', 30, 'paneer,onion,tomato,flour,chili,garammasala', 'Make a soft dough from flour and water, then roll and cook as chapati.|Fry onion, chili and tomato, then crumble in the paneer.|Season with garam masala and serve with the chapati.');

  return { ingredients: ingredients, recipes: recipes, assumed: assumed };
});
