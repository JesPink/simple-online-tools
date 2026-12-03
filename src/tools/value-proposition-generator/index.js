export function render() {
  return `
    <div class="value-proposition-generator-tool">
      <div class="tool-container">
        <div class="tool-interface">
          <div class="tool-main">
            <div class="form-section">
              <div class="section-title">Business Information</div>
              <div class="form-group">
                <label for="target-audience">Target Audience <span class="help-text">(Who you serve)</span></label>
                <input type="text" id="target-audience" placeholder="e.g., small business owners, marketers, students" />
              </div>
              <div class="form-group">
                <label for="main-problem">Main Problem They Face <span class="help-text">(Keep it concise)</span></label>
                <input type="text" id="main-problem" placeholder="e.g., keeping stock records current, coordinating appointments by email" />
                <div class="example-text">Describe the challenge as a short phrase. Example: "keeping stock records accurate"</div>
              </div>
              <div class="form-group">
                <label for="product-name">Product/Service Name</label>
                <input type="text" id="product-name" placeholder="e.g., CRM Pro, Marketing Automation Tool" />
              </div>
              <div class="form-group">
                <label for="key-feature">Key Feature <span class="help-text">(What your product does)</span></label>
                <input type="text" id="key-feature" placeholder="e.g., a shared booking page, automatic stock synchronization" />
                <div class="example-text">Name the capability as a clear noun phrase, not a full sentence.</div>
              </div>
              <div class="form-group">
                <label for="key-benefit">Main Benefit <span class="help-text">(Optional: what customers can gain)</span></label>
                <input type="text" id="key-benefit" placeholder="e.g., fewer manual steps, clearer project feedback" />
                <div class="example-text">Only enter measurable outcomes you can substantiate.</div>
              </div>
              <details class="form-group value-advanced-fields">
                <summary>More inputs for USP, proof-led copy, and Value Proposition Canvas</summary>
                <div class="form-group">
                  <label for="customer-job-input">Customer job (optional)</label>
                  <input type="text" id="customer-job-input" placeholder="e.g., schedule client appointments without email back-and-forth" />
                </div>
                <div class="form-group">
                  <label for="pain-reliever-input">How the product relieves the pain (optional)</label>
                  <input type="text" id="pain-reliever-input" placeholder="e.g., one shared page with live availability" />
                </div>
                <div class="form-group">
                  <label for="gain-creator-input">How the product creates a gain (optional)</label>
                  <input type="text" id="gain-creator-input" placeholder="e.g., clearer booking expectations for clients" />
                </div>
                <div class="form-group">
                  <label for="alternative-input">Main alternative customers use (USP)</label>
                  <input type="text" id="alternative-input" placeholder="e.g., exchanging availability by email" />
                </div>
                <div class="form-group">
                  <label for="competitor-strength-input">Alternative's strength (optional)</label>
                  <input type="text" id="competitor-strength-input" placeholder="e.g., familiar and already included in existing workflows" />
                </div>
                <div class="form-group">
                  <label for="differentiator-input">Verified difference (required for USP drafts)</label>
                  <input type="text" id="differentiator-input" placeholder="e.g., booking rules tailored to each service" />
                </div>
                <div class="form-group">
                  <label for="proof-input">Evidence for proof-led copy</label>
                  <textarea id="proof-input" rows="2" placeholder="e.g., a measured result, customer quote, or case-study finding"></textarea>
                  <div class="example-text">Only include evidence you can substantiate. The tool does not verify it.</div>
                </div>
              </details>
              <div class="form-group">
                <label for="output-format">Output format</label>
                <select id="output-format" class="form-control">
                  <option value="all">Explore all formats</option>
                  <option value="proposition">Value proposition statements</option>
                  <option value="headline">Homepage headlines</option>
                  <option value="elevator">Elevator pitches</option>
                  <option value="beforeAfter">Before-and-after messages</option>
                  <option value="usp">Unique selling propositions (USP)</option>
                  <option value="proofLed">Evidence-led statements</option>
                  <option value="canvas">Value Proposition Canvas</option>
                </select>
              </div>
              <div class="form-group">
                <label for="message-focus">Message focus</label>
                <select id="message-focus" class="form-control">
                  <option value="all">Explore all angles</option>
                  <option value="problem">Problem-focused</option>
                  <option value="feature">Feature-focused</option>
                  <option value="benefit">Benefit-focused</option>
                  <option value="differentiation">Differentiation-focused</option>
                </select>
              </div>
              <div class="form-group">
                <label for="variation-count">Number of drafts</label>
                <select id="variation-count" class="form-control">
                  <option value="3">3 drafts</option>
                  <option value="5" selected>5 drafts</option>
                  <option value="8">8 drafts</option>
                </select>
              </div>
              <div class="form-actions">
                <button class="btn btn-primary" id="generate-btn">Generate Value Propositions</button>
                <button class="btn btn-secondary" id="refine-btn" disabled>Get More Variations</button>
              </div>
            </div>
          </div>
          
          <div class="tool-results">
            <h2>Generated Value Propositions <span id="results-counter"></span></h2>
            <div class="results-content">
              <div id="results-container">
                <p class="placeholder-text">Fill in the form and click "Generate Value Propositions" to see your results.</p>
              </div>
              <div class="results-actions" id="results-actions" style="display: none;">
                <button class="btn btn-secondary" id="select-all-btn">Select All Text</button>
                <button class="btn btn-secondary" id="copy-all-btn">Copy All</button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="seo-content">
          <h2>Free Value Proposition and USP Generator</h2>
          <p>Use this value proposition generator to create structured, customer-focused drafts from your audience, customer problem, product, feature, and benefit. Choose value proposition statements, homepage headlines, elevator pitches, before-and-after messages, USP comparisons, evidence-led statements, or a Value Proposition Canvas. Add a verified differentiator, alternative, customer job, or supporting evidence when the selected format needs it.</p>
          <p>It is a writing aid, not an AI model, market-research tool, or competitor-analysis system. It does not verify whether a benefit is true, whether a claim is unique, or whether customers will respond to a message. Treat every generated statement as a draft and validate factual claims with your own product evidence and customer research.</p>

          <h2>How to Use the Value Proposition Maker</h2>
          <ol>
            <li><strong>Describe your audience:</strong> name a specific customer group rather than everyone.</li>
            <li><strong>State the problem:</strong> describe one need, frustration, or task that matters to that audience.</li>
            <li><strong>Enter your product or service:</strong> use the name customers recognize.</li>
            <li><strong>Add a feature:</strong> describe what the product actually does.</li>
            <li><strong>Enter a benefit (optional):</strong> explain the outcome customers can reasonably expect. If omitted, the drafts use the neutral phrase “your intended outcome” rather than inventing a result.</li>
            <li><strong>Generate and refine:</strong> compare the draft variations, rewrite awkward wording, and keep only statements supported by evidence.</li>
          </ol>

          <h2>Choosing a Value Proposition Generator Output Format</h2>
          <p>Choose a format based on where you plan to use the message and what information you can support:</p>
          <ul>
            <li><strong>Value proposition statement:</strong> connect the intended audience, customer problem, product, feature, and benefit in a clear positioning sentence.</li>
            <li><strong>Homepage headline:</strong> create a shorter first-screen message that puts the product and its most relevant feature or benefit up front.</li>
            <li><strong>Elevator pitch:</strong> explain the audience, problem, product, and solution in a compact introduction.</li>
            <li><strong>Before-and-after message:</strong> contrast the customer's current problem with the workflow or support the product offers.</li>
            <li><strong>USP comparison:</strong> compare your offer with a named alternative only after you provide both that alternative and a meaningful differentiator. The generator does not decide which product is better.</li>
            <li><strong>Evidence-led statement:</strong> format proof you supply into a draft. The tool does not verify studies, testimonials, or performance claims.</li>
            <li><strong>Value Proposition Canvas:</strong> organize the customer segment, jobs, pains, gains, products and services, pain relievers, and gain creators. Treat the canvas as a hypothesis to validate, not proof of product-market fit.</li>
          </ul>
          <p>The same inputs can support different formats, but the output is still a template-based draft. Select the format that matches the job, then edit it using customer language and evidence.</p>

          <h2>Value Proposition vs. Unique Selling Proposition (USP)</h2>
          <p>A value proposition explains the value a customer can expect: who the offer is for, what problem it addresses, and what benefit it provides. A unique selling proposition (USP) focuses more specifically on the distinctive reason to choose one offer over alternatives. The ideas overlap, but they are not interchangeable: a useful value proposition does not need to claim that a product is completely unique.</p>
          <p>This generator can help draft either type of message when you supply a real differentiator in the feature or benefit fields. It does not discover that differentiator for you. Compare your draft with competing offers and customer feedback before describing something as unique, faster, cheaper, or better.</p>

          <h2>Value Proposition Statement Examples</h2>
          <p>Consider a hypothetical scheduling service for independent consultants:</p>
          <ul>
            <li><strong>Audience:</strong> independent consultants</li>
            <li><strong>Problem:</strong> coordinating appointments by email</li>
            <li><strong>Product:</strong> ClearSlot</li>
            <li><strong>Feature:</strong> a shared booking page with available time slots</li>
            <li><strong>Benefit:</strong> fewer scheduling messages</li>
          </ul>
          <p>A clear draft could be: “ClearSlot helps independent consultants reduce appointment back-and-forth with a shared booking page.” This is an illustrative example, not a claim about a real product or measured result. Notice that it identifies an audience, a problem, a feature, and a plausible benefit without inventing customer numbers or guaranteed outcomes.</p>

          <h2>What Makes a Strong Value Proposition?</h2>
          <ul>
            <li><strong>Specific audience:</strong> identify the people the offer is designed to help.</li>
            <li><strong>Relevant problem:</strong> use language customers actually use to describe their needs.</li>
            <li><strong>Clear solution:</strong> explain what the product does rather than relying on vague adjectives.</li>
            <li><strong>Credible benefit:</strong> connect the feature to an outcome you can substantiate.</li>
            <li><strong>Meaningful differentiation:</strong> explain a real distinction that matters to the customer, if one exists.</li>
          </ul>
          <p>Test the message with customer interviews, support questions, product usage, or controlled marketing experiments. A generator can help you explore wording, but only real feedback and evidence can show whether a proposition is persuasive.</p>

          <h2>Frequently Asked Questions</h2>
          <h3>What is a value proposition?</h3>
          <p>A value proposition is a concise explanation of who a product serves, what customer problem it addresses, and why its benefits are relevant. It helps a potential customer understand why the offer may be worth considering.</p>
          <h3>What is the difference between a value proposition and a USP?</h3>
          <p>A value proposition communicates the value an offer provides. A unique selling proposition emphasizes a distinctive reason to choose it over alternatives. A USP should be based on a real, supportable difference.</p>
          <h3>Does this tool use AI?</h3>
          <p>No. It uses predefined sentence templates and deterministic, source-based rules in your browser. It does not call an AI service, invent market research, or verify claims. Treat every result as an editable starting point.</p>
          <h3>Can it create a USP comparison?</h3>
          <p>Yes, when you provide both the alternative customers use and a meaningful, verified difference. The tool will not create a comparison-led USP from a product name alone.</p>
          <h3>What is the Value Proposition Canvas output?</h3>
          <p>It organizes the customer segment, jobs, pains, gains, products and services, pain relievers, and gain creators from the details you provide. It is a planning worksheet, not proof of product-market fit.</p>
          <h3>Can it write proof-led claims?</h3>
          <p>It can format evidence you supply into a draft. It does not validate customer quotes, study results, conversion rates, or other evidence; check that every claim is accurate before publishing.</p>
          <h3>Does the generator perform competitor analysis?</h3>
          <p>No. It cannot see competitor products, compare prices, validate differentiation, or identify market gaps. Conduct that research separately before making comparative claims.</p>
          <h3>Can I use the output as website or sales copy?</h3>
          <p>Yes, as a starting draft. Edit it for clarity and make sure every factual, performance, pricing, and comparative claim is accurate and supported before publishing.</p>
          <h3>How long should a value proposition be?</h3>
          <p>Start with one clear sentence. Include only the audience, problem, solution, and most relevant benefit; add detail only when it helps a customer understand the offer.</p>

          <h2>Related Business and Writing Tools</h2>
          <p>Use the <a href="/tools/word-counter/">Word Counter</a> to keep a draft concise or the <a href="/tools/case-converter/">Case Converter</a> to format headings and supporting copy. These tools support editing; they do not validate your business claims.</p>
        </div></div>
      </div>
    </div>
  `;
}

import { generateValuePropositionDrafts } from "./engine.js";

export async function init() {
  const root = document.querySelector(".value-proposition-generator-tool");
  if (!root) return;

  const byId = id => root.querySelector("#" + id);
  const fieldIds = [
    "target-audience", "main-problem", "product-name", "key-feature", "key-benefit",
    "customer-job-input", "pain-reliever-input", "gain-creator-input", "alternative-input",
    "competitor-strength-input", "differentiator-input", "proof-input"
  ];
  const fields = Object.fromEntries(fieldIds.map(id => [id, byId(id)]));
  const generateBtn = byId("generate-btn");
  const refineBtn = byId("refine-btn");
  const resultsContainer = byId("results-container");
  const resultsCounter = byId("results-counter");
  const resultsActions = byId("results-actions");
  const notesContainer = document.createElement("div");
  notesContainer.id = "generation-notes";
  notesContainer.className = "generation-notes";
  notesContainer.setAttribute("aria-live", "polite");
  resultsContainer.parentNode.insertBefore(notesContainer, resultsContainer);
  let offset = 0;
  let lastDrafts = [];
  let hasGenerated = false;
  let stale = false;

  const readInputs = () => ({
    audience: fields["target-audience"].value.trim(),
    problem: fields["main-problem"].value.trim(),
    product: fields["product-name"].value.trim(),
    feature: fields["key-feature"].value.trim(),
    benefit: fields["key-benefit"].value.trim(),
    customerJob: fields["customer-job-input"].value.trim(),
    painReliever: fields["pain-reliever-input"].value.trim(),
    gainCreator: fields["gain-creator-input"].value.trim(),
    alternative: fields["alternative-input"].value.trim(),
    competitorStrength: fields["competitor-strength-input"].value.trim(),
    differentiator: fields["differentiator-input"].value.trim(),
    proof: fields["proof-input"].value.trim()
  });

  function setNotes(messages) {
    notesContainer.replaceChildren();
    for (const message of messages) {
      const p = document.createElement("p");
      p.textContent = message;
      notesContainer.appendChild(p);
    }
  }

  function copyText(value, button) {
    const original = button.textContent;
    const fallback = () => {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      root.appendChild(area);
      area.select();
      const copied = document.execCommand("copy");
      area.remove();
      if (!copied) throw new Error("Clipboard copy was not available in this browser.");
    };
    const complete = () => {
      button.textContent = "Copied";
      window.simpleOnlineToolAnalytics?.trackAction("copy");
      window.setTimeout(() => { button.textContent = original; }, 1400);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(complete).catch(() => {
        try { fallback(); complete(); } catch { button.textContent = "Copy unavailable"; }
      });
    } else {
      try { fallback(); complete(); } catch { button.textContent = "Copy unavailable"; }
    }
  }

  function appendReviewNotes(container, notes) {
    if (!notes?.length) return;
    const list = document.createElement("ul");
    list.className = "review-notes";
    for (const note of notes) {
      const item = document.createElement("li");
      item.textContent = note;
      list.appendChild(item);
    }
    container.appendChild(list);
  }

  function renderDrafts(result) {
    resultsContainer.replaceChildren();
    for (const draft of result.drafts) {
      const card = document.createElement("article");
      card.className = "result-item";
      const heading = document.createElement("h3");
      heading.textContent = draft.label || "Draft";
      const body = document.createElement(draft.canvas ? "div" : "p");
      body.className = draft.canvas ? "value-canvas" : "result-text";
      if (draft.canvas) {
        const rows = [
          ["Customer segment", draft.canvas.customerSegment],
          ["Customer jobs", draft.canvas.customerJobs],
          ["Customer pains", draft.canvas.customerPains],
          ["Customer gains", draft.canvas.customerGains],
          ["Products and services", draft.canvas.productsServices],
          ["Pain relievers", draft.canvas.painRelievers],
          ["Gain creators", draft.canvas.gainCreators]
        ];
        for (const [label, value] of rows) {
          const row = document.createElement("p");
          const strong = document.createElement("strong");
          strong.textContent = label + ": ";
          row.append(strong, document.createTextNode(value || "Not provided yet"));
          body.appendChild(row);
        }
      } else {
        body.textContent = draft.text;
      }
      const actions = document.createElement("div");
      actions.className = "result-actions";
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "btn btn-secondary copy-btn";
      copy.textContent = "Copy draft";
      copy.addEventListener("click", () => copyText(draft.text, copy));
      actions.appendChild(copy);
      card.append(heading, body);
      appendReviewNotes(card, draft.reviewNotes);
      card.appendChild(actions);
      resultsContainer.appendChild(card);
    }
    lastDrafts = result.drafts;
    resultsCounter.textContent = "(" + result.drafts.length + " drafts)";
    resultsActions.style.display = result.drafts.length ? "flex" : "none";
    hasGenerated = true;
    stale = false;
    window.simpleOnlineToolAnalytics?.trackComplete("generate");
  }

  function generate(nextBatch = false) {
    const inputs = readInputs();
    const required = ["audience", "problem", "product", "feature"];
    const missing = required.filter(key => !inputs[key]);
    if (missing.length) {
      resultsContainer.textContent = "Complete the required audience, problem, product, and feature fields to generate drafts.";
      resultsCounter.textContent = "";
      resultsActions.style.display = "none";
      refineBtn.disabled = true;
      setNotes([]);
      return;
    }
    if (!nextBatch) offset = 0;
    const result = generateValuePropositionDrafts(inputs, {
      format: byId("output-format").value,
      focus: byId("message-focus").value,
      count: Number(byId("variation-count").value),
      offset
    });
    if (!result.drafts.length) {
      resultsContainer.textContent = "No drafts match those inputs and settings. Add the required supporting details or choose another format.";
      resultsCounter.textContent = "(0 drafts)";
      resultsActions.style.display = "none";
      refineBtn.disabled = true;
      setNotes(result.notes);
      return;
    }
    renderDrafts(result);
    setNotes(result.notes);
    offset += result.drafts.length;
    refineBtn.disabled = offset >= result.totalAvailable;
  }

  function invalidateResults() {
    if (!hasGenerated) return;
    stale = true;
    refineBtn.disabled = true;
    resultsActions.style.display = "none";
    resultsContainer.textContent = "Your inputs changed. Generate again to refresh these drafts.";
    setNotes(["Your inputs changed. Generate again to refresh these drafts."]);
  }

  function updateValidity() {
    generateBtn.disabled = ["target-audience", "main-problem", "product-name", "key-feature"]
      .some(id => !byId(id).value.trim());
  }

  for (const id of fieldIds) {
    const field = fields[id];
    field.addEventListener("input", () => { updateValidity(); invalidateResults(); });
    field.addEventListener("change", invalidateResults);
    field.addEventListener("keydown", event => {
      if (event.key === "Enter" && field.tagName !== "TEXTAREA" && !generateBtn.disabled) {
        event.preventDefault();
        generate(false);
      }
    });
  }
  for (const id of ["output-format", "message-focus", "variation-count"]) {
    byId(id).addEventListener("change", invalidateResults);
  }
  generateBtn.addEventListener("click", () => generate(false));
  refineBtn.addEventListener("click", () => {
    if (!stale) generate(true);
  });
  byId("select-all-btn").addEventListener("click", () => {
    const selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    for (const element of resultsContainer.querySelectorAll(".result-text, .value-canvas")) {
      const range = document.createRange();
      range.selectNodeContents(element);
      selection.addRange(range);
    }
  });
  byId("copy-all-btn").addEventListener("click", () => {
    const text = lastDrafts.map(draft => draft.text).join("\n\n");
    copyText(text, byId("copy-all-btn"));
  });

  updateValidity();
}
