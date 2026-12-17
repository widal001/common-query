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
  compare: [["value"], ["to"]],
  exists: [[]],
  and: [[], [0]],
  or: [[], [0]],
  not: [[]],
  when: [["condition"], ["then"], ["else"]],
  match: [["value"], ["case", "active"], ["default"]],
  sum: [[]],
  subtract: [["from"], ["amounts", 0]],
  multiply: [[0]],
  divide: [["dividend"], ["divisor"]],
  round: [["value"]],
  count: [[]],
  each: [["items"], ["map"]],
  filter: [["items"], ["where"]],
  sort: [["items"], ["by"]],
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

for (const [outer, paths] of Object.entries(expressionSlots)) {
  for (const path of paths) {
    const word = `$${outer}`;
    const slot = [word, ...path].join(".");
    test(`every expression shape can occupy ${slot}`, () => {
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
        assert.ok(
          validateExpression({ sample }),
          `${slot} with ${inner}: ${validator.errorsText(validateExpression.errors)}`,
        );
      }
    });
  }
}
