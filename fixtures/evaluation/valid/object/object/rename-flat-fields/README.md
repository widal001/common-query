# Rename flat fields

[TypeSpec source](query.tsp)

Rename supplier column names to the names used by the receiving API.

## Input

```json
{"item_code": "A123", "on_hand": 12}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Rename flat fields"},
  "query": {
    "sku": {"$field": "item_code"},
    "quantity": {"$field": "on_hand"}
  }
}
```

## Expected output

```json
{"sku": "A123", "quantity": 12}
```
