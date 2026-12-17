import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("each reference derives the wire shape and exposes evaluation scope", () => {
  const { expressions } = JSON.parse(
    readFileSync(new URL("../dist/reference.json", import.meta.url), "utf8"),
  );
  const each = expressions.find(
    (item: { name: string }) => item.name === "$each",
  );
  expect(each).toMatchObject({
    schemaRef: "./schema/Query.json#/$defs/Each",
    category: "collections",
    result: "array",
    missingInput: "propagate",
    preservesOrder: true,
    arguments: {
      items: {
        type: "ListExpression",
        required: true,
        scope: "enclosing",
        strategy: "once",
      },
      return: {
        type: "Expression",
        required: false,
        scope: "item",
        strategy: "perItem",
      },
    },
  });
  const fixture = new URL(
    "../../../fixtures/" + each.example + "/query.json",
    import.meta.url,
  );
  expect(JSON.parse(readFileSync(fixture, "utf8")).query).toHaveProperty(
    each.name,
  );
});

test("reference links resolve against the generated schema", () => {
  const manifest = new URL("../dist/reference.json", import.meta.url);
  const { schema, expressions } = JSON.parse(readFileSync(manifest, "utf8"));
  const document = new URL(schema, manifest);
  const { $defs } = JSON.parse(readFileSync(document, "utf8"));
  for (const { name, schemaRef } of expressions) {
    const ref = new URL(schemaRef, manifest);
    const definition = ref.hash.slice("#/$defs/".length);
    ref.hash = "";
    expect(ref.href).toBe(document.href);
    expect($defs[definition].properties).toHaveProperty(name);
  }
});

test("field accepts the path directly", () => {
  const { expressions } = JSON.parse(
    readFileSync(new URL("../dist/reference.json", import.meta.url), "utf8"),
  );
  expect(expressions).toContainEqual(
    expect.objectContaining({
      name: "$get",
      argumentStyle: "direct",
      arguments: {
        value: expect.objectContaining({
          type: "string",
          required: true,
          strategy: "literal",
        }),
      },
    }),
  );
});

test("operand shapes distinguish evaluated values from their JSON syntax", () => {
  const { expressions } = JSON.parse(
    readFileSync(new URL("../dist/reference.json", import.meta.url), "utf8"),
  );
  const args = Object.fromEntries(
    expressions.map((entry: { name: string; arguments: unknown }) => [
      entry.name,
      entry.arguments,
    ]),
  );
  expect(args.$multiply).toMatchObject({
    value: { type: "NumericListExpression", expected: "numericList" },
  });
  expect(args.$filter).toMatchObject({
    items: { expected: "list" },
    where: { expected: "boolean" },
  });
  expect(args.$divide).toMatchObject({
    value: { expected: "numericValue" },
    by: { expected: "numericValue" },
  });
  expect(args.$and).toMatchObject({ value: { expected: "booleanList" } });
});
