# Read display name

[TypeSpec source](query.tsp)

Read a nested label as the entire result.

## Input

```json
{
  "item": {"name": "Adapter"}
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Read display name"},
  "query": {"$field": "item.name"}
}
```

## Expected output

```json
"Adapter"
```
