import "../css/color-scheme.scss";
import "../css/auth.css";
import "./color-scheme.js";

// All native gateway pages share this mark (signup, logout, OAuth, TOTP, etc.).
document.querySelectorAll<HTMLImageElement>(".halo-logo img").forEach((image) => {
  image.src = "/themes/theme-anatole-lemonslice/assets/images/lemon.svg?v=6";
  image.alt = "LemonSlice Cloud";
  image.width = 64;
  image.height = 64;
});
