# Check reorder threshold

[TypeSpec source](query.tsp)

Check a numeric field against a fixed limit.

## Input

```json
{"quantity": 4}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Check reorder threshold"
  },
  "query": {
    "$is": {
      "left": {
        "$get": "quantity"
      },
      "operator": "lt",
      "right": 10
    }
  }
}
```

## Expected output

```json
true
```
