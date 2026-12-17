# Keep an empty array when no items match

[TypeSpec source](query.tsp)

A missing predicate drops its row, as does a false predicate. With no matches, the query still returns an array.

## Input

```json
{
  "rows": [
    {},
    {"include": false}
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Keep an empty array when no items match"
  },
  "requires": {
    "features": [
      "filter"
    ]
  },
  "query": {
    "$filter": {
      "items": {
        "$get": "rows"
      },
      "where": {
        "$is": {
          "left": {
            "$get": "include"
          },
          "operator": "eq",
          "right": true
        }
      }
    }
  }
}
```

## Expected output

```json
[]
```
