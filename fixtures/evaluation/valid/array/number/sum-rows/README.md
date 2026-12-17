# Sum rows

[TypeSpec source](query.tsp)

Total the quantities from the decoded rows.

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
    "title": "Sum rows"
  },
  "query": {
    "$sum": {
      "$each": {
        "items": {
          "$get": "$$INPUT"
        },
        "return": {
          "$get": "quantity"
        }
      }
    }
  }
}
```

## Expected output

```json
16
```
