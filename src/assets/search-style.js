/** Paint and footer adapter verified against PluginSearchWidget 1.8.0. */
(() => {
  const adapterKey = Symbol.for("lemonslice.search-style-adapter");
  if (globalThis[adapterKey]) return;
  // The main bundle and standalone gateway/kitchen script share one adapter.
  globalThis[adapterKey] = customElements.whenDefined("search-form").then(() => {
  const SearchForm = customElements.get("search-form");
  const styles = new CSSStyleSheet();
  styles.replaceSync(`
    [data-index][class~="!bg-primary"] :is(.text-white, [class~="text-white/90"]),
    [data-index][class~="!bg-primary"] mark {
      color: var(--halo-search-widget-base-bg-color, #fff) !important;
    }
    .sticky.bottom-0 {
      align-items: center;
      flex-wrap: wrap;
      gap: var(--ls-space-16, 16px);
      padding: var(--ls-space-16, 16px);
      border-top-color: var(--ls-faint, #eceeeb);
      font: 400 12px/1.5 var(--ls-font-sans, sans-serif);
      color: var(--ls-muted, #777c78);
    }
    .sticky.bottom-0 > div { gap: var(--ls-space-4, 4px); }
    .sticky.bottom-0 > :not([hidden]) ~ :not([hidden]),
    .sticky.bottom-0 > div > :not([hidden]) ~ :not([hidden]) { margin-left: 0; margin-right: 0; }
    .sticky.bottom-0 kbd {
      min-width: 24px;
      height: 24px;
      padding: var(--ls-space-4, 4px);
      border: 1px solid var(--ls-control-border, #cdd5e1);
      border-radius: var(--ls-space-4, 4px);
      background: transparent;
      color: var(--ls-muted, #777c78);
      box-shadow: none;
      font: 400 12px/1 var(--ls-font-sans, sans-serif);
    }
    .sticky.bottom-0 kbd i { width: 12px; height: 12px; }
    .sticky.bottom-0 span { color: var(--ls-muted, #777c78); font: inherit; }
  `);
  // Lit's public style list is adopted by forms created when the modal opens.
  SearchForm.elementStyles = [...SearchForm.elementStyles, styles];
  });
})();
