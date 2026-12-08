# Enrich rows from a lookup

[TypeSpec source](query.tsp)

Add a product name to each line using its SKU. The unknown SKU stays in the array and gains no productName field.

## Input

```json
{
  "products": {"A123": "Adapter"},
  "lines": [
    {"sku": "A123", "quantity": 2},
    {"sku": "B456", "quantity": 1}
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Enrich rows from a lookup"
  },
  "requires": {
    "transforms": {
      "enrich-by-lookup": {
        "value": {
          "type": "object",
          "properties": {
            "products": {"type": "object"},
            "lines": {
              "type": "array",
              "items": {"type": "object"}
            }
          },
          "required": ["products", "lines"]
        },
        "params": {
          "key": {"type": "string"},
          "into": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "enrich-by-lookup",
      "value": {"$field": "$$ROOT"},
      "params": {"key": "sku", "into": "productName"}
    }
  }
}
```

## Expected output

```json
[
  {"sku": "A123", "quantity": 2, "productName": "Adapter"},
  {"sku": "B456", "quantity": 1}
]
```

## jq reference

```jq
.products as $products | .lines | map(.sku as $sku | if $products | has($sku) then . + {productName: $products[$sku]} else . end)
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

This proposes keeping unmatched rows. It exercises lookup keys computed from each row and access to data outside the row scope.
