# Deduplicate values

[TypeSpec source](query.tsp)

Keep the first occurrence of each string and preserve its position relative to the other surviving values.

## Input

```json
["east", "west", "east"]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Deduplicate values"},
  "requires": {
    "transforms": {
      "unique-stable": {
        "value": {"type": "array", "items": true}
      }
    }
  },
  "query": {
    "$transform": {
      "name": "unique-stable",
      "value": {"$field": "$$ROOT"}
    }
  }
}
```

## Expected output

```json
["east", "west"]
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
