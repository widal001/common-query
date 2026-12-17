# Rename fields per object

[TypeSpec source](query.tsp)

Reshape decoded rows from a CSV file or JSON array, preserving row order.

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
    "title": "Rename fields per object"
  },
  "query": {
    "$each": {
      "items": {
        "$get": "$$INPUT"
      },
      "return": {
        "sku": {
          "$get": "item_code"
        },
        "units": {
          "$get": "quantity"
        }
      }
    }
  }
}
```

## Expected output

```json
[
  {"sku": "A123", "units": 4},
  {"sku": "B456", "units": 12}
]
```
