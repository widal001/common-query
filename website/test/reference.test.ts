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
const origin = process.env.DOCS_SITE_URL || "https://preview.example.org";
const bundle = new URL("/reference/schema/Query.json", origin);

function resolveDefinition(ref: string, base: URL) {
  const url = new URL(ref, base);
  const pointer = url.hash;
  url.hash = "";
  assert.equal(url.href, bundle.href);
  assert.match(pointer, /^#\/\$defs\/[^/]+$/);
  assert.ok(
    Object.hasOwn(schema.$defs, pointer.slice("#/$defs/".length)),
    pointer,
  );
  return pointer;
}

test("the hosted bundle is self-contained and its ID matches its URL", () => {
  assert.equal(new URL(schema.$id, bundle).href, bundle.href);
  JSON.parse(JSON.stringify(schema), (key, value) => {
    if (key === "$ref") assert.equal(resolveDefinition(value, bundle), value);
    return value;
  });
  for (const entry of manifest.expressions) {
    resolveDefinition(
      entry.schemaRef,
      new URL("/reference/reference.json", origin),
    );
  }
});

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
      const example = JSON.parse(
        tabs[0][2].split("~~~json\n")[1].split("\n~~~")[0],
      );
      assert.deepEqual(example, definition.examples[0]);
      const blocks = [...tabs[1][2].matchAll(/~~~json\n([\s\S]*?)\n~~~/g)];
      const base = new URL("/expressions/" + entry.name.slice(1) + "/", origin);
      const parsed = blocks.map((block) =>
        JSON.parse(block[1], (key, value) =>
          key === "$ref" ? resolveDefinition(value, base) : value,
        ),
      );
      assert.deepEqual(parsed[0], definition);
      assert.ok(tabs[2][2].includes("model " + model + " {"));
      if (entry.argumentStyle === "named") {
        const args = definition.properties[entry.name].$ref.split("/").pop();
        assert.deepEqual(parsed[1], schema.$defs[args]);
        assert.ok(
          tabs[2][2].includes(
            (schema.$defs[args].anyOf ? "union " : "model ") + args + " {",
          ),
        );
      }
    },
  );
}

test("schema tabs preserve indentation in both definitions", () => {
  const page = read("src/content/docs/expressions/each.mdx");
  const tab = page
    .split('<TabItem label="JSON Schema">')[1]
    .split("</TabItem>")[0];
  for (const name of ["Each", "EachArguments"]) {
    assert.ok(
      tab.includes(
        JSON.stringify(schema.$defs[name], null, 2).replaceAll(
          '"#/$defs/',
          '"' +
            (process.env.DOCS_SITE_URL ? bundle.href : bundle.pathname) +
            "#/$defs/",
        ),
      ),
    );
  }
});

test("argument tables show evaluated types and preserve literal arguments", () => {
  const page = (slug: string) =>
    read("src/content/docs/expressions/" + slug + ".mdx");
  assert.ok(
    page("multiply").includes(
      "`NumericListExpression` → list of numbers or decimal strings",
    ),
  );
  assert.ok(page("filter").includes("`where` | `BooleanExpression` → boolean"));
  assert.ok(page("round").includes("`places` | `IntegerExpression`"));
  assert.ok(page("count").includes("**Returns** a number."));
});
