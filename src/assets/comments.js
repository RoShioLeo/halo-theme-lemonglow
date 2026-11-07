/**
 * Theme adapter for PluginCommentWidget 3.3.2's exported CommentWidget.
 * Keep its authentication, context providers and comment list; switch only the
 * composer. Lit supports returning a DOM Node, so no second Lit copy is needed.
 */
const widgetTag = "lemonslice-comment-widget";

function styleNativeForms() {
  const BaseForm = customElements.get("base-form");
  // Lit's public elementStyles API applies to each newly created form, including
  // reply forms. Install before mounting the widget; no shadow-tree polling.
  const styles = new CSSStyleSheet();
  styles.replaceSync(`
    .form__footer { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--ls-space-16, 16px); }
    .form-account { min-width: 0; flex-wrap: wrap; gap: var(--ls-space-8, 8px); }
    .form-account-name { display: inline-flex; align-items: baseline; max-width: 100%; color: var(--ls-muted, #777c78); font-size: 14px; font-weight: 400; }
    .form-account-name::before { content: "当前用户："; }
    .form-account-name::after { content: "|"; margin-left: var(--ls-space-8, 8px); color: var(--ls-divider, #c5cbc2); }
    .form-logout { padding: var(--ls-space-8, 8px) 0; border: 0; border-radius: 0; color: var(--ls-muted, #777c78); background: transparent; }
    .form-logout:hover { color: var(--ls-ink, #292b2a); }
    .form-actions { margin-left: auto; gap: var(--ls-space-16, 16px); }
    .form-submit { height: auto; min-height: 40px; padding: var(--ls-space-8, 8px) var(--ls-space-16, 16px); border-radius: 8px; font-weight: 400; background: var(--ls-primary-bg); color: var(--ls-primary-ink); border-color: var(--ls-primary-bg); }
    .form-submit:hover:not(:disabled), .form-submit:active:not(:disabled) { background: var(--ls-primary-hover); color: var(--ls-primary-ink); border-color: var(--ls-primary-hover); opacity: 1; }
    .form-submit:focus-visible, .form-logout:focus-visible { outline: 2px solid var(--ls-focus-ring); outline-offset: 4px; }
  `);
  BaseForm.elementStyles = [...BaseForm.elementStyles, styles];
}

function createGuestView(loginUrl) {
  const view = document.createElement("div");
  view.className = "comment-widget w-full";
  // This markup is constant. Article names and URLs are assigned as properties.
  view.innerHTML = `
    <style>
      .ls-comment-guest { position: relative; display: grid; place-items: center; min-height: 128px; margin-bottom: var(--ls-space-32, 32px); }
      .ls-comment-guest textarea { position: absolute; inset: 0; box-sizing: border-box; width: 100%; height: 100%; margin: 0; padding: var(--ls-space-16, 16px); resize: none; border: 1px solid var(--ls-faint, #eceeeb); border-radius: 8px; background: var(--ls-surface, #f8f9f7); opacity: 1; cursor: not-allowed; }
      .ls-comment-guest p { position: relative; margin: 0; padding: var(--ls-space-16, 16px); color: var(--ls-muted, #777c78); font: 400 14px/1.8 var(--ls-font-sans, sans-serif); text-align: center; }
      .ls-comment-guest a { color: var(--ls-link, var(--ls-brand-accent, #946d12)); text-decoration: underline; text-underline-offset: 4px; }
      .ls-comment-guest a:hover { color: var(--ls-ink, #292b2a); }
      .ls-comment-guest a:focus-visible { outline: 2px solid var(--ls-focus-ring, var(--ls-brand-accent, #946d12)); outline-offset: 4px; border-radius: 4px; }
    </style>
    <div class="ls-comment-guest">
      <textarea disabled aria-label="评论输入框，请先登录"></textarea>
      <p>请先<a rel="nofollow">登录</a>，再发布评论</p>
    </div>
    <comment-list></comment-list>`;
  view.querySelector("a").href = loginUrl;
  return view;
}

function registerWidget(CommentWidget) {
  if (customElements.get(widgetTag)) return;
  styleNativeForms();

  class LemonSliceCommentWidget extends CommentWidget {
    constructor() {
      super();
      this.addEventListener("reply-form-open", (event) => {
        if (this.currentUser) return;
        // Native reply components expose this event and closeReplyForm(). Close
        // after the caller updates showReplies, preserving history expansion.
        event.stopPropagation();
        const reply = event.detail;
        queueMicrotask(() => reply.closeReplyForm());
        this.guestView?.querySelector("a")?.focus();
      }, { capture: true });
    }

    render() {
      if (!this.isInitialized || this.currentUser) {
        this.guestView = undefined;
        return super.render();
      }
      const subject = JSON.stringify([this.baseUrl, this.group, this.kind, this.version, this.name]);
      if (!this.guestView || this.guestSubject !== subject) {
        this.guestSubject = subject;
        const returnTo = `${location.pathname}${location.search}#${this.parentElement.id}`;
        this.guestView = createGuestView(`/login?redirect_uri=${encodeURIComponent(returnTo)}`);
      }
      return this.guestView;
    }
  }

  customElements.define(widgetTag, LemonSliceCommentWidget);
}

const containers = document.querySelectorAll("[data-ls-comments]");
if (containers.length) {
  // The plugin supplies this versioned URL in the document head.
  const moduleLink = document.querySelector('link[rel="modulepreload"][href^="/plugins/PluginCommentWidget/assets/static/comment-widget.js"]');
  const loadWidget = async (container) => {
    try {
      if (!moduleLink) throw new Error("Comment widget module is unavailable");
      const { CommentWidget } = await import(/* @vite-ignore */ moduleLink.href);
      registerWidget(CommentWidget);
      const widget = document.createElement(widgetTag);
      const { group, kind, name } = container.dataset;
      Object.assign(widget, { group, kind, name, version: "v1alpha1" });
      container.replaceChildren(widget);
    } catch (error) {
      container.querySelector("[role='status']").textContent = "评论暂时无法加载，请刷新重试。";
      console.error("Unable to load comments", error);
    }
  };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      void loadWidget(entry.target);
    });
  });
  containers.forEach((container) => observer.observe(container));
}
