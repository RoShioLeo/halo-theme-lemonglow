import "../css/color-scheme.scss";
import "../css/auth.css";
import "./color-scheme.js";

// Native gateway forms stay intact; their common logo receives the same
// server-rendered brand used by login and password reset.
const brandTemplate = document.querySelector<HTMLTemplateElement>("template[data-auth-brand]");
if (brandTemplate) {
  document.querySelectorAll(".halo-logo").forEach((container) => {
    container.replaceWith(brandTemplate.content.cloneNode(true));
  });
}
