# Check for a label

[TypeSpec source](query.tsp)

Check whether the label is present. Remove the key to return false.

## Input

```json
{
  "label": "fragile"
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Check for a label"
  },
  "query": {
    "$exists": {
      "$field": "label"
    }
  }
}
```

## Output

```json
true
```
