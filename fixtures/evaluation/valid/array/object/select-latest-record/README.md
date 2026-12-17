# Select a whole record by its maximum field

[TypeSpec source](query.tsp)

Return the latest shipment record by its UTC timestamp, including its ID.

## Input

```json
[
  {"id": "S1", "shippedAt": "2025-01-01T10:00:00Z"},
  {"id": "S2", "shippedAt": "2025-01-01T12:00:00Z"}
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Select a whole record by its maximum field"
  },
  "requires": {
    "features": [
      "sort"
    ],
    "transforms": {
      "last": {
        "value": {
          "type": "array",
          "items": true
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "last",
      "value": {
        "$sort": {
          "items": {
            "$get": "$$INPUT"
          },
          "by": [
            {
              "value": {
                "$get": "shippedAt"
              }
            }
          ]
        }
      }
    }
  }
}
```

## Expected output

```json
{"id": "S2", "shippedAt": "2025-01-01T12:00:00Z"}
```

## jq reference

```jq
max_by(.shippedAt)
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

The timestamps have the same UTC representation and can be ordered as strings here. Equal timestamps and an empty collection need separate policy decisions.
