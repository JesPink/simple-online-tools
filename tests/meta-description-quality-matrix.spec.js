import { test, expect } from '@playwright/test';

const cases = [
  {
    name: 'SaaS product page',
    title: 'Free Project Management Software for Small Teams',
    keyword: 'project management software',
    summary: 'Plan projects, assign tasks, and track deadlines in one shared workspace. Small teams can use Kanban boards, calendar views, and automated reminders to keep work moving. The free plan supports up to five users and includes unlimited projects.'
  },
  {
    name: 'E-commerce product page',
    title: 'Ergonomic Mesh Office Chair with Lumbar Support',
    keyword: 'ergonomic mesh office chair',
    summary: 'This adjustable office chair combines breathable mesh with lumbar support for comfortable desk work. It includes 4D armrests, adjustable seat depth, and a five-year frame warranty. Orders ship free across Thailand.'
  },
  {
    name: 'Professional service page',
    title: 'Residential Solar Panel Installation in Chiang Mai',
    keyword: 'solar panel installation Chiang Mai',
    summary: 'Our team designs and installs rooftop solar systems for homes across Chiang Mai. Each project includes a site assessment, system design, installation, and handover guidance. Homeowners receive monitoring setup and documentation after installation.'
  },
  {
    name: 'Informational article',
    title: 'How to Grow Basil Indoors: A Beginner Guide',
    keyword: 'grow basil indoors',
    summary: 'Learn how to grow basil indoors with the right light, watering routine, and potting mix. This guide explains how to choose a container, prune new growth, and recognize common signs of overwatering. A troubleshooting section covers yellow leaves and slow growth.'
  },
  {
    name: 'Education course page',
    title: 'Beginner Excel Course with Practical Exercises',
    keyword: 'beginner Excel course',
    summary: 'This beginner course teaches spreadsheet basics through short lessons and guided exercises. Students practice formulas, sorting, filtering, and simple charts using downloadable workbooks. No previous Excel experience is required.'
  },
  {
    name: 'Sparse / weak summary',
    title: 'Best Running Shoes for Beginners',
    keyword: 'running shoes for beginners',
    summary: 'Comfortable shoes for beginners.'
  },
  {
    name: 'Long source sentence',
    title: 'Thailand Travel Insurance for Digital Nomads',
    keyword: 'Thailand travel insurance',
    summary: 'Compare travel insurance options for digital nomads staying in Thailand, including medical coverage, emergency assistance, trip interruption, baggage protection, policy exclusions, eligibility requirements, and support when traveling between countries.'
  },
  {
    name: 'Unsupported keyword',
    title: 'Online Invoice Generator',
    keyword: 'free invoice generator',
    summary: 'Create professional invoices in your browser, add business and customer details, list products or services, calculate totals, and export a PDF for your records.'
  }
];

function simpleQualityReview(drafts, title) {
  return drafts.map(text => {
    const length = Array.from(text).length;
    const titleTerms = title.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(term => term.length > 2);
    const draft = text.toLowerCase();
    const titleCoverage = titleTerms.length
      ? titleTerms.filter(term => draft.includes(term)).length / titleTerms.length
      : 0;
    return {
      text,
      characters: length,
      titleTermCoverage: Number(titleCoverage.toFixed(2)),
      withinSuggestedRange: length >= 70 && length <= 160,
      completeSentence: /[.!?]$/.test(text)
    };
  });
}

test.describe('Meta Description Generator real-input quality matrix', () => {
  for (const item of cases) {
    test(item.name, async ({ page }) => {
      await page.goto('/tools/meta-description-generator/');
      await page.waitForLoadState('networkidle');
      await page.locator('#page-title').fill(item.title);
      await page.locator('#content-summary').fill(item.summary);
      await page.locator('#target-keyword').fill(item.keyword);
      await page.locator('#generate-btn').click();

      const firstDraft = page.locator('.meta-text');
      const result = page.locator('#meta-preview');
      const hasDraft = await firstDraft.count();
      let drafts = [];

      if (hasDraft) {
        drafts.push((await firstDraft.first().textContent()).trim());
        const more = page.locator('#show-more-btn');
        if (await more.count()) {
          await more.click();
          drafts = await page.locator('.variant-option').evaluateAll(cards =>
            cards.map(card => card.querySelector('.meta-text, .variant-text')?.textContent?.trim()).filter(Boolean)
          );
        }
      }

      const review = simpleQualityReview(drafts, item.title);
      console.log('META_DESCRIPTION_QUALITY_MATRIX', JSON.stringify({
        case: item.name,
        title: item.title,
        keyword: item.keyword,
        sourceSummary: item.summary,
        drafts: review,
        errorOrNote: (await result.textContent()).trim().slice(0, 500)
      }));

      if (item.name === 'Sparse / weak summary') {
        expect(hasDraft).toBe(0);
        await expect(result).toContainText(/summary|sentence|fragment|clearer/i);
      } else {
        expect(hasDraft).toBeGreaterThan(0);
        expect(drafts.length).toBeGreaterThan(0);
        for (const draft of drafts) {
          expect(item.summary).toContain(draft.endsWith('.') ? draft.slice(0, -1) : draft);
          expect(draft).toMatch(/[.!?]$/);
          expect(Array.from(draft).length).toBeGreaterThanOrEqual(50);
          expect(Array.from(draft).length).toBeLessThanOrEqual(160);
        }
      }
    });
  }
});
