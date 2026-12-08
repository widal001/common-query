# Read count

[TypeSpec source](query.tsp)

Return just the quantity from a record.

## Input

```json
{"sku": "A123", "quantity": 4}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Read count"},
  "query": {"$field": "quantity"}
}
```

## Expected output

```json
4
```
