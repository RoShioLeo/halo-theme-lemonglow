// Verify the shipped styles, including system fallback, cannot change geometry.
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const directory = new URL("../templates/assets/", import.meta.url);
const metric = /^(?:font(?:-.+)?|line-height|(?:min-|max-)?(?:width|height)|margin(?:-.+)?|padding(?:-.+)?|border(?:-(?:top|right|bottom|left))?(?:-width|-style)?|outline(?:-width|-style|-offset)?|display|position|(?:top|right|bottom|left|inset)(?:-.+)?|gap|float|grid-.+|flex-.+|transform|overflow(?:-.+)?)$/;
const failures = [];
let checked = 0;
for (const file of fs.readdirSync(directory).filter((name) => name.endsWith(".css"))) {
  const root = postcss.parse(fs.readFileSync(new URL(file, directory), "utf8"));
  root.walkRules((rule) => {
    let conditional = rule.selector.includes("data-color-scheme");
    for (let parent = rule.parent; parent; parent = parent.parent) {
      if (parent.type === "atrule" && parent.name === "media" && parent.params.includes("prefers-color-scheme")) conditional = true;
    }
    if (!conditional) return;
    rule.walkDecls((declaration) => {
      checked++;
      if (metric.test(declaration.prop)) failures.push({file, selector: rule.selector, property: declaration.prop});
    });
  });
}
console.log(JSON.stringify({Directory: path.basename(path.dirname(directory.pathname)), ConditionalDeclarationsChecked: checked, GeometryChanges: failures, BrowserMeasurement: "Not performed"}, null, 2));
if (failures.length) process.exitCode = 1;
