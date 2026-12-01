const LABELS = {
  proposition: "Core value proposition",
  problemSolution: "Problem → solution",
  outcome: "Outcome-led message",
  headline: "Short headline",
  hero: "Homepage headline + subheadline",
  elevator: "Elevator pitch",
  usp: "Unique selling proposition",
  beforeAfter: "Before & after",
  proofLed: "Evidence-led message",
  canvas: "Value Proposition Canvas"
};

const FOCUS = {
  proposition: ["problem", "feature", "benefit"],
  problemSolution: ["problem", "feature"],
  outcome: ["benefit"],
  headline: ["benefit", "feature"],
  hero: ["benefit", "feature", "problem"],
  elevator: ["problem", "feature", "benefit"],
  usp: ["differentiation"],
  beforeAfter: ["problem", "benefit"],
  proofLed: ["differentiation", "benefit"],
  canvas: ["problem", "feature", "benefit"]
};

const ALLOWED_FORMATS = new Set([...Object.keys(LABELS), "all"]);
const ALLOWED_FOCUS = new Set(["all", "problem", "feature", "benefit", "differentiation"]);

function clean(value) {
  return String(value ?? "").trim().replace(/\s+/g, " ");
}

// User-entered sentence fragments usually begin with title case. Lowercase only
// the first ordinary word so fragments read naturally inside generated sentences;
// preserve product names, acronyms, and camel-case brands.
function phrase(value) {
  const text = clean(value);
  if (!text || /^[A-Z]{2,}(?:\b|$)/.test(text) || /^[a-z]/.test(text) || /^[^A-Za-z]/.test(text)) return text;
  return text[0].toLowerCase() + text.slice(1);
}

const QUANTIFIED_CLAIM_PATTERN = /\b(\d+(?:\.\d+)?%|\d+x|double|triple|half|twice|\d+\s*(?:hours?|days?|weeks?|months?|dollars?|usd|eur|gbp))\b/i;

function inferOutcome(problem) {
  const revisionMatch = problem.match(/^losing track of (.+?)(?: across .+)?$/i);
  if (revisionMatch) return `keep ${revisionMatch[1]} organized`;
  const timeMatch = problem.match(/^spending too much time on (.+)$/i);
  if (timeMatch) return `spend less time on ${timeMatch[1]}`;
  return `manage ${problem}`;
}

function addNote(notes, note) {
  if (!notes.includes(note)) notes.push(note);
}

function buildCandidates(input) {
  const { audience, customerJob, problem, product, feature, benefit, alternative, competitorStrength, differentiator, proof } = input;
  const quantifiedBenefit = Boolean(benefit && QUANTIFIED_CLAIM_PATTERN.test(benefit));
  const safeBenefit = quantifiedBenefit && !proof ? "" : benefit;
  const outcome = safeBenefit || inferOutcome(problem);

  const candidates = [
    {
      id: "proposition-1", type: "proposition", label: LABELS.proposition,
      focus: FOCUS.proposition,
      text: `${product} helps ${audience} ${safeBenefit || inferOutcome(problem)} by ${feature}.`,
      guidance: "Best starting point for a homepage, product page, or short introduction: it connects the audience, outcome, and mechanism."
    },
    {
      id: "problemSolution-1", type: "problemSolution", label: LABELS.problemSolution,
      focus: FOCUS.problemSolution,
      text: `When ${audience} face ${problem}, ${product} provides ${feature}${customerJob ? ` to help them ${customerJob}` : " to help them address the issue"}.`,
      guidance: "Leads with the situation that triggers a need, then explains what the product contributes."
    },
    {
      id: "outcome-1", type: "outcome", label: LABELS.outcome,
      focus: FOCUS.outcome,
      text: `${safeBenefit ? outcome.charAt(0).toUpperCase() + outcome.slice(1) : "A clearer way to " + outcome} for ${audience}. ${product} uses ${feature} to address ${problem}.`,
      guidance: "Put the customer result first. Use this when the benefit is more compelling than the feature."
    },
    {
      id: "hero-1", type: "hero", label: LABELS.hero, focus: FOCUS.hero,
      hero: {
        headline: safeBenefit ? safeBenefit.charAt(0).toUpperCase() + safeBenefit.slice(1) : `${outcome.charAt(0).toUpperCase() + outcome.slice(1)} for ${audience}`,
        subheadline: `For ${audience} dealing with ${problem}, ${product} provides ${feature}.`
      },
      text: `${safeBenefit ? safeBenefit.charAt(0).toUpperCase() + safeBenefit.slice(1) : `${outcome.charAt(0).toUpperCase() + outcome.slice(1)} for ${audience}`}\nFor ${audience} dealing with ${problem}, ${product} provides ${feature}.`,
      guidance: "A ready-to-edit first-screen structure: lead with the customer outcome, then explain who it is for and how the product helps."
    },
    {
      id: "headline-1", type: "headline", label: LABELS.headline,
      focus: FOCUS.headline,
      text: product + ": " + feature.charAt(0).toUpperCase() + feature.slice(1) + " for " + audience + ".",
      guidance: "A concise product-and-audience headline."
    },
    {
      id: "headline-2", type: "headline", label: LABELS.headline,
      focus: FOCUS.headline,
      text: (safeBenefit ? safeBenefit.charAt(0).toUpperCase() + safeBenefit.slice(1) : outcome.charAt(0).toUpperCase() + outcome.slice(1)) + " — for " + audience + ".",
      guidance: "A benefit-first headline. Keep it short enough to understand at a glance."
    },
    {
      id: "headline-3", type: "headline", label: LABELS.headline,
      focus: FOCUS.headline,
      text: "A clearer way for " + audience + " to address " + problem + ": " + product + ".",
      guidance: "A problem-aware headline for visitors who already recognize the need."
    },
    {
      id: "elevator-1", type: "elevator", label: LABELS.elevator,
      focus: FOCUS.elevator,
      text: `${product} is for ${audience}. It uses ${feature} to help them ${input.customerJob || inferOutcome(problem)}.${safeBenefit ? ` The intended outcome is ${safeBenefit}.` : ""}`,
      guidance: "A short spoken or email introduction with enough context to explain who it serves and how."
    },
    {
      id: "beforeAfter-1", type: "beforeAfter", label: LABELS.beforeAfter,
      focus: FOCUS.beforeAfter,
      text: `Before: ${problem}. With ${product}, ${audience} can use ${feature}.${safeBenefit ? ` Desired outcome: ${safeBenefit}.` : ""}`,
      guidance: "Makes the change in the customer's situation explicit. Keep the 'after' claim realistic and supportable."
    }
  ];

  if (differentiator && alternative) {
    candidates.push(
      {
        id: "usp-1", type: "usp", label: LABELS.usp, focus: FOCUS.usp,
        text: `Unlike ${alternative}, ${product} is built around ${differentiator} for ${audience}.`,
        guidance: "A comparison-led USP. Confirm the alternative really lacks this capability and that customers value the difference.",
        reviewNotes: ["Verify the comparison against the alternative's current offer before publishing."]
      },
      {
        id: "usp-2", type: "usp", label: LABELS.usp, focus: FOCUS.usp,
        text: `For ${audience} comparing ${alternative}, ${product} focuses on ${differentiator}.`,
        guidance: "Useful when customers actively compare options; it names the choice context and your supplied distinction.",
        reviewNotes: ["Verify the comparison against the alternative's current offer before publishing."]
      },
      {
        id: "usp-3", type: "usp", label: LABELS.usp, focus: FOCUS.usp,
        text: `While ${alternative} may offer ${competitorStrength || "a familiar approach"}, ${product} emphasizes ${differentiator}.`,
        guidance: "A balanced alternative comparison that acknowledges an existing strength instead of making an unsupported blanket claim.",
        reviewNotes: ["Verify the comparison against the alternative's current offer before publishing.", "Check that both sides of this comparison are accurate and relevant to the same customer segment."]
      }
    );
  } else if (differentiator) {
    candidates.push(
      {
        id: "usp-1", type: "usp", label: LABELS.usp, focus: FOCUS.usp,
        text: `For ${audience}, ${product} focuses on ${differentiator}.`,
        guidance: "A differentiation statement based only on the distinction you supplied; add an alternative to create a direct comparison."
      },
      {
        id: "usp-2", type: "usp", label: LABELS.usp, focus: FOCUS.usp,
        text: `${product} gives ${audience} ${differentiator}.`,
        guidance: "A concise, customer-oriented USP draft. Check that the supplied difference is meaningful to this audience."
      },
      {
        id: "usp-3", type: "usp", label: LABELS.usp, focus: FOCUS.usp,
        text: `${product} is designed for ${audience} who need ${differentiator}.`,
        guidance: "A segment-specific USP draft. Validate that the audience actually prioritizes this distinction."
      }
    );
  }

  if (proof) {
    candidates.push(
      {
        id: "proofLed-1", type: "proofLed", label: LABELS.proofLed, focus: FOCUS.proofLed,
        text: `${product} helps ${audience} address ${problem} with ${feature}. Supporting evidence: ${proof}.`,
        guidance: "Use only when the evidence directly supports the stated audience, problem, and product capability.",
        reviewNotes: ["Confirm the supplied evidence is current, representative, and supports every part of the claim."]
      },
      {
        id: "proofLed-2", type: "proofLed", label: LABELS.proofLed, focus: FOCUS.proofLed,
        text: `For ${audience}, ${product} combines ${feature} with ${benefit || "a focused response to " + problem}. Evidence: ${proof}.`,
        guidance: "Connects the product's mechanism to an outcome and makes the evidence visible.",
        reviewNotes: ["Confirm the supplied evidence is current, representative, and supports every part of the claim."]
      },
      {
        id: "proofLed-3", type: "proofLed", label: LABELS.proofLed, focus: FOCUS.proofLed,
        text: `Why consider ${product}? ${feature} is designed for ${audience} dealing with ${problem}; proof supplied: ${proof}.`,
        guidance: "A more conversational proof-led message for a sales page or presentation.",
        reviewNotes: ["Confirm the supplied evidence is current, representative, and supports every part of the claim."]
      }
    );
  }

  const canvas = {
    customerJobs: input.customerJob || "Not provided yet",
    customerPains: input.problem || "Not provided yet",
    customerGains: input.benefit || "Not provided yet",
    productsServices: [input.product, input.feature].filter(Boolean).join(" — "),
    painRelievers: input.painReliever || "Not provided yet",
    gainCreators: input.gainCreator || "Not provided yet"
  };
  candidates.push({
    id: "canvas-1", type: "canvas", label: LABELS.canvas, focus: FOCUS.canvas,
    text: [
      "Customer segment: " + input.audience,
      "Customer jobs: " + canvas.customerJobs,
      "Customer pains: " + canvas.customerPains,
      "Customer gains: " + canvas.customerGains,
      "Products and services: " + canvas.productsServices,
      "Pain relievers: " + canvas.painRelievers,
      "Gain creators: " + canvas.gainCreators
    ].join("\n"),
    canvas,
    guidance: "Use this to check whether your offer maps to a real customer job, pain, and desired gain.",
    reviewNotes: ["Treat this as a fit hypothesis. Validate the customer job, pain, and desired gain with customer research."]
  });

  return candidates;
}

export function generateValuePropositionDrafts(rawInputs = {}, options = {}) {
  const inputs = {
    audience: phrase(rawInputs.audience),
    customerJob: phrase(rawInputs.customerJob),
    problem: phrase(rawInputs.problem),
    product: clean(rawInputs.product),
    feature: phrase(rawInputs.feature),
    benefit: phrase(rawInputs.benefit),
    painReliever: phrase(rawInputs.painReliever),
    gainCreator: phrase(rawInputs.gainCreator),
    alternative: phrase(rawInputs.alternative),
    competitorStrength: phrase(rawInputs.competitorStrength),
    differentiator: phrase(rawInputs.differentiator),
    proof: phrase(rawInputs.proof)
  };

  const missing = ["audience", "problem", "product", "feature"].filter(key => !inputs[key]);
  if (missing.length) return { drafts: [], missing, notes: [], totalAvailable: 0 };

  const format = ALLOWED_FORMATS.has(options.format || "all") ? (options.format || "all") : "all";
  const focus = ALLOWED_FOCUS.has(options.focus || "all") ? (options.focus || "all") : "all";
  const count = Math.max(1, Math.min(8, Math.floor(Number(options.count) || 5)));
  let candidates = buildCandidates(inputs);

  if (format === "canvas") {
    const canvas = {
      customerJobs: inputs.customerJob || "Not provided yet",
      customerPains: inputs.problem || "Not provided yet",
      customerGains: inputs.benefit || "Not provided yet",
      productsServices: [inputs.product, inputs.feature].filter(Boolean).join(" — "),
      painRelievers: inputs.painReliever || "Not provided yet",
      gainCreators: inputs.gainCreator || "Not provided yet"
    };
    const text = [
      `Customer segment: ${inputs.audience}`,
      `Customer jobs: ${canvas.customerJobs}`,
      `Customer pains: ${canvas.customerPains}`,
      `Customer gains: ${canvas.customerGains}`,
      `Products and services: ${canvas.productsServices}`,
      `Pain relievers: ${canvas.painRelievers}`,
      `Gain creators: ${canvas.gainCreators}`
    ].join("\n");
    const draft = {
      id: "canvas-1", type: "canvas", label: LABELS.canvas, focus: FOCUS.canvas, text, canvas,
      guidance: "Use this to check whether your offer maps to a real customer job, pain, and desired gain.",
      reviewNotes: ["Treat this as a fit hypothesis. Validate the customer job, pain, and desired gain with customer research."]
    };
    return { drafts: [draft], missing: [], notes: [], totalAvailable: 1 };
  }

  if (format !== "all") candidates = candidates.filter(item => item.type === format);
  if (focus !== "all") candidates = candidates.filter(item => item.focus.includes(focus));

  const notes = [];
  if (format === "usp" && !inputs.differentiator) {
    addNote(notes, "Add a meaningful, customer-relevant difference and the alternative customers use. A USP should not be generated from generic product details alone.");
  }
  if (format === "proofLed" && !inputs.proof) {
    addNote(notes, "Add a customer quote, measured result, case study, or other evidence before generating proof-led copy.");
  }
  if (inputs.alternative && !inputs.differentiator) {
    addNote(notes, "You named an alternative. Add a verified, customer-relevant difference before making a comparison.");
  }
  if (!inputs.benefit) {
    addNote(notes, "Add a specific customer outcome to make the message more persuasive. Avoid promising results you cannot substantiate.");
  }
  if (!inputs.customerJob) {
    addNote(notes, "Optional improvement: describe what the customer is trying to accomplish, in their own words.");
  }
  const quantifiedBenefit = Boolean(inputs.benefit && QUANTIFIED_CLAIM_PATTERN.test(inputs.benefit));
  if (quantifiedBenefit && !inputs.proof) {
    addNote(notes, "The quantified benefit is omitted from ready-to-use drafts until you add supporting evidence.");
  } else if (quantifiedBenefit && inputs.proof) {
    addNote(notes, "Verify that your supplied evidence directly supports the quantified benefit before publishing.");
  }
  if (!candidates.length) {
    addNote(notes, "No drafts match this format and message angle. Add the required differentiation or evidence, or choose another output format.");
  }

  const unique = candidates.filter((item, index) =>
    candidates.findIndex(other => other.text.toLowerCase() === item.text.toLowerCase()) === index
  );
  const offset = Math.max(0, Math.floor(Number(options.offset) || 0));
  const drafts = unique.slice(offset, offset + count);

  return {
    drafts: drafts.map(draft => ({
      ...draft,
      reviewNotes: [
        ...(draft.reviewNotes || []),
        ...(quantifiedBenefit
          ? [inputs.proof
            ? "Verify that the supplied evidence supports the exact quantified benefit."
            : "The quantified benefit was omitted because no supporting evidence was supplied."]
          : [])
      ]
    })),
    missing: [],
    notes,
    totalAvailable: unique.length,
    nextOffset: Math.min(offset + drafts.length, unique.length)
  };
}
