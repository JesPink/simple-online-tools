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

test("creates a customer jobs, pains, and gains fit hypothesis", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    customerJob: "book client appointments without back-and-forth",
    painReliever: "clients choose from live available time slots",
    gainCreator: "automatic confirmations and reminders"
  }, { format: "canvas", count: 3 });

  assert.equal(result.drafts.length, 1);
  assert.equal(result.drafts[0].type, "canvas");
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


test("does not publish a quantified benefit without supporting evidence", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    problem: "losing track of client revisions across emails",
    benefit: "cut approval time in half"
  }, { format: "all", count: 5 });

  assert.ok(result.drafts.every(item => !/cut approval time in half/i.test(item.text)));
  assert.ok(result.drafts.some(item => item.text.includes("keep client revisions organized")));
  assert.ok(result.notes.some(note => note.includes("omitted from ready-to-use drafts")));
  assert.ok(result.drafts.every(item => item.reviewNotes.some(note => note.includes("omitted because no supporting evidence"))));
});

test("allows a quantified benefit when evidence is supplied but flags it for verification", () => {
  const result = generateValuePropositionDrafts({
    ...base,
    benefit: "cut approval time in half",
    proof: "a published before-and-after study with 40 customers"
  }, { format: "proposition", count: 1 });

  assert.match(result.drafts[0].text, /cut approval time in half/i);
  assert.ok(result.drafts[0].reviewNotes.some(note => note.includes("supports the exact quantified benefit")));
  assert.ok(result.notes.some(note => note.includes("Verify that your supplied evidence")));
});
