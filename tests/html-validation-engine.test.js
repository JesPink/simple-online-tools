import test from 'node:test';
import assert from 'node:assert/strict';
import {
  elementIsHidden,
  findElementContentByIdAndClass,
  hasRenderedAnchor,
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
  assert.equal(elementIsHidden('<div style="display:block;visibility:visible;opacity:1">'), false);
});

test('only accepts actual rendered anchors, not comments, scripts, styles, templates, or data-href', () => {
  const decoys = [
    '<!-- <a href="/target/">comment</a> -->',
    `<script>const html = '<a href="/target/">script</a>';</script>`,
    '<style>.x:after{content:"<a href=/target/>"}</style>',
    '<template><a href="/target/">inert</a></template>',
    '<div data-href="/target/"></div>'
  ].join('');
  assert.equal(hasRenderedAnchor(decoys, '/target/'), false);
  assert.equal(hasRenderedAnchor(decoys + '<a href="/target/">real</a>', '/target/'), true);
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
