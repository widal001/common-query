import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { examples } from "../src/lib/playground/examples.ts";

const read = (path: string) => readFileSync(path, "utf8");
const manifest = JSON.parse(read("public/reference/reference.json"));

test("the downloaded schema matches the core package", () => {
  assert.equal(
    read("public/reference/" + manifest.schema),
    read(
      fileURLToPath(
        import.meta.resolve("@common-query/core/query.schema.json"),
      ),
    ),
  );
});

for (const entry of manifest.expressions) {
  test(entry.name + " links the matching fixture and schema definition", () => {
    const page = read(
      "src/content/docs/expressions/" + entry.name.slice(1) + ".mdx",
    );
    const id = entry.example.split("/").pop();
    const example = examples.find((item) => item.id === id);
    assert.ok(example);
    assert.deepEqual(
      example.query,
      JSON.parse(read("../fixtures/" + entry.example + "/query.json")),
    );
    assert.ok(page.includes('fixtureId="' + id + '"'));
    assert.ok(page.includes(entry.schemaRef.split("#")[1]));
    assert.ok(
      page.includes(read("../fixtures/" + entry.example + "/query.tsp").trim()),
    );
  });
}
