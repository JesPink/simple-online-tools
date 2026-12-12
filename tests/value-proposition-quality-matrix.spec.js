import { test, expect } from '@playwright/test';

const scenarios = [
  {
    name: 'B2B SaaS with complete positioning evidence',
    inputs: {
      audience: 'small ecommerce teams',
      problem: 'keeping product inventory accurate across multiple sales channels',
      product: 'StockPilot',
      feature: 'shared stock updates across storefronts and marketplaces',
      benefit: 'fewer overselling incidents and clearer stock visibility',
      customerJob: 'keep product availability accurate while selling in several places',
      painReliever: 'automatic stock synchronization across connected channels',
      gainCreator: 'a shared view of stock levels and low-stock alerts',
      alternative: 'spreadsheets and manual stock checks',
      competitorStrength: 'familiar and inexpensive',
      differentiator: 'automatic stock synchronization across connected sales channels',
      proof: 'a 12-week pilot with 8 stores reduced stock mismatches by 34%'
    },
    format: 'all',
    focus: 'all',
    count: '8'
  },
  {
    name: 'Local professional service with concrete customer outcome',
    inputs: {
      audience: 'independent home renovators',
      problem: 'losing time coordinating site visits and quote approvals',
      product: 'BuildFlow',
      feature: 'a shared project schedule with client approvals',
      benefit: 'fewer coordination messages and clearer project status'
    },
    format: 'all',
    focus: 'all',
    count: '8'
  },
  {
    name: 'E-commerce product with feature-led inputs',
    inputs: {
      audience: 'commuters who carry laptops daily',
      problem: 'protecting electronics while keeping essentials organized',
      product: 'MetroPack 20L',
      feature: 'a padded laptop compartment, water-resistant fabric, and quick-access pockets',
      benefit: 'organized daily carry with added protection'
    },
    format: 'proposition',
    focus: 'feature',
    count: '5'
  },
  {
    name: 'Education offer with problem-focused pitch',
    inputs: {
      audience: 'adult learners changing careers',
      problem: 'not knowing which practical skills to learn first',
      product: 'CareerStart',
      feature: 'guided learning paths and portfolio projects',
      benefit: 'a clearer route toward entry-level applications'
    },
    format: 'elevator',
    focus: 'problem',
    count: '5'
  },
  {
    name: 'Nonprofit with an evidence-backed proposition',
    inputs: {
      audience: 'local food donors and volunteers',
      problem: 'surplus food going unused while nearby families need support',
      product: 'ShareTable',
      feature: 'a local pickup coordination network',
      benefit: 'more usable food reaching community partners',
      proof: 'the pilot coordinated 420 food pickups with 14 community partners'
    },
    format: 'proofLed',
    focus: 'differentiation',
    count: '5'
  },
  {
    name: 'USP comparison with alternative and balanced competitor strength',
    inputs: {
      audience: 'independent consultants',
      problem: 'coordinating appointments by email',
      product: 'ClearSlot',
      feature: 'a shared booking page',
      benefit: 'fewer scheduling messages',
      alternative: 'generic calendar links',
      competitorStrength: 'a familiar workflow and low setup effort',
      differentiator: 'booking rules tailored to each service'
    },
    format: 'usp',
    focus: 'differentiation',
    count: '5'
  },
  {
    name: 'Sparse benefit and differentiation fields',
    inputs: {
      audience: 'small business owners',
      problem: 'managing customer requests',
      product: 'DeskMate',
      feature: 'a shared inbox'
    },
    format: 'all',
    focus: 'all',
    count: '8'
  },
  {
    name: 'Multilingual and punctuation-heavy inputs',
    inputs: {
      audience: '独立顾问 / independent consultants',
      problem: 'email-based scheduling — delays, duplicate messages, and last-minute changes',
      product: 'ClearSlot™',
      feature: 'a shared booking page (with time-zone-aware availability)',
      benefit: 'fewer scheduling messages; clearer client expectations'
    },
    format: 'all',
    focus: 'all',
    count: '8'
  }
];

async function fillInputs(page, inputs) {
  const advancedFields = ['customerJob', 'painReliever', 'gainCreator', 'alternative', 'competitorStrength', 'differentiator', 'proof'];
  if (advancedFields.some(key => Object.prototype.hasOwnProperty.call(inputs, key))) {
    const details = page.locator('.value-advanced-fields');
    if (!(await details.getAttribute('open'))) {
      await details.locator('summary').click();
    }
  }
  const selectors = {
    audience: '#target-audience',
    problem: '#main-problem',
    product: '#product-name',
    feature: '#key-feature',
    benefit: '#key-benefit',
    customerJob: '#customer-job-input',
    painReliever: '#pain-reliever-input',
    gainCreator: '#gain-creator-input',
    alternative: '#alternative-input',
    competitorStrength: '#competitor-strength-input',
    differentiator: '#differentiator-input',
    proof: '#proof-input'
  };
  for (const [key, value] of Object.entries(inputs)) {
    await page.locator(selectors[key]).fill(value);
  }
}

function reviewDrafts(drafts, inputs) {
  return drafts.map(text => {
    const normalized = text.toLowerCase();
    const terms = [inputs.audience, inputs.problem, inputs.product, inputs.feature]
      .filter(Boolean)
      .flatMap(value => value.toLowerCase().split(/[^\p{L}\p{N}]+/u))
      .filter(token => token.length > 3);
    const matched = terms.filter(token => normalized.includes(token));
    return {
      text,
      characters: Array.from(text).length,
      inputTermCoverage: terms.length ? Number((matched.length / terms.length).toFixed(2)) : 0,
      containsProductName: normalized.includes(inputs.product.toLowerCase()),
      containsAudience: normalized.includes(inputs.audience.toLowerCase()),
      containsUnsupportedSuperlatives: /best|#1|world.?class|guaranteed|revolutionary/i.test(text),
      awkwardConstruction: /dealing with (?:keeping|losing|not knowing)|face not knowing|which (?:a|an|the)\b|\bwith\s+with\b|if you are (?:adult learners|small business owners)|\b(?:DeskMate|BuildFlow)\s+and\s+(?:fewer|clearer|more|less)\b|to help address managing customer requests|\bwith\b[^.]{0,80}\bwith a focus on\b|\bwith\b[^.]{0,80}\bwith\b/i.test(text),
      grammaticalEnd: /[.!?]$/.test(text)
    };
  });
}

test.describe('Value Proposition Generator real-input quality matrix', () => {
  for (const scenario of scenarios) {
    test(scenario.name, async ({ page }) => {
      await page.goto('/tools/value-proposition-generator/');
      await page.waitForLoadState('networkidle');
      await fillInputs(page, scenario.inputs);
      await page.locator('#output-format').selectOption(scenario.format);
      await page.locator('#message-focus').selectOption(scenario.focus);
      await page.locator('#variation-count').selectOption(scenario.count);
      await expect(page.locator('#generate-btn')).toBeEnabled();
      await page.locator('#generate-btn').click();

      const outputs = await page.locator('.result-text').allTextContents();
      const canvas = await page.locator('.value-canvas').allTextContents();
      const allDrafts = outputs.map(text => text.trim()).filter(Boolean);
      const review = reviewDrafts(allDrafts, scenario.inputs);
      console.log('VALUE_PROPOSITION_QUALITY_MATRIX', JSON.stringify({
        case: scenario.name,
        inputs: scenario.inputs,
        format: scenario.format,
        focus: scenario.focus,
        requestedCount: scenario.count,
        drafts: review,
        canvas: canvas.map(text => text.trim()),
        notes: (await page.locator('#generation-notes').textContent()).trim(),
        resultCount: (await page.locator('#results-counter').textContent()).trim()
      }));

      expect(allDrafts.length + canvas.length).toBeGreaterThan(0);
      expect(new Set(allDrafts.map(text => text.toLowerCase())).size).toBe(allDrafts.length);
      for (const draft of allDrafts) {
        expect(draft).not.toMatch(/undefined|null/);
        expect(draft).toMatch(/[.!?]$/);
        expect(Array.from(draft).length).toBeLessThanOrEqual(220);
        expect(draft).not.toMatch(/best|#1|world.?class|guaranteed|revolutionary/i);
        expect(draft).not.toMatch(/dealing with (?:keeping|losing|not knowing)|face not knowing|which (?:a|an|the)\b|\bwith\s+with\b|if you are (?:adult learners|small business owners)|\b(?:DeskMate|BuildFlow)\s+and\s+(?:fewer|clearer|more|less)\b|to help address managing customer requests|\bwith\b[^.]{0,80}\bwith a focus on\b|\bwith\b[^.]{0,80}\bwith\b/i);
      }
    });
  }

  test('does not create unsupported comparison or proof-led copy', async ({ page }) => {
    await page.goto('/tools/value-proposition-generator/');
    await page.waitForLoadState('networkidle');
    await fillInputs(page, {
      audience: 'independent consultants',
      problem: 'coordinating appointments by email',
      product: 'ClearSlot',
      feature: 'a shared booking page',
      alternative: 'generic calendar links'
    });
    await page.locator('#output-format').selectOption('usp');
    await page.locator('#message-focus').selectOption('differentiation');
    await page.locator('#generate-btn').click();
    await expect(page.locator('.result-item')).toHaveCount(0);
    await expect(page.locator('#generation-notes')).toContainText('meaningful, customer-relevant difference');

    await page.locator('#output-format').selectOption('proofLed');
    await page.locator('#generate-btn').click();
    await expect(page.locator('.result-item')).toHaveCount(0);
    await expect(page.locator('#generation-notes')).toContainText('evidence');
  });

  test('invalidates stale drafts when any source field changes', async ({ page }) => {
    await page.goto('/tools/value-proposition-generator/');
    await page.waitForLoadState('networkidle');
    await fillInputs(page, {
      audience: 'independent consultants',
      problem: 'coordinating appointments by email',
      product: 'ClearSlot',
      feature: 'a shared booking page',
      benefit: 'fewer scheduling messages'
    });
    await page.locator('#generate-btn').click();
    await expect(page.locator('.result-item')).toHaveCount(5);
    await page.locator('#product-name').fill('ClearSlot Pro');
    await expect(page.locator('#results-container')).toContainText('Your inputs changed');
    await expect(page.locator('#refine-btn')).toBeDisabled();
    await expect(page.locator('#results-actions')).toBeHidden();
  });

  test('message focus never silently returns an empty result for a valid format', async ({ page }) => {
    await page.goto('/tools/value-proposition-generator/');
    await page.waitForLoadState('networkidle');
    await fillInputs(page, {
      audience: 'independent consultants',
      problem: 'coordinating appointments by email',
      product: 'ClearSlot',
      feature: 'a shared booking page',
      benefit: 'fewer scheduling messages',
      differentiator: 'booking rules tailored to each service'
    });
    await page.locator('#output-format').selectOption('headline');
    await page.locator('#message-focus').selectOption('problem');
    await page.locator('#variation-count').selectOption('3');
    await page.locator('#generate-btn').click();
    const headlineCount = (await page.locator('#results-counter').textContent()).trim();
    console.log('VALUE_PROPOSITION_FOCUS_COMPATIBILITY', JSON.stringify({
      format: 'headline',
      focus: 'problem',
      resultCount: headlineCount,
      emptyMessage: (await page.locator('#results-container').textContent()).trim()
    }));
    await expect(page.locator('.result-item')).toHaveCount(3);

    await page.locator('#output-format').selectOption('canvas');
    await page.locator('#message-focus').selectOption('differentiation');
    await page.locator('#generate-btn').click();
    await expect(page.locator('.value-canvas')).toHaveCount(1);
    await expect(page.locator('#generation-notes')).toContainText('not supported');
  });
});

test('renders HTML-like source fields as text without creating markup', async ({ page }) => {
  await page.goto('/tools/value-proposition-generator/');
  await page.waitForLoadState('networkidle');
  await fillInputs(page, {
    audience: '<img src=x onerror=alert(1)> founders',
    problem: 'manual reporting and duplicated work',
    product: 'Report Helper',
    feature: 'automated report drafts',
    benefit: 'fewer manual steps'
  });
  await page.locator('#generate-btn').click();
  await expect(page.locator('#results-container img')).toHaveCount(0);
  await expect(page.locator('#results-container')).toContainText('<img src=x onerror=alert(1)> founders');
});
