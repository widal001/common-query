# Flatten nested fields

[TypeSpec source](query.tsp)

Flatten nested warehouse fields for a report with one field per column.

## Input

```json
{
  "warehouse": {
    "code": "BWI",
    "address": {"state": "MD"}
  }
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Flatten nested fields"},
  "query": {
    "warehouseCode": {"$field": "warehouse.code"},
    "state": {"$field": "warehouse.address.state"}
  }
}
```

## Expected output

```json
{"warehouseCode": "BWI", "state": "MD"}
```
