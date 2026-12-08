# Zip arrays by position

[TypeSpec source](query.tsp)

Pair each SKU with the quantity at the same position. Zipping changes two columns into rows and produces one array.

## Input

```json
[
  ["A123", "B456"],
  [4, 12]
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Zip arrays by position"},
  "requires": {
    "transforms": {
      "zip": {
        "value": {
          "type": "array",
          "items": {"type": "array", "items": true}
        },
        "params": {
          "unequalLength": {
            "enum": ["null-pad"]
          }
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "zip",
      "value": {"$field": "$$ROOT"},
      "params": {"unequalLength": "null-pad"}
    }
  }
}
```

## Expected output

```json
[
  ["A123", 4],
  ["B456", 12]
]
```

## jq reference

`transpose`

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

The [header fixture](../../../object/object/zip-headers-with-values/README.md) shows how to turn pairs into object properties. The [short-row fixture](../../../object/object/zip-headers-with-short-row/README.md) shows how null padding can handle unequal lengths. [jq transpose documentation](https://jqlang.org/manual/#transpose)
