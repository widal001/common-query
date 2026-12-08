---
title: TypeSpec examples
description: See how TypeSpec programs compile to queries that reshape, summarize, and check JSON data.
---

Pick an example that looks like the query you're writing. You can copy the
TypeSpec into `main.tsp`, compile it, and compare the file you get with
the JSON below. To try the sample input, pass it and the full query to a
runtime. [Compile and run a query](/getting-started/)

## Rename fields and read a nested list

Say you want to keep an inventory row's SKU, show its location when
there is one, and pull out the variant labels. Put `@value` on each output
field so you can see how it's filled. An empty `bin` still counts as present,
so `location` is `""` here. If there's no `bin` key, the output leaves
`location` out.

### TypeSpec program

```typespec
import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Variant {
    label: string;
  }

  model Row {
    sku: string;
    bin?: string;
    variants: Variant[];
  }
}

namespace Output {
  @query(
    Versions.v0_1_0,
    #{ title: "Inventory field selection", version: "2.0.0" }
  )
  @input(Input.Row)
  model Inventory {
    @value(Input.Row.sku)
    code: string;

    @value(When<Exists<Input.Row.bin>, Input.Row.bin>)
    location?: string;

    @value(Each<Input.Row.variants, Input.Variant.label>)
    labels: string[];
  }
}
```

### Emitted query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Inventory field selection",
    "version": "2.0.0"
  },
  "query": {
    "code": {"$field": "sku"},
    "location": {
      "$when": {
        "condition": {
          "$exists": {"$field": "bin"}
        },
        "then": {"$field": "bin"}
      }
    },
    "labels": {
      "$each": {
        "items": {"$field": "variants"},
        "map": {"$field": "label"}
      }
    }
  }
}
```

### Input

```json
{
  "sku": "A123",
  "bin": "",
  "variants": [
    {"label": "Small"},
    {"label": "Large"}
  ]
}
```

### Output

```json
{
  "code": "A123",
  "location": "",
  "labels": ["Small", "Large"]
}
```

[Shared evaluation fixture](https://github.com/widal001/common-query/tree/main/fixtures/evaluation/valid/object/object/inventory)

## Rename fields in every row

If your input is a list of rows, you can use a named array model for the
result. `Root<Input.Row[]>` gives `Each` the whole list. Inside the item
model, `@value(Input.Row.item_code)` reads from the row you're on. This
works with JSON arrays and with CSV rows once you've decoded them into
the same shape.

### TypeSpec program

```typespec
import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Row {
    item_code: string;
    quantity: int32;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Rename fields per object" })
  @input(Input.Row[])
  @value(Each<Root<Input.Row[]>>)
  model Result
    is {
      @value(Input.Row.item_code)
      sku: string;

      @value(Input.Row.quantity)
      units: int32;
    }[];
}
```

### Emitted query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Rename fields per object"
  },
  "query": {
    "$each": {
      "items": {"$field": "$$ROOT"},
      "map": {
        "sku": {"$field": "item_code"},
        "units": {"$field": "quantity"}
      }
    }
  }
}
```

### Input

```json
[
  {"item_code": "A123", "quantity": 4},
  {"item_code": "B456", "quantity": 12}
]
```

### Output

```json
[
  {"sku": "A123", "units": 4},
  {"sku": "B456", "units": 12}
]
```

[Shared evaluation fixture](https://github.com/widal001/common-query/tree/main/fixtures/evaluation/valid/array/array/rename-fields-per-object)

## Sum a field across invoice lines

If all you want back is an invoice total, put `@value` on the scalar.
`Each` pulls the amounts out of the lines, and `Sum` adds them up. The
null amount is skipped, so you get `42.25`.

### TypeSpec program

```typespec
import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Line {
    amount: numeric | null;
  }

  model Invoice {
    lines: Line[];
  }
}

namespace Output {
  @query(
    Versions.v0_1_0,
    #{ title: "Sum a field across a nested array" }
  )
  @input(Input.Invoice)
  @value(Sum<Each<Input.Invoice.lines, Input.Line.amount>>)
  scalar InvoiceTotal extends numeric;
}
```

### Emitted query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Sum a field across a nested array"
  },
  "query": {
    "$sum": {
      "$each": {
        "items": {
          "$field": "lines"
        },
        "map": {
          "$field": "amount"
        }
      }
    }
  }
}
```

### Input

```json
{ "lines": [{ "amount": 40 }, { "amount": null }, { "amount": 2.25 }] }
```

### Output

```json
42.25
```

[Shared evaluation fixture](https://github.com/widal001/common-query/tree/main/fixtures/evaluation/valid/object/number/sum-nested-row-field)

## Check text with a registered transform

Suppose you want your app to decide how to check for text. Declare the
input and parameters on an enum member and attach the enum with
`@transforms`. The emitted `requires.transforms` tells the runtime what
`contains-text` expects. Register a function with that name that checks
for the supplied `text`. With that function, `"SKU-A123"` returns `true`.

### TypeSpec program

```typespec
import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

enum TextTransforms {
  @transform(string, { text: string })
  containsText: "contains-text",
}

namespace Input {
  alias Document = string;
}

@transforms(TextTransforms)
namespace Output {
  @query(
    Versions.v0_1_0,
    #{ title: "Check whether a string contains text" }
  )
  @input(Input.Document)
  @value(Transform<TextTransforms.containsText, Current<string>, #{ text: "A123" }>)
  scalar Result extends boolean;
}
```

### Emitted query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Check whether a string contains text"
  },
  "requires": {
    "transforms": {
      "contains-text": {
        "value": {"type": "string"},
        "params": {
          "text": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "contains-text",
      "value": {"$field": "$$CURRENT"},
      "params": {"text": "A123"}
    }
  }
}
```

### Input

```json
"SKU-A123"
```

### Output

```json
true
```

[Shared evaluation fixture](https://github.com/widal001/common-query/tree/main/fixtures/evaluation/valid/string/boolean/contains-text)

## More examples

Browse the [fixture index](https://github.com/widal001/common-query/blob/main/fixtures/evaluation/valid/README.md)
for filtering, sorting, comparisons, and other operations. Each fixture includes
its TypeSpec source, emitted query, input, and expected output.
