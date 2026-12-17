import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Ajv2020, type AnySchemaObject } from "ajv/dist/2020.js";

export const schema: AnySchemaObject & {
  $defs: Record<string, { properties?: object }>;
} = JSON.parse(
  readFileSync(
    new URL(import.meta.resolve("@common-query/core/query.schema.json")),
    "utf8",
  ),
);
export const validator = new Ajv2020().addKeyword({
  keyword: "x-metadata",
  schemaType: "object",
  valid: true,
});
export const validateQuery = validator.compile(schema);
export const validateExpression = validator.compile({
  $ref: "Query.json#/$defs/Expression",
});
assert.equal(schema.$id, "Query.json");
