import { convertAllCases, convertCase } from "./engine.js";

export function render() {
  return \`
    <div class="case-converter-tool">
      <div class="tool-container">
        <div class="tool-interface">
          <div class="tool-main">
            <div class="form-section">
              <div class="section-title">Enter text or an identifier</div>
              <div class="form-group">
                <label for="case-input">Text to convert</label>
                <textarea id="case-input" maxlength="250000" placeholder="Try: XMLHttpRequest, customer_shipping_address, or a sentence to format..." rows="7"></textarea>
                <div class="case-input-meta">
                  <span><strong id="char-count">0</strong> characters</span>
                  <span><strong id="word-count">0</strong> words</span>
                  <span>Up to 250,000 characters</span>
                </div>
              </div>
              <div class="form-group">
                <label>Choose the main output</label>
                <div class="option-buttons" role="group" aria-label="Case conversion formats">
                  <button type="button" class="btn btn-secondary case-btn active" data-case="sentence" aria-pressed="true">Sentence case</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="lower" aria-pressed="false">lowercase</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="upper" aria-pressed="false">UPPERCASE</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="title" aria-pressed="false">Title Case</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="inverted" aria-pressed="false">Inverted case</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="camel" aria-pressed="false">camelCase</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="pascal" aria-pressed="false">PascalCase</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="snake" aria-pressed="false">snake_case</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="constant" aria-pressed="false">CONSTANT_CASE</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="kebab" aria-pressed="false">kebab-case</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="dot" aria-pressed="false">dot.case</button>
                  <button type="button" class="btn btn-secondary case-btn" data-case="path" aria-pressed="false">path/case</button>
                </div>
              </div>
              <div class="form-group">
                <label for="case-output">Selected result</label>
                <textarea id="case-output" readonly rows="5" placeholder="Your converted text will appear here..." aria-live="polite"></textarea>
              </div>
              <div class="form-actions">
                <button type="button" id="copy-btn" class="btn btn-primary">Copy selected result</button>
                <button type="button" id="download-btn" class="btn btn-secondary">Download selected .txt</button>
                <button type="button" id="clear-btn" class="btn btn-secondary">Clear all</button>
              </div>
              <p id="case-status" class="case-status" role="status" aria-live="polite"></p>
            </div>
          </div>
          <div class="tool-results">
            <div class="section-title">Compare all 12 formats</div>
            <p class="case-results-intro">Enter text once, then copy the exact format you need. Naming-convention outputs are generated line by line.</p>
            <div id="case-results" class="case-results-grid">
              <p class="placeholder-text">Your 12 format previews will appear here.</p>
            </div>
          </div>
        </div>
      </div>

      <div class="seo-content">
        <h2>Free Online Case Converter for Text and Code</h2>
        <p>Use this free case converter to change text between uppercase, lowercase, sentence case, Title Case, and common developer naming conventions. Enter a phrase, paragraph, variable name, or list of identifiers to compare 12 formats at once. Copy one result without repeatedly pasting the same text into separate tools.</p>
        <p>The converter includes camelCase, PascalCase, snake_case, CONSTANT_CASE, kebab-case, dot.case, and path/case for developers, alongside everyday text formats. It is useful for changing capital letters to lowercase, converting all caps to normal text, formatting headings, and standardizing names used in code, APIs, databases, CSS, configuration files, and URLs.</p>

        <h2>Convert Uppercase to Lowercase and Change Text Case</h2>
        <p>For everyday writing, choose lowercase to normalize capital letters, UPPERCASE to capitalize every letter, Sentence case to capitalize the beginning of each sentence, or Title Case to capitalize words in a heading. Inverted case switches the capitalization of each character. These options are useful when text has inconsistent capitalization, when a message was typed with Caps Lock enabled, or when headings and labels need a consistent style.</p>
        <p>Sentence case and Title Case are mechanical formatting rules, not editorial style-guide checks. Review names, acronyms, abbreviations, and specialized terminology after conversion. The tool does not decide whether a word should remain capitalized based on its meaning.</p>

        <h2>Developer Case Converter: camelCase, snake_case, PascalCase and More</h2>
        <p>Different programming languages and systems use different identifier conventions. camelCase is common for JavaScript variables and object properties. PascalCase is widely used for class names and component names. snake_case is common in Python code and database fields. CONSTANT_CASE is often used for environment variables and constants. kebab-case is useful for CSS class names, package names, and URL paths. dot.case and path/case provide additional formats for configuration keys and hierarchical names.</p>
        <p>The identifier converter recognizes spaces, punctuation, underscores, hyphens, dots, and slashes as separators. It also detects common uppercase/lowercase transitions, including acronym boundaries. For example, <code>XMLHttpRequest</code> is split into the words XML and Http and Request before being converted. Digits stay attached to their neighboring word unless a separator or capitalization boundary indicates a new word. Review domain-specific abbreviations and unusual identifiers before using the output in production code.</p>

        <h2>How to Use the Text Case Converter</h2>
        <ol>
          <li>Paste or type up to 250,000 characters into the input field.</li>
          <li>Choose a main output format, or compare all 12 previews below.</li>
          <li>Review the result, especially acronyms, proper nouns, punctuation, and identifier boundaries.</li>
          <li>Copy the selected result or use the individual copy button on any format preview.</li>
          <li>Select another format to switch the main result, or clear the input to start again.</li>
        </ol>
        <p>Multiline input is retained as separate lines. Each line is converted independently for developer naming formats, so a pasted list of identifiers remains a list rather than becoming one long identifier. Empty lines are retained. The character and word counters update as you type.</p>

        <h2>Who Uses a Case Converter?</h2>
        <ul>
          <li><strong>Developers:</strong> convert variable names, API fields, database columns, CSS classes, and environment-variable names between conventions.</li>
          <li><strong>Writers and editors:</strong> normalize capitalization, prepare headings, and change all-caps passages into more readable text.</li>
          <li><strong>SEO and content teams:</strong> standardize capitalization in titles, headings, labels, and text snippets. Use a dedicated slug workflow when you need to remove stop words or create a URL-safe slug.</li>
          <li><strong>Data and operations teams:</strong> standardize lists of field names or labels before moving data between systems.</li>
          <li><strong>Students and everyday users:</strong> fix accidental capitalization and format text for documents, presentations, and messages.</li>
        </ul>

        <h2>Frequently Asked Questions</h2>
        <h3>What case formats does this tool support?</h3>
        <p>It supports 12 formats: Sentence case, lowercase, UPPERCASE, Title Case, Inverted case, camelCase, PascalCase, snake_case, CONSTANT_CASE, kebab-case, dot.case, and path/case.</p>
        <h3>Can I convert camelCase to snake_case?</h3>
        <p>Yes. Paste an existing identifier such as <code>customerShippingAddress</code> and copy the snake_case preview. The same input also produces PascalCase, CONSTANT_CASE, kebab-case, dot.case, and other formats.</p>
        <h3>Does it recognize acronyms such as HTTP or XML?</h3>
        <p>The word splitter recognizes common acronym-to-word transitions, such as <code>XMLParser</code>. It applies consistent mechanical rules; review special brand names and abbreviations whose capitalization must be preserved exactly.</p>
        <h3>Can I convert multiple lines?</h3>
        <p>Yes. The converter processes each line independently for naming formats and retains line breaks, making it suitable for lists of variable names or headings.</p>
        <h3>Does it support international characters?</h3>
        <p>Letter case changes use Unicode-aware JavaScript casing and identifier splitting recognizes Unicode letters and numbers. Language-specific title conventions and semantic capitalization are not inferred.</p>
        <h3>Is my text uploaded?</h3>
        <p>Text conversion runs in your browser. The converter does not need to upload the text to a conversion API. Avoid entering information into any online tool unless you are comfortable processing it in your browser environment.</p>

        <h2>Related Text Tools</h2>
        <p>Use the <a href="/tools/word-counter/">Word Counter</a> to check the length of your text, or the <a href="/tools/text-to-json-converter/">Text to JSON Converter</a> and <a href="/tools/json-to-text-converter/">JSON to Text Converter</a> when you need to transform structured data. Each tool is designed for a different step in a text workflow.</p>
      </div>
    </div>
  \`;
}

export function init() {
  const input = document.getElementById("case-input");
  const output = document.getElementById("case-output");
  const charCount = document.getElementById("char-count");
  const wordCount = document.getElementById("word-count");
  const buttons = Array.from(document.querySelectorAll(".case-btn"));
  const results = document.getElementById("case-results");
  const status = document.getElementById("case-status");
  const copyButton = document.getElementById("copy-btn");
  const clearButton = document.getElementById("clear-btn");
  const downloadButton = document.getElementById("download-btn");
  let selectedFormat = "sentence";
  let debounceTimer = null;
  let hasStarted = false;

  function copyText(value) {
    if (!value) {
      status.textContent = "Enter text before copying a result.";
      return Promise.resolve(false);
    }
    const fallback = () => {
      const helper = document.createElement("textarea");
      helper.value = value;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      const copied = document.execCommand("copy");
      helper.remove();
      return copied;
    };
    try {
      if (navigator.clipboard?.writeText) {
        return navigator.clipboard.writeText(value).then(() => true).catch(fallback);
      }
    } catch {
      return Promise.resolve(fallback());
    }
    return Promise.resolve(fallback());
  }

  function updateSelectedOutput() {
    output.value = convertCase(input.value, selectedFormat);
  }

  function renderResults() {
    const value = input.value;
    if (value) window.simpleOnlineToolAnalytics?.trackComplete("convert");
    charCount.textContent = value.length.toLocaleString();
    wordCount.textContent = value.trim() ? (value.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || []).length.toLocaleString() : "0";
    updateSelectedOutput();
    results.replaceChildren();

    if (!value) {
      const placeholder = document.createElement("p");
      placeholder.className = "placeholder-text";
      placeholder.textContent = "Your 12 format previews will appear here.";
      results.appendChild(placeholder);
      status.textContent = "";
      return;
    }

    const fragment = document.createDocumentFragment();
    convertAllCases(value).forEach(item => {
      const card = document.createElement("article");
      card.className = "case-result-card";
      card.dataset.format = item.id;
      card.classList.toggle("is-selected", item.id === selectedFormat);

      const heading = document.createElement("div");
      heading.className = "case-result-heading";
      const title = document.createElement("h3");
      title.textContent = item.label;
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "btn btn-secondary case-copy-btn";
      copy.dataset.format = item.id;
      copy.textContent = "Copy";
      copy.setAttribute("aria-label", "Copy " + item.label + " result");
      heading.append(title, copy);

      const preview = document.createElement("pre");
      preview.className = "case-result-value";
      preview.textContent = item.value;
      card.append(heading, preview);
      fragment.appendChild(card);
    });
    results.appendChild(fragment);
    status.textContent = "Showing all 12 formats.";
  }

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      selectedFormat = button.dataset.case;
      buttons.forEach(item => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.classList.toggle("btn-primary", active);
        item.classList.toggle("btn-secondary", !active);
        item.setAttribute("aria-pressed", String(active));
      });
      updateSelectedOutput();
      results.querySelectorAll(".case-result-card").forEach(card => {
        card.classList.toggle("is-selected", card.dataset.format === selectedFormat);
      });
    });
  });

  input.addEventListener("input", () => {
    if (input.value && !hasStarted) {
      hasStarted = true;
      window.simpleOnlineToolAnalytics?.trackStart();
    }
    if (debounceTimer) clearTimeout(debounceTimer);
    if (input.value.length > 10000) {
      status.textContent = "Updating previews…";
      debounceTimer = setTimeout(renderResults, 180);
    } else {
      renderResults();
    }
  });

  results.addEventListener("click", async event => {
    const button = event.target.closest(".case-copy-btn");
    if (!button) return;
    const card = button.closest(".case-result-card");
    const value = card?.querySelector(".case-result-value")?.textContent || "";
    const copied = await copyText(value);
    if (copied) {
      button.textContent = "Copied";
      status.textContent = button.getAttribute("aria-label") + " copied.";
      window.simpleOnlineToolAnalytics?.trackAction("copy");
      setTimeout(() => { button.textContent = "Copy"; }, 1600);
    } else {
      status.textContent = "Copy was not available in this browser. Select the preview text and copy it manually.";
    }
  });

  copyButton.addEventListener("click", async () => {
    const copied = await copyText(output.value);
    if (copied) {
      status.textContent = "Selected result copied.";
      window.simpleOnlineToolAnalytics?.trackAction("copy");
    } else {
      status.textContent = "Copy was not available in this browser. Select the result and copy it manually.";
    }
  });

  downloadButton.addEventListener("click", () => {
    if (!output.value) {
      status.textContent = "Enter text before downloading a result.";
      return;
    }
    const blob = new Blob([output.value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "case-conversion-" + selectedFormat + ".txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = "Selected result downloaded.";
    window.simpleOnlineToolAnalytics?.trackAction("download");
  });

  clearButton.addEventListener("click", () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    input.value = "";
    renderResults();
    input.focus();
  });

  renderResults();
  return () => {
    if (debounceTimer) clearTimeout(debounceTimer);
  };
}
