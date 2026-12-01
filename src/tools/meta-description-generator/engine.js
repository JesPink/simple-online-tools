const STOP_WORDS = new Set("a an and are as at be by for from how in into is it of on or that the their this to with your you".split(" "));
const MAX_DESCRIPTION_LENGTH = 160;

const MEASUREMENT_UNITS = new Map([
  ["l","volume"], ["liter","volume"], ["liters","volume"], ["litre","volume"], ["litres","volume"], ["ml","volume"], ["w","power"], ["watt","power"], ["watts","power"], ["kw","power-kw"],
  ["kg","mass-kg"], ["g","mass-g"], ["cm","length-cm"], ["mm","length-mm"], ["%","percent"],
  ["°c","temperature-c"], ["c","temperature-c"], ["°f","temperature-f"], ["f","temperature-f"],
  ["year","time-years"], ["years","time-years"], ["yr","time-years"]
]);

export function findNumericConflicts(title = "", summary = "") {
  const pattern = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:[.,]\d+)?)[-\s]*(%|°\s?[cf]|lit(?:er|re)s?|ml|l|kw|w|watts?|kg|g|cm|mm|years?|yr)\b/giu;
  const extract = value => Array.from(String(value ?? "").matchAll(pattern), match => {
    const rawUnit = match[2].toLocaleLowerCase().replace(/\s+/g, "");
    return {
      value: Number(/,\d{3}(?:\.|$)/.test(match[1]) ? match[1].replace(/,/g, "") : match[1].replace(",", ".")) *
        ({ ml: 0.001, kw: 1000, kg: 1000, cm: 10 }[rawUnit] || 1),
      unit: MEASUREMENT_UNITS.get(rawUnit) || rawUnit,
      source: match[0]
    };
  });
  const titleFacts = extract(title);
  const summaryFacts = extract(summary);
  const conflicts = [];
  for (const titleFact of titleFacts) {
    for (const summaryFact of summaryFacts) {
      if (titleFact.unit === summaryFact.unit && titleFact.value !== summaryFact.value) {
        const key = titleFact.unit + ":" + titleFact.value + ":" + summaryFact.value;
        if (!conflicts.some(item => item.key === key)) {
          conflicts.push({ key, titleValue: titleFact.source, summaryValue: summaryFact.source });
        }
      }
    }
  }
  return conflicts.map(item => "Conflicting numeric details: the page title says “" + item.titleValue +
    "” but the summary says “" + item.summaryValue + "”. Verify the correct value before publishing.");
}


export function tidyText(value) {
  return String(value ?? "")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,!?:;])/g, "$1")
    .trim();
}

export function countCharacters(value) {
  return Array.from(String(value ?? "")).length;
}

function words(value) {
  return (tidyText(value).toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    .map(word => {
      if (word.length > 6 && word.endsWith("ing")) return word.slice(0, -3);
      if (word.length > 4 && word.endsWith("s")) return word.slice(0, -1);
      if (word.length > 5 && word.endsWith("ed")) return word.slice(0, -2);
      return word;
    })
    .filter(word => word.length > 1 && !STOP_WORDS.has(word));
}

function overlapRatio(left, right) {
  const a = new Set(words(left));
  const b = new Set(words(right));
  if (!a.size || !b.size) return 0;
  let common = 0;
  for (const word of a) if (b.has(word)) common += 1;
  return common / Math.min(a.size, b.size);
}

function splitSentences(value) {
  const source = tidyText(value);
  if (!source) return [];
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "sentence" });
    const parts = Array.from(segmenter.segment(source), item => tidyText(item.segment)).filter(Boolean);
    if (parts.length > 1) return parts;
  }
  return source.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(tidyText).filter(Boolean) || [source];
}

function trimAtWord(value, limit = MAX_DESCRIPTION_LENGTH) {
  const text = tidyText(value);
  if (countCharacters(text) <= limit) return text;
  const slice = Array.from(text).slice(0, limit - 1).join("");
  const boundary = slice.lastIndexOf(" ");
  const safe = boundary >= Math.floor(limit * 0.65) ? slice.slice(0, boundary) : slice;
  return safe.replace(/[\s,;:—-]+$/g, "") + "…";
}

function cleanLead(value) {
  const cleaned = tidyText(value)
    .replace(/^(?:in this (?:article|guide|post|page)|this (?:\w+\s+)?(?:article|guide|post|page) (?:explains|covers|shows|discusses)(?: how to)?|it (?:also )?(?:explains|covers|compares|shows|discusses|includes|describes|outlines|details|provides)\s+|(?:explains|covers|describes|outlines|details|includes|provides|shows|introduces)\s+|learn about)\s*/i, "")
    .replace(/^(?:the page|this page)\s+(?:is about|covers|explains)\s+/i, "")
    .replace(/^a guide (?:to|with)\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.replace(/^([a-z])/, character => character.toLocaleUpperCase());
}

function sentenceScore(sentence, title, keyword, index) {
  const query = [title, keyword].filter(Boolean).join(" ");
  const relevance = overlapRatio(sentence, query);
  const detailWords = words(sentence).length;
  const usefulLength = Math.min(countCharacters(sentence), 150) / 150;
  const penalty = /^(?:welcome|introduction|in this article|in this post)\b/i.test(sentence) ? 0.35 : 0;
  return relevance * 5 + Math.min(detailWords, 18) * 0.08 + usefulLength * 0.4 - penalty - index * 0.015;
}

function buildCandidate(sentences, title, keyword, excluded = []) {
  const available = sentences
    .map((text, index) => ({ text: cleanLead(text), index, score: sentenceScore(text, title, keyword, index) }))
    .filter(item => item.text && !excluded.some(previous => overlapRatio(previous, item.text) > 0.88))
    .sort((a, b) => b.score - a.score);
  if (!available.length) return "";
  let result = available[0].text;
  if (title && overlapRatio(title, result) < 0.55) {
    const contextual = tidyText(title) + ": " + result;
    if (countCharacters(contextual) <= MAX_DESCRIPTION_LENGTH) result = contextual;
  }
  return trimAtWord(result);
}

function uniqueDrafts(candidates) {
  const drafts = [];
  for (const candidate of candidates) {
    const text = trimAtWord(candidate);
    if (!text || drafts.some(item => overlapRatio(item.text, text) > 0.92)) continue;
    drafts.push({ text, characters: countCharacters(text) });
  }
  return drafts.slice(0, 3);
}

export function generateMetaDescriptionDrafts({ title = "", summary = "", keyword = "" } = {}) {
  const cleanTitle = tidyText(title);
  const cleanSummary = tidyText(summary);
  const cleanKeyword = tidyText(keyword);
  if (!cleanSummary || words(cleanSummary).length < 5) {
    return {
      ok: false,
      error: "Add a page summary with at least a few concrete details. A title or keyword alone is not enough to create an accurate description."
    };
  }

  const sentences = splitSentences(cleanSummary);
  const primary = buildCandidate(sentences, cleanTitle, cleanKeyword);
  const secondary = buildCandidate(sentences, cleanTitle, cleanKeyword, primary ? [primary] : []);
  const tertiary = buildCandidate([...sentences].reverse(), cleanTitle, cleanKeyword, [primary, secondary].filter(Boolean));
  const drafts = uniqueDrafts([primary, secondary, tertiary]);

  if (!drafts.length) {
    return { ok: false, error: "We couldn't identify a clear, useful description. Add a more specific summary of what the page contains." };
  }

  return {
    ok: true,
    drafts,
    warnings: findNumericConflicts(cleanTitle, cleanSummary),
    note: "Suggestions are selected and shortened from facts in your summary. Review for accuracy and edit before publishing."
  };
}

export function analyzeMetadata({ title = "", description = "" } = {}) {
  const cleanTitle = tidyText(title);
  const cleanDescription = tidyText(description);
  const titleLength = countCharacters(cleanTitle);
  const descriptionLength = countCharacters(cleanDescription);
  const titleChecks = [];
  const descriptionChecks = [];

  if (!cleanTitle) titleChecks.push({ type: "warning", message: "Add a descriptive page title." });
  else if (titleLength > 60) titleChecks.push({ type: "warning", message: "This title is longer than a common 50–60 character drafting range. Review its wording and preview." });
  else if (titleLength < 25) titleChecks.push({ type: "info", message: "This title is concise. Check that it identifies the page clearly." });
  else titleChecks.push({ type: "success", message: "The title is within a common drafting range." });

  if (!cleanDescription) descriptionChecks.push({ type: "warning", message: "Add a meta description for this page." });
  else if (descriptionLength > MAX_DESCRIPTION_LENGTH) descriptionChecks.push({ type: "warning", message: "This description is longer than a common 140–160 character drafting range. Search snippets may be shortened." });
  else if (descriptionLength < 70) descriptionChecks.push({ type: "info", message: "This description is short. Consider adding a useful page-specific detail if one is missing." });
  else descriptionChecks.push({ type: "success", message: "The description is within a common drafting range." });

  if (cleanTitle && cleanDescription && overlapRatio(cleanTitle, cleanDescription) > 0.65) {
    descriptionChecks.push({ type: "warning", message: "The title and description repeat most of the same wording. Use the description to add a distinct page detail." });
  }
  return {
    title: { text: cleanTitle, characters: titleLength, checks: titleChecks },
    description: { text: cleanDescription, characters: descriptionLength, checks: descriptionChecks },
    complete: Boolean(cleanTitle && cleanDescription)
  };
}

export function escapeAttribute(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

export function generateMetaTitleDrafts({ title = "", keyword = "", brand = "" } = {}) {
  const cleanTitle = tidyText(title);
  const cleanKeyword = tidyText(keyword);
  const cleanBrand = tidyText(brand);
  if (!cleanTitle) return { ok: false, drafts: [] };

  const candidates = [cleanTitle];
  if (cleanKeyword && overlapRatio(cleanTitle, cleanKeyword) < 0.3) {
    candidates.push(cleanKeyword + " | " + cleanTitle);
  }
  if (cleanBrand && overlapRatio(cleanTitle, cleanBrand) < 0.55) {
    candidates.push(cleanTitle + " | " + cleanBrand);
  }
  const drafts = [];
  for (const candidate of candidates) {
    const text = tidyText(candidate);
    if (text && !drafts.some(item => item.text.toLocaleLowerCase() === text.toLocaleLowerCase())) {
      drafts.push({ text, characters: countCharacters(text) });
    }
  }
  return { ok: true, drafts: drafts.slice(0, 3) };
}
