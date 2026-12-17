# Check any row

[TypeSpec source](query.tsp)

Check whether any row has fewer than ten units. Map the comparison over the rows, then pass the resulting Boolean list to `$or`.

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
    "title": "Check any row"
  },
  "requires": {
    "features": [
      "computed-boolean-lists"
    ]
  },
  "query": {
    "$or": {
      "$each": {
        "items": {
          "$get": "$$INPUT"
        },
        "return": {
          "$is": {
            "left": {
              "$get": "quantity"
            },
            "operator": "lt",
            "right": 10
          }
        }
      }
    }
  }
}
```

## Expected output

```json
true
```
