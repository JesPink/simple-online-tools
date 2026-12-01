const UNICODE_FRACTIONS = {
  "½": "1/2", "⅓": "1/3", "⅔": "2/3", "¼": "1/4", "¾": "3/4",
  "⅕": "1/5", "⅖": "2/5", "⅗": "3/5", "⅘": "4/5",
  "⅙": "1/6", "⅚": "5/6", "⅛": "1/8", "⅜": "3/8",
  "⅝": "5/8", "⅞": "7/8"
};

const KNOWN_UNITS = new Set([
  "cup", "cups", "c", "tbsp", "tablespoon", "tablespoons", "tbs",
  "tsp", "teaspoon", "teaspoons", "ml", "milliliter", "milliliters",
  "l", "liter", "liters", "dl", "deciliter", "deciliters",
  "fl oz", "floz", "fluid ounce", "fluid ounces", "pint", "pints", "pt",
  "quart", "quarts", "qt", "g", "gram", "grams", "kg", "kilogram",
  "kilograms", "mg", "milligram", "milligrams", "oz", "ounce", "ounces",
  "lb", "lbs", "pound", "pounds", "pinch", "pinches", "dash", "dashes",
  "clove", "cloves", "slice", "slices", "piece", "pieces", "can", "cans",
  "package", "packages", "pkg", "stick", "sticks", "sprig", "sprigs",
  "bunch", "bunches", "head", "heads", "large", "medium", "small"
]);

const FRACTIONS = [
  [1 / 8, "⅛"], [1 / 6, "⅙"], [1 / 4, "¼"], [1 / 3, "⅓"],
  [3 / 8, "⅜"], [1 / 2, "½"], [5 / 8, "⅝"], [2 / 3, "⅔"],
  [3 / 4, "¾"], [5 / 6, "⅚"], [7 / 8, "⅞"]
];

function normalizeFractionGlyphs(value) {
  return String(value).replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, glyph => UNICODE_FRACTIONS[glyph]);
}

function parseNumber(value) {
  const raw = String(value).trim();
  const mixedGlyph = raw.match(/^(\d+)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/);
  if (mixedGlyph) return Number(mixedGlyph[1]) + parseNumber(UNICODE_FRACTIONS[mixedGlyph[2]]);
  const normalized = normalizeFractionGlyphs(raw);
  if (!normalized) return null;
  if (/^\d+\s+\d+\/\d+$/.test(normalized)) {
    const [whole, fraction] = normalized.split(/\s+/);
    const [n, d] = fraction.split("/").map(Number);
    return d ? Number(whole) + n / d : null;
  }
  if (/^\d+\/\d+$/.test(normalized)) {
    const [n, d] = normalized.split("/").map(Number);
    return d ? n / d : null;
  }
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function parseAmountPrefix(text) {
  const source = String(text).trim();
  const glyph = "[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]";
  const number = "(?:\\d+\\s+\\d+\\/\\d+|\\d+\\s*" + glyph + "|" + glyph + "|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)";
  const match = source.match(new RegExp("^(" + number + ")(?:\\s*(?:-|–|—|to)\\s*(" + number + "))?(?=\\s|$)", "i"));
  if (!match) return null;
  const first = parseNumber(match[1]);
  const second = match[2] ? parseNumber(match[2]) : null;
  if (first == null || first < 0 || (second != null && second < first)) return null;
  return { min: first, max: second, length: match[0].length };
}

function cleanLeadingDecorations(line) {
  return line.trim().replace(/^(?:[-*•▪]+\s*)/, "");
}

function identifyUnit(rest) {
  const candidates = [...KNOWN_UNITS].sort((a, b) => b.length - a.length);
  const lower = rest.toLowerCase();
  for (const unit of candidates) {
    if (lower === unit || lower.startsWith(unit + " ") || lower.startsWith(unit + ",") || lower.startsWith(unit + ")")) {
      return { unit: rest.slice(0, unit.length), ingredient: rest.slice(unit.length).trim() };
    }
  }
  return { unit: "", ingredient: rest.trim() };
}

function formatAmount(value, useFractions = true) {
  if (!Number.isFinite(value)) return String(value);
  if (Math.abs(value) < 1e-10) return "0";
  const whole = Math.floor(value + 1e-10);
  const remainder = value - whole;
  if (useFractions && remainder > 1e-8) {
    let best = null;
    for (const [fraction, glyph] of FRACTIONS) {
      const difference = Math.abs(remainder - fraction);
      if (!best || difference < best.difference) best = { difference, glyph };
    }
    if (best && best.difference <= 0.0125) return whole ? `${whole} ${best.glyph}` : best.glyph;
  }
  const rounded = Math.round(value * 1000) / 1000;
  return String(rounded);
}

function pluralizeUnit(unit, value) {
  if (!unit) return "";
  const normalized = unit.toLowerCase();
  const singulars = {
    cups: "cup", tablespoons: "tablespoon", teaspoons: "teaspoon",
    grams: "gram", kilograms: "kilogram", milligrams: "milligram",
    ounces: "ounce", pounds: "pound", liters: "liter", milliliters: "milliliter",
    pints: "pint", quarts: "quart", cans: "can", cloves: "clove",
    slices: "slice", pieces: "piece", packages: "package", sticks: "stick",
    sprigs: "sprig", bunches: "bunch", heads: "head", pinches: "pinch", dashes: "dash"
  };
  const plurals = Object.fromEntries(Object.entries(singulars).map(([plural, singular]) => [singular, plural]));
  if (Math.abs(value - 1) < 1e-9) return singulars[normalized] || unit;
  return plurals[normalized] || unit;
}

/**
 * Parse a recipe ingredient line conservatively. It scales the leading
 * quantity/range only; package sizes, temperatures and instructions remain text.
 */
export function parseIngredientLine(rawLine) {
  const original = String(rawLine ?? "");
  const line = cleanLeadingDecorations(original);
  if (!line) return { kind: "blank", original, displayLine: "" };
  const amount = parseAmountPrefix(line);
  if (!amount) return { kind: "unchanged", original, displayLine: line, reason: "No leading quantity was recognized." };

  const rest = line.slice(amount.length).trim();
  if (!rest) return { kind: "unchanged", original, displayLine: line, reason: "A quantity was found, but no ingredient name followed it." };

  const { unit, ingredient } = identifyUnit(rest);
  if (!ingredient) return { kind: "unchanged", original, displayLine: line, reason: "The ingredient name could not be identified." };

  return {
    kind: "quantity",
    original,
    min: amount.min,
    max: amount.max,
    unit,
    ingredient,
    prefix: line.slice(0, line.length - rest.length).trimEnd()
  };
}

export function scaleIngredientLine(rawLine, factor, options = {}) {
  const parsed = parseIngredientLine(rawLine);
  if (parsed.kind !== "quantity") return { ...parsed, scaled: false, displayLine: parsed.displayLine ?? parsed.original };
  const useFractions = options.useFractions !== false;
  const min = parsed.min * factor;
  const max = parsed.max == null ? null : parsed.max * factor;
  const minText = formatAmount(min, useFractions);
  const maxText = max == null ? "" : formatAmount(max, useFractions);
  const amountText = max == null ? minText : `${minText}–${maxText}`;
  const displayUnit = pluralizeUnit(parsed.unit, max == null ? min : (min + max) / 2);
  return {
    ...parsed,
    scaled: true,
    scaledMin: min,
    scaledMax: max,
    displayLine: `${amountText}${displayUnit ? " " + displayUnit : ""} ${parsed.ingredient}`.trim()
  };
}

export function scaleRecipe(input = {}) {
  const originalServings = Number(input.originalServings);
  const suppliedFactor = input.factor == null ? null : Number(input.factor);
  const requestedTarget = input.targetServings == null ? null : Number(input.targetServings);
  const lines = Array.isArray(input.ingredients) ? input.ingredients : String(input.ingredients ?? "").split(/\\r?\\n/);
  if (!Number.isFinite(originalServings) || !Number.isInteger(originalServings) || originalServings < 1 || originalServings > 10000) {
    return { ok: false, error: "Enter an original serving count between 1 and 10,000." };
  }
  let factor;
  let targetServings;
  if (suppliedFactor != null) {
    if (!Number.isFinite(suppliedFactor) || suppliedFactor < 0.01 || suppliedFactor > 1000) {
      return { ok: false, error: "Choose a scale factor between 0.01× and 1,000×." };
    }
    factor = suppliedFactor;
    targetServings = originalServings * factor;
  } else {
    if (!Number.isFinite(requestedTarget) || !Number.isInteger(requestedTarget) || requestedTarget < 1 || requestedTarget > 10000) {
      return { ok: false, error: "Enter a target serving count between 1 and 10,000." };
    }
    targetServings = requestedTarget;
    factor = targetServings / originalServings;
  }
  const nonEmptyLines = lines.map(String).filter(line => line.trim());
  if (!nonEmptyLines.length) return { ok: false, error: "Add at least one ingredient line." };
  if (nonEmptyLines.length > 300) return { ok: false, error: "A recipe can contain up to 300 ingredient lines." };
  const ingredients = nonEmptyLines.map(line => scaleIngredientLine(line, factor, { useFractions: input.useFractions }));
  const unchangedCount = ingredients.filter(item => !item.scaled).length;
  const warnings = [];
  if (unchangedCount) warnings.push(`${unchangedCount} line(s) were kept unchanged because no leading quantity was recognized. Review them manually.`);
  if (ingredients.some(item => item.scaled && /\\b(?:egg|eggs)\\b/i.test(item.ingredient) && !Number.isInteger(item.scaledMin))) {
    warnings.push("Fractional eggs are approximate: beat the egg and weigh or measure the portion you need.");
  }
  if (factor >= 3 || factor <= 0.25) warnings.push("Large scaling changes can affect seasoning, pan capacity, texture, and cooking time. Check the recipe as it cooks.");
  return {
    ok: true,
    title: String(input.title ?? "").trim().slice(0, 120),
    originalServings,
    targetServings,
    factor,
    factorLabel: Number(factor.toFixed(3)).toString(),
    ingredients,
    scaledCount: ingredients.filter(item => item.scaled).length,
    unchangedCount,
    warnings
  };
}

export function formatRecipeText(result) {
  if (!result?.ok) return "";
  const title = result.title || "Scaled recipe";
  return [
    title,
    `Servings: ${result.originalServings} → ${result.targetServings} (×${result.factorLabel})`,
    "",
    "Ingredients:",
    ...result.ingredients.map(item => item.displayLine)
  ].join("\n");
}
