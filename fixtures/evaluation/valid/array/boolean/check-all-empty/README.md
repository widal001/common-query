# Check every item in an empty array

[TypeSpec source](query.tsp)

Validate an order with no lines. The result is true because no row fails the presence check.

## Input

```json
[]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Check every item in an empty array"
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
true
```

## jq reference

```jq
all(.[]; has("sku"))
```
