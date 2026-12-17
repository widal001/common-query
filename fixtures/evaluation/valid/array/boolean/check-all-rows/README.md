# Check whether every row matches

[TypeSpec source](query.tsp)

Check whether every order line contains a SKU key. A row with no SKU key makes the result false.

## Input

```json
[
  {"sku": "A123"},
  {"quantity": 2}
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Check whether every row matches"
  },
  "requires": {
    "features": [
      "computed-boolean-lists"
    ]
  },
  "query": {
    "$and": {
      "$each": {
        "items": {
          "$get": "$$INPUT"
        },
        "return": {
          "$exists": {
            "$get": "sku"
          }
        }
      }
    }
  }
}
```

## Expected output

```json
false
```

## jq reference

```jq
all(.[]; has("sku"))
```
