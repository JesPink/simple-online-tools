const STOP_WORDS = new Set("a an and are as at be by for from how in into is it of on or that the their this to with your you".split(" "));
const MAX_PREFERRED_LENGTH = 160;
const MAX_EDITOR_LENGTH = 320;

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

function tokenize(value) {
  return (tidyText(value).toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    .filter(token => token.length > 1 && !STOP_WORDS.has(token));
}

function jaccard(left, right) {
  const a = new Set(tokenize(left));
  const b = new Set(tokenize(right));
  if (!a.size || !b.size) return 0;
  let common = 0;
  for (const token of a) if (b.has(token)) common += 1;
  return common / (a.size + b.size - common);
}

function overlapCoverage(text, query) {
  const source = new Set(tokenize(text));
  const terms = [...new Set(tokenize(query))];
  if (!terms.length) return 0;
  return terms.filter(term => source.has(term)).length / terms.length;
}

function splitSentences(value) {
  const source = tidyText(value);
  if (!source) return [];
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "sentence" });
    const parts = Array.from(segmenter.segment(source), item => tidyText(item.segment)).filter(Boolean);
    if (parts.length) return parts;
  }
  const protectedDecimals = source.replace(/(\d)\.(?=\d)/g, "$1\u0000");
  return protectedDecimals.match(/[^.!?]+[.!?]+|[^.!?]+$/g)
    ?.map(part => tidyText(part.replace(/\u0000/g, "."))).filter(Boolean) || [source];
}

function startsWithDependentReference(sentence) {
  return /^(?:it|they|he|she|also|additionally|furthermore|and|but|or|which|who|such as)\b/i.test(sentence);
}

function looksLikeFeatureList(sentence, title) {
  const value = tidyText(sentence);
  const titlePrefix = tidyText(title);
  if (/^\d/.test(value)) return true;
  return Boolean(titlePrefix && value.toLocaleLowerCase().startsWith(titlePrefix.toLocaleLowerCase() + ":"));
}

function isUsableSentence(sentence, title) {
  const value = tidyText(sentence);
  if (!/[.!?]$/.test(value)) return false;
  if (tokenize(value).length < 5) return false;
  if (/^(?:and|but|or|because|although|which|who|that)\b/i.test(value)) return false;
  if (/[,:;—-]$/.test(value)) return false;
  if (looksLikeFeatureList(value, title)) return false;
  return true;
}


function extractLeadClause(sentence, title) {
  const value = tidyText(sentence);
  if (countCharacters(value) <= MAX_PREFERRED_LENGTH) return null;

  const commaIndex = value.indexOf(",");
  if (commaIndex < 0) return null;

  const lead = tidyText(value.slice(0, commaIndex));
  if (countCharacters(lead) < 50 || countCharacters(lead) > MAX_PREFERRED_LENGTH) return null;
  if (/\b(?:and|or|but|for|to|with|of|in|on|at|by|from|including|such as|that|which)\s*$/i.test(lead)) return null;

  const candidate = lead.replace(/[.!?]+$/, "") + ".";
  return isUsableSentence(candidate, title) ? candidate : null;
}

function extractNumericFacts(value) {
  const pattern = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:[.,]\d+)?)[\s-]*(%|°\s?[cf]|lit(?:er|re)s?|ml|l|kw|w|watts?|kg|g|cm|mm|years?|yrs?|yr)(?=$|[^\p{L}])/giu;
  const unitDimensions = {
    l: "volume", liter: "volume", liters: "volume", litre: "volume", litres: "volume", ml: "volume",
    w: "power", watt: "power", watts: "power", kw: "power",
    kg: "mass", g: "mass", cm: "length", mm: "length",
    "%": "percent", year: "time", years: "time", yr: "time", yrs: "time"
  };
  const multipliers = { ml: 0.001, kw: 1000, kg: 1000, cm: 10 };
  return Array.from(String(value ?? "").matchAll(pattern), match => {
    const unit = match[2].toLocaleLowerCase().replace(/\s+/g, "");
    const numeric = /,\d{3}(?:\.|$)/.test(match[1])
      ? match[1].replace(/,/g, "")
      : match[1].replace(",", ".");
    return {
      value: Number(numeric) * (multipliers[unit] || 1),
      dimension: unitDimensions[unit] || unit,
      source: match[0],
      index: match.index
    };
  });
}

function isCoveredByExplicitRange(titleValue, facts, summary) {
  for (let left = 0; left < facts.length; left += 1) {
    for (let right = left + 1; right < facts.length; right += 1) {
      const first = facts[left];
      const second = facts[right];
      const segmentStart = Math.min(first.index, second.index);
      const segmentEnd = Math.max(first.index + first.source.length, second.index + second.source.length);
      const between = summary.slice(Math.max(0, segmentStart - 40), segmentEnd);
      const explicitRange = /\bfrom\b[\s\S]{0,40}\bto\b|\bbetween\b[\s\S]{0,40}\band\b|[–—]/i.test(between);
      if (!explicitRange) continue;
      const lower = Math.min(first.value, second.value);
      const upper = Math.max(first.value, second.value);
      if (titleValue >= lower && titleValue <= upper) return true;
    }
  }
  return false;
}

export function findNumericConflicts(title = "", summary = "") {
  const titleFacts = extractNumericFacts(title);
  const summaryFacts = extractNumericFacts(summary);
  const conflicts = [];
  for (const titleFact of titleFacts) {
    const sameDimension = summaryFacts.filter(fact => fact.dimension === titleFact.dimension);
    if (!sameDimension.length) continue;
    const distinctValues = [...new Set(sameDimension.map(fact => fact.value))];
    const titleValuePresent = distinctValues.includes(titleFact.value);
    if (distinctValues.length === 1 && titleValuePresent) continue;
    if (isCoveredByExplicitRange(titleFact.value, sameDimension, summary)) continue;
    const conflictingFacts = sameDimension.filter(fact => fact.value !== titleFact.value);
    if (!conflictingFacts.length) continue;
    const key = titleFact.dimension + ":" + titleFact.value;
    if (conflicts.some(item => item.key === key)) continue;
    conflicts.push({
      key,
      titleValue: titleFact.source,
      summaryValues: [...new Set(conflictingFacts.map(fact => fact.source))]
    });
  }
  return conflicts.map(item =>
    "Potential factual mismatch: the title contains “" + item.titleValue +
    "”, while the summary also contains “" + item.summaryValues.join("” and “") +
    "”. Check the source page before publishing."
  );
}

function sentenceSimilarity(left, right) {
  const a = new Set(tokenize(left));
  const b = new Set(tokenize(right));
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const token of a) if (b.has(token)) shared += 1;
  return shared / Math.sqrt(a.size * b.size);
}

function rankSentenceImportance(sentences) {
  if (sentences.length <= 1) return sentences.map(() => 1);
  const links = sentences.map((sentence, index) => sentences.map((other, otherIndex) =>
    index === otherIndex ? 0 : sentenceSimilarity(sentence, other)
  ));
  const outgoing = links.map(row => row.reduce((sum, value) => sum + value, 0));
  let ranks = sentences.map(() => 1);
  for (let iteration = 0; iteration < 18; iteration += 1) {
    ranks = sentences.map((_, target) => {
      let incoming = 0;
      for (let source = 0; source < sentences.length; source += 1) {
        if (outgoing[source] > 0) incoming += ranks[source] * links[source][target] / outgoing[source];
      }
      return 0.15 + 0.85 * incoming;
    });
  }
  const maximum = Math.max(...ranks);
  return ranks.map(rank => maximum ? rank / maximum : 0);
}

function candidateScore(text, title, keyword, sentenceCount, importance) {
  const titleRelevance = overlapCoverage(text, title);
  const keywordRelevance = overlapCoverage(text, keyword);
  const length = countCharacters(text);
  const lengthScore = length >= 70 && length <= MAX_PREFERRED_LENGTH
    ? 1
    : length < 70 ? length / 70 : Math.max(-3, 1 - (length - MAX_PREFERRED_LENGTH) / 10);
  const detailScore = Math.min(0.5, extractNumericFacts(text).length * 0.12);
  const informationDensity = Math.min(1, tokenize(text).length / 24);
  const listPenalty = looksLikeFeatureList(text, title) ? 1.5 : 0;
  const combinationPenalty = Math.max(0, sentenceCount - 1) * 0.18;
  return titleRelevance * 2.4 + keywordRelevance * 1.7 +
    importance * 1.25 + informationDensity * 0.35 +
    lengthScore * 0.65 + detailScore - listPenalty - combinationPenalty;
}

function buildSourceCandidates(sentences, title, keyword) {
  const importance = rankSentenceImportance(sentences);
  const candidates = [];

  for (let start = 0; start < sentences.length; start += 1) {
    const leadClause = extractLeadClause(sentences[start], title);
    if (leadClause) {
      candidates.push({
        text: leadClause,
        characters: countCharacters(leadClause),
        sourceSentences: [start + 1],
        score: candidateScore(leadClause, title, keyword, 1, importance[start])
      });
    }
    if (startsWithDependentReference(sentences[start])) continue;

    for (let size = 1; size <= 3 && start + size <= sentences.length; size += 1) {
      const selected = sentences.slice(start, start + size);
      const invalid = selected.some((sentence, index) =>
        !isUsableSentence(sentence, title) ||
        (index > 0 && startsWithDependentReference(sentence) && !/[.!?]$/.test(sentence))
      );
      if (invalid) break;

      const text = selected.join(" ");
      if (countCharacters(text) > MAX_EDITOR_LENGTH) break;

      const sourceIndexes = selected.map((_, offset) => start + offset);
      const averageImportance = sourceIndexes.reduce((sum, index) => sum + importance[index], 0) / sourceIndexes.length;
      candidates.push({
        text,
        characters: countCharacters(text),
        sourceSentences: sourceIndexes.map(index => index + 1),
        score: candidateScore(text, title, keyword, size, averageImportance)
      });
    }
  }

  const preferredCandidates = candidates.filter(candidate => candidate.characters >= 50 && candidate.characters <= MAX_PREFERRED_LENGTH);
  const conciseCandidates = preferredCandidates.length
    ? preferredCandidates
    : candidates.filter(candidate => candidate.characters <= MAX_PREFERRED_LENGTH);
  const rankedCandidates = (conciseCandidates.length ? conciseCandidates : candidates)
    .sort((a, b) => b.score - a.score || a.characters - b.characters);
  const unique = [];
  for (const candidate of rankedCandidates) {
    if (unique.some(existing => jaccard(existing.text, candidate.text) >= 0.76)) continue;
    unique.push(candidate);
    if (unique.length === 3) break;
  }
  return unique.map(({ score, ...draft }) => draft);
}

export function generateMetaDescriptionDrafts({ title = "", summary = "", keyword = "" } = {}) {
  const cleanTitle = tidyText(title);
  const cleanSummary = tidyText(summary);
  const cleanKeyword = tidyText(keyword);
  const warnings = findNumericConflicts(cleanTitle, cleanSummary);
  if (!cleanTitle) {
    return { ok: false, warnings, error: "Add the page title so the drafts can be ranked against the page topic." };
  }
  if (!cleanSummary || tokenize(cleanSummary).length < 5) {
    return {
      ok: false,
      warnings,
      error: "Add a short, natural-language summary of what the page contains. A title, keyword, or list of isolated terms is not enough."
    };
  }

  const sentences = splitSentences(cleanSummary);
  const usableSentences = sentences.filter(sentence => isUsableSentence(sentence, cleanTitle));
  if (!usableSentences.length) {
    return {
      ok: false,
      warnings,
      error: "The summary looks like a fragment or feature list. Rewrite it as one or more complete sentences describing what visitors will find. The tool will not invent missing wording or cut fragments into fake sentences."
    };
  }

  const drafts = buildSourceCandidates(sentences, cleanTitle, cleanKeyword);
  if (!drafts.length || drafts.every(draft => draft.characters > MAX_PREFERRED_LENGTH)) {
    const overlong = usableSentences.some(sentence => countCharacters(sentence) > MAX_PREFERRED_LENGTH);
    return {
      ok: false,
      warnings,
      error: overlong
        ? "The summary has no concise, complete sentence or safe lead clause. Rewrite it into shorter complete sentences and generate again; the tool will not cut wording mid-clause."
        : "We could not find a complete, distinct sentence to use. Add a clearer page summary and try again."
    };
  }

  const keywordMissing = cleanKeyword && overlapCoverage(cleanSummary, cleanKeyword) < 0.34;
  return {
    ok: true,
    drafts,
    warnings,
    note: "Drafts use complete source sentences or concise lead clauses from your summary. No claims are added or cut off mid-clause. " +
      (drafts.length === 1 ? "Your summary supports one distinct draft." : "Compare the source-based options and edit before publishing.") +
      (keywordMissing ? " The target phrase is not clearly represented in the summary; include it only if it accurately describes the page." : "")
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
  else if (descriptionLength > MAX_PREFERRED_LENGTH) descriptionChecks.push({ type: "warning", message: "This description is longer than a common 140–160 character drafting range. Search snippets may be shortened." });
  else if (descriptionLength < 70) descriptionChecks.push({ type: "info", message: "This description is short. Consider adding a useful page-specific detail if one is missing." });
  else descriptionChecks.push({ type: "success", message: "The description is within a common drafting range." });

  if (cleanTitle && cleanDescription && jaccard(cleanTitle, cleanDescription) > 0.55) {
    descriptionChecks.push({ type: "warning", message: "The title and description repeat much of the same wording. Use the description to add a distinct page detail." });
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
  const cleanBrand = tidyText(brand);
  if (!cleanTitle) return { ok: false, drafts: [] };
  const drafts = [{ text: cleanTitle, characters: countCharacters(cleanTitle) }];
  if (cleanBrand && !tokenize(cleanTitle).some(token => tokenize(cleanBrand).includes(token))) {
    const branded = cleanTitle + " | " + cleanBrand;
    if (countCharacters(branded) <= 100) drafts.push({ text: branded, characters: countCharacters(branded) });
  }
  return { ok: true, drafts };
}
