import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeMetadata,
  countCharacters,
  generateMetaDescriptionDrafts,
  generateMetaTitleDrafts,
  tidyText
} from "../src/tools/meta-description-generator/engine.js";

test("normalizes whitespace and punctuation without changing literal backslashes", () => {
  assert.equal(tidyText("  A   useful guide  , with details.  "), "A useful guide, with details.");
  assert.equal(tidyText("Keep \\\\s+ and C:\\\\temp\\\\files."), "Keep \\\\s+ and C:\\\\temp\\\\files.");
});

test("counts Unicode code points rather than UTF-16 code units", () => {
  assert.equal(countCharacters("SEO 🚀"), 5);
});

test("generates up to three distinct drafts from supplied page facts", () => {
  const result = generateMetaDescriptionDrafts({
    title: "Remote Work Policy",
    summary: "Explains eligibility, equipment, and communication expectations for remote employees.",
    keyword: "remote work policy",
    tone: "urgent"
  });
  assert.equal(result.ok, true);
  assert.equal(result.drafts.length, 3);
  assert.equal(result.drafts[0].text, "Explains eligibility, equipment, and communication expectations for remote employees.");
  assert.equal(result.drafts[1].text, "Remote Work Policy: Explains eligibility, equipment, and communication expectations for remote employees.");
  assert.equal(result.drafts[2].text, "Find remote work policy. Explains eligibility, equipment, and communication expectations for remote employees.");
  assert.ok(result.drafts.every(draft => draft.characters === countCharacters(draft.text)));
});

test("does not invent a target phrase when none is supplied", () => {
  const result = generateMetaDescriptionDrafts({
    title: "Remote Work Policy",
    summary: "Explains eligibility and equipment expectations for remote employees."
  });
  assert.equal(result.ok, true);
  assert.equal(result.drafts.length, 3);
  assert.equal(result.drafts[2].text, "Explore Remote Work Policy. Explains eligibility and equipment expectations for remote employees.");
  assert.ok(result.drafts.every(draft => !/thousands|award-winning|guaranteed|best in class/i.test(draft.text)));
});

test("requires at least a page title or page summary", () => {
  const result = generateMetaDescriptionDrafts();
  assert.equal(result.ok, false);
  assert.match(result.error, /page title or a summary/i);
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

test("flags missing metadata, unusually long copy, and identical title/description", () => {
  const missing = analyzeMetadata();
  assert.equal(missing.complete, false);
  assert.match(missing.title.checks[0].message, /Add a descriptive page title/);
  assert.match(missing.description.checks[0].message, /Add a meta description/);

  const repeated = analyzeMetadata({ title: "Same text", description: "Same text" });
  assert.ok(repeated.description.checks.some(check => /identical/i.test(check.message)));

  const long = analyzeMetadata({
    title: "A".repeat(75),
    description: "B".repeat(180)
  });
  assert.ok(long.title.checks.some(check => /longer than/i.test(check.message)));
  assert.ok(long.description.checks.some(check => /longer than/i.test(check.message)));
});


test("generates conservative SEO title options from the supplied title, keyword, and brand", () => {
  const result = generateMetaTitleDrafts({
    title: "Growing Herbs Indoors: A Beginner Guide",
    keyword: "indoor herb gardening",
    brand: "Green Thumb Studio"
  });
  assert.equal(result.ok, true);
  assert.equal(result.drafts.length, 3);
  assert.equal(result.drafts[0].text, "Growing Herbs Indoors: A Beginner Guide");
  assert.equal(result.drafts[1].text, "indoor herb gardening | Growing Herbs Indoors: A Beginner Guide");
  assert.equal(result.drafts[2].text, "Growing Herbs Indoors: A Beginner Guide | Green Thumb Studio");
  assert.ok(result.drafts.every(draft => draft.characters === countCharacters(draft.text)));
});

test("does not duplicate brand or keyword when already included in the title", () => {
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
