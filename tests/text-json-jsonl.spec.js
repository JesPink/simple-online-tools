import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.describe('Text and JSON converters — JSONL export', () => {
  test('converts a CSV table to JSONL and downloads a .jsonl file', async ({ page }) => {
    await page.goto('/tools/text-to-json-converter/');
    await page.waitForLoadState('networkidle');

    await page.locator('#tj-input').fill('id,name\n00123,Ada\n9007199254740993,Lin');
    await page.locator('#tj-mode').selectOption('table');
    await page.locator('#tj-output-format').selectOption('jsonl');
    await page.locator('#tj-convert').click();

    const output = page.locator('#tj-output');
    await expect(output).toHaveValue('{"id":"00123","name":"Ada"}\n{"id":"9007199254740993","name":"Lin"}');
    await expect(page.locator('#tj-output-title')).toHaveText('JSON Lines output');

    const downloadPromise = page.waitForEvent('download');
    await page.locator('#tj-download').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('converted.jsonl');
    expect(await readFile(await download.path(), 'utf8')).toBe('{"id":"00123","name":"Ada"}\n{"id":"9007199254740993","name":"Lin"}');
  });

  test('converts a top-level JSON array to JSONL and downloads a .jsonl file', async ({ page }) => {
    await page.goto('/tools/json-to-text-converter/');
    await page.waitForLoadState('networkidle');

    await page.locator('#tj-input').fill('[{"id":1,"name":"Ada"},{"id":2,"name":"Lin"}]');
    await page.locator('#tj-mode').selectOption('jsonl');
    await page.locator('#tj-convert').click();

    await expect(page.locator('#tj-output')).toHaveValue('{"id":1,"name":"Ada"}\n{"id":2,"name":"Lin"}');
    await expect(page.locator('#tj-download')).toHaveText('Download JSONL');

    const downloadPromise = page.waitForEvent('download');
    await page.locator('#tj-download').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('converted.jsonl');
    expect(await readFile(await download.path(), 'utf8')).toBe('{"id":1,"name":"Ada"}\n{"id":2,"name":"Lin"}');
  });

  test('keeps the JSONL metadata, canonical URLs, and primary search intent aligned', async ({ page }) => {
    await page.goto('/tools/text-to-json-converter/');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveTitle('Text to JSON Converter & JSONL Export | Free');
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://simpleonlinetool.com/tools/text-to-json-converter/');
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', 'Convert text or TXT files to JSON or JSONL. Parse key-value pairs, CSV/TSV tables and JSON Lines; preserve IDs in your browser.');

    await page.goto('/tools/json-to-text-converter/');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveTitle('JSON to Text Converter & JSONL Export | Free');
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://simpleonlinetool.com/tools/json-to-text-converter/');
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', 'Convert JSON to TXT or JSONL, readable outlines, flattened paths, key-value lines, keys and values. Preserve large numbers with local processing.');
  });

  test('keeps both converter pages within a narrow mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const slug of ['text-to-json-converter', 'json-to-text-converter']) {
      await page.goto('/tools/' + slug + '/');
      await page.waitForLoadState('networkidle');
      const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth }));
      expect(dimensions.document, slug + ' should not overflow horizontally').toBeLessThanOrEqual(dimensions.viewport);
      await expect(page.locator('#tj-input')).toBeVisible();
    }
  });

  test('explains JSONL export and uses accurate file extensions on both pages', async ({ page }) => {
    await page.goto('/tools/text-to-json-converter/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#static-seo-content')).toContainText('Export text and CSV data as JSONL');
    await expect(page.locator('#static-seo-content')).toContainText('TXT or CSV to JSONL');

    await page.goto('/tools/json-to-text-converter/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#static-seo-content')).toContainText('How to convert JSON to TXT or JSONL');
    await expect(page.locator('#static-seo-content')).toContainText('converted.jsonl');
  });
});
