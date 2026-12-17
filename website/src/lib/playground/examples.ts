import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { evaluateQuery } from "@common-query/runtime";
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
];

const reference = JSON.parse(
  readFileSync("public/reference/reference.json", "utf8"),
) as { expressions: { example: string; description: string }[] };

export const examples = [...featured];
for (const { example, description } of reference.expressions) {
  const item = fixture(
    example.replace(/^evaluation\/valid\//, ""),
    description,
  );
  const existing = examples.find(({ id }) => id === item.id);
  if (existing) assert.deepEqual(item.query, existing.query, example);
  else examples.push(item);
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
    evaluateQuery(query, input),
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
