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
    const source = read("../fixtures/" + entry.example + "/query.tsp").trim();
    const [reference, usage] = page.split("\n## Usage\n");
    assert.ok(!reference.includes(source));
    assert.ok(usage.includes("~~~typespec\n" + source + "\n~~~"));
    assert.ok(!usage.includes("<details>"));
  });
}

const schema = JSON.parse(read("public/reference/" + manifest.schema));
for (const entry of manifest.expressions) {
  test(
    entry.name + " shows its schema and declaration alongside the example",
    () => {
      const page = read(
        "src/content/docs/expressions/" + entry.name.slice(1) + ".mdx",
      );
      const tabs = [
        ...page.matchAll(/<TabItem label="([^"]+)">([\s\S]*?)<\/TabItem>/g),
      ];
      assert.deepEqual(
        tabs.map((match) => match[1]),
        ["Example", "JSON Schema", "TypeSpec"],
      );
      const model = entry.schemaRef.split("/").pop();
      const definition = schema.$defs[model];
      assert.ok(tabs[1][2].includes(JSON.stringify(definition, null, 2)));
      assert.ok(tabs[2][2].includes("model " + model + " {"));
      if (entry.argumentStyle === "named") {
        const args = definition.properties[entry.name].$ref.split("/").pop();
        assert.ok(
          tabs[1][2].includes(JSON.stringify(schema.$defs[args], null, 2)),
        );
        assert.ok(tabs[2][2].includes("model " + args + " {"));
      }
    },
  );
}
