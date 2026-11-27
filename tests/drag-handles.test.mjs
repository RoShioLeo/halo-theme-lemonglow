import assert from 'node:assert/strict';
import test from 'node:test';
import { Window } from 'happy-dom';
import { markDragHandles } from '../ui-plugin/src/drag-handles.js';

test('native menu and kitchen handles share markers while keeping original SVG and drag events', async () => {
  const window = new Window(), document = window.document;
  try {
    document.documentElement.classList.add('ls-app-typography');
    document.body.innerHTML = '<div class="group relative" id="menu-row"><div><div class="drag-element absolute hidden group-hover:flex" id="menu-handle"><svg><path d="M0 0h12"/></svg></div><span>首页</span></div></div><table><tbody><tr class="category-entity group" id="kitchen-row"><td><div class="category-drag-handle drag-element" id="kitchen-handle"><svg><path d="M0 0h12"/></svg></div><span>当日菜单</span></td></tr></tbody></table>';
    const handle = document.querySelector('#menu-handle'), glyph = handle.querySelector('svg');
    let drags = 0;
    handle.addEventListener('pointerdown', () => drags++);
    markDragHandles(document.body);
    for (const id of ['menu-handle', 'kitchen-handle']) {
      const element = document.getElementById(id);
      assert(element.hasAttribute('data-ls-drag-handle'));
      assert.equal(element.getAttribute('data-ls-drag-position'), 'absolute');
      assert(element.classList.contains('drag-element'));
    }
    assert(document.querySelector('#menu-row').hasAttribute('data-ls-sortable-row'));
    assert(document.querySelector('#kitchen-row').hasAttribute('data-ls-sortable-row'));
    assert.equal(handle.querySelector('svg'), glyph);
    assert(handle.classList.contains('hidden'), 'native visibility rules are preserved');
    assert.equal(handle.getAttribute('draggable'), null);
    handle.dispatchEvent(new window.Event('pointerdown'));
    assert.equal(drags, 1);
  } finally { await window.happyDOM.close(); }
});

test('dynamically inserted handles are supported without touching hidden controls or editor content', async () => {
  const window = new Window(), document = window.document;
  try {
    document.documentElement.classList.add('ls-app-typography');
    document.body.innerHTML = '<div class="group"><span data-drag-handle id="dynamic"></span><span class="drag-element" hidden id="hidden"></span></div><div class="ProseMirror group"><span class="drag-element" id="editor"></span></div><div class="group"><span class="drag-element" style="display:none" id="permission"></span></div>';
    const dynamic = document.querySelector('#dynamic');
    markDragHandles(dynamic);
    assert(dynamic.hasAttribute('data-ls-drag-handle'));
    markDragHandles(document.body);
    assert(!document.querySelector('#hidden').hasAttribute('data-ls-drag-handle'));
    assert(!document.querySelector('#editor').hasAttribute('data-ls-drag-handle'));
    assert.equal(document.querySelector('#permission').style.display, 'none');
    document.documentElement.classList.remove('ls-app-typography');
    document.body.innerHTML = '<div class="group"><span class="drag-element" id="public"></span></div>';
    markDragHandles(document.body);
    assert(!document.querySelector('#public').hasAttribute('data-ls-drag-handle'));
  } finally { await window.happyDOM.close(); }
});
