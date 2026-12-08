# Inventory status

[TypeSpec source](query.tsp)

A false condition selects the else branch. Zero, false, an empty list, and an explicit null value all remain in the output.

## Input

```json
{
  "available": false,
  "quantity": 0,
  "substitutes": [],
  "nextShipment": null
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Inventory status"},
  "query": {
    "status": {
      "$when": {
        "condition": {"$field": "available"},
        "then": "in stock",
        "else": "out of stock"
      }
    },
    "quantity": {"$field": "quantity"},
    "available": {"$field": "available"},
    "substitutes": {"$field": "substitutes"},
    "nextShipment": {"$field": "nextShipment"}
  }
}
```

## Expected output

```json
{
  "status": "out of stock",
  "quantity": 0,
  "available": false,
  "nextShipment": null,
  "substitutes": []
}
```
