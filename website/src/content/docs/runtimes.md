---
title: Runtimes
description: Load and run CommonQuery queries.
---

The playground runs TypeScript. The Python, Go, and TypeScript runtimes all run the same shared query examples in their test suites.

| Language | Package or module | Evaluation |
| --- | --- | --- |
| TypeScript | `@common-query/runtime` | `evaluateQuery(query, input, transforms?)` |
| Python | `common-query` | `common_query.evaluate_query(query, input, transforms=None)` |
| Go | `github.com/widal001/common-query/packages/go/runtime` | `commonquery.EvaluateQuery(query, input, options...)` |

Give the runtime a parsed query and one input. The input can be any JSON
value, including an array or a scalar.

Check whether the result is present before you use it. If an object
mapping reads a missing field, that field is left out. If it reads a field
set to `null`, the output keeps the null. `$exists` checks for presence, so
`0`, `false`, `""`, and `[]` all count as present too.

## Run an emitted query

Put `Inventory.query.json` in your working directory and run the example
with the preview runtime. It reads the file, runs it against
`{"sku":"A123"}`, and prints `{"code":"A123"}`. The presence check lets
an absent result produce no output while an explicit null prints `null`.
[Generate the inventory query](/typespec/#compile-a-query)

### TypeScript

```typescript
import { readFileSync } from "node:fs";
import { evaluateQuery, parseData, serializeData } from "@common-query/runtime";

const query = parseData(readFileSync("Inventory.query.json", "utf8"));
const input = parseData('{"sku":"A123"}');
const result = evaluateQuery(query, input);

if (result.present) {
  console.log(serializeData(result.value));
}
```

## Versions and transforms

Pass the whole parsed query file, including `commonQueryVersion`.
The runtimes support `0.1.0` and check that they have the features and
transforms your query asks for before they run it. When a transform
runs, the runtime checks the input and parameters against its declared
contract before calling your function.

## Parse and serialize data

Use the JSON format to parse the query or input data and serialize a
result. In TypeScript that's `parseData` and `serializeData`, in Python
it's `parse_data` and `serialize_data`, and in Go it's `ParseData` and
`SerializeData`.

If your data comes from CSV, YAML, or XML, parse it into values the
runtime can work with first. For example, turn a CSV into an array of
row objects, then pass that array to the same query you'd use with a
JSON array. You can plug in your own format for that.

## Numeric precision

Arithmetic accepts numbers and decimal strings such as `"19.95"`. Each operation returns a finite JSON number. Chained calculations can lose precision when an intermediate result is converted to binary64. Use `$round` to choose decimal places. Ties round away from zero. Division by zero and empty numeric strings are errors.

### Missing values

Missing values remain distinct from JSON null while a query is evaluated.
A missing boolean operand counts as false. Sum and subtraction skip missing
contributions, while a missing multiplication factor produces no value.
A missing precision argument to `$round` defaults to zero. Missing array
entries retain their positions and become null in returned JSON and in
arguments passed to external transforms.

### Decimal comparisons

Use `as: "decimal"` in `$is` to compare numbers and decimal strings by exact
numeric value. Ordinary comparisons remain type-sensitive.

```json
{ "$is": { "left": { "$get": "amount" }, "operator": "gt", "right": 0, "as": "decimal" } }
```

This experimental comparison mode requires the `typed-comparisons` feature.
TypeSpec adds this requirement to emitted queries. Invalid present decimal
operands report errors, and missing or null operands return false.
