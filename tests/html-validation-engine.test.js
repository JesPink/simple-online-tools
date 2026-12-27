import test from 'node:test';
import assert from 'node:assert/strict';
import {
  elementIsHidden,
  elementOrAncestorIsHidden,
  findElementByIdAndClass,
  findElementContentByIdAndClass,
  hasRenderedAnchor,
  stripHiddenElements,
  stripNonRenderedHtml
} from '../scripts/html-validation-utils.js';

test('finds static content regardless of attribute order and quote style', () => {
  const html = '<div class="seo-content" data-x="1" id=static-seo-content><p>Guide</p><div>Nested</div></div>';
  assert.ok(findElementContentByIdAndClass(html, 'static-seo-content', 'seo-content').includes('Guide'));
  assert.ok(findElementContentByIdAndClass(html, 'static-seo-content', 'seo-content').includes('Nested'));
});

test('extracts a target container through nested same-name elements', () => {
  const html = '<div id="static-seo-content" class="seo-content"><p>One</p><div><div>Two</div></div><p>Three</p></div><p>Outside</p>';
  const content = findElementContentByIdAndClass(html, 'static-seo-content', 'seo-content');
  assert.ok(content.includes('Three'));
  assert.equal(content.includes('Outside'), false);
});

test('detects hidden guide using style variations, hidden attribute, and aria-hidden', () => {
  assert.equal(elementIsHidden('<div style="color:red; DISPLAY : none !important">'), true);
  assert.equal(elementIsHidden("<div data-x='1' style='display:none'>"), true);
  assert.equal(elementIsHidden('<div hidden>'), true);
  assert.equal(elementIsHidden('<div aria-hidden="TRUE">'), true);
  assert.equal(elementIsHidden('<div style="visibility: hidden">'), true);
  assert.equal(elementIsHidden('<div style="visibility:collapse">'), true);
  assert.equal(elementIsHidden('<div style="content-visibility:hidden">'), true);
  assert.equal(elementIsHidden('<div style="opacity: 0 !important">'), true);
  assert.equal(elementIsHidden('<div style="opacity: 0%">'), true);
  assert.equal(elementIsHidden('<div style="display:block;visibility:visible;opacity:1">'), false);
  assert.equal(elementIsHidden('<div style="display:none;display:block">'), false);
  assert.equal(elementIsHidden('<div style="display:block;display:none">'), true);
  assert.equal(elementIsHidden('<div style="display:none !important;display:block">'), true);
  assert.equal(elementIsHidden('<div style="display:none;display:block !important">'), false);
});

test('only accepts actual rendered anchors, not comments, scripts, styles, templates, or data-href', () => {
  const decoys = [
    '<!-- <a href="/target/">comment</a> -->',
    `<script>const html = '<a href="/target/">script</a>';</script>`,
    '<style>.x:after{content:"<a href=/target/>"}</style>',
    '<template><a href="/target/">inert</a></template>',
    '<div data-href="/target/"></div>'
  ].join('');
  const rawTextDecoys = '<textarea><a href="/target/">textarea text</a></textarea><title><a href="/target/">title text</a></title>';
  assert.equal(hasRenderedAnchor(rawTextDecoys, '/target/'), false);
  assert.equal(hasRenderedAnchor(decoys, '/target/'), false);
  assert.equal(hasRenderedAnchor(decoys + '<a href="/target/">real</a>', '/target/'), true);
  assert.equal(hasRenderedAnchor('<a href=/target/>real</a>', '/target/'), true);
});

test('removes nested inert templates without exposing their links', () => {
  const html = '<main><template><a href="/hidden/">one</a><template><a href="/nested/">two</a></template><a href="/also-hidden/">three</a></template><a href="/visible/">four</a></main>';
  const rendered = stripNonRenderedHtml(html);
  assert.equal(rendered.includes('hidden'), false);
  assert.equal(rendered.includes('nested'), false);
  assert.ok(rendered.includes('visible'));
});

test('fails closed when a template is unterminated', () => {
  const html = '<a href="/visible/">visible</a><template><a href="/inert/">inert';
  assert.equal(hasRenderedAnchor(html, '/visible/'), true);
  assert.equal(hasRenderedAnchor(html, '/inert/'), false);
});


test('does not treat a self-closing slash as closing a non-void template element', () => {
  const html = '<template/><a href="/inert/">inert</a></template><a href="/visible/">visible</a>';
  assert.equal(hasRenderedAnchor(html, '/inert/'), false);
  assert.equal(hasRenderedAnchor(html, '/visible/'), true);
});


test('rejects anchors hidden on themselves or by a hidden ancestor', () => {
  assert.equal(hasRenderedAnchor('<a hidden href="/target/">hidden</a>', '/target/'), false);
  assert.equal(hasRenderedAnchor('<a aria-hidden="true" href="/target/">hidden</a>', '/target/'), false);
  assert.equal(hasRenderedAnchor('<a style="display:none" href="/target/">hidden</a>', '/target/'), false);
  assert.equal(hasRenderedAnchor('<div hidden><a href="/target/">hidden</a></div>', '/target/'), false);
  assert.equal(hasRenderedAnchor('<section aria-hidden="true"><div><a href="/target/">hidden</a></div></section>', '/target/'), false);
  assert.equal(hasRenderedAnchor('<div style="visibility:hidden"><a href="/target/">hidden</a></div>', '/target/'), false);
  assert.equal(hasRenderedAnchor('<div hidden><a href="/other/">hidden</a></div><a href="/target/">visible</a>', '/target/'), true);
});

test('detects a hidden ancestor of the static article container', () => {
  const html = '<main hidden><div class="seo-content" id="static-seo-content"><p>Guide</p></div></main>';
  const article = findElementByIdAndClass(html, 'static-seo-content', 'seo-content');
  assert.equal(elementOrAncestorIsHidden(html, article), true);
});


test('excludes hidden descendants from guide text and heading checks', () => {
  const html = '<article><h2>Visible section</h2><div hidden><h2>Hidden section</h2><p>Hidden words that must not count.</p></div><section aria-hidden="true"><h3>Hidden FAQ</h3></section><p>Visible guide copy.</p></article>';
  const visible = stripHiddenElements(html);
  assert.ok(visible.includes('Visible section'));
  assert.ok(visible.includes('Visible guide copy'));
  assert.equal(visible.includes('Hidden section'), false);
  assert.equal(visible.includes('Hidden words'), false);
  assert.equal(visible.includes('Hidden FAQ'), false);
});


test('allows visibility:visible descendants to override inherited visibility:hidden', () => {
  const html = '<div style="visibility:hidden"><p>Hidden by inheritance</p><div id="visible-target" class="content" style="visibility:visible"><a href="/target/">Visible override</a></div><p>Hidden again</p></div>';
  assert.equal(hasRenderedAnchor(html, '/target/'), true);
  const visibleTarget = findElementByIdAndClass(html, 'visible-target', 'content');
  assert.equal(elementOrAncestorIsHidden(html, visibleTarget), false);
  const article = '<div style="visibility:hidden"><p>Hidden text</p><section style="visibility:visible"><h2>Visible heading</h2><p>Visible copy</p></section></div>';
  const visible = stripHiddenElements(article);
  assert.equal(visible.includes('Hidden text'), false);
  assert.ok(visible.includes('Visible heading'));
  assert.ok(visible.includes('Visible copy'));
});


test('treats visibility:inherit and visibility:unset as inherited values', () => {
  const html = '<div style="visibility:hidden"><a style="visibility:inherit" href="/inherit/">inherited</a><a style="visibility:unset" href="/unset/">unset</a><a style="visibility:visible" href="/visible/">visible override</a></div>';
  assert.equal(hasRenderedAnchor(html, '/inherit/'), false);
  assert.equal(hasRenderedAnchor(html, '/unset/'), false);
  assert.equal(hasRenderedAnchor(html, '/visible/'), true);

  const visible = stripHiddenElements(html);
  assert.equal(visible.includes('inherited'), false);
  assert.equal(visible.includes('unset'), false);
  assert.ok(visible.includes('visible override'));
});

test('fails closed on unterminated script and style raw-text elements', () => {
  const unclosedScript = "<a href=\"/visible/\">visible</a><script>const decoy = '<a href=\"/fake-script/\">fake</a>';";
  const unclosedStyle = '<a href="/visible/">visible</a><style>.decoy::after{content:"<a href=/fake-style/>"}';
  assert.equal(hasRenderedAnchor(unclosedScript, '/visible/'), true);
  assert.equal(hasRenderedAnchor(unclosedScript, '/fake-script/'), false);
  assert.equal(hasRenderedAnchor(unclosedStyle, '/visible/'), true);
  assert.equal(hasRenderedAnchor(unclosedStyle, '/fake-style/'), false);
  assert.equal(stripNonRenderedHtml(unclosedScript).includes('fake-script'), false);
  assert.equal(stripNonRenderedHtml(unclosedStyle).includes('fake-style'), false);
});


test('fails closed on an unterminated HTML comment before link-shaped text', () => {
  const html = '<a href="/visible/">visible</a><!-- <a href="/fake-comment/">fake</a>';
  assert.equal(hasRenderedAnchor(html, '/visible/'), true);
  assert.equal(hasRenderedAnchor(html, '/fake-comment/'), false);
  assert.equal(stripNonRenderedHtml(html).includes('fake-comment'), false);
});


test('uses the first duplicate HTML attribute value, as browsers do', () => {
  assert.equal(hasRenderedAnchor('<a href="/wrong/" href="/target/">link</a>', '/target/'), false);
  assert.equal(hasRenderedAnchor('<a href="/target/" href="/wrong/">link</a>', '/target/'), true);
});
