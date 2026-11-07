interface upvoteState {
  upvotedNames: string[];
  pendingNames: string[];
  errors: Record<string, string>;
  init(): void;
  upvoted(id: string): boolean;
  isPending(id: string): boolean;
  errorFor(id: string): string;
  handleUpvote(name: string): void;
}

export default (key: string, group: string, plural: string): upvoteState => ({
  upvotedNames: [],
  pendingNames: [],
  errors: {},
  init() {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(`anatole.upvoted.${key}.names`) || "[]");
      this.upvotedNames = Array.isArray(saved)
        ? [...new Set(saved.filter((name): name is string => typeof name === "string" && name.length > 0))]
        : [];
    } catch {
      // A blocked store or an invalid value must not disable the controls.
      this.upvotedNames = [];
    }
  },
  upvoted(id) {
    return this.upvotedNames.includes(id);
  },
  isPending(id) {
    return this.pendingNames.includes(id);
  },
  errorFor(id) {
    return this.errors[id] || "";
  },
  handleUpvote(name) {
    if (this.upvoted(name) || this.isPending(name)) return;

    this.pendingNames = [...this.pendingNames, name];
    this.errors = { ...this.errors, [name]: "" };
    let settled = false;
    const finish = (success: boolean) => {
      if (settled) return;
      settled = true;
      this.pendingNames = this.pendingNames.filter((pending) => pending !== name);
      if (!success) {
        this.errors = { ...this.errors, [name]: "点赞失败，请重试。" };
        return;
      }

      this.upvotedNames = [...this.upvotedNames, name];
      try {
        localStorage.setItem(`anatole.upvoted.${key}.names`, JSON.stringify(this.upvotedNames));
      } catch {
        // Keep this page's successful state even if persistence is unavailable.
      }
      const attribute = `data-upvote-${key}-name`;
      document.querySelectorAll(`[${attribute}]`).forEach((node) => {
        if (node.getAttribute(attribute) !== name) return;
        const count = Number.parseInt(node.textContent || "0", 10);
        node.textContent = String((Number.isFinite(count) ? count : 0) + 1);
      });
    };

    try {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/apis/api.halo.run/v1alpha1/trackers/upvote");
      xhr.setRequestHeader("Content-Type", "application/json");
      xhr.timeout = 15000;
      xhr.onload = () => finish(xhr.status >= 200 && xhr.status < 300);
      xhr.onerror = () => finish(false);
      xhr.ontimeout = () => finish(false);
      xhr.onabort = () => finish(false);
      xhr.send(JSON.stringify({ group, plural, name }));
    } catch {
      finish(false);
    }
  },
});
