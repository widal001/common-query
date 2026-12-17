import { parseSnapshot, serializeSnapshot } from "./share.ts";
import { atom, computed, onMount } from "nanostores";
import { pretty } from "../pretty.ts";
import { evaluate } from "./evaluate.ts";

export interface Example {
  id: string;
  title: string;
  hint: string;
  input: unknown;
  query: unknown;
}

/** One draft per instance. Keep fixture links short until either editor changes. */
export function createPlayground(examples: Example[], url: URL) {
  const original =
    examples.find((e) => e.id === url.searchParams.get("example")) ??
    examples[0];
  const draft = atom(initial(original));
  const result = computed(draft, ({ input, query }) => evaluate(input, query));
  const notice = atom("");

  async function restore(hash: string) {
    const before = draft.get();
    try {
      const snapshot = await parseSnapshot(hash);
      if (before !== draft.get() || !snapshot) return;
      draft.set({
        example: {
          ...original,
          hint: "Shared draft. Reset to restore the selected example.",
        },
        ...snapshot,
      });
    } catch {
      if (before === draft.get())
        notice.set(
          "Unable to open shared draft. Showing the original example.",
        );
    }
  }

  function select(id: string) {
    draft.set(initial(examples.find((e) => e.id === id) ?? examples[0]));
    notice.set("");
  }

  async function link() {
    const { example, input, query } = draft.get();
    const base = initial(example);
    const link = new URL("/playground/", url);
    link.searchParams.set("example", example.id);
    if (input !== base.input || query !== base.query)
      link.hash = await serializeSnapshot({ input, query });
    return link.href;
  }

  // Prepare the URL before the click so clipboard access stays synchronous.
  const shareUrl = atom("");
  onMount(shareUrl, () =>
    draft.subscribe(async (current) => {
      shareUrl.set("");
      try {
        const href = await link();
        if (draft.get() === current) shareUrl.set(href);
      } catch {
        if (draft.get() === current)
          notice.set(
            "Cannot share this draft. Check browser support and the 1 MiB size limit.",
          );
      }
    }),
  );

  return {
    ready: restore(url.hash),
    draft,
    result,
    notice,
    select,
    reset: () => select(draft.get().example.id),
    edit(field: "input" | "query", text: string) {
      draft.set({ ...draft.get(), [field]: text });
      notice.set("");
    },
    link,
    shareUrl,
    async copy(text: string, write: (text: string) => Promise<void>) {
      try {
        await write(text);
        notice.set("Copied");
      } catch {
        notice.set("Clipboard unavailable");
      }
    },
  };
}

function initial(example: Example) {
  return {
    example,
    input: pretty(example.input),
    query: pretty(example.query),
  };
}
