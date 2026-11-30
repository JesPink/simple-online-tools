import { analyzeText, formatDuration } from "./engine.js";

export function render() {
  return `
    <div class="word-counter-tool">
      <div class="tool-container">
        <div class="tool-interface">
          <div class="tool-main">
            <div class="form-section">
              <div class="section-title">Enter or import your text</div>
              <div class="form-group">
                <label for="text-input">Text to count</label>
                <textarea id="text-input" class="text-input" placeholder="Type or paste an essay, article, document, social post, or any other text to see instant statistics..." rows="12" spellcheck="true"></textarea>
                <div class="wc-input-meta">
                  <span><strong id="live-word-count">0</strong> words</span>
                  <span><strong id="live-char-count">0</strong> characters</span>
                  <span id="analysis-status" role="status" aria-live="polite">Ready to count</span>
                </div>
              </div>
              <div class="wc-file-row">
                <label for="text-file" class="btn btn-secondary">Import a text file</label>
                <input id="text-file" type="file" accept=".txt,.md,.csv,.json,.html,.htm,.xml,.log,text/plain,text/markdown,text/csv,application/json,text/html" />
                <span class="wc-file-help">TXT, Markdown, CSV, JSON, HTML, XML or LOG · up to 10 MB</span>
              </div>
              <div class="wc-targets">
                <div class="wc-target">
                  <label for="word-goal">Word goal or limit</label>
                  <input id="word-goal" type="number" min="1" max="10000000" inputmode="numeric" placeholder="e.g. 1,000" />
                  <div class="wc-progress-track" role="progressbar" aria-label="Word goal progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="word-goal-bar">
                    <span id="word-goal-fill"></span>
                  </div>
                  <p id="word-goal-status" class="wc-target-status">Set a word goal to track your progress.</p>
                </div>
                <div class="wc-target">
                  <label for="character-limit">Character limit</label>
                  <input id="character-limit" type="number" min="1" max="10000000" inputmode="numeric" placeholder="e.g. 280" />
                  <div class="wc-progress-track" role="progressbar" aria-label="Character limit progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="character-limit-bar">
                    <span id="character-limit-fill"></span>
                  </div>
                  <p id="character-limit-status" class="wc-target-status">Set a character limit to check your text.</p>
                </div>
              </div>
              <div class="form-actions wc-actions">
                <button type="button" id="copy-stats-btn" class="btn btn-primary">Copy statistics</button>
                <button type="button" id="download-stats-btn" class="btn btn-secondary">Download report (CSV)</button>
                <button type="button" id="clear-btn" class="btn btn-secondary">Clear text</button>
              </div>
              <p id="wc-feedback" class="wc-feedback" role="status" aria-live="polite"></p>
            </div>
          </div>

          <div class="tool-results">
            <div class="section-title">Live text statistics</div>
            <div class="stats-grid wc-stats-grid">
              <div class="stat-card"><div class="stat-number" id="word-count">0</div><div class="stat-label">Words</div></div>
              <div class="stat-card"><div class="stat-number" id="char-count">0</div><div class="stat-label">Characters</div></div>
              <div class="stat-card"><div class="stat-number" id="char-count-no-spaces">0</div><div class="stat-label">Characters (no spaces)</div></div>
              <div class="stat-card"><div class="stat-number" id="letter-count">0</div><div class="stat-label">Letters</div></div>
              <div class="stat-card"><div class="stat-number" id="number-count">0</div><div class="stat-label">Numbers</div></div>
              <div class="stat-card"><div class="stat-number" id="punctuation-count">0</div><div class="stat-label">Punctuation</div></div>
              <div class="stat-card"><div class="stat-number" id="symbol-count">0</div><div class="stat-label">Symbols</div></div>
              <div class="stat-card"><div class="stat-number" id="whitespace-count">0</div><div class="stat-label">Whitespace</div></div>
              <div class="stat-card"><div class="stat-number" id="other-character-count">0</div><div class="stat-label">Other characters</div></div>
              <div class="stat-card"><div class="stat-number" id="sentence-count">0</div><div class="stat-label">Sentences</div></div>
              <div class="stat-card"><div class="stat-number" id="paragraph-count">0</div><div class="stat-label">Paragraphs</div></div>
              <div class="stat-card"><div class="stat-number" id="unique-words">0</div><div class="stat-label">Unique words</div></div>
              <div class="stat-card"><div class="stat-number" id="line-count">0</div><div class="stat-label">Non-empty lines</div></div>
              <div class="stat-card"><div class="stat-number" id="avg-words-sentence">0</div><div class="stat-label">Average words / sentence</div></div>
              <div class="stat-card"><div class="stat-number" id="longest-sentence">0</div><div class="stat-label">Longest sentence (words)</div></div>
              <div class="stat-card"><div class="stat-number" id="shortest-sentence">0</div><div class="stat-label">Shortest sentence (words)</div></div>
            </div>

            <div class="wc-time-grid">
              <div class="wc-time-card">
                <span class="wc-time-label">Estimated reading time</span>
                <strong id="reading-time">0:00</strong>
                <span>238 words per minute</span>
              </div>
              <div class="wc-time-card">
                <span class="wc-time-label">Estimated speaking time</span>
                <strong id="speaking-time">0:00</strong>
                <span>130 words per minute</span>
              </div>
            </div>

            <section class="wc-frequency" aria-labelledby="wc-frequency-title">
              <h3 id="wc-frequency-title">Most frequent words</h3>
              <p>See which meaningful words appear most often. Common English function words are excluded from this quick list.</p>
              <ol id="top-words" class="wc-frequency-list"><li class="wc-empty">Your most frequent words will appear here.</li></ol>
            </section>
          </div>
        </div>
      </div>

      <div class="seo-content">
        <h2>Free Online Word Counter and Character Counter</h2>
        <p>Count words and characters online with instant results as you type or paste. This free word counter also measures sentences, paragraphs, unique words, lines, average sentence length, and estimated reading and speaking time. Use it to check an essay, article, report, email, website copy, social media post, or any other text without opening a separate writing application.</p>
        <p>The character counter shows total characters and characters without spaces, plus a breakdown of letters, numbers, punctuation, symbols, whitespace, and other characters. Set a word goal or character limit to check whether your text is under, over, or on target. Import supported text files and download a CSV report of the results. Text analysis happens locally in your browser.</p>
        <p>Use the letter counter to count alphabetic characters, the number counter to count numeric characters, or the symbol counter to review punctuation and symbols separately. Each visible grapheme is assigned to one category, so emoji and accented letters are handled more consistently than raw code-unit counts.</p>

        <h2>What Does This Word Count Tool Measure?</h2>
        <ul>
          <li><strong>Word count:</strong> counts words while ignoring punctuation-only marks and separating words at natural language boundaries.</li>
          <li><strong>Character count:</strong> counts visible characters, including spaces, punctuation, line breaks, and emoji. A second count excludes whitespace.</li>
          <li><strong>Letter, number, and symbol counts:</strong> separates alphabetic graphemes, numeric graphemes, punctuation, symbols, whitespace, and other characters for a more detailed character breakdown.</li>
          <li><strong>Sentence count:</strong> uses browser language segmentation to identify sentence boundaries, including common abbreviations more intelligently than simply splitting at every period.</li>
          <li><strong>Paragraph count:</strong> counts non-empty text blocks separated by blank lines.</li>
          <li><strong>Unique words:</strong> counts distinct words without treating uppercase and lowercase versions as different words.</li>
          <li><strong>Sentence statistics:</strong> shows average, shortest, and longest sentence lengths in words.</li>
          <li><strong>Reading and speaking time:</strong> estimates duration using 238 words per minute for reading and 130 words per minute for speaking.</li>
          <li><strong>Word frequency:</strong> highlights the most repeated meaningful words to help review repetition and content emphasis.</li>
        </ul>

        <h2>Online Character Counter: Count Characters With or Without Spaces</h2>
        <p>The detailed character breakdown also works as a letter counter, number counter, punctuation counter, and symbol counter. Categories are counted as visible grapheme characters; whitespace includes spaces, tabs, and line breaks.</p>
        <p>Use the character counter to measure the exact length of a title, caption, message, description, or paragraph. Characters includes letters, numbers, punctuation, spaces, and line breaks. Characters (no spaces) excludes all whitespace, including tabs and new lines. This makes it easier to compare a form's total character allowance with a rule that counts only non-space characters.</p>
        <p>Emoji and combined accented letters are counted as visible grapheme characters in browsers that support international grapheme segmentation. This is more representative of what a reader sees than counting UTF-16 code units, although some publishing platforms apply their own rules for emoji, links, and special symbols.</p>

        <h2>Sentence Counter and Paragraph Counter</h2>
        <p>The sentence counter estimates how many sentences are in the text, while the paragraph counter counts non-empty blocks separated by blank lines. Review average sentence length to spot dense passages, and compare the longest and shortest sentences when editing an essay, article, or report. Automatic sentence boundaries can still be affected by abbreviations, lists, headings, and technical writing.</p>

        <h2>Reading Time Calculator and Speaking Time Estimate</h2>
        <p>Estimate how long a reader may need to finish an article or how long a script may take to deliver aloud. Reading time uses 238 words per minute and speaking time uses 130 words per minute as general reference rates. Use the estimates to plan article length, presentations, speeches, lessons, and video scripts; your actual pace will vary.</p>

        <h2>Unique Word Counter and Word Frequency</h2>
        <p>The unique word count shows how many distinct terms appear in your text, treating uppercase and lowercase forms as the same word. The frequent-word list highlights repeated terms and excludes common English function words from that list. Use these results to notice repetition and review topic vocabulary, not as a substitute for a full keyword-density or semantic SEO analysis.</p>

        <h2>Check Word Limits and Character Limits</h2>
        <p>Use the word goal field to set an essay, assignment, article, or report target. The progress indicator updates as you edit and shows how many words remain or how far you are over the limit. Use the character limit field for short-form writing, captions, titles, descriptions, messages, and other text with a fixed character allowance. Both checks update live and can be used together.</p>
        <p>For social platforms and publishing systems, confirm the current limit in the destination platform before posting. Limits can change, and some services count links, emoji, or special characters differently. This counter reports the text you provide using its displayed character-count rules.</p>

        <h2>Word Counter for Essays, Google Docs, and Documents</h2>
        <p>Students can use the essay word counter to check assignment requirements, compare a draft with its target, and review sentence and paragraph structure. Writers and editors can check article length, average sentence length, and repeated vocabulary. Content and SEO teams can inspect word frequency and character limits before publishing.</p>
        <p>To count words in Google Docs, open the document and choose <strong>Tools → Word count</strong>, or use the word-count shortcut shown by Google Docs for your device. To use this online word counter with a Google Docs draft, copy the text and paste it into the editor above. This tool does not connect to or read your Google Drive account.</p>
        <p>You can also import supported plain-text formats such as TXT, Markdown, CSV, JSON, HTML, XML, and LOG. For PDF or Word documents, copy the document text into the editor before counting it.</p>
        <p>To use this as a website word counter or webpage word counter, select and copy the visible text from the page, then paste it into the editor. The tool counts the text you provide; it does not crawl a website or fetch a URL automatically.</p>

        <h2>How to Use the Online Word Counter</h2>
        <ol>
          <li>Type or paste your text into the editor, or import a supported text file.</li>
          <li>Review the live word, character, sentence, paragraph, and other text statistics.</li>
          <li>Enter a word goal or character limit if you need to meet a specific requirement.</li>
          <li>Check reading time, speaking time, sentence lengths, and frequently used words.</li>
          <li>Copy the statistics or download a CSV report for your records.</li>
        </ol>

        <h2>How Are Words and Characters Counted?</h2>
        <p>Word boundaries are determined with the browser's international text segmentation support where available. This helps handle contractions, punctuation, accented letters, and writing systems that do not separate every word with spaces. Character counts use visible grapheme units, so a combined accented character or emoji sequence is counted as one character where browser support is available. Character count without spaces excludes whitespace characters, including spaces, tabs, and line breaks.</p>
        <p>Sentence and reading-time results are estimates intended to help review text. Abbreviations, quotations, lists, code, tables, and specialized writing can affect automatic segmentation. Always use the word-count rules specified by your school, publisher, or platform when an exact official count is required.</p>

        <h2>Frequently Asked Questions</h2>
        <h3>Is this word counter free?</h3>
        <p>Yes. You can count words, characters, sentences, paragraphs, and other text statistics for free without creating an account.</p>
        <h3>What is the difference between word count and character count?</h3>
        <p>Word count measures the number of words in your text. Character count measures letters, numbers, punctuation, spaces, and line breaks. Use the separate count without spaces when a form or assignment excludes whitespace.</p>
        <h3>Can I count characters including spaces?</h3>
        <p>Yes. The Characters result includes spaces and other whitespace. Characters (no spaces) excludes whitespace so you can compare both totals.</p>
        <h3>Can I set a word limit?</h3>
        <p>Yes. Enter a target in Word goal or limit to see your progress and the number of words remaining or exceeded. You can also set a separate character limit.</p>
        <h3>How is reading time calculated?</h3>
        <p>Reading time is estimated at 238 words per minute. Speaking time is estimated at 130 words per minute. These are general reference speeds; actual reading and speaking pace varies by person and material.</p>
        <h3>Can I use this as an essay word counter?</h3>
        <p>Yes. Paste your essay, set the required word goal, and monitor the live count. You can also review paragraph count, sentence lengths, and repeated words.</p>
        <h3>Does this word counter work with Google Docs?</h3>
        <p>Copy your text from Google Docs and paste it here to see the additional statistics. Google Docs also has its own word count under Tools → Word count.</p>
        <h3>Can I count a PDF or Word document?</h3>
        <p>Copy the document text and paste it into the editor. This version imports text-based files such as TXT, Markdown, CSV, JSON, HTML, XML, and LOG.</p>
        <h3>Is my text uploaded or saved?</h3>
        <p>No. Counting and file reading happen in your browser. The text is not sent to a word-count API or stored by this tool. The CSV report is generated locally when you choose to download it.</p>
        <h3>Does it support languages other than English?</h3>
        <p>The counter uses browser language segmentation for Unicode text, including accented Latin characters and many non-Latin writing systems. Segmentation quality can vary by language and browser.</p>

        <h2>Related Text Tools</h2>
        <p>Use the <a href="/tools/case-converter/">Case Converter</a> to change text capitalization and developer naming formats, or the <a href="/tools/passive-voice-detector/">Passive Voice Detector</a> to review possible passive constructions in your writing.</p>
      </div>
    </div>
  `;
}

export async function init() {
  const textInput = document.getElementById("text-input");
  const fileInput = document.getElementById("text-file");
  const clearBtn = document.getElementById("clear-btn");
  const copyStatsBtn = document.getElementById("copy-stats-btn");
  const downloadStatsBtn = document.getElementById("download-stats-btn");
  const feedback = document.getElementById("wc-feedback");
  const analysisStatus = document.getElementById("analysis-status");
  const wordGoalInput = document.getElementById("word-goal");
  const characterLimitInput = document.getElementById("character-limit");

  const fields = {
    words: "word-count",
    characters: "char-count",
    charactersNoSpaces: "char-count-no-spaces",
    letters: "letter-count",
    numbers: "number-count",
    punctuation: "punctuation-count",
    symbols: "symbol-count",
    whitespace: "whitespace-count",
    otherCharacters: "other-character-count",
    sentences: "sentence-count",
    paragraphs: "paragraph-count",
    uniqueWords: "unique-words",
    lines: "line-count",
    averageWordsPerSentence: "avg-words-sentence",
    longestSentence: "longest-sentence",
    shortestSentence: "shortest-sentence"
  };
  const elements = Object.fromEntries(Object.entries(fields).map(([key, id]) => [key, document.getElementById(id)]));
  let currentStats = analyzeText("");
  let updateTimer = null;
  let completionTimer = null;
  let hasStarted = false;

  function number(value) {
    return Number(value || 0).toLocaleString();
  }

  function updateTarget(input, fill, bar, status, count, unit) {
    const target = Number(input.value);
    if (!Number.isFinite(target) || target <= 0) {
      fill.style.width = "0%";
      bar.setAttribute("aria-valuenow", "0");
      status.textContent = "Set a " + unit + " goal to track your progress.";
      return;
    }
    const percent = Math.min(100, count / target * 100);
    fill.style.width = percent + "%";
    bar.setAttribute("aria-valuenow", String(Math.round(percent)));
    const difference = target - count;
    status.textContent = difference > 0
      ? number(difference) + " " + unit + (difference === 1 ? "" : "s") + " remaining (" + Math.floor(percent) + "% complete)."
      : difference < 0
        ? number(Math.abs(difference)) + " " + unit + (Math.abs(difference) === 1 ? "" : "s") + " over the limit."
        : "You reached your " + unit + " goal.";
  }

  function updateTargets() {
    updateTarget(wordGoalInput, document.getElementById("word-goal-fill"), document.getElementById("word-goal-bar"), document.getElementById("word-goal-status"), currentStats.words, "word");
    updateTarget(characterLimitInput, document.getElementById("character-limit-fill"), document.getElementById("character-limit-bar"), document.getElementById("character-limit-status"), currentStats.characters, "character");
  }

  function renderFrequency(items) {
    const list = document.getElementById("top-words");
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("li");
      empty.className = "wc-empty";
      empty.textContent = "Your most frequent words will appear here.";
      list.appendChild(empty);
      return;
    }
    for (const item of items) {
      const li = document.createElement("li");
      const word = document.createElement("span");
      word.textContent = item.word;
      const count = document.createElement("strong");
      count.textContent = number(item.count);
      li.append(word, count);
      list.appendChild(li);
    }
  }

  function updateStats() {
    const text = textInput.value;
    currentStats = analyzeText(text);
    for (const [key, element] of Object.entries(elements)) {
      const value = currentStats[key];
      element.textContent = key === "averageWordsPerSentence"
        ? (value ? value.toFixed(1) : "0")
        : number(value);
    }
    document.getElementById("reading-time").textContent = formatDuration(currentStats.readingSeconds);
    document.getElementById("speaking-time").textContent = formatDuration(currentStats.speakingSeconds);
    document.getElementById("live-word-count").textContent = number(currentStats.words);
    document.getElementById("live-char-count").textContent = number(currentStats.characters);
    updateTargets();
    renderFrequency(currentStats.topWords);
    analysisStatus.textContent = text.trim() ? "Updated just now" : "Ready to count";
  }

  function scheduleCompletion() {
    if (completionTimer) clearTimeout(completionTimer);
    completionTimer = setTimeout(() => {
      if (textInput.value.trim()) window.simpleOnlineToolAnalytics?.trackComplete("analyze");
    }, 800);
  }

  function scheduleUpdate() {
    scheduleCompletion();
    if (updateTimer) clearTimeout(updateTimer);
    if (textInput.value.length > 20000) {
      analysisStatus.textContent = "Updating statistics…";
      updateTimer = setTimeout(updateStats, 100);
    } else {
      updateStats();
    }
  }

  function copyText(value) {
    const fallback = () => {
      const helper = document.createElement("textarea");
      helper.value = value;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      const success = document.execCommand("copy");
      helper.remove();
      return success;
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

  function getStatisticsText() {
    const labels = [
      ["Words", currentStats.words],
      ["Characters", currentStats.characters],
      ["Characters (no spaces)", currentStats.charactersNoSpaces],
      ["Letters", currentStats.letters],
      ["Numbers", currentStats.numbers],
      ["Punctuation", currentStats.punctuation],
      ["Symbols", currentStats.symbols],
      ["Whitespace", currentStats.whitespace],
      ["Other characters", currentStats.otherCharacters],
      ["Sentences", currentStats.sentences],
      ["Paragraphs", currentStats.paragraphs],
      ["Unique words", currentStats.uniqueWords],
      ["Non-empty lines", currentStats.lines],
      ["Average words per sentence", currentStats.averageWordsPerSentence.toFixed(1)],
      ["Longest sentence (words)", currentStats.longestSentence],
      ["Shortest sentence (words)", currentStats.shortestSentence],
      ["Reading time", formatDuration(currentStats.readingSeconds)],
      ["Speaking time", formatDuration(currentStats.speakingSeconds)]
    ];
    const frequent = currentStats.topWords.map(item => item.word + ": " + item.count).join("\n");
    return "Text Statistics\n" + labels.map(([label, value]) => label + ": " + value).join("\n") + (frequent ? "\n\nMost Frequent Words\n" + frequent : "");
  }

  function csvCell(value) {
    let text = String(value);
    if (typeof value === "string" && /^[\s]*[=+@-]/u.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }

  textInput.addEventListener("input", () => {
    if (textInput.value.trim() && !hasStarted) {
      hasStarted = true;
      window.simpleOnlineToolAnalytics?.trackStart();
    }
    scheduleUpdate();
  });

  wordGoalInput.addEventListener("input", updateTargets);
  characterLimitInput.addEventListener("input", updateTargets);

  async function readImportedText(file) {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
      return new TextDecoder("utf-16le").decode(buffer.slice(2));
    }
    if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
      return new TextDecoder("utf-16be").decode(buffer.slice(2));
    }
    return new TextDecoder("utf-8").decode(buffer);
  }

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      feedback.textContent = "Choose a text file smaller than 10 MB.";
      fileInput.value = "";
      return;
    }
    if (!/\.(txt|md|csv|json|html?|xml|log)$/i.test(file.name)) {
      feedback.textContent = "Unsupported file type. Import TXT, Markdown, CSV, JSON, HTML, XML or LOG.";
      fileInput.value = "";
      return;
    }
    try {
      let text = await readImportedText(file);
      if (/\.html?$/i.test(file.name)) {
        const parsed = new DOMParser().parseFromString(text, "text/html");
        parsed.querySelectorAll("script,style,noscript,template").forEach(node => node.remove());
        const blockTags = new Set(["ADDRESS", "ARTICLE", "ASIDE", "BLOCKQUOTE", "DIV", "DL", "DT", "DD", "FIELDSET", "FIGCAPTION", "FIGURE", "FOOTER", "FORM", "H1", "H2", "H3", "H4", "H5", "H6", "HEADER", "HR", "LI", "MAIN", "NAV", "OL", "P", "PRE", "SECTION", "TABLE", "TD", "TH", "TR", "UL"]);
        function extractHtmlText(node) {
          if (node.nodeType === 3) return node.nodeValue || "";
          if (node.nodeType !== 1) return "";
          const tag = node.tagName.toUpperCase();
          if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"].includes(tag)) return "";
          if (tag === "BR") return "\n";
          const content = Array.from(node.childNodes).map(extractHtmlText).join("");
          return blockTags.has(tag) ? "\n\n" + content + "\n\n" : content;
        }
        text = extractHtmlText(parsed.body)
          .replace(/[ \t]+\n/gu, "\n")
          .replace(/\n{3,}/gu, "\n\n")
          .trim();
      } else if (/\.xml$/i.test(file.name)) {
        const parsed = new DOMParser().parseFromString(text, "application/xml");
        if (parsed.querySelector("parsererror")) throw new Error("Invalid XML");
        const walker = parsed.createTreeWalker(parsed.documentElement, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        while (walker.nextNode()) {
          const value = walker.currentNode.nodeValue?.trim();
          if (value) textNodes.push(value);
        }
        text = textNodes.join(" ");
      }
      textInput.value = text;
      if (text.trim() && !hasStarted) {
        hasStarted = true;
        window.simpleOnlineToolAnalytics?.trackStart();
      }
      updateStats();
      scheduleCompletion();
      feedback.textContent = "Imported " + file.name + ".";
      window.simpleOnlineToolAnalytics?.trackAction("import");
    } catch {
      feedback.textContent = "This file could not be read. Try saving it as UTF-8 text and importing again.";
    } finally {
      fileInput.value = "";
    }
  });

  copyStatsBtn.addEventListener("click", async () => {
    const copied = await copyText(getStatisticsText());
    feedback.textContent = copied ? "Statistics copied." : "Copy is unavailable. Select and copy the statistics manually.";
    if (copied) window.simpleOnlineToolAnalytics?.trackAction("copy");
  });

  downloadStatsBtn.addEventListener("click", () => {
    const rows = [["Metric", "Value"], ["Words", currentStats.words], ["Characters", currentStats.characters], ["Characters (no spaces)", currentStats.charactersNoSpaces], ["Letters", currentStats.letters], ["Numbers", currentStats.numbers], ["Punctuation", currentStats.punctuation], ["Symbols", currentStats.symbols], ["Whitespace", currentStats.whitespace], ["Other characters", currentStats.otherCharacters], ["Sentences", currentStats.sentences], ["Paragraphs", currentStats.paragraphs], ["Unique words", currentStats.uniqueWords], ["Non-empty lines", currentStats.lines], ["Average words per sentence", currentStats.averageWordsPerSentence.toFixed(1)], ["Longest sentence (words)", currentStats.longestSentence], ["Shortest sentence (words)", currentStats.shortestSentence], ["Reading time (mm:ss)", formatDuration(currentStats.readingSeconds)], ["Speaking time (mm:ss)", formatDuration(currentStats.speakingSeconds)]];
    if (currentStats.topWords.length) {
      rows.push(["", ""], ["Most frequent words", "Count"]);
      currentStats.topWords.forEach(item => rows.push([item.word, item.count]));
    }
    const csv = rows.map(row => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "word-count-report.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    feedback.textContent = "CSV report downloaded.";
    window.simpleOnlineToolAnalytics?.trackAction("download");
  });

  clearBtn.addEventListener("click", () => {
    if (updateTimer) clearTimeout(updateTimer);
    textInput.value = "";
    feedback.textContent = "Text cleared.";
    updateStats();
    textInput.focus();
  });

  textInput.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
      event.preventDefault();
      clearBtn.click();
    }
  });

  updateStats();
  return () => {
    if (updateTimer) clearTimeout(updateTimer);
    if (completionTimer) clearTimeout(completionTimer);
  };
}
