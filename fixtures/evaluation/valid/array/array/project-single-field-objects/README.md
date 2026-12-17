# Project single field objects

[TypeSpec source](query.tsp)

Keep each output row as an object with a single field.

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
    "title": "Project single field objects"
  },
  "query": {
    "$each": {
      "items": {
        "$get": "$$INPUT"
      },
      "return": {
        "item_code": {
          "$get": "item_code"
        }
      }
    }
  }
}
```

## Expected output

```json
[
  {"item_code": "A123"},
  {"item_code": "B456"}
]
```
