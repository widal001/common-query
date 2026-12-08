# Preserve null root

[TypeSpec source](query.tsp)

Return the original explicit null as one result.

## Input

```json
null
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Preserve null root"},
  "query": {"$field": "$$ROOT"}
}
```

## Expected output

```json
null
```
