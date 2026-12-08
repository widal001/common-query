# Read explicit null

[TypeSpec source](query.tsp)

A present null field returns one JSON value.

## Input

```json
{"discontinuedAt": null}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Read explicit null"},
  "query": {"$field": "discontinuedAt"}
}
```

## Expected output

```json
null
```
