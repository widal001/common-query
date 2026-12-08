# Convert kilograms to grams

[TypeSpec source](query.tsp)

Apply arithmetic directly to a numeric input.

## Input

```json
2
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Convert kilograms to grams"
  },
  "query": {
    "$multiply": [
      {"$field": "$$CURRENT"},
      1000
    ]
  }
}
```

## Expected output

```json
2000
```
