# Drop unselected fields

[TypeSpec source](query.tsp)

Publish only the SKU and display name from an inventory record.

## Input

```json
{
  "sku": "A123",
  "name": "Adapter",
  "internalCost": 4
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Drop unselected fields"},
  "query": {
    "sku": {"$field": "sku"},
    "name": {"$field": "name"}
  }
}
```

## Expected output

```json
{"sku": "A123", "name": "Adapter"}
```
