# Recover from an invalid numeric value

[TypeSpec source](query.tsp)

Parse quantity strings and flag an invalid value without losing its position or interrupting the batch.

## Input

```json
["42", "unknown", "0"]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Recover from an invalid numeric value"
  },
  "requires": {
    "transforms": {
      "parse-number-or-diagnostic": {
        "value": {
          "type": "string"
        }
      }
    }
  },
  "query": {
    "$each": {
      "items": {
        "$get": "$$INPUT"
      },
      "return": {
        "$transform": {
          "name": "parse-number-or-diagnostic",
          "value": {
            "$get": "$$CURRENT"
          }
        }
      }
    }
  }
}
```

## Expected output

```json
[
  {"quantity": 42},
  {"invalid": "unknown"},
  {"quantity": 0}
]
```

## jq reference

```jq
map(. as $raw | try {quantity: tonumber} catch {invalid: $raw})
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

The result illustrates one recovery policy. We still need to decide whether a caller can recover from an expression error inside the query or must handle it outside the runtime.
