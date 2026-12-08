# Format display label

[TypeSpec source](query.tsp)

Combine the SKU and name with a separator. The core has no string concatenation operator. This can use a registered transform if callers agree on the transform and its arguments.

## Input

```json
{"sku": "A123", "name": "Adapter"}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Format display label"},
  "requires": {
    "transforms": {
      "format-template": {
        "value": {"type": "object"},
        "params": {
          "template": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "format-template",
      "value": {"$field": "$$ROOT"},
      "params": {"template": "{sku} — {name}"}
    }
  }
}
```

## Expected output

```json
"A123 — Adapter"
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
