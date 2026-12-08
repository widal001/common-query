# Validate text with a regular expression

[TypeSpec source](query.tsp)

An application registers `regex-match` to test a SKU against an anchored pattern. A good SKU matches, and a string that only contains a valid SKU does not. The fixture uses anchors and ASCII character classes without relying on one language's regex extensions.

## Input

```json
{"sku": "SKU-A123", "embedded": "draft SKU-A123"}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Validate text with a regular expression"
  },
  "requires": {
    "transforms": {
      "regex-match": {
        "value": {"type": "string"},
        "params": {
          "pattern": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "sku": {
      "$transform": {
        "name": "regex-match",
        "value": {"$field": "sku"},
        "params": {"pattern": "^SKU-[A-Z][0-9]{3}$"}
      }
    },
    "embedded": {
      "$transform": {
        "name": "regex-match",
        "value": {"$field": "embedded"},
        "params": {"pattern": "^SKU-[A-Z][0-9]{3}$"}
      }
    }
  }
}
```

## Expected output

```json
{"sku": true, "embedded": false}
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
