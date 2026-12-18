import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { validateQuery, validator } from "./schema.js";

const read = (path: string) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const manifest = read("../dist/reference.json");
const schema = read("../dist/schema/Query.json");

function definition(ref: string) {
  return schema.$defs[ref.split("/").pop()!];
}

test("schema annotations match the reference index for every handler and argument", () => {
  for (const entry of manifest.expressions) {
    const model = definition(entry.schemaRef);
    const { category, result, example, missingInput, preservesOrder } = entry;
    expect(model["x-metadata"]).toEqual({
      category,
      result,
      example,
      missingInput,
      preservesOrder,
    });
    const operator = model.properties[entry.name];
    const args =
      entry.argumentStyle === "named"
        ? definition(operator.$ref)
        : { properties: { value: operator } };
    for (const variant of args.anyOf ?? [args]) {
      for (const key of Object.keys(entry.arguments)) {
        const { scope, strategy, expected, status } = entry.arguments[key];
        if (!variant.properties[key] && !entry.arguments[key].required)
          continue;
        expect(variant.properties[key]["x-metadata"]).toEqual({
          scope,
          strategy,
          expected,
          status,
        });
      }
    }
  }
});

test("schema examples validate at the document and handler levels", () => {
  expect(schema.examples.length).toBeGreaterThan(0);
  for (const document of schema.examples)
    expect(validateQuery(document)).toBe(true);
  for (const entry of manifest.expressions) {
    const model = definition(entry.schemaRef);
    const validate = validator.getSchema(
      schema.$id + entry.schemaRef.slice(entry.schemaRef.indexOf("#")),
    );
    expect(validate).toBeDefined();
    const fixture = read("../../../fixtures/" + entry.example + "/query.json");
    expect(model.examples[0]).toEqual(fixture.query);
    for (const example of model.examples)
      expect(validate!(example), entry.name).toBe(true);
  }
});

test("proposed schema declarations expose maturity in the reference index", () => {
  expect(
    manifest.proposals.map((entry: { name: string }) => entry.name).sort(),
  ).toEqual([]);
  for (const entry of manifest.proposals) {
    expect(definition(entry.schemaRef)["x-metadata"]).toEqual({
      status: "proposed",
    });
  }
});
