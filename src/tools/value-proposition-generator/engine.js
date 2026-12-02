const FORMULAS = {
  proposition: [
    ({ audience, problem, product, feature, benefit }) =>
      `For ${audience} dealing with ${problem}, ${product} uses ${feature}${benefit ? ` with a focus on ${benefit}` : " to address that need"}.`,
    ({ audience, problem, product, feature, benefit }) =>
      `${product} helps ${audience} address ${problem} with ${feature}${benefit ? `, supporting ${benefit}` : ""}.`,
    ({ audience, problem, product, feature }) =>
      `A practical option for ${audience} facing ${problem}: ${product} brings ${feature} to the workflow.`,
    ({ audience, problem, product, feature, benefit }) =>
      `For ${audience}, ${product} brings ${feature} to the problem of ${problem}${benefit ? `, with a focus on ${benefit}` : ""}.`,
    ({ audience, problem, product, feature }) =>
      `A focused way for ${audience} to address ${problem}: ${product} and ${feature}.`
  ],
  usp: [
    ({ audience, problem, product, feature, differentiator, alternative }) =>
      alternative && differentiator
        ? `Compared with ${alternative}, ${product} is designed for ${audience} with ${differentiator}.`
        : differentiator
          ? `${product} gives ${audience} a distinct approach through ${differentiator}.`
          : `${product} is designed for ${audience} dealing with ${problem} and looking for ${feature}.`,
    ({ audience, problem, product, feature, differentiator, alternative, competitorStrength }) =>
      alternative && differentiator
        ? competitorStrength
          ? `Compared with ${alternative}, which ${competitorStrength}, ${product} offers ${differentiator} for ${audience}.`
          : `For ${audience} choosing between ${alternative} and other options, ${product} offers ${differentiator}.`
        : `${audience} can use ${product} for ${feature}, focused on ${problem}.`,
    ({ audience, problem, product, feature, differentiator, alternative }) =>
      alternative && differentiator
        ? `For ${audience}, ${product} offers ${differentiator} as an alternative to ${alternative}.`
        : differentiator
          ? `The difference for ${audience}: ${product} combines ${feature} with ${differentiator}.`
          : `${product}: ${feature} for ${audience} dealing with ${problem}.`,
    ({ audience, problem, product, differentiator, alternative }) =>
      alternative && differentiator
        ? `For ${audience} comparing ${alternative}, ${product} focuses on ${differentiator}.`
        : `${product} gives ${audience} a focused way to address ${problem}.`,
    ({ audience, problem, product, feature, differentiator }) =>
      differentiator
        ? `A different approach for ${audience}: ${product} combines ${feature} and ${differentiator}.`
        : `${product} brings ${feature} to ${audience} dealing with ${problem}.`
  ],
  headline: [
    ({ audience, product, benefit, feature }) => benefit ? `For ${audience}: ${benefit}, with ${product}.` : `${audience}: ${feature}, built around your needs.`,
    ({ audience, product, problem }) => `${product} for ${audience}: a clearer way to approach ${problem}.`,
    ({ audience, product, feature }) => `For ${audience}, make more of ${feature} with ${product}.`,
    ({ audience, product, problem }) => `A clearer way for ${audience} to approach ${problem} — meet ${product}.`,
    ({ audience, product, benefit }) => `${audience}: ${product} for ${benefit || "a more focused workflow"}.`
  ],
  elevator: [
    ({ audience, problem, product, feature, benefit }) =>
      `We built ${product} for ${audience} who face ${problem}. It uses ${feature}${benefit ? ` with a focus on ${benefit}` : ""}.`,
    ({ audience, product, feature, problem }) =>
      `${product} helps ${audience} address ${problem} by bringing ${feature} into their workflow.`,
    ({ audience, product, feature, benefit }) =>
      `If you are ${audience}, ${product} gives you ${feature}${benefit ? ` to support ${benefit}` : ""}.`,
    ({ audience, problem, product, feature, differentiator }) =>
      `${product} is for ${audience} working through ${problem}. It brings ${feature}${differentiator ? ` and ${differentiator}` : ""} into one offer.`,
    ({ audience, product, benefit, proof }) =>
      `We help ${audience} with ${product}${benefit ? `, focused on ${benefit}` : ""}. The next step is to check whether that message matches what customers value.`
  ],
  beforeAfter: [
    ({ audience, problem, product, feature, benefit }) =>
      `Before: ${problem}. With ${product}, ${audience} can use ${feature}${benefit ? ` to work toward ${benefit}` : ""}.`,
    ({ audience, problem, product, feature }) =>
      `From ${problem} to a more structured approach: ${product} gives ${audience} ${feature}.`,
    ({ audience, problem, product, feature, benefit }) =>
      `${audience} dealing with ${problem} can turn to ${product} for ${feature}${benefit ? `, with ${benefit} as the intended outcome` : ""}.`,
    ({ audience, problem, product, feature, benefit }) =>
      `Current state: ${problem}. Next step: ${audience} use ${product} and ${feature}${benefit ? ` to work toward ${benefit}` : ""}.`,
    ({ audience, problem, product, feature }) =>
      `Instead of relying on the current approach to ${problem}, ${audience} can consider ${product} and ${feature}.`
  ],
  proofLed: [
    ({ audience, product, feature, proof }) =>
      `${product} supports ${audience} with ${feature}. Evidence: ${proof}.`,
    ({ audience, product, benefit, proof }) =>
      `For ${audience}, ${product} is built around ${benefit || "a defined customer need"}—supported by ${proof}.`,
    ({ product, differentiator, proof }) =>
      `${product}${differentiator ? ` is differentiated by ${differentiator}` : " is shaped around a specific customer need"}; supporting evidence: ${proof}.`,
    ({ audience, product, alternative, differentiator, proof }) =>
      `For ${audience}, ${product}${alternative && differentiator ? ` differs from ${alternative} through ${differentiator}` : ""}. Evidence to review: ${proof}.`,
    ({ audience, product, benefit, proof }) =>
      `${product} aims to support ${audience}${benefit ? ` with ${benefit}` : ""}; supporting proof supplied: ${proof}.`
  ]
};

const LABELS = {
  proposition: "Value proposition",
  usp: "USP / differentiation",
  canvas: "Customer fit / value canvas",
  headline: "Website headline",
  elevator: "Elevator pitch",
  beforeAfter: "Before & after",
  proofLed: "Proof-led message"
};

const FOCUS = {
  proposition: ["problem", "feature", "benefit"],
  usp: ["differentiation"],
  canvas: ["problem", "feature", "benefit"],
  headline: ["problem", "feature", "benefit"],
  elevator: ["problem", "feature", "benefit"],
  beforeAfter: ["problem"],
  proofLed: ["differentiation"]
};

function clean(value) {
  return String(value ?? "").trim().replace(/\s+/g, " ");
}

export function generateValuePropositionDrafts(rawInputs = {}, options = {}) {
  rawInputs = rawInputs && typeof rawInputs === "object" ? rawInputs : {};
  const inputs = Object.fromEntries(
    ["audience", "customerJob", "problem", "product", "feature", "benefit", "painReliever", "gainCreator", "alternative", "competitorStrength", "differentiator", "proof"]
      .map(key => [key, clean(rawInputs[key])])
  );

  const missing = ["audience", "problem", "product", "feature"].filter(key => !inputs[key]);
  if (missing.length) return { drafts: [], missing, notes: [] };

  const format = options.format || "all";
  const focus = options.focus || "all";
  const count = Math.max(1, Math.min(8, Number(options.count) || 5));
  const formats = format === "all" ? [...Object.keys(FORMULAS), "canvas"] : [format];
  const candidates = [];

  for (const type of formats) {
    if (!FOCUS[type]) continue;
    if (focus !== "all" && !FOCUS[type].includes(focus) && format === "all") continue;
    if (type === "proofLed" && !inputs.proof) continue;
    if (type === "usp" && !inputs.differentiator) continue;

    if (type === "canvas") {
      const canvas = {
        customerJobs: inputs.customerJob || "Not provided yet",
        customerPains: inputs.problem || "Not provided yet",
        customerGains: inputs.benefit || "Not provided yet",
        productsServices: [inputs.product, inputs.feature].filter(Boolean).join(" — ") || "Not provided yet",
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
      candidates.push({
        id: "canvas-1",
        type: "canvas",
        label: LABELS.canvas,
        focus: FOCUS.canvas,
        text,
        canvas,
        reviewNotes: ["Treat this as a fit hypothesis. Validate the customer job, pain, and desired gain with real customer evidence."]
      });
      continue;
    }

    const formulas = FORMULAS[type];
    if (!formulas) continue;
    formulas.forEach((build, index) => {
      const text = build(inputs).replace(/\s+/g, " ").trim();
      if (text && !candidates.some(item => item.text.toLowerCase() === text.toLowerCase())) {
        candidates.push({
          id: `${type}-${index + 1}`,
          type,
          label: LABELS[type],
          focus: FOCUS[type],
          text,
          reviewNotes: [
            ...(type === "usp" && inputs.alternative && inputs.differentiator
              ? ["Verify the comparison against the alternative's current offer before publishing."]
              : []),
            ...(type === "proofLed"
              ? ["Confirm the supplied evidence is current, representative, and supports the exact claim."]
              : []),
            ...(type === "canvas"
              ? ["Treat this as a fit hypothesis. Validate the customer job, pain, and desired gain with real customer evidence."]
              : []),
            ...(!inputs.benefit ? ["Add a specific customer outcome if you can substantiate one."] : []),
            ...(!inputs.differentiator && type === "usp"
              ? ["Add a meaningful, customer-relevant difference to make this a stronger USP."]
              : [])
          ]
        });
      }
    });
  }

  // Interleave formats so the first batch explores different messaging angles
  // instead of showing several near-identical outputs from one format first.
  const interleaved = [];
  const maxVariants = Math.max(0, ...formats.map(type =>
    candidates.filter(item => item.type === type).length
  ));
  for (let variantIndex = 0; variantIndex < maxVariants; variantIndex++) {
    for (const type of formats) {
      const item = candidates.filter(candidate => candidate.type === type)[variantIndex];
      if (item) interleaved.push(item);
    }
  }

  // Deterministic rotation: "more variations" can request the next batch without
  // repeating a draft from the previous batch until the available set is exhausted.
  const offset = Math.max(0, Number(options.offset) || 0) % Math.max(interleaved.length, 1);
  const rotated = interleaved.slice(offset).concat(interleaved.slice(0, offset));
  const drafts = rotated.slice(0, count);

  const notes = [];
  if (format !== "all" && focus !== "all" && FOCUS[format] && !FOCUS[format].includes(focus)) {
    notes.push(`The ${focus} angle is not supported by the selected ${LABELS[format] || format} format; generated its closest available structure instead.`);
  }
  if (!inputs.differentiator) notes.push("Add a meaningful, customer-relevant difference to generate USP-specific drafts.");
  if (inputs.alternative && !inputs.differentiator) notes.push("You named an alternative; add your verified difference before making a comparison.");
  if (inputs.differentiator && !inputs.alternative) notes.push("Add the main alternative customers use for a more specific comparison.");
  if (!inputs.proof) notes.push("Add a customer quote, measured result, case study, or other evidence for proof-led messaging.");

  return { drafts, missing: [], notes, totalAvailable: candidates.length };
}
