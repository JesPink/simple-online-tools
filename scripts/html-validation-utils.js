/**
 * Dependency-free HTML inspection helpers for generated-output validation.
 * Handles attribute order/quoting, nested target elements, and inert template content.
 */

function parseAttributes(openingTag) {
  const attributes = new Map();
  const tagNameMatch = openingTag.match(/^<\s*[A-Za-z][\w:-]*/);
  if (!tagNameMatch) return attributes;

  const source = openingTag.slice(tagNameMatch[0].length).replace(/\/?>\s*$/, '');
  const attributePattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let match;
  while ((match = attributePattern.exec(source))) {
    attributes.set(match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? '');
  }
  return attributes;
}

function findMatchingElement(html, tagName, matchesAttributes = () => true) {
  const tokenPattern = new RegExp(
    '<!--[\\s\\S]*?-->|<(script|style)\\b[^>]*>[\\s\\S]*?<\\/\\1\\s*>|<\\/?' + tagName + '\\b[^>]*>',
    'gi'
  );
  let match;
  let start = null;
  let depth = 0;

  while ((match = tokenPattern.exec(html))) {
    const token = match[0];
    if (/^<!--/.test(token) || /^<(script|style)\b/i.test(token)) continue;

    if (new RegExp('^<\\s*' + tagName + '\\b', 'i').test(token)) {
      if (start === null) {
        const attributes = parseAttributes(token);
        if (!matchesAttributes(attributes)) continue;
        start = { start: match.index, contentStart: tokenPattern.lastIndex, openingTag: token, attributes };
      }
      // HTML ignores the self-closing slash on non-void elements such as div/template.
      depth += 1;
      if (depth === 0) return { ...start, contentEnd: match.index, end: tokenPattern.lastIndex };
      continue;
    }

    if (start !== null && new RegExp('^<\\s*\\/\\s*' + tagName + '\\b', 'i').test(token)) {
      depth -= 1;
      if (depth === 0) return { ...start, contentEnd: match.index, end: tokenPattern.lastIndex };
    }
  }
  return null;
}

export function findElementByIdAndClass(html, id, className, tagName = 'div') {
  return findMatchingElement(
    html,
    tagName,
    attributes => attributes.get('id') === id &&
      (attributes.get('class') || '').split(/\s+/).includes(className)
  );
}

export function findElementContentByIdAndClass(html, id, className, tagName = 'div') {
  const found = findElementByIdAndClass(html, id, className, tagName);
  return found ? html.slice(found.contentStart, found.contentEnd) : '';
}

export function elementIsHidden(openingTag) {
  const attributes = parseAttributes(openingTag);
  if (attributes.has('hidden')) return true;
  if ((attributes.get('aria-hidden') || '').trim().toLowerCase() === 'true') return true;

  return (attributes.get('style') || '').split(';').some(declaration => {
    const separator = declaration.indexOf(':');
    if (separator < 0) return false;
    const property = declaration.slice(0, separator).trim().toLowerCase();
    const value = declaration.slice(separator + 1).replace(/\s*!important\s*$/i, '').trim().toLowerCase();
    if (property === 'display') return value === 'none';
    if (property === 'visibility') return value === 'hidden' || value === 'collapse';
    if (property === 'content-visibility') return value === 'hidden';
    if (property === 'opacity') return Number(value) === 0;
    return false;
  });
}

function stripBlocks(html, tagName) {
  const tokenPattern = new RegExp(
    '<!--[\\s\\S]*?-->|<(script|style)\\b[^>]*>[\\s\\S]*?<\\/\\1\\s*>|<\\/?' + tagName + '\\b[^>]*>',
    'gi'
  );
  let output = '';
  let cursor = 0;
  let depth = 0;
  let match;

  while ((match = tokenPattern.exec(html))) {
    const token = match[0];
    if (/^<!--/.test(token) || /^<(script|style)\b/i.test(token)) continue;
    const isOpening = new RegExp('^<\\s*' + tagName + '\\b', 'i').test(token);

    if (isOpening) {
      if (depth === 0) output += html.slice(cursor, match.index);
      // HTML ignores the self-closing slash on non-void elements.
      depth += 1;
      if (depth === 0) cursor = tokenPattern.lastIndex;
    } else if (depth > 0) {
      depth -= 1;
      if (depth === 0) cursor = tokenPattern.lastIndex;
    }
  }

  // Fail closed on an unterminated template: its remaining content is inert.
  if (depth > 0) return output;
  return output + html.slice(cursor);
}

export function stripNonRenderedHtml(html) {
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, ' ');
  const withoutScripts = withoutComments.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, ' ');
  const withoutStyles = withoutScripts.replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, ' ');
  return stripBlocks(withoutStyles, 'template');
}

export function hasRenderedAnchor(html, expectedHref) {
  const rendered = stripNonRenderedHtml(html);
  const anchors = rendered.match(/<a\b[^>]*>/gi) || [];
  return anchors.some(openingTag => parseAttributes(openingTag).get('href') === expectedHref);
}
