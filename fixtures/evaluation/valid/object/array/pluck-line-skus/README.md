# Pluck line skus

[TypeSpec source](query.tsp)

Return SKU strings from the items in an order.

## Input

```json
{
  "lines": [
    {"sku": "A123"},
    {"sku": "B456"}
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Pluck line skus"
  },
  "query": {
    "$each": {
      "items": {
        "$get": "lines"
      },
      "return": {
        "$get": "sku"
      }
    }
  }
}
```

## Expected output

```json
["A123", "B456"]
```
