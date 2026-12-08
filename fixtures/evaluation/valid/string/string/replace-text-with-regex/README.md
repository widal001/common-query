# Replace text matched by a regular expression

[TypeSpec source](query.tsp)

An application registers `regex-replace` to normalize an imported SKU. This transform replaces every match when `all` is true.

## Input

```json
"SKU A 123"
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Replace text matched by a regular expression"
  },
  "requires": {
    "transforms": {
      "regex-replace": {
        "value": {"type": "string"},
        "params": {
          "pattern": {"type": "string"},
          "replacement": {"type": "string"},
          "all": {"type": "boolean"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "regex-replace",
      "value": {"$field": "$$CURRENT"},
      "params": {"pattern": " +", "replacement": "-", "all": true}
    }
  }
}
```

## Expected output

```json
"SKU-A-123"
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
