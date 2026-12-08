# Sum numbers

[TypeSpec source](query.tsp)

Total a decoded array of numbers.

## Input

```json
[3, 7, -2]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Sum numbers"},
  "query": {
    "$sum": {"$field": "$$ROOT"}
  }
}
```

## Expected output

```json
8
```
