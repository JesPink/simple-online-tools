import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { passiveVoiceBenchmark, passiveRewriteBenchmark } from './fixtures/passive-voice-benchmark.js';

/**
 * Tool-Specific Functionality Tests
 * 
 * Each tool has unique functionality that needs validation:
 * - Word Counter: Real-time statistics calculation
 * - Case Converter: Multiple conversion modes
 * - Invoice Generator: Zoom controls, PDF generation
 * - Passive Voice Detector: Analysis and highlighting
 * - Value Proposition Generator: AI-powered generation
 * - Meeting Cost Calculator: Real-time cost calculation
 * - PDF Metadata Editor: File upload and metadata editing
 * - Meta Description Generator: SEO analysis and generation
 * - Recipe Scaler: Dynamic scaling calculations
 */

// ============================================================
// WORD COUNTER TESTS
// ============================================================

test.describe('Word Counter Functionality', () => {
  test('should count words in real-time', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    
    const textarea = page.locator('#text-input');
    const wordCount = page.locator('#word-count');
    
    // Type text and verify count updates
    await textarea.fill('Hello world this is a test');
    await page.waitForTimeout(300); // Wait for animation/update
    
    const count = await wordCount.textContent();
    expect(parseInt(count.replace(/,/g, '') || '0')).toBe(6);
  });
  
  test('should calculate character count', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    
    const textarea = page.locator('#text-input');
    await textarea.fill('Hello');
    await page.waitForTimeout(300);
    
    // Find character count stat
    const charCount = page.locator('#char-count');
    const count = await charCount.textContent();
    
    expect(parseInt(count.replace(/,/g, '') || '0')).toBe(5);
  });
  
  test('should show reading time estimate', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    
    const textarea = page.locator('#text-input');
    await textarea.fill('Lorem ipsum dolor sit amet '.repeat(100));
    await page.waitForTimeout(400);
    
    const readingTime = page.locator('#reading-time');
    const time = await readingTime.textContent();
    
    expect(parseInt(time.replace(/,/g, '') || '0')).toBeGreaterThan(0);
  });
});

// ============================================================
// CASE CONVERTER TESTS
// ============================================================

test.describe('Case Converter Functionality', () => {
  test('should convert to uppercase', async ({ page }) => {
    await page.goto('/tools/case-converter/');
    await page.waitForLoadState('networkidle');
    
    const input = page.locator('#case-input');
    const uppercaseBtn = page.locator('button[data-case="upper"]');
    const output = page.locator('#case-output');
    
    await input.fill('hello world');
    await uppercaseBtn.click();
    await page.waitForTimeout(200);
    
    const outputText = await output.inputValue();
    expect(outputText).toBe('HELLO WORLD');
  });
  
  test('should convert to lowercase', async ({ page }) => {
    await page.goto('/tools/case-converter/');
    await page.waitForLoadState('networkidle');
    
    const input = page.locator('#case-input');
    const lowercaseBtn = page.locator('button[data-case="lower"]');
    const output = page.locator('#case-output');
    
    await input.fill('HELLO WORLD');
    await lowercaseBtn.click();
    await page.waitForTimeout(200);
    
    const outputText = await output.inputValue();
    expect(outputText).toBe('hello world');
  });
  
  test('should convert to title case', async ({ page }) => {
    await page.goto('/tools/case-converter/');
    await page.waitForLoadState('networkidle');
    
    const input = page.locator('#case-input');
    const titleBtn = page.locator('button[data-case="title"]');
    const output = page.locator('#case-output');
    
    await input.fill('hello world');
    await titleBtn.click();
    await page.waitForTimeout(200);
    
    const outputText = await output.inputValue();
    expect(outputText).toBe('Hello World');
  });
  
  test('should have copy button', async ({ page }) => {
    await page.goto('/tools/case-converter/');
    await page.waitForLoadState('networkidle');
    
    const copyBtn = page.locator('#copy-btn');
    await expect(copyBtn).toBeVisible();
  });
});

// ============================================================
// INVOICE GENERATOR TESTS
// ============================================================

test.describe('Invoice Generator Functionality', () => {
  test('should have zoom controls', async ({ page }) => {
    await page.goto('/tools/invoice-generator/');
    await page.waitForLoadState('networkidle');
    
    const zoomInBtn = page.locator('#zoom-in-btn');
    const zoomOutBtn = page.locator('#zoom-out-btn');
    
    await expect(zoomInBtn).toBeVisible();
    await expect(zoomOutBtn).toBeVisible();
  });
  
  test('should have invoice preview element', async ({ page }) => {
    await page.goto('/tools/invoice-generator/');
    await page.waitForLoadState('networkidle');
    
    const preview = page.locator('#invoice-preview');
    await expect(preview).toBeVisible();
  });
  
  test('should have form inputs', async ({ page }) => {
    await page.goto('/tools/invoice-generator/');
    await page.waitForLoadState('networkidle');
    
    const fromInput = page.locator('input, textarea').first();
    await expect(fromInput).toBeVisible();
  });
  
  test('should have download PDF button', async ({ page }) => {
    await page.goto('/tools/invoice-generator/');
    await page.waitForLoadState('networkidle');

    const downloadBtn = page.locator('#generate-pdf-btn, #download-pdf-btn').first();
    await expect(downloadBtn).toBeVisible();
  });
});

// ============================================================
// PASSIVE VOICE DETECTOR TESTS
// ============================================================

test.describe('Passive Voice Detector Functionality', () => {
  test('should have analyze button', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');
    
    const analyzeBtn = page.locator('#analyze-btn');
    await expect(analyzeBtn).toBeVisible();
  });
  
  test('should have text input', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');
    
    const textarea = page.locator('#text-input');
    await expect(textarea).toBeVisible();
  });
  
  test('should have results section', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('.tool-results')).toBeVisible();
  });

  test('should show explicit feedback when no passive patterns are found', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('The manager wrote the report.');
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#passive-count')).toHaveText('0');
    await expect(page.locator('#suggestions-container')).toBeVisible();
    await expect(page.locator('#suggestions-container .no-suggestions')).toContainText('No passive-voice patterns detected');
  });


  test('should render untrusted input as text rather than executable HTML', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    const payload = '<img src=x onerror=alert(1)> The report was written by John.';
    await page.locator('#text-input').fill(payload);
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#highlighted-text img')).toHaveCount(0);
    await expect(page.locator('#suggestions-list img')).toHaveCount(0);
    await expect(page.locator('#highlighted-text')).toContainText('<img src=x onerror=alert(1)>');
  });

  test('should analyze text locally without sending it to an external service', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    const externalRequests = [];
    const origin = new URL(page.url()).origin;
    page.on('request', request => {
      if (new URL(request.url()).origin !== origin) externalRequests.push(request.url());
    });

    await page.locator('#text-input').fill('The report was written by John.');
    await page.locator('#analyze-btn').click();
    await page.waitForTimeout(300);

    expect(externalRequests).toEqual([]);
  });

  test('should clear all analysis metrics and suggestions', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('The report was written by John.');
    await page.locator('#analyze-btn').click();
    await expect(page.locator('#passive-clause-count')).toHaveText('1');

    await page.locator('#clear-btn').click();
    await expect(page.locator('#text-input')).toHaveValue('');
    await expect(page.locator('#total-sentences')).toHaveText('0');
    await expect(page.locator('#passive-count')).toHaveText('0');
    await expect(page.locator('#passive-percentage')).toHaveText('0%');
    await expect(page.locator('#passive-clause-count')).toHaveText('0');
    await expect(page.locator('#suggestions-container')).toBeHidden();
  });

  test('should handle a long multi-sentence document consistently', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    const text = Array.from({ length: 100 }, (_, index) =>
      `The report ${index + 1} was written by Maya.`).join(' ');
    await page.locator('#text-input').fill(text);
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#total-sentences')).toHaveText('100');
    await expect(page.locator('#passive-count')).toHaveText('100');
    await expect(page.locator('#passive-clause-count')).toHaveText('100');
  });

  test('should preserve original punctuation and avoid rewriting passive questions as statements', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('The report was written by John?');
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#highlighted-text')).toContainText('The report was written by John?');
    await expect(page.locator('#highlighted-text')).not.toContainText('John.');
    await expect(page.locator('.apply-rewrite-btn')).toHaveCount(0);
  });

  test('should identify a clear passive construction', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('The report was written by John. John revised the report.');
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#total-sentences')).toHaveText('2');
    await expect(page.locator('#passive-count')).toHaveText('1');
    await expect(page.locator('#highlighted-text')).toContainText('The report was written by John');
  });

  test('should split sentences without breaking common abbreviations or decimal times', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('Dr. Smith reviewed the report. The report was approved.');
    await page.locator('#analyze-btn').click();
    await expect(page.locator('#total-sentences')).toHaveText('2');
    await expect(page.locator('#passive-count')).toHaveText('1');

    await page.locator('#text-input').fill('The meeting starts at 3.30 p.m. The report was approved.');
    await page.locator('#analyze-btn').click();
    await expect(page.locator('#total-sentences')).toHaveText('2');
    await expect(page.locator('#passive-count')).toHaveText('1');
  });

  test('should not count common adjective-like participles as passive without a likely agent', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill(
      'I am interested in the result. She is excited about the trip. He was tired after work. They got bored during the lecture. I was tired by the end of the day. I got bored by walking around.'
    );
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#total-sentences')).toHaveText('6');
    await expect(page.locator('#passive-count')).toHaveText('0');
    await expect(page.locator('#suggestions-container .no-suggestions')).toBeVisible();
  });

  test('should retain adjective-like participles when a likely passive agent is named', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('The audience was surprised by the magician. The players were surprised by the referee.');
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#passive-count')).toHaveText('2');
    await expect(page.locator('#highlighted-text')).toContainText('The audience was surprised by the magician');
  });



  test('should preserve supported adverbs when rewriting a passive sentence', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('The report was carefully written by John.');
    await page.locator('#analyze-btn').click();

    await expect(page.locator('.suggestion-item')).toContainText('John carefully wrote the report.');
  });

  test('should offer and apply a conservative active rewrite when the actor is explicit', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-input').fill('The report was written by John.');
    await page.locator('#analyze-btn').click();
    const suggestion = page.locator('.suggestion-item');
    await expect(suggestion).toContainText('John wrote the report.');
    await expect(suggestion.locator('.apply-rewrite-btn')).toBeVisible();
    await suggestion.locator('.apply-rewrite-btn').click();
    await expect(page.locator('#text-input')).toHaveValue('John wrote the report.');
    await expect(page.locator('#passive-count')).toHaveText('0');
    await expect(page.locator('#undo-rewrite-btn')).toBeVisible();
    await page.locator('#undo-rewrite-btn').click();
    await expect(page.locator('#text-input')).toHaveValue('The report was written by John.');
    await expect(page.locator('#passive-count')).toHaveText('1');
  });


  test('should recognize accented names as explicit agents', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('The report was written by Élodie.');
    await page.locator('#analyze-btn').click();

    await expect(page.locator('.suggestion-item')).toContainText('Élodie wrote the report.');
    await expect(page.locator('.apply-rewrite-btn')).toBeVisible();
  });


  test('should apply rewrites at the correct offsets when input has leading whitespace', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('  \n  The report was written by John. The editor reviewed it.  ');
    await page.locator('#analyze-btn').click();
    await expect(page.locator('.suggestion-item')).toContainText('John wrote the report.');
    await page.locator('.apply-rewrite-btn').click();
    await expect(page.locator('#text-input')).toHaveValue('  \n  John wrote the report. The editor reviewed it.  ');
  });

  test('should apply a rewrite to the selected occurrence when sentences are duplicated', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('The report was written by John. The report was written by John.');
    await page.locator('#analyze-btn').click();

    await expect(page.locator('.apply-rewrite-btn')).toHaveCount(2);
    await page.locator('.apply-rewrite-btn').nth(1).click();
    await expect(page.locator('#text-input')).toHaveValue('The report was written by John. John wrote the report.');
  });

  test('should withhold rewrites when a by-agent is followed by a temporal phrase', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('The report was written by John in 2020.');
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#passive-count')).toHaveText('1');
    await expect(page.locator('.apply-rewrite-btn')).toHaveCount(0);
    await expect(page.locator('#suggestions-list')).toContainText('cannot safely connect it to this verb');
  });

  test('shows the original sentence for review without inventing an actor', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');
    const original = 'The report was written.';
    await page.locator('#text-input').fill(original);
    await page.locator('#analyze-btn').click();
    const suggestions = page.locator('#suggestions-list');
    await expect(suggestions).toContainText('actor is not stated');
    await expect(suggestions.locator('.original-sentence')).toHaveText(original);
    await expect(suggestions.locator('.apply-rewrite-btn')).toHaveCount(0);
    await expect(suggestions.locator('.jump-to-sentence-btn')).toHaveCount(1);
  });

  test('groups multiple detections by sentence and navigates to the exact repeated occurrence', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');
    const sentence = 'The report was written.';
    await page.locator('#text-input').fill(`${sentence} ${sentence}`);
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#passive-count')).toHaveText('2');
    await expect(page.locator('.suggestion-item')).toHaveCount(2);
    await expect(page.locator('.original-sentence')).toHaveCount(2);
    const secondReviewButton = page.locator('.jump-to-sentence-btn').nth(1);
    await expect(secondReviewButton).toHaveAttribute('data-index', '1');
    await secondReviewButton.click();
    await expect(page.locator('.passive-sentence[data-index="1"]')).toHaveClass(/sentence-targeted/);
  });

  test('should detect and safely rewrite a coordinated perfect-passive clause without changing the first clause', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');
    const original = "Hundreds of ancient clay tablets were uncovered beneath the temple courtyard during last summer's excavation and have since been carefully cataloged by university historians.";
    await page.locator('#text-input').fill(original);
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#total-sentences')).toHaveText('1');
    await expect(page.locator('#passive-count')).toHaveText('1');
    await expect(page.locator('#passive-clause-count')).toHaveText('2');
    await expect(page.locator('.suggestion-item')).toHaveCount(1);
    await expect(page.locator('.suggestion-item .original-sentence')).toContainText(original);
    await expect(page.locator('.suggestion-item')).toContainText('No actor is stated for this first passive clause');
    await expect(page.locator('.suggestion-item')).toContainText('university historians have since carefully cataloged them');
    await expect(page.locator('.suggestion-item .apply-rewrite-btn')).toHaveCount(1);
    await expect(page.locator('.suggestion-item .construction-review')).toHaveCount(2);

    await page.locator('.suggestion-item .apply-rewrite-btn').click();
    await expect(page.locator('#text-input')).toHaveValue("Hundreds of ancient clay tablets were uncovered beneath the temple courtyard during last summer's excavation and university historians have since carefully cataloged them.");
    await expect(page.locator('#passive-count')).toHaveText('1');
    await expect(page.locator('#passive-clause-count')).toHaveText('1');
    await expect(page.locator('#passive-percentage')).toHaveText('100%');
    await expect(page.locator('.stats-note')).toContainText('not a measure of how much of the text is passive');
  });


  test('should count both modal-perfect and subordinate past-perfect passive constructions', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');
    const original = 'His life could have been saved if the right medicine had been given to him immediately after the accident.';
    await page.locator('#text-input').fill(original);
    await page.locator('#analyze-btn').click();

    await expect(page.locator('#total-sentences')).toHaveText('1');
    await expect(page.locator('#passive-count')).toHaveText('1');
    await expect(page.locator('#passive-clause-count')).toHaveText('2');
    await expect(page.locator('.suggestion-item')).toHaveCount(1);
    await expect(page.locator('.suggestion-item .construction-review')).toHaveCount(2);
    await expect(page.locator('.suggestion-item .pattern-info').nth(0)).toContainText('been + saved');
    await expect(page.locator('.suggestion-item .pattern-info').nth(1)).toContainText('been + given');
    await expect(page.locator('.suggestion-item .apply-rewrite-btn')).toHaveCount(0);
  });

  test('should reject causal by-phrases but recognize agents with participial modifiers', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('She was excited by the prospect. I was tired by the end of the day. I got bored by walking around.');
    await page.locator('#analyze-btn').click();
    await expect(page.locator('#passive-count')).toHaveText('0');

    await page.locator('#text-input').fill('The audience was surprised by the visiting performers.');
    await page.locator('#analyze-btn').click();
    await expect(page.locator('#passive-count')).toHaveText('1');
    await expect(page.locator('.suggestion-item')).toContainText('The visiting performers surprised the audience.');
  });

  test('should conjugate present-tense rewrites using the named actor', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    await page.locator('#text-input').fill('The report is reviewed by the editor. The reports are reviewed by the editors.');
    await page.locator('#analyze-btn').click();

    await expect(page.locator('.suggestion-item').nth(0)).toContainText('The editor reviews the report.');
    await expect(page.locator('.suggestion-item').nth(1)).toContainText('The editors review the reports.');
  });

  test('should explain the rule-based limitations accurately', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    const content = page.locator('body');
    await expect(content).toContainText('heuristic pattern-based checker');
    await expect(content).toContainText('false positives');
    await expect(content).toContainText('There is no reason to rewrite every passive sentence for SEO.');
    await expect(content).not.toContainText('readability analyzer');

  });

  test('should meet the labeled passive-voice detection benchmark', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    const failures = [];
    for (const sample of passiveVoiceBenchmark) {
      await page.locator('#text-input').fill(sample.text);
      await page.locator('#analyze-btn').click();
      const actualCount = Number(await page.locator('#passive-count').textContent());
      const actualPassive = actualCount > 0;
      const actualClauseCount = Number(await page.locator('#passive-clause-count').textContent());
      if (actualPassive !== sample.passive) {
        failures.push(`${sample.id}: expected ${sample.passive ? 'passive' : 'active'}, got ${actualPassive ? 'passive' : 'active'} (sentence count=${actualCount}) — ${sample.text}`);
      }
      if (actualClauseCount !== sample.clauses) {
        failures.push(`${sample.id}: expected ${sample.clauses} passive clause(s), got ${actualClauseCount} — ${sample.text}`);
      }
    }

    expect(failures, `Passive voice benchmark failures (\n${failures.join('\n')})`).toEqual([]);
  });

  test('should not offer unsafe fragment rewrites for shared-subject passive predicates', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    for (const text of [
      'The report was written and published by Maya.',
      'The car was washed and polished by the staff.'
    ]) {
      await page.locator('#text-input').fill(text);
      await page.locator('#analyze-btn').click();
      await expect(page.locator('#passive-clause-count')).toHaveText('2');
      await expect(page.locator('.apply-rewrite-btn')).toHaveCount(0);
      await expect(page.locator('.suggestions-list, #suggestions-list')).toContainText('shares the subject and auxiliary');
    }
  });

  test('should produce the labeled active rewrites without changing their meaning', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    const failures = [];
    for (const sample of passiveRewriteBenchmark) {
      await page.locator('#text-input').fill(sample.text);
      await page.locator('#analyze-btn').click();
      const suggestion = page.locator('.suggestion-item').filter({ hasText: sample.rewrite });
      const proposed = await suggestion.locator('.rewrite-preview p').textContent().catch(() => null);
      if (proposed?.trim() !== sample.rewrite) {
        failures.push(`${sample.id}: expected rewrite "${sample.rewrite}", got "${proposed?.trim() || 'no rewrite'}"`);
      }
      if (await suggestion.locator('.apply-rewrite-btn').count() !== 1) {
        failures.push(`${sample.id}: expected exactly one applicable rewrite`);
        continue;
      }
      await suggestion.locator('.apply-rewrite-btn').click();
      const actual = await page.locator('#text-input').inputValue();
      if (actual !== sample.rewrite) {
        failures.push(`${sample.id}: applied "${actual}" instead of "${sample.rewrite}"`);
      }
    }
    expect(failures, `Passive rewrite benchmark failures (\n${failures.join('\n')})`).toEqual([]);
  });

});

// ============================================================
// VALUE PROPOSITION GENERATOR TESTS
// ============================================================

test.describe('Value Proposition Generator Functionality', () => {
  test('should have input fields and a generate button', async ({ page }) => {
    await page.goto('/tools/value-proposition-generator/');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('#target-audience')).toBeVisible();
    await expect(page.locator('#main-problem')).toBeVisible();
    await expect(page.locator('#product-name')).toBeVisible();
    await expect(page.locator('#key-feature')).toBeVisible();
    await expect(page.locator('#generate-btn')).toBeVisible();
  });

  test('should disclose template-based generation and its limitations', async ({ page }) => {
    await page.goto('/tools/value-proposition-generator/');
    await page.waitForLoadState('networkidle');

    const content = page.locator('body');
    await expect(content).toContainText('predefined sentence templates');
    await expect(content).toContainText('does not call an AI service');
    await expect(content).toContainText('cannot see competitor products');
  });

  test('should generate useful drafts without inventing evidence-based claims', async ({ page }) => {
    await page.goto('/tools/value-proposition-generator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#target-audience').fill('small business owners');
    await page.locator('#main-problem').fill('manual reporting');
    await page.locator('#product-name').fill('Report Helper');
    await page.locator('#key-feature').fill('automated report drafts');
    await page.locator('#key-benefit').fill('faster report preparation');
    await page.locator('#generate-btn').click();

    const results = page.locator('#results-container');
    await expect(results.locator('.result-item')).toHaveCount(5);
    await expect(results).toContainText('Report Helper');
    await expect(results).not.toContainText(/10x faster|join thousands|award-winning|the only/i);
    await expect(page.locator('#copy-all-btn')).toBeVisible();
    await expect(page.locator('#refine-btn')).toBeEnabled();
  });

  test('should allow the benefit to be omitted and still generate drafts', async ({ page }) => {
    await page.goto('/tools/value-proposition-generator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#target-audience').fill('independent designers');
    await page.locator('#main-problem').fill('inconsistent client feedback');
    await page.locator('#product-name').fill('Design Review');
    await page.locator('#key-feature').fill('structured feedback forms');
    await page.locator('#generate-btn').click();

    await expect(page.locator('#results-container .result-item')).toHaveCount(5);
  });
});

// ============================================================
// MEETING COST CALCULATOR TESTS
// ============================================================

test.describe('Meeting Cost Calculator Functionality', () => {
  test('should expose participant name and hourly-rate inputs', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('#participant-name')).toBeVisible();
    await expect(page.locator('#hourly-rate')).toBeVisible();
    await expect(page.locator('#hourly-rate')).toHaveAttribute('type', 'number');
  });
  
  test('should have start button', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');
    
    const buttons = page.locator('button');
    const count = await buttons.count();
    expect(count).toBeGreaterThan(0);
  });
  
  test('should have results display', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');
    
    const results = page.locator('.tool-results');
    await expect(results).toBeVisible();
  });
});

// ============================================================
// PDF METADATA EDITOR TESTS
// ============================================================

test.describe('PDF Metadata Editor Functionality', () => {
  test('should have file upload input', async ({ page }) => {
    await page.goto('/tools/pdf-metadata-editor/');
    await page.waitForLoadState('networkidle');

    const uploadArea = page.locator('#upload-area');
    const fileInput = page.locator('input[type="file"]');

    await expect(uploadArea).toBeVisible();
    await expect(fileInput).toHaveCount(1);
  });
  
  test('should have form elements', async ({ page }) => {
    await page.goto('/tools/pdf-metadata-editor/');
    await page.waitForLoadState('networkidle');
    
    const formElements = page.locator('input, textarea, button');
    const count = await formElements.count();
    expect(count).toBeGreaterThan(0);
  });
});

// ============================================================
// META DESCRIPTION GENERATOR TESTS
// ============================================================

test.describe('Meta Description Generator Functionality', () => {
  test('should have text input', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    
    const textarea = page.locator('textarea');
    const count = await textarea.count();
    expect(count).toBeGreaterThan(0);
  });
  
  test('should have generate button', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    
    const generateBtn = page.locator('button').first();
    await expect(generateBtn).toBeVisible();
  });
});

// ============================================================
// RECIPE SCALER TESTS
// ============================================================

test.describe('Recipe Scaler Functionality', () => {
  test('should have servings input', async ({ page }) => {
    await page.goto('/tools/recipe-scaler/');
    await page.waitForLoadState('networkidle');
    
    const inputs = page.locator('input[type="number"]');
    const count = await inputs.count();
    expect(count).toBeGreaterThan(0);
  });
  
  test('should have ingredient list input', async ({ page }) => {
    await page.goto('/tools/recipe-scaler/');
    await page.waitForLoadState('networkidle');
    
    const textarea = page.locator('textarea');
    const count = await textarea.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should preserve fractional precision when scaling larger quantities', async ({ page }) => {
    await page.goto('/tools/recipe-scaler/');
    await page.waitForLoadState('networkidle');

    await page.locator('#original-servings').fill('4');
    await page.locator('#target-servings').fill('6');
    await page.locator('#ingredients-input').fill('7 cups flour');
    await page.locator('#round-fractions').uncheck();
    await page.locator('#scale-btn').click();

    await expect(page.locator('#scaled-recipe')).toContainText('10.5 cups flour');
  });
});

// ============================================================
// SEO CONTENT ACCURACY REGRESSION TESTS
// ============================================================

test.describe('SEO content accuracy', () => {
  test('meta description drafts select supplied facts without fabricated claims', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#page-title').fill('Remote Work Policy');
    const summary = 'The policy explains eligibility, equipment, and communication expectations for remote employees. The policy also outlines approval steps and guidance for hybrid schedules.';
    await page.locator('#content-summary').fill(summary);
    await page.locator('#target-keyword').fill('remote work policy');
    await page.locator('#generate-btn').click();

    const draft = page.locator('.meta-text').first();
    await expect(draft).toContainText(/eligibility, equipment/i);
    expect(summary).toContain((await draft.textContent()).trim());
    expect((await draft.textContent()).trim()).toMatch(/[.!?]$/);
    expect((await draft.textContent()).length).toBeLessThanOrEqual(320);
    await expect(page.locator('#length-status')).toContainText('drafting range');

    await page.locator('#show-more-btn').click();
    const alternatives = page.locator('.variant-text');
    await expect(alternatives).toHaveCount(1);
    await expect(alternatives.first()).toContainText(/approval steps/i);
    expect(summary).toContain((await alternatives.first().textContent()).trim());
    expect((await alternatives.first().textContent()).trim()).toMatch(/[.!?]$/);
    await expect(page.locator('.variant-score')).toHaveCount(0);
  });

  test('meta generator preserves literal backslash sequences in selected facts', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#page-title').fill('Text Escaping Guide');
    const summary = String.raw`The guide preserves literal patterns such as \\s+ and file paths such as C:\\temp\\files for Windows users.`;
    await page.locator('#content-summary').fill(summary);
    await page.locator('#generate-btn').click();

    const draft = page.locator('.meta-text').first();
    await expect(draft).toContainText(String.raw`\\s+`);
    await expect(draft).toContainText(String.raw`C:\\temp\\files`);
  });

  test('meta description preview treats supplied HTML as text', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#page-title').fill('Example page');
    await page.locator('#content-summary').fill('The documentation explains the literal <img> tag and why browser input must be treated as text.');
    await page.locator('#generate-btn').click();

    await expect(page.locator('#meta-preview img')).toHaveCount(0);
    await expect(page.locator('#meta-preview')).toContainText('<img>');
  });


  test('rejects the broken kettle feature-list input instead of emitting decimal fragments', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    const title = 'Stainless Steel Pour-Over Kettle (0.9L)';
    const summary = '9-liter capacity, 1200W rapid heating base, gooseneck spout for slow pouring, built-in PID temperature control from 40°C to 100°C, and a 2-year warranty.';
    await page.locator('#page-title').fill(title);
    await page.locator('#content-summary').fill(summary);
    await page.locator('#generate-btn').click();

    await expect(page.locator('#meta-preview')).toContainText(/fragment or feature list/i);
    await expect(page.locator('.meta-fact-warning')).toContainText('0.9L');
    await expect(page.locator('.meta-fact-warning')).toContainText('9-liter');
    await expect(page.locator('.variant-option')).toHaveCount(0);
    await expect(page.locator('#selected-description-editor')).toBeDisabled();
    await expect(page.locator('#copy-btn')).toBeDisabled();
    await expect(page.locator('#copy-tags-btn')).toBeDisabled();
  });

  test('extracts a concise complete lead clause from a long source sentence', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    const summary = 'The stainless steel pour-over kettle has a 0.9L capacity, a 1200W heating base, a gooseneck spout for controlled pouring, PID temperature control from 40°C to 100°C, and a two-year manufacturer warranty.';
    const expected = 'The stainless steel pour-over kettle has a 0.9L capacity.';
    await page.locator('#page-title').fill('Stainless Steel Pour-Over Kettle');
    await page.locator('#content-summary').fill(summary);
    await page.locator('#generate-btn').click();

    await expect(page.locator('.variant-option')).toHaveCount(1);
    await expect(page.locator('.meta-text')).toHaveText(expected);
    await expect(page.locator('#selected-description-editor')).toHaveValue(expected);
    await expect(page.locator('#show-more-btn')).toHaveCount(0);
    expect(summary).toContain(expected.slice(0, -1));
    await expect(page.locator('#serp-description')).toContainText(expected);
    await expect(page.locator('#char-count')).toHaveText(String(expected.length));
  });

  test('recipe scaler explains its actual unit and cooking limitations', async ({ page }) => {
    await page.goto('/tools/recipe-scaler/');
    await page.waitForLoadState('networkidle');

    const content = page.locator('#tool-container .seo-content');
    await expect(content).toContainText('does not convert between');
    await expect(content).toContainText('does not adjust oven temperature, cooking time');
    await expect(content).not.toContainText('automatic conversion between metric and imperial');
  });
  test('About page describes the current tool collection and qualifies data handling', async ({ page }) => {
    await page.goto('/about/');
    await page.waitForLoadState('networkidle');

    const content = page.locator('.page-content');
    await expect(content).toContainText('data handling can differ by feature');
    await expect(content).toContainText('PDF Metadata Editor');
    await expect(content).toContainText('Recipe Scaler');
    await expect(content).not.toContainText('Your information never leaves your device');
  });


  test('PDF metadata editor clearly limits its sanitization claims', async ({ page }) => {
    await page.goto('/tools/pdf-metadata-editor/');
    await page.waitForLoadState('networkidle');

    const content = page.locator('#tool-container .seo-content');
    await expect(content).toContainText('does not guarantee removal');
    await expect(content).toContainText('creation or modification dates');
    await expect(content).toContainText('not a complete sanitization');
    await expect(content).not.toContainText('completely safe for sensitive documents');
  });

  test('tool pages do not emit generic HowTo structured data', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');

    const schemaText = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(schemaText.join('\n')).not.toContain('"@type": "HowTo"');

    const schemas = schemaText.map((text) => JSON.parse(text));
    const breadcrumbSchemas = schemas.filter((schema) => schema['@type'] === 'BreadcrumbList');
    expect(breadcrumbSchemas).toHaveLength(1);
    const breadcrumb = breadcrumbSchemas[0];
    const visibleBreadcrumbs = await page.locator('.breadcrumbs a, .breadcrumbs .breadcrumb-current').allTextContents();
    const visibleToolName = visibleBreadcrumbs.at(-1).trim();
    expect(breadcrumb.itemListElement.map((item) => item.name)).toEqual(visibleBreadcrumbs.map((name) => name.trim()));
    await expect(page.locator('#tool-container h1')).toHaveText(visibleToolName);
    const webApplication = schemas.find((schema) => schema['@type'] === 'WebApplication');
    expect(webApplication.name).toBe(visibleToolName);
  });
});

// ============================================================
// MEETING COST CALCULATOR BEHAVIOR REGRESSION TESTS
// ============================================================


  test('category pages use canonical category and concise tool labels', async ({ page }) => {
    await page.goto('/category/text-and-writing/');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('#tool-container h1')).toHaveText('Text & Writing Tools');
    const toolNames = await page.locator('#tool-container .tool-card h3').allTextContents();
    expect(toolNames.length).toBeGreaterThan(0);
    expect(toolNames.every((name) => !name.includes('|'))).toBe(true);
  });

  test('meeting cost page explains its formula and excludes unsupported ROI claims', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    const content = page.locator('#tool-container .seo-content');
    await expect(content).toContainText('Combined hourly rate');
    await expect(content).toContainText('elapsed time in hours');
    await expect(content).toContainText('Not measured: Meeting quality, business value');
    await expect(content).not.toContainText('37% of their time in meetings');
    await expect(content).not.toContainText('Long-Term Meeting ROI Analysis');
  });

test.describe('Meeting Cost Calculator behavior', () => {
  test('renders participant names as text instead of HTML', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#participant-name').fill('<img src=x onerror="window.__injected=true">');
    await page.locator('#hourly-rate').fill('60');
    await page.locator('#add-participant-btn').click();

    await expect(page.locator('#participants-list img')).toHaveCount(0);
    await expect(page.locator('#participants-list')).toContainText('<img');
  });

  test('pause and resume preserves elapsed time and locks participant edits', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#participant-name').fill('Participant A');
    await page.locator('#hourly-rate').fill('60');
    await page.locator('#add-participant-btn').click();
    await page.locator('#start-timer-btn').click();
    await page.waitForTimeout(1100);

    await page.locator('#pause-timer-btn').click();
    const pausedTime = await page.locator('#timer-display').innerText();
    const pausedCost = await page.locator('#cost-display').innerText();
    await expect(page.locator('#participant-name')).toBeDisabled();

    await page.waitForTimeout(1100);
    await expect(page.locator('#timer-display')).toHaveText(pausedTime);
    await expect(page.locator('#cost-display')).toHaveText(pausedCost);

    await page.locator('#start-timer-btn').click();
    await page.waitForTimeout(1100);
    const resumedTime = await page.locator('#timer-display').innerText();
    expect(resumedTime).not.toBe(pausedTime);

    await page.locator('#reset-timer-btn').click();
    await expect(page.locator('#timer-display')).toHaveText('00:00:00');
    await expect(page.locator('#cost-display')).toContainText('0.00');
    await expect(page.locator('#participant-name')).toBeEnabled();
  });

  test('reset formats zero cost in the selected currency', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#currency-select').selectOption('EUR');
    await page.locator('#participant-name').fill('Participant A');
    await page.locator('#hourly-rate').fill('60');
    await page.locator('#add-participant-btn').click();
    await page.locator('#start-timer-btn').click();
    await page.waitForTimeout(1100);
    await page.locator('#reset-timer-btn').click();

    await expect(page.locator('#cost-display')).toContainText('€0.00');
  });
});

// ============================================================
// PDF METADATA EDITOR REGRESSION TESTS
// ============================================================

test.describe('PDF Metadata Editor behavior', () => {
  test('clears supported fields and enables the modified PDF download', async ({ page }) => {
    const pdf = await PDFDocument.create();
    pdf.setTitle('Sensitive test title');
    pdf.setAuthor('Private test author');
    pdf.setSubject('Internal subject');
    pdf.setKeywords(['alpha', 'beta']);
    pdf.setCreator('Test application');
    const bytes = Buffer.from(await pdf.save());

    await page.goto('/tools/pdf-metadata-editor/');
    await page.waitForLoadState('networkidle');
    await page.locator('#file-input').setInputFiles({
      name: 'metadata-test.pdf',
      mimeType: 'application/pdf',
      buffer: bytes
    });

    const metadata = page.locator('#metadata-display');
    await expect(metadata).toContainText('Sensitive test title');
    await expect(metadata).toContainText('Private test author');
    await expect(metadata).toContainText('alpha');

    await page.locator('#remove-all-btn').click();

    await expect(metadata).not.toContainText('Sensitive test title');
    await expect(metadata).not.toContainText('Private test author');
    await expect(metadata).not.toContainText('alpha');
    await expect(page.locator('#download-btn')).toBeEnabled();
  });

  test('the most recently selected PDF becomes the active document', async ({ page }) => {
    const firstPdf = await PDFDocument.create();
    firstPdf.setTitle('First selected PDF');
    const secondPdf = await PDFDocument.create();
    secondPdf.setTitle('Second selected PDF');

    await page.goto('/tools/pdf-metadata-editor/');
    await page.waitForLoadState('networkidle');

    const fileInput = page.locator('#file-input');
    await fileInput.setInputFiles({
      name: 'first.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await firstPdf.save())
    });
    await fileInput.setInputFiles({
      name: 'second.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await secondPdf.save())
    });

    await expect(page.locator('#metadata-display')).toContainText('Second selected PDF');
    await expect(page.locator('#metadata-display')).not.toContainText('First selected PDF');
  });
});


test.describe('Meta Description Generator and Checker E2E', () => {
  test('generates distinct drafts from supplied page details without inventing claims', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#page-title').fill('Remote Work Policy');
    const summary = 'The policy explains eligibility, equipment, and communication expectations for remote employees. The policy also outlines approval steps and guidance for hybrid schedules.';
    await page.locator('#content-summary').fill(summary);
    await page.locator('#target-keyword').fill('remote work policy');
    await page.locator('#generate-btn').click();

    const firstDraft = page.locator('.meta-text').first();
    await expect(firstDraft).toContainText(/eligibility, equipment/i);
    expect(summary).toContain((await firstDraft.textContent()).trim());
    expect((await firstDraft.textContent()).trim()).toMatch(/[.!?]$/);
    expect((await firstDraft.textContent()).length).toBeLessThanOrEqual(320);
    await expect(firstDraft).toBeVisible();
    await expect(page.locator('#show-more-btn')).toBeVisible();
    await page.locator('#show-more-btn').click();
    await expect(page.locator('.variant-text')).toHaveCount(1);
    await expect(page.locator('.variant-text').first()).toContainText(/approval steps/i);
    expect(summary).toContain((await page.locator('.variant-text').first().textContent()).trim());
    expect((await page.locator('.variant-text').first().textContent()).trim()).toMatch(/[.!?]$/);
    await expect(page.locator('#copy-btn')).toBeEnabled();
    await expect(page.locator('#copy-tags-btn')).toBeEnabled();
    await expect(page.locator('#serp-title')).toHaveText('Remote Work Policy');
  });




  test('does not present an incomplete feature-list continuation as a quality alternative', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#page-title').fill('Ergonomic Mesh Office Chair with Lumbar Support');
    const first = 'This product page features an adjustable ergonomic mesh office chair designed for 8-hour workdays.';
    await page.locator('#content-summary').fill(first + ' It includes breathable mesh backing, 4D armrests, seat depth adjustment, and a 5-year warranty, with free shipping');
    await page.locator('#generate-btn').click();
    await expect(page.locator('.variant-option')).toHaveCount(1);
    await expect(page.locator('.meta-text')).toHaveText(first);
    await expect(page.locator('#show-more-btn')).toHaveCount(0);
    await expect(page.locator('#meta-preview')).not.toContainText('free shipping');
  });

  test('generates selectable SEO title tag options and uses the selected title in the preview', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#page-title').fill('Growing Herbs Indoors: A Beginner Guide');
    await page.locator('#content-summary').fill('Learn how to choose herbs, containers, soil, and light for an indoor herb garden.');
    await page.locator('#target-keyword').fill('indoor herb gardening');
    await page.locator('#brand-name').fill('Green Thumb Studio');
    await page.locator('#generate-btn').click();
    await expect(page.locator('#title-drafts .title-draft-option')).toHaveCount(2);
    await expect(page.locator('#serp-title')).toHaveText('Growing Herbs Indoors: A Beginner Guide');
    await page.locator('#title-drafts .title-draft-option').nth(1).getByRole('button', { name: 'Use this title' }).click();
    await expect(page.locator('#serp-title')).toHaveText('Growing Herbs Indoors: A Beginner Guide | Green Thumb Studio');
    await expect(page.locator('#copy-tags-btn')).toBeEnabled();
  });

  test('checks title and description together with advisory length guidance', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#checker-tab').click();
    await page.locator('#check-title').fill('A Clear Page Title for a Useful Guide');
    await page.locator('#check-description').fill('A practical guide with clear steps, examples, and useful details to help readers complete the task with confidence.');
    await expect(page.locator('#check-results')).toContainText('characters');
    await expect(page.locator('#check-results')).toContainText('common drafting range');
    await expect(page.locator('#serp-title')).toHaveText('A Clear Page Title for a Useful Guide');
    await expect(page.locator('#serp-description')).toContainText('A practical guide');
    await expect(page.locator('#copy-checked-tags-btn')).toBeEnabled();
  });

  test('extracts title and meta description from pasted HTML without rendering supplied markup', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#checker-tab').click();
    const html = '<!doctype html><html><head><title>Example Product Page</title><meta name="description" content="Features, sizing, and delivery details for the example product."><script>window.__htmlImportExecuted = true</script></head><body><img src=x onerror="window.__htmlImportExecuted = true"></body></html>';
    await page.locator('.html-import summary').click();
    await page.locator('#html-source').fill(html);
    await page.locator('#extract-html-btn').click();
    await expect(page.locator('#check-title')).toHaveValue('Example Product Page');
    await expect(page.locator('#check-description')).toHaveValue('Features, sizing, and delivery details for the example product.');
    await expect(page.locator('#import-status')).toContainText('extracted');
    expect(await page.evaluate(() => window.__htmlImportExecuted)).toBeUndefined();

    const duplicateHtml = '<html><head><title>First title</title><title>Second title</title><meta name="description" content="First description"><meta name="description" content="Second description"></head></html>';
    await page.locator('#html-source').fill(duplicateHtml);
    await page.locator('#extract-html-btn').click();
    await expect(page.locator('#check-title')).toHaveValue('First title');
    await expect(page.locator('#import-status')).toContainText('multiple title tags');
    await expect(page.locator('#import-status')).toContainText('multiple meta description tags');
  });

  test('handles empty inputs and clears generator and checker state', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#generate-btn').click();
    await expect(page.locator('#meta-preview')).toContainText('Enter a page title');
    await page.locator('#page-title').fill('Example guide');
    await page.locator('#content-summary').fill('A guide with practical examples for planning indoor herb gardens.');
    await page.locator('#generate-btn').click();
    await page.locator('#clear-btn').click();
    await expect(page.locator('#page-title')).toHaveValue('');
    await expect(page.locator('#copy-btn')).toBeDisabled();
    await page.locator('#checker-tab').click();
    await page.locator('#check-title').fill('Example guide');
    await page.locator('#clear-checker-btn').click();
    await expect(page.locator('#check-title')).toHaveValue('');
    await expect(page.locator('#check-description')).toHaveValue('');
  });



  test('switches desktop and mobile SERP previews and marks estimated truncation', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#checker-tab').click();
    await page.locator('#check-title').fill('An Extremely Detailed and Intentionally Long Page Title That Should Be Cut Off in a Search Result Preview');
    await page.locator('#check-description').fill('This is a deliberately long meta description with enough words and details to exceed the estimated display width of a typical search snippet and demonstrate the preview truncation behavior on different devices.');
    await expect(page.locator('#serp-title')).toContainText('…');
    await expect(page.locator('#preview-title-width')).toContainText('600 px');
    await expect(page.locator('#preview-description-width')).toContainText('920 px');
    await page.locator('#preview-device-mobile').click();
    await expect(page.locator('#serp-preview')).toHaveAttribute('data-device', 'mobile');
    await expect(page.locator('#preview-device-mobile')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#preview-title-width')).toContainText('360 px');
    await expect(page.locator('#preview-description-width')).toContainText('340 px');
    await page.locator('#preview-device-desktop').click();
    await expect(page.locator('#serp-preview')).toHaveAttribute('data-device', 'desktop');
  });

  test('keeps preview output safe when user text contains HTML', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#page-title').fill('<img src=x onerror=alert(1)>');
    await page.locator('#content-summary').fill('A safe text summary with <script> tags as literal input.');
    await page.locator('#generate-btn').click();
    await expect(page.locator('#serp-preview img')).toHaveCount(0);
    await expect(page.locator('#meta-preview script')).toHaveCount(0);
    await expect(page.locator('#meta-preview')).toContainText('<script>');
  });
  test('meta generator has no horizontal overflow at narrow mobile widths', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    for (const width of [320, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await page.locator('#page-title').fill('Stainless Steel Pour-Over Kettle (0.9L)');
      await page.locator('#content-summary').fill('The kettle has a 9-liter capacity, 1200W heating base, and PID temperature control from 40°C to 100°C.');
      await page.locator('#generate-btn').click();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth
      }));
      const overflow = await page.evaluate(() => Array.from(document.querySelectorAll('body *')).map(element => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName,
          id: element.id,
          className: typeof element.className === 'string' ? element.className : '',
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth
        };
      }).filter(item => item.right > document.documentElement.clientWidth + 1 || item.left < -1 || item.scrollWidth > item.clientWidth + 1)
        .sort((a, b) => b.right - a.right).slice(0, 20));
      expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
      await expect(page.locator('#selected-description-editor')).toBeVisible();
    }
  });

});
  test('flags conflicting product measurements and lets users edit the selected description live', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#page-title').fill('Stainless Steel Pour-Over Kettle (0.9L)');
    await page.locator('#content-summary').fill('The kettle has a 9-liter capacity, 1200W heating base, PID control from 40°C to 100°C, and a 2-year warranty.');
    await page.locator('#generate-btn').click();
    await expect(page.locator('.meta-fact-warning')).toContainText('0.9L');
    await expect(page.locator('.meta-fact-warning')).toContainText('9-liter');

    const editor = page.locator('#selected-description-editor');
    await expect(editor).toBeEnabled();
    await editor.fill('Verified 0.9L pour-over kettle with 1200W heating and PID temperature control from 40°C to 100°C.');
    await expect(page.locator('#serp-description')).toContainText('Verified 0.9L pour-over kettle');
    await expect(page.locator('#char-count')).toHaveText(String((await editor.inputValue()).length));
    await expect(page.locator('#copy-btn')).toBeDisabled();
    await expect(page.locator('#copy-tags-btn')).toBeDisabled();
    await expect(page.locator('.variant-option.is-selected')).toContainText('Verified 0.9L pour-over kettle');

    await page.locator('#content-summary').fill('The kettle has a 0.9-liter capacity, 1200W heating base, and PID temperature control from 40°C to 100°C.');
    await page.locator('#generate-btn').click();
    await expect(page.locator('.meta-fact-warning')).toHaveCount(0);
    await expect(page.locator('#copy-btn')).toBeEnabled();
    await expect(page.locator('#copy-tags-btn')).toBeEnabled();
  });

