# Count items in a nested array

[TypeSpec source](query.tsp)

Count all positions in a list under an object field, including an explicit null.

## Input

```json
{
  "lines": [
    {"sku": "A123"},
    null,
    {"sku": "B456"}
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Count items in a nested array"
  },
  "query": {
    "$count": {"$field": "lines"}
  }
}
```

## Expected output

```json
3
```
