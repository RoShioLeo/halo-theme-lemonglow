/** Paint saved Iconify SVG data as an inert, current-color image mask. */
export function setupMenuIcons(header) {
  const window = header.ownerDocument.defaultView;
  for (const icon of header.querySelectorAll('[data-menu-icon]')) {
    icon.hidden = true;
    icon.style.removeProperty('--ls-menu-icon');
    try {
      const value = icon.getAttribute('data-menu-icon')?.trim() || '';
      if (value.length > 100000) continue;
      const match = /^data:image\/svg\+xml(?:;charset=utf-8)?(;base64)?,(.+)$/is.exec(value);
      if (!match) continue;
      const svg = match[1] ? new TextDecoder('utf-8', {fatal: true}).decode(
        Uint8Array.from(window.atob(match[2]), c => c.charCodeAt(0))) : decodeURIComponent(match[2]);
      const parsed = new window.DOMParser().parseFromString(svg, 'image/svg+xml');
      if (parsed.documentElement?.localName !== 'svg' || parsed.documentElement.namespaceURI !== 'http://www.w3.org/2000/svg' ||
          parsed.querySelector('parsererror, script, foreignObject, iframe, image, object, embed, link, style, animate, set, animateMotion, animateTransform')) continue;
      let valid = true;
      for (const node of parsed.querySelectorAll('*')) {
        for (const attribute of node.attributes) {
          const name = attribute.localName.toLowerCase(), content = attribute.value.trim();
          if (name.startsWith('on') || name === 'href' && content && !content.startsWith('#') ||
              /(?:@import|expression\s*\(|behavior\s*:)/i.test(content) ||
              /url\s*\(/i.test(content) && !/^url\(\s*['"]?#[\w:.-]+['"]?\s*\)$/i.test(content)) valid = false;
        }
      }
      if (!valid) continue;
      // URI encoding removes CSS quotes/backslashes; no markup is inserted.
      icon.style.setProperty('--ls-menu-icon', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
      icon.hidden = false;
    } catch (_) { /* Invalid or obsolete metadata leaves the text-only menu intact. */ }
  }
}
