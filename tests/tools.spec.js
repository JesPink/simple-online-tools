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

test.describe('Word Counter extended E2E', () => {
test('targets the supported word and character counter search intent', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');

    expect(await page.locator('title').textContent()).toBe('Word Counter & Character Counter Online | Free Tool');
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toContain('word and character counter');
    expect(description.length).toBeLessThanOrEqual(155);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.word-counter-tool .seo-content h2').first()).toHaveText('Free Online Word Counter and Character Counter');
    await expect(page.locator('.word-counter-tool .seo-content')).toContainText('Online Character Counter: Count Characters With or Without Spaces');
  });

    test('updates accurate word, character, sentence and paragraph statistics', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-input').fill('Hello, world! This is a test.\n\nA second paragraph.');
    await expect(page.locator('#word-count')).toHaveText('9');
    await expect(page.locator('#sentence-count')).toHaveText('3');
    await expect(page.locator('#paragraph-count')).toHaveText('2');
    await expect(page.locator('#unique-words')).toHaveText('8');
  });

  test('handles punctuation-only input and grapheme character counts', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-input').fill('Hi 😀 !!!');
    await expect(page.locator('#word-count')).toHaveText('1');
    await expect(page.locator('#char-count')).toHaveText('8');
    await expect(page.locator('#char-count-no-spaces')).toHaveText('6');
  });

  test('shows an accurate letter, number, punctuation, symbol and whitespace breakdown', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-input').fill('A1 !😀');
    await expect(page.locator('#letter-count')).toHaveText('1');
    await expect(page.locator('#number-count')).toHaveText('1');
    await expect(page.locator('#punctuation-count')).toHaveText('1');
    await expect(page.locator('#symbol-count')).toHaveText('1');
    await expect(page.locator('#whitespace-count')).toHaveText('1');
    await expect(page.locator('#other-character-count')).toHaveText('0');
  });

  test('tracks word goals and character limits', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-input').fill('one two three four five');
    await page.locator('#word-goal').fill('10');
    await expect(page.locator('#word-goal-bar')).toHaveAttribute('aria-valuenow', '50');
    await expect(page.locator('#word-goal-status')).toContainText('5 words remaining');
    await page.locator('#character-limit').fill('10');
    await expect(page.locator('#character-limit-status')).toContainText('over the limit');
  });

  test('updates large pasted documents after the performance debounce', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-input').fill('alpha beta gamma delta '.repeat(1500));
    await expect(page.locator('#word-count')).toHaveText('6,000', { timeout: 10000 });
    await expect(page.locator('#live-word-count')).toHaveText('6,000');
  });

  test('imports a text file locally and updates its counts', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-file').setInputFiles({
      name: 'draft.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('File import works. Second line.')
    });
    await expect(page.locator('#word-count')).toHaveText('5');
    await expect(page.locator('#wc-feedback')).toContainText('Imported draft.txt');
  });

  test('imports UTF-16LE text files with a byte-order mark', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    const content = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('hello world', 'utf16le')]);
    await page.locator('#text-file').setInputFiles({
      name: 'utf16-draft.txt',
      mimeType: 'text/plain',
      buffer: content
    });
    await expect(page.locator('#text-input')).toHaveValue('hello world');
    await expect(page.locator('#word-count')).toHaveText('2');
  });

  test('imports XML as document text rather than counting markup tags', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-file').setInputFiles({
      name: 'document.xml',
      mimeType: 'application/xml',
      buffer: Buffer.from('<root><title>Count these words</title><item>more text</item></root>')
    });
    await expect(page.locator('#word-count')).toHaveText('5');
  });

  test('imports HTML as readable text and excludes scripts and styles', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-file').setInputFiles({
      name: 'article.html',
      mimeType: 'text/html',
      buffer: Buffer.from('<html><head><style>.hidden{display:none}</style><script>bad code</script></head><body><p>Hello <strong>world</strong>.</p><p>Second paragraph.</p></body></html>')
    });
    await expect(page.locator('#word-count')).toHaveText('4');
    await expect(page.locator('#paragraph-count')).toHaveText('2');
  });

  test('rejects unsupported binary document formats instead of counting file bytes as text', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-file').setInputFiles({
      name: 'document.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.7 binary placeholder')
    });
    await expect(page.locator('#wc-feedback')).toContainText('Unsupported file type');
    await expect(page.locator('#text-input')).toHaveValue('');
  });

  test('copies statistics and downloads a CSV report', async ({ page }) => {
    await page.addInitScript(() => {
      window.__copiedText = '';
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async text => { window.__copiedText = text; } }
      });
    });
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-input').fill('alpha beta gamma');
    await page.locator('#copy-stats-btn').click();
    await expect.poll(() => page.evaluate(() => window.__copiedText)).toContain('Words: 3');
    await expect.poll(() => page.evaluate(() => window.__copiedText)).toContain('Most Frequent Words');
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#download-stats-btn').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('word-count-report.csv');
    const stream = await download.createReadStream();
    let csv = '';
    for await (const chunk of stream) csv += chunk.toString();
    expect(csv).toContain('"Words","3"');
    expect(csv).toContain('"Letters","14"');
    expect(csv).toContain('"Whitespace","2"');
    expect(csv).toContain('"alpha","1"');
  });

  test('keeps the editor, statistics and actions within a narrow mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    const hasHorizontalOverflow = await page.evaluate(() =>
      document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
    await expect(page.locator('#text-input')).toBeVisible();
    await expect(page.locator('#word-goal')).toBeVisible();
    await expect(page.locator('#copy-stats-btn')).toBeVisible();
    await expect(page.locator('#download-stats-btn')).toBeVisible();
  });

  test('clears text, counters and target progress', async ({ page }) => {
    await page.goto('/tools/word-counter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#text-input').fill('one two three');
    await page.locator('#word-goal').fill('10');
    await page.locator('#clear-btn').click();
    await expect(page.locator('#text-input')).toHaveValue('');
    await expect(page.locator('#word-count')).toHaveText('0');
    await expect(page.locator('#word-goal-bar')).toHaveAttribute('aria-valuenow', '0');
    await expect(page.locator('#top-words')).toContainText('Your most frequent words');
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
  
  test('should show all 12 text and developer case formats', async ({ page }) => {
    await page.goto('/tools/case-converter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#case-input').fill('XMLHttpRequest');
    await expect(page.locator('#case-results .case-result-card')).toHaveCount(12);
    await expect(page.locator('.case-result-card[data-format="camel"] .case-result-value')).toHaveText('xmlHttpRequest');
    await expect(page.locator('.case-result-card[data-format="pascal"] .case-result-value')).toHaveText('XmlHttpRequest');
    await expect(page.locator('.case-result-card[data-format="snake"] .case-result-value')).toHaveText('xml_http_request');
    await expect(page.locator('.case-result-card[data-format="constant"] .case-result-value')).toHaveText('XML_HTTP_REQUEST');
    await expect(page.locator('.case-result-card[data-format="kebab"] .case-result-value')).toHaveText('xml-http-request');
    await expect(page.locator('.case-result-card[data-format="dot"] .case-result-value')).toHaveText('xml.http.request');
  });

  test('should preserve line breaks when converting identifier lists', async ({ page }) => {
    await page.goto('/tools/case-converter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#case-input').fill('customerShippingAddress\nHTTPServerError\nuser_id');
    await page.locator('button[data-case="snake"]').click();
    await expect(page.locator('#case-output')).toHaveValue('customer_shipping_address\nhttp_server_error\nuser_id');
  });

  test('should update the selected result and active format accessibly', async ({ page }) => {
    await page.goto('/tools/case-converter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#case-input').fill('hello world');
    await page.locator('button[data-case="camel"]').click();
    await expect(page.locator('#case-output')).toHaveValue('helloWorld');
    await expect(page.locator('button[data-case="camel"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('should count characters and words and clear all results', async ({ page }) => {
    await page.goto('/tools/case-converter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#case-input').fill('Hello world');
    await expect(page.locator('#char-count')).toHaveText('11');
    await expect(page.locator('#word-count')).toHaveText('2');
    await page.locator('#clear-btn').click();
    await expect(page.locator('#case-input')).toHaveValue('');
    await expect(page.locator('#case-output')).toHaveValue('');
    await expect(page.locator('#case-results .case-result-card')).toHaveCount(0);
  });

  test('should copy the selected result and individual format previews', async ({ page }) => {
    await page.addInitScript(() => {
      window.__copiedText = '';
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async text => { window.__copiedText = text; } }
      });
    });
    await page.goto('/tools/case-converter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#case-input').fill('hello world');
    await page.locator('#copy-btn').click();
    await expect.poll(() => page.evaluate(() => window.__copiedText)).toBe('Hello world');
    await page.locator('.case-result-card[data-format="snake"] .case-copy-btn').click();
    await expect.poll(() => page.evaluate(() => window.__copiedText)).toBe('hello_world');
  });

  test('should download the selected conversion as a text file', async ({ page }) => {
    await page.goto('/tools/case-converter/');
    await page.waitForLoadState('networkidle');
    await page.locator('#case-input').fill('hello world');
    await page.locator('button[data-case="kebab"]').click();
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#download-btn').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('case-conversion-kebab.txt');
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
  test('renders exactly one visible semantic H1 without changing the tool header', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');

    const heading = page.locator('#tool-container .tool-header h1');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText('Passive Voice Detector');
  });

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

test.describe('Recipe Scaler E2E', () => {
  test("quick scale buttons produce exact half and double quantities", async ({ page }) => {
    await page.goto('/tools/recipe-scaler/');
    await page.waitForLoadState('networkidle');
    await page.locator('#ingredients-input').fill('2 cups flour\n3 eggs\n2-3 cloves garlic');
    await page.locator('[data-factor="0.5"]').click();
    await expect(page.locator('#scale-factor-display')).toHaveText('×0.5');
    await expect(page.locator('#scaled-recipe')).toContainText('1 cup flour');
    await expect(page.locator('#scaled-recipe')).toContainText('1 ½ eggs');
    await expect(page.locator('#scaled-recipe')).toContainText('1–1 ½ cloves garlic');

    await page.locator('[data-factor="2"]').click();
    await expect(page.locator('#scale-factor-display')).toHaveText('×2');
    await expect(page.locator('#scaled-recipe')).toContainText('4 cups flour');
    await expect(page.locator('#scaled-recipe')).toContainText('6 eggs');
    await expect(page.locator('#scaled-recipe')).toContainText('4–6 cloves garlic');
  });

  test("recipe scaler safely renders user-supplied HTML as text", async ({ page }) => {
    await page.goto('/tools/recipe-scaler/');
    await page.waitForLoadState('networkidle');
    await page.locator('#recipe-title').fill('<img src=x onerror=window.__recipeInjected=true>');
    await page.locator('#ingredients-input').fill('<img src=x onerror=window.__recipeInjected=true>');
    await page.locator('#scale-btn').click();
    await expect(page.locator('#scaled-recipe img')).toHaveCount(0);
    await expect(page.locator('#scaled-recipe')).toContainText('<img src=x');
    expect(await page.evaluate(() => window.__recipeInjected)).toBeUndefined();
  });

  test("recipe scaler flags unchanged lines and fractional egg quantities", async ({ page }) => {
    await page.goto('/tools/recipe-scaler/');
    await page.waitForLoadState('networkidle');
    await page.locator('#original-servings').fill('4');
    await page.locator('#target-servings').fill('6');
    await page.locator('#ingredients-input').fill('3 large eggs\nSalt to taste');
    await page.locator('#scale-btn').click();
    await expect(page.locator('#review-notes')).toContainText('Fractional eggs');
    await expect(page.locator('#review-notes')).toContainText('kept unchanged');
  });

  test("recipe scaler clears results and validates invalid serving counts", async ({ page }) => {
    await page.goto('/tools/recipe-scaler/');
    await page.waitForLoadState('networkidle');
    await page.locator('#ingredients-input').fill('2 cups flour');
    await page.locator('#scale-btn').click();
    await expect(page.locator('#copy-btn')).toBeEnabled();
    await page.locator('#target-servings').fill('0');
    await page.locator('#scale-btn').click();
    await expect(page.locator('#scaled-recipe')).toContainText('target serving count');
    await expect(page.locator('#copy-btn')).toBeDisabled();
    await page.locator('#clear-btn').click();
    await expect(page.locator('#scaled-recipe')).toContainText('Your adjusted ingredient list');
  });

  test("recipe scaler can download the adjusted ingredient list", async ({ page }) => {
    await page.goto('/tools/recipe-scaler/');
    await page.waitForLoadState('networkidle');
    await page.locator('#ingredients-input').fill('2 cups flour');
    await page.locator('#scale-btn').click();
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#download-btn').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('scaled-recipe.txt');
  });

});

// ============================================================
// SEO CONTENT ACCURACY REGRESSION TESTS
// ============================================================

test.describe('SEO content accuracy', () => {
  test('meta description drafts select relevant source sentences without fabricated claims', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toContain('source-based meta descriptions');
    expect(description).not.toContain('template-based variations');

    const title = 'Remote Work Policy';
    const first = 'The policy explains eligibility, equipment, and communication expectations for remote employees.';
    const second = 'Managers can review approval steps and guidance for hybrid schedules.';
    await page.locator('#page-title').fill(title);
    await page.locator('#content-summary').fill(first + ' ' + second);
    await page.locator('#target-keyword').fill('remote work policy');
    await page.locator('#generate-btn').click();

    await expect(page.locator('.meta-text').first()).toHaveText(first);
    await expect(page.locator('#length-status')).toContainText('Common drafting range');
    await page.locator('#show-more-btn').click();
    await expect(page.locator('.variant-option')).toHaveCount(2);
    await expect(page.locator('.variant-text').first()).toHaveText(second);
    await expect(page.locator('.meta-preview')).not.toContainText(/trusted by thousands|guaranteed results/i);
  });

  test('meta generator preserves literal backslash sequences in summaries', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');

    const title = 'Windows Path Guide';
    const summary = String.raw`Keep \s+ and C:\temp\files exactly as written in this Windows path example.`;
    await page.locator('#page-title').fill(title);
    await page.locator('#content-summary').fill(summary);
    await page.locator('#generate-btn').click();

    await expect(page.locator('.meta-text').first()).toHaveText(summary);
  });

  test('meta description preview treats supplied HTML as text', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#page-title').fill('Example page');
    await page.locator('#content-summary').fill('<img src=x onerror="window.__injected=true"> describes the page.');
    await page.locator('#generate-btn').click();

    await expect(page.locator('#meta-preview img')).toHaveCount(0);
    await expect(page.locator('#meta-preview')).toContainText('<img');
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
    await expect(content).toContainText('not a certified or forensic sanitization product');
    await expect(content).toContainText('does not claim to find or remove every possible source');
    await expect(content).toContainText('No. The tool clears supported standard document information');
    await expect(content).toContainText('Editing a signed PDF may invalidate its digital signature.');
    await expect(content).toContainText('custom XMP-only fields are not preserved');
    await expect(content).not.toContainText('completely safe for sensitive documents');
  });

  test('priority tool pages align search snippets and explanations with shipped capabilities', async ({ page }) => {
    await page.goto('/tools/passive-voice-detector/');
    await page.waitForLoadState('networkidle');
    expect(await page.locator('title').textContent()).toMatch(/^Free Passive Voice Detector/);
    const passiveDescription = await page.locator('meta[name="description"]').getAttribute('content');
    expect(passiveDescription).toContain('passive-voice patterns');
    await expect(page.locator('.passive-voice-detector-tool .seo-content h2').first()).toHaveText('Free Online Passive Voice Detector and Checker');

    await page.goto('/tools/value-proposition-generator/');
    await page.waitForLoadState('networkidle');
    expect(await page.locator('title').textContent()).toMatch(/^Value Proposition Generator/);
    const valueContent = page.locator('.value-proposition-generator-tool .seo-content');
    await expect(valueContent).toContainText('not an AI model');
    await expect(valueContent).toContainText('Choosing a Value Proposition Generator Output Format');
    await expect(valueContent).toContainText('USP comparison');
    await expect(valueContent).toContainText('Evidence-led statement');
    await expect(valueContent).toContainText('Value Proposition Canvas');

    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');
    expect(await page.locator('title').textContent()).toMatch(/^Meeting Cost Calculator/);
    const meetingContent = page.locator('.meeting-cost-calculator-tool .seo-content');
    await expect(meetingContent).toContainText('Worked example: weekly meeting cost over a year');
    await expect(meetingContent).toContainText('$100 in attendee time');
    await expect(meetingContent).toContainText('$200 per week');
    await expect(meetingContent).toContainText('$9,600 per year');
    await expect(meetingContent).toContainText('$800 per month');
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
    await expect(content).toContainText('meeting minutes ÷ 60');
    await expect(content).toContainText('does not measure meeting quality');
    await expect(content).toContainText('does not verify the value input');
    await expect(content).toContainText('does not automatically add employer taxes');
    await expect(content).toContainText('attendee or role names, pay rates, headcounts');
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
    await expect(page.locator('#overhead-percent')).toBeDisabled();
    await expect(page.locator('#estimated-value')).toBeEnabled();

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
    await expect(page.locator('#overhead-percent')).toBeEnabled();
    await expect(page.locator('#estimated-value')).toBeEnabled();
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
async function readDownloadedPdf(download) {
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks);
}

test.describe('PDF Metadata Editor end-to-end', () => {
  async function createPdf(metadata = {}) {
    const doc = await PDFDocument.create();
    doc.addPage();
    if (metadata.title !== undefined) doc.setTitle(metadata.title);
    if (metadata.author !== undefined) doc.setAuthor(metadata.author);
    if (metadata.subject !== undefined) doc.setSubject(metadata.subject);
    if (metadata.keywords !== undefined) doc.setKeywords(metadata.keywords);
    if (metadata.creator !== undefined) doc.setCreator(metadata.creator);
    if (metadata.producer !== undefined) doc.setProducer(metadata.producer);
    if (metadata.creationDate !== undefined) doc.setCreationDate(metadata.creationDate);
    if (metadata.modificationDate !== undefined) doc.setModificationDate(metadata.modificationDate);
    return Buffer.from(await doc.save({ updateMetadata: false }));
  }

  async function uploadPdf(page, name, buffer) {
    await page.locator('#file-input').setInputFiles({
      name, mimeType: 'application/pdf', buffer
    });
  }

  test('views all standard properties, edits them, and verifies the downloaded PDF round-trip', async ({ page }) => {
    const original = await createPdf({
      title: 'Original title', author: 'Original author', subject: 'Original subject',
      keywords: ['alpha', 'beta'], creator: 'Original creator', producer: 'Original producer',
      creationDate: new Date('2024-01-02T03:04:05Z'), modificationDate: new Date('2024-02-03T04:05:06Z')
    });
    await page.goto('/tools/pdf-metadata-editor/');
    await page.waitForLoadState('networkidle');
    await uploadPdf(page, 'metadata round trip.pdf', original);

    const metadata = page.locator('#pdf-metadata-display');
    await expect(metadata).toContainText('Original title');
    await expect(metadata).toContainText('Original author');
    await expect(metadata).toContainText('Original producer');
    await expect(metadata).toContainText('alpha beta');
    await expect(metadata).toContainText('Creation date');

    await page.locator('#pdf-edit-toggle').click();
    await page.locator('#pdf-edit-form [name="title"]').fill('Updated title');
    await page.locator('#pdf-edit-form [name="author"]').fill('Updated author');
    await page.locator('#pdf-edit-form [name="subject"]').fill('Updated subject');
    await page.locator('#pdf-edit-form [name="keywords"]').fill('one, two; three');
    await page.locator('#pdf-edit-form [name="creator"]').fill('Updated creator');
    await page.locator('#pdf-edit-form [name="producer"]').fill('Updated producer');
    await page.locator('#pdf-edit-form [name="creationDate"]').fill('2025-03-04T05:06');
    await page.locator('#pdf-edit-form [name="modificationDate"]').fill('2025-04-05T06:07');
    await page.locator('#pdf-save-one').click();
    await expect(page.locator('#pdf-status')).toContainText('Properties updated');
    await expect(page.locator('#pdf-download-one')).toBeEnabled();

    const downloadPromise = page.waitForEvent('download');
    await page.locator('#pdf-download-one').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('metadata-round-trip-metadata-edited.pdf');
    const result = await PDFDocument.load(await readDownloadedPdf(download), { updateMetadata: false });
    expect(result.getTitle()).toBe('Updated title');
    expect(result.getAuthor()).toBe('Updated author');
    expect(result.getSubject()).toBe('Updated subject');
    expect(result.getKeywords()).toBe('one two three');
    expect(result.getCreator()).toBe('Updated creator');
    expect(result.getProducer()).toBe('Updated producer');
    expect(result.getCreationDate()).toBeInstanceOf(Date);
    expect(result.getModificationDate()).toBeInstanceOf(Date);
  });

  test('clears standard metadata including dates and verifies the exported file', async ({ page }) => {
    const original = await createPdf({
      title: 'Private title', author: 'Private author', subject: 'Internal subject',
      keywords: ['secret'], creator: 'Private app', producer: 'Private producer',
      creationDate: new Date('2023-01-02T03:04:05Z'), modificationDate: new Date('2023-02-03T04:05:06Z')
    });
    await page.goto('/tools/pdf-metadata-editor/');
    await page.waitForLoadState('networkidle');
    await uploadPdf(page, 'private.pdf', original);
    page.on('dialog', dialog => dialog.accept());
    await page.locator('#pdf-clear-one').click();
    await expect(page.locator('#pdf-status')).toContainText('were cleared');
    await expect(page.locator('#pdf-download-one')).toBeEnabled();

    const downloadPromise = page.waitForEvent('download');
    await page.locator('#pdf-download-one').click();
    const result = await PDFDocument.load(await readDownloadedPdf(await downloadPromise), { updateMetadata: false });
    expect(result.getTitle() || '').toBe('');
    expect(result.getAuthor() || '').toBe('');
    expect(result.getSubject() || '').toBe('');
    expect(result.getKeywords() || []).toEqual([]);
    expect(result.getCreator() || '').toBe('');
    expect(result.getProducer() || '').toBe('');
    expect(result.getCreationDate()).toBeUndefined();
    expect(result.getModificationDate()).toBeUndefined();
  });

  test('applies one set of metadata to multiple PDFs and exports each file separately', async ({ page }) => {
    const first = await createPdf({ title: 'First original' });
    const second = await createPdf({ title: 'Second original' });
    await page.goto('/tools/pdf-metadata-editor/');
    await page.waitForLoadState('networkidle');
    await page.locator('#file-input').setInputFiles([
      { name: 'first.pdf', mimeType: 'application/pdf', buffer: first },
      { name: 'second.pdf', mimeType: 'application/pdf', buffer: second }
    ]);
    await expect(page.locator('.pdf-file-row')).toHaveCount(2);
    await page.locator('#pdf-edit-toggle').click();
    await page.locator('#pdf-edit-form [name="title"]').fill('Shared batch title');
    await page.locator('#pdf-apply-all').click();
    await expect(page.locator('#pdf-status')).toContainText('all 2 PDFs');
    await expect(page.locator('.pdf-file-row').nth(0)).toContainText('Edited');
    await expect(page.locator('.pdf-file-row').nth(1)).toContainText('Edited');

    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-download-file="1"]').click();
    const result = await PDFDocument.load(await readDownloadedPdf(await downloadPromise), { updateMetadata: false });
    expect(result.getTitle()).toBe('Shared batch title');

    page.on('dialog', dialog => dialog.accept());
    await page.locator('#pdf-clear-all').click();
    await expect(page.locator('#pdf-status')).toContainText('all 2 PDFs');
    const clearedDownloadPromise = page.waitForEvent('download');
    await page.locator('[data-download-file="1"]').click();
    const cleared = await PDFDocument.load(await readDownloadedPdf(await clearedDownloadPromise), { updateMetadata: false });
    expect(cleared.getTitle() || '').toBe('');
  });

  test('renders untrusted metadata as text and rejects invalid PDF content', async ({ page }) => {
    const malicious = await createPdf({
      title: '<img src=x onerror="window.__injected=true">',
      author: '<script>window.__injected=true</script>'
    });
    await page.goto('/tools/pdf-metadata-editor/');
    await page.waitForLoadState('networkidle');
    await uploadPdf(page, 'malicious.pdf', malicious);
    await expect(page.locator('#pdf-metadata-display img, #pdf-metadata-display script')).toHaveCount(0);
    await expect(page.locator('#pdf-metadata-display')).toContainText('<img');
    expect(await page.evaluate(() => window.__injected)).toBeUndefined();

    await uploadPdf(page, 'not-a-pdf.pdf', Buffer.from('This is not a PDF.'));
    await expect(page.locator('#pdf-status')).toContainText('valid PDF signature');
  });

  test('keeps the editor within narrow mobile viewports', async ({ page }) => {
    await page.goto('/tools/pdf-metadata-editor/');
    await page.waitForLoadState('networkidle');
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
    await expect(page.locator('#upload-area')).toBeVisible();
  });
});


// ============================================================
// MEETING COST CALCULATOR E2E REGRESSION COVERAGE
// ============================================================

test.describe('Meeting Cost Calculator expanded workflows', () => {
  test('converts annual salary, supports role headcount, recurring forecasts, and user-entered ROI', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#rate-basis').selectOption('annual');
    await expect(page.locator('#annual-hours-group')).toBeVisible();
    await page.locator('#participant-name').fill('Product managers');
    await page.locator('#hourly-rate').fill('104000');
    await page.locator('#participant-count').fill('2');
    await page.locator('#add-participant-btn').click();

    await expect(page.locator('#participants-list')).toContainText('2 people');
    await expect(page.locator('#participants-list')).toContainText('$50.00/hour per person');
    await expect(page.locator('#results-container')).toContainText('$100.00');

    await page.locator('#planned-duration').fill('60');
    await page.locator('#occurrences-per-week').fill('2');
    await page.locator('#weeks-per-year').fill('52');
    await page.locator('#estimated-value').fill('500');

    const results = page.locator('#results-container');
    await expect(results).toContainText('$10,400.00');
    await expect(results).toContainText('$866.67');
    await expect(results).toContainText('400.0%');
    await expect(results).toContainText('Based only on the value and cost assumptions entered');
  });

  test('includes optional prep, follow-up, overhead, and fixed expenses in the estimate', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#participant-name').fill('Consultant');
    await page.locator('#hourly-rate').fill('60');
    await page.locator('#add-participant-btn').click();
    await page.locator('#planned-duration').fill('60');
    await page.locator('#prep-minutes').fill('10');
    await page.locator('#followup-minutes').fill('5');
    await page.locator('#overhead-percent').fill('20');
    await page.locator('#additional-expenses').fill('25');

    const results = page.locator('#results-container');
    await expect(results).toContainText('$115.00');
    await expect(results).toContainText('Employer overhead (20%)');
    await expect(results).toContainText('Other expenses');
  });

  test('finishes and saves a timed meeting, persists history, and exports CSV', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#meeting-title').fill('Weekly product review');
    await page.locator('#participant-name').fill('Product manager');
    await page.locator('#hourly-rate').fill('60');
    await page.locator('#add-participant-btn').click();
    await page.locator('#start-timer-btn').click();
    await page.waitForTimeout(1200);
    await page.locator('#pause-timer-btn').click();

    const pausedTime = await page.locator('#timer-display').innerText();
    await page.waitForTimeout(1100);
    await expect(page.locator('#timer-display')).toHaveText(pausedTime);

    await page.locator('#start-timer-btn').click();
    await page.waitForTimeout(1100);
    await page.locator('#finish-meeting-btn').click();

    await expect(page.locator('.meeting-history-item')).toHaveCount(1);
    await expect(page.locator('#history-container')).toContainText('Weekly product review');
    await expect(page.locator('#meeting-status')).toContainText('saved in this browser');
    await expect(page.locator('#finish-meeting-btn')).toBeDisabled();
    await expect(page.locator('#estimated-value')).toBeDisabled();

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('simple-online-tools:meeting-cost-history:v1')));
    expect(stored).toHaveLength(1);
    expect(stored[0].title).toBe('Weekly product review');
    expect(stored[0].durationMinutes).toBeGreaterThan(0);

    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.meeting-history-item')).toHaveCount(1);
    await expect(page.locator('#history-container')).toContainText('Weekly product review');

    const downloadPromise = page.waitForEvent('download');
    await page.locator('#export-history-btn').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('meeting-cost-history.csv');
  });

  test('keeps meeting history when the current timer is reset and clears it only on request', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#participant-name').fill('Analyst');
    await page.locator('#hourly-rate').fill('40');
    await page.locator('#add-participant-btn').click();
    await page.locator('#start-timer-btn').click();
    await page.waitForTimeout(1100);
    await page.locator('#finish-meeting-btn').click();

    await page.locator('#start-timer-btn').click();
    await page.waitForTimeout(1100);
    await page.locator('#reset-timer-btn').click();
    await expect(page.locator('.meeting-history-item')).toHaveCount(1);

    page.on('dialog', dialog => dialog.accept());
    await page.locator('#clear-history-btn').click();
    await expect(page.locator('.meeting-history-item')).toHaveCount(0);
    await expect(page.locator('#export-history-btn')).toBeDisabled();
  });

  test('renders participant and meeting names as text rather than executable HTML', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#meeting-title').fill('<img src=x onerror="window.__meetingInjected=true">');
    await page.locator('#participant-name').fill('<svg onload="window.__participantInjected=true">');
    await page.locator('#hourly-rate').fill('60');
    await page.locator('#add-participant-btn').click();

    await expect(page.locator('#participants-list img, #participants-list svg')).toHaveCount(0);
    await expect(page.locator('#participants-list')).toContainText('<svg');
    expect(await page.evaluate(() => window.__participantInjected)).toBeUndefined();
  });



  test('retains visible history when browser storage refuses a clear request', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#participant-name').fill('Analyst');
    await page.locator('#hourly-rate').fill('40');
    await page.locator('#add-participant-btn').click();
    await page.locator('#start-timer-btn').click();
    await page.waitForTimeout(1100);
    await page.locator('#finish-meeting-btn').click();
    await expect(page.locator('.meeting-history-item')).toHaveCount(1);

    await page.evaluate(() => {
      Storage.prototype.removeItem = function () {
        throw new DOMException('Storage is unavailable', 'SecurityError');
      };
    });
    page.on('dialog', dialog => dialog.accept());
    await page.locator('#clear-history-btn').click();

    await expect(page.locator('.meeting-history-item')).toHaveCount(1);
    await expect(page.locator('#meeting-status')).toContainText('still available');
  });

  test('uses currency-specific precision for zero-decimal currencies', async ({ page }) => {
    await page.goto('/tools/meeting-cost-calculator/');
    await page.waitForLoadState('networkidle');

    await page.locator('#currency-select').selectOption('JPY');
    await page.locator('#participant-name').fill('Engineer');
    await page.locator('#hourly-rate').fill('100');
    await page.locator('#add-participant-btn').click();

    await expect(page.locator('#participants-list')).toContainText('¥100/hour per person');
    await expect(page.locator('#results-container')).toContainText('¥100');
  });
});


test.describe('Meta Description Generator HTML import E2E', () => {
  test('extracts raw HTML title and description locally and reports duplicate tags', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#checker-tab').click();
    const htmlImport = page.locator('details.html-import');
    await htmlImport.locator('summary').click();
    await expect(page.locator('#html-source')).toBeVisible();

    const source = '<!doctype html><html><head>' +
      '<title>Indoor Herb Gardening Guide</title>' +
      '<meta name="description" content="Learn how to grow fresh herbs indoors with practical care tips.">' +
      '<meta name="description" content="A second description for duplicate detection.">' +
      '</head><body></body></html>';

    await page.locator('#html-source').fill(source);
    await page.locator('#extract-html-btn').click();

    await expect(page.locator('#check-title')).toHaveValue('Indoor Herb Gardening Guide');
    await expect(page.locator('#check-description')).toHaveValue(
      'Learn how to grow fresh herbs indoors with practical care tips.'
    );
    await expect(page.locator('#import-status')).toContainText('multiple meta description tags (2)');
    await expect(page.locator('#check-results')).toContainText('Title tag — 27 characters');
    await expect(page.locator('#check-results')).toContainText('Meta description — 63 characters');
  });

  test('rejects empty pasted HTML without changing checker fields', async ({ page }) => {
    await page.goto('/tools/meta-description-generator/');
    await page.waitForLoadState('networkidle');
    await page.locator('#checker-tab').click();
    await page.locator('#check-title').fill('Existing title');
    const htmlImport = page.locator('details.html-import');
    await htmlImport.locator('summary').click();
    await expect(page.locator('#html-source')).toBeVisible();
    await page.locator('#html-source').fill('   ');
    await page.locator('#extract-html-btn').click();

    await expect(page.locator('#import-status')).toHaveText('Paste HTML source first.');
    await expect(page.locator('#check-title')).toHaveValue('Existing title');
  });
});
