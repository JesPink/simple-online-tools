/**
 * Guard SEO metadata and Cloudflare Pages not-found routing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { getCategorySEO } from '../src/category-content.js';

const root = process.cwd();
const errors = [];
const isValidIsoDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
const htmlFiles = [
  'src/index.html',
  'src/about.html',
  'src/contact.html',
  'src/privacy.html',
  'src/terms.html'
];
for (const file of htmlFiles) {
  const fullPath = path.join(root, file);
  if (!fs.existsSync(fullPath)) { errors.push(`Missing HTML source: ${file}`); continue; }
  const html = fs.readFileSync(fullPath, 'utf8');
  if (/<meta\b[^>]*(?:property=["']og:image["']|name=["']twitter:image["'])[^>]*>/i.test(html)) {
    errors.push(`${file}: social image metadata points to an asset that is not present in public/images/`);
  }
  if (/summary_large_image/i.test(html)) errors.push(`${file}: large-image Twitter card has no image asset`);
}
const robotsSourcePath = path.join(root, 'public/robots.txt');
if (!fs.existsSync(robotsSourcePath)) errors.push('Missing public/robots.txt source');
else if (!/^Disallow: \/cdn-cgi\/$/m.test(fs.readFileSync(robotsSourcePath, 'utf8'))) {
  errors.push('public/robots.txt must disallow Cloudflare-managed /cdn-cgi/ endpoints');
}
const registryPath = path.join(root, 'src/tool-registry.json');
if (!fs.existsSync(registryPath)) errors.push('Missing src/tool-registry.json');
else {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const toolSlugs = new Set(registry.map(tool => tool.slug));
  for (const tool of registry) {
    const related = tool.relatedTools || [];
    const relatedSlugs = related.map(item => typeof item === 'string' ? item : item?.slug);
    if (relatedSlugs.some(slug => !slug || !toolSlugs.has(slug))) {
      errors.push(`Tool ${tool.slug} has a relatedTools entry that does not match a registered tool`);
    }
    if (relatedSlugs.includes(tool.slug)) {
      errors.push(`Tool ${tool.slug} must not link to itself in relatedTools`);
    }
    if (new Set(relatedSlugs).size !== relatedSlugs.length) {
      errors.push(`Tool ${tool.slug} has duplicate relatedTools entries`);
    }
  }
  const categories = [...new Set(registry.map(tool => tool.primaryCategory))];
  const categoryHeadingFields = ['decisionHeading'];
  for (const field of categoryHeadingFields) {
    const values = categories.map(category => getCategorySEO(category)[field]);
    if (values.some(value => !value) || new Set(values).size !== values.length) {
      errors.push(`Category H2 field ${field} must be present and unique across all category pages`);
    }
  }

  for (const category of categories) {
    try {
      const content = getCategorySEO(category);
      if (!isValidIsoDate(content.lastModified)) errors.push(`Category ${category} must have a valid, explicit lastModified date`);
      if (content.seoTitle.length > 60) errors.push(`Category ${category} SEO title exceeds 60 characters (${content.seoTitle.length})`);
      if (content.metaDescription.length > 155) errors.push(`Category ${category} meta description exceeds 155 characters (${content.metaDescription.length})`);
      const categoryTools = registry.filter(tool => tool.primaryCategory === category);
      for (const tool of categoryTools) {
        if (!content.tools[tool.slug]) errors.push(`Category ${category} is missing a unique description for ${tool.slug}`);
        if (!isValidIsoDate(tool.seo?.lastModified)) errors.push(`Tool ${tool.slug} must have a valid, explicit SEO lastModified date`);
      }
      if (category === 'productivity-and-business' && content.seoTitle !== 'Free Business Tools for Invoices, Meetings & Messaging') {
        errors.push('Productivity & Business title must retain its primary topic and core tool intents in a concise title');
      }
      const requiredShortDescriptions = {
        'text-to-json-converter': 'Convert text or TXT files to JSON arrays, objects, or strings. Parse key-value pairs, CSV/TSV tables and JSON Lines; preserve IDs in your browser.',
        'json-to-text-converter': 'Convert JSON to TXT, readable outlines, flattened paths, key-value lines, keys, values or JSON Lines. Preserve large numbers with local processing.',
        'case-converter': 'Convert text to uppercase, lowercase, Title Case, camelCase, snake_case and more. Compare 12 formats and copy results online for free.',
        'pdf-metadata-editor': 'View PDF metadata, edit document properties, remove supported fields, and batch-apply changes to multiple PDFs. Free browser-based tool.',
        'recipe-scaler': 'Scale any recipe by servings or multiplier. Double, halve, or resize ingredient amounts with fractions, ranges, copy and print options.',
        'meta-description-generator': 'Draft source-based meta descriptions from your page summary. Compare relevant sentences, check title and snippet length, and preview search results.',
        'passive-voice-detector': 'Find common passive-voice patterns, review why they were flagged, and apply active rewrites when the actor and verb form are clear.',
        'meeting-cost-calculator': 'Calculate meeting costs from hourly rates or salaries. Track live costs, add overhead and extra time, and forecast weekly, monthly, and annual totals.',
        'email-extractor': 'Extract email addresses from text or files. Group duplicates, filter domains, review source matches, and export results privately in your browser.',
        'value-proposition-generator': 'Create value proposition statements, USP comparisons, headlines, and a Value Proposition Canvas from customer problems, benefits, and supplied evidence.',
        'invoice-generator': 'Create invoices, estimates, quotes, and pro forma invoices online. Add your logo, itemized lines, tax, discounts, and payment details. Download a free PDF.',
        'word-counter': 'Free online word and character counter. Count letters, spaces, numbers, symbols, sentences and paragraphs; check reading time and limits, and export CSV.'
      };
      for (const tool of categoryTools) {
        if (requiredShortDescriptions[tool.slug] && tool.seo?.metaDescription !== requiredShortDescriptions[tool.slug]) {
          errors.push(`Tool ${tool.slug} meta description does not match the reviewed concise copy`);
        }
      }
      if (category === 'developer-and-data' && content.seoTitle !== 'Free Developer & Data Conversion Tools') errors.push('Developer & Data category title must retain its conversion topic');
      if (content.related.includes(category)) errors.push(`Category ${category} links to itself`);
    } catch (error) {
      errors.push(error.message);
    }
  }
}
const build = fs.readFileSync(path.join(root, 'esbuild.config.js'), 'utf8');
if (!/Disallow: \/cdn-cgi\//.test(build)) {
  errors.push('Generated robots.txt must disallow Cloudflare-managed /cdn-cgi/ endpoints');
}
if (/OG_IMAGE|TWITTER_IMAGE|homepage-preview\.jpg|-preview\.jpg/.test(build)) {
  errors.push('esbuild.config.js still generates URLs for nonexistent social preview images');
}
const imagesDir = path.join(root, 'public/images');
const imageFiles = fs.existsSync(imagesDir) ? fs.readdirSync(imagesDir).filter(name => /\.(?:jpe?g|png|webp|gif)$/i.test(name)) : [];
if (imageFiles.length) console.log(`ℹ️ Found ${imageFiles.length} real public image asset(s).`);
const redirectPath = path.join(root, 'public/_redirects');
if (!fs.existsSync(redirectPath)) errors.push('Missing public/_redirects');
else {
  const redirects = fs.readFileSync(redirectPath, 'utf8').split(/\r?\n/).map(line => line.trim());
  for (const route of ['/tools/text-formatter/', '/tools/character-counter/']) {
    if (redirects.some(line => line === `${route} / 301`)) errors.push(`${route} must not redirect to the homepage (soft 404)`);
  }
}
const headersPath = path.join(root, 'public/_headers');
if (fs.existsSync(headersPath) && /^\/images\/\*/m.test(fs.readFileSync(headersPath, 'utf8'))) {
  errors.push('Remove the immutable /images/* cache rule while the directory contains no images');
}
const notFound = path.join(root, 'public/404.html');
if (!fs.existsSync(notFound)) errors.push('Missing public/404.html required for Cloudflare Pages 404 behavior');
else if (!/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(fs.readFileSync(notFound, 'utf8'))) {
  errors.push('public/404.html must contain robots noindex');
}
if (errors.length) {
  console.error('❌ SEO/routing validation failed:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log('✅ SEO/routing validation passed (no broken social-image references, proper 404 page, no homepage soft-404 redirects).');
