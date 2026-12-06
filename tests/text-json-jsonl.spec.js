import { test, expect } from '@playwright/test';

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
  });

  test('explains JSONL export and uses accurate file extensions on both pages', async ({ page }) => {
    await page.goto('/tools/text-to-json-converter/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main')).toContainText('Export text and CSV data as JSONL');
    await expect(page.locator('main')).toContainText('TXT or CSV to JSONL');

    await page.goto('/tools/json-to-text-converter/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main')).toContainText('How to convert JSON to TXT or JSONL');
    await expect(page.locator('main')).toContainText('converted.jsonl');
  });
});
