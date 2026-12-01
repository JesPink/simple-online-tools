import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

async function openInvoice(page) {
  await page.goto('/tools/invoice-generator/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('#invoice-preview')).toBeVisible();
}

async function fillValidInvoice(page) {
  await page.locator('#from-company').fill('Northstar Design Studio');
  await page.locator('#from-address').fill('10 Market Street\nSan Francisco, CA');
  await page.locator('#from-email').fill('billing@example.com');
  await page.locator('#to-company').fill('Acme Client');
  await page.locator('#to-address').fill('20 Main Street\nNew York, NY');
  await page.locator('#to-email').fill('accounts@acme.example');
  await page.locator('#invoice-number').fill('INV-2026-001');
  await page.locator('#invoice-date').fill('2026-12-01');
  await page.locator('#due-date').fill('2026-12-31');
  await page.locator('#item-description-0').fill('Website design');
  await page.locator('#item-quantity-0').fill('2');
  await page.locator('#item-rate-0').fill('125.25');
}

test.describe('Invoice Generator end-to-end', () => {
  test('keeps the empty logo preview hidden until a valid logo is selected', async ({ page }) => {
    await openInvoice(page);
    await expect(page.locator('#logo-preview')).toBeHidden();
    await expect(page.locator('#logo-preview')).toHaveAttribute('hidden', '');
  });

  test('rejects a corrupt image even when its filename and MIME type look valid', async ({ page }) => {
    await openInvoice(page);
    await page.locator('#logo-upload').setInputFiles({
      name: 'corrupt-logo.png',
      mimeType: 'image/png',
      buffer: Buffer.from('this is not a PNG image')
    });
    await expect(page.locator('#invoice-status')).toContainText('not a valid PNG or JPG image');
    await expect(page.locator('#logo-preview')).toBeHidden();
    await expect(page.locator('#invoice-preview .invoice-logo')).toHaveCount(0);
  });

  test('calculates line items, discount, tax, amount paid and balance due', async ({ page }) => {
    await openInvoice(page);
    await fillValidInvoice(page);
    await page.locator('#discount-rate').fill('10');
    await page.locator('#tax-rate').fill('8.25');
    await page.locator('#amount-paid').fill('100');
    await expect(page.locator('#invoice-preview .total-row').filter({ hasText: 'Subtotal:' })).toContainText('$250.50');
    await expect(page.locator('#invoice-preview .total-row').filter({ hasText: 'Discount (10%)' })).toContainText('$25.05');
    await expect(page.locator('#invoice-preview .total-row').filter({ hasText: 'Tax (8.25%)' })).toContainText('$18.60');
    await expect(page.locator('#invoice-preview .total-row').filter({ hasText: 'Balance Due:' })).toContainText('$144.05');
  });


  test('shows a credit balance when the amount paid exceeds the invoice total', async ({ page }) => {
    await openInvoice(page);
    await fillValidInvoice(page);
    await page.locator('#amount-paid').fill('300');
    await expect(page.locator('#invoice-preview .total-final').last()).toContainText('Credit Balance:');
    await expect(page.locator('#invoice-preview .total-final').last()).toContainText('$49.50');
  });

  test('persists all sender, client, item, document and payment fields after reload', async ({ page }) => {
    await openInvoice(page);
    await fillValidInvoice(page);
    await page.locator('#document-type').selectOption('proforma');
    await page.locator('#invoice-template').selectOption('modern');
    await page.locator('#invoice-color').selectOption('15,118,110');
    await page.locator('#currency').selectOption('EUR');
    await page.locator('#payment-terms').fill('Due within 14 days');
    await page.locator('#logo-upload').setInputFiles({
      name: 'studio-logo.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAIAAAB7QOjdAAAAD0lEQVR4nGOUqzjBwMAAAAY6AWAMrjEnAAAAAElFTkSuQmCC', 'base64')
    });
    await expect(page.locator('#logo-preview')).toBeVisible();
    await expect(page.locator('#invoice-preview .invoice-logo')).toBeVisible();

    await page.locator('#notes').fill('Thank you for your business.');
    await page.locator('#amount-paid').fill('50');
    await page.waitForTimeout(500);
    await page.reload();
    await expect(page.locator('#from-company')).toHaveValue('Northstar Design Studio');
    await expect(page.locator('#to-company')).toHaveValue('Acme Client');
    await expect(page.locator('#to-email')).toHaveValue('accounts@acme.example');
    await expect(page.locator('#item-description-0')).toHaveValue('Website design');
    await expect(page.locator('#item-quantity-0')).toHaveValue('2');
    await expect(page.locator('#item-rate-0')).toHaveValue('125.25');
    await expect(page.locator('#document-type')).toHaveValue('proforma');
    await expect(page.locator('#invoice-template')).toHaveValue('modern');
    await expect(page.locator('#invoice-color')).toHaveValue('15,118,110');
    await expect(page.locator('#invoice-preview .invoice-title')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(page.locator('#invoice-preview .items-table th').first()).toHaveCSS('background-color', 'rgb(15, 118, 110)');
    await expect(page.locator('#currency')).toHaveValue('EUR');
    await expect(page.locator('#payment-terms')).toHaveValue('Due within 14 days');
    await expect(page.locator('#notes')).toHaveValue('Thank you for your business.');
    await expect(page.locator('#logo-preview')).toBeVisible();
    await expect(page.locator('#amount-paid')).toHaveValue('50');
  });

  test('keeps every document heading clear of its number across narrow and desktop widths', async ({ page }) => {
    await openInvoice(page);
    for (const width of [320, 360, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [type, label] of [
        ['invoice', 'INVOICE'],
        ['estimate', 'ESTIMATE'],
        ['quote', 'QUOTE'],
        ['proforma', 'PRO FORMA INVOICE']
      ]) {
        await page.locator('#document-type').selectOption(type);
        await expect(page.locator('#invoice-preview .invoice-title')).toHaveText(label);
        const geometry = await page.evaluate(() => {
          const title = document.querySelector('#invoice-preview .invoice-title').getBoundingClientRect();
          const meta = document.querySelector('#invoice-preview .invoice-meta').getBoundingClientRect();
          const previewDoc = window.document.querySelector('#invoice-preview .invoice-document').getBoundingClientRect();
          return {
            overlaps: title.left < meta.right && title.right > meta.left &&
              title.top < meta.bottom && title.bottom > meta.top,
            titleWithinDocument: title.left >= previewDoc.left - 1 && title.right <= previewDoc.right + 1,
            metaWithinDocument: meta.left >= previewDoc.left - 1 && meta.right <= previewDoc.right + 1
          };
        });
        expect(geometry.overlaps, `${label} heading overlaps its document number at ${width}px`).toBe(false);
        expect(geometry.titleWithinDocument, `${label} heading overflows at ${width}px`).toBe(true);
        expect(geometry.metaWithinDocument, `${label} number overflows at ${width}px`).toBe(true);
      }
    }
  });

  test('renders three visibly distinct layouts and applies each selected accent color', async ({ page }) => {
    await openInvoice(page);
    const layouts = [
      { name: 'classic' },
      { name: 'modern', header: 'rgb(37, 99, 235)', table: 'rgb(37, 99, 235)' },
      { name: 'minimal', table: 'rgba(0, 0, 0, 0)' }
    ];
    const signatures = [];
    for (const layout of layouts) {
      await page.locator('#invoice-template').selectOption(layout.name);
      await expect(page.locator('#invoice-preview > .invoice-preview')).toHaveClass(new RegExp(`invoice-template-${layout.name}`));
      const header = page.locator('#invoice-preview .invoice-header');
      const tableHeader = page.locator('#invoice-preview .items-table th').first();
      signatures.push(await header.evaluate(el => getComputedStyle(el).borderBottomWidth + '|' + getComputedStyle(el).backgroundColor));
      if (layout.name === 'modern') {
        await expect(header).toHaveCSS('background-color', layout.header);
        await expect(tableHeader).toHaveCSS('background-color', layout.table);
      } else if (layout.name === 'minimal') {
        await expect(tableHeader).toHaveCSS('background-color', layout.table);
      } else {
        const classicTableColor = await tableHeader.evaluate(el => getComputedStyle(el).backgroundColor);
        expect(classicTableColor).not.toBe('rgba(0, 0, 0, 0)');
        expect(classicTableColor).not.toBe('rgb(37, 99, 235)');
      }
    }
    expect(new Set(signatures).size).toBe(3);

    await page.locator('#invoice-template').selectOption('modern');
    for (const [value, color] of [
      ['37,99,235', 'rgb(37, 99, 235)'],
      ['15,118,110', 'rgb(15, 118, 110)'],
      ['109,40,217', 'rgb(109, 40, 217)'],
      ['51,65,85', 'rgb(51, 65, 85)'],
      ['190,18,60', 'rgb(190, 18, 60)'],
      ['180,83,9', 'rgb(180, 83, 9)']
    ]) {
      await page.locator('#invoice-color').selectOption(value);
      await expect(page.locator('#invoice-preview .invoice-header')).toHaveCSS('background-color', color);
      await expect(page.locator('#invoice-preview .items-table th').first()).toHaveCSS('background-color', color);
    }
  });

  test('uses zero-decimal currency precision for JPY', async ({ page }) => {
    await openInvoice(page);
    await page.locator('#currency').selectOption('JPY');
    await page.locator('#item-description-0').fill('Consulting');
    await page.locator('#item-quantity-0').fill('1');
    await page.locator('#item-rate-0').fill('1234.56');
    await expect(page.locator('#invoice-preview .total-final').first()).toContainText('¥1,235');
  });

  test('blocks PDF generation for invalid dates and missing required details', async ({ page }) => {
    await openInvoice(page);
    await page.locator('#generate-pdf-btn').click();
    await expect(page.locator('#invoice-status')).toContainText('Enter your business or name');
    await fillValidInvoice(page);
    await page.locator('#due-date').fill('2026-11-30');
    await page.locator('#generate-pdf-btn').click();
    await expect(page.locator('#invoice-status')).toContainText('due date cannot be earlier');
  });

  test('renders untrusted business and item text without creating HTML elements', async ({ page }) => {
    await openInvoice(page);
    await page.locator('#from-company').fill('<img src=x onerror=alert(1)>');
    await page.locator('#to-company').fill('Client');
    await page.locator('#item-description-0').fill('<svg onload=alert(1)>');
    await expect(page.locator('#invoice-preview img, #invoice-preview svg')).toHaveCount(0);
    await expect(page.locator('#invoice-preview .company-name').first()).toContainText('<img src=x onerror=alert(1)>');
  });

  test('exports a readable PDF with automatic pages for long invoices', async ({ page }) => {
    test.setTimeout(60_000);
    const pdfModuleRequests = [];
    page.on('request', request => {
      if (request.url().includes('/tools/invoice-generator/pdf-export.js')) pdfModuleRequests.push(request.url());
    });
    await openInvoice(page);
    expect(pdfModuleRequests).toHaveLength(0);
    await fillValidInvoice(page);
    await page.locator('#logo-upload').setInputFiles({
      name: 'studio-logo.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAIAAAB7QOjdAAAAD0lEQVR4nGOUqzjBwMAAAAY6AWAMrjEnAAAAAElFTkSuQmCC', 'base64')
    });
    await expect(page.locator('#logo-preview')).toBeVisible();
    await expect(page.locator('#invoice-preview .invoice-logo')).toBeVisible();
    for (let index = 2; index <= 40; index += 1) {
      await page.locator('#add-item-btn').click();
      const row = page.locator('.item-row').nth(index - 1);
      await row.locator('.item-description').fill(`Additional service line ${index} with a detailed description`);
      await row.locator('.item-quantity').fill('1');
      await row.locator('.item-rate').fill('12.50');
    }
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#generate-pdf-btn').click();
    await expect(page.locator('#invoice-status')).toContainText('PDF generated successfully', { timeout: 15000 });
    expect(pdfModuleRequests).toHaveLength(1);
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('invoice-INV-2026-001.pdf');
    const stream = await download.createReadStream();
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    const pdf = await PDFDocument.load(Buffer.concat(chunks));
    expect(pdf.getPageCount()).toBeGreaterThan(1);
  });


  test('removes the selected line item correctly after earlier rows were removed', async ({ page }) => {
    await openInvoice(page);
    await page.locator('#add-item-btn').click();
    await page.locator('#add-item-btn').click();
    await expect(page.locator('.item-row')).toHaveCount(3);
    await page.locator('.item-row').nth(0).locator('.remove-item-btn').click();
    await expect(page.locator('.item-row')).toHaveCount(2);
    await page.locator('#add-item-btn').click();
    await expect(page.locator('.item-row')).toHaveCount(3);
    await page.locator('.item-row').nth(2).locator('.remove-item-btn').click();
    await expect(page.locator('.item-row')).toHaveCount(2);
  });

  test('clears the form and saved draft', async ({ page }) => {
    await openInvoice(page);
    await fillValidInvoice(page);
    await page.waitForTimeout(400);
    await page.locator('#clear-form-btn').click();
    await expect(page.locator('#from-company')).toHaveValue('');
    await expect(page.locator('#to-company')).toHaveValue('');
    await expect(page.locator('#item-description-0')).toHaveValue('');
    await page.reload();
    await expect(page.locator('#from-company')).toHaveValue('');
    await expect(page.locator('#to-company')).toHaveValue('');
  });

  test('keeps the tool within a narrow mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await openInvoice(page);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      page: document.documentElement.scrollWidth
    }));
    expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 1);
    await expect(page.locator('#generate-pdf-btn')).toBeVisible();
    await expect(page.locator('#currency')).toBeVisible();
    await page.locator('#zoom-in-btn').click();
    await page.locator('#zoom-in-btn').click();
    await expect(page.locator('#zoom-level')).toHaveText('100%');
    await page.locator('#zoom-in-btn').click();
    await expect(page.locator('#zoom-level')).toHaveText('100%');
  });
});
