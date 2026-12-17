# Return a fixed label

[TypeSpec source](query.tsp)

Return the same label regardless of the input.

## Input

```json
"pending"
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Return a fixed label"
  },
  "query": {
    "$literal": "ready"
  }
}
```

## Output

```json
"ready"
```
