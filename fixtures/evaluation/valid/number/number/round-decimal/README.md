# Round a number

[TypeSpec source](query.tsp)

Round to one decimal place using the draft half-up rule.

## Input

```json
12.75
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Round a number"},
  "query": {
    "$round": {
      "value": {"$field": "$$ROOT"},
      "places": 1
    }
  }
}
```

## Expected output

```json
12.8
```
