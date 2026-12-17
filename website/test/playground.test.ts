import assert from "node:assert/strict";
import { test } from "node:test";
import { expressions } from "../src/lib/catalog/expressions.ts";
import { createPlayground } from "../src/lib/playground/store.ts";
import { examples, examplesFor } from "../src/lib/playground/examples.ts";

const base = new URL("https://example.org/playground/");

test("select, edit and reset without affecting other embeds or shared links", async () => {
  const a = createPlayground(examples, new URL("?example=unknown", base));
  const b = createPlayground(examples, base);
  assert.equal(a.result.get().text, b.result.get().text);
  const link = await a.link();
  a.edit("query", a.draft.get().query.replace("item_code", "quantity"));
  assert.deepEqual(JSON.parse(a.result.get().text), [4, 12]);
  assert.notEqual(await a.link(), link);
  assert.deepEqual(JSON.parse(b.result.get().text), ["A123", "B456"]);
  a.reset();
  assert.deepEqual(a.result.get(), b.result.get());
  a.select("filter-rows");
  const fromUrl = createPlayground(examples, new URL(await a.link()));
  assert.deepEqual(fromUrl.draft.get(), a.draft.get());
});

test("errors identify the affected editor and recover after reset", () => {
  const state = createPlayground(examples, base);
  for (const field of ["input", "query"] as const) {
    state.edit(field, "[");
    assert.equal(state.result.get().status, "Error");
    assert.ok(state.result.get().text.toLowerCase().startsWith(field));
    state.reset();
    assert.equal(state.result.get().status, "Ready");
  }
  state.edit("query", "{}");
  assert.match(state.result.get().text, /^Evaluation/);
});

test("missing and null are distinct", () => {
  const state = createPlayground(examples, base);
  state.edit(
    "query",
    JSON.stringify({
      commonQueryVersion: "0.1.0",
      query: { $field: "absent" },
    }),
  );
  assert.equal(state.result.get().status, "Missing");
  state.edit("input", '{"absent":null}');
  assert.deepEqual(state.result.get(), { status: "Ready", text: "null" });
});

test("clipboard denial leaves the draft intact", async () => {
  const state = createPlayground(examples, base);
  const before = state.draft.get();
  await state.copy("text", async () => {
    throw new Error("denied");
  });
  assert.equal(state.notice.get(), "Clipboard unavailable");
  assert.equal(state.draft.get(), before);
});

test("custom links preserve both editors, including incomplete JSON and Unicode", async () => {
  const state = createPlayground(examples, base);
  state.edit("input", '{"key":"雪 + # & </textarea>"}');
  state.edit("query", '{\n  "query": ');
  const url = new URL(await state.link());
  assert.deepEqual([...url.searchParams.keys()], ["example"]);
  const restored = createPlayground(examples, url);
  await restored.ready;
  assert.match(url.hash, /^#v1:[A-Za-z0-9_-]+$/);
  assert.equal(restored.draft.get().query, state.draft.get().query);
  assert.equal(restored.draft.get().input, state.draft.get().input);
  restored.reset();
  assert.equal(new URL(await restored.link()).hash, "");
});

test("existing uncompressed links still load", async () => {
  const url = new URL(base);
  url.hash = new URLSearchParams({ input: "null", query: "{}" }).toString();
  const state = createPlayground(examples, url);
  await state.ready;
  assert.equal(state.draft.get().input, "null");
  assert.equal(state.draft.get().query, "{}");
});

test("invalid fragments keep a usable example and explain the failure", async () => {
  for (const hash of ["#v1:broken", "#v1:!", "#v2:unknown"]) {
    const state = createPlayground(examples, new URL(hash, base));
    await state.ready;
    assert.match(state.notice.get(), /Unable to open/);
    assert.equal(state.result.get().status, "Ready");
  }
});

test("compressed links restore the result and never overwrite a newer edit", async () => {
  const source = createPlayground(examples, base);
  source.edit(
    "input",
    JSON.stringify(Array(100).fill({ item_code: "A123", quantity: 10 })),
  );
  const url = new URL(await source.link());
  assert.ok(url.hash.length < source.draft.get().input.length);
  const restored = createPlayground(examples, url);
  const edited = createPlayground(examples, url);
  edited.edit("input", "[]");
  await Promise.all([restored.ready, edited.ready]);
  assert.deepEqual(restored.result.get(), source.result.get());
  assert.equal(edited.draft.get().input, "[]");
});

test("only the most recent edit becomes shareable", async () => {
  const state = createPlayground(examples, base);
  const seen: string[] = [];
  const ready = new Promise<string>((resolve) => {
    const unsubscribe = state.shareUrl.subscribe((url) => {
      if (!url) return;
      seen.push(url);
      unsubscribe();
      resolve(url);
    });
  });
  state.edit("input", "first");
  state.edit("input", "last");
  const restored = createPlayground(examples, new URL(await ready));
  await restored.ready;
  assert.equal(restored.draft.get().input, "last");
  assert.equal(seen.length, 1);
});

for (const { name: operator, example } of expressions) {
  const primary = example.split("/").pop()!;
  test(
    operator + " examples reset and open in the full playground",
    async () => {
      const choices = examplesFor(operator, primary);
      assert.equal(choices[0].id, primary);
      assert.ok(choices.length >= 3);
      const embed = createPlayground(choices, base);
      for (const { id } of choices) {
        embed.select(id);
        const selected = embed.draft.get();
        assert.ok(Object.hasOwn(JSON.parse(selected.query).query, operator));
        assert.equal(embed.result.get().status, "Ready");
        embed.edit("input", "null");
        embed.reset();
        assert.deepEqual(embed.draft.get(), selected);
        const full = createPlayground(examples, new URL(await embed.link()));
        assert.deepEqual(full.draft.get(), selected);
      }
    },
  );
}
