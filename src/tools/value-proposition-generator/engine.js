const FORMULAS = {
  proposition: [
    ({ audience, problem, product, feature, benefit }) =>
      benefit
        ? `For ${audience}, ${product} offers ${feature}. The intended outcome is ${benefit}.`
        : `For ${audience}, ${product} offers ${feature}. It is designed to address the challenge of ${problem}.`,
    ({ audience, problem, product, feature }) =>
      `${product} helps ${audience} address the challenge of ${problem} with ${feature}.`,
    ({ audience, product, feature, benefit }) =>
      `For ${audience}, ${product} provides ${feature}${benefit ? `. The intended outcome is ${benefit}` : ""}.`,
    ({ audience, product, feature }) =>
      `A focused offer for ${audience}: ${product} provides ${feature}.`,
    ({ audience, problem, product, feature }) =>
      `${product} gives ${audience} a way to address the challenge of ${problem} using ${feature}.`
  ],
  usp: [
    ({ audience, product, differentiator, alternative }) =>
      `Compared with ${alternative}, ${product} offers ${differentiator} for ${audience}.`,
    ({ audience, product, differentiator, alternative, competitorStrength }) =>
      competitorStrength
        ? `The alternative, ${alternative}, may offer ${competitorStrength}; ${product} focuses on ${differentiator} for ${audience}.`
        : `For ${audience} comparing ${alternative}, ${product} focuses on ${differentiator}.`,
    ({ audience, product, differentiator, alternative }) =>
      `For ${audience}, ${product} centers on ${differentiator} instead of ${alternative}.`,
    ({ audience, product, differentiator, alternative }) =>
      `For ${audience} comparing ${alternative}, a meaningful difference is that ${product} offers ${differentiator}.`,
    ({ audience, product, differentiator, alternative }) =>
      `Compared with ${alternative}, ${product} focuses on ${differentiator} for ${audience}.`
  ],
  headline: [
    ({ audience, problem, product, feature, benefit }) =>
      benefit
        ? `${product} for ${audience}: ${feature}. The goal is ${benefit}.`
        : `${product} for ${audience}: ${feature} to address the challenge of ${problem}.`,
    ({ audience, problem, product, benefit }) =>
      benefit
        ? `For ${audience}, ${product} addresses the challenge of ${problem}. The goal is ${benefit}.`
        : `For ${audience}, ${product} addresses the challenge of ${problem}.`,
    ({ audience, problem, product, feature, benefit }) =>
      benefit
        ? `${product} gives ${audience} ${feature}. Intended outcome: ${benefit}.`
        : `${product} gives ${audience} ${feature} to address the challenge of ${problem}.`,
    ({ problem, product, feature, benefit }) =>
      benefit
        ? `${product} tackles the problem of ${problem} using ${feature}. Goal: ${benefit}.`
        : `${product} tackles the problem of ${problem} using ${feature}.`,
    ({ audience, problem, product, feature, benefit }) =>
      benefit
        ? `For ${audience}: ${product} offers ${feature}. Intended outcome: ${benefit}.`
        : `For ${audience}: ${product} offers ${feature} to address the challenge of ${problem}.`
  ],
  elevator: [
    ({ audience, problem, product, feature, benefit }) =>
      benefit
        ? `${product} gives ${audience} ${feature}. The intended outcome is ${benefit}.`
        : `${product} gives ${audience} ${feature} to address the challenge of ${problem}.`,
    ({ audience, problem, product, feature }) =>
      `${product} helps ${audience} address the challenge of ${problem} through ${feature}.`,
    ({ audience, product, feature, benefit }) =>
      `For ${audience}, ${product} offers ${feature}${benefit ? `. The goal is ${benefit}` : ""}.`,
    ({ problem, product, feature }) =>
      `The challenge: ${problem}. The offer: ${product} with ${feature}.`,
    ({ audience, product, feature, benefit }) =>
      `${product} provides ${feature} for ${audience}${benefit ? `. The goal is ${benefit}` : ""}.`
  ],
  beforeAfter: [
    ({ audience, problem, product, feature }) =>
      `Before: ${problem}. With ${product}, ${audience} can use ${feature}.`,
    ({ audience, problem, product, feature }) =>
      `A more structured response to the challenge of ${problem}: ${product} provides ${feature} for ${audience}.`,
    ({ audience, problem, product, feature }) =>
      `${product} helps ${audience} work through the challenge of ${problem} using ${feature}.`,
    ({ problem, product, feature }) =>
      `From the challenge of ${problem} to a more structured workflow with ${product} and ${feature}.`,
    ({ audience, product, feature, benefit }) =>
      `For ${audience}, ${product} offers ${feature}${benefit ? ` to support ${benefit}` : ""}.`
  ],
  proofLed: [
    ({ audience, product, feature, proof }) =>
      `${product} provides ${feature} for ${audience}. Evidence supplied: ${proof}.`,
    ({ audience, product, benefit, feature, proof }) =>
      `For ${audience}, ${product} focuses on ${benefit || feature}. Evidence supplied: ${proof}.`,
    ({ product, proof }) =>
      `The evidence supplied for ${product}: ${proof}.`,
    ({ audience, product, feature, differentiator, proof }) =>
      `${product} provides ${feature}${differentiator ? ` and ${differentiator}` : ""} for ${audience}. Supporting evidence: ${proof}.`,
    ({ audience, product, feature, proof }) =>
      `${product} supports ${audience} with ${feature}; supplied evidence: ${proof}.`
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

const MAX_DRAFT_LENGTH = 220;

function clean(value) {
  return String(value ?? "").trim().replace(/\s+/g, " ").replace(/\s+([,.;!?])/g, "$1");
}

function outcomePhrase(value) {
  const text = clean(value).replace(/\s*;\s*/g, " and ");
  const match = text.match(/^(?:to\s+)?([a-z]+)(\b.*)$/i);
  if (!match) return text;
  const gerunds = {
    reduce: "reducing", save: "saving", improve: "improving", increase: "increasing",
    decrease: "decreasing", avoid: "avoiding", simplify: "simplifying", manage: "managing",
    track: "tracking", organize: "organizing", organise: "organising", automate: "automating",
    streamline: "streamlining", prevent: "preventing", eliminate: "eliminating",
    shorten: "shortening", speed: "speeding", cut: "cutting", lower: "lowering",
    raise: "raising", deliver: "delivering", create: "creating", provide: "providing",
    find: "finding", gain: "gaining", maintain: "maintaining", coordinate: "coordinating",
    plan: "planning", grow: "growing"
  };
  const gerund = gerunds[match[1].toLowerCase()];
  return gerund ? gerund + match[2] : text;
}

function scoreDraft(draft, inputs) {
  const text = draft.text.toLocaleLowerCase();
  const length = Array.from(draft.text).length;
  const lengthScore = length <= 160 ? 2 : length <= 180 ? 0.7 : -0.7;
  return lengthScore
    + (text.includes(inputs.product.toLocaleLowerCase()) ? 1.2 : 0)
    + (text.includes(inputs.audience.toLocaleLowerCase()) ? 0.8 : 0)
    + (inputs.benefit && (text.includes(inputs.benefit.toLocaleLowerCase()) || text.includes(outcomePhrase(inputs.benefit).toLocaleLowerCase())) ? 0.7 : 0)
    + (inputs.feature && text.includes(inputs.feature.toLocaleLowerCase()) ? 0.4 : 0)
    + (inputs.problem && text.includes(inputs.problem.toLocaleLowerCase()) ? 0.4 : 0)
    + (inputs.differentiator && text.includes(inputs.differentiator.toLocaleLowerCase()) ? 0.6 : 0)
    + (inputs.proof && text.includes(inputs.proof.toLocaleLowerCase()) ? 0.5 : 0);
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
    if (type === "usp" && (!inputs.alternative || !inputs.differentiator)) continue;

    if (type === "canvas") {
      const canvas = {
        customerSegment: inputs.audience,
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
      const text = build({ ...inputs, benefit: outcomePhrase(inputs.benefit) }).replace(/\s+/g, " ").trim();
      if (text && Array.from(text).length <= MAX_DRAFT_LENGTH && !candidates.some(item => item.text.toLowerCase() === text.toLowerCase())) {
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
              : []),
            ...(Array.from(text).length > 180
              ? ["This draft is long for a concise positioning statement; consider shortening the source inputs."]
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
      const item = candidates.filter(candidate => candidate.type === type).sort((a, b) => scoreDraft(b, inputs) - scoreDraft(a, inputs))[variantIndex];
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
  if (inputs.differentiator && !inputs.alternative) notes.push("Add the main alternative customers use before generating a USP comparison.");
  if (format !== "all" && !FOCUS[format]) notes.push("The selected output format is not supported. Choose a listed format.");
  if (focus !== "all" && !["problem", "feature", "benefit", "differentiation"].includes(focus)) notes.push("The selected message focus is not supported. Choose a listed focus.");
  if (!inputs.proof) notes.push("Add a customer quote, measured result, case study, or other evidence for proof-led messaging.");

  return { drafts, missing: [], notes, totalAvailable: candidates.length };
}
