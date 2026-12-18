import assert from "node:assert/strict";
import { globSync, readdirSync, readFileSync } from "node:fs";
import { test } from "vitest";
import {
  schema,
  validateExpression,
  validateQuery,
  validator,
} from "./schema.js";

type ExpressionFixture = { sample: Record<string, unknown> };

const fixtureRoot = new URL("../../../fixtures/", import.meta.url);
for (const [pattern, valid] of [
  ["schema/valid/*.json", true],
  ["schema/invalid/*.json", false],
] as const) {
  const paths = globSync(pattern, { cwd: fixtureRoot }).sort();
  assert.ok(paths.length, `Expected at least one fixture matching ${pattern}`);

  for (const path of paths) {
    test(`the schema checks ${path}`, () => {
      const query: unknown = JSON.parse(
        readFileSync(new URL(path, fixtureRoot), "utf8"),
      );
      if (/\/(array|word)-at-root\.json$/.test(path)) {
        assert.ok(!validateQuery(query), "A saved query requires an envelope");
        assert.ok(validateQuery({ commonQueryVersion: "0.1.0", query }));
        return;
      }
      assert.equal(
        validateExpression(query),
        valid,
        validator.errorsText(validateExpression.errors),
      );
    });
  }
}

// Take the outer and nested operators from the shared fixtures. Each path
// identifies an argument slot that accepts an Expression, including array items.
const expressionSlots = {
  is: [["left"], ["right"]],
  exists: [[]],
  and: [[], [0]],
  or: [[], [0]],
  not: [[]],
  if: [["condition"], ["then"], ["else"]],
  lookup: [["value"], ["in"], ["else"]],
  sum: [[]],
  subtract: [["value"], ["minus"], ["minus", 0]],
  multiply: [[], [0]],
  divide: [["value"], ["by"]],
  round: [["value"]],
  count: [[]],
  each: [["items"], ["return"]],
  filter: [["items"], ["where"]],
  sort: [["items"], ["by", 0, "value"]],
  transform: [["value"]],
};

const wordFixtures = new URL(
  "../../../fixtures/schema/valid/",
  import.meta.url,
);
const samples = Object.fromEntries(
  readdirSync(wordFixtures, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map(({ name: file }) => {
      const name = file.slice(0, -".json".length);
      const path = new URL(file, wordFixtures);
      const fixture: ExpressionFixture = JSON.parse(readFileSync(path, "utf8"));
      return [name, fixture.sample] as const;
    }),
);
test("the fixture inventory includes every word in the generated vocabulary", () => {
  const schemaWords = Object.values(schema.$defs)
    .flatMap((definition) => Object.keys(definition.properties ?? {}))
    .filter((name) => name.startsWith("$"))
    .sort();
  const fixtureWords = Object.entries(samples)
    .map(([name, sample]) => {
      const word = `$${name}`;
      assert.deepEqual(Object.keys(sample), [word]);
      const malformedFixture = new URL(
        `../../../fixtures/schema/invalid/${name}.json`,
        import.meta.url,
      );
      const malformed: ExpressionFixture = JSON.parse(
        readFileSync(malformedFixture, "utf8"),
      );
      assert.ok(Object.hasOwn(malformed.sample, word));
      return word;
    })
    .sort();
  assert.deepEqual(fixtureWords, schemaWords);
});

const expressions = {
  ...samples,
  string: "sku",
  number: 2,
  boolean: false,
  null: null,
  list: [1, false],
  structure: { label: "inventory" },
};

// Independent expectations for each sample above. Dynamic lookups, transforms
// and conditional results can fit any slot until the input is known.
const dynamic = ["get", "transform", "if", "lookup"];
const boolean = [...dynamic, "boolean", "is", "exists", "not", "and", "or"];
const numeric = [
  ...dynamic,
  "number",
  "null",
  "multiply",
  "sum",
  "subtract",
  "divide",
  "round",
  "count",
];
const computedList = [...dynamic, "each", "filter", "sort"];
const list = [...computedList, "list"];
const allowed: Record<string, string[]> = {
  $and: computedList,
  $or: computedList,
  $not: boolean,
  "$and.0": boolean,
  "$or.0": boolean,
  "$if.condition": boolean,
  "$lookup.in": [...dynamic, "structure", "literal"],
  "$lookup.value": [...dynamic, "string"],
  "$filter.where": boolean,
  "$filter.items": list,
  "$sort.items": list,
  "$sort.by.0.value": [...numeric, "string"],
  "$each.items": list,
  $count: list,
  $multiply: computedList,
  "$multiply.0": numeric,
  $sum: computedList,
  "$subtract.value": numeric,
  "$subtract.minus": [...numeric, ...computedList],
  "$subtract.minus.0": numeric,
  "$divide.value": numeric,
  "$divide.by": numeric,
  "$round.value": numeric,
};

for (const [outer, paths] of Object.entries(expressionSlots)) {
  for (const path of paths) {
    const word = `$${outer}`;
    const slot = [word, ...path].join(".");
    test(`compatible expression shapes can occupy ${slot}`, () => {
      for (const [inner, expression] of Object.entries(expressions)) {
        const sample = structuredClone(samples[outer]);
        const keys = [word, ...path];
        const key = keys.pop();
        let parent: unknown = sample;
        for (const step of keys) {
          assert.ok(
            parent && typeof parent === "object",
            `Fixture is missing slot ${slot}`,
          );
          parent = Reflect.get(parent, step);
        }
        assert.ok(
          parent &&
            typeof parent === "object" &&
            key !== undefined &&
            Object.hasOwn(parent, key),
          `Fixture is missing slot ${slot}`,
        );
        Reflect.set(parent, key, expression);
        assert.equal(
          validateExpression({ sample }),
          allowed[slot]?.includes(inner) ?? true,
          `${slot} with ${inner}: ${validator.errorsText(validateExpression.errors)}`,
        );
      }
    });
  }
}
