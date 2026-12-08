# Zip headers with a short row

[TypeSpec source](query.tsp)

Turn a row with a missing quantity into a record. This fixture shows the padding option, which writes null for the missing cell.

## Input

```json
{
  "headers": ["sku", "quantity"],
  "values": ["A123"]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Zip headers with a short row"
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
      "params": {"unequalLength": "null-pad"}
    }
  }
}
```

## Expected output

```json
{"sku": "A123", "quantity": null}
```

## jq reference

```jq
[.headers, .values] | transpose | map({key: .[0], value: .[1]}) | from_entries
```

This fixture selects null padding. Other applications may choose to omit unpaired keys or reject a short row.

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
