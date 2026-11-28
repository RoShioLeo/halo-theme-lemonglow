// Build Halo's three-file ESM UI provider without another bundler or dependency.
import crypto from "node:crypto";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { compileAsync } from "sass-embedded";
import postcss from "postcss";

const source = new URL("../ui-plugin/src/", import.meta.url);
const output = new URL("../ui-plugin/dist/", import.meta.url);
const nativeLogo = fs.readFileSync(new URL("native-halo-logo.png", source));
const expectedSha = "bf26dda31c3444f635dcdbfdc4d8ddca60ab78a1fbe018a8d6b9d9dd0dbc3f48";
const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");
if (nativeLogo.length !== 1045 || sha256(nativeLogo) !== expectedSha) {
  throw new Error("The match-only Halo 2.27.2 editor icon changed; review its selector before building.");
}
const nativeUri = `data:image/png;base64,${nativeLogo.toString("base64")}`;
const token = "__NATIVE_HALO_LOGO_URI__";
const render = (name) => {
  const template = fs.readFileSync(new URL(name, source), "utf8");
  if (template.split(token).length !== 2) {
    throw new Error(`Expected one native icon placeholder in ${name}.`);
  }
  return template.replace(token, nativeUri);
};
const dragImport = 'import { markDragHandles } from "./drag-handles.js";';
const mainTemplate = render("main.js");
if (!mainTemplate.includes(dragImport)) throw new Error('The shared drag-handle import is missing.');
const dragHelpers = fs.readFileSync(new URL('drag-handles.js', source), 'utf8').replace(/^export /gm, '');
const javascript = dragHelpers + '\n' + mainTemplate.replace(dragImport, '');
const typography = fs.readFileSync(new URL("../src/css/interface-typography.css", import.meta.url), "utf8");
const designTokens = fs.readFileSync(new URL("../ui-plugin/src/design-tokens.css", import.meta.url), "utf8");
const stylesheet = designTokens + "\n" + typography + "\n" + render("style.css");
const entry = `main.${sha256(javascript).slice(0, 12)}.js`;
const style = `style.${sha256(stylesheet).slice(0, 12)}.css`;

fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(new URL(entry, output), javascript);
fs.writeFileSync(new URL(style, output), stylesheet);
fs.writeFileSync(new URL("ui-plugin.json", output), JSON.stringify({ format: "esm", entry, style }, null, 2) + "\n");

// Remove only this generator's previous hashed assets, preserving unrelated files.
for (const name of fs.readdirSync(output)) {
  if (/^(?:main\.[a-f0-9]{12}\.js|style\.[a-f0-9]{12}\.css)$/.test(name) && name !== entry && name !== style) {
    fs.unlinkSync(new URL(name, output));
  }
}

// The invitation plugin renders its own HTML. The site's scoped proxy adapter
// loads these stable assets, built from the same palette and auth styles.
const gatewayAssets = new URL("../public/assets/", import.meta.url);
fs.mkdirSync(gatewayAssets, { recursive: true });
const palette = await compileAsync(fileURLToPath(new URL("../src/css/color-scheme.scss", import.meta.url)), { style: "compressed" });
fs.writeFileSync(new URL("gateway-branding.css", gatewayAssets), [
  palette.css,
  fs.readFileSync(new URL("../src/css/auth.css", import.meta.url), "utf8"),
  fs.readFileSync(new URL("../src/css/invite.css", import.meta.url), "utf8"),
].join("\n"));
fs.writeFileSync(new URL("gateway-branding.js", gatewayAssets), [
  `try { const saved = localStorage.getItem("lemonslice-color-mode"); if (["light", "dark", "system"].includes(saved)) document.documentElement.dataset.colorMode = saved; } catch (_) {}`,
  fs.readFileSync(new URL("../src/assets/color-scheme.js", import.meta.url), "utf8"),
  fs.readFileSync(new URL("../src/assets/invite-brand.js", import.meta.url), "utf8"),
].join("\n"));
fs.writeFileSync(new URL('search-branding.js', gatewayAssets), fs.readFileSync(new URL('../src/assets/search-style.js', import.meta.url), 'utf8'));

// Share only brand typography with the independently versioned kitchen plugin.
// Scope the palette so its menu surfaces and unpublished features stay separate.
const kitchenBrandSelector = '#app[data-dishes-site-title] .ls-brand';
const brandVariables = new Set(['--ls-font-sans', '--ls-interface-ink', '--ls-ink', '--ls-brand-accent', '--ls-brand-name-weight', '--ls-brand-eyebrow-weight']);
const kitchenPalette = postcss.parse(palette.css);
kitchenPalette.walkRules((rule) => {
  if (![':root', 'html', 'html[data-color-scheme=dark]', 'html[data-color-scheme="dark"]', 'html:not([data-color-scheme])'].includes(rule.selector)) {
    rule.remove();
    return;
  }
  for (const declaration of [...rule.nodes]) {
    if (declaration.type !== 'decl' || !brandVariables.has(declaration.prop)) declaration.remove();
  }
  if (!rule.nodes.length) { rule.remove(); return; }
  rule.selector = [':root', 'html'].includes(rule.selector) ? kitchenBrandSelector : `${rule.selector} ${kitchenBrandSelector}`;
});
kitchenPalette.walkAtRules((rule) => { if (rule.nodes && !rule.nodes.length) rule.remove(); });
// Search modals also mount outside the kitchen brand. Expose only their
// color variables globally; keep the kitchen's own surfaces and text intact.
const searchPalette = postcss.parse(palette.css);
searchPalette.walkRules((rule) => {
  if (![':root', 'html', 'html[data-color-scheme=dark]', 'html[data-color-scheme="dark"]', 'html:not([data-color-scheme])'].includes(rule.selector)) { rule.remove(); return; }
  for (const declaration of [...rule.nodes]) {
    if (declaration.type !== 'decl' || (declaration.prop !== '--ls-brand-accent' && !declaration.prop.startsWith('--halo-search-widget-'))) declaration.remove();
  }
  if (!rule.nodes.length) rule.remove();
});
searchPalette.walkAtRules((rule) => { if (rule.nodes && !rule.nodes.length) rule.remove(); });
const kitchenWeights = postcss.rule({ selector: '#app[data-dishes-site-title]' });
postcss.parse(designTokens + '\n' + typography).walkRules((rule) => {
  if (rule.selector !== ':root') return;
  rule.walkDecls((declaration) => {
    if (['--ls-brand-name-weight', '--ls-brand-eyebrow-weight'].includes(declaration.prop)) kitchenWeights.append(declaration.clone());
  });
});
fs.writeFileSync(new URL('kitchen-branding.css', gatewayAssets), kitchenWeights.toString() + '\n' + searchPalette.toString() + '\n' + kitchenPalette.toString() + '\n' + fs.readFileSync(new URL('../src/css/kitchen-brand.css', import.meta.url), 'utf8'));
