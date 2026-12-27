/**
 * Validate generated HTML, 404 document, and sitemap destinations.
 */
import fs from 'node:fs';
import path from 'node:path';
import { getCategorySEO } from '../src/category-content.js';
import { elementOrAncestorIsHidden, findElementByIdAndClass, hasRenderedAnchor, stripHiddenElements, stripNonRenderedHtml } from './html-validation-utils.js';

const root = path.resolve('dist');
const errors = [];
const exists = relative => fs.existsSync(path.join(root, relative));
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const absolute = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(absolute) : [absolute];
  });
}
if (!exists('404.html')) errors.push('dist/404.html is missing');
else if (!/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(fs.readFileSync(path.join(root, '404.html'), 'utf8'))) {
  errors.push('dist/404.html must be noindex');
}
const robotsPath = path.join(root, 'robots.txt');
if (!fs.existsSync(robotsPath)) errors.push('dist/robots.txt is missing');
else if (!/^Disallow: \/cdn-cgi\/$/m.test(fs.readFileSync(robotsPath, 'utf8'))) {
  errors.push('Generated dist/robots.txt must disallow Cloudflare-managed /cdn-cgi/ endpoints');
}
const registryPath = path.resolve('src/tool-registry.json');
if (fs.existsSync(registryPath)) {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const categories = [...new Set(registry.map(tool => tool.primaryCategory))];
  const renderedCategoryHeadings = new Set();

  for (const category of categories) {
    const relative = `category/${category}/index.html`;
    if (!exists(relative)) {
      errors.push(`Missing generated category page: ${relative}`);
      continue;
    }
    const html = fs.readFileSync(path.join(root, relative), 'utf8');
    const categoryContent = getCategorySEO(category);
    for (const field of ['decisionHeading']) {
      const expectedHeading = categoryContent[field];
      if (!expectedHeading || !html.includes(`<h2>${expectedHeading}</h2>`)) {
        errors.push(`${relative}: generated HTML is missing the category-specific ${field}`);
      } else if (renderedCategoryHeadings.has(expectedHeading)) {
        errors.push(`${relative}: duplicate category H2 across generated pages: ${expectedHeading}`);
      } else {
        renderedCategoryHeadings.add(expectedHeading);
      }
    }
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const descriptionMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
    const h2Texts = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)]
      .map(match => match[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim());
    if (category === 'productivity-and-business' && (!titleMatch || titleMatch[1].length > 60)) {
      errors.push(`${relative}: category title is missing or exceeds 60 characters`);
    }
    if (category === 'productivity-and-business' && (!descriptionMatch || descriptionMatch[1].length > 155)) {
      errors.push(`${relative}: category meta description is missing or exceeds 155 characters`);
    }
    if (new Set(h2Texts).size !== h2Texts.length) {
      errors.push(`${relative}: repeated H2 text found within category page`);
    }
    const contentMatch = html.match(/<section\b[^>]*class="[^"]*\bcategory-decision-content\b[^"]*"[^>]*>([\s\S]*?)<\/section>/i);
    if (!contentMatch) {
      errors.push(`${relative}: missing category decision content section`);
      continue;
    }
    const visibleText = contentMatch[1].replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, " ")
      .replace(/\s+/g, " ").trim();
    const wordCount = visibleText.split(" ").filter(Boolean).length;
    if (wordCount < 300 || wordCount > 600) {
      errors.push(`${relative}: category editorial section has ${wordCount} visible words (expected 300–600; review the actual category content)`);
    }
    if (!html.includes(`href="/category/`) || !html.includes('category-related-links')) {
      errors.push(`${relative}: missing crawlable related-category links`);
    }
    for (const tool of registry.filter(item => item.primaryCategory === category)) {
      if (!html.includes(`href="/tools/${tool.slug}/"`)) {
        errors.push(`${relative}: missing crawlable link to ${tool.slug}`);
      }
    }
  }
}
// Verify every tool page exposes a visible, crawlable breadcrumb to its parent category.
if (fs.existsSync(registryPath)) {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  for (const tool of registry) {
    const relative = `tools/${tool.slug}/index.html`;
    if (!exists(relative)) {
      errors.push(`Missing generated tool page for breadcrumb validation: dist/${relative}`);
      continue;
    }
    const html = fs.readFileSync(path.join(root, relative), 'utf8');
    const category = getCategorySEO(tool.primaryCategory);
    const breadcrumbHref = `/category/${tool.primaryCategory}/`;
    const breadcrumbMatches = [...html.matchAll(/<nav class="breadcrumbs" aria-label="Breadcrumb">([\s\S]*?)<\/nav>/g)];
    const escapedCategoryHeading = category.heading.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const expectedCategoryLink = `<a href="${breadcrumbHref}">${escapedCategoryHeading}</a>`;
    const breadcrumbMarkup = breadcrumbMatches[0]?.[1] || '';
    if (breadcrumbMatches.length !== 1 || !breadcrumbMarkup.includes(expectedCategoryLink)) {
      errors.push(`dist/${relative}: expected exactly one breadcrumb containing the category link and label ${breadcrumbHref}`);
    }
  }
}

// Every generated tool page must retain exactly one semantic H1 matching its tool name.
if (fs.existsSync(registryPath)) {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  for (const tool of registry) {
    const relative = 'tools/' + tool.slug + '/index.html';
    if (!exists(relative)) continue;
    const html = fs.readFileSync(path.join(root, relative), 'utf8');
    const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
      .map(match => match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    const expected = tool.title.split(' | ')[0].trim();
    if (h1s.length !== 1 || h1s[0] !== expected) {
      errors.push(relative + ': expected exactly one semantic H1 matching "' + expected + '"');
    }
  }
}

// The Meta Description Generator's explanatory article must be present in the initial HTML,
// not only after the tool's client-side JavaScript has rendered.
{
  const relative = 'tools/meta-description-generator/index.html';
  if (!exists(relative)) {
    errors.push('Missing generated Meta Description Generator page');
  } else {
    const html = fs.readFileSync(path.join(root, relative), 'utf8');
    const renderedHtml = stripNonRenderedHtml(html);
    const articleElement = findElementByIdAndClass(renderedHtml, 'static-seo-content', 'seo-content');
    const article = articleElement ? renderedHtml.slice(articleElement.contentStart, articleElement.contentEnd) : '';
    const visibleArticle = stripHiddenElements(article);
    const visibleText = visibleArticle
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, ' ')
      .replace(/\s+/g, ' ').trim();
    const words = (visibleText.match(/[A-Za-z0-9][A-Za-z0-9'’_-]*/g) || []).length;
    const h2Count = (visibleArticle.match(/<h2\b/gi) || []).length;
    const h3Count = (visibleArticle.match(/<h3\b/gi) || []).length;
    if (!article) errors.push(relative + ': missing static SEO article in initial HTML');
    if (words < 500) errors.push(relative + ': static SEO article has only ' + words + ' words; expected at least 500');
    if (h2Count < 6) errors.push(relative + ': expected at least six static H2 sections, found ' + h2Count);
    if (h3Count < 5) errors.push(relative + ': expected at least five static FAQ H3 headings, found ' + h3Count);
    if (articleElement && elementOrAncestorIsHidden(renderedHtml, articleElement)) {
      errors.push(relative + ': static SEO article must not have hidden/aria-hidden attributes or inline hiding styles on itself or an ancestor in initial HTML');
    }
  }
}

// The PDF Metadata Editor must expose a substantive, crawlable guide in the initial HTML.
// This checks the generated output, not merely the source template or client-rendered UI.
{
  const relative = 'tools/pdf-metadata-editor/index.html';
  if (!exists(relative)) {
    errors.push('Missing generated PDF Metadata Editor page');
  } else {
    const html = fs.readFileSync(path.join(root, relative), 'utf8');
    const renderedHtml = stripNonRenderedHtml(html);
    const articleElement = findElementByIdAndClass(renderedHtml, 'static-seo-content', 'seo-content');
    const article = articleElement ? renderedHtml.slice(articleElement.contentStart, articleElement.contentEnd) : '';
    const visibleArticle = stripHiddenElements(article);
    const visibleText = visibleArticle
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, ' ')
      .replace(/\s+/g, ' ').trim();
    const words = (visibleText.match(/[A-Za-z0-9][A-Za-z0-9'’_-]*/g) || []).length;
    const h2Count = (visibleArticle.match(/<h2\b/gi) || []).length;
    const h3Count = (visibleArticle.match(/<h3\b/gi) || []).length;
    if (!article) errors.push(relative + ': missing static PDF metadata guide in initial HTML');
    if (words < 500) errors.push(relative + ': static PDF metadata guide has only ' + words + ' words; expected at least 500');
    if (h2Count < 6) errors.push(relative + ': expected at least six descriptive H2 sections, found ' + h2Count);
    if (h3Count < 5) errors.push(relative + ': expected at least five visible FAQ H3 headings, found ' + h3Count);
    if (articleElement && elementOrAncestorIsHidden(renderedHtml, articleElement)) {
      errors.push(relative + ': static PDF metadata guide must not have hidden/aria-hidden attributes or inline hiding styles on itself or an ancestor in initial HTML');
    }
    for (const phrase of ['XMP metadata reference', 'custom XMP-only fields are not preserved', 'not a certified', 'run locally']) {
      if (!visibleText.toLowerCase().includes(phrase.toLowerCase())) {
        errors.push(relative + ': static PDF metadata guide is missing the capability boundary: ' + phrase);
      }
    }
  }
}

// Guard the three tool-page descriptions shortened after the Screaming Frog audit.
if (fs.existsSync(registryPath)) {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  for (const slug of ['case-converter', 'pdf-metadata-editor', 'recipe-scaler']) {
    const relative = `tools/${slug}/index.html`;
    if (!exists(relative)) {
      errors.push(`Missing generated tool page: ${relative}`);
      continue;
    }
    const html = fs.readFileSync(path.join(root, relative), 'utf8');
    const descriptionMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
    if (!descriptionMatch || descriptionMatch[1].length > 155) {
      errors.push(`${relative}: meta description is missing or exceeds 155 characters`);
    }
  }
}

// Verify the Email Extractor page fulfills text-extraction intent and excludes scraper targeting.
if (fs.existsSync(registryPath)) {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const tool = registry.find(item => item.slug === 'email-extractor');
  if (!tool) errors.push('Email Extractor is missing from the tool registry');
  else {
    const relative = 'tools/email-extractor/index.html';
    if (!exists(relative)) errors.push('Missing generated Email Extractor page');
    else {
      const html = fs.readFileSync(path.join(root, relative), 'utf8');
      const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '';
      const description = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1] || '';
      const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1] || '';
      const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').trim() || '';
      if (title.length > 60 || !title.toLowerCase().includes('email extractor')) errors.push('Email Extractor title is missing or too long');
      if (description.length > 155 || !description.toLowerCase().includes('extract email addresses')) errors.push('Email Extractor meta description is missing, too long, or misaligned');
      if (canonical !== 'https://simpleonlinetool.com/tools/email-extractor/') errors.push('Email Extractor canonical URL is incorrect');
      if (h1 !== 'Extract Emails from Text') errors.push('Email Extractor H1 must match the primary text-extraction intent');
      if (!html.includes('Extract email addresses from text online') || !html.includes('not an email scraper') || !html.includes('does not visit websites')) {
        errors.push('Email Extractor static SEO content must clearly describe text extraction and exclude website scraping intent');
      }
      if (/email scraper|email finder|website crawler/i.test(title + ' ' + (tool.keywords || ''))) {
        errors.push('Email Extractor title/keywords must not target scraping or contact-discovery intent');
      }
    }
  }
}


if (fs.existsSync(registryPath)) {
  const converterRequirements = [
    { slug: 'text-to-json-converter', canonical: 'https://simpleonlinetool.com/tools/text-to-json-converter/', titlePart: 'text to json converter', phrases: ['CSV', 'JSON Lines', 'leading-zero', 'locally'] },
    { slug: 'json-to-text-converter', canonical: 'https://simpleonlinetool.com/tools/json-to-text-converter/', titlePart: 'json to text converter', phrases: ['flattened paths', 'JSON Lines', 'numeric tokens', 'locally'] }
  ];
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  for (const requirement of converterRequirements) {
    const tool = registry.find(item => item.slug === requirement.slug);
    const relative = 'tools/' + requirement.slug + '/index.html';
    if (!tool || !exists(relative)) { errors.push('Missing generated converter page: ' + relative); continue; }
    const html = fs.readFileSync(path.join(root, relative), 'utf8');
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '';
    const description = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1] || '';
    const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1] || '';
    if (title.length > 60 || !title.toLowerCase().includes(requirement.titlePart)) errors.push(requirement.slug + ': title is too long or misses its primary intent');
    if (description.length > 155) errors.push(requirement.slug + ': meta description exceeds 155 characters');
    if (canonical !== requirement.canonical) errors.push(requirement.slug + ': canonical URL is incorrect');
    for (const phrase of requirement.phrases) if (!html.toLowerCase().includes(phrase.toLowerCase())) errors.push(requirement.slug + ': missing capability/privacy copy: ' + phrase);
    const reverse = requirement.slug === 'text-to-json-converter' ? '/tools/json-to-text-converter/' : '/tools/text-to-json-converter/';
    if (!html.includes('href="' + reverse + '"')) errors.push(requirement.slug + ': missing reverse-converter internal link');
  }
}


// Release gate for the two text/JSON converter articles: validate the actual generated,
// crawlable HTML rather than trusting source files or JavaScript-rendered markup.
if (fs.existsSync(registryPath)) {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  for (const slug of ['text-to-json-converter', 'json-to-text-converter']) {
    const tool = registry.find(item => item.slug === slug);
    const relative = 'tools/' + slug + '/index.html';
    if (!tool || !exists(relative)) { errors.push(slug + ': missing registry entry or generated page'); continue; }
    const html = fs.readFileSync(path.join(root, relative), 'utf8');
    const renderedHtml = stripNonRenderedHtml(html);
    const articleElement = findElementByIdAndClass(renderedHtml, 'static-seo-content', 'seo-content');
    if (!articleElement) { errors.push(relative + ': missing static SEO article in initial HTML'); continue; }
    const article = renderedHtml.slice(articleElement.contentStart, articleElement.contentEnd);
    const visibleArticle = stripHiddenElements(article);
    const visibleText = visibleArticle.replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&(?:nbsp|amp|lt|gt|quot|#39|#9);/g, ' ')
      .replace(/\s+/g, ' ').trim();
    const words = (visibleText.match(/[A-Za-z0-9][A-Za-z0-9'’_-]*/g) || []).length;
    const h2Count = (visibleArticle.match(/<h2\b/gi) || []).length;
    const h3Count = (visibleArticle.match(/<h3\b/gi) || []).length;
    const exampleCount = (visibleArticle.match(/<pre\b[^>]*>\s*<code\b/gi) || []).length;
    if (words < 500) errors.push(relative + ': static article has only ' + words + ' words; inspect for missing substantive content');
    if (h2Count < 6) errors.push(relative + ': expected at least six descriptive H2 sections, found ' + h2Count);
    if (h3Count < 5) errors.push(relative + ': FAQ questions must use semantic H3 headings (found ' + h3Count + ')');
    if (exampleCount < 1) errors.push(relative + ': missing practical before/after code example');
    if ((html.match(/class="seo-content"/g) || []).length !== 1) errors.push(relative + ': expected exactly one SEO article container');
    if (elementOrAncestorIsHidden(renderedHtml, articleElement)) errors.push(relative + ': static SEO article must not have hidden/aria-hidden attributes or inline hiding styles on itself or an ancestor in initial HTML');
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '';
    const description = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1] || '';
    const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1] || '';
    const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
    const expectedCanonical = 'https://simpleonlinetool.com/tools/' + slug + '/';
    if (title !== tool.seo?.metaTitle) errors.push(relative + ': generated title does not match registry SEO title');
    if (description !== tool.seo?.metaDescription || description.length < 120 || description.length > 155) errors.push(relative + ': meta description must match registry and be 120–155 characters');
    if (canonical !== expectedCanonical) errors.push(relative + ': canonical URL is incorrect');
    if (h1s.length !== 1 || h1s[0] !== tool.title.split(' | ')[0]) errors.push(relative + ': expected one H1 matching the tool name');
    if (/<meta\s+name=["']robots["'][^>]*noindex/i.test(html)) errors.push(relative + ': converter page must not be noindex');
    const schemas = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)]
      .map(match => { try { return JSON.parse(match[1]); } catch { errors.push(relative + ': invalid JSON-LD block'); return null; } })
      .filter(Boolean);
    if (!schemas.some(schema => schema['@type'] === 'WebApplication' || schema['@type'] === 'SoftwareApplication')) errors.push(relative + ': missing WebApplication/SoftwareApplication structured data');
    if (!schemas.some(schema => schema['@type'] === 'BreadcrumbList')) errors.push(relative + ': missing BreadcrumbList structured data');
    const faq = schemas.find(schema => schema['@type'] === 'FAQPage');
    if (!faq || !Array.isArray(faq.mainEntity) || faq.mainEntity.length < 5) errors.push(relative + ': FAQ structured data must match at least five visible questions');
    const reverse = slug === 'text-to-json-converter' ? '/tools/json-to-text-converter/' : '/tools/text-to-json-converter/';
    if (!article.includes('href="' + reverse + '"')) errors.push(relative + ': missing contextual reverse-converter link in the static article');
  }
}


// Keep the existing Email Extractor page's heading hierarchy valid as well.
// The tool UI and its SEO article share this source, so this protects both rendered and crawlable content.
{
  const relative = 'tools/email-extractor/index.html';
  if (exists(relative)) {
    const html = fs.readFileSync(path.join(root, relative), 'utf8');
    const levels = [...html.matchAll(/<h([1-6])\b[^>]*>/gi)].map(match => Number(match[1]));
    let previous = 0;
    for (const level of levels) {
      if (previous && level > previous + 1) {
        errors.push(relative + ': heading hierarchy skips from H' + previous + ' to H' + level);
      }
      previous = level;
    }
  }
}

const htmlFiles = walk(root).filter(file => file.endsWith('.html'));
const toolRegistryForAnalytics = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
for (const tool of toolRegistryForAnalytics) {
  const sourcePath = path.resolve(`src/tools/${tool.slug}/index.js`);
  if (!fs.existsSync(sourcePath)) {
    errors.push(`Missing source module for analytics validation: ${sourcePath}`);
    continue;
  }
  const source = fs.readFileSync(sourcePath, 'utf8');
  if (!source.includes('trackComplete(')) {
    errors.push(`src/tools/${tool.slug}/index.js: missing successful tool-completion analytics event`);
  }
}
// Every public page must contain exactly one GA4 loader and configuration. The 404 document is excluded.
for (const file of htmlFiles) {
  const relative = path.relative(root, file).replace(/\\/g, '/');
  if (relative.toLowerCase() === '404.html') continue;
  const html = fs.readFileSync(file, 'utf8');
  const configMatches = html.match(/gtag\(['"]config['"],\s*['"]G-69YB2G5L5P['"]\)/g) || [];
  const loaderMatches = html.match(/googletagmanager\.com\/gtag\/js\?id=G-69YB2G5L5P/g) || [];
  if (configMatches.length !== 1 || loaderMatches.length !== 1) {
    errors.push(`${relative}: expected exactly one GA4 config and loader for G-69YB2G5L5P (found ${configMatches.length} config, ${loaderMatches.length} loader)`);
  }
  if (!html.includes('["simpleonlinetool.com","www.simpleonlinetool.com"]')) {
    errors.push(`${relative}: GA4 must be restricted to the production hostname`);
  }
  for (const requiredEvent of ["tool_start", "tool_complete", "tool_action"]) {
    if (!html.includes(`send('${requiredEvent}'`) && !html.includes(`send(\"${requiredEvent}\"`)) {
      errors.push(`${relative}: missing GA4 ${requiredEvent} event support`);
    }
  }
  if (!html.includes('window.simpleOnlineToolAnalytics')) {
    errors.push(`${relative}: missing privacy-safe tool analytics API`);
  }
}
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const relative = path.relative(root, file).replace(/\\/g, '/');
  if (/<meta\b[^>]*(?:property=["']og:image["']|name=["']twitter:image["'])[^>]*>/i.test(html) ||
      /https?:\/\/simpleonlinetool\.com\/images\/[^"'\s>]+/i.test(html) ||
      /summary_large_image/i.test(html)) {
    errors.push(`${relative}: generated HTML contains an unresolved social-image reference`);
  }
}
// Prevent duplicate meta descriptions across generated pages. Parse every description
// tag regardless of attribute order, then compare browser-equivalent decoded values.
import { extractMetaDescriptions } from './meta-description-utils.js';
const metaDescriptionOwners = new Map();
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const relative = path.relative(root, file).replace(/\\/g, '/');
  for (const description of extractMetaDescriptions(html)) {
    const normalizedDescription = description.replace(/\s+/g, ' ').trim().toLowerCase();
    if (!normalizedDescription) continue;

    const existingPage = metaDescriptionOwners.get(normalizedDescription);
    if (existingPage) {
      errors.push(`${relative}: duplicate meta description also used by ${existingPage}`);
    } else {
      metaDescriptionOwners.set(normalizedDescription, relative);
    }
  }
}

// Validate static-page heading hierarchy and direct internal discovery links.
const staticPageHeadings = {
  about: 'About Simple Online Tools',
  contact: 'Contact Us',
  privacy: 'Privacy Policy',
  terms: 'Terms of Service'
};
const staticRoutes = Object.keys(staticPageHeadings);
const homepagePath = path.join(root, 'index.html');
if (!fs.existsSync(homepagePath)) {
  errors.push('dist/index.html is missing; static-page discovery links cannot be checked');
} else {
  const homepage = fs.readFileSync(homepagePath, 'utf8');
  for (const page of staticRoutes) {
    if (!homepage.includes(`href="/${page}/"`)) {
      errors.push(`dist/index.html: missing direct canonical internal link to /${page}/`);
    }
  }
}
for (const [page, expectedHeading] of Object.entries(staticPageHeadings)) {
  const relative = `${page}/index.html`;
  if (!exists(relative)) {
    errors.push(`Missing generated static page: dist/${relative}`);
    continue;
  }
  const html = fs.readFileSync(path.join(root, relative), 'utf8');
  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  const headingText = headings[0]?.[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
  if (headings.length !== 1 || headingText !== expectedHeading) {
    errors.push(`dist/${relative}: expected exactly one H1 ("${expectedHeading}"), found ${headings.length} (${headingText || 'none'})`);
  }
  for (const linkedPage of staticRoutes) {
    if (!html.includes(`href="/${linkedPage}/"`)) {
      errors.push(`dist/${relative}: missing direct canonical footer link to /${linkedPage}/`);
    }
  }
}

// Verify sitewide links in the HTML that Cloudflare actually publishes.
// Component modules are not a build input; these assertions protect the real templates.
for (const file of walk(root).filter(file => file.endsWith('.html'))) {
  const relative = path.relative(root, file).replace(/\\/g, '/');
  if (relative === '404.html') continue;
  const html = fs.readFileSync(file, 'utf8');
  for (const href of [
    '/category/developer-and-data/',
    '/tools/passive-voice-detector/',
    '/tools/value-proposition-generator/',
    '/tools/meeting-cost-calculator/',
    '/tools/pdf-metadata-editor/'
  ]) {
    if (!hasRenderedAnchor(html, href)) {
      errors.push(relative + ': missing sitewide crawlable anchor to ' + href);
    }
  }
}

const sitemapPath = path.join(root, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) errors.push('dist/sitemap.xml is missing');
else {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1]);
  const locations = entries.map(entry => entry.match(/<loc>(https?:\/\/[^<]+)<\/loc>/)?.[1]).filter(Boolean);
  const registry = JSON.parse(fs.readFileSync(path.resolve('src/tool-registry.json'), 'utf8'));
  const categories = [...new Set(registry.map(tool => tool.primaryCategory))];
  const expectedLastModified = new Map([
    ['https://simpleonlinetool.com/about/', '2026-11-26'],
    ['https://simpleonlinetool.com/privacy/', '2026-11-28'],
    ['https://simpleonlinetool.com/terms/', '2026-11-24'],
    ['https://simpleonlinetool.com/contact/', '2026-11-24'],
    ...categories.map(category => [`https://simpleonlinetool.com/category/${category}/`, getCategorySEO(category).lastModified]),
    ...registry.map(tool => [`https://simpleonlinetool.com/tools/${tool.slug}/`, tool.seo?.lastModified])
  ]);
  const expectedLocations = new Set([
    'https://simpleonlinetool.com/',
    ...expectedLastModified.keys()
  ]);
  if (locations.length !== expectedLocations.size) errors.push(`Sitemap should contain ${expectedLocations.size} canonical URLs, found ${locations.length}`);
  if (new Set(locations).size !== locations.length) errors.push('Sitemap contains duplicate URLs');
  for (const location of locations) {
    if (!expectedLocations.has(location)) errors.push(`Unexpected sitemap URL: ${location}`);
    const url = new URL(location);
    const pathname = decodeURIComponent(url.pathname);
    if (pathname !== '/' && !pathname.endsWith('/')) { errors.push(`Noncanonical sitemap URL: ${location}`); continue; }
    const relative = pathname === '/' ? 'index.html' : `${pathname.slice(1)}index.html`;
    if (!exists(relative)) errors.push(`Sitemap URL has no generated page: ${location}`);
  }
  for (const entry of entries) {
    const location = entry.match(/<loc>(https?:\/\/[^<]+)<\/loc>/)?.[1];
    const lastmod = entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (location === 'https://simpleonlinetool.com/') {
      if (lastmod) errors.push('Homepage sitemap entry must omit lastmod until a reliable modification date is tracked');
    } else {
      const expected = expectedLastModified.get(location);
      if (!lastmod) errors.push(`Sitemap entry is missing lastmod: ${location}`);
      else if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod) || Number.isNaN(Date.parse(lastmod))) errors.push(`Invalid sitemap lastmod date for ${location}: ${lastmod}`);
      else if (lastmod !== expected) errors.push(`Sitemap lastmod for ${location} does not match source metadata (${expected})`);
      else if (Date.parse(lastmod) > Date.now()) errors.push(`Sitemap lastmod is in the future for ${location}`);
    }
  }
  if (/<(?:changefreq|priority)>/i.test(sitemap)) errors.push('Sitemap should omit changefreq and priority because Google ignores these fields');
}
if (errors.length) {
  console.error('❌ Generated-output validation failed:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`✅ Generated-output validation passed (${htmlFiles.length} HTML pages, 404 page present, sitemap destinations exist).`);
