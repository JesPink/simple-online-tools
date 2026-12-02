import { generateMetaDescriptionDrafts, generateMetaTitleDrafts, analyzeMetadata, countCharacters, escapeAttribute, tidyText } from "./engine.js";

let activeController = null;
let activeTimers = new Set();

export function render() {
  return `
    <div class="meta-description-generator-tool">
      <div class="tool-container">
        <div class="tool-interface">
          <main class="tool-main">
            <div class="meta-tool-heading">
              <h2>Meta Description Generator & Checker</h2>
              <p>Create search snippet drafts, check page titles and meta descriptions, and preview how the details work together.</p>
            </div>
            <div class="meta-mode-tabs" role="tablist" aria-label="Meta tag tools">
              <button class="btn btn-primary meta-mode-tab" id="generator-tab" type="button" role="tab" aria-selected="true" aria-controls="generator-panel">Generate description</button>
              <button class="btn btn-secondary meta-mode-tab" id="checker-tab" type="button" role="tab" aria-selected="false" aria-controls="checker-panel">Check title & description</button>
            </div>

            <section class="meta-mode-panel" id="generator-panel" role="tabpanel" aria-labelledby="generator-tab">
              <div class="form-section">
                <div class="section-title">Write a page-specific meta description</div>
                <div class="form-group">
                  <label for="page-title">Page title</label>
                  <input type="text" id="page-title" maxlength="180" required placeholder="e.g. Beginner's Guide to Indoor Herb Gardening" aria-describedby="page-title-help" />
                  <small id="page-title-help" class="form-help">Use the title that identifies this page. It also appears in the search preview.</small>
                </div>
                <div class="form-group">
                  <label for="content-summary">What is actually on this page?</label>
                  <textarea id="content-summary" rows="4" maxlength="5000" placeholder="Summarize the page's main information, product, service, or task in a few sentences..." aria-describedby="content-summary-help"></textarea>
                  <small id="content-summary-help" class="form-help">Add a few complete sentences about what visitors will find. Include useful details and examples, but avoid isolated fragments or raw specification lists. The tool ranks complete source sentences and can use a concise, complete lead clause when a sentence is too long. It does not add facts or cut wording mid-clause.</small>
                </div>
                <div class="form-group">
                  <label for="target-keyword">Target search phrase <span class="optional-label">(optional)</span></label>
                  <input type="text" id="target-keyword" maxlength="120" placeholder="e.g. indoor herb gardening" />
                  <small class="form-help">Used to prioritize relevant sentences. It is never forced into the description.</small>
                </div>
                <div class="form-group">
                  <label for="brand-name">Website or brand name <span class="optional-label">(optional)</span></label>
                  <input type="text" id="brand-name" maxlength="80" placeholder="e.g. Green Thumb Studio" />
                  <small class="form-help">Used only to suggest a branded SEO title option.</small>
                </div>
                 <div class="form-actions">
                  <button class="btn btn-primary" id="generate-btn" type="button">Find best-match drafts</button>
                  <button class="btn btn-secondary" id="clear-btn" type="button">Clear generator</button>
                </div>
              </div>
              <div class="meta-output-section">
                <div class="section-title">SEO title tag drafts</div>
                <div id="title-drafts" class="title-drafts" aria-live="polite">
                  <p class="preview-placeholder">Enter a page title to see SEO title options.</p>
                </div>
                <div class="section-title">Meta description drafts</div>
                <div id="meta-preview" class="meta-preview" aria-live="polite">
                  <div class="preview-placeholder">Your description drafts and search preview will appear here.</div>
                </div>
                <div class="form-group selected-description-editor">
                  <label for="selected-description-editor">Edit selected meta description</label>
                  <textarea id="selected-description-editor" rows="4" maxlength="320" disabled placeholder="Generate a draft, then edit it here before copying or publishing."></textarea>
                  <small class="form-help">Edits update the character count, preview, and copied meta tag immediately. Check every claim against the page.</small>
                </div>
                <div class="character-info" id="generator-character-info">
                  <strong><span id="char-count">0</span> characters</strong>
                  <span id="length-status" class="length-status">No draft yet</span>
                </div>
                <div class="result-actions">
                  <button class="btn btn-primary" id="copy-btn" type="button" disabled>Copy selected description</button>
                  <button class="btn btn-secondary" id="copy-tags-btn" type="button" disabled>Copy meta tag HTML</button>
                </div>
              </div>
            </section>

            <section class="meta-mode-panel" id="checker-panel" role="tabpanel" aria-labelledby="checker-tab" hidden>
              <div class="form-section">
                <div class="section-title">Check an existing page's metadata</div>
                <div class="form-group">
                  <label for="check-title">SEO title / title tag</label>
                  <input type="text" id="check-title" maxlength="300" placeholder="Paste the page's title tag..." />
                  <small class="form-help">Checks character count and gives editorial guidance, not a guaranteed Google display limit.</small>
                </div>
                <div class="form-group">
                  <label for="check-description">Meta description</label>
                  <textarea id="check-description" rows="4" maxlength="1200" placeholder="Paste the page's meta description..."></textarea>
                  <small class="form-help">Review length, completeness, and whether the description adds detail beyond the title.</small>
                </div>
                <div class="form-group">
                  <label for="check-url">Display URL <span class="optional-label">(optional, preview only)</span></label>
                  <input type="text" id="check-url" maxlength="300" placeholder="example.com/guides/indoor-herbs" />
                </div>
                <div class="meta-check-results" id="check-results" aria-live="polite">
                  <p class="preview-placeholder">Enter a title and description to see the checks.</p>
                </div>
                <div class="form-actions">
                  <button class="btn btn-secondary" id="copy-checked-tags-btn" type="button" disabled>Copy checked meta tag HTML</button>
                  <button class="btn btn-secondary" id="clear-checker-btn" type="button">Clear checker</button>
                </div>
                <details class="html-import">
                  <summary>Extract title and description from pasted HTML</summary>
                  <p class="form-help">Paste page source HTML below. It is parsed locally in this browser; this tool does not fetch a URL or send the source anywhere.</p>
                  <textarea id="html-source" rows="6" maxlength="500000" placeholder="Paste the page's HTML source..."></textarea>
                  <button class="btn btn-secondary" id="extract-html-btn" type="button">Extract metadata from HTML</button>
                  <p class="import-status" id="import-status" aria-live="polite"></p>
                </details>
              </div>
            </section>
          </main>

          <aside class="tool-results">
            <div class="section-title">Search result preview</div>
            <div class="preview-device-switch" role="group" aria-label="Preview device">
              <button class="btn btn-primary" id="preview-device-desktop" type="button" aria-pressed="true">Desktop</button>
              <button class="btn btn-secondary" id="preview-device-mobile" type="button" aria-pressed="false">Mobile</button>
            </div>
            <div class="serp-preview" id="serp-preview" data-device="desktop" aria-live="polite">
              <div class="serp-title" id="serp-title">Your page title</div>
              <div class="serp-url" id="serp-url">example.com/page</div>
              <div class="serp-description" id="serp-description">Your meta description will appear here as you write or check it.</div>
            </div>
            <p class="preview-disclaimer">Illustrative preview only. Google can rewrite title links and snippets, and the displayed text can vary by query, device, and available space.</p>
            <div class="serp-preview-metrics">
              <div><span>Title</span><strong id="preview-title-width">—</strong></div>
              <div><span>Description</span><strong id="preview-description-width">—</strong></div>
            </div>
          </aside>
        </div>

        <section class="seo-content">
          <h2>Free Meta Description Generator and SEO Meta Description Checker</h2>
          <p>Use this free meta description generator to create source-based search snippet drafts from a page title and a natural-language summary. It ranks complete source sentences by topic relevance, sentence importance, and useful detail. Adjacent sentences are combined only when they fit the preferred drafting length. For an overlong sentence, it may use a complete leading clause; it does not invent claims or force keywords into the copy. Add an optional brand name for a branded SEO title option, compare source-based drafts, edit the selected description, and preview both together on desktop or mobile.</p>
          <p>The checker covers common meta description length checks, meta title checks, missing fields, and title-description duplication. You can also paste HTML source to extract the title tag and meta description locally. It does not fetch a website URL, connect to Google Search Console, or report rankings.</p>

          <h2>How to Use the Meta Description Maker</h2>
          <ol>
            <li><strong>Describe the page:</strong> Enter its title and write one or more complete sentences about the actual information, product, service, or task visitors will find. Avoid fragments and feature-only lists.</li>
            <li><strong>Add a target phrase if useful:</strong> Use a phrase that accurately reflects the page instead of forcing extra keywords into the copy.</li>
            <li><strong>Compare the drafts:</strong> Review up to three options built from complete source sentences or concise lead clauses. Fewer appear when the summary does not support distinct alternatives; the tool does not cut wording mid-clause to manufacture an option.</li>
            <li><strong>Review the result:</strong> Edit unsupported details, check the character count, and copy the description or HTML tag.</li>
            <li><strong>Check existing metadata:</strong> Open the checker to review a title tag and meta description, or paste HTML source to extract them.</li>
          </ol>

          <h2>Meta Description Length Checker: What the Counts Mean</h2>
          <p>There is no fixed character limit that guarantees a full meta description will appear in Google. Search snippets are shortened as needed, often according to the available display width and the search query. A range around 120–160 characters can be a useful writing reference, not a Google rule. The same applies to common title-tag ranges: use the checker to spot unusually long or short text, then review whether it is clear and specific.</p>
          <p>The SERP preview is an illustration, not a pixel-perfect copy of every Google result. Device width, query terms, bolded words, and Google's automated systems can change what appears. Google may create a snippet from page content instead of using the meta description you provide.</p>

          <h2>What Makes a Useful SEO Description?</h2>
          <ul>
            <li>Summarize the specific page rather than repeating a list of keywords.</li>
            <li>Explain what the visitor can learn, compare, find, or do.</li>
            <li>Make descriptions distinct across important pages.</li>
            <li>Include useful details that are supported by the page, such as product attributes, service coverage, or the article's main subject.</li>
            <li>Avoid invented claims, misleading calls to action, keyword stuffing, and repetitive boilerplate.</li>
          </ul>

          <h2>How This Meta Description Tool Works</h2>
          <p>Drafts are created locally from the complete sentences in your page summary. The generator ranks them using topic relevance, sentence importance, and information value, then offers distinct source-based options. When a sentence is too long, it may select a complete leading clause if the clause remains clear on its own. It does not invent facts, infer missing claims, or cut wording mid-clause to hit a character count. It may return one draft or ask for a clearer summary when the input is a fragment or feature list. This is an extractive drafting workflow, not an AI copywriter or a factual verification service. Review every claim against the page. The checker evaluates the title and description text you provide. HTML extraction uses the browser's local HTML parser. No page URL is fetched, and the text you enter is not sent to an external writing service.</p>

          <h2>Frequently Asked Questions</h2>
          <h3>Is this an AI meta description generator?</h3>
          <p>No. It creates source-based drafts from complete sentences and, when safe, concise lead clauses in your summary. It does not use an AI model, invent facts, research the page, or verify factual claims.</p>
          <h3>Can I check a meta description and title together?</h3>
          <p>Yes. Open the checker, paste the page title and meta description, and review their character counts and editorial checks side by side.</p>
          <h3>Can it check a website meta description from a URL?</h3>
          <p>It does not fetch URLs. To inspect a page, paste its HTML source into the HTML extraction area. The title and description are extracted locally in your browser.</p>
          <h3>Does Google always show my meta description?</h3>
          <p>No. Google primarily creates snippets from page content and may use the meta description when it provides a more accurate summary for a search. It can show different snippets for different queries.</p>
          <h3>What is the ideal meta description length?</h3>
          <p>There is no universal character limit. Around 120–160 characters is a practical drafting range, but the final snippet can be shortened to fit the search result display.</p>
          <h3>Can I use this for Shopify, WordPress, or Blogger?</h3>
          <p>Yes. Draft or check the text here, then add it to the SEO or search appearance settings provided by your website platform. The steps for editing metadata vary by theme and platform.</p>

          <h2>Official Guidance</h2>
          <p>For current search appearance guidance, read <a href="https://developers.google.com/search/docs/appearance/snippet" target="_blank" rel="noopener noreferrer">Google Search Central's documentation on snippets and meta descriptions</a>.</p>
        </section>
      </div>
    </div>
  `;
}

export async function init() {
  if (activeController) activeController.abort();
  activeController = new AbortController();
  const signal = activeController.signal;
  activeTimers.forEach(timer => clearTimeout(timer));
  activeTimers.clear();

  const byId = id => document.getElementById(id);
  const pageTitle = byId("page-title");
  const summary = byId("content-summary");
  const keyword = byId("target-keyword");
   const brand = byId("brand-name");
  const titleDraftContainer = byId("title-drafts");
  const metaPreview = byId("meta-preview");
  const descriptionEditor = byId("selected-description-editor");
  const charCount = byId("char-count");
  const lengthStatus = byId("length-status");
  const copyBtn = byId("copy-btn");
  const copyTagsBtn = byId("copy-tags-btn");
  const checkerTitle = byId("check-title");
  const checkerDescription = byId("check-description");
  const checkerUrl = byId("check-url");

  let selectedDescription = "";
  let selectedMetaTitle = "";
  let generatedTitleDrafts = [];
  let previewDevice = "desktop";
  let generatedDrafts = [];
  let expanded = false;
  let draftNote = "";
  let generatedWarnings = [];
  let debounceTimer = null;

  const schedule = callback => {
    const timer = setTimeout(() => {
      activeTimers.delete(timer);
      callback();
    }, 350);
    activeTimers.add(timer);
    return timer;
  };

  function wrapPreviewText(value, font, maxWidth, maxLines) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const text = String(value || "");
    if (!context || !text) return { text, width: 0, truncated: false };
    context.font = font;
    const words = text.split(/\s+/);
    const lines = [""];
    let truncated = false;
    for (const word of words) {
      const current = lines[lines.length - 1];
      const candidate = current ? current + " " + word : word;
      if (context.measureText(candidate).width <= maxWidth) {
        lines[lines.length - 1] = candidate;
      } else if (lines.length < maxLines) {
        lines.push(word);
      } else {
        truncated = true;
        break;
      }
    }
    if (truncated) {
      let last = lines[lines.length - 1];
      while (last && context.measureText(last + "…").width > maxWidth) last = last.slice(0, -1).trimEnd();
      lines[lines.length - 1] = last + "…";
    }
    const width = Math.round(Math.max(...lines.map(line => context.measureText(line).width)));
    return { text: lines.join("\n"), width, truncated };
  }

  function measureTextWidth(value, font) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return 0;
    context.font = font;
    return Math.round(context.measureText(String(value || "")).width);
  }

  function setPreview(title, description, url) {
    const mobile = previewDevice === "mobile";
    const titleLimit = mobile ? 360 : 600;
    const descriptionLimit = mobile ? 340 : 920;
    const titleLines = mobile ? 2 : 1;
    const titleResult = wrapPreviewText(title || "Your page title", "20px Arial", titleLimit, titleLines);
    const descriptionResult = wrapPreviewText(
      description || "Your meta description will appear here as you write or check it.",
      "14px Arial",
      descriptionLimit,
      2
    );
    byId("serp-preview").setAttribute("data-device", previewDevice);
    byId("serp-title").textContent = titleResult.text;
    byId("serp-description").textContent = descriptionResult.text;
    byId("serp-url").textContent = safeDisplayUrl(url);
    byId("preview-title-width").textContent = title
      ? titleResult.width + " / " + titleLimit + " px · " + countCharacters(title) + " chars" + (titleResult.truncated ? " · cut" : "")
      : "—";
    byId("preview-description-width").textContent = description
      ? descriptionResult.width + " / " + descriptionLimit + " px · " + countCharacters(description) + " chars" + (descriptionResult.truncated ? " · cut" : "")
      : "—";
    byId("preview-device-desktop").setAttribute("aria-pressed", String(!mobile));
    byId("preview-device-mobile").setAttribute("aria-pressed", String(mobile));
    byId("preview-device-desktop").className = "btn " + (!mobile ? "btn-primary" : "btn-secondary");
    byId("preview-device-mobile").className = "btn " + (mobile ? "btn-primary" : "btn-secondary");
  }

  function safeDisplayUrl(value) {
    const raw = tidyText(value);
    if (!raw) return "example.com/page";
    try {
      const parsed = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
      return parsed.hostname + parsed.pathname.replace(/\/$/, "");
    } catch {
      return raw.slice(0, 100);
    }
  }

  function setLengthFeedback(text) {
    const length = countCharacters(text);
    charCount.textContent = String(length);
    if (!length) lengthStatus.textContent = "No draft yet";
    else if (length < 70) lengthStatus.textContent = "Short draft — consider adding a useful page detail";
    else if (length <= 160) lengthStatus.textContent = "Common drafting range; not a Google limit";
    else lengthStatus.textContent = "Long draft — review wording; snippets may be shortened";
  }

  function makeDraftCard(draft, index) {
    const card = document.createElement("article");
    card.className = "variant-option";
    const label = document.createElement("div");
    label.className = "variant-label";
    label.textContent = index === 0 ? "Source-based draft 1" : "Source-based alternative " + (index + 1);
    const text = document.createElement("p");
    text.className = index === 0 ? "meta-text" : "variant-text";
    text.textContent = draft.text;
    const footer = document.createElement("div");
    footer.className = "variant-footer";
    const count = document.createElement("span");
    count.className = "variant-count";
    count.textContent = draft.characters + " characters";
    const isSelected = draft.text === selectedDescription;
    if (isSelected) card.classList.add("is-selected");
    const use = document.createElement("button");
    use.type = "button";
    use.className = "btn btn-secondary btn-sm use-variant-btn";
    use.textContent = isSelected ? "Selected" : "Use this draft";
    use.disabled = isSelected;
    use.addEventListener("click", () => selectDraft(draft.text), { signal });
    footer.append(count, use);
    card.append(label, text, footer);
    return card;
  }

  function selectDraft(text) {
    selectedDescription = text;
    expanded = true;
    renderDrafts();
    descriptionEditor.disabled = false;
    descriptionEditor.value = text;
    setLengthFeedback(text);
    setPreview(selectedMetaTitle || pageTitle.value, text, "");
    const hasFactConflicts = generatedWarnings.length > 0;
    copyBtn.disabled = hasFactConflicts;
    copyTagsBtn.disabled = hasFactConflicts;
  }

  function renderTitleDrafts() {
    titleDraftContainer.replaceChildren();
    if (!generatedTitleDrafts.length) {
      titleDraftContainer.textContent = "Add a page title to generate SEO title options.";
      return;
    }
    generatedTitleDrafts.forEach(draft => {
      const card = document.createElement("div");
      card.className = "title-draft-option" + (draft.text === selectedMetaTitle ? " is-selected" : "");
      const text = document.createElement("p");
      text.className = "title-draft-text";
      text.textContent = draft.text;
      const meta = document.createElement("span");
      meta.className = "variant-count";
      const estimatedWidth = measureTextWidth(draft.text, "20px Arial");
      meta.textContent = draft.characters + " characters · approx. " + estimatedWidth + " px" +
        (estimatedWidth > 600 ? " · may truncate on desktop" : "");
      const use = document.createElement("button");
      use.type = "button";
      use.className = "btn btn-secondary btn-sm";
      const isSelected = draft.text === selectedMetaTitle;
      use.textContent = isSelected ? "Selected" : "Use this title";
      use.disabled = isSelected;
      use.addEventListener("click", () => {
        selectedMetaTitle = draft.text;
        renderTitleDrafts();
        setPreview(selectedMetaTitle, selectedDescription, "");
      }, { signal });
      card.append(text, meta, use);
      titleDraftContainer.append(card);
    });
  }

  function renderDrafts() {
    renderTitleDrafts();
    metaPreview.replaceChildren();
    const previewTitle = document.createElement("div");
    previewTitle.className = "result-subheading";
    previewTitle.textContent = "Choose a description draft";
    metaPreview.append(previewTitle);
    if (draftNote) {
      const note = document.createElement("p");
      note.className = "form-help";
      note.textContent = draftNote;
      metaPreview.append(note);
    }
    if (generatedWarnings.length) {
      const warning = document.createElement("div");
      warning.className = "meta-fact-warning";
      warning.setAttribute("role", "alert");
      generatedWarnings.forEach(message => {
        const item = document.createElement("p");
        item.textContent = message;
        warning.append(item);
      });
      const action = document.createElement("p");
      action.textContent = "Correct the page title or source summary, then regenerate. Copying is disabled until the conflict is resolved.";
      warning.append(action);
      metaPreview.append(warning);
    }
    generatedDrafts.forEach((draft, index) => {
      if (index > 0 && !expanded) return;
      const card = makeDraftCard(draft, index);
      metaPreview.append(card);
    });
    if (generatedDrafts.length > 1 && !expanded) {
      const more = document.createElement("button");
      more.type = "button";
      more.id = "show-more-btn";
      more.className = "btn btn-secondary show-more-btn";
      more.textContent = "Compare all " + generatedDrafts.length + " drafts";
      more.addEventListener("click", () => {
        expanded = true;
        renderDrafts();
      }, { signal });
      metaPreview.append(more);
    }
  }

  function generate() {
    if (!tidyText(pageTitle.value)) {
      generatedDrafts = [];
      selectedDescription = "";
      descriptionEditor.value = "";
      descriptionEditor.disabled = true;
      generatedWarnings = [];
      draftNote = "";
      generatedTitleDrafts = [];
      selectedMetaTitle = "";
      renderTitleDrafts();
      metaPreview.textContent = "Enter a page title, then add a specific summary of the page to generate accurate description drafts.";
      setLengthFeedback("");
      copyBtn.disabled = true;
      copyTagsBtn.disabled = true;
      setPreview("", "", "");
      pageTitle.focus();
      return;
    }

    const titleResult = generateMetaTitleDrafts({
      title: pageTitle.value,
      keyword: keyword.value,
      brand: brand.value
    });
    generatedTitleDrafts = titleResult.ok ? titleResult.drafts : [];
    selectedMetaTitle = generatedTitleDrafts[0]?.text || tidyText(pageTitle.value);
    const result = generateMetaDescriptionDrafts({
      title: pageTitle.value,
      summary: summary.value,
      keyword: keyword.value,
     });
    if (!result.ok) {
      generatedDrafts = [];
      selectedDescription = "";
      descriptionEditor.value = "";
      descriptionEditor.disabled = true;
      generatedWarnings = result.warnings || [];
      draftNote = "";
      renderTitleDrafts();
      metaPreview.replaceChildren();
      const error = document.createElement("p");
      error.className = "preview-placeholder";
      error.textContent = result.error;
      metaPreview.append(error);
      if (generatedWarnings.length) {
        const warning = document.createElement("div");
        warning.className = "meta-fact-warning";
        warning.setAttribute("role", "alert");
        generatedWarnings.forEach(message => {
          const item = document.createElement("p");
          item.textContent = message;
          warning.append(item);
        });
        const action = document.createElement("p");
        action.textContent = "Resolve the mismatch in the page title or summary, then generate again. Copying stays disabled until the source is consistent.";
        warning.append(action);
        metaPreview.append(warning);
      }
      setLengthFeedback("");
      copyBtn.disabled = true;
      copyTagsBtn.disabled = true;
      setPreview(selectedMetaTitle || pageTitle.value, "", "");
      return;
    }
    generatedDrafts = result.drafts;
    generatedWarnings = result.warnings || [];
    draftNote = result.note || "";
    selectedDescription = generatedDrafts[0]?.text || "";
    descriptionEditor.disabled = !selectedDescription;
    descriptionEditor.value = selectedDescription;
    expanded = false;
    renderDrafts();
    setLengthFeedback(selectedDescription);
    renderTitleDrafts();
    setPreview(selectedMetaTitle || pageTitle.value, selectedDescription, "");
    const hasFactConflicts = generatedWarnings.length > 0;
    copyBtn.disabled = !selectedDescription || hasFactConflicts;
    copyTagsBtn.disabled = !selectedDescription || hasFactConflicts;
    window.simpleOnlineToolAnalytics?.trackComplete("generate");
  }

  function renderChecks() {
    const result = analyzeMetadata({ title: checkerTitle.value, description: checkerDescription.value });
    const root = byId("check-results");
    root.replaceChildren();
    const rows = [
      { label: "Title tag", value: result.title },
      { label: "Meta description", value: result.description }
    ];
    rows.forEach(row => {
      const group = document.createElement("section");
      group.className = "check-group";
      const heading = document.createElement("h3");
      heading.textContent = row.label + " — " + row.value.characters + " characters";
      group.append(heading);
      row.value.checks.forEach(check => {
        const item = document.createElement("p");
        item.className = "check-message " + check.type;
        item.textContent = check.message;
        group.append(item);
      });
      root.append(group);
    });
    setPreview(checkerTitle.value, checkerDescription.value, checkerUrl.value);
    byId("copy-checked-tags-btn").disabled = !(result.title.text || result.description.text);
  }

  function clearGenerator() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      activeTimers.delete(debounceTimer);
      debounceTimer = null;
    }
    pageTitle.value = "";
    summary.value = "";
    keyword.value = "";
    brand.value = "";
     generatedDrafts = [];
    descriptionEditor.value = "";
    descriptionEditor.disabled = true;
    generatedWarnings = [];
    draftNote = "";
    generatedTitleDrafts = [];
    selectedMetaTitle = "";
    titleDraftContainer.textContent = "Enter a page title to see SEO title options.";
    selectedDescription = "";
    expanded = false;
    metaPreview.textContent = "Your description drafts and search preview will appear here.";
    setLengthFeedback("");
    copyBtn.disabled = true;
    copyTagsBtn.disabled = true;
    setPreview("", "", "");
  }

  function clearChecker() {
    checkerTitle.value = "";
    checkerDescription.value = "";
    checkerUrl.value = "";
    byId("html-source").value = "";
    byId("import-status").textContent = "";
    renderChecks();
  }

  function copyText(text, button) {
    if (!text) return;
    const originalLabel = button.textContent;
    const finish = () => {
      button.textContent = "Copied!";
      const timer = schedule(() => { button.textContent = originalLabel; });
      activeTimers.add(timer);
      window.simpleOnlineToolAnalytics?.trackAction("copy");
    };
    const fallback = () => {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      let copied = false;
      try { copied = document.execCommand("copy"); } catch { copied = false; }
      area.remove();
      if (copied) finish();
      else button.textContent = "Copy unavailable";
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(finish).catch(fallback);
    } else fallback();
  }

  function metaTagMarkup(title, description) {
    const parts = [];
    if (title) parts.push("<title>" + title.replace(/[&<>]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[character]) + "</title>");
    if (description) parts.push('<meta name="description" content="' + escapeAttribute(description) + '">');
    return parts.join("\n");
  }

  function extractHtml() {
    const source = byId("html-source").value;
    const status = byId("import-status");
    if (!source.trim()) {
      status.textContent = "Paste HTML source first.";
      return;
    }
    if (source.length > 500000) {
      status.textContent = "The HTML source is too large to inspect (500 KB maximum).";
      return;
    }
    try {
      const parsed = new DOMParser().parseFromString(source, "text/html");
      const titleTags = parsed.querySelectorAll("title");
      const descriptionTags = parsed.querySelectorAll('meta[name="description" i]');
      const title = titleTags[0]?.textContent?.trim() || "";
      const description = descriptionTags[0]?.getAttribute("content") || "";
      if (!title && !description) {
        status.textContent = "No title tag or meta description was found in the pasted HTML.";
        return;
      }
      checkerTitle.value = title;
      checkerDescription.value = description;
      renderChecks();
      const duplicateNotes = [];
      if (titleTags.length > 1) duplicateNotes.push("multiple title tags (" + titleTags.length + ")");
      if (descriptionTags.length > 1) duplicateNotes.push("multiple meta description tags (" + descriptionTags.length + ")");
      status.textContent = "Metadata extracted. Review the values before using them." +
        (duplicateNotes.length ? " Duplicate tags detected: " + duplicateNotes.join(" and ") + "." : " No duplicate title or description tags detected.");
      window.simpleOnlineToolAnalytics?.trackAction("extract_html");
    } catch {
      status.textContent = "Could not parse this HTML source. Check that it is complete text.";
    }
  }

  function switchMode(mode) {
    const generator = mode === "generator";
    byId("generator-panel").hidden = !generator;
    byId("checker-panel").hidden = generator;
    byId("generator-tab").setAttribute("aria-selected", String(generator));
    byId("checker-tab").setAttribute("aria-selected", String(!generator));
    byId("generator-tab").className = "btn " + (generator ? "btn-primary" : "btn-secondary") + " meta-mode-tab";
    byId("checker-tab").className = "btn " + (!generator ? "btn-primary" : "btn-secondary") + " meta-mode-tab";
    if (!generator) renderChecks();
  }

  const onGeneratorInput = () => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      activeTimers.delete(debounceTimer);
    }
    debounceTimer = schedule(() => {
      if (pageTitle.value.trim() || summary.value.trim()) generate();
      else {
        metaPreview.textContent = "Your description drafts and search preview will appear here.";
        setLengthFeedback("");
      }
    });
  };

  descriptionEditor.addEventListener("input", () => {
    selectedDescription = descriptionEditor.value;
    const selectedCard = metaPreview.querySelector(".variant-option.is-selected");
    if (selectedCard) {
      const selectedText = selectedCard.querySelector(".meta-text, .variant-text");
      const selectedCount = selectedCard.querySelector(".variant-count");
      if (selectedText) selectedText.textContent = selectedDescription;
      if (selectedCount) selectedCount.textContent = countCharacters(selectedDescription) + " characters";
    }
    setLengthFeedback(selectedDescription);
    setPreview(selectedMetaTitle || pageTitle.value, selectedDescription, "");
    const hasFactConflicts = generatedWarnings.length > 0;
    copyBtn.disabled = !selectedDescription.trim() || hasFactConflicts;
    copyTagsBtn.disabled = !selectedDescription.trim() || hasFactConflicts;
  }, { signal });

  byId("generate-btn").addEventListener("click", generate, { signal });
  byId("clear-btn").addEventListener("click", clearGenerator, { signal });
  byId("copy-btn").addEventListener("click", () => copyText(selectedDescription, copyBtn), { signal });
  byId("copy-tags-btn").addEventListener("click", () => copyText(metaTagMarkup(selectedMetaTitle || pageTitle.value, selectedDescription), copyTagsBtn), { signal });
  byId("preview-device-desktop").addEventListener("click", () => { previewDevice = "desktop"; setPreview(
    byId("generator-panel").hidden ? checkerTitle.value : (selectedMetaTitle || pageTitle.value),
    byId("generator-panel").hidden ? checkerDescription.value : selectedDescription,
    byId("generator-panel").hidden ? checkerUrl.value : ""
  ); }, { signal });
  byId("preview-device-mobile").addEventListener("click", () => { previewDevice = "mobile"; setPreview(
    byId("generator-panel").hidden ? checkerTitle.value : (selectedMetaTitle || pageTitle.value),
    byId("generator-panel").hidden ? checkerDescription.value : selectedDescription,
    byId("generator-panel").hidden ? checkerUrl.value : ""
  ); }, { signal });
  byId("generator-tab").addEventListener("click", () => switchMode("generator"), { signal });
  byId("checker-tab").addEventListener("click", () => switchMode("checker"), { signal });
  byId("clear-checker-btn").addEventListener("click", clearChecker, { signal });
  byId("extract-html-btn").addEventListener("click", extractHtml, { signal });
  byId("copy-checked-tags-btn").addEventListener("click", () => copyText(metaTagMarkup(checkerTitle.value, checkerDescription.value), byId("copy-checked-tags-btn")), { signal });

  [pageTitle, summary, keyword, brand].forEach(input => input.addEventListener("input", onGeneratorInput, { signal }));
   [checkerTitle, checkerDescription, checkerUrl].forEach(input => input.addEventListener("input", renderChecks, { signal }));

  setPreview("", "", "");
  renderChecks();
}

export function cleanup() {
  if (activeController) activeController.abort();
  activeController = null;
  activeTimers.forEach(timer => clearTimeout(timer));
  activeTimers.clear();
}
