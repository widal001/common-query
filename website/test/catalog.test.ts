import assert from "node:assert/strict";
import { test } from "node:test";
import { handlers } from "../../packages/typescript/runtime/dist/query/handlers/index.js";
import { groups } from "../src/lib/catalog/expressions.ts";
import { matches } from "../src/lib/catalog/search.ts";

test("every registered handler has exactly one catalog entry", () => {
  const names = groups.flatMap((group) =>
    group.entries.map((entry) => entry.name),
  );
  assert.deepEqual(names.sort(), [...handlers.keys()].sort());
});

test("catalog search combines terms across names, categories and arguments", () => {
  const search = (query: string) =>
    groups.flatMap((group) =>
      group.entries
        .filter((entry) =>
          matches(
            [group.title, entry.name, entry.description, entry.keywords].join(
              " ",
            ),
            query,
          ),
        )
        .map((entry) => entry.name),
    );
  assert.deepEqual(search("  COLLECTIONS  where "), ["$filter"]);
  assert.deepEqual(search("$round places"), ["$round"]);
  assert.deepEqual(search("no-such-word"), []);
  assert.equal(search("").length, handlers.size);
});
