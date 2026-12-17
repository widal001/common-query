import { createPlayground } from "../lib/playground/store";
import { highlight } from "../lib/playground/highlight";

class Playground extends HTMLElement {
  private cleanup: (() => void)[] = [];

  connectedCallback() {
    const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
      this.querySelector<T>(selector)!;
    const editor = (name: string) =>
      find<HTMLTextAreaElement>(`textarea[name="${name}"]`);
    const menu = find<HTMLSelectElement>("select");
    const embedded = this.classList.contains("embedded");
    const state = createPlayground(
      JSON.parse(this.dataset.examples!),
      new URL(embedded ? location.origin : location.href),
    );
    const copy = (text: string) =>
      state.copy(text, (value) => navigator.clipboard.writeText(value));

    if (menu) menu.onchange = () => state.select(menu.value);
    if (!embedded) window.addEventListener("hashchange", this.restore);
    for (const key of ["input", "query"] as const)
      editor(key).oninput = () => state.edit(key, editor(key).value);

    const shareButton = find<HTMLButtonElement>("[data-share]");
    const openLink = find<HTMLAnchorElement>(".toolbar a");
    this.onclick = ({ target }) => {
      if (!(target instanceof HTMLButtonElement)) return;
      const { reset, share, copy: field, show } = target.dataset;
      if (reset !== undefined) state.reset();
      if (share !== undefined) void copy(state.shareUrl.get());
      if (field) void copy(editor(field).value);
      if (show) this.showPanel(show);
    };

    this.cleanup = [
      state.draft.subscribe(({ example, input, query }, previous) => {
        if (menu) {
          menu.value = example.id;
          find("[data-hint]").textContent = example.hint;
        }
        if (input !== previous?.input) highlight(editor("input"), input);
        if (query !== previous?.query) highlight(editor("query"), query);
      }),
      state.result.subscribe(({ text, status }) => {
        highlight(editor("output"), text);
        find<HTMLButtonElement>('[data-copy="output"]').disabled =
          status !== "Ready";
        this.dataset.status = status;
        find("[data-result]").textContent =
          status === "Ready" ? "Live · Runs locally" : "Output · " + status;
      }),
      state.shareUrl.subscribe((href) => {
        if (shareButton) shareButton.disabled = !href;
        else if (href) openLink.href = href;
        else openLink.removeAttribute("href");
      }),
      state.notice.subscribe((message) => {
        find("[data-notice]").textContent = message;
      }),
    ];
  }

  private showPanel(name: string) {
    for (const button of this.querySelectorAll<HTMLButtonElement>(
      "[data-show]",
    ))
      button.setAttribute("aria-pressed", String(button.dataset.show === name));
    for (const panel of this.querySelectorAll<HTMLElement>("[data-panel]"))
      panel.dataset.active = String(panel.dataset.panel === name);
  }

  private restore = () => {
    this.disconnectedCallback();
    this.connectedCallback();
  };

  disconnectedCallback() {
    window.removeEventListener("hashchange", this.restore);
    for (const unsubscribe of this.cleanup) unsubscribe();
  }
}
customElements.define("cq-playground", Playground);
