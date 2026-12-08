# Parse a numeric string

[TypeSpec source](query.tsp)

Convert an already-decoded string to a JSON number. An explicit conversion avoids silently changing identifiers that contain leading zeroes.

## Input

```json
"42"
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Parse a numeric string"},
  "requires": {
    "transforms": {
      "parse-number": {
        "value": {"type": "string"}
      }
    }
  },
  "query": {
    "$transform": {
      "name": "parse-number",
      "value": {"$field": "$$ROOT"}
    }
  }
}
```

## Expected output

```json
42
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
