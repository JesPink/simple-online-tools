import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeMetadata,
  countCharacters,
  generateMetaDescriptionDrafts,
  generateMetaTitleDrafts,
  tidyText
} from "../src/tools/meta-description-generator/engine.js";

test("normalizes whitespace and punctuation while preserving literal backslashes", () => {
  assert.equal(tidyText("  A   useful guide  , with details.  "), "A useful guide, with details.");
  assert.equal(tidyText("Keep \\\\s+ and C:\\\\temp\\\\files."), "Keep \\\\s+ and C:\\\\temp\\\\files.");
});

test("counts Unicode code points rather than UTF-16 code units", () => {
  assert.equal(countCharacters("SEO 🚀"), 5);
});

test("selects useful page facts instead of copying the full summary or concatenating title and keyword", () => {
  const summary = "This guide explains how to grow basil indoors. It covers light requirements, watering frequency, soil choice, and pruning. A troubleshooting section helps identify yellow leaves and slow growth.";
  const result = generateMetaDescriptionDrafts({
    title: "Indoor Herb Gardening for Beginners",
    summary,
    keyword: "indoor herb gardening",
    tone: "urgent"
  });
  assert.equal(result.ok, true);
  assert.ok(result.drafts.length >= 2);
  assert.ok(result.drafts.length <= 3);
  assert.ok(result.drafts.every(draft => draft.characters <= 160));
  assert.ok(result.drafts.every(draft => draft.text !== summary));
  assert.ok(result.drafts.every(draft => !draft.text.startsWith("indoor herb gardening")));
  assert.ok(new Set(result.drafts.map(draft => draft.text)).size === result.drafts.length);
  assert.match(result.note, /facts in your summary/i);
});

test("does not generate a fake description from a title or keyword alone", () => {
  assert.equal(generateMetaDescriptionDrafts({ title: "Indoor Herb Gardening" }).ok, false);
  assert.equal(generateMetaDescriptionDrafts({ summary: "Useful guide" }).ok, false);
});

test("handles a long 297-character summary without returning an overlong draft", () => {
  const summary = "This practical guide explains how to plan an indoor herb garden for a small apartment. It compares suitable herbs, container sizes, light requirements, watering routines, soil choices, and pruning methods. It also covers common problems such as yellow leaves and slow growth for home herb growers.";
  assert.equal(countCharacters(summary), 297);
  const result = generateMetaDescriptionDrafts({ title: "Indoor Herb Gardening", summary, keyword: "indoor herb gardening" });
  assert.equal(result.ok, true);
  assert.ok(result.drafts.length > 0);
  assert.ok(result.drafts.every(draft => draft.characters <= 160));
  assert.ok(result.drafts.every(draft => !draft.text.endsWith(" ")));
});

test("does not produce near-identical variants from a single-fact summary", () => {
  const result = generateMetaDescriptionDrafts({
    title: "Meeting Cost Calculator",
    summary: "Calculate the cost of a meeting from participant hourly rates and elapsed time."
  });
  assert.equal(result.ok, true);
  assert.ok(result.drafts.length <= 2);
});

test("checks title and description independently with non-binding length guidance", () => {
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

test("flags missing metadata, unusually long copy, and semantic title-description repetition", () => {
  const missing = analyzeMetadata();
  assert.equal(missing.complete, false);
  assert.match(missing.title.checks[0].message, /Add a descriptive page title/);
  assert.match(missing.description.checks[0].message, /Add a meta description/);

  const repeated = analyzeMetadata({
    title: "Indoor Herb Gardening for Beginners",
    description: "A beginner guide to growing herbs indoors"
  });
  assert.ok(repeated.description.checks.some(check => /repeat most of the same wording/i.test(check.message)));

  const long = analyzeMetadata({ title: "A".repeat(75), description: "B".repeat(180) });
  assert.ok(long.title.checks.some(check => /longer than/i.test(check.message)));
  assert.ok(long.description.checks.some(check => /longer than/i.test(check.message)));
});

test("generates SEO title options without adding a semantically redundant target phrase", () => {
  const result = generateMetaTitleDrafts({
    title: "Growing Herbs Indoors: A Beginner Guide",
    keyword: "indoor herb gardening",
    brand: "Green Thumb Studio"
  });
  assert.equal(result.ok, true);
  assert.equal(result.drafts.length, 2);
  assert.equal(result.drafts[0].text, "Growing Herbs Indoors: A Beginner Guide");
  assert.equal(result.drafts[1].text, "Growing Herbs Indoors: A Beginner Guide | Green Thumb Studio");
});

test("does not duplicate brand or keyword already represented in the title", () => {
  const result = generateMetaTitleDrafts({
    title: "Indoor Herb Gardening | Green Thumb Studio",
    keyword: "indoor herb gardening",
    brand: "Green Thumb Studio"
  });
  assert.equal(result.drafts.length, 1);
});

test("requires a page title before generating SEO title options", () => {
  assert.deepEqual(generateMetaTitleDrafts({ keyword: "herb gardening" }), { ok: false, drafts: [] });
});

test("detects conflicting numeric measurements between the page title and source summary", async () => {
  const { findNumericConflicts } = await import("../src/tools/meta-description-generator/engine.js");
  const warnings = findNumericConflicts(
    "Stainless Steel Pour-Over Kettle (0.9L)",
    "The kettle has a 9-liter capacity, 1200W base, and a 2-year warranty."
  );
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /0.9L/);
  assert.match(warnings[0], /9-liter/);
});

test("does not flag matching numeric measurements or unrelated measurement units", async () => {
  const { findNumericConflicts } = await import("../src/tools/meta-description-generator/engine.js");
  assert.deepEqual(findNumericConflicts("0.9L kettle", "The kettle has a 0.9-liter capacity and a 1200W base."), []);
  assert.deepEqual(findNumericConflicts("0.9L kettle", "The kettle has a 900ml capacity and a 1200W base."), []);
});


test("does not append a target phrase that repeats the page's product category", () => {
  const result = generateMetaTitleDrafts({
    title: "Stainless Steel Pour-Over Kettle (0.9L)",
    keyword: "gooseneck electric kettle",
    brand: "BrewCraft Co."
  });
  assert.equal(result.drafts.length, 2);
  assert.equal(result.drafts[0].text, "Stainless Steel Pour-Over Kettle (0.9L)");
  assert.equal(result.drafts[1].text, "Stainless Steel Pour-Over Kettle (0.9L) | BrewCraft Co.");
});


test("parses grouped English numbers without treating thousands separators as decimals", async () => {
  const { findNumericConflicts } = await import("../src/tools/meta-description-generator/engine.js");
  assert.deepEqual(findNumericConflicts("1,200W kettle", "The kettle has a 1200W heating base."), []);
});


test("normalizes equivalent power, mass, and length units before flagging conflicts", async () => {
  const { findNumericConflicts } = await import("../src/tools/meta-description-generator/engine.js");
  assert.deepEqual(findNumericConflicts("1.2kW kettle", "The kettle has a 1200W heating base."), []);
  assert.deepEqual(findNumericConflicts("2kg package", "The package weighs 2000g."), []);
  assert.deepEqual(findNumericConflicts("25cm screen", "The screen measures 250mm."), []);
});
