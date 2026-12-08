# Format a number as text

[TypeSpec source](query.tsp)

Produce display text with two digits after the decimal point. The result intentionally preserves the trailing zero.

## Input

```json
12.5
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Format a number as text"},
  "requires": {
    "transforms": {
      "format-decimal": {
        "value": {"type": "number"},
        "params": {
          "places": {"type": "integer", "minimum": 0}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "format-decimal",
      "value": {"$field": "$$ROOT"},
      "params": {"places": 2}
    }
  }
}
```

## Expected output

```json
"12.50"
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
