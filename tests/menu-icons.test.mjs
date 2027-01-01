import assert from 'node:assert/strict';
import test from 'node:test';
import { Window } from 'happy-dom';
import { setupMenuIcons } from '../src/assets/menu-icons.js';
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3 12h18"/></svg>';
const uri = value => 'data:image/svg+xml,' + encodeURIComponent(value);

test('only ordinary tool card icons adopt the shared Lucide stroke', async () => {
  const window = new Window();
  try {
    const container = window.document.body;
    container.innerHTML = '<span data-menu-icon></span><div class="ls-tool-art"><span data-menu-icon></span><span data-menu-icon></span></div>';
    const [nav, card, brand] = container.querySelectorAll('[data-menu-icon]');
    const lineArt = svg.replace('<svg ', '<svg data-lucide="network" stroke="currentColor" stroke-width="2.5" ');
    for (const element of [nav, card]) element.setAttribute('data-menu-icon', uri(lineArt));
    brand.setAttribute('data-menu-icon', uri(lineArt.replace('data-lucide="network"', 'data-brand="custom"')));
    setupMenuIcons(container);
    const mask = element => decodeURIComponent(element.style.getPropertyValue('--ls-menu-icon'));
    assert.match(mask(card), /stroke-width="1\.75"/);
    assert.match(mask(nav), /stroke-width="2\.5"/);
    assert.match(mask(brand), /stroke-width="2\.5"/);
  } finally { await window.happyDOM.close(); }
});

test('optional icons render for parent and child without changing native links or labels', async () => {
  const window = new Window();
  try {
    window.document.body.innerHTML = '<header><a href="/archives"><span data-menu-icon hidden></span><span>文章</span></a><ul><li><a href="/categories"><span data-menu-icon hidden></span><span>分类</span></a></li></ul><a href="/about">关于</a></header>';
    const header = window.document.querySelector('header');
    header.querySelectorAll('[data-menu-icon]').forEach(icon => icon.setAttribute('data-menu-icon', uri(svg)));
    const labels = [...header.querySelectorAll('a')].map(a => [a.getAttribute('href'), a.textContent]);
    setupMenuIcons(header);
    for (const icon of header.querySelectorAll('[data-menu-icon]')) {
      assert.equal(icon.hidden, false);
      assert.match(icon.style.getPropertyValue('--ls-menu-icon'), /^url\("data:image\/svg\+xml,/);
      assert.equal(icon.querySelector('svg'), null, 'SVG markup is never inserted into the page');
    }
    assert.deepEqual([...header.querySelectorAll('a')].map(a => [a.getAttribute('href'), a.textContent]), labels);
    assert.equal(header.querySelector('a[href="/about"]').children.length, 0);
  } finally { await window.happyDOM.close(); }
});

test('invalid, active or externally loaded icon metadata falls back to the original text-only menu', async () => {
  const window = new Window();
  try {
    window.document.body.innerHTML = '<header><a href="/"><span data-menu-icon hidden></span>首页</a></header>';
    const header = window.document.querySelector('header'), icon = header.querySelector('[data-menu-icon]');
    for (const value of ['', 'https://example.test/icon.svg', 'javascript:alert(1)', 'data:text/html,<svg/>',
      uri('<svg'), uri(svg.replace('<path', '<script>alert(1)</script><path')),
      uri(svg.replace('<path', '<foreignObject/><path')),
      uri(svg.replace('<path', '<path onclick="alert(1)"')),
      uri(svg.replace('<path', '<use href="https://example.test/a.svg#x"/><path')),
      uri(svg.replace('<path', '<path style="fill:url(https://example.test/paint)"'))]) {
      icon.setAttribute('data-menu-icon', uri(svg));
      setupMenuIcons(header);
      icon.setAttribute('data-menu-icon', value);
      setupMenuIcons(header);
      assert.equal(icon.hidden, true, value);
      assert.equal(icon.style.getPropertyValue('--ls-menu-icon'), '');
      assert.equal(header.querySelector('a').textContent, '首页');
    }
  } finally { await window.happyDOM.close(); }
});

test('encoded and base64 SVG plus local paint references remain usable', async () => {
  const window = new Window();
  try {
    window.document.body.innerHTML = '<header><span data-menu-icon hidden></span></header>';
    const header = window.document.querySelector('header'), icon = header.querySelector('[data-menu-icon]');
    for (const value of [uri(svg), 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'),
      uri(svg.replace('<path', '<defs><linearGradient id="paint"/></defs><path fill="url(#paint)"'))]) {
      icon.setAttribute('data-menu-icon', value);
      setupMenuIcons(header);
      assert.equal(icon.hidden, false, value);
    }
  } finally { await window.happyDOM.close(); }
});
