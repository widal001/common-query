import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { evaluateQuery } from "@common-query/runtime";
import { expressions } from "../catalog/expressions.ts";
import { variations } from "./variations.ts";
import { transforms } from "./transforms.ts";
import type { Example } from "./store";

/** Read and verify shared examples at build time, from the website package. */
const featured = [
  fixture(
    "array/array/pluck-field-values",
    "Change item_code to quantity to return the stock count for each row.",
  ),
  fixture(
    "array/array/filter-rows",
    "Change the threshold from 10 to 15 to include more inventory rows.",
  ),
  fixture(
    "array/object/summarize-inventory",
    "Change a quantity in the input and watch the total units update.",
  ),
  fixture(
    "array/array/double-numbers",
    "Change the multiplier from 2 to 3 to triple each number.",
  ),
  fixture(
    "array/array/rename-fields-per-object",
    "Rename units to stock in the mapping and inspect the output keys.",
  ),
  fixture(
    "object/array/map-with-root-rate",
    "Change the root rate to apply it to every line.",
  ),
  fixture(
    "object/string/read-display-name",
    "Change item.name to item to return the entire object.",
  ),
  fixture(
    "array/string/read-first-sku",
    "Change [0] to [1] to read the second product code.",
  ),
  fixture(
    "array/array/slice-items",
    "Change the lower bound from 1 to 0 to include the first item.",
  ),
  fixture(
    "array/array/sort-priority",
    "Change the first order to asc. Ties still sort by name.",
  ),
  fixture(
    "array/array/sort-rows-descending",
    "Change desc to asc to reverse the order.",
  ),
  fixture("array/number/sum-rows", "Change a row to update the total."),
  fixture("object/number/sum-fields", "Try adding another number to the list."),
  fixture(
    "array/boolean/check-all-empty",
    "Try the same condition on a nonempty array.",
  ),
  fixture(
    "object/string/default-missing-label",
    "Add the missing label to the input.",
  ),
  fixture("null/string/use-default-label", "Replace null with a string."),
  fixture("object/array/filter-no-matches", "Set include to true for one row."),
  fixture(
    "string/array/split-on-delimiter",
    "Change the separator and the input together.",
  ),
  fixture(
    "object/object/form-answers",
    "Remove answer to omit it, or set it to false to keep an explicit response.",
  ),
  ...variations.map(({ expected, ...example }) => {
    assert.deepEqual(
      evaluateQuery(example.query, example.input, transforms),
      { present: true, value: expected },
      example.id,
    );
    return example;
  }),
];

export const examples = [...featured];
for (const { example, description } of expressions) {
  const item = fixture(
    example.replace(/^evaluation\/valid\//, ""),
    description,
  );
  const existing = examples.find(({ id }) => id === item.id);
  if (existing) assert.deepEqual(item.query, existing.query, example);
  else examples.push(item);
}

/** Keep the documented example first and offer other uses of the same operator. */
export function examplesFor(operator: string, fixtureId: string) {
  const matches = examples.filter(({ query }) =>
    Object.hasOwn((query as { query: object }).query, operator),
  );
  const primary = matches.find(({ id }) => id === fixtureId);
  if (!primary) throw new Error("Missing example for " + operator);
  return [primary, ...matches.filter((item) => item !== primary)];
}

function fixture(path: string, hint: string): Example {
  const read = (file: string) =>
    JSON.parse(
      readFileSync(
        resolve("../fixtures/evaluation/valid", path, file + ".json"),
        "utf8",
      ),
    );
  const input = read("input");
  const query = read("query");
  assert.deepEqual(
    evaluateQuery(query, input, transforms),
    { present: true, value: read("output") },
    path,
  );
  return {
    id: path.split("/").pop()!,
    title: query.metadata.title,
    hint,
    input,
    query,
  };
}
