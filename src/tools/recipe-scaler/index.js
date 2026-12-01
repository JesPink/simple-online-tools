import { scaleRecipe, formatRecipeText } from "./engine.js";

let activeDebounceTimer = null;

export function render() {
  return `
    <div class="recipe-scaler-tool">
      <div class="tool-container">
        <div class="tool-interface">
          <section class="tool-main" aria-labelledby="recipe-scaler-form-title">
            <div class="form-section">
              <div class="section-title" id="recipe-scaler-form-title">Scale your recipe</div>
              <p class="recipe-intro">Change the serving size or choose a quick multiplier. Ingredient amounts update while units and instructions stay as written.</p>
              <div class="form-group">
                <label for="recipe-title">Recipe name <span class="optional-label">(optional)</span></label>
                <input type="text" id="recipe-title" maxlength="120" placeholder="e.g. Sunday tomato pasta" autocomplete="off">
              </div>
              <div class="servings-row">
                <div class="form-group">
                  <label for="original-servings">Original servings</label>
                  <input type="number" id="original-servings" value="4" min="1" max="10000" step="1" inputmode="numeric">
                </div>
                <div class="form-group">
                  <label for="target-servings">New servings</label>
                  <input type="number" id="target-servings" value="8" min="0.01" max="10000" step="any" inputmode="decimal">
                </div>
              </div>
              <div class="quick-scale" role="group" aria-label="Quick recipe scaling">
                <span class="quick-scale-label">Quick scale</span>
                <button type="button" class="btn btn-secondary" data-factor="0.5">½× Halve</button>
                <button type="button" class="btn btn-secondary" data-factor="2">2× Double</button>
                <button type="button" class="btn btn-secondary" data-factor="3">3× Triple</button>
                <button type="button" class="btn btn-secondary" id="reset-scale">Reset 1×</button>
              </div>
              <div class="form-group">
                <div class="label-with-hint">
                  <label for="ingredients-input">Ingredients</label>
                  <span class="field-hint">One ingredient per line · amount first</span>
                </div>
                <textarea id="ingredients-input" rows="10" spellcheck="false" placeholder="2 cups all-purpose flour&#10;1 ½ tsp baking powder&#10;½ tsp salt&#10;3 large eggs&#10;¾ cup sugar&#10;115 g butter, melted&#10;2–3 ripe bananas&#10;Salt and pepper to taste"></textarea>
                <div class="input-footer">
                  <span id="line-count">0 ingredient lines</span>
                  <button type="button" class="btn btn-secondary text-button" id="load-example">Load example</button>
                </div>
              </div>
              <div class="form-options">
                <label class="checkbox-label" for="round-fractions">
                  <input type="checkbox" id="round-fractions" checked>
                  <span>Use readable kitchen fractions where close</span>
                </label>
                <span class="field-hint">Values are not rounded when that would change them too much.</span>
              </div>
              <div class="form-actions">
                <button type="button" class="btn btn-primary" id="scale-btn">Scale recipe</button>
                <button type="button" class="btn btn-secondary" id="clear-btn">Clear</button>
              </div>
              <p class="privacy-note">Your recipe is processed in this browser. It is not uploaded to a recipe database.</p>
            </div>
          </section>

          <section class="tool-results" aria-labelledby="recipe-result-title">
            <div class="section-title" id="recipe-result-title">Your scaled recipe</div>
            <div class="results-content">
              <div id="scaling-info" class="scaling-info" aria-live="polite">
                <div class="scale-factor">Scale factor <strong id="scale-factor-display">2×</strong></div>
                <div class="serving-summary" id="serving-summary">4 servings → 8 servings</div>
              </div>
              <div id="scaled-recipe" class="scaled-recipe" aria-live="polite">
                <div class="recipe-placeholder">
                  <strong>Your adjusted ingredient list will appear here.</strong>
                  <span>Enter ingredients and change the servings, or try the example.</span>
                </div>
              </div>
              <div id="review-notes" class="review-notes" hidden></div>
              <div class="result-actions">
                <button type="button" class="btn btn-primary" id="copy-btn" disabled>Copy recipe</button>
                <button type="button" class="btn btn-secondary" id="print-btn" disabled>Print</button>
                <button type="button" class="btn btn-secondary" id="download-btn" disabled>Download .txt</button>
                <button type="button" class="btn btn-secondary" id="export-btn" disabled>Export JSON</button>
              </div>
              <p class="result-footnote">Check the review notes before cooking. Scaling ingredient quantities does not automatically scale cooking time, temperature, or pan dimensions.</p>
            </div>
          </section>
        </div>

        <div class="seo-content">
          <h2>Free Recipe Scaler and Serving Size Calculator</h2>
          <p>Need to double a recipe for a dinner party, halve it for one or two people, or resize a batch for meal prep? This free recipe scaler calculates ingredient quantities from the original serving count to the number of servings you need. Paste an ingredient list, enter the servings, and get an adjusted recipe you can copy, print, or download.</p>
          <p>Use it as a <strong>recipe serving calculator</strong>, <strong>recipe adjuster</strong>, or <strong>recipe multiplier</strong>. You can scale by an exact serving ratio or use the quick half, double, and triple buttons. It works with common whole numbers, decimals, fractions, mixed numbers, Unicode fractions, and quantity ranges.</p>

          <h2>How to Double, Halve, or Resize a Recipe</h2>
          <ol>
            <li><strong>Paste the ingredients:</strong> Put one ingredient on each line, with its amount at the beginning, such as “1 ½ cups flour” or “3 eggs”.</li>
            <li><strong>Enter the original servings:</strong> Use the number of portions the source recipe makes.</li>
            <li><strong>Choose the new serving size:</strong> Enter your target portions, or select ½×, 2×, or 3×.</li>
            <li><strong>Review the scaled amounts:</strong> Quantities are recalculated and displayed with familiar fractions when a close fraction is available.</li>
            <li><strong>Keep your recipe:</strong> Copy the adjusted ingredient list, print it, or download it as a text or JSON file.</li>
          </ol>

          <h2>Recipe Scaling Examples</h2>
          <h3>Double a recipe</h3>
          <p>If a recipe serves 4 and you want 8, the scale factor is 8 ÷ 4 = 2. Two cups of flour become 4 cups, ¾ cup of sugar becomes 1 ½ cups, and 3 eggs become 6 eggs.</p>
          <h3>Halve a recipe</h3>
          <p>If a recipe serves 4 and you only need 2 portions, the scale factor is 2 ÷ 4 = 0.5. Two cups of flour become 1 cup, 1 tablespoon becomes 1 ½ teaspoons, and 3 eggs become 1 ½ eggs. Beat the egg first, then measure or weigh the portion you need.</p>
          <h3>Scale to a custom serving size</h3>
          <p>For a recipe that serves 6 when you need 10, divide 10 by 6. The calculator uses a factor of approximately 1.667 and applies it to each recognized ingredient quantity.</p>

          <h2>What Ingredient Amounts Does It Understand?</h2>
          <p>The scaler recognizes leading whole-number and decimal quantities, simple fractions such as ½ or 1/2, mixed numbers such as 1 ½ or 1 1/2, and ranges such as 2–3 cloves. It also handles common unit labels such as cups, tablespoons, teaspoons, grams, ounces, pounds, cans, cloves, and eggs. Lines without a leading quantity, such as “salt to taste”, remain unchanged and are identified for review.</p>
          <p>For package ingredients, the leading count is scaled while details inside the description are kept intact. For example, “1 (14 oz) can diced tomatoes” becomes “2 (14 oz) can diced tomatoes” when doubled. Always check package sizes and the final wording for your particular recipe.</p>

          <h2>Important: What Recipe Scaling Does Not Change</h2>
          <p>Ingredient quantities do not always behave like cooking time. This calculator does not convert between volume and weight units, and it does not adjust oven temperature, cooking time, or pan dimensions. Doubling a recipe does not mean doubling its oven time or temperature. A larger batch may need multiple pans, more space between ingredients, or a different cooking schedule. Pan dimensions, evaporation, thickness, mixing capacity, and heat distribution all affect the result.</p>
          <ul>
            <li><strong>Cooking time:</strong> Check for doneness rather than multiplying the original time by the recipe factor.</li>
            <li><strong>Oven temperature:</strong> Keep the recipe's temperature as a starting point; do not multiply it by the serving ratio.</li>
            <li><strong>Pan size:</strong> Use suitable pans and avoid overfilling. A deeper or crowded pan can cook differently.</li>
            <li><strong>Seasoning:</strong> Salt, hot spices, extracts, and strong flavorings may need gradual adjustment and tasting.</li>
            <li><strong>Baking:</strong> Baking is sensitive to ingredient ratios. Weigh ingredients when possible and review leaveners, eggs, and pan dimensions carefully.</li>
          </ul>

          <h2>Frequently Asked Questions</h2>
          <h3>How do I double a recipe?</h3>
          <p>Enter the original ingredients and serving count, then choose 2× Double or set the new servings to twice the original. The scaler multiplies each recognized leading quantity by two.</p>
          <h3>How do I halve a recipe?</h3>
          <p>Choose ½× Halve or set the new serving count to half the original. If an ingredient becomes a fraction of an egg, beat the egg and measure the amount rather than guessing.</p>
          <h3>Can I scale a recipe to any number of servings?</h3>
          <p>Yes. Enter the original serving count and the new number of servings. The calculator derives the ratio and scales the ingredient amounts, including when the target is not a simple double or half.</p>
          <h3>Does this recipe converter change cups to grams?</h3>
          <p>This recipe scaler changes quantities while keeping the units you entered. It does not convert volume to weight because ingredients have different densities; a cup of flour does not weigh the same as a cup of sugar.</p>
          <h3>Are ranges and fractions supported?</h3>
          <p>Common fractions, mixed numbers, Unicode fractions, decimals, and ranges such as 2–3 are supported at the start of an ingredient line. Lines the parser cannot confidently interpret are kept unchanged and flagged for manual review.</p>
          <h3>Does doubling a recipe double the cooking time?</h3>
          <p>No. Cooking time depends on the food, thickness, pan size, oven, and how crowded the pan is. Check the food for doneness and use a food thermometer where appropriate.</p>
          <h3>Can I save or print my adjusted recipe?</h3>
          <p>Yes. Copy the recipe, print it, download a plain-text version, or export the structured ingredient data as JSON. Recipe content is processed locally in your browser.</p>

          <h2>Use the Scaled Amounts as a Starting Point</h2>
          <p>This tool performs ingredient-quantity arithmetic; it does not test recipes or guarantee the same texture, flavor, or cooking result at every batch size. Review every line that was left unchanged, check fractional eggs and small spice amounts, and adjust cooking equipment and doneness checks to suit the larger or smaller batch.</p>
        </div>
      </div>
    </div>
  `;
}

export async function init() {
  const byId = id => document.getElementById(id);
  const titleInput = byId("recipe-title");
  const originalInput = byId("original-servings");
  const targetInput = byId("target-servings");
  const ingredientsInput = byId("ingredients-input");
  const roundInput = byId("round-fractions");
  const factorDisplay = byId("scale-factor-display");
  const servingSummary = byId("serving-summary");
  const resultNode = byId("scaled-recipe");
  const notesNode = byId("review-notes");
  const lineCount = byId("line-count");
  const copyButton = byId("copy-btn");
  const printButton = byId("print-btn");
  const downloadButton = byId("download-btn");
  const exportButton = byId("export-btn");
  let currentResult = null;
  let activeFactor = null;

  const formatServing = value => Number(value.toFixed(2)).toString();
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function setActionsEnabled(enabled) {
    [copyButton, printButton, downloadButton, exportButton].forEach(button => { button.disabled = !enabled; });
  }

  function showPlaceholder() {
    resultNode.replaceChildren();
    const wrapper = document.createElement("div");
    wrapper.className = "recipe-placeholder";
    const strong = document.createElement("strong");
    strong.textContent = "Your adjusted ingredient list will appear here.";
    const span = document.createElement("span");
    span.textContent = "Enter ingredients and change the servings, or try the example.";
    wrapper.append(strong, span);
    resultNode.append(wrapper);
    notesNode.hidden = true;
    notesNode.replaceChildren();
    setActionsEnabled(false);
    currentResult = null;
  }

  function showError(message) {
    resultNode.replaceChildren();
    const error = document.createElement("p");
    error.className = "error-message";
    error.textContent = message;
    resultNode.append(error);
    notesNode.hidden = true;
    setActionsEnabled(false);
    currentResult = null;
  }

  function renderResult(data) {
    resultNode.replaceChildren();
    const heading = document.createElement("div");
    heading.className = "recipe-header";
    const title = document.createElement("h3");
    title.textContent = data.title || "Scaled recipe";
    const servings = document.createElement("p");
    servings.className = "serving-info";
    servings.textContent = `Serves approximately ${formatServing(data.targetServings)} (scaled from ${data.originalServings})`;
    heading.append(title, servings);

    const listHeading = document.createElement("h4");
    listHeading.textContent = "Ingredients";
    const list = document.createElement("ul");
    list.className = "scaled-ingredient-list";
    data.ingredients.forEach(item => {
      const row = document.createElement("li");
      row.textContent = item.displayLine;
      if (!item.scaled) row.classList.add("ingredient-unchanged");
      list.append(row);
    });
    resultNode.append(heading, listHeading, list);

    notesNode.replaceChildren();
    if (data.warnings.length) {
      const heading = document.createElement("strong");
      heading.textContent = "Review before cooking";
      const list = document.createElement("ul");
      data.warnings.forEach(note => {
        const item = document.createElement("li");
        item.textContent = note;
        list.append(item);
      });
      notesNode.append(heading, list);
      notesNode.hidden = false;
    } else {
      notesNode.hidden = true;
    }
    currentResult = data;
    setActionsEnabled(true);
  }

  function runScale(showValidation = false) {
    const original = Number(originalInput.value);
    const target = Number(targetInput.value);
    const rawIngredients = ingredientsInput.value;
    lineCount.textContent = `${rawIngredients.split(/\r?\n/).filter(line => line.trim()).length} ingredient lines`;
    if (!rawIngredients.trim()) {
      if (showValidation) showError("Add at least one ingredient line to scale your recipe.");
      else showPlaceholder();
      return;
    }
    const result = scaleRecipe({
      title: titleInput.value,
      originalServings: original,
      targetServings: target,
      factor: activeFactor,
      ingredients: rawIngredients,
      useFractions: roundInput.checked
    });
    if (!result.ok) {
      showError(result.error);
      return;
    }
    factorDisplay.textContent = `×${result.factorLabel}`;
    servingSummary.textContent = `${result.originalServings} servings → approximately ${formatServing(result.targetServings)} servings`;
    renderResult(result);
    if (showValidation) window.simpleOnlineToolAnalytics?.trackComplete('scale');
  }

  function queueScale() {
    clearTimeout(activeDebounceTimer);
    activeDebounceTimer = setTimeout(() => runScale(false), 220);
  }

  function updateQuickFactor(factor) {
    const original = Number(originalInput.value);
    if (!Number.isInteger(original) || original < 1 || original > 10000) {
      showError("Enter a valid original serving count before using a quick scale.");
      return;
    }
    activeFactor = factor;
    targetInput.value = formatServing(original * factor);
    document.querySelectorAll(".recipe-scaler-tool [data-factor]").forEach(button => {
      button.classList.toggle("is-active", Number(button.dataset.factor) === factor);
      button.setAttribute("aria-pressed", String(Number(button.dataset.factor) === factor));
    });
    runScale(true);
  }

  function resetScale() {
    activeFactor = null;
    targetInput.value = originalInput.value || "4";
    document.querySelectorAll(".recipe-scaler-tool [data-factor]").forEach(button => {
      button.classList.remove("is-active");
      button.setAttribute("aria-pressed", "false");
    });
    runScale(true);
  }

  async function copyResult() {
    if (!currentResult) return;
    const text = formatRecipeText(currentResult);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.append(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      if (!copied) {
        copyButton.textContent = "Copy unavailable";
        return;
      }
    }
    copyButton.textContent = "Copied!";
    window.simpleOnlineToolAnalytics?.trackAction("copy");
    setTimeout(() => { copyButton.textContent = "Copy recipe"; }, 1600);
  }

  function printResult() {
    if (!currentResult) return;
    const data = currentResult;
    const list = data.ingredients.map(item => `<li>${escapeHtml(item.displayLine)}</li>`).join("");
    const warnings = data.warnings.length
      ? `<h2>Review before cooking</h2><ul>${data.warnings.map(note => `<li>${escapeHtml(note)}</li>`).join("")}</ul>`
      : "";
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showError("Your browser blocked the print window. Allow pop-ups for this page and try again.");
      return;
    }
    printWindow.document.write(`<!doctype html><html><head><title>${escapeHtml(data.title || "Scaled recipe")}</title><meta charset="utf-8"><style>body{font:16px/1.5 Arial,sans-serif;max-width:42rem;margin:2rem auto;padding:0 1rem;color:black}h2{font-size:1.6rem}li{padding:.35rem 0;border-bottom:1px solid lightgray}.muted{color:dimgray}</style></head><body><h2>${escapeHtml(data.title || "Scaled recipe")}</h2><p class="muted">Serves approximately ${formatServing(data.targetServings)} · Scale factor ×${data.factorLabel}</p><h2>Ingredients</h2><ul>${list}</ul>${warnings}</body></html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    window.simpleOnlineToolAnalytics?.trackAction("print");
  }

  function downloadFile(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.simpleOnlineToolAnalytics?.trackAction("download");
  }

  function safeFilename(value) {
    return (value || "scaled-recipe").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "scaled-recipe";
  }

  function clearAll() {
    clearTimeout(activeDebounceTimer);
    activeFactor = null;
    titleInput.value = "";
    originalInput.value = "4";
    targetInput.value = "8";
    ingredientsInput.value = "";
    roundInput.checked = true;
    factorDisplay.textContent = "×2";
    servingSummary.textContent = "4 servings → 8 servings";
    lineCount.textContent = "0 ingredient lines";
    document.querySelectorAll(".recipe-scaler-tool [data-factor]").forEach(button => {
      button.classList.remove("is-active");
      button.setAttribute("aria-pressed", "false");
    });
    showPlaceholder();
  }

  byId("scale-btn").addEventListener("click", () => runScale(true));
  byId("clear-btn").addEventListener("click", clearAll);
  byId("reset-scale").addEventListener("click", resetScale);
  byId("load-example").addEventListener("click", () => {
    titleInput.value = "Banana chocolate chip muffins";
    originalInput.value = "12";
    targetInput.value = "18";
    activeFactor = null;
    ingredientsInput.value = [
      "2 cups all-purpose flour",
      "1 ½ tsp baking powder",
      "½ tsp baking soda",
      "¼ tsp salt",
      "3 ripe bananas, mashed",
      "¾ cup sugar",
      "2 large eggs",
      "½ cup melted butter",
      "1 tsp vanilla extract",
      "1 cup chocolate chips",
      "Cinnamon to taste"
    ].join("\n");
    document.querySelectorAll(".recipe-scaler-tool [data-factor]").forEach(button => button.classList.remove("is-active"));
    runScale(true);
  });
  document.querySelectorAll(".recipe-scaler-tool [data-factor]").forEach(button => {
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => updateQuickFactor(Number(button.dataset.factor)));
  });
  [titleInput, originalInput, targetInput, ingredientsInput, roundInput].forEach(input => {
    input.addEventListener("input", () => {
      if (input === targetInput) {
        activeFactor = null;
        document.querySelectorAll(".recipe-scaler-tool [data-factor]").forEach(button => {
          button.classList.remove("is-active");
          button.setAttribute("aria-pressed", "false");
        });
      }
      if (input === originalInput && activeFactor != null) targetInput.value = formatServing(Number(originalInput.value) * activeFactor);
      queueScale();
    });
    input.addEventListener("change", queueScale);
  });
  copyButton.addEventListener("click", copyResult);
  printButton.addEventListener("click", printResult);
  downloadButton.addEventListener("click", () => {
    if (currentResult) downloadFile(`${safeFilename(currentResult.title)}.txt`, formatRecipeText(currentResult), "text/plain;charset=utf-8");
  });
  exportButton.addEventListener("click", () => {
    if (currentResult) downloadFile(`${safeFilename(currentResult.title)}.json`, JSON.stringify(currentResult, null, 2), "application/json");
  });

  showPlaceholder();
  factorDisplay.textContent = "×2";
}

export function cleanup() {
  clearTimeout(activeDebounceTimer);
  activeDebounceTimer = null;
}
