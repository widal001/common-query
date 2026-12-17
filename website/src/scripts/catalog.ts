import { matches } from "../lib/catalog/search";

class Catalog extends HTMLElement {
  connectedCallback() {
    const input = this.querySelector("input")!;
    const status = this.querySelector('[role="status"]')!;
    const groups = Array.from(this.querySelectorAll("section"), (section) => ({
      section,
      link: this.querySelector<HTMLAnchorElement>(`a[href="#${section.id}"]`)!,
      entries: Array.from(section.querySelectorAll("li")),
    }));

    const filter = () => {
      let total = 0;
      for (const { section, link, entries } of groups) {
        let count = 0;
        for (const entry of entries) {
          entry.hidden = !matches(entry.dataset.search!, input.value);
          if (!entry.hidden) count++;
        }
        link.querySelector("span")!.textContent = String(count);
        section.hidden = link.hidden = count === 0;
        total += count;
      }
      status.textContent = !input.value.trim()
        ? ""
        : total === 0
          ? "No matches. Try a different term or clear the search."
          : total + (total === 1 ? " result" : " results");
    };
    input.oninput = filter;
    filter();
  }
}
customElements.define("cq-catalog", Catalog);
