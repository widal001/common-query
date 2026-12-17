---
title: Runtimes
description: Load and run CommonQuery queries.
---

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
for your language. Each one reads the file, runs it against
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

### Python

```python
from pathlib import Path

from common_query import evaluate_query, parse_data, serialize_data

query = parse_data(Path("Inventory.query.json").read_text(encoding="utf-8"))
data = parse_data('{"sku":"A123"}')
result = evaluate_query(query, data)

if result.present:
    print(serialize_data(result.value))
```

### Go

```go
package main

import (
    "fmt"
    "log"
    "os"

    "github.com/widal001/common-query/packages/go/runtime"
)

func main() {
    source, err := os.ReadFile("Inventory.query.json")
    if err != nil {
        log.Fatal(err)
    }
    query, err := commonquery.ParseData(source)
    if err != nil {
        log.Fatal(err)
    }
    input, err := commonquery.ParseData([]byte(`{"sku":"A123"}`))
    if err != nil {
        log.Fatal(err)
    }
    value, present, err := commonquery.EvaluateQuery(query, input)
    if err != nil {
        log.Fatal(err)
    }
    if present {
        serialized, err := commonquery.SerializeData(value)
        if err != nil {
            log.Fatal(err)
        }
        fmt.Println(string(serialized))
    }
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
