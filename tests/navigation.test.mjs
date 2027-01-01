import assert from "node:assert/strict";
import test from "node:test";
import { setTimeout as nextTask } from "node:timers/promises";
import { Window } from "happy-dom";
import { setupNavigation } from "../src/assets/navigation.js";

function fixture(t, desktop = true, directory = false) {
  const window = new Window({ url: "https://blog.example.test/" });
  const document = window.document;
  const previousWindow = globalThis.window, previousDocument = globalThis.document;
  globalThis.window = window;
  globalThis.document = document;
  window.matchMedia = () => ({ matches: desktop, addEventListener() {} });
  document.body.innerHTML = `
    <header data-site-header>
      <nav class="ls-nav"><ul>
        <li data-nav-item><a class="ls-nav-link" href="/">首页</a></li>
        <li data-nav-item id="tools">
          <div class="ls-nav-row">
            <a class="ls-nav-link" href="#" id="group">工具</a>
            <button data-submenu-toggle data-nav-label="工具" aria-expanded="false"></button>
          </div>
          <ul data-submenu hidden id="tools-panel">
            <li data-nav-item><div class="ls-nav-row">
              <a class="ls-nav-link" href="/tools/glyphlens/" id="child">字镜</a>
            </div></li>
          </ul>
        </li>
      </ul></nav>
      <button data-menu-toggle aria-expanded="false"></button>
    </header>
    <button id="outside">正文控件</button>`;
  const header = document.querySelector("header");
  if (directory) {
    window.history.replaceState({}, "", "/tools");
    header.querySelector("#group").setAttribute("href", "/tools");
  }
  setupNavigation(header);
  t.after(async () => {
    await window.happyDOM.close();
    globalThis.window = previousWindow;
    globalThis.document = previousDocument;
  });
  return { window, document, header, group: document.querySelector("#group"),
    child: document.querySelector("#child"), panel: document.querySelector("#tools-panel"),
    tools: document.querySelector("#tools"), outside: document.querySelector("#outside") };
}

async function focusTransferCheckpoint(context, relatedTarget, assertion) {
  const { document, group, window } = context;
  const descriptor = Object.getOwnPropertyDescriptor(document, "activeElement");
  // Native focus events can run a microtask checkpoint after focusout while
  // activeElement is still body, before the new link receives focusin.
  Object.defineProperty(document, "activeElement", { configurable: true, get: () => document.body });
  try {
    group.dispatchEvent(new window.FocusEvent("focusout", { bubbles: true, relatedTarget }));
    await Promise.resolve();
    assertion();
  } finally {
    if (descriptor) Object.defineProperty(document, "activeElement", descriptor);
    else delete document.activeElement;
  }
}

test("submenu stays clickable across repeated click/back cycles with restored parent focus", async (t) => {
  const context = fixture(t);
  const { window, group, child, tools, panel, document } = context;
  // Suppress the test DOM's navigation, after the real menu click handler.
  child.addEventListener("click", (event) => event.preventDefault());
  group.focus();
  for (let attempt = 0; attempt < 5; attempt++) {
    tools.dispatchEvent(new window.PointerEvent("pointerenter", { pointerType: "mouse" }));
    await focusTransferCheckpoint(context, child, () => assert.equal(panel.hidden, false,
      `submenu must remain visible until pointerup/click, cycle ${attempt + 1}`));
    child.focus();
    await nextTask(5);
    assert.equal(panel.hidden, false);
    child.click();
    assert.equal(document.activeElement, group);
    window.dispatchEvent(new window.PopStateEvent("popstate"));
  }
});

test("missing relatedTarget waits for the final focus before closing", async (t) => {
  const context = fixture(t);
  context.group.focus();
  await focusTransferCheckpoint(context, null, () => assert.equal(context.panel.hidden, false));
  context.child.focus();
  await nextTask(5);
  assert.equal(context.panel.hidden, false);
});

test("tabbing out closes the submenu without stealing the destination focus", async (t) => {
  const { group, child, outside, panel, document } = fixture(t);
  group.focus();
  child.focus();
  outside.focus();
  await nextTask(5);
  assert.equal(panel.hidden, true);
  assert.equal(document.activeElement, outside);
});

test("Escape closes the submenu and restores its parent without reopening it", async (t) => {
  const { window, group, child, panel, document } = fixture(t);
  group.focus();
  child.focus();
  child.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  await nextTask(5);
  assert.equal(panel.hidden, true);
  assert.equal(document.activeElement, group);
});

test("mobile focus changes keep an explicitly opened menu available", async (t) => {
  const { header, group, child, outside, panel } = fixture(t, false);
  header.querySelector("[data-menu-toggle]").click();
  group.click();
  child.focus();
  outside.focus();
  await nextTask(5);
  assert.equal(header.classList.contains("is-menu-open"), true);
  assert.equal(panel.hidden, false);
});

for (const desktop of [true, false]) {
  test(`directory link and submenu both work on ${desktop ? "desktop" : "mobile"}`, (t) => {
    const { window, header, group, tools, panel } = fixture(t, desktop, true);
    if (!desktop) header.querySelector("[data-menu-toggle]").click();
    tools.dispatchEvent(new window.PointerEvent("pointerenter", { pointerType: "mouse" }));
    assert.equal(panel.hidden, !desktop);
    if (!desktop) header.querySelector("[data-submenu-toggle]").click();
    assert.equal(panel.hidden, false);
    group.focus();
    assert.equal(group.getAttribute("aria-current"), "page");
    assert.equal(group.getAttribute("aria-expanded"), "true");
    assert.equal(group.hasAttribute("data-nav-group"), false);
    let clicked = false;
    group.addEventListener("click", (event) => {
      clicked = !event.defaultPrevented;
      event.preventDefault();
    });
    group.click();
    assert.equal(clicked, true);
    assert.equal(panel.hidden, true);
    assert.equal(header.classList.contains("is-menu-open"), false);
  });
}
