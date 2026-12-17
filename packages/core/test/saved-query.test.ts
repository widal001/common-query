import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import type { AnySchema, AnySchemaObject } from "ajv/dist/2020.js";
import { test } from "vitest";
import { validateQuery, validator } from "./schema.js";

interface TransformContract {
  value: AnySchema;
  params?: Record<string, AnySchema>;
}

interface SavedFixture {
  commonQueryVersion: string;
  metadata: { title: string };
  requires?: {
    features?: string[];
    transforms?: Record<string, TransformContract>;
  };
  query: unknown;
}

const fixtures = new URL(
  "../../../fixtures/evaluation/valid/",
  import.meta.url,
);
const paths = globSync("*/*/*/query.json", { cwd: fixtures }).sort();
assert.ok(paths.length, "Expected at least one saved query fixture");

for (const path of paths) {
  test(`the saved query schema checks ${path}`, () => {
    const saved: SavedFixture = JSON.parse(
      readFileSync(new URL(path, fixtures), "utf8"),
    );
    assert.equal(saved.commonQueryVersion, "0.1.0");
    assert.ok(saved.metadata.title);
    assert.ok(validateQuery(saved), validator.errorsText(validateQuery.errors));

    const transforms = saved.requires?.transforms ?? {};
    assert.deepEqual(
      [...checkTransforms(saved.query, transforms)].sort(),
      Object.keys(transforms).sort(),
    );
  });
}

function checkTransforms(
  query: unknown,
  contracts: Record<string, TransformContract>,
  used = new Set<string>(),
): Set<string> {
  if (Array.isArray(query)) {
    for (const expression of query)
      checkTransforms(expression, contracts, used);
  } else if (query && typeof query === "object" && !("$literal" in query)) {
    if ("$transform" in query) {
      const call = query.$transform as {
        name: string;
        params?: Record<string, unknown>;
        value: unknown;
      };
      assert.ok(
        Object.hasOwn(contracts, call.name),
        `Undeclared transform: ${call.name}`,
      );
      used.add(call.name);
      const contract = contracts[call.name];
      assert.ok(validator.validateSchema(contract.value as AnySchemaObject));
      const schemas = contract.params ?? {};
      const params = call.params ?? {};
      assert.deepEqual(Object.keys(params).sort(), Object.keys(schemas).sort());
      for (const [name, schema] of Object.entries(schemas)) {
        assert.ok(
          validator.validate(schema, params[name]),
          `Invalid ${call.name} parameter ${name}`,
        );
      }
      checkTransforms(call.value, contracts, used);
    } else {
      for (const expression of Object.values(query))
        checkTransforms(expression, contracts, used);
    }
  }
  return used;
}

test("the public schema accepts general root expressions and optional declarations", () => {
  for (const query of [null, false, 0, "", [], { $get: "$$INPUT" }]) {
    assert.ok(
      validateQuery({
        query,
        commonQueryVersion: "0.1.0-rc.1+build.02",
        metadata: { application: { title: "Example" } },
        requires: {
          features: ["filter"],
          transforms: {
            example: {
              value: true,
              params: { strict: { type: "boolean" } },
            },
          },
        },
        futureMetadata: ["allowed"],
      }),
      validator.errorsText(validateQuery.errors),
    );
  }
});

test("the public schema rejects malformed saved queries", () => {
  for (const query of [
    { query: null },
    { version: "0.1.0", query: null },
    { commonQueryVersion: "0.1.0" },
    ...["v0.1.0", "0.1", "00.1.0", "0.1.0-01", "0.1.0\n"].map(
      (commonQueryVersion) => ({
        commonQueryVersion,
        query: null,
      }),
    ),
    { commonQueryVersion: "0.1.0", query: { $unknown: true } },
    { commonQueryVersion: "0.1.0", query: null, metadata: [] },
    {
      commonQueryVersion: "0.1.0",
      query: null,
      requires: { features: [false] },
    },
    {
      commonQueryVersion: "0.1.0",
      query: null,
      requires: { transforms: { trim: {} } },
    },
    {
      commonQueryVersion: "0.1.0",
      query: null,
      requires: { transforms: { trim: { value: [] } } },
    },
  ]) {
    assert.equal(validateQuery(query), false, JSON.stringify(query));
  }
});
