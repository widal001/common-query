# Replace a field and keep the rest

[TypeSpec source](query.tsp)

Update a shipment's status while retaining its ID, carrier, and other metadata.

## Input

```json
{
  "id": "S1",
  "shipment": {"status": "pending", "carrier": "Ground"},
  "metadata": {"batch": 1}
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Replace a field and keep the rest"
  },
  "requires": {
    "transforms": {
      "set-path": {
        "value": {"type": "object"},
        "params": {
          "path": {
            "type": "array",
            "items": {
              "anyOf": [
                {"type": "string"},
                {"type": "integer"}
              ]
            }
          },
          "replacement": true
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "set-path",
      "value": {"$field": "$$ROOT"},
      "params": {
        "path": ["shipment", "status"],
        "replacement": "ready"
      }
    }
  }
}
```

## Expected output

```json
{
  "id": "S1",
  "shipment": {"status": "ready", "carrier": "Ground"},
  "metadata": {"batch": 1}
}
```

## jq reference

```jq
setpath(["shipment", "status"]; "ready")
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

This case replaces an existing field. Creating a missing path and handling a non-object parent need separate decisions.
