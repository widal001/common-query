# Read first sku

[TypeSpec source](query.tsp)

Read a field from the first record using a root array index.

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
  "metadata": {"title": "Read first sku"},
  "query": {"$field": "[0].item_code"}
}
```

## Expected output

```json
"A123"
```
