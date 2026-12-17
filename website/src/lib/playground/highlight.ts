import { createHighlighterCoreSync } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import json from "shiki/langs/json.mjs";
import dark from "shiki/themes/night-owl.mjs";
import light from "shiki/themes/night-owl-light.mjs";

// Starlight uses Night Owl. Only load the JSON grammar in the browser.
const highlighter = createHighlighterCoreSync({
  engine: createJavaScriptRegexEngine(),
  langs: [json],
  themes: [dark, light],
});

/** Mirror a native editor so keyboard selection and undo stay native. */
export function highlight(editor: HTMLTextAreaElement, text: string) {
  if (editor.value !== text) editor.value = text;
  const mirror = editor.previousElementSibling as HTMLElement;
  const { tokens } = highlighter.codeToTokens(text, {
    lang: "json",
    themes: { dark: dark.name, light: light.name },
    defaultColor: false,
  });
  const fragment = document.createDocumentFragment();
  for (const line of tokens) {
    for (const token of line) {
      const span = document.createElement("span");
      span.textContent = token.content;
      for (const [key, value] of Object.entries(token.htmlStyle ?? {}))
        span.style.setProperty(key, value);
      fragment.append(span);
    }
    fragment.append("\n");
  }
  mirror.replaceChildren(fragment);
  const sync = () => mirror.scrollTo(editor.scrollLeft, editor.scrollTop);
  editor.onscroll = sync;
  sync();
}
