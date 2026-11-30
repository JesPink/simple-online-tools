const FORMULAS = {
  proposition: [
    ({ audience, problem, product, feature, benefit }) =>
      `For ${audience} dealing with ${problem}, ${product} uses ${feature}${benefit ? ` with a focus on ${benefit}` : " to address that need"}.`,
    ({ audience, problem, product, feature, benefit }) =>
      `${product} helps ${audience} address ${problem} with ${feature}${benefit ? `, supporting ${benefit}` : ""}.`,
    ({ audience, problem, product, feature }) =>
      `A practical option for ${audience} facing ${problem}: ${product} brings ${feature} to the workflow.`
  ],
  canvas: [
    ({ audience, customerJob, problem, product, feature, benefit, painReliever, gainCreator }) =>
      `For ${audience}: customer job — ${customerJob || problem}; customer pain — ${problem}; offer — ${product}; pain reliever — ${painReliever || feature}; desired gain — ${benefit || "a more useful outcome"}; gain creator — ${gainCreator || feature}.`,
    ({ audience, customerJob, problem, product, feature, benefit, painReliever, gainCreator }) =>
      `Customer-fit hypothesis: ${audience} want to ${customerJob || `address ${problem}`}; they struggle with ${problem}; ${product} uses ${painReliever || feature} to reduce that friction and ${gainCreator || feature} to support ${benefit || "their desired outcome"}.`,
    ({ audience, problem, product, feature, benefit, painReliever, gainCreator }) =>
      `Offer-to-need match for ${audience}: ${product} offers ${feature}; pain addressed: ${painReliever || problem}; gain supported: ${gainCreator || benefit || feature}.`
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
          : `${product}: ${feature} for ${audience} dealing with ${problem}.`
  ],
  headline: [
    ({ audience, product, benefit, feature }) => benefit ? `For ${audience}: ${benefit}, with ${product}.` : `${audience}: ${feature}, built around your needs.`,
    ({ audience, product, problem }) => `${product} for ${audience}: a clearer way to approach ${problem}.`,
    ({ audience, product, feature }) => `For ${audience}, make more of ${feature} with ${product}.`
  ],
  elevator: [
    ({ audience, problem, product, feature, benefit }) =>
      `We built ${product} for ${audience} who face ${problem}. It uses ${feature}${benefit ? ` with a focus on ${benefit}` : ""}.`,
    ({ audience, product, feature, problem }) =>
      `${product} helps ${audience} address ${problem} by bringing ${feature} into their workflow.`,
    ({ audience, product, feature, benefit }) =>
      `If you are ${audience}, ${product} gives you ${feature}${benefit ? ` to support ${benefit}` : ""}.`
  ],
  beforeAfter: [
    ({ audience, problem, product, feature, benefit }) =>
      `Before: ${problem}. With ${product}, ${audience} can use ${feature}${benefit ? ` to work toward ${benefit}` : ""}.`,
    ({ audience, problem, product, feature }) =>
      `From ${problem} to a more structured approach: ${product} gives ${audience} ${feature}.`,
    ({ audience, problem, product, feature, benefit }) =>
      `${audience} dealing with ${problem} can turn to ${product} for ${feature}${benefit ? `, with ${benefit} as the intended outcome` : ""}.`
  ],
  proofLed: [
    ({ audience, product, feature, proof }) =>
      `${product} supports ${audience} with ${feature}. Evidence: ${proof}.`,
    ({ audience, product, benefit, proof }) =>
      `For ${audience}, ${product} is built around ${benefit || "a defined customer need"}—supported by ${proof}.`,
    ({ product, differentiator, proof }) =>
      `${product}${differentiator ? ` is differentiated by ${differentiator}` : " is shaped around a specific customer need"}; supporting evidence: ${proof}.`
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
  headline: ["benefit"],
  elevator: ["problem", "feature", "benefit"],
  beforeAfter: ["problem"],
  proofLed: ["differentiation"]
};

function clean(value) {
  return String(value ?? "").trim().replace(/\\s+/g, " ");
}

export function generateValuePropositionDrafts(rawInputs, options = {}) {
  const inputs = Object.fromEntries(
    ["audience", "customerJob", "problem", "product", "feature", "benefit", "painReliever", "gainCreator", "alternative", "competitorStrength", "differentiator", "proof"]
      .map(key => [key, clean(rawInputs[key])])
  );

  const missing = ["audience", "problem", "product", "feature"].filter(key => !inputs[key]);
  if (missing.length) return { drafts: [], missing, notes: [] };

  const format = options.format || "all";
  const focus = options.focus || "all";
  const count = Math.max(1, Math.min(8, Number(options.count) || 5));
  const formats = format === "all" ? Object.keys(FORMULAS) : [format];
  const candidates = [];

  for (const type of formats) {
    const formulas = FORMULAS[type];
    if (!formulas) continue;
    if (focus !== "all" && !FOCUS[type].includes(focus)) continue;
    if (type === "proofLed" && !inputs.proof) continue;
    formulas.forEach((build, index) => {
      const text = build(inputs).replace(/\\s+/g, " ").trim();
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
  if (!inputs.differentiator) notes.push("Add a specific difference customers care about to strengthen USP drafts.");
  if (inputs.alternative && !inputs.differentiator) notes.push("You named an alternative; add your verified difference before making a comparison.");
  if (inputs.differentiator && !inputs.alternative) notes.push("Add the main alternative customers use for a more specific comparison.");
  if (!inputs.proof) notes.push("Add a customer quote, measured result, case study, or other evidence for proof-led messaging.");

  return { drafts, missing: [], notes, totalAvailable: candidates.length };
}
