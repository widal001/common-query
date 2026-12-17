# Calculate dependent invoice fields

[TypeSpec source](query.tsp)

Given materials and labor costs, tax, and a deposit, return the subtotal, total,
and remaining balance. The query lists the fields in reverse dependency order
to show that reordering JSON keys should preserve the result.

## Input

```json
{ "materials": 80, "labor": 20, "tax": 10, "deposit": 25 }
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Calculate dependent invoice fields"
  },
  "requires": {
    "features": [
      "target-references"
    ]
  },
  "query": {
    "balanceDue": {
      "$subtract": {
        "value": {
          "$get": "$$TARGET.total"
        },
        "minus": [
          {
            "$get": "deposit"
          }
        ]
      }
    },
    "total": {
      "$sum": [
        {
          "$get": "$$TARGET.subtotal"
        },
        {
          "$get": "tax"
        }
      ]
    },
    "subtotal": {
      "$sum": [
        {
          "$get": "materials"
        },
        {
          "$get": "labor"
        }
      ]
    }
  }
}
```

## Expected output

```json
{ "balanceDue": 85, "total": 110, "subtotal": 100 }
```

The evaluator would calculate `subtotal` before `total`, then use `total` to
calculate `balanceDue`. Unqualified paths read the input and `$$TARGET` reads
calculated output fields. Runtime support for target references and
`$subtract` is pending.
