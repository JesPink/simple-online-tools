import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeMetadata,
  countCharacters,
  escapeAttribute,
  findNumericConflicts,
  generateMetaDescriptionDrafts,
  generateMetaTitleDrafts,
  tidyText
} from "../src/tools/meta-description-generator/engine.js";

test("normalizes whitespace and punctuation while preserving literal backslashes", () => {
  assert.equal(tidyText("  A   useful guide  , with details.  "), "A useful guide, with details.");
  assert.equal(tidyText("Keep \\s+ and C:\\temp\\files."), "Keep \\s+ and C:\\temp\\files.");
});

test("counts Unicode code points rather than UTF-16 code units", () => {
  assert.equal(countCharacters("SEO 🚀"), 5);
});

test("builds drafts only from complete source sentences without adding or truncating wording", () => {
  const summary = "The policy explains eligibility, equipment, and communication expectations for remote employees. It also outlines approval steps and guidance for hybrid schedules.";
  const result = generateMetaDescriptionDrafts({
    title: "Remote Work Policy",
    summary,
    keyword: "remote work policy"
  });
  assert.equal(result.ok, true);
  assert.ok(result.drafts.length >= 1 && result.drafts.length <= 3);
  for (const draft of result.drafts) {
    assert.ok(summary.includes(draft.text), "every draft must be an exact source span");
    assert.match(draft.text, /[.!?]$/);
    assert.ok(draft.characters <= 320);
  }
  assert.match(result.note, /complete (?:source )?sentences/i);
});

test("does not turn an incomplete feature-list continuation into a second draft", () => {
  const title = "Ergonomic Mesh Office Chair with Lumbar Support";
  const first = "This product page features an adjustable ergonomic mesh office chair designed for 8-hour workdays.";
  const summary = first + " It includes breathable mesh backing, 4D armrests, seat depth adjustment, and a 5-year warranty, with free shipping";
  const result = generateMetaDescriptionDrafts({ title, summary });
  assert.equal(result.ok, true);
  assert.equal(result.drafts.length, 1);
  assert.equal(result.drafts[0].text, first);
  assert.doesNotMatch(result.drafts[0].text, /free shipping/i);
});

test("rejects incomplete comma-separated specification fragments without relying on product names", () => {
  const title = "Ergonomic Office Chair";
  const summary = "Breathable mesh backing, 4D armrests, adjustable seat depth, a 5-year warranty, and free shipping";
  const result = generateMetaDescriptionDrafts({ title, summary });
  assert.equal(result.ok, false);
  assert.match(result.error, /fragment or feature list/i);
});

test("accepts complete imperative sentences that naturally include examples", () => {
  const title = "Indoor Herb Gardening";
  const summary = "Learn how to choose herbs, containers, soil, and light for an indoor herb garden.";
  const result = generateMetaDescriptionDrafts({ title, summary });
  assert.equal(result.ok, true);
  assert.equal(result.drafts[0].text, summary);
});

test("keeps complete descriptive prose with ordinary commas", () => {
  const title = "Ergonomic Office Chair";
  const summary = "This ergonomic office chair supports long workdays, adjusts to different sitting positions, and fits modern home offices.";
  const result = generateMetaDescriptionDrafts({ title, summary });
  assert.equal(result.ok, true);
  assert.equal(result.drafts[0].text, summary);
});

test("does not manufacture alternatives from a single source sentence", () => {
  const summary = "The guide explains how to choose herbs, containers, soil, and light for an indoor herb garden.";
  const result = generateMetaDescriptionDrafts({ title: "Indoor Herb Gardening", summary });
  assert.equal(result.ok, true);
  assert.equal(result.drafts.length, 1);
  assert.equal(result.drafts[0].text, summary);
});

test("rejects feature lists and title-prefixed fragments instead of producing broken snippets", () => {
  const title = "Stainless Steel Pour-Over Kettle (0.9L)";
  const featureList = "9-liter capacity, 1200W rapid heating base, gooseneck spout for slow pouring, built-in PID temperature control from 40°C to 100°C, and a 2-year warranty.";
  const prefixedList = title + ": 0.9L capacity, 1200W rapid heating base, gooseneck spout for slow pouring.";
  for (const summary of [featureList, prefixedList]) {
    const result = generateMetaDescriptionDrafts({ title, summary });
    assert.equal(result.ok, false);
    assert.match(result.error, /fragment or feature list/i);
    assert.equal(result.drafts, undefined);
  }
});

test("never splits decimal measurements into fake sentence fragments", () => {
  const title = "Stainless Steel Pour-Over Kettle (0.9L)";
  const summary = title + ": 0.9L capacity, 1200W rapid heating base, gooseneck spout for slow pouring.";
  const result = generateMetaDescriptionDrafts({ title, summary });
  assert.equal(result.ok, false);
  assert.doesNotMatch(result.error, /0\.$/);
});

test("returns numeric mismatch warnings even when the summary is not usable", () => {
  const result = generateMetaDescriptionDrafts({
    title: "Stainless Steel Pour-Over Kettle (0.9L)",
    summary: "9-liter capacity, 1200W heating base, and a 2-year warranty."
  });
  assert.equal(result.ok, false);
  assert.equal(result.warnings.length, 1);
  assert.match(result.warnings[0], /0.9L/);
  assert.match(result.warnings[0], /9-liter/);
});

test("normalizes equivalent numeric units and flags incompatible values", () => {
  assert.deepEqual(findNumericConflicts("0.9L kettle", "The kettle has a 900ml capacity."), []);
  assert.deepEqual(findNumericConflicts("1.2kW kettle", "The kettle has a 1200W heating base."), []);
  assert.deepEqual(findNumericConflicts("2kg package", "The package weighs 2000g."), []);
  assert.deepEqual(findNumericConflicts("25cm screen", "The screen measures 250mm."), []);
  assert.deepEqual(findNumericConflicts("100°C kettle", "The kettle heats from 40°C to 100°C."), []);
  assert.deepEqual(findNumericConflicts("80°C kettle", "The kettle heats from 40°C to 100°C."), []);
  assert.equal(findNumericConflicts("0.9L kettle", "The kettle has a 9-liter capacity.").length, 1);
});

test("does not flag unrelated measurement dimensions", () => {
  assert.deepEqual(findNumericConflicts("0.9L kettle", "The kettle has a 1200W base and a 2-year warranty."), []);
});

test("returns helpful validation errors for missing and too-short inputs", () => {
  assert.equal(generateMetaDescriptionDrafts({ title: "Indoor Herb Gardening" }).ok, false);
  assert.equal(generateMetaDescriptionDrafts({ title: "Guide", summary: "Useful guide" }).ok, false);
  assert.equal(generateMetaDescriptionDrafts({ summary: "A useful complete sentence with enough detail." }).ok, false);
});

test("extracts a concise complete lead clause from an overlong source sentence", () => {
  const summary = "This detailed guide explains how to plan an indoor herb garden for a small apartment, including suitable herbs, container sizes, light requirements, watering routines, soil choices, pruning methods, and common problems such as yellow leaves and slow growth for home herb growers.";
  const expected = "This detailed guide explains how to plan an indoor herb garden for a small apartment.";
  const result = generateMetaDescriptionDrafts({ title: "Indoor Herb Gardening", summary });
  assert.equal(result.ok, true);
  assert.equal(result.drafts[0].text, expected);
  assert.equal(result.drafts[0].characters, countCharacters(expected));
  assert.ok(summary.startsWith(expected.slice(0, -1)));
});

test("ranks relevant complete sentences and keeps dependent sentences with their context", () => {
  const summary = "The policy explains eligibility, equipment, and communication expectations for remote employees. It also outlines approval steps and guidance for hybrid schedules. The policy is reviewed every January.";
  const result = generateMetaDescriptionDrafts({ title: "Remote Work Policy", summary, keyword: "remote work policy" });
  assert.equal(result.ok, true);
  assert.ok(result.drafts.some(draft => draft.text.startsWith("The policy explains")));
  assert.ok(!result.drafts.some(draft => draft.text.startsWith("It also")));
});

test("analyzes title and description independently with non-binding length guidance", () => {
  const result = analyzeMetadata({
    title: "A Clear Page Title for a Useful Guide",
    description: "A practical guide with clear steps, examples, and useful details to help readers complete the task with confidence."
  });
  assert.equal(result.complete, true);
  assert.ok(result.title.characters > 0);
  assert.ok(result.description.characters > 0);
  assert.match(result.title.checks[0].message, /drafting range/i);
  assert.match(result.description.checks[0].message, /drafting range/i);
});

test("checks missing metadata, unusually long copy, and title-description repetition", () => {
  const missing = analyzeMetadata();
  assert.equal(missing.complete, false);
  assert.match(missing.title.checks[0].message, /Add a descriptive page title/);
  assert.match(missing.description.checks[0].message, /Add a meta description/);

  const repeated = analyzeMetadata({
    title: "Indoor Herb Gardening for Beginners",
    description: "Indoor herb gardening for beginners with practical examples"
  });
  assert.ok(repeated.description.checks.some(check => /repeat much of the same wording/i.test(check.message)));

  const long = analyzeMetadata({ title: "A".repeat(75), description: "B".repeat(180) });
  assert.ok(long.title.checks.some(check => /longer than/i.test(check.message)));
  assert.ok(long.description.checks.some(check => /longer than/i.test(check.message)));
});

test("generates a branded SEO title without forcing a keyword prefix", () => {
  const result = generateMetaTitleDrafts({
    title: "Stainless Steel Pour-Over Kettle (0.9L)",
    keyword: "gooseneck electric kettle",
    brand: "BrewCraft Co."
  });
  assert.equal(result.ok, true);
  assert.equal(result.drafts.length, 2);
  assert.equal(result.drafts[0].text, "Stainless Steel Pour-Over Kettle (0.9L)");
  assert.equal(result.drafts[1].text, "Stainless Steel Pour-Over Kettle (0.9L) | BrewCraft Co.");
});

test("does not duplicate a brand already present in the title", () => {
  const result = generateMetaTitleDrafts({
    title: "Indoor Herb Gardening | Green Thumb Studio",
    brand: "Green Thumb Studio"
  });
  assert.equal(result.drafts.length, 1);
});

test("requires a page title before generating SEO title options", () => {
  assert.deepEqual(generateMetaTitleDrafts({ keyword: "herb gardening" }), { ok: false, drafts: [] });
});

test("escapes all HTML attribute delimiters", () => {
  assert.equal(escapeAttribute("A & B < \"C\" 'D'"), "A &amp; B &lt; &quot;C&quot; &#39;D&#39;");
});


test("fallback sentence parsing preserves decimal measurements when Intl.Segmenter is unavailable", () => {
  const original = Intl.Segmenter;
  try {
    Intl.Segmenter = undefined;
    const title = "Stainless Steel Pour-Over Kettle (0.9L)";
    const summary = title + ": 0.9L capacity, 1200W heating base, and a 2-year warranty.";
    const result = generateMetaDescriptionDrafts({ title, summary });
    assert.equal(result.ok, false);
    assert.match(result.error, /fragment or feature list/i);
  } finally {
    Intl.Segmenter = original;
  }
});


test("detects a conflicting value when the title number is repeated in the summary", () => {
  const warnings = findNumericConflicts(
    "Stainless Steel Pour-Over Kettle (0.9L)",
    "Stainless Steel Pour-Over Kettle (0.9L): 9-liter capacity, 1200W base, PID control from 40°C to 100°C, and a 2-year warranty."
  );
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /0.9L/);
  assert.match(warnings[0], /9-liter/);
});
