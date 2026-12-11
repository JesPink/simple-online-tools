import test from "node:test";
import assert from "node:assert/strict";
import { generateValuePropositionDrafts } from "../src/tools/value-proposition-generator/engine.js";

const base = {
  audience: "independent consultants",
  problem: "coordinating appointments by email",
  product: "ClearSlot",
  feature: "a shared booking page",
  benefit: "fewer scheduling messages"
};

test("requires the four core positioning inputs", () => {
  const result = generateValuePropositionDrafts({ ...base, audience: " " });
  assert.deepEqual(result.drafts, []);
  assert.deepEqual(result.missing, ["audience"]);
});

test("generates distinct drafts across the supported output formats", () => {
  const result = generateValuePropositionDrafts(base, { format: "all", count: 8 });
  assert.equal(result.drafts.length, 8);
  assert.equal(new Set(result.drafts.map(item => item.text)).size, result.drafts.length);
  assert.ok(result.drafts.some(item => item.type === "proposition"));
  assert.ok(result.drafts.some(item => item.type === "headline"));
});

test("comparison-led USP uses only user-supplied alternative and differentiator", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    alternative: "generic calendar links",
    competitorStrength: "a familiar workflow and low setup effort",
    differentiator: "appointment rules tailored to each service"
  }, { format: "usp", count: 3 });
  assert.equal(result.drafts.length, 3);
  assert.ok(result.drafts.every(item => item.text.includes("generic calendar links")));
  assert.ok(result.drafts.every(item => item.text.includes("appointment rules tailored to each service")));
  assert.ok(result.drafts.every(item => item.reviewNotes.some(note => note.includes("Verify the comparison"))));
});

test("does not invent a unique comparison without a supplied differentiator", () => {
  const result = generateValuePropositionDrafts(base, { format: "usp", count: 3 });
  assert.deepEqual(result.drafts, []);
  assert.ok(result.notes.some(note => note.includes("meaningful, customer-relevant difference")));
});

test("does not generate USP comparisons without a named alternative", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    differentiator: "booking rules tailored to each service"
  }, { format: "usp", count: 3 });
  assert.deepEqual(result.drafts, []);
  assert.ok(result.notes.some(note => note.includes("main alternative customers use")));
});

test("normalizes common verb-form benefits into readable outcome phrases", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    benefit: "reduce manual steps"
  }, { format: "proposition", count: 1 });
  assert.match(result.drafts[0].text, /reducing manual steps/i);
  assert.doesNotMatch(result.drafts[0].text, /support reduce manual steps/i);
});

test("keeps gerund-form problem inputs grammatical when the benefit is omitted", () => {
  const result = generateValuePropositionDrafts({
    audience: "small business owners",
    problem: "managing customer requests",
    product: "DeskMate",
    feature: "a shared inbox"
  }, { format: "proposition", count: 5 });
  assert.ok(result.drafts.length > 0);
  assert.ok(result.drafts.every(draft => !/to help address managing customer requests/i.test(draft.text)));
  assert.ok(result.drafts.some(draft => /challenge of managing customer requests/i.test(draft.text)));
  assert.ok(result.drafts.some(draft => /offers a shared inbox\. It is designed to address/i.test(draft.text)));
});

test("headline templates do not join a product name to an outcome with an ungrammatical conjunction", () => {
  const result = generateValuePropositionDrafts({
    audience: "independent home renovators",
    problem: "losing time coordinating site visits and quote approvals",
    product: "BuildFlow",
    feature: "a shared project schedule with client approvals",
    benefit: "fewer coordination messages and clearer project status"
  }, { format: "headline", count: 5 });
  assert.equal(result.drafts.length, 5);
  assert.ok(result.drafts.every(draft => draft.type === "headline"));
  assert.ok(result.drafts.every(draft => !/BuildFlow and fewer coordination messages/i.test(draft.text)));
  assert.ok(result.drafts.every(draft => draft.text.includes("BuildFlow")));
  assert.ok(result.drafts.every(draft => draft.text.includes("fewer coordination messages and clearer project status")));
  assert.ok(result.drafts.some(draft => draft.text.includes("challenge of losing time coordinating site visits and quote approvals")));
  assert.ok(result.drafts.every(draft => !/A clearer way/i.test(draft.text)));
  assert.ok(result.drafts.every(draft => /[.!?]$/.test(draft.text)));
});

test("headline drafts use the supplied benefit instead of asserting an unsupported clarity improvement", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    benefit: "reduce manual steps"
  }, { format: "headline", count: 5 });
  assert.equal(result.drafts.length, 5);
  assert.ok(result.drafts.every(draft => draft.type === "headline"));
  assert.ok(result.drafts.every(draft => draft.text.includes("reducing manual steps")));
  assert.ok(result.drafts.every(draft => !/clearer way|easier way|better way/i.test(draft.text)));
});

test("headline drafts retain the supplied problem when no benefit is available", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    benefit: ""
  }, { format: "headline", count: 5 });
  assert.equal(result.drafts.length, 5);
  assert.ok(result.drafts.every(draft => draft.type === "headline"));
  assert.ok(result.drafts.every(draft => draft.text.includes("coordinating appointments by email")));
});

test("formats avoid repeated with-prepositions when a feature already contains with", () => {
  const input = {
    audience: "independent home renovators",
    problem: "losing time coordinating site visits and quote approvals",
    product: "BuildFlow",
    feature: "a shared project schedule with client approvals",
    benefit: "fewer coordination messages and clearer project status",
    differentiator: "built-in client approvals",
    alternative: "manual coordination",
    proof: "a verified customer result"
  };
  for (const format of ["proposition", "usp", "headline", "elevator", "beforeAfter", "proofLed"]) {
    const result = generateValuePropositionDrafts(input, { format, count: 5 });
    assert.ok(result.drafts.length > 0, format);
    assert.ok(result.drafts.every(draft => !/\bwith\b[^.]{0,80}\bwith\b/i.test(draft.text)), format);
  }
});

test("benefit-led proposition uses a complete independent outcome sentence", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    benefit: "reduce manual steps"
  }, { format: "proposition", count: 1 });
  assert.equal(result.drafts.length, 1);
  assert.match(result.drafts[0].text, /The intended outcome is reducing manual steps\./i);
  assert.doesNotMatch(result.drafts[0].text, /support reduce manual steps/i);
});

test("elevator pitches avoid repeated with-clauses and keep outcomes independent", () => {
  const result = generateValuePropositionDrafts({
    audience: "independent home renovators",
    problem: "losing time coordinating site visits and quote approvals",
    product: "BuildFlow",
    feature: "a shared project schedule with client approvals",
    benefit: "fewer coordination messages and clearer project status"
  }, { format: "elevator", count: 5 });
  assert.ok(result.drafts.length >= 3);
  assert.ok(result.drafts.every(draft => !/\bwith\b[^.]{0,80}\bwith a focus on\b/i.test(draft.text)));
  assert.ok(result.drafts.some(draft => /The intended outcome is fewer coordination messages and clearer project status\./i.test(draft.text)));
});

test("normalizes semicolon-separated benefit outcomes into a readable list", () => {
  const result = generateValuePropositionDrafts({
    audience: "independent consultants",
    problem: "email-based scheduling",
    product: "ClearSlot",
    feature: "a shared booking page",
    benefit: "fewer scheduling messages; clearer client expectations"
  }, { format: "elevator", count: 5 });
  assert.ok(result.drafts.some(draft => /fewer scheduling messages and clearer client expectations/i.test(draft.text)));
  assert.ok(result.drafts.every(draft => !/fewer scheduling messages;\s*clearer client expectations/i.test(draft.text)));
});

test("creates a customer jobs, pains, and gains fit hypothesis", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    customerJob: "book client appointments without back-and-forth",
    painReliever: "clients choose from live available time slots",
    gainCreator: "automatic confirmations and reminders"
  }, { format: "canvas", count: 3 });

  assert.equal(result.drafts.length, 1);
  assert.equal(result.drafts[0].type, "canvas");
  assert.equal(result.drafts[0].canvas.customerSegment, base.audience);
  assert.equal(result.drafts[0].canvas.customerJobs, "book client appointments without back-and-forth");
  assert.equal(result.drafts[0].canvas.customerPains, base.problem);
  assert.equal(result.drafts[0].canvas.customerGains, base.benefit);
  assert.equal(result.drafts[0].canvas.productsServices, "ClearSlot — a shared booking page");
  assert.equal(result.drafts[0].canvas.painRelievers, "clients choose from live available time slots");
  assert.equal(result.drafts[0].canvas.gainCreators, "automatic confirmations and reminders");
  assert.ok(result.drafts[0].reviewNotes.some(note => note.includes("Validate the customer job")));
});

test("proof-led drafts are omitted unless evidence is supplied", () => {
  const withoutProof = generateValuePropositionDrafts(base, { format: "proofLed", count: 3 });
  assert.equal(withoutProof.drafts.length, 0);
  const withProof = generateValuePropositionDrafts({
    ...base,
    proof: "a published case study with 18 customer interviews"
  }, { format: "proofLed", count: 3 });
  assert.equal(withProof.drafts.length, 3);
  assert.ok(withProof.drafts.every(item => item.text.includes("18 customer interviews")));
  assert.ok(withProof.drafts.every(item => item.reviewNotes.some(note => note.includes("Confirm the supplied evidence"))));
});

test("rotates deterministically without repeating the previous batch", () => {
  const first = generateValuePropositionDrafts(base, { format: "all", count: 5, offset: 0 });
  const second = generateValuePropositionDrafts(base, { format: "all", count: 5, offset: 5 });
  assert.equal(first.drafts.length, 5);
  assert.equal(second.drafts.length, 5);
  assert.equal(first.drafts.some(item => second.drafts.some(next => next.id === item.id)), false);
});

test("supports a focused output format and trims input", () => {
  const result = generateValuePropositionDrafts({ ...base, audience: "  independent   consultants " }, { format: "headline", count: 3 });
  assert.equal(result.drafts.length, 3);
  assert.ok(result.drafts.every(item => item.type === "headline"));
  assert.ok(result.drafts.every(item => item.text.includes("independent consultants")));
});


test("handles absent and non-object inputs without throwing", () => {
  for (const input of [undefined, null, "not-an-object", 42]) {
    assert.doesNotThrow(() => generateValuePropositionDrafts(input));
  }
});

test("rejects unsupported formats and focus values safely", () => {
  assert.doesNotThrow(() => generateValuePropositionDrafts(base, { format: "unknown", focus: "problem" }));
  assert.doesNotThrow(() => generateValuePropositionDrafts(base, { format: "headline", focus: "unknown" }));
});

test("handles non-finite, negative, fractional and extreme pagination options", () => {
  for (const options of [
    { count: Infinity, offset: Infinity },
    { count: -10, offset: -4 },
    { count: 2.7, offset: 1.5 },
    { count: 999999, offset: 999999 }
  ]) {
    const result = generateValuePropositionDrafts(base, options);
    assert.ok(Array.isArray(result.drafts));
    assert.ok(result.drafts.length <= 8);
    assert.ok(result.drafts.every(draft => typeof draft.text === "string" && draft.text.length > 0));
  }
});

test("does not leak HTML-like input as markup in generated text", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    audience: '<img src=x onerror=alert(1)> founders'
  }, { format: "proposition", count: 5 });
  assert.ok(result.drafts.every(draft => draft.text.includes("<img")));
  // Rendering must escape this text; the engine deliberately preserves user wording.
});

test("handles long multilingual and punctuation-heavy inputs deterministically", () => {
  const varied = {
    audience: "独立顾问 / independent consultants",
    problem: "email-based scheduling — delays, duplicate messages, and last-minute changes",
    product: "ClearSlot™",
    feature: "a shared booking page (with time-zone-aware availability)",
    benefit: "fewer scheduling messages; clearer client expectations"
  };
  const first = generateValuePropositionDrafts(varied, { format: "all", count: 8 });
  const second = generateValuePropositionDrafts(varied, { format: "all", count: 8 });
  assert.deepEqual(first.drafts.map(d => d.text), second.drafts.map(d => d.text));
  assert.ok(first.drafts.every(d => d.text.length > 0 && !/undefined|null/.test(d.text)));
});
