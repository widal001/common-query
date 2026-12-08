# Take a range of array items

[TypeSpec source](query.tsp)

Take the middle two values using the draft end-exclusive slice syntax.

## Input

```json
["a", "b", "c", "d"]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Take a range of array items"
  },
  "query": {"$field": "$$ROOT[1:3]"}
}
```

## Expected output

```json
["b", "c"]
```
