import { generateValuePropositionDrafts } from './engine.js';

export function render() {
  return `
    <div class="value-proposition-generator-tool">
      <div class="tool-container">
        <div class="tool-interface">
          <div class="tool-main">
            <div class="form-section">
              <div class="section-title">Business Information</div>
              <div class="starter-example">
                <label for="starter-example-select">Start with a worked example</label>
                <div class="starter-example-controls">
                  <select id="starter-example-select" class="form-control">
                    <option value="">Choose an example…</option>
                    <option value="creative">Creative agency review tool</option>
                    <option value="saas">Small business SaaS</option>
                    <option value="booking">Appointment booking service</option>
                  </select>
                  <button type="button" class="btn btn-secondary" id="load-example-btn">Load example</button>
                </div>
                <p class="example-text">Examples are illustrative. Replace them with customer language and facts from your own business.</p>
              </div>
              <div class="form-group">
                <label for="target-audience">Target Audience <span class="help-text">(Who you serve)</span></label>
                <input type="text" id="target-audience" placeholder="e.g., small business owners, marketers, students" />
              </div>
              <div class="form-group">
                <label for="main-problem">Main Problem They Face <span class="help-text">(Keep it concise)</span></label>
                <input type="text" id="main-problem" placeholder="e.g., finding qualified leads, managing time effectively" />
                <div class="example-text">Example: "wasting time on manual data entry"</div>
              </div>
              <div class="form-group">
                <label for="product-name">Product/Service Name</label>
                <input type="text" id="product-name" placeholder="e.g., CRM Pro, Marketing Automation Tool" />
              </div>
              <div class="form-group">
                <label for="key-feature">Key Feature <span class="help-text">(What your product does)</span></label>
                <input type="text" id="key-feature" placeholder="e.g., shared booking page, automated lead tracking" />
              </div>
              <div class="form-group">
                <label for="key-benefit">Main Benefit <span class="help-text">(Optional: customer outcome)</span></label>
                <input type="text" id="key-benefit" placeholder="e.g., fewer scheduling messages, clearer stock visibility" />
                <div class="example-text">Use an outcome you can support with customer or product evidence.</div>
              </div>
              <div class="section-title">Customer Jobs, Pains &amp; Gains <span class="help-text">(Optional, for deeper positioning)</span></div>
              <div class="form-group">
                <label for="customer-job-input">What is the customer trying to accomplish?</label>
                <input type="text" id="customer-job-input" placeholder="e.g., book client appointments without back-and-forth" />
              </div>
              <div class="form-group">
                <label for="pain-reliever-input">How does your offer reduce that pain?</label>
                <input type="text" id="pain-reliever-input" placeholder="e.g., live availability and customer-selected time slots" />
              </div>
              <div class="form-group">
                <label for="gain-creator-input">How does it create the desired gain?</label>
                <input type="text" id="gain-creator-input" placeholder="e.g., automatic confirmations and reminders" />
              </div>
              <div class="section-title">Differentiation &amp; Evidence <span class="help-text">(Optional, for stronger USP drafts)</span></div>
              <div class="form-group">
                <label for="alternative-input">Main alternative or competitor</label>
                <input type="text" id="alternative-input" placeholder="e.g., spreadsheets, generic booking tools, manual process" />
                <div class="example-text">Name what customers currently use instead. This is your input, not an automatic competitor lookup.</div>
              </div>
              <div class="form-group">
                <label for="competitor-strength-input">What does that alternative do well?</label>
                <input type="text" id="competitor-strength-input" placeholder="e.g., a familiar workflow and low setup effort" />
              </div>
              <div class="form-group">
                <label for="differentiator-input">Your meaningful difference</label>
                <input type="text" id="differentiator-input" placeholder="e.g., booking rules tailored to each service" />
                <div class="example-text">Describe a real difference that matters to the customer—not just “better” or “easier”.</div>
              </div>
              <div class="form-group">
                <label for="proof-input">Evidence or proof point</label>
                <input type="text" id="proof-input" placeholder="e.g., a case study, measured result, customer quote, certification" />
                <div class="example-text">Only include evidence you can verify and are allowed to publish.</div>
              </div>
              <div class="form-group">
                <label for="output-format">Output format</label>
                <select id="output-format" class="form-control">
                  <option value="all">Explore all formats</option>
                  <option value="proposition">Value proposition statement</option>
                  <option value="usp">USP / differentiation statement</option>
                  <option value="hero">Homepage headline + subheadline</option>\n                  <option value="headline">Short website headline</option>
                  <option value="elevator">Elevator pitch</option>
                  <option value="beforeAfter">Before-and-after message</option>
                  <option value="canvas">Customer jobs, pains &amp; gains summary</option>
                  <option value="proofLed">Proof-led message (requires evidence)</option>
                </select>
              </div>
              <div class="form-group">
                <label for="message-focus">Message angle</label>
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
                <button class="btn btn-primary" id="generate-btn" disabled>Generate Drafts</button>
                <button class="btn btn-secondary" id="refine-btn" disabled>Explore More Variations</button>
              </div>
            </div>
          </div>
          
          <div class="tool-results">
            <h2>Generated Value Propositions <span id="results-counter"></span></h2>
            <p class="results-intro">Each draft uses a different messaging angle. Choose the one that best matches your customer evidence, then edit it into your own voice.</p>
            <div class="results-content">
              <div id="results-container">
                <p class="placeholder-text">Add your audience, their problem, your product, and its key feature. Generate a first value proposition, then add a benefit, differentiator, or proof point to make it more specific.</p>
              </div>
              <div class="results-actions" id="results-actions" style="display: none;">
                <button class="btn btn-secondary" id="select-all-btn">Select All Text</button>
                <button class="btn btn-secondary" id="copy-all-btn">Copy All</button>
                <button class="btn btn-secondary" id="download-results-btn">Download .txt</button>
              </div>
              <p id="generation-notes" class="generation-notes" role="status" aria-live="polite"></p>
            </div>
          </div>
        </div>
        
        <div class="seo-content">
          <h2>Free Value Proposition Generator and USP Statement Maker</h2>
          <p>Use this free value proposition generator to create customer-focused positioning, USP statements, website headlines, elevator pitches, before-and-after messages, proof-led copy, and a structured Value Proposition Canvas. Enter your audience, the problem they face, your product or service, its key feature, and an optional benefit. Add customer-job, pain-reliever, and gain-creator details to build a more complete value-fit hypothesis.</p>
          <p>For differentiation, enter the alternative customers use, what that alternative does well, your meaningful difference, and supporting evidence. The generator turns those inputs into comparison-led drafts instead of inventing competitor claims. It runs locally with predefined templates; it does not browse competitor websites, validate market demand, or independently verify claims. Review every comparison and proof point before publishing.</p>

          <h2>How to Use the Value Proposition Maker</h2>
          <ol>
            <li><strong>Describe your audience:</strong> name a specific customer group rather than everyone.</li>
            <li><strong>State the problem:</strong> describe one need, frustration, or task that matters to that audience.</li>
            <li><strong>Enter your product or service:</strong> use the name customers recognize.</li>
            <li><strong>Add a feature:</strong> describe what the product actually does.</li>
            <li><strong>Describe the customer job (optional):</strong> explain what the audience is trying to accomplish, not just the product feature they might use.</li>
            <li><strong>Map pain and gain (optional):</strong> describe how the offer relieves the problem and how it creates the desired outcome.</li>
            <li><strong>Enter a benefit (optional):</strong> explain the outcome customers can reasonably expect. Do not add a metric unless you can substantiate it.</li>
            <li><strong>Compare alternatives (optional):</strong> name what customers use today, what it does well, and your verified difference.</li>
            <li><strong>Add evidence (optional):</strong> provide a case study, customer quote, measured result, or other proof you can publish.</li>
            <li><strong>Choose an output:</strong> generate a value proposition, USP, headline, elevator pitch, before-and-after message, six-block Value Proposition Canvas, or proof-led draft.</li>
            <li><strong>Review and refine:</strong> check each statement against customer feedback and product evidence before using it.</li>
          </ol>

          <h2>Value Proposition Canvas: Customer Profile and Value Map</h2>
          <p>The Canvas output separates six inputs into two sides. The <strong>customer profile</strong> contains customer jobs (what people are trying to get done), pains (frustrations, risks, or obstacles), and gains (outcomes they want). The <strong>value map</strong> contains products and services, pain relievers (how the offer addresses those pains), and gain creators (how it supports the desired gains).</p>
          <p>Enter each item explicitly where possible. Missing details remain marked as “Not provided yet” rather than being guessed from a product feature. The canvas helps organize a fit hypothesis; it does not establish that the offer solves the most important customer problem. Validate the matches through customer conversations and real-world testing.</p>

          <h2>Value Proposition vs. Unique Selling Proposition (USP)</h2>
          <p>A value proposition explains the value a customer can expect: who the offer is for, what problem it addresses, and what benefit it provides. A unique selling proposition (USP) focuses more specifically on the distinctive reason to choose one offer over alternatives. The ideas overlap, but they are not interchangeable: a useful value proposition does not need to claim that a product is completely unique.</p>
          <p>Choose the USP / differentiation output and provide the main alternative plus a customer-relevant difference. If you also describe what the alternative does well, the generator can frame a more balanced comparison. These are user-supplied inputs—not scraped competitor data—so verify that the comparison is current and fair before making a public claim.</p>

          <h2>Value Proposition Templates, Statement Examples, and USP Ideas</h2>
          <p>Consider a hypothetical scheduling service for independent consultants:</p>
          <ul>
            <li><strong>Audience:</strong> independent consultants</li>
            <li><strong>Problem:</strong> coordinating appointments by email</li>
            <li><strong>Product:</strong> ClearSlot</li>
            <li><strong>Feature:</strong> a shared booking page with available time slots</li>
            <li><strong>Benefit:</strong> fewer scheduling messages</li>
          </ul>
          <p>A clear draft could be: “ClearSlot helps independent consultants reduce appointment back-and-forth with a shared booking page.” This is an illustrative example, not a claim about a real product or measured result. Notice that it identifies an audience, a problem, a feature, and a plausible benefit without inventing customer numbers or guaranteed outcomes.</p>

          <h2>Value Statement Generator: Formula and Examples</h2>
          <p>A useful value statement connects a defined audience with a problem, a solution, and a credible outcome. A simple starting formula is: “For [audience] who [problem], [product] uses [feature] to help [benefit].” The generator offers several template variations around those inputs; it does not research the customer or prove the benefit.</p>
          <ul>
            <li><strong>Example for a service:</strong> “For independent consultants who spend too much time arranging appointments, ClearSlot uses a shared booking page to reduce scheduling messages.”</li>
            <li><strong>Example for a software product:</strong> “For small online retailers who struggle to keep stock records current, StockTrack uses shared inventory updates to make product levels easier to review.”</li>
          </ul>
          <p>These are hypothetical examples, not customer results. A stronger USP-style statement may name a real difference from an alternative, but only include that comparison when you have evidence that customers notice and value it. The generator cannot identify competitors or verify a unique selling point for you.</p>

          <h2>Homepage Value Proposition: Headline and Subheadline</h2>
          <p>A homepage hero usually needs two parts: a short headline that states the most important customer outcome, and a subheadline that explains who the product helps, what problem it addresses, and how it works. Choose <strong>Homepage headline + subheadline</strong> to draft both together. For example, a scheduling service might lead with “Reduce appointment back-and-forth” and follow with “ClearSlot helps independent consultants coordinate bookings with a shared page and live availability.” This is a hypothetical example, not a measured result.</p>
          <p>Keep the headline focused on one benefit. Use the subheadline to add the product mechanism and audience. Avoid generic claims such as “the best solution” unless you can prove them.</p>

          <h2>Value Proposition Builder: From Customer Job to Clear Message</h2>
          <p>For a more useful value proposition, describe what the customer is trying to accomplish, what makes that difficult, and what changes when they use your offer. A feature is what the product does; a benefit is why that feature matters to the customer. The generator keeps those ideas separate so it does not automatically turn a feature into an unsupported outcome.</p>
          <p>Use the worked examples as starting points, not as market research. Replace their audience, problem, and benefit with language taken from customer interviews, support conversations, reviews, or sales calls.</p>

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
          <p>No. It uses predefined sentence templates and simple word substitutions in your browser. It does not call an AI service or research your market.</p>
          <h3>Can I use this as a USP statement generator?</h3>
          <p>Yes. Enter the alternative customers use and your meaningful difference to generate comparison-led USP drafts. The tool uses your inputs; it does not discover or independently verify a unique selling point.</p>
          <h3>Does it compare competitors automatically?</h3>
          <p>No live competitor research or website scraping is performed. You can enter a competitor, substitute, or manual process and describe what it does well; the generator then helps phrase your supplied comparison.</p>
          <h3>Can it create a Value Proposition Canvas?</h3>
          <p>Yes. Choose the Value Proposition Canvas output to see the customer profile (jobs, pains, and gains) beside the value map (products and services, pain relievers, and gain creators). The result is a structured hypothesis to validate with customers, not proof of product-market fit.</p>
          <h3>Can I use the output as website or sales copy?</h3>
          <p>Yes, as a starting draft. Edit it for clarity and make sure every factual, performance, pricing, and comparative claim is accurate and supported before publishing.</p>
          <h3>Can this tool create a value proposition from a product feature?</h3>
          <p>Yes. Enter the audience, the problem they face, and the feature your product provides. For a stronger statement, add the customer outcome and a meaningful difference from the alternative they use. The generator will not assume a feature automatically creates a benefit.</p>
          <h3>How long should a value proposition be?</h3>
          <p>Start with one clear sentence. Include only the audience, problem, solution, and most relevant benefit; add detail only when it helps a customer understand the offer.</p>

          <h2>Related Business and Writing Tools</h2>
          <p>Use the <a href="/tools/meta-description-generator/">Meta Description Generator</a> to draft a search snippet from your positioning, then use the <a href="/tools/word-counter/">Word Counter</a> to keep the copy concise. These tools support publishing and editing; they do not validate your business claims.</p>
          <p>For a deeper customer-research framework, see <a href="https://www.strategyzer.com/library/the-value-proposition-canvas" target="_blank" rel="noopener">Strategyzer’s Value Proposition Canvas</a>, which helps map customer jobs, pains, and gains before you write the message.</p>
        </div></div>
      </div>
    </div>
  `;
}

export async function init() {
  const byId = id => document.getElementById(id);
  const fields = {
    audience: byId('target-audience'),
    problem: byId('main-problem'),
    product: byId('product-name'),
    feature: byId('key-feature'),
    benefit: byId('key-benefit'),
    customerJob: byId('customer-job-input'),
    painReliever: byId('pain-reliever-input'),
    gainCreator: byId('gain-creator-input'),
    alternative: byId('alternative-input'),
    competitorStrength: byId('competitor-strength-input'),
    differentiator: byId('differentiator-input'),
    proof: byId('proof-input')
  };
  const starterExamples = {
    creative: {
      audience: 'Remote creative agencies and freelance designers',
      problem: 'Losing track of client revisions across scattered emails and chats',
      product: 'ProofFlow',
      feature: 'Visual annotation and one-click client approval links',
      benefit: 'keep revisions and approvals moving in one shared workflow',
      customerJob: 'collect clear feedback and approve creative work',
      painReliever: 'visual comments attached directly to each design',
      gainCreator: 'one-click approval links and a clear review status',
      alternative: 'email threads and chat messages',
      competitorStrength: 'familiar and flexible',
      differentiator: 'comments and approvals tied to the exact creative asset'
    },
    saas: {
      audience: 'Small business owners who prepare recurring reports',
      problem: 'Spending too much time compiling figures from separate spreadsheets',
      product: 'Report Helper',
      feature: 'automated report drafts from connected data sources',
      benefit: 'prepare recurring reports with less manual formatting',
      customerJob: 'turn business data into a report they can share',
      painReliever: 'pulling key figures into one draft',
      gainCreator: 'a repeatable reporting workflow',
      alternative: 'manual spreadsheet reporting',
      competitorStrength: 'flexible and familiar',
      differentiator: 'report drafts built from the same connected data each cycle'
    },
    booking: {
      audience: 'Independent consultants',
      problem: 'Spending too much time coordinating appointments by email',
      product: 'ClearSlot',
      feature: 'a shared booking page with live availability',
      benefit: 'reduce appointment back-and-forth',
      customerJob: 'let clients book suitable appointment times',
      painReliever: 'clients select available slots themselves',
      gainCreator: 'automatic confirmations and reminders',
      alternative: 'email scheduling and generic calendar links',
      competitorStrength: 'widely recognized and easy to share',
      differentiator: 'booking rules tailored to each service'
    }
  };
  const generateBtn = byId('generate-btn');
  const refineBtn = byId('refine-btn');
  const resultsContainer = byId('results-container');
  const resultsActions = byId('results-actions');
  const generationNotes = byId('generation-notes');
  const resultsCounter = byId('results-counter');
  let latestDrafts = [];
  let nextOffset = 0;

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  const readInputs = () => Object.fromEntries(
    Object.entries(fields).map(([key, field]) => [key, field.value.trim()])
  );

  function checkFormValidity() {
    generateBtn.disabled = !['audience', 'problem', 'product', 'feature']
      .every(key => fields[key].value.trim());
  }

  async function copyText(text, button) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const temporary = document.createElement('textarea');
        temporary.value = text;
        temporary.setAttribute('readonly', '');
        temporary.style.position = 'fixed';
        temporary.style.opacity = '0';
        document.body.appendChild(temporary);
        temporary.select();
        const copied = document.execCommand('copy');
        temporary.remove();
        if (!copied) throw new Error('Clipboard access is unavailable');
      }
      window.simpleOnlineToolAnalytics?.trackAction('copy');
      if (button) {
        const previous = button.textContent;
        button.textContent = 'Copied!';
        button.disabled = true;
        window.setTimeout(() => {
          button.textContent = previous;
          button.disabled = false;
        }, 1400);
      }
    } catch (error) {
      generationNotes.textContent = 'Copy was blocked by the browser. Select the draft text and copy it manually.';
    }
  }

  function renderDrafts(result) {
    latestDrafts = result.drafts;
    if (!latestDrafts.length) {
      const emptyMessage = result.missing.length
        ? 'Add the four required details to generate drafts.'
        : (result.notes.join(' ') || 'No drafts are available for the selected format and message angle.');
      resultsContainer.innerHTML = `<p class="error-message">${escapeHtml(emptyMessage)}</p>`;
      resultsCounter.textContent = '';
      resultsActions.style.display = 'none';
      refineBtn.disabled = true;
      generationNotes.textContent = '';
      return;
    }

    resultsContainer.innerHTML = latestDrafts.map((draft, index) => {
      const canvasMarkup = draft.canvas ? `
        <div class="value-canvas">
          <div class="value-canvas-heading">
            <div class="result-label">Customer segment</div>
            <p>${escapeHtml(fields.audience.value.trim())}</p>
          </div>
          <div class="value-canvas-columns">
            <section class="value-canvas-column customer-profile" aria-label="Customer profile">
              <h3>Customer profile</h3>
              <div class="value-canvas-cell"><h4>Customer jobs</h4><p>${escapeHtml(draft.canvas.customerJobs)}</p></div>
              <div class="value-canvas-cell"><h4>Customer pains</h4><p>${escapeHtml(draft.canvas.customerPains)}</p></div>
              <div class="value-canvas-cell"><h4>Customer gains</h4><p>${escapeHtml(draft.canvas.customerGains)}</p></div>
            </section>
            <section class="value-canvas-column value-map" aria-label="Value map">
              <h3>Value map</h3>
              <div class="value-canvas-cell"><h4>Products &amp; services</h4><p>${escapeHtml(draft.canvas.productsServices)}</p></div>
              <div class="value-canvas-cell"><h4>Pain relievers</h4><p>${escapeHtml(draft.canvas.painRelievers)}</p></div>
              <div class="value-canvas-cell"><h4>Gain creators</h4><p>${escapeHtml(draft.canvas.gainCreators)}</p></div>
            </section>
          </div>
        </div>` : draft.hero ? `
        <div class="result-body hero-draft">
          <div class="result-label">${escapeHtml(draft.label)}</div>
          ${draft.guidance ? `<p class="result-guidance">${escapeHtml(draft.guidance)}</p>` : ""}
          <div class="hero-preview">
            <div class="hero-preview-label">Headline</div>
            <h3>${escapeHtml(draft.hero.headline)}</h3>
            <div class="hero-preview-label">Subheadline</div>
            <p class="hero-subheadline">${escapeHtml(draft.hero.subheadline)}</p>
          </div>
        </div>` : `
        <div class="result-body">
          <div class="result-label">${escapeHtml(draft.label)}</div>
          ${draft.guidance ? `<p class="result-guidance">${escapeHtml(draft.guidance)}</p>` : ""}
          <p class="result-text">${escapeHtml(draft.text)}</p>
        </div>`;
      return `
        <article class="result-item ${draft.canvas ? 'value-canvas-result' : ''}">
          ${draft.canvas ? '' : `<div class="result-number">${index + 1}.</div>`}
          <div class="result-content">
            ${canvasMarkup}
            ${draft.reviewNotes.length ? `<ul class="draft-review-notes">${draft.reviewNotes.map(note => `<li>${escapeHtml(note)}</li>`).join('')}</ul>` : ''}
          </div>
          <div class="result-actions">
            <button type="button" class="btn btn-secondary copy-btn" data-index="${index}">Copy</button>
          </div>
        </article>
      `;
    }).join('');

    resultsCounter.textContent = `(${latestDrafts.length} drafts)`;
    resultsActions.style.display = 'flex';
    refineBtn.disabled = false;
    generationNotes.textContent = result.notes.join(' ');
    window.simpleOnlineToolAnalytics?.trackComplete('generate');
  }

  function runGeneration(offset = 0) {
    const result = generateValuePropositionDrafts(readInputs(), {
      format: byId('output-format').value,
      focus: byId('message-focus').value,
      count: Number(byId('variation-count').value),
      offset
    });
    renderDrafts(result);
    nextOffset = offset + result.drafts.length;
    refineBtn.disabled = !result.drafts.length || nextOffset >= result.totalAvailable;
  }

  byId('load-example-btn').addEventListener('click', () => {
    const example = starterExamples[byId('starter-example-select').value];
    if (!example) {
      generationNotes.textContent = 'Choose a worked example first.';
      return;
    }
    Object.entries(example).forEach(([key, value]) => {
      if (fields[key]) fields[key].value = value;
    });
    byId('output-format').value = 'all';
    byId('message-focus').value = 'all';
    nextOffset = 0;
    refineBtn.disabled = true;
    checkFormValidity();
    generationNotes.textContent = 'Worked example loaded. Edit the inputs to match your product, then generate your own drafts.';
  });

  generateBtn.addEventListener('click', () => runGeneration(0));
  refineBtn.addEventListener('click', () => runGeneration(nextOffset));

  Object.values(fields).forEach(field => {
    field.addEventListener('input', () => {
      nextOffset = 0;
      refineBtn.disabled = true;
      checkFormValidity();
    });
    field.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !generateBtn.disabled) {
        event.preventDefault();
        runGeneration(0);
      }
    });
  });
  ['output-format', 'message-focus', 'variation-count'].forEach(id => {
    byId(id).addEventListener('change', () => {
      nextOffset = 0;
      refineBtn.disabled = true;
    });
  });

  resultsContainer.addEventListener('click', event => {
    const button = event.target.closest('.copy-btn');
    if (!button) return;
    const draft = latestDrafts[Number(button.dataset.index)];
    if (draft) copyText(draft.text, button);
  });

  byId('copy-all-btn').addEventListener('click', event => {
    const text = latestDrafts.map((draft, index) => `${index + 1}. ${draft.label}\n${draft.text}`).join('\n\n');
    if (text) copyText(text, event.currentTarget);
  });

  byId('select-all-btn').addEventListener('click', () => {
    const selection = window.getSelection?.();
    if (!selection) return;
    selection.removeAllRanges();
    const range = document.createRange();
    range.selectNodeContents(resultsContainer);
    selection.addRange(range);
  });

  byId('download-results-btn').addEventListener('click', () => {
    if (!latestDrafts.length) return;
    const text = latestDrafts.map((draft, index) =>
      `${index + 1}. ${draft.label}\n${draft.text}${draft.reviewNotes.length ? `\nReview: ${draft.reviewNotes.join(' ')}` : ''}`
    ).join('\n\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'value-proposition-drafts.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.simpleOnlineToolAnalytics?.trackAction('download');
  });

  checkFormValidity();
}
