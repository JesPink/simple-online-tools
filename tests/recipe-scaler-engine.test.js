import test from "node:test";
import assert from "node:assert/strict";
import { parseIngredientLine, scaleIngredientLine, scaleRecipe, formatRecipeText } from "../src/tools/recipe-scaler/engine.js";

test("scales whole-number quantities even when no unit is written", () => {
  const result = scaleIngredientLine("3 eggs", 1.5);
  assert.equal(result.displayLine, "4 ½ eggs");
  assert.equal(result.scaled, true);
});

test("scales ASCII mixed fractions and outputs kitchen-friendly fractions", () => {
  const result = scaleIngredientLine("1 1/2 cups all-purpose flour", 2);
  assert.equal(result.displayLine, "3 cups all-purpose flour");
});

test("scales Unicode fractions without slicing the ingredient name", () => {
  const result = scaleIngredientLine("½ cup butter", 2);
  assert.equal(result.displayLine, "1 cup butter");
  const mixed = scaleIngredientLine("1½ cups oats", 2);
  assert.equal(mixed.displayLine, "3 cups oats");
});

test("scales both ends of ingredient ranges", () => {
  const result = scaleIngredientLine("2–3 cloves garlic", 2);
  assert.equal(result.displayLine, "4–6 cloves garlic");
});

test("removes bullet markers but preserves lines without a leading quantity", () => {
  assert.equal(scaleIngredientLine("• 2 cups flour", 2).displayLine, "4 cups flour");
  const unchanged = scaleIngredientLine("Salt and pepper to taste", 2);
  assert.equal(unchanged.displayLine, "Salt and pepper to taste");
  assert.equal(unchanged.scaled, false);
});

test("does not multiply package size embedded after the leading count", () => {
  const result = scaleIngredientLine("1 (14 oz) can diced tomatoes", 2);
  assert.equal(result.displayLine, "2 (14 oz) can diced tomatoes");
});

test("does not round a value to a materially inaccurate fraction", () => {
  const result = scaleIngredientLine("1 tsp vanilla", 1.37);
  assert.equal(result.displayLine, "1.37 tsp vanilla");
});

test("serving ratio is precise and validated", () => {
  const result = scaleRecipe({
    originalServings: 4,
    targetServings: 5,
    ingredients: ["2 cups flour", "3 eggs", "Salt to taste"]
  });
  assert.equal(result.ok, true);
  assert.equal(result.factor, 1.25);
  assert.equal(result.factorLabel, "1.25");
  assert.equal(result.scaledCount, 2);
  assert.equal(result.unchangedCount, 1);
  assert.match(result.warnings.join(" "), /kept unchanged/);
  assert.ok(formatRecipeText(result).includes("Servings: 4 → 5 (×1.25)"));
});

test("rejects invalid servings and excessive ingredient lines", () => {
  assert.equal(scaleRecipe({ originalServings: 0, targetServings: 4, ingredients: ["1 cup flour"] }).ok, false);
  assert.equal(scaleRecipe({ originalServings: 4, targetServings: 4, ingredients: [] }).ok, false);
  assert.equal(scaleRecipe({ originalServings: 4, targetServings: 4, ingredients: Array(301).fill("1 cup flour") }).ok, false);
});

test("flags fractional egg quantities for manual measurement", () => {
  const result = scaleRecipe({
    originalServings: 4,
    targetServings: 6,
    ingredients: ["3 large eggs"]
  });
  assert.equal(result.ok, true);
  assert.match(result.warnings.join(" "), /Fractional eggs/);
});

test("supports direct multipliers and fractional serving outcomes", () => {
  const result = scaleRecipe({
    originalServings: 3,
    factor: 0.5,
    ingredients: ["3 eggs"]
  });
  assert.equal(result.ok, true);
  assert.equal(result.factor, 0.5);
  assert.equal(result.targetServings, 1.5);
  assert.equal(result.ingredients[0].displayLine, "1 ½ eggs");
});

test("supports a custom fractional target serving count", () => {
  const result = scaleRecipe({
    originalServings: 4,
    targetServings: 1.5,
    ingredients: ["2 cups flour"]
  });
  assert.equal(result.ok, true);
  assert.equal(result.factor, 0.375);
  assert.equal(result.targetServings, 1.5);
});
