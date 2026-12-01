const ACTIONS = {
  professional: "Explore",
  friendly: "Discover",
  urgent: "Find",
  informative: "Learn how to use",
  creative: "See how"
};

export function tidyText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,!?:;])/g, "$1")
    .trim();
}

export function countCharacters(value) {
  return Array.from(String(value ?? "")).length;
}

export function generateMetaDescriptionDrafts({ title = "", summary = "", keyword = "", tone = "professional" } = {}) {
  const cleanTitle = tidyText(title);
  const cleanSummary = tidyText(summary);
  const cleanKeyword = tidyText(keyword);
  if (!cleanTitle && !cleanSummary) {
    return { ok: false, error: "Enter a page title or a summary of the actual page content." };
  }
  const base = cleanSummary || cleanTitle;
  const focus = cleanKeyword || cleanTitle || cleanSummary;
  const action = ACTIONS[tone] || ACTIONS.professional;
  const candidates = [base];
  if (cleanTitle && cleanSummary) candidates.push(cleanTitle + ": " + cleanSummary);
  if (focus && focus.toLocaleLowerCase() !== base.toLocaleLowerCase()) {
    candidates.push(action + " " + focus + ". " + base);
  } else if (cleanTitle && cleanSummary) {
    candidates.push(action + " " + cleanTitle + ". " + cleanSummary);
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
  else if (descriptionLength > 160) descriptionChecks.push({ type: "warning", message: "This description is longer than a common 120–160 character drafting range. Search snippets may be shortened." });
  else if (descriptionLength < 70) descriptionChecks.push({ type: "info", message: "This description is short. Consider adding a useful page-specific detail if one is missing." });
  else descriptionChecks.push({ type: "success", message: "The description is within a common drafting range." });

  if (cleanTitle && cleanDescription && cleanTitle.toLocaleLowerCase() === cleanDescription.toLocaleLowerCase()) {
    descriptionChecks.push({ type: "warning", message: "The title and description are identical. Use the description to add useful detail." });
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
  if (cleanKeyword && !cleanTitle.toLocaleLowerCase().includes(cleanKeyword.toLocaleLowerCase())) {
    candidates.push(cleanKeyword + " | " + cleanTitle);
  }
  if (cleanBrand && !cleanTitle.toLocaleLowerCase().includes(cleanBrand.toLocaleLowerCase())) {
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
