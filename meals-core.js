/* Meal planning, brought over from Keel: the ingredient and meal lists, calorie and protein targets,
   the fill-in suggestions and the grocery list. Pure logic with no page code. Everything hangs off K.
   You choose each meal. Nothing is planned until it is picked, or until "Fill the rest" is asked for. */
const K = (() => {
/* ===== Keel data: ingredients and meals =====
   Pescatarian, dairy-free, no eggs. Dinners are also gluten-free, soy-free, honey-free and low in fructose. Nutrition per unit is approximate
   (USDA FoodData Central and typical US labels). Edit freely. */

// key: [name, section, unit, kcal, protein, carbs, fat, packLabel, unitsPerPack, buyMode, staple, note]
// buyMode: 'pack' = whole packs, 'lb' = by weight to the nearest quarter pound, 'each' = count
const ING_ROWS = {
  // Produce
  spinach:   ['Baby spinach', 'Produce', 'cup', 7, 0.9, 1.1, 0.1, '5-oz box', 5, 'pack', 0, ''],
  greens:    ['Salad greens', 'Produce', 'cup', 8, 0.6, 1.5, 0.1, 'bag or head', 6, 'pack', 0, ''],
  pepper:    ['Bell pepper', 'Produce', '', 30, 1, 7, 0.3, '', 1, 'each', 0, ''],
  onion:     ['Yellow onion', 'Produce', '', 44, 1.2, 10.3, 0.1, '', 1, 'each', 0, ''],
  broccoli:  ['Broccoli florets', 'Produce', 'cup', 31, 2.5, 6, 0.3, '12-oz bag', 4, 'pack', 0, 'Fresh or frozen both work'],
  cucumber:  ['Cucumber', 'Produce', '', 45, 2, 11, 0.3, '', 1, 'each', 0, ''],
  tomatoes:  ['Cherry tomatoes', 'Produce', 'cup', 27, 1.3, 5.8, 0.3, 'pint', 2, 'pack', 0, ''],
  potato:    ['Potato', 'Produce', '', 130, 3.5, 29, 0.2, '', 1, 'each', 0, 'Yukon gold or russet, medium'],
  avocado:   ['Avocado', 'Produce', '', 230, 2.9, 12, 21, '', 1, 'each', 0, ''],
  apple:     ['Apple', 'Produce', '', 95, 0.5, 25, 0.3, '', 1, 'each', 0, ''],
  dates:     ['Medjool date', 'Produce', '', 66, 0.4, 18, 0, '8-oz tub', 12, 'pack', 0, 'Pitted are easiest'],
  lime:      ['Lime', 'Produce', '', 20, 0.5, 7, 0.1, '', 1, 'each', 0, ''],
  lemon:     ['Lemon', 'Produce', '', 17, 0.6, 5.4, 0.2, '', 1, 'each', 0, ''],
  garlic:    ['Garlic', 'Produce', 'clove', 4, 0.2, 1, 0, 'head', 10, 'pack', 0, ''],
  ginger:    ['Fresh ginger', 'Produce', 'tbsp', 5, 0.1, 1, 0, 'small knob', 4, 'pack', 0, 'Grated. Keeps for months in the freezer'],
  cabbage:   ['Shredded cabbage or slaw mix', 'Produce', 'cup', 18, 0.9, 4, 0.1, '14-oz bag', 6, 'pack', 0, 'Undressed mix only'],
  carrot:    ['Carrot', 'Produce', '', 25, 0.6, 6, 0.1, '1-lb bag', 8, 'pack', 0, ''],
  cilantro:  ['Cilantro', 'Produce', 'handful', 1, 0.1, 0.2, 0, 'bunch', 6, 'pack', 0, ''],
  dill:      ['Fresh dill or parsley', 'Produce', 'handful', 1, 0.1, 0.2, 0, 'bunch', 6, 'pack', 0, ''],
  bokchoy:   ['Bok choy, chopped', 'Produce', 'cup', 9, 1.1, 1.5, 0.1, 'bunch', 6, 'pack', 0, ''],

  // Fish & seafood
  salmon:    ['Salmon fillet', 'Fish & seafood', 'oz', 55, 5.7, 0, 3.5, '', 16, 'lb', 0, 'Plain fillets. Marinades often contain soy, wheat or sugar'],
  cod:       ['Cod or other white fish', 'Fish & seafood', 'oz', 23, 5.1, 0, 0.2, '', 16, 'lb', 0, 'Plain fillets, fresh or frozen. Skip breaded or battered'],
  shrimp:    ['Shrimp, peeled', 'Fish & seafood', 'oz', 24, 5.7, 0, 0.15, '1-lb frozen bag', 16, 'pack', 0, 'Raw and plain. Skip seasoned or sauced packs'],
  smoked:    ['Smoked salmon', 'Fish & seafood', 'oz', 33, 5.2, 0, 1.2, '4-oz pack', 4, 'pack', 0, ''],
  tuna:      ['Light tuna in water', 'Canned & jarred', 'can', 120, 26, 0, 1, '5-oz can', 1, 'pack', 0, 'Light or skipjack is lower in mercury than albacore'],
  cansalmon: ['Canned salmon', 'Canned & jarred', 'can', 180, 27, 0, 7, '5-oz can', 1, 'pack', 0, 'With soft bones adds calcium'],

  // Plant protein & fridge
  tofu:      ['Extra-firm tofu', 'Plant protein & fridge', 'oz', 28, 3, 0.6, 1.6, '14-oz block', 14, 'pack', 0, 'Calcium-set tofu helps replace dairy calcium'],
  tempeh:    ['Tempeh', 'Plant protein & fridge', 'oz', 54, 5.5, 2.2, 3, '8-oz pack', 8, 'pack', 0, ''],
  soymilk:   ['Unsweetened soy milk', 'Plant protein & fridge', 'cup', 80, 7, 4, 4, 'half-gallon', 8, 'pack', 0, 'Pick one fortified with calcium and vitamin D'],
  soyyogurt: ['Plain soy yogurt', 'Plant protein & fridge', 'cup', 100, 7, 6, 4.5, '5.3-oz cup', 1, 'pack', 0, 'Compare protein. Many almond and coconut yogurts have 1 g'],
  hummus:    ['Hummus', 'Plant protein & fridge', 'tbsp', 35, 1, 2, 2.5, '10-oz tub', 18, 'pack', 0, 'Skip yogurt or feta versions'],

  // Frozen
  edamame:   ['Shelled edamame', 'Frozen', 'cup', 188, 18.4, 13.8, 8, '12-oz bag', 2.2, 'pack', 0, ''],
  blueberries: ['Blueberries', 'Frozen', 'cup', 80, 0.7, 19, 1, '16-oz bag', 3, 'pack', 0, 'Check label: plain blueberries only. Mixed-berry bags usually contain raspberries'],
  strawberries: ['Strawberries', 'Frozen', 'cup', 52, 0.6, 13.6, 0.2, '16-oz bag', 3, 'pack', 0, 'Plain strawberries, not a berry mix'],
  mango:     ['Mango chunks', 'Frozen', 'cup', 100, 1.4, 25, 0.6, '16-oz bag', 3, 'pack', 0, ''],
  cherries:  ['Dark sweet cherries', 'Frozen', 'cup', 90, 1.5, 22, 0.3, '16-oz bag', 3, 'pack', 0, ''],

  // Bread & grains
  bread:     ['Whole-grain bread', 'Bread & grains', 'slice', 110, 5, 22, 1.5, 'loaf', 20, 'pack', 0, 'Check label: many breads contain milk, whey or butter'],
  tortilla:  ['Whole-wheat tortilla', 'Bread & grains', '', 130, 4, 22, 3.5, 'pack of 8', 8, 'pack', 0, 'Check label: some contain milk or whey'],
  pita:      ['Whole-wheat pita', 'Bread & grains', '', 170, 6, 35, 1.7, 'pack of 6', 6, 'pack', 0, 'Check label: usually dairy-free'],
  ricecake:  ['Plain rice cake', 'Bread & grains', '', 35, 0.7, 7.3, 0.3, 'sleeve', 14, 'pack', 0, 'Plain only. Cheese and caramel flavors have dairy'],
  crackers:  ['Whole-grain crackers', 'Bread & grains', '', 20, 0.5, 3.3, 0.6, '8.5-oz box', 50, 'pack', 0, 'Check label: some crackers contain milk or butter'],
  chips:     ['Potato chips', 'Pantry', 'oz', 160, 2, 15, 10, '8-oz bag', 8, 'pack', 0, 'Single-serve 1-oz bags do the measuring for you'],
  oats:      ['Rolled oats', 'Bread & grains', 'cup', 300, 10, 54, 5, '18-oz canister', 6.5, 'pack', 1, ''],
  rice:      ['Brown rice, cooked', 'Bread & grains', 'cup', 218, 4.5, 46, 1.6, 'microwave pouch', 2, 'pack', 0, 'Check label on pouches: some contain soy or butter. A pot from dry rice is safest'],
  quinoa:    ['Quinoa, cooked', 'Bread & grains', 'cup', 222, 8.1, 39.4, 3.6, '12-oz bag dry', 6, 'pack', 0, '1 cup dry makes about 3 cups. Buy one labeled gluten-free'],
  gfpasta:   ['Brown rice pasta', 'Bread & grains', 'oz', 103, 2, 22, 0.9, '12-oz box', 12, 'pack', 0, 'Check label: must say gluten-free. Dry weight'],
  lentilpasta: ['Red lentil pasta', 'Bread & grains', 'oz', 95, 7, 17, 0.75, '8.8-oz box', 8.8, 'pack', 0, 'Check label: one ingredient, red lentil flour, and it must say gluten-free. Dry weight'],
  pasta:     ['Whole-wheat spaghetti', 'Bread & grains', 'oz', 100, 4, 21, 0.75, '16-oz box', 16, 'pack', 0, 'Dry weight. Chickpea pasta adds protein'],

  // Canned & jarred
  blackbeans:['Black beans', 'Canned & jarred', 'cup', 220, 14, 40, 1, '15-oz can', 1.5, 'pack', 0, 'Rinse to cut sodium'],
  chickpeas: ['Chickpeas', 'Canned & jarred', 'cup', 210, 10.7, 35, 3.8, '15-oz can', 1.5, 'pack', 0, ''],
  whitebeans:['Cannellini beans', 'Canned & jarred', 'cup', 225, 15, 40, 1, '15-oz can', 1.5, 'pack', 0, ''],
  kidney:    ['Red kidney beans', 'Canned & jarred', 'cup', 220, 14, 39, 0.5, '15-oz can', 1.5, 'pack', 0, 'Rinse to cut sodium'],
  lentils:   ['Lentils, cooked', 'Canned & jarred', 'cup', 230, 17.9, 39.9, 0.8, '15-oz can', 1.5, 'pack', 0, 'Check label: plain lentils, with no onion or garlic. Dry brown lentils simmer in 20 minutes'],
  applesauce: ['Unsweetened applesauce', 'Canned & jarred', 'cup', 102, 0.4, 27.5, 0.2, '24-oz jar', 3, 'pack', 0, 'Unsweetened, plain apple'],
  dicedtom:  ['Diced tomatoes', 'Canned & jarred', 'cup', 41, 2, 9, 0.3, '14.5-oz can', 1.75, 'pack', 0, ''],
  coconut:   ['Light coconut milk', 'Canned & jarred', 'cup', 150, 1, 3, 14, '13.5-oz can', 1.7, 'pack', 0, ''],
  salsa:     ['Salsa', 'Canned & jarred', 'tbsp', 5, 0.25, 1, 0, '16-oz jar', 30, 'pack', 0, ''],
  crunchy:   ['Roasted chickpea snacks', 'Canned & jarred', 'oz', 125, 6, 18, 3.5, '5-oz bag', 5, 'pack', 0, 'Check label: ranch and cheese flavors have dairy'],

  // Pantry
  pb:        ['Natural peanut butter', 'Pantry', 'tbsp', 95, 3.5, 3.5, 8, 'jar', 28, 'pack', 1, ''],
  almonds:   ['Almonds', 'Pantry', 'oz', 164, 6, 6, 14, 'bag', 16, 'pack', 1, '1 oz is about 23 almonds'],
  chia:      ['Chia seeds', 'Pantry', 'tbsp', 58, 2, 5, 3.7, 'bag', 28, 'pack', 1, ''],
  cocoa:     ['Unsweetened cocoa powder', 'Pantry', 'tbsp', 12, 1, 3, 0.7, 'tin', 40, 'pack', 1, ''],
  protein:   ['Plant protein powder', 'Pantry', 'scoop', 120, 24, 2, 2, 'tub', 25, 'pack', 1, 'Pea or soy. Must say dairy-free: no whey or casein'],
  coffee:    ['Cold coffee', 'Pantry', 'cup', 2, 0.3, 0, 0, '', 8, 'pack', 1, 'Leftover brewed coffee works'],
  oliveoil:  ['Olive oil', 'Pantry', 'tsp', 40, 0, 0, 4.5, 'bottle', 100, 'pack', 1, ''],
  sesameoil: ['Toasted sesame oil', 'Pantry', 'tsp', 40, 0, 0, 4.5, 'bottle', 50, 'pack', 1, ''],
  soysauce:  ['Low-sodium soy sauce', 'Pantry', 'tbsp', 10, 1.3, 1, 0, 'bottle', 30, 'pack', 1, ''],
  balsamic:  ['Balsamic vinegar', 'Pantry', 'tbsp', 14, 0, 2.7, 0, 'bottle', 30, 'pack', 1, ''],
  chili:     ['Chili powder and cumin', 'Pantry', 'tsp', 6, 0.3, 1, 0.3, 'jars', 40, 'pack', 1, 'Plain spices. Some taco packets contain milk'],
  spice:     ['Ground cumin and smoked paprika', 'Pantry', 'tsp', 6, 0.3, 1, 0.3, 'jars', 40, 'pack', 1, 'Check label: single-ingredient spices only. Blends can hide wheat, soy or sugar'],
  turmeric:  ['Ground turmeric', 'Pantry', 'tsp', 8, 0.2, 1.4, 0.2, 'jar', 40, 'pack', 1, ''],
  vinegar:   ['Distilled white vinegar', 'Pantry', 'tsp', 1, 0, 0, 0, 'bottle', 100, 'pack', 1, 'Plain distilled only. Not malt vinegar (gluten) or seasoned rice vinegar (sugar)'],
  bakingpowder: ['Baking powder', 'Pantry', 'tsp', 2, 0, 1, 0, 'tin', 40, 'pack', 1, ''],
  cinnamon:  ['Ground cinnamon', 'Pantry', 'tsp', 6, 0.1, 2, 0, 'jar', 40, 'pack', 1, ''],
  maple:     ['Maple syrup', 'Pantry', 'tbsp', 52, 0, 13.4, 0, 'bottle', 16, 'pack', 1, 'Real maple syrup, not pancake syrup'],
  curry:     ['Curry powder', 'Pantry', 'tsp', 7, 0.3, 1.2, 0.3, 'jar', 40, 'pack', 1, ''],
};

const SECTIONS = ['Produce', 'Fish & seafood', 'Plant protein & fridge', 'Frozen', 'Bread & grains', 'Canned & jarred', 'Pantry'];

/* Rough prices in US dollars for the way each item is bought: one pack as labelled above, one piece, or one pound (fish).
   They are estimates for an organic grocery store, not any one store's shelf prices, and are always shown marked as estimates.
   A price typed in the app replaces the estimate for that item. Pantry staples carry no price: the list only asks you to check them. */
const PRICE_EST = {
  spinach: 3.99, greens: 3.99, pepper: 2.29, onion: 0.99, broccoli: 4.49, cucumber: 1.79, tomatoes: 4.49, potato: 0.99, avocado: 2.29, apple: 1.25,
  dates: 5.99, lime: 0.69, lemon: 0.99, garlic: 1.29, ginger: 1.29, cabbage: 3.49, carrot: 1.99, cilantro: 1.99, dill: 2.49, bokchoy: 2.99,
  salmon: 16.99, cod: 13.99, shrimp: 13.99, smoked: 9.99, tuna: 3.49, cansalmon: 4.99,
  tofu: 2.99, tempeh: 3.99, soymilk: 4.49, soyyogurt: 1.99, hummus: 4.99,
  edamame: 3.99, blueberries: 6.99, strawberries: 5.99, mango: 5.49, cherries: 6.99,
  bread: 5.99, tortilla: 4.49, pita: 3.99, ricecake: 3.99, crackers: 4.99, chips: 4.49, rice: 2.99, quinoa: 5.49, gfpasta: 4.29, lentilpasta: 3.99, pasta: 2.99,
  blackbeans: 1.99, chickpeas: 1.99, whitebeans: 1.99, kidney: 1.99, lentils: 2.49, applesauce: 4.49, dicedtom: 2.29, coconut: 2.99, salsa: 4.99, crunchy: 4.49,
};

/* Meals. type: b = breakfast, l = lunch, d = dinner, s = snack.
   tags: smoothie, ahead (make the night before), batch (cook once for several lunches),
   assemble (5-minute pack), nocook, weekend, pre / post (workout timing),
   fav (shown first when picking), treat (pick it yourself: never filled in for you),
   gf (dinner made without gluten, soy, honey, fruit, added sugar, onion or garlic),
   nofish (dinner with no fish or shellfish, made under the same rules as gf),
   kid (weekend family breakfast, cooked for the whole table)
   main: the main protein, used to keep variety across a day
   keeps: fridge days for packed lunches */
const MEAL_ROWS = [
  // ---------- Breakfast: simple, smoothie-led ----------
  { id: 'b-pb', name: 'PB and blueberry smoothie', type: 'b', time: 5, tags: ['smoothie', 'nocook', 'fav'], main: 'plant',
    ing: [['protein', 1], ['blueberries', 1], ['soymilk', 1], ['pb', 1], ['spinach', 1]],
    steps: ['Blend everything until smooth. The frozen blueberries make it thick and cold without ice.'],
    tip: 'Tastes like a peanut butter and jelly sandwich. Night before: put everything except the soy milk in a jar in the freezer.' },
  { id: 'b-berry', name: 'Strawberry oat smoothie', type: 'b', time: 5, tags: ['smoothie', 'nocook'], main: 'plant',
    ing: [['protein', 1], ['strawberries', 1], ['soymilk', 1], ['oats', 0.25], ['chia', 1]],
    steps: ['Blend the oats first for a few seconds, then add the rest and blend until smooth.'],
    tip: 'The oats keep you full until lunch.' },
  { id: 'b-mango', name: 'Mango green smoothie', type: 'b', time: 5, tags: ['smoothie', 'nocook'], main: 'plant',
    ing: [['protein', 1], ['mango', 1], ['spinach', 2], ['soymilk', 1], ['avocado', 0.25], ['chia', 1]],
    steps: ['Blend everything until smooth. Add a splash of water if it is too thick.'] },
  { id: 'b-mocha', name: 'Mocha oat smoothie', type: 'b', time: 5, tags: ['smoothie', 'nocook'], main: 'plant',
    ing: [['protein', 1], ['coffee', 0.5], ['soymilk', 1], ['cocoa', 1], ['pb', 1], ['oats', 0.25], ['avocado', 0.25]],
    steps: ['Blend the oats first, then add the rest with a handful of ice. The avocado makes it creamy. Breakfast and coffee in one cup.'],
    tip: 'If your protein powder is unsweetened, add a teaspoon of maple syrup.' },
  { id: 'b-cherry', name: 'Cherry cocoa smoothie', type: 'b', time: 5, tags: ['smoothie', 'nocook'], main: 'plant',
    ing: [['protein', 1], ['cherries', 1], ['cocoa', 1], ['soymilk', 1], ['oats', 0.25]],
    steps: ['Blend the oats first, then add the rest and blend until smooth.'],
    tip: 'A good one after a hard session the night before.' },
  { id: 'b-oats', name: 'Protein overnight oats', type: 'b', time: 5, tags: ['ahead', 'nocook'], main: 'plant',
    ing: [['oats', 0.5], ['soymilk', 1], ['protein', 1], ['blueberries', 0.5], ['chia', 1]],
    steps: ['Night before: stir everything together in a jar and refrigerate.', 'Morning: grab it and go. Eat cold or warm it for a minute.'],
    tip: 'Make two or three jars at once. They keep 3 days.' },
  { id: 'b-chia', name: 'Protein chia pudding', type: 'b', time: 5, tags: ['ahead', 'nocook'], main: 'plant',
    ing: [['chia', 2], ['soymilk', 1], ['protein', 1], ['blueberries', 0.5]],
    steps: ['Night before: whisk chia, soy milk and protein powder. Refrigerate.', 'Morning: top with blueberries.'] },
  { id: 'b-toast', name: 'PB apple toast and soy shake', type: 'b', time: 5, tags: ['pre', 'fav'], main: 'plant',
    ing: [['bread', 2], ['pb', 1], ['apple', 0.5], ['soymilk', 1], ['protein', 1]],
    steps: ['Toast the bread, spread with peanut butter, top with thin apple slices.', 'Shake the protein powder with the soy milk.'],
    tip: 'The biggest breakfast here. Good before a morning session or a game.' },
  { id: 'b-pboats', name: 'Peanut butter oatmeal', type: 'b', time: 5, tags: ['fav'], main: 'plant',
    ing: [['oats', 0.5], ['soymilk', 1], ['protein', 1], ['pb', 1], ['cinnamon', 0.25]],
    steps: ['Microwave the oats and soy milk for 2 minutes, stirring halfway.', 'Stir in the protein powder, then the peanut butter and cinnamon. Loosen with a splash of soy milk if it is thick.'],
    tip: 'Sliced apple on top is good here.' },
  { id: 'b-lox', off: 1, name: 'Smoked salmon avocado toast', type: 'b', time: 6, tags: ['weekend'], main: 'salmon',
    ing: [['bread', 2], ['smoked', 3], ['avocado', 0.5], ['cucumber', 0.25], ['lemon', 0.25]],
    steps: ['Toast the bread and mash the avocado onto it.', 'Top with smoked salmon, cucumber slices, lemon and black pepper.'] },
  { id: 'b-tofu', name: 'Tofu scramble wrap', type: 'b', time: 12, tags: ['weekend'], main: 'tofu',
    ing: [['tofu', 7], ['spinach', 1], ['pepper', 0.5], ['tortilla', 1], ['salsa', 2], ['avocado', 0.25], ['oliveoil', 1], ['chili', 1]],
    steps: ['Crumble the tofu into a hot oiled pan with the diced pepper and spices. Cook 5 minutes.', 'Stir in the spinach until wilted.', 'Wrap in the tortilla with salsa and avocado.'] },

  // ---------- Weekend family breakfasts: kid-friendly, still dairy-free with no eggs or meat ----------
  // These use wheat, soy, fruit and maple syrup.
  { id: 'b-kid-pancakes', name: 'Blueberry oat pancakes', type: 'b', time: 20, tags: ['kid', 'weekend'], main: 'plant',
    ing: [['oats', 0.5], ['applesauce', 0.25], ['soymilk', 0.5], ['bakingpowder', 1], ['cinnamon', 0.5], ['oliveoil', 1], ['blueberries', 0.5], ['pb', 1], ['maple', 1]],
    steps: ['Blend the oats to a flour. Add the applesauce, soy milk, baking powder, cinnamon and a pinch of salt and blend to a batter. Rest it 5 minutes.', 'Cook small pancakes in a lightly oiled pan over medium heat, about 2 minutes a side. Drop a few blueberries onto each before flipping.', 'Serve with peanut butter and a little maple syrup.'],
    tip: 'Let the kids pour the batter into shapes. Peanut-free house? Sunflower seed butter works the same.' },
  { id: 'b-kid-toast', name: 'Cinnamon French toast sticks', type: 'b', time: 15, tags: ['kid', 'weekend'], main: 'plant',
    ing: [['bread', 2], ['applesauce', 0.25], ['soymilk', 0.5], ['chia', 1], ['cinnamon', 0.5], ['oliveoil', 2], ['maple', 1], ['blueberries', 0.5]],
    steps: ['Whisk the applesauce into the soy milk with the chia and cinnamon. Let it thicken for 5 minutes.', 'Cut the bread into sticks. Dip each one quickly so it coats without soaking through.', 'Pan-fry in the oil until golden on every side. Serve with maple syrup for dipping and blueberries.'],
    tip: 'No eggs needed: the applesauce and chia make the custard. Day-old bread holds up best.' },
  { id: 'b-kid-tacos', name: 'Build-your-own breakfast tacos', type: 'b', time: 15, tags: ['kid', 'weekend'], main: 'tofu',
    ing: [['tortilla', 2], ['tofu', 5], ['blackbeans', 0.25], ['avocado', 0.25], ['salsa', 2], ['oliveoil', 1], ['chili', 0.5]],
    steps: ['Crumble the tofu into a hot oiled pan with the spices and a pinch of salt. Cook 5 minutes until golden.', 'Warm the beans and the tortillas.', 'Put everything on the table and let everyone build their own.'],
    tip: 'The scrambled tofu stands in for eggs. Mild salsa for the kids, hot sauce for you.' },
  { id: 'b-kid-parfait', name: 'Yogurt parfait bar', type: 'b', time: 5, tags: ['kid', 'weekend', 'nocook'], main: 'plant',
    ing: [['soyyogurt', 1.5], ['blueberries', 0.75], ['apple', 0.5], ['oats', 0.25], ['almonds', 0.5]],
    steps: ['Toast the oats in a dry pan for 3 minutes, or use them as they are.', 'Set out the yogurt, blueberries, diced apple, oats and chopped almonds. Everyone layers their own glass.'],
    tip: 'Thaw the blueberries overnight in the fridge. Their juice makes the syrup. Chop the almonds small for little ones.' },
  { id: 'b-kid-bowl', name: 'Mango blueberry smoothie bowls', type: 'b', time: 8, tags: ['kid', 'weekend', 'nocook'], main: 'plant',
    ing: [['mango', 1], ['blueberries', 0.75], ['soymilk', 0.5], ['pb', 1], ['oats', 0.25], ['chia', 1]],
    steps: ['Blend the frozen mango, most of the blueberries, the soy milk and peanut butter until thick like soft-serve. Use less liquid than for a drinking smoothie.', 'Pour into bowls and let the kids add stripes of oats, chia and the rest of the blueberries.'],
    tip: 'For your own bowl, blend in a scoop of protein powder and log it with + Something else.' },
  { id: 'b-kid-rollups', name: 'Peanut butter apple roll-ups', type: 'b', time: 5, tags: ['kid', 'weekend', 'nocook'], main: 'plant',
    ing: [['tortilla', 1], ['pb', 2], ['apple', 0.5], ['cinnamon', 0.25], ['soymilk', 1]],
    steps: ['Spread the tortilla with peanut butter, cover with thin apple slices and a shake of cinnamon, and roll it up tight.', 'Slice into rounds like sushi. Serve with a glass of soy milk.'],
    tip: 'Peanut-free house? Sunflower seed butter works the same.' },
  { id: 'b-kid-oatcups', name: 'Blueberry baked oatmeal cups', type: 'b', time: 30, tags: ['kid', 'weekend'], main: 'plant',
    ing: [['oats', 0.5], ['applesauce', 0.25], ['soymilk', 0.5], ['blueberries', 0.5], ['chia', 1], ['cinnamon', 0.5], ['bakingpowder', 0.5], ['pb', 1]],
    steps: ['Stir together the applesauce, oats, soy milk, chia, baking powder and cinnamon, then fold in the blueberries.', 'Spoon into an oiled muffin tin, about three cups a person. Bake at 350°F for 22 to 25 minutes.', 'Top with peanut butter. Leftovers keep 4 days and reheat in 30 seconds.'] },

  // ---------- Lunch: packs for work ----------
  { id: 'l-salmonbowl', name: 'Salmon rice bowl with edamame', type: 'l', time: 25, tags: ['batch', 'fav'], main: 'salmon', keeps: 3, pack: 'Eat cold or reheat',
    ing: [['salmon', 5], ['rice', 0.75], ['edamame', 0.5], ['cucumber', 0.5], ['soysauce', 1], ['sesameoil', 1]],
    steps: ['Bake the salmon at 400°F for 12 to 14 minutes with salt and pepper.', 'Divide rice, edamame and sliced cucumber between containers. Flake the salmon on top.', 'Pack the soy sauce and sesame oil in a small pot and pour over at lunch.'] },
  { id: 'l-tunabean', off: 1, name: 'Tuna and white bean salad box', type: 'l', time: 10, tags: ['batch', 'nocook'], main: 'tuna', keeps: 3, pack: 'Eat cold',
    ing: [['tuna', 1], ['whitebeans', 0.75], ['tomatoes', 0.5], ['cucumber', 0.5], ['greens', 2], ['oliveoil', 2], ['lemon', 0.5], ['pita', 1]],
    steps: ['Toss drained tuna, rinsed beans, halved tomatoes and diced cucumber with olive oil, lemon, salt and pepper.', 'Pack the greens on top so they stay crisp. Pita on the side.'],
    tip: 'No cooking at all. The bean mix gets better on day two.' },
  { id: 'l-salmonbean', name: 'Salmon and white bean salad box', type: 'l', time: 10, tags: ['batch', 'nocook', 'fav'], main: 'salmon', keeps: 3, pack: 'Eat cold',
    ing: [['cansalmon', 1], ['whitebeans', 0.75], ['tomatoes', 0.5], ['cucumber', 0.5], ['greens', 2], ['oliveoil', 1], ['lemon', 0.5], ['pita', 1]],
    steps: ['Toss drained canned salmon, rinsed beans, halved tomatoes and diced cucumber with olive oil, lemon, salt and pepper.', 'Pack the greens on top so they stay crisp. Pita on the side.'] },
  { id: 'l-tofubowl', name: 'Sesame tofu rice bowl', type: 'l', time: 30, tags: ['batch'], main: 'tofu', keeps: 4, pack: 'Reheat',
    ing: [['tofu', 7], ['rice', 0.75], ['broccoli', 1.5], ['edamame', 0.5], ['soysauce', 1], ['sesameoil', 1], ['garlic', 1]],
    steps: ['Press and cube the tofu. Toss with soy sauce, garlic and sesame oil.', 'Roast the tofu and broccoli on one sheet pan at 425°F for 20 minutes.', 'Pack over rice with the edamame.'] },
  { id: 'l-shrimpbowl', name: 'Shrimp burrito bowl', type: 'l', time: 20, tags: ['batch'], main: 'shrimp', keeps: 3, pack: 'Reheat',
    ing: [['shrimp', 6], ['rice', 0.75], ['blackbeans', 0.5], ['pepper', 0.5], ['salsa', 4], ['avocado', 0.25], ['lime', 0.5], ['chili', 1], ['oliveoil', 1]],
    steps: ['Sear the sliced pepper in oil, add shrimp and spices, cook 3 to 4 minutes.', 'Pack over rice and beans with salsa.', 'Add the avocado and lime the morning you eat it.'] },
  { id: 'l-curry', name: 'Chickpea, tofu and spinach curry', type: 'l', time: 30, tags: ['batch'], main: 'tofu', style: 'curry', keeps: 4, pack: 'Reheat',
    ing: [['chickpeas', 0.75], ['tofu', 5], ['coconut', 0.25], ['dicedtom', 0.5], ['spinach', 2], ['onion', 0.25], ['rice', 0.75], ['curry', 2], ['garlic', 1]],
    steps: ['Soften the onion and garlic, stir in the curry powder for a minute.', 'Add tomatoes, coconut milk, chickpeas and cubed tofu. Simmer 15 minutes.', 'Wilt in the spinach. Pack over rice.'],
    tip: 'Freezes well. Lower in protein than the fish lunches, so pair it with a shake.' },
  { id: 'l-quinoa', name: 'Mediterranean quinoa salad with salmon', type: 'l', time: 15, tags: ['batch', 'nocook', 'fav'], main: 'salmon', keeps: 3, pack: 'Eat cold',
    ing: [['cansalmon', 1], ['quinoa', 0.75], ['chickpeas', 0.25], ['cucumber', 0.5], ['tomatoes', 0.5], ['oliveoil', 2], ['lemon', 0.5]],
    steps: ['Toss cooked quinoa, chickpeas, diced cucumber and halved tomatoes with olive oil, lemon, salt and pepper.', 'Flake the canned salmon over each portion.'] },
  { id: 'l-chili', name: 'Tempeh and black bean chili', type: 'l', time: 35, tags: ['batch'], main: 'tempeh', keeps: 5, pack: 'Reheat',
    ing: [['tempeh', 4], ['blackbeans', 0.5], ['dicedtom', 0.75], ['onion', 0.25], ['pepper', 0.5], ['rice', 0.5], ['chili', 2], ['garlic', 1], ['oliveoil', 1]],
    steps: ['Crumble the tempeh and brown it in oil with the onion, pepper and garlic.', 'Add spices, beans and tomatoes. Simmer 20 minutes.', 'Pack over rice.'],
    tip: 'Freezes well in single portions.' },
  { id: 'l-tunawrap', off: 1, name: 'Tuna avocado wrap and an apple', type: 'l', time: 5, tags: ['assemble', 'nocook'], main: 'tuna', keeps: 1, pack: 'Eat cold',
    ing: [['tortilla', 1], ['tuna', 1], ['avocado', 0.5], ['spinach', 1], ['lemon', 0.25], ['apple', 1]],
    steps: ['Mash the tuna with avocado, lemon, salt and pepper. No mayo needed.', 'Roll in the tortilla with spinach. Wrap tightly in foil.'],
    tip: 'Five minutes in the morning. The lemon keeps the avocado green until lunch.' },
  { id: 'l-salmonwrap', name: 'Salmon avocado wrap and an apple', type: 'l', time: 5, tags: ['assemble', 'nocook', 'fav'], main: 'salmon', keeps: 1, pack: 'Eat cold',
    ing: [['tortilla', 1], ['cansalmon', 1], ['avocado', 0.5], ['spinach', 1], ['lemon', 0.25], ['apple', 1]],
    steps: ['Mash the drained canned salmon with avocado, lemon, salt and pepper.', 'Roll in the tortilla with spinach. Wrap tightly in foil.'] },
  { id: 'l-pbbox', name: 'Peanut butter apple sandwich with edamame', type: 'l', time: 5, tags: ['assemble', 'nocook', 'fav'], main: 'plant', keeps: 1, pack: 'Eat cold',
    ing: [['bread', 2], ['pb', 2], ['apple', 1], ['edamame', 0.75]],
    steps: ['Spread the peanut butter on the bread and layer in thin apple slices from half the apple.', 'Pack the rest of the apple and the edamame on the side. The edamame thaws by lunch.'] },
  { id: 'l-noodles', name: 'Peanut noodle box with tofu', type: 'l', time: 25, tags: ['batch', 'fav'], main: 'tofu', style: 'noodles', keeps: 4, pack: 'Eat cold',
    ing: [['pasta', 2], ['tofu', 5], ['edamame', 0.5], ['carrot', 1], ['cabbage', 1], ['pb', 1], ['soysauce', 1], ['lime', 0.5], ['sesameoil', 1]],
    steps: ['Cook the spaghetti, rinse cold. Pan-fry the cubed tofu until golden.', 'Whisk peanut butter, soy sauce, lime, sesame oil and a splash of hot water.', 'Toss noodles, tofu, edamame, grated carrot and cabbage with the sauce.'] },
  { id: 'l-snackbox', off: 1, name: 'Smoked salmon and hummus box', type: 'l', time: 5, tags: ['assemble', 'nocook'], main: 'salmon', keeps: 2, pack: 'Eat cold',
    ing: [['smoked', 3], ['hummus', 3], ['pita', 1], ['cucumber', 0.5], ['tomatoes', 0.5], ['edamame', 0.5]],
    steps: ['Pack everything in a divided container. Nothing to cook.'] },
  { id: 'l-shrimpsalad', name: 'Shrimp and quinoa power salad', type: 'l', time: 20, tags: ['batch'], main: 'shrimp', keeps: 3, pack: 'Eat cold',
    ing: [['shrimp', 6], ['quinoa', 0.75], ['greens', 2], ['tomatoes', 0.5], ['cucumber', 0.5], ['chickpeas', 0.25], ['oliveoil', 2], ['balsamic', 1]],
    steps: ['Sear the shrimp 2 minutes a side with salt and pepper. Cool.', 'Pack quinoa, chickpeas, tomatoes and cucumber, shrimp on top, greens last.', 'Carry the oil and balsamic in a small pot.'] },

  // ---------- Dinner: your cook nights ----------
  // Cooked for the table, so every dinner is also gluten-free, soy-free and honey-free, with no fruit,
  // no added sugar, and no onion or garlic. Vegetables are the lowest-sugar ones. Ids are unchanged
  // from the first version so saved plans still load.
  { id: 'd-sheetsalmon', name: 'Sheet-pan salmon, potatoes and broccoli', type: 'd', time: 30, tags: ['gf', 'fav'], main: 'salmon',
    ing: [['salmon', 6], ['potato', 1], ['broccoli', 1], ['oliveoil', 2], ['dill', 1]],
    steps: ['Roast the potato in chunks at 425°F for 15 minutes with half the oil and salt.', 'Add the broccoli and salmon with the rest of the oil, salt and pepper. Roast 12 to 15 minutes more.', 'Scatter with dill.'] },
  { id: 'd-fajita', name: 'Cumin shrimp rice bowls', type: 'd', time: 15, tags: ['gf'], main: 'shrimp',
    ing: [['shrimp', 6], ['rice', 1], ['spinach', 2], ['cucumber', 0.5], ['oliveoil', 2], ['spice', 1], ['cilantro', 1]],
    steps: ['Toss the shrimp with the cumin, paprika and salt.', 'Sear in hot oil for 2 minutes a side. Wilt the spinach in the same pan.', 'Serve over rice with sliced cucumber and cilantro. No salsa: jars usually carry onion, tomato and sugar.'] },
  { id: 'd-lemoncod', name: 'Herb-roasted cod with crispy potatoes and spinach', type: 'd', time: 30, tags: ['gf'], main: 'cod',
    ing: [['cod', 7], ['potato', 1.5], ['spinach', 3], ['oliveoil', 2], ['dill', 1]],
    steps: ['Roast potato wedges at 425°F for 20 minutes with half the oil and salt.', 'Add the cod with the rest of the oil, salt, pepper and chopped herbs. Roast 10 to 12 minutes more.', 'Wilt the spinach in a dry hot pan with a pinch of salt.'] },
  { id: 'd-tacos', name: 'Fish taco bowls', type: 'd', time: 20, tags: ['gf'], main: 'cod',
    ing: [['cod', 7], ['rice', 1], ['greens', 2], ['cucumber', 0.5], ['oliveoil', 2], ['spice', 1], ['cilantro', 1], ['vinegar', 1]],
    steps: ['Rub the cod with the cumin, paprika and salt. Pan-sear in the rest of the oil, 3 minutes a side, and flake.', 'Toss shredded lettuce and diced cucumber with the vinegar, half the oil, salt and cilantro.', 'Build bowls: rice, salad, fish. No tortillas, salsa or sour cream.'] },
  { id: 'd-pasta', name: 'Shrimp and spinach rice pasta', type: 'd', time: 20, tags: ['gf'], main: 'shrimp',
    ing: [['shrimp', 6], ['gfpasta', 2], ['spinach', 3], ['broccoli', 1], ['oliveoil', 2], ['dill', 1]],
    steps: ['Boil the pasta in a clean pot, adding the broccoli for the last 3 minutes. Save a cup of the water.', 'Sear the shrimp in the oil for 3 minutes.', 'Toss everything with the spinach, a splash of pasta water, the herbs, salt and pepper.'] },
  { id: 'd-curry', name: 'Ginger-turmeric cod with rice and bok choy', type: 'd', time: 20, tags: ['gf'], main: 'cod',
    ing: [['cod', 7], ['rice', 0.75], ['bokchoy', 2], ['ginger', 1], ['turmeric', 1], ['oliveoil', 2]],
    steps: ['Warm the oil with the grated ginger and turmeric for a minute.', 'Add the cod in chunks with a splash of water and salt. Cover and simmer 6 minutes.', 'Add the bok choy for 2 minutes, until just tender. Serve over rice.'] },
  { id: 'd-honeysalmon', name: 'Seared salmon with quinoa and cucumber salad', type: 'd', time: 20, tags: ['gf', 'fav'], main: 'salmon',
    ing: [['salmon', 6], ['quinoa', 0.75], ['spinach', 2], ['cucumber', 0.5], ['oliveoil', 1], ['vinegar', 1], ['dill', 1]],
    steps: ['Season the salmon. Sear skin-side down for 4 minutes, flip for 3.', 'Toss the spinach and sliced cucumber with the oil, vinegar, salt and dill.', 'Serve with the quinoa.'] },
  { id: 'd-stirfry', name: 'Ginger shrimp fried rice with bok choy', type: 'd', time: 20, tags: ['gf'], main: 'shrimp',
    ing: [['shrimp', 6], ['rice', 1], ['bokchoy', 2], ['spinach', 1], ['ginger', 1], ['oliveoil', 2]],
    steps: ['Sear the shrimp with the ginger in hot oil for 3 minutes. Set aside.', 'Fry cold cooked rice in the same pan for 3 minutes, then add the bok choy for 2 more.', 'Return the shrimp, fold in the spinach and season with salt and pepper. No soy sauce.'] },

  // Dinners without fish or shellfish. Same table rules as the dinners above: no gluten, soy, honey, fruit,
  // added sugar, onion or garlic. The protein comes from beans, lentils, peanut butter and red lentil pasta,
  // so these carry less of it than the fish dinners.
  { id: 'd-peanutnoodles', name: 'Peanut-ginger noodles with broccoli', type: 'd', time: 20, tags: ['nofish', 'fav'], main: 'peanut', style: 'noodles',
    ing: [['lentilpasta', 3], ['pb', 1.5], ['broccoli', 2], ['bokchoy', 1], ['ginger', 1], ['vinegar', 1]],
    steps: ['Boil the pasta, adding the broccoli and bok choy for the last 3 minutes. Save a cup of the water.', 'Whisk the peanut butter with the grated ginger, the vinegar, salt and enough hot pasta water to make a pourable sauce.', 'Toss it all together. No soy sauce: lime at the table does that job.'] },
  { id: 'd-chili', name: 'Three-bean chili with potato', type: 'd', time: 25, tags: ['nofish'], main: 'beans',
    ing: [['blackbeans', 0.5], ['kidney', 0.5], ['whitebeans', 0.5], ['potato', 1], ['spinach', 2], ['oliveoil', 2], ['spice', 2], ['cilantro', 1]],
    steps: ['Dice the potato small. Fry it in the oil with the cumin, paprika and salt for 5 minutes.', 'Add the rinsed beans and enough water to just cover. Simmer 15 minutes, mashing a few beans to thicken it.', 'Stir in the spinach until it wilts and top with cilantro. No chili packets: they usually carry onion and garlic.'] },
  { id: 'd-lentilbowl', name: 'Lentil and crispy potato bowl', type: 'd', time: 30, tags: ['nofish'], main: 'lentils',
    ing: [['lentils', 1.25], ['potato', 1], ['spinach', 3], ['oliveoil', 2], ['spice', 1], ['vinegar', 1], ['dill', 1]],
    steps: ['Roast the potato in small chunks at 425°F for 25 minutes with half the oil and salt.', 'Warm the lentils in a pan with the rest of the oil, the cumin, paprika and a splash of water. Wilt the spinach on top.', 'Pile the potatoes over the lentils and finish with the vinegar and herbs.'] },
  { id: 'd-chickrice', name: 'Ginger-turmeric chickpeas over rice', type: 'd', time: 15, tags: ['nofish'], main: 'chickpeas', style: 'curry',
    ing: [['chickpeas', 1.5], ['rice', 0.5], ['spinach', 3], ['ginger', 1], ['turmeric', 1], ['oliveoil', 2]],
    steps: ['Warm the oil with the grated ginger and turmeric for a minute.', 'Add the rinsed chickpeas with a splash of water and salt. Simmer 8 minutes, mashing a few to thicken the sauce.', 'Fold in the spinach until it wilts. Serve over rice.'] },
  { id: 'd-beantaco', name: 'Black bean taco bowls', type: 'd', time: 15, tags: ['nofish'], main: 'beans',
    ing: [['blackbeans', 1.5], ['rice', 0.5], ['greens', 2], ['cucumber', 0.5], ['oliveoil', 2], ['spice', 1], ['cilantro', 1], ['vinegar', 1]],
    steps: ['Warm the rinsed beans in half the oil with the cumin, paprika, salt and a splash of water for 5 minutes.', 'Toss shredded lettuce and diced cucumber with the vinegar, the rest of the oil, salt and cilantro.', 'Build bowls: rice, beans, salad. No tortillas, salsa or sour cream.'] },
  { id: 'd-beanpasta', name: 'White bean, broccoli and spinach pasta', type: 'd', time: 20, tags: ['nofish'], main: 'beans',
    ing: [['whitebeans', 0.75], ['lentilpasta', 2], ['spinach', 3], ['broccoli', 1], ['oliveoil', 2], ['dill', 1]],
    steps: ['Boil the pasta, adding the broccoli for the last 3 minutes. Save a cup of the water.', 'Warm the rinsed beans in the oil, mashing a few with a fork.', 'Toss everything with the spinach, a splash of pasta water, the herbs, salt and pepper.'] },

  // ---------- Snacks ----------
  { id: 's-applepb', name: 'Apple and peanut butter', type: 's', time: 2, tags: ['pre', 'nocook', 'fav'], main: 'plant',
    ing: [['apple', 1], ['pb', 1]], steps: ['Slice the apple and dip.'] },
  { id: 's-apple', name: 'An apple', type: 's', time: 1, tags: ['pre', 'nocook', 'fav'], main: 'plant',
    ing: [['apple', 1]], steps: ['Wash it and go.'] },
  { id: 's-crackerpb', name: 'Crackers and peanut butter', type: 's', time: 2, tags: ['nocook', 'fav'], main: 'plant',
    ing: [['crackers', 6], ['pb', 1]], steps: ['Count out 6 crackers and spread them with a level tablespoon of peanut butter.'] },
  { id: 's-pbtoast', name: 'Peanut butter toast', type: 's', time: 3, tags: ['pre', 'fav'], main: 'plant',
    ing: [['bread', 1], ['pb', 1]], steps: ['Toast the bread and spread it with a level tablespoon of peanut butter.'] },
  { id: 's-pbyogurt', name: 'Peanut butter yogurt bowl', type: 's', time: 2, tags: ['nocook', 'fav'], main: 'plant',
    ing: [['soyyogurt', 1], ['pb', 1], ['blueberries', 0.25]], steps: ['Stir the peanut butter into the yogurt and top with blueberries.'] },
  { id: 's-chips', name: 'Chips, a measured bowl', type: 's', time: 1, tags: ['nocook', 'fav', 'treat'], main: 'plant',
    ing: [['chips', 1]], steps: ['Put 1 oz in a bowl, about 15 chips, and put the bag away before you sit down.'] },
  { id: 's-shake', name: 'Protein shake and an apple', type: 's', time: 2, tags: ['post', 'nocook'], main: 'plant',
    ing: [['protein', 1], ['apple', 1]], steps: ['Shake one scoop with cold water. Apple on the side.'] },
  { id: 's-ricecake', name: 'Dates and rice cakes', type: 's', time: 2, tags: ['pre', 'nocook'], main: 'plant',
    ing: [['dates', 2], ['ricecake', 2]], steps: ['Fast fuel 30 to 60 minutes before training or a game.'] },
  { id: 's-edamame', name: 'Sea-salt edamame', type: 's', time: 4, tags: [], main: 'plant',
    ing: [['edamame', 1]], steps: ['Microwave from frozen for 3 minutes and salt.'] },
  { id: 's-almonds', name: 'Almonds and an apple', type: 's', time: 1, tags: ['nocook', 'fav'], main: 'plant',
    ing: [['almonds', 1], ['apple', 1]], steps: ['Bag the almonds in 1-oz portions on Sunday.'] },
  { id: 's-tuna', off: 1, name: 'Tuna on rice cakes', type: 's', time: 3, tags: ['nocook'], main: 'tuna',
    ing: [['tuna', 1], ['ricecake', 2], ['lemon', 0.25]], steps: ['Drain the tuna, season with lemon and pepper, pile onto rice cakes.'] },
  { id: 's-soyshake', name: 'Soy milk protein shake', type: 's', time: 2, tags: ['nocook'], main: 'plant',
    ing: [['soymilk', 1], ['protein', 1]], steps: ['Shake one scoop with cold soy milk.'] },
  { id: 's-hummus', name: 'Hummus with carrots and cucumber', type: 's', time: 3, tags: ['nocook'], main: 'plant',
    ing: [['hummus', 3], ['carrot', 2], ['cucumber', 0.5]], steps: ['Cut the vegetables into sticks. Pack the hummus in a small pot.'] },
  { id: 's-crunchy', name: 'Roasted chickpeas', type: 's', time: 1, tags: ['nocook'], main: 'plant',
    ing: [['crunchy', 1.5]], steps: ['A desk-drawer snack. Portion out a handful and a half.'] },
  { id: 's-yogurt', name: 'Soy yogurt with blueberries and chia', type: 's', time: 2, tags: ['nocook'], main: 'plant',
    ing: [['soyyogurt', 1], ['blueberries', 0.5], ['chia', 1]], steps: ['Stir together. Thawed frozen blueberries work.'] },
  { id: 's-lox', off: 1, name: 'Smoked salmon cucumber bites', type: 's', time: 3, tags: ['nocook'], main: 'salmon',
    ing: [['smoked', 2], ['cucumber', 0.5], ['hummus', 1]], steps: ['Top cucumber rounds with hummus and smoked salmon.'] },
  { id: 's-loxcake', off: 1, name: 'Smoked salmon rice cakes', type: 's', time: 3, tags: ['nocook'], main: 'salmon',
    ing: [['smoked', 3], ['ricecake', 2], ['cucumber', 0.25]], steps: ['Top the rice cakes with cucumber slices and smoked salmon. Black pepper on top.'] },
  { id: 's-tofubites', name: 'Baked tofu bites', type: 's', time: 20, tags: [], main: 'tofu',
    ing: [['tofu', 5], ['soysauce', 0.5], ['sesameoil', 0.5]], steps: ['Cube the tofu, toss with soy sauce and sesame oil, and bake at 425°F for 15 minutes.', 'Make a tray on Sunday. They keep 4 days and travel well.'] },
  { id: 's-recovery', name: 'Blueberry recovery smoothie', type: 's', time: 5, tags: ['post', 'smoothie', 'nocook'], main: 'plant',
    ing: [['protein', 1], ['blueberries', 1], ['soymilk', 1]], steps: ['Blend with a little ice after training.'] },
];

/* ===== Keel core: pure logic (no DOM) ===== */

// ---------- lookups ----------
const ING = {};
for (const [key, r] of Object.entries(ING_ROWS)) {
  ING[key] = { key, name: r[0], sec: r[1], unit: r[2], k: r[3], p: r[4], c: r[5], f: r[6], pack: r[7], per: r[8], mode: r[9], staple: !!r[10], note: r[11] };
}
const MEALS = {};
for (const m of MEAL_ROWS) {
  let k = 0, p = 0, c = 0, f = 0;
  for (const [key, q] of m.ing) { const g = ING[key]; k += g.k * q; p += g.p * q; c += g.c * q; f += g.f * q; }
  m.k = Math.round(k); m.p = Math.round(p); m.c = Math.round(c); m.f = Math.round(f);
  MEALS[m.id] = m;
}
const TYPE_NAME = { b: 'Breakfast', l: 'Lunch', d: 'Dinner', s: 'Snack' };
// Meals marked off are no longer offered or filled in. They stay in MEALS so that days already logged keep their name and numbers.
const mealsOf = (type) => MEAL_ROWS.filter((m) => m.type === type && !m.off);
const hasTag = (m, t) => m.tags.includes(t);

// ---------- dates (local time, ISO yyyy-mm-dd strings) ----------
const pad2 = (n) => String(n).padStart(2, '0');
const isoOf = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const parseISO = (s) => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2], 12); };
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return isoOf(d); };
const dowOf = (s) => (parseISO(s).getDay() + 6) % 7; // 0 = Monday ... 6 = Sunday
const mondayOf = (s) => addDays(s, -dowOf(s));
const todayISO = () => isoOf(new Date());
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DOW_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = (s) => { const d = parseISO(s); return MONTHS[d.getMonth()] + ' ' + d.getDate(); };
const dayLabel = (s) => DOW[dowOf(s)] + ', ' + shortDate(s);
const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 864e5);

// ---------- settings ----------
const ACTIVITY = [
  ['Mostly sitting, little exercise', 1.2],
  ['Light: 1 to 3 workouts a week', 1.375],
  ['Moderate: 3 to 5 hard workouts a week', 1.55],
  ['Very active: 6 to 7 hard workouts a week', 1.725],
  ['Athlete: two sessions a day', 1.9],
];
const DEFAULT_SETTINGS = {
  v: 1,
  example: true, // true until the person saves their own numbers
  sex: 'male', age: 40, hFt: 5, hIn: 10, weight: 205, goal: 185,
  activity: 2, pace: 1, bump: 150, proteinPerLb: 0.9,
  trainDays: [0, 1, 3, 5], // Mon Tue Thu Sat
  lunchDays: [0, 1, 2, 3, 4], // days a packed lunch is needed
  cookDays: [1, 5], // nights the person cooks dinner
  people: 2, // people eating on cook nights
  homeK: 650, homeP: 35, // estimate for a dinner cooked by someone else
  kidWeekend: true, // Saturday and Sunday breakfasts come from the kid-friendly set
  brunch: 3, // people at those weekend breakfasts
};
function withDefaults(s) {
  const out = JSON.parse(JSON.stringify(Object.assign({}, DEFAULT_SETTINGS, s || {})));
  for (const k of ['trainDays', 'lunchDays', 'cookDays']) if (!Array.isArray(out[k])) out[k] = DEFAULT_SETTINGS[k].slice();
  return out;
}

const round10 = (n) => Math.round(n / 10) * 10;
function targetsOf(S) {
  const kg = S.weight * 0.45359237;
  const cm = (S.hFt * 12 + S.hIn) * 2.54;
  const bmr = 10 * kg + 6.25 * cm - 5 * S.age + (S.sex === 'female' ? -161 : 5); // Mifflin-St Jeor
  const tdee = bmr * ACTIVITY[S.activity][1];
  const floor = S.sex === 'female' ? 1200 : 1500;
  const toGo = Math.max(0, S.weight - S.goal);
  const deficit = toGo > 0 ? S.pace * 500 : 0; // about 3,500 kcal per pound
  const raw = tdee - deficit;
  const avg = Math.max(floor, round10(raw));
  const T = S.trainDays.length;
  const flat = T === 0 || T === 7;
  const train = flat ? avg : round10(avg + S.bump);
  const rest = flat ? avg : Math.max(floor, round10(avg - (S.bump * T) / (7 - T)));
  const protein = Math.round(S.goal * S.proteinPerLb);
  return {
    bmr: round10(bmr), tdee: round10(tdee), deficit, avg, train, rest, protein, floor,
    floored: raw < floor, fast: toGo > 0 && S.pace / S.weight > 0.01,
    toGo, weeks: toGo > 0 ? Math.ceil(toGo / S.pace) : 0,
  };
}
const isTraining = (date, day, S) => (day && typeof day.tr === 'boolean' ? day.tr : S.trainDays.includes(dowOf(date)));
const targetFor = (date, day, S, T) => (isTraining(date, day, S) ? T.train : T.rest);

// How many people a recipe is cooked for: cook-night dinners and weekend family breakfasts feed the table.
function tableOf(m, S) {
  if (!m) return 1;
  if (m.type === 'd') return Math.max(1, S.people || 1);
  if (hasTag(m, 'kid')) return Math.max(1, S.brunch || 1);
  return 1;
}

// ---------- plan items ----------
const HOME_LEVELS = { light: [0.7, 0.85, 'Light'], typical: [1, 1, 'Typical'], hearty: [1.3, 1.15, 'Hearty'] };
function itemInfo(item, S) {
  if (!item) return null;
  if (item.id === 'home') {
    const lv = HOME_LEVELS[item.lvl] || HOME_LEVELS.typical;
    return { name: 'Home dinner', k: Math.round(S.homeK * lv[0]), p: Math.round(S.homeP * lv[1]), home: true, lvl: item.lvl || 'typical' };
  }
  if (item.id === 'own') return { name: item.n || 'My own', k: Math.round(item.k || 0), p: Math.round(item.p || 0), own: true }; // typed in by hand
  const m = MEALS[item.id];
  if (!m) return { name: 'Removed meal', k: 0, p: 0 };
  const s = item.s || 1;
  return { name: m.name, k: Math.round(m.k * s), p: Math.round(m.p * s), s, meal: m };
}
// flat list of a day's plan: [{slot, idx, item, info}]
function planRows(plan, S) {
  const rows = [];
  if (!plan) return rows;
  for (const slot of ['b', 'l', 'd']) if (plan[slot]) rows.push({ slot, idx: 0, item: plan[slot], info: itemInfo(plan[slot], S) });
  (plan.sn || []).forEach((it, i) => rows.push({ slot: 's', idx: i, item: it, info: itemInfo(it, S) }));
  return rows;
}
function dayTotals(plan, extras, S) {
  let k = 0, p = 0, ek = 0, ep = 0;
  for (const r of planRows(plan, S)) { k += r.info.k; p += r.info.p; if (r.item.done) { ek += r.info.k; ep += r.info.p; } }
  for (const x of extras || []) { k += x.k || 0; p += x.p || 0; ek += x.k || 0; ep += x.p || 0; }
  return { k, p, ek, ep };
}
function dayStatus(tot, target, protein) {
  if (tot.k === 0) return { key: 'empty', text: 'Nothing planned' };
  if (tot.k < target * 0.93) return { key: 'under', text: 'Under by ' + fmtInt(target - tot.k) };
  if (tot.k > target * 1.07) return { key: 'over', text: 'Over by ' + fmtInt(tot.k - target) };
  if (tot.p < protein * 0.9) return { key: 'lowp', text: 'Low protein' };
  return { key: 'ok', text: 'On target' };
}

// ---------- seeded random ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffled(arr, rng) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- suggestions ----------
const isPowder = (m) => m.ing.some((x) => x[0] === 'protein');
const autoSnacks = () => mealsOf('s').filter((m) => !hasTag(m, 'treat')); // treats are yours to pick, never filled in
const FAV = 30; // how much a favorite is preferred when two snacks fit about equally well
// Builds a suggested week: two smoothies rotating on weekdays, packed lunches cooked in
// batches of up to three days, home dinners except on cook nights, snacks sized to the target.
// It is only used by fillPlans, when you ask for what is still empty to be filled in.
// avoid: ids already picked that week, which are suggested last.
function genWeek(mon, S, seed, trainingOf, avoid) {
  const rng = mulberry32(hashStr(mon + '#' + (seed || 0)));
  const T = targetsOf(S);
  const dates = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(mon, i));
  const isTr = (i) => (trainingOf ? trainingOf(dates[i]) : S.trainDays.includes(i));
  const tgt = (i) => (isTr(i) ? T.train : T.rest);
  const later = (pool) => (avoid && avoid.size ? pool.filter((m) => !avoid.has(m.id)).concat(pool.filter((m) => avoid.has(m.id))) : pool);
  const favFirst = (pool) => { const f = pool.find((m) => hasTag(m, 'fav')); return f ? [f].concat(pool.filter((m) => m !== f)) : pool; };

  // breakfast
  const smoothies = later(shuffled(mealsOf('b').filter((m) => hasTag(m, 'smoothie') && !hasTag(m, 'kid')), rng));
  const slow = later(shuffled(mealsOf('b').filter((m) => !hasTag(m, 'smoothie') && !hasTag(m, 'kid')), rng));
  const A = smoothies[0], B = smoothies[1];
  const bfast = [A, B, A, B, A, slow[0], B].map((m) => m.id);
  if (S.kidWeekend) { // its own random stream, so turning this on or off leaves the rest of the week alone
    const kid = later(shuffled(mealsOf('b').filter((m) => hasTag(m, 'kid')), mulberry32(hashStr(mon + '#' + (seed || 0) + '#kid'))));
    if (kid.length > 1) { bfast[5] = kid[0].id; bfast[6] = kid[1].id; }
  }

  // lunch: batches for packed-lunch days, quick assembles for the rest
  const work = S.lunchDays.slice().sort((a, b) => a - b);
  const chunks = [];
  for (const d of work) {
    const last = chunks[chunks.length - 1];
    if (last && last.length < 3 && d === last[last.length - 1] + 1) last.push(d); else chunks.push([d]);
  }
  const batchPool = later(shuffled(mealsOf('l').filter((m) => hasTag(m, 'batch')), rng));
  const lunch = new Array(7).fill(null);
  const batches = [];
  const usedMains = [];
  const usedLunch = new Set();
  for (const ch of chunks) {
    const pick = batchPool.find((m) => !usedLunch.has(m.id) && m.keeps >= ch.length && !usedMains.includes(m.main))
      || batchPool.find((m) => !usedLunch.has(m.id) && m.keeps >= ch.length)
      || batchPool[0];
    usedLunch.add(pick.id); usedMains.push(pick.main);
    for (const d of ch) lunch[d] = pick.id;
    batches.push({ id: pick.id, days: ch.slice() });
  }
  const quickPool = later(shuffled(mealsOf('l').filter((m) => hasTag(m, 'assemble') || hasTag(m, 'nocook')), rng));
  for (let i = 0; i < 7; i++) {
    if (lunch[i]) continue;
    const pick = quickPool.find((m) => !usedLunch.has(m.id)) || quickPool[0];
    usedLunch.add(pick.id);
    lunch[i] = pick.id;
  }

  // dinner: with two or more cook nights, one of them is a dinner without fish and the rest are fish,
  // unless a dinner without fish is already picked that week. Its own random stream picks the night.
  const noFish = (m) => hasTag(m, 'nofish');
  const dinAll = shuffled(mealsOf('d'), rng);
  const fishPool = later(favFirst(dinAll.filter((m) => !noFish(m)))), plantPool = later(dinAll.filter(noFish)); // no favorite goes first here, so the one night rotates through all of them
  const cooks = dates.map((_, i) => i).filter((i) => S.cookDays.includes(i));
  const picked = !!avoid && Array.from(avoid).some((id) => MEALS[id] && noFish(MEALS[id]));
  const plantAt = !picked && plantPool.length && cooks.length > 1 ? cooks[Math.floor(mulberry32(hashStr(mon + '#' + (seed || 0) + '#nofish'))() * cooks.length)] : -1;
  const usedDin = new Set();
  const dinner = dates.map((_, i) => {
    if (!S.cookDays.includes(i)) return { id: 'home', lvl: 'typical' };
    const lm = MEALS[lunch[i]];
    const clash = (m) => m.main === lm.main || (m.style && m.style === lm.style);
    const dinPool = i === plantAt ? plantPool.concat(fishPool) : fishPool.concat(plantPool);
    const pick = dinPool.find((m) => !usedDin.has(m.id) && !clash(m)) || dinPool.find((m) => !usedDin.has(m.id)) || dinPool[0];
    usedDin.add(pick.id);
    return { id: pick.id, s: 1 };
  });

  // lunch portion per batch: the largest that still fits the leanest day it covers.
  // Quick-assemble lunches stay at one portion (nobody packs 1¼ wraps).
  const lunchSize = new Array(7).fill(1);
  const sizeFor = (id, days, sizes) => {
    const m = MEALS[id];
    for (const s of sizes) {
      const fits = days.every((i) => MEALS[bfast[i]].k + m.k * s + itemInfo(dinner[i], S).k + 190 <= tgt(i) * 1.03);
      if (fits) return s;
    }
    return sizes[sizes.length - 1];
  };
  // every lunch is sized as a group: cooked batches, plus single days for the quick ones
  const groups = batches.map((b) => ({ id: b.id, days: b.days, batch: b }));
  for (let i = 0; i < 7; i++) if (!work.includes(i)) groups.push({ id: lunch[i], days: [i] });
  for (const g of groups) {
    g.s = hasTag(MEALS[g.id], 'assemble') ? 1 : sizeFor(g.id, g.days, [1.25, 1, 0.75]);
    for (const d of g.days) lunchSize[d] = g.s;
  }

  // snacks, then small adjustments to dinner
  const allSn = autoSnacks();
  const pre = allSn.filter((m) => hasTag(m, 'pre'));
  const post = allSn.filter((m) => hasTag(m, 'post'));
  const build = () => {
    const rng2 = mulberry32(hashStr(mon + '#' + (seed || 0) + '#snacks'));
    const used = {};
    const days = {}, under = [];
    for (let i = 0; i < 7; i++) {
      const target = tgt(i);
      const maxSn = target > 2700 ? 4 : 3;
      const sn = [];
      const base = MEALS[bfast[i]];
      const lun = MEALS[lunch[i]];
      const dItem = Object.assign({}, dinner[i]);
      const sum = () => {
        const din = itemInfo(dItem, S);
        return sn.reduce((a, m) => ({ k: a.k + m.k, p: a.p + m.p }),
          { k: base.k + Math.round(lun.k * lunchSize[i]) + din.k, p: base.p + Math.round(lun.p * lunchSize[i]) + din.p });
      };
      const canAdd = (m) => !sn.includes(m);
      const powderMax = isPowder(base) ? 1 : 2; // a smoothie breakfast already carries one scoop
      const add = (m) => { sn.push(m); used[m.id] = (used[m.id] || 0) + 1; };
      const drop = (m) => { sn.splice(sn.indexOf(m), 1); used[m.id] -= 1; };
      const leastUsed = (pool) => shuffled(pool, rng2).sort((a, b) => (used[a.id] || 0) - (used[b.id] || 0))[0];
      if (isTr(i)) { add(leastUsed(pre)); add(leastUsed(post)); }
      let guard = 0;
      while (sum().k < target * 0.96 && sn.length < maxSn && guard++ < 8) {
        const t = sum();
        const gap = target - t.k, pgap = T.protein - t.p;
        const hasPowder = sn.filter(isPowder).length >= powderMax;
        const timed = (m) => !isTr(i) && (hasTag(m, 'pre') || hasTag(m, 'post'));
        const repeat = (m) => m.main !== 'plant' && (m.main === lun.main || (MEALS[dItem.id] && MEALS[dItem.id].main === m.main));
        const score = (m) => Math.abs(gap - m.k) - (pgap > 0 ? m.p * 3 : 0) + 45 * (used[m.id] || 0) + (hasPowder && isPowder(m) ? 150 : 0) + (timed(m) ? 220 : 0) + (repeat(m) ? 90 : 0) - (hasTag(m, 'fav') ? FAV : 0);
        const cands = shuffled(allSn.filter(canAdd), rng2).sort((a, b) => score(a) - score(b));
        if (!cands.length) break;
        add(cands[0]);
      }
      guard = 0;
      while (sum().k > target * 1.05 && sn.length > 0 && guard++ < 8) {
        const t = sum();
        drop(sn.slice().sort((a, b) => Math.abs(target - (t.k - a.k)) - Math.abs(target - (t.k - b.k)))[0]);
      }
      if (dItem.id === 'home') {
        if (sum().k > target * 1.05) dItem.lvl = 'light';
        else if (sum().k < target * 0.95 && sum().k + S.homeK * 0.3 <= target * 1.03) dItem.lvl = 'hearty';
      } else {
        for (const s of [1.25, 1.5]) if (sum().k < target * 0.95 && sum().k + MEALS[dItem.id].k * 0.25 <= target * 1.02) dItem.s = s;
      }
      // still short: one more snack is easier than a bigger everything
      if (sum().k < target * 0.95 && sn.length < 4) {
        const gap = target - sum().k;
        const cands = shuffled(allSn.filter(canAdd), rng2).filter((m) => m.k <= gap + target * 0.03)
          .sort((a, b) => (Math.abs(gap - a.k) + 45 * (used[a.id] || 0)) - (Math.abs(gap - b.k) + 45 * (used[b.id] || 0)));
        if (cands.length) add(cands[0]);
      }
      // short on protein: trade the weakest snack for a stronger one of similar size
      if (sum().p < T.protein * 0.9) {
        for (const m of sn.slice().sort((a, b) => a.p - b.p)) {
          const others = sn.filter((x) => x !== m);
          const swap = allSn.filter((r) => canAdd(r) && r.p > m.p + 5 && Math.abs(r.k - m.k) <= 70 && !(isPowder(r) && others.filter(isPowder).length >= powderMax)
            && !(!isTr(i) && (hasTag(r, 'pre') || hasTag(r, 'post'))))
            .sort((a, b) => b.p - a.p)[0];
          if (swap) { drop(m); add(swap); }
          if (sum().p >= T.protein * 0.9) break;
        }
      }
      under[i] = sum().k < target * 0.95;
      days[dates[i]] = {
        b: { id: bfast[i], s: 1 },
        l: { id: lunch[i], s: lunchSize[i] },
        d: dItem,
        sn: sn.map((m) => ({ id: m.id, s: 1 })),
      };
    }
    return { days, under };
  };
  let res = build();
  let bumped = false;
  for (const g of groups) {
    const short = g.days.filter((i) => res.under[i]).length;
    if (g.s === 1.25 && short * 2 >= g.days.length) { g.s = 1.5; for (const d of g.days) lunchSize[d] = 1.5; bumped = true; }
  }
  if (bumped) res = build();
  return { days: res.days, batches: groups.filter((g) => g.batch).map((g) => ({ id: g.id, s: g.s, days: g.days.map((d) => dates[d]) })) };
}

// Add snacks to one day until it reaches its target. Everything already on the day stays as it is.
// used: how often each snack is already on the week, so the same one is not suggested every day.
function fillSnacks(plan, target, training, S, T, used, rng) {
  const sn = (plan.sn || []).slice();
  used = used || {};
  let fixedK = 0, fixedP = 0;
  for (const slot of ['b', 'l', 'd']) { const info = itemInfo(plan[slot], S); if (info) { fixedK += info.k; fixedP += info.p; } }
  const sum = () => sn.reduce((a, x) => { const i = itemInfo(x, S); return { k: a.k + i.k, p: a.p + i.p }; }, { k: fixedK, p: fixedP });
  const mealOf = (x) => MEALS[x.id];
  const has = (f) => sn.some((x) => mealOf(x) && f(mealOf(x)));
  const base = plan.b && MEALS[plan.b.id];
  const powderMax = base && isPowder(base) ? 1 : 2;
  const pool = autoSnacks();
  let guard = 0;
  while (sum().k < target * 0.96 && sn.length < 4 && guard++ < 8) {
    const t = sum(), gap = target - t.k, pgap = T.protein - t.p;
    const hasPowder = sn.filter((x) => mealOf(x) && isPowder(mealOf(x))).length >= powderMax;
    const timed = (m) => (hasTag(m, 'pre') || hasTag(m, 'post')) && !training;
    const wanted = (m) => training && ((hasTag(m, 'pre') && !has((y) => hasTag(y, 'pre'))) || (hasTag(m, 'post') && !has((y) => hasTag(y, 'post'))));
    const score = (m) => Math.abs(gap - m.k) - (pgap > 0 ? m.p * 3 : 0) + 45 * (used[m.id] || 0) + (hasPowder && isPowder(m) ? 150 : 0) + (timed(m) ? 220 : 0) - (wanted(m) ? 60 : 0) - (hasTag(m, 'fav') ? FAV : 0);
    const free = pool.filter((m) => !sn.some((x) => x.id === m.id) && m.k <= gap + target * 0.04);
    const c = (rng ? shuffled(free, rng) : free).sort((a, b) => score(a) - score(b))[0];
    if (!c) break;
    sn.push({ id: c.id, s: 1 }); used[c.id] = (used[c.id] || 0) + 1;
  }
  plan.sn = sn;
  return plan;
}

// "Fill the rest": suggestions for what is still empty on the given dates of one week.
// planOf(date) gives what is already chosen and is never changed: only empty meals are filled, and snacks are
// only added while the day is under its target. extraOf(date) is the calories already logged by hand.
// Returns { date: plan } for the days that changed.
function fillPlans(mon, S, seed, planOf, trainingOf, dates, extraOf) {
  const T = targetsOf(S), week = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(mon, i));
  const copy = (o) => JSON.parse(JSON.stringify(o || {}));
  const avoid = new Set(), used = {};
  for (const d of week) for (const r of planRows(planOf(d), S)) { avoid.add(r.item.id); if (r.slot === 's') used[r.item.id] = (used[r.item.id] || 0) + 1; }
  const tr = (d) => (trainingOf ? !!trainingOf(d) : S.trainDays.includes(dowOf(d)));
  const draft = genWeek(mon, S, seed, tr, avoid).days;
  const rng = mulberry32(hashStr(mon + '#' + (seed || 0) + '#fill'));
  const out = {};
  for (const d of dates) {
    const g = draft[d]; if (!g) continue;
    const p = copy(planOf(d)); p.sn = p.sn || [];
    const ex = extraOf ? extraOf(d) || 0 : 0, target = Math.max(0, (tr(d) ? T.train : T.rest) - ex);
    const before = JSON.stringify(p);
    if (!p.b && !p.l && !p.d && !p.sn.length && !ex) { // an empty day takes the whole suggestion, which is already balanced
      Object.assign(p, copy(g));
      for (const x of p.sn) used[x.id] = (used[x.id] || 0) + 1;
    } else {
      for (const slot of ['b', 'l', 'd']) if (!p[slot]) p[slot] = g[slot].id === 'home' ? { id: 'home', lvl: 'typical' } : { id: g[slot].id, s: 1 };
    }
    fillSnacks(p, target, tr(d), S, T, used, rng);
    if (JSON.stringify(p) !== before) out[d] = p;
  }
  return out;
}

// Batches as they stand in the final plans (after any edits): runs of the same lunch on consecutive days.
function lunchBatches(dates, planOf) {
  const out = [];
  for (const d of dates) {
    const p = planOf(d);
    const it = p && p.l;
    if (!it || !MEALS[it.id]) continue;
    const last = out[out.length - 1];
    if (last && last.id === it.id && addDays(last.days[last.days.length - 1], 1) === d && last.days.length < (MEALS[it.id].keeps || 1)) {
      last.days.push(d); last.portions += it.s || 1;
    } else out.push({ id: it.id, days: [d], portions: it.s || 1 });
  }
  return out;
}

// ---------- groceries ----------
function groceryNeeds(dates, planOf, S) {
  const need = {};
  for (const d of dates) {
    const p = planOf(d);
    if (!p) continue;
    for (const r of planRows(p, S)) {
      const m = r.info.meal;
      if (!m) continue;
      const mult = (r.item.s || 1) + tableOf(m, S) - 1; // everyone else at the table gets one serving
      for (const [key, q] of m.ing) need[key] = (need[key] || 0) + q * mult;
    }
  }
  return need;
}
// How many to buy: pounds (in quarters) for fish, pieces, or packs.
function buyCount(g, qty) {
  if (g.mode === 'lb') return Math.ceil(qty / 16 / 0.25 - 1e-9) * 0.25;
  if (g.mode === 'each') return Math.ceil(qty - 1e-9);
  return Math.max(1, Math.ceil(qty / g.per - 1e-9));
}
function buyText(g, qty) {
  const n = buyCount(g, qty);
  if (g.mode === 'lb') return fmtNum(n) + ' lb';
  if (g.mode === 'each') return String(n);
  return g.pack ? n + ' × ' + g.pack : String(n);
}
// What one price covers, in words.
function perLabel(g) { return g.mode === 'lb' ? 'a pound' : g.mode === 'each' ? 'each' : 'one ' + (g.pack || 'pack'); }
// The price of one item: the one typed in the app when there is one, else the estimate. P is the saved "prices" document.
function priceOf(key, P) {
  const own = P && P.p ? P.p[key] : null;
  if (typeof own === 'number' && isFinite(own) && own > 0) return { v: own, est: false, on: (P.d && P.d[key]) || '' };
  const e = PRICE_EST[key];
  return { v: typeof e === 'number' ? e : null, est: true, on: '' };
}
function fmtMoney(n) { return '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function groceryList(dates, planOf, S, P) {
  const need = groceryNeeds(dates, planOf, S);
  const groups = SECTIONS.map((sec) => ({ sec, rows: [] }));
  const pantry = [];
  for (const key of Object.keys(ING)) {
    const q = need[key];
    if (!q) continue;
    const g = ING[key];
    const row = { key, name: g.name, need: fmtQty(q) + (g.unit ? ' ' + plural(g.unit, q) : ''), buy: buyText(g, q), note: g.note, flag: /^(Check label|Pea or soy)/.test(g.note) };
    if (g.staple) { pantry.push(row); continue; }
    const pr = priceOf(key, P);
    Object.assign(row, { n: buyCount(g, q), per: perLabel(g), price: pr.v, est: pr.est, on: pr.on, cost: pr.v == null ? null : Math.round(buyCount(g, q) * pr.v * 100) / 100 });
    groups.find((x) => x.sec === g.sec).rows.push(row);
  }
  return { groups: groups.filter((x) => x.rows.length), pantry };
}

// ---------- formatting ----------
function fmtInt(n) { return Math.round(n).toLocaleString('en-US'); }
function fmtNum(n) { return String(Math.round(n * 100) / 100); }
const FRACS = { 0.25: '¼', 0.5: '½', 0.75: '¾', 0.33: '⅓', 0.67: '⅔' };
function fmtQty(q) {
  if (q >= 10) return String(Math.round(q));
  const r = Math.round(q * 4) / 4;
  const whole = Math.floor(r + 1e-9), frac = Math.round((r - whole) * 100) / 100;
  if (r === 0) return '¼';
  if (!frac) return String(whole);
  return (whole ? whole + ' ' : '') + (FRACS[frac] || frac);
}
function plural(unit, q) {
  if (q <= 1.001) return unit;
  if (['cup', 'scoop', 'slice', 'can', 'clove', 'handful'].includes(unit)) return unit === 'handful' ? 'handfuls' : unit + 's';
  return unit;
}
function ingLine(key, q) {
  const g = ING[key];
  const name = g.name.charAt(0).toLowerCase() + g.name.slice(1);
  return fmtQty(q) + ' ' + (g.unit ? plural(g.unit, q) + ' ' : '') + name;
}
function sizeLabel(s) { return s && s !== 1 ? '× ' + fmtNum(s) : ''; }

return { ING, MEALS, MEAL_ROWS, SECTIONS, TYPE_NAME, ACTIVITY, HOME_LEVELS, DEFAULT_SETTINGS, withDefaults, targetsOf, tableOf, itemInfo, planRows, dayTotals, dayStatus, genWeek, fillSnacks, fillPlans, lunchBatches, groceryList, PRICE_EST, priceOf, perLabel, fmtMoney, fmtInt, fmtNum, fmtQty, ingLine, mealsOf, hasTag };
})();
if (typeof module !== "undefined") module.exports = K;
