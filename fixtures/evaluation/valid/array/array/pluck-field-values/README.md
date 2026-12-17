# Pluck field values

[TypeSpec source](query.tsp)

Return one SKU string per input object.

## Input

```json
[
  {"item_code": "A123", "quantity": 4},
  {"item_code": "B456", "quantity": 12}
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Pluck field values"
  },
  "query": {
    "$each": {
      "items": {
        "$get": "$$INPUT"
      },
      "return": {
        "$get": "item_code"
      }
    }
  }
}
```

## Expected output

```json
["A123", "B456"]
```
