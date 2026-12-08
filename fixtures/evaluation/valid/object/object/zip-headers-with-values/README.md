# Zip headers and values into an object

[TypeSpec source](query.tsp)

Turn already-decoded headers and row values into named fields.

## Input

```json
{
  "headers": ["sku", "quantity"],
  "values": ["A123", 4]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Zip headers and values into an object"
  },
  "requires": {
    "transforms": {
      "zip-to-object": {
        "value": {
          "type": "object",
          "properties": {
            "headers": {
              "type": "array",
              "items": {"type": "string"}
            },
            "values": {"type": "array", "items": true}
          },
          "required": ["headers", "values"]
        },
        "params": {
          "unequalLength": {
            "enum": ["error", "null-pad"]
          }
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "zip-to-object",
      "value": {"$field": "$$ROOT"},
      "params": {"unequalLength": "error"}
    }
  }
}
```

## Expected output

```json
{"sku": "A123", "quantity": 4}
```

## jq reference

```jq
[.headers, .values] | transpose | map({key: .[0], value: .[1]}) | from_entries
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

Zipping pairs items at the same position. This example zips the two arrays and uses each pair as a key and value. See the [short-row case](../zip-headers-with-short-row/README.md) for unequal lengths. This operates on JSON values after decoding.
