# Summarize inventory

[TypeSpec source](query.tsp)

Return one object with the number of rows and total quantity.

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
    "title": "Summarize inventory"
  },
  "query": {
    "rows": {
      "$count": {
        "$get": "$$INPUT"
      }
    },
    "units": {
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
}
```

## Expected output

```json
{"rows": 2, "units": 16}
```
