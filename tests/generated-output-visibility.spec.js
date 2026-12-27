import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const registry = JSON.parse(readFileSync(new URL('../src/tool-registry.json', import.meta.url), 'utf8'));
const categories = [...new Set(registry.map(tool => tool.primaryCategory))];
const publicRoutes = [
  '/',
  '/about/',
  '/contact/',
  '/privacy/',
  '/terms/',
  ...categories.map(slug => '/category/' + slug + '/'),
  ...registry.map(tool => '/tools/' + tool.slug + '/')
];
const requiredLinks = [
  '/category/developer-and-data/',
  '/tools/passive-voice-detector/',
  '/tools/value-proposition-generator/',
  '/tools/meeting-cost-calculator/',
  '/tools/pdf-metadata-editor/'
];

async function visibleThroughAncestors(locator) {
  const canScrollAndInspect = await locator.evaluate(element => {
    const rects = Array.from(element.getClientRects()).filter(rect => rect.width > 0 && rect.height > 0);
    if (!rects.length) return false;

    for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
      if (node.hidden || node.getAttribute('aria-hidden')?.toLowerCase() === 'true') return false;
      const style = window.getComputedStyle(node);
      if (
        style.display === 'none' ||
        style.contentVisibility === 'hidden' ||
        Number(style.opacity) === 0 ||
        (node === element && (style.visibility === 'hidden' || style.visibility === 'collapse'))
      ) return false;

      // Fully clipped nodes may retain client rects but cannot be brought
      // into view by scrolling. Detect the common zero-area clip forms first.
      const clipPath = style.clipPath || 'none';
      if (/^inset\(\s*100%(?:\s+100%){0,3}\s*\)/i.test(clipPath)) return false;
      if (/^circle\(\s*0(?:px|%)?(?:\s+at\b[^)]*)?\s*\)/i.test(clipPath)) return false;
      if (/^ellipse\(\s*0(?:px|%)?\s+0(?:px|%)?/i.test(clipPath)) return false;
      const clip = style.clip;
      if (clip && clip !== 'auto') {
        const values = clip.match(/^rect\(\s*([^,]+),\s*([^,]+),\s*([^,]+),\s*([^)]+)\)$/i);
        if (values) {
          const [top, right, bottom, left] = values.slice(1).map(value => Number.parseFloat(value));
          if (right <= left || bottom <= top) return false;
        }
      }
    }
    return true;
  });
  if (!canScrollAndInspect) return false;
  await locator.scrollIntoViewIfNeeded();
  return locator.evaluate(element => {
    for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
      if (node.hidden || node.getAttribute('aria-hidden')?.toLowerCase() === 'true') return false;
      const style = window.getComputedStyle(node);
      if (
        style.display === 'none' ||
        style.contentVisibility === 'hidden' ||
        Number(style.opacity) === 0
      ) return false;
    }

    // visibility:hidden is inherited but a descendant can explicitly restore
    // visibility:visible. Check the target's computed value, not every ancestor.
    const ownStyle = window.getComputedStyle(element);
    if (ownStyle.visibility === 'hidden' || ownStyle.visibility === 'collapse') return false;

    // A client rect alone is insufficient: clip-path can leave a layout box
    // while making the element completely invisible. Confirm that some part
    // of each target has a painted hit-testable area.
    const rects = Array.from(element.getClientRects()).filter(rect => rect.width > 0 && rect.height > 0);
    for (const rect of rects) {
      for (const xRatio of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        for (const yRatio of [0.1, 0.3, 0.5, 0.7, 0.9]) {
          const x = rect.left + rect.width * xRatio;
          const y = rect.top + rect.height * yRatio;
          const hitElements = document.elementsFromPoint(x, y);
          if (hitElements.some(hit => hit === element || element.contains(hit))) return true;
        }
      }
    }
    return false;
  });
}

test('every generated public page exposes visible sitewide crawlable links', async ({ page }) => {
  for (const route of publicRoutes) {
    const response = await page.goto(route);
    expect(response?.ok(), 'Expected ' + route + ' to load successfully').toBeTruthy();

    for (const href of requiredLinks) {
      const anchors = page.locator('a[href="' + href + '"]');
      const count = await anchors.count();
      let hasVisibleAnchor = false;
      for (let index = 0; index < count; index += 1) {
        if (await visibleThroughAncestors(anchors.nth(index))) {
          hasVisibleAnchor = true;
          break;
        }
      }
      expect(hasVisibleAnchor, route + ' must expose a visible anchor to ' + href).toBeTruthy();
    }
  }
});

test('PDF Metadata Editor guide content and headings are visible after stylesheet application', async ({ page }) => {
  await page.goto('/tools/pdf-metadata-editor/');
  const article = page.locator('#tool-container .seo-content');
  await expect(article).toHaveCount(1);

  const contentElements = article.locator('*');
  for (let index = 0; index < await contentElements.count(); index += 1) {
    expect(
      await visibleThroughAncestors(contentElements.nth(index)),
      'Guide content element ' + index + ' must be visible'
    ).toBeTruthy();
  }

  const visibleText = await article.innerText();
  const wordCount = (visibleText.match(/[A-Za-z0-9][A-Za-z0-9'’_-]*/g) || []).length;
  expect(wordCount).toBeGreaterThanOrEqual(500);
  expect(await article.locator('h2:visible').count()).toBeGreaterThanOrEqual(6);
  expect(await article.locator('h3:visible').count()).toBeGreaterThanOrEqual(5);
  expect(visibleText).toContain('XMP metadata reference');
  expect(visibleText).toContain('not a certified');
  expect(visibleText).toContain('run locally');
});


test('rejects a fully clipped anchor even when it retains a layout rectangle', async ({ page }) => {
  await page.goto('/');
  const anchor = page.locator('a[href="/category/developer-and-data/"]').first();
  expect(await anchor.count()).toBeGreaterThan(0);
  expect(await visibleThroughAncestors(anchor)).toBeTruthy();
  await page.addStyleTag({
    content: 'a[href="/category/developer-and-data/"] { clip-path: inset(100%); }'
  });
  expect(await anchor.evaluate(element => element.getClientRects().length)).toBeGreaterThan(0);
  expect(await visibleThroughAncestors(anchor)).toBeFalsy();
});

test('allows a visible descendant to override inherited visibility:hidden', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const parent = document.createElement('div');
    parent.style.visibility = 'hidden';
    const child = document.createElement('a');
    child.id = 'visibility-override-test';
    child.href = '/';
    child.textContent = 'Visible child';
    child.style.visibility = 'visible';
    parent.appendChild(child);
    document.body.appendChild(parent);
  });
  expect(await visibleThroughAncestors(page.locator('#visibility-override-test'))).toBeTruthy();
});
