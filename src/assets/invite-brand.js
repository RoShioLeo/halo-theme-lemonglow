// Presentation adapter only. Never replace the plugin form or touch its values.
const inviteShell = document.querySelector(".invite-shell");
if (inviteShell) {
  document.body.classList.add("ls-auth-page", "ls-invite-page");
  const existingBrand = inviteShell.querySelector(".invite-brand");
  const originalLogo = existingBrand?.querySelector("img");
  let inviteTitle = originalLogo?.alt?.trim() || "LemonSlice Cloud";
  let inviteLogo = originalLogo?.getAttribute("src") || "/themes/theme-anatole-lemonslice/assets/images/lemon.svg?v=6";
  const brand = document.createElement("div");
  brand.className = "ls-auth-brand";
  const homeLink = document.createElement("a");
  homeLink.href = "/";
  homeLink.className = "ls-site-brand";
  const logo = document.createElement("img");
  logo.className = "ls-site-brand-logo";
  logo.width = 64;
  logo.height = 64;
  logo.alt = "";
  const copy = document.createElement("span");
  copy.className = "ls-site-brand-copy";
  const eyebrow = document.createElement("span");
  eyebrow.className = "ls-site-brand-eyebrow";
  eyebrow.textContent = "LEMONSLICE CLOUD";
  const name = document.createElement("span");
  name.className = "ls-site-brand-name";
  copy.append(eyebrow, name);
  homeLink.append(logo, copy);
  brand.append(homeLink);
  inviteShell.insertBefore(brand, existingBrand || inviteShell.firstChild);
  const heading = document.createElement("h1");
  heading.className = "ls-invite-title";
  heading.textContent = "注册";
  inviteShell.querySelector(".invite-card")?.prepend(heading);
  const footer = inviteShell.querySelector(".invite-footer");
  if (footer && !footer.closest("form")) {
    const hint = document.createElement("span");
    hint.textContent = "已有账号？";
    const loginLink = document.createElement("a");
    loginLink.className = "ls-invite-login-link";
    loginLink.textContent = "立即登录";
    loginLink.href = "/login";
    try {
      const redirect = new URLSearchParams(location.search).get("redirect_uri");
      if (redirect && !/[\\\u0000-\u001f\u007f]/.test(redirect)) {
        const destination = new URL(redirect, location.origin);
        const localPath = destination.pathname + destination.search + destination.hash;
        if (destination.origin === location.origin && !localPath.startsWith("//")) {
          loginLink.href = `/login?${new URLSearchParams({ redirect_uri: localPath })}`;
        }
      }
    } catch {
      // Invalid or external return addresses fall back to the local login page.
    }
    footer.classList.add("ls-invite-login-notice");
    footer.replaceChildren(hint, loginLink);
  }
  const renderInviteBrand = () => {
    homeLink.setAttribute("aria-label", inviteTitle);
    logo.src = inviteLogo;
    name.textContent = inviteTitle;
    name.title = inviteTitle;
    document.title = `注册 - ${inviteTitle}`;
  };
  renderInviteBrand();
  const inviteAbort = new AbortController();
  const inviteTimeout = setTimeout(() => inviteAbort.abort(), 5000);
  fetch("/", { credentials: "omit", mode: "same-origin", redirect: "error", cache: "no-cache", signal: inviteAbort.signal })
    .then((response) => { if (!response.ok) throw new Error("Brand document unavailable"); return response.text(); })
    .then((html) => {
      const end = html.search(/<\/head\s*>/i);
      if (end < 0) return;
      const page = new DOMParser().parseFromString(html.slice(0, end), "text/html");
      const title = page.head.querySelector('meta[name="lemonglow-site-title"]')?.getAttribute("content")?.trim();
      const image = page.head.querySelector('meta[name="lemonglow-site-logo"]')?.getAttribute("content")?.trim();
      if (title) inviteTitle = title;
      if (image) {
        const url = new URL(image, location.origin);
        if (["https:", "http:"].includes(url.protocol)) inviteLogo = url.href;
      }
      renderInviteBrand();
    })
    .catch(() => { /* Existing configured mark remains usable offline. */ })
    .finally(() => clearTimeout(inviteTimeout));
}
