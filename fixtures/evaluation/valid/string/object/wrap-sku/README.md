# Wrap sku

[TypeSpec source](query.tsp)

Put a decoded scalar input into a named field.

## Input

```json
"A123"
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Wrap sku"},
  "query": {
    "sku": {"$field": "$$CURRENT"}
  }
}
```

## Expected output

```json
{"sku": "A123"}
```
