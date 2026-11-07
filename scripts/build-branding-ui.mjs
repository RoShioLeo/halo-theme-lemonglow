// Build Halo's three-file ESM UI provider without another bundler or dependency.
import crypto from "node:crypto";
import fs from "node:fs";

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
const javascript = render("main.js");
const typography = fs.readFileSync(new URL("../src/css/interface-typography.css", import.meta.url), "utf8");
const stylesheet = typography + "\n" + render("style.css");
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
