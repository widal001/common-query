# Add values from sibling fields

[TypeSpec source](query.tsp)

Add the materials and labor costs on an estimate.

## Input

```json
{ "materials": 80, "labor": 20 }
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Add values from sibling fields"
  },
  "query": {
    "$sum": [
      {
        "$field": "materials"
      },
      {
        "$field": "labor"
      }
    ]
  }
}
```

## Expected output

```json
100
```
