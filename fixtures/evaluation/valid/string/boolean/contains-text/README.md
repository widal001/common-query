# Check whether a string contains text

[TypeSpec source](query.tsp)

An application registers `contains-text` for a case-sensitive literal substring check. Prefix matching, glob matching, and regular expressions can use separate names when their rules differ.

## Input

```json
"SKU-A123"
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Check whether a string contains text"
  },
  "requires": {
    "transforms": {
      "contains-text": {
        "value": {"type": "string"},
        "params": {
          "text": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "contains-text",
      "value": {"$field": "$$CURRENT"},
      "params": {"text": "A123"}
    }
  }
}
```

## Expected output

```json
true
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
