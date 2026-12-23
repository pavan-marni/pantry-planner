# Pantry Planner

Tell it what is in your kitchen and how many days to plan. It builds a meal plan that uses up food before it goes off, and gives you a short list of what to buy.

**Live demo:**https://pavan-marni.github.io/pantry-planner/

I built this for myself. I kept buying groceries and then throwing half of them out, and I wanted one place that answers "what can I make with what I have this week?"

## What it does

- Add what you have, with optional quantities and days until it expires: `2 chicken breasts, 3d`
- Pick 1 to 7 days and dinner only, lunch + dinner, or all three meals
- Filter for vegetarian, no pork, dairy-free and a maximum cooking time
- Get a plan that uses food that expires soonest, with a shopping list for the gaps
- Swap any meal, lock the ones you like, or shuffle the whole plan
- See "buy one thing, cook more": single items that unlock extra meals

Everything runs in the browser. There is no server, no account, and no data leaves your device.

## How the planner decides

Plain rules, no AI calls, so the plan is repeatable and testable.

For every meal slot, each recipe gets a score:

| Rule | Points |
| --- | --- |
| Uses an ingredient that expires within 1 day | +5 |
| Uses an ingredient that expires within 2-3 days | +3 |
| Uses an ingredient that expires within 4-5 days | +1 |
| Uses each ingredient you already have | +1 |
| Each ingredient you would have to buy | -4 |
| Meal already in the plan | -8 per repeat |
| Same main protein as one of the last two meals | -3 |

The planner builds the plan slot by slot in date order, then repeats the search 300 times with a little randomness and keeps the plan with the best total. A fixed seed makes results repeatable.

Hard rules (never traded off):

- Food is never used after the expiry day you entered
- Each ingredient can only cover as many meals as you have of it
- Diet filters and the cooking-time limit always apply
- A meal needing more than your "items to buy per meal" limit is not picked

## Assumptions and limits

- **Quantities are approximate.** Each meal uses one portion of each fresh ingredient. A dozen eggs counts as 6 meals (2 eggs each). Weights and cans are converted with simple defaults, and you can edit "enough for (meals)" on any item.
- **Salt, pepper, oil, water and sugar are assumed.** Spices are optional and never block a meal.
- **Sausage and bacon count as pork** for the no-pork filter.
- **The app only knows the expiry days you type in.** It does not judge whether food is safe. Check it yourself.
- About 50 simple recipes are built in. It does not scale servings or track nutrition.

## Run it

Open `index.html` in a browser. No install or build step.

To run the tests (needs [Node.js](https://nodejs.org)):

```
node test.js
```

The tests cover ingredient parsing, the diet filters, expiry rules, quantity limits, locking and swapping, and that the shopping list matches the plan.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page and styles |
| `app.js` | Interface |
| `planner.js` | Parsing, rules and plan search (no browser code, so it is testable) |
| `data.js` | Ingredient dictionary and recipes |
| `test.js` | Tests |

## Built with

HTML, CSS and plain JavaScript, with no dependencies. Developed with help from Claude. I set the product rules and the scoring, and checked the plans against the tests.

## Ideas for next steps

- Exact quantities and servings
- Import a grocery receipt
- More recipes, and a way to add your own
- Save multiple pantries
