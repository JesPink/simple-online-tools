/**
 * Dependency-free HTML inspection helpers for generated-output validation.
 * Visibility checks cover hidden attributes, aria-hidden, and inline CSS on an
 * element or its ancestors; they do not attempt browser CSS cascade computation.
 */

function parseAttributes(openingTag) {
  const attributes = new Map();
  const tagNameMatch = openingTag.match(/^<\s*[A-Za-z][\w:-]*/);
  if (!tagNameMatch) return attributes;

  // Keep a trailing slash when it belongs to an unquoted attribute value
  // (for example href=/category/example/). A standalone slash is ignored by
  // the attribute-name parser when the tag is written as <tag attr="x" />.
  const source = openingTag.slice(tagNameMatch[0].length).replace(/>\s*$/, '');
  const attributePattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let match;
  while ((match = attributePattern.exec(source))) {
    const name = match[1].toLowerCase();
    if (!attributes.has(name)) attributes.set(name, match[2] ?? match[3] ?? match[4] ?? '');
  }
  return attributes;
}

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr'
]);

function* scanTags(html) {
  let cursor = 0;
  while (cursor < html.length) {
    const start = html.indexOf('<', cursor);
    if (start < 0) return;
    let quote = null;
    let end = start + 1;

    for (; end < html.length; end += 1) {
      const character = html[end];
      if (quote) {
        if (character === quote) quote = null;
      } else if (character === '"' || character === "'") {
        quote = character;
      } else if (character === '>') {
        break;
      }
    }
    if (end >= html.length) return;

    const token = html.slice(start, end + 1);
    const match = token.match(/^<\s*(\/?)\s*([A-Za-z][\w:-]*)\b/i);
    if (match) {
      yield {
        token,
        index: start,
        tagName: match[2].toLowerCase(),
        closing: Boolean(match[1])
      };
    }
    cursor = end + 1;
  }
}

function closeStackAt(stack, tagName) {
  for (let index = stack.length - 1; index >= 0; index -= 1) {
    if (stack[index].tagName === tagName) {
      stack.length = index;
      return;
    }
  }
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

function getElementVisibilityState(openingTag, inheritedVisibilityHidden = false) {
  const attributes = parseAttributes(openingTag);
  let hardHidden = attributes.has('hidden') ||
    (attributes.get('aria-hidden') || '').trim().toLowerCase() === 'true';

  const declarations = new Map();
  for (const declaration of (attributes.get('style') || '').split(';')) {
    const separator = declaration.indexOf(':');
    if (separator < 0) continue;
    const property = declaration.slice(0, separator).trim().toLowerCase();
    const rawValue = declaration.slice(separator + 1).trim();
    const important = /\s*!important\s*$/i.test(rawValue);
    const value = rawValue.replace(/\s*!important\s*$/i, '').trim().toLowerCase();
    const previous = declarations.get(property);
    if (!previous || important || !previous.important) {
      declarations.set(property, { value, important });
    }
  }

  const display = declarations.get('display')?.value;
  const visibility = declarations.get('visibility')?.value;
  const contentVisibility = declarations.get('content-visibility')?.value;
  const opacity = declarations.get('opacity')?.value;
  const zeroOpacity = opacity !== undefined && (
    opacity === '0' || opacity === '0%' || /^0\.0+%?$/.test(opacity)
  );

  if (display === 'none' || contentVisibility === 'hidden' || zeroOpacity) {
    hardHidden = true;
  }

  // CSS visibility is inherited, but a descendant may explicitly restore
  // visibility:visible even when an ancestor uses visibility:hidden.
  const visibilityHidden = visibility === undefined || visibility === 'inherit' || visibility === 'unset'
    ? inheritedVisibilityHidden
    : visibility === 'hidden' || visibility === 'collapse';

  return { hardHidden, visibilityHidden };
}

export function elementIsHidden(openingTag) {
  const state = getElementVisibilityState(openingTag);
  return state.hardHidden || state.visibilityHidden;
}

export function elementOrAncestorIsHidden(html, element) {
  if (!element) return true;
  const ancestors = [];

  for (const tag of scanTags(html)) {
    if (tag.index >= element.start) break;
    if (tag.closing) {
      closeStackAt(ancestors, tag.tagName);
    } else if (!VOID_ELEMENTS.has(tag.tagName)) {
      const parentHardHidden = ancestors.some(ancestor => ancestor.hardHidden);
      const inheritedVisibilityHidden = ancestors.at(-1)?.visibilityHidden ?? false;
      const state = getElementVisibilityState(tag.token, inheritedVisibilityHidden);
      ancestors.push({
        tagName: tag.tagName,
        hardHidden: parentHardHidden || state.hardHidden,
        visibilityHidden: state.visibilityHidden
      });
    }
  }

  const parentHardHidden = ancestors.some(ancestor => ancestor.hardHidden);
  const inheritedVisibilityHidden = ancestors.at(-1)?.visibilityHidden ?? false;
  const state = getElementVisibilityState(element.openingTag, inheritedVisibilityHidden);
  return parentHardHidden || state.hardHidden || state.visibilityHidden;
}

function stripBlocks(html, tagName) {
  const tokenPattern = new RegExp(
    '<!--[\\s\\S]*?-->|<\\/?' + tagName + '\\b[^>]*>',
    'gi'
  );
  let output = '';
  let cursor = 0;
  let depth = 0;
  let match;

  while ((match = tokenPattern.exec(html))) {
    const token = match[0];
    if (/^<!--/.test(token)) continue;
    const isOpening = new RegExp('^<\\s*' + tagName + '\\b', 'i').test(token);

    if (isOpening) {
      if (depth === 0) output += html.slice(cursor, match.index);
      // HTML ignores the self-closing slash on non-void elements.
      depth += 1;
    } else if (depth > 0) {
      depth -= 1;
      if (depth === 0) cursor = tokenPattern.lastIndex;
    }
  }

  // Fail closed on an unterminated template: its remaining content is inert.
  if (depth > 0) return output;
  return output + html.slice(cursor);
}

function stripHtmlComments(html) {
  let output = '';
  let cursor = 0;

  while (true) {
    const start = html.indexOf('<!--', cursor);
    if (start < 0) return output + html.slice(cursor);
    output += html.slice(cursor, start);
    const end = html.indexOf('-->', start + 4);

    // An unterminated comment consumes the rest of the document in HTML.
    if (end < 0) return output;
    cursor = end + 3;
  }
}

function stripRawTextElements(html) {
  const rawTextElements = 'script|style|title|textarea|xmp|iframe|noembed|noframes|noscript';
  const openingPattern = new RegExp('<(' + rawTextElements + ')\\b[^>]*>', 'gi');
  let output = '';
  let cursor = 0;
  let opening;

  while ((opening = openingPattern.exec(html))) {
    output += html.slice(cursor, opening.index);
    const closingPattern = new RegExp('<\\/' + opening[1] + '\\s*>', 'gi');
    closingPattern.lastIndex = openingPattern.lastIndex;
    const closing = closingPattern.exec(html);

    // An unterminated raw-text element consumes the rest of the document in
    // HTML parsing. Fail closed instead of scanning link-shaped script/style text.
    if (!closing) return output;

    cursor = closingPattern.lastIndex;
    openingPattern.lastIndex = cursor;
  }

  return output + html.slice(cursor);
}

export function stripNonRenderedHtml(html) {
  let rendered = stripHtmlComments(html);
  rendered = stripRawTextElements(rendered);
  rendered = rendered.replace(/<plaintext\b[^>]*>[\s\S]*$/i, ' ');
  return stripBlocks(rendered, 'template');
}

export function stripHiddenElements(html) {
  const source = stripNonRenderedHtml(html);
  const stack = [];
  let output = '';
  let cursor = 0;
  let hardHiddenDepth = 0;

  for (const tag of scanTags(source)) {
    const tagEnd = tag.index + tag.token.length;
    if (tag.closing) {
      let matchingIndex = -1;
      for (let index = stack.length - 1; index >= 0; index -= 1) {
        if (stack[index].tagName === tag.tagName) {
          matchingIndex = index;
          break;
        }
      }
      if (matchingIndex < 0) continue;

      const removed = stack.splice(matchingIndex);
      if (hardHiddenDepth > 0) {
        hardHiddenDepth -= removed.filter(item => item.hardRoot).length;
        if (hardHiddenDepth === 0) cursor = tagEnd;
        continue;
      }

      const closingState = removed[0];
      if (!closingState.hardHidden && !closingState.visibilityHidden) {
        output += source.slice(cursor, tag.index) + tag.token;
      }
      cursor = tagEnd;
      continue;
    }

    const parentHardHidden = hardHiddenDepth > 0 || stack.some(item => item.hardHidden);
    const inheritedVisibilityHidden = stack.at(-1)?.visibilityHidden ?? false;
    const state = getElementVisibilityState(tag.token, inheritedVisibilityHidden);
    const hardHidden = parentHardHidden || state.hardHidden;

    if (hardHidden) {
      if (hardHiddenDepth === 0 && !inheritedVisibilityHidden) {
        output += source.slice(cursor, tag.index);
      }
      if (!VOID_ELEMENTS.has(tag.tagName)) {
        stack.push({
          tagName: tag.tagName,
          hardHidden: true,
          hardRoot: !parentHardHidden && state.hardHidden,
          visibilityHidden: state.visibilityHidden
        });
        if (!parentHardHidden) hardHiddenDepth += 1;
      } else if (hardHiddenDepth === 0) {
        cursor = tagEnd;
      }
      continue;
    }

    if (!inheritedVisibilityHidden) output += source.slice(cursor, tag.index);
    if (!state.visibilityHidden) output += tag.token;
    cursor = tagEnd;

    if (!VOID_ELEMENTS.has(tag.tagName)) {
      stack.push({
        tagName: tag.tagName,
        hardHidden: false,
        hardRoot: false,
        visibilityHidden: state.visibilityHidden
      });
    }
  }

  // Fail closed if a hidden subtree is unterminated.
  if (hardHiddenDepth > 0 || stack.some(item => item.visibilityHidden)) return output;
  return output + source.slice(cursor);
}

export function hasRenderedAnchor(html, expectedHref) {
  const rendered = stripNonRenderedHtml(html);
  const ancestors = [];

  for (const tag of scanTags(rendered)) {
    if (tag.closing) {
      closeStackAt(ancestors, tag.tagName);
      continue;
    }

    const parentHardHidden = ancestors.some(ancestor => ancestor.hardHidden);
    const inheritedVisibilityHidden = ancestors.at(-1)?.visibilityHidden ?? false;
    const state = getElementVisibilityState(tag.token, inheritedVisibilityHidden);
    const hidden = parentHardHidden || state.hardHidden || state.visibilityHidden;

    if (
      tag.tagName === 'a' &&
      parseAttributes(tag.token).get('href') === expectedHref &&
      !hidden
    ) return true;

    if (!VOID_ELEMENTS.has(tag.tagName)) {
      ancestors.push({
        tagName: tag.tagName,
        hardHidden: parentHardHidden || state.hardHidden,
        visibilityHidden: state.visibilityHidden
      });
    }
  }
  return false;
}
