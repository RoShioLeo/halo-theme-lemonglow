/** Mark existing list handles; native drag targets, SVG nodes and events stay owned by Halo. */
export function markDragHandles(root) {
  if (!root.ownerDocument?.documentElement.classList.contains('ls-app-typography')) return;
  const selector = '.drag-element, [data-drag-handle]';
  const handles = [...(root.matches?.(selector) ? [root] : []), ...root.querySelectorAll(selector)];
  for (const handle of handles) {
    if (handle.hidden || handle.closest('.ProseMirror, .markdown-body, [contenteditable="true"]')) continue;
    const row = handle.parentElement?.closest('.entity-wrapper, .entity, .group, tr, [role="listitem"]');
    if (!row) continue;
    handle.setAttribute('data-ls-drag-handle', '');
    row.setAttribute('data-ls-sortable-row', '');
    if (handle.classList.contains('absolute') || handle.classList.contains('category-drag-handle')) {
      handle.setAttribute('data-ls-drag-position', 'absolute');
    }
  }
}
