# Convert a UTC timestamp to epoch seconds

[TypeSpec source](query.tsp)

Convert an ISO 8601 UTC timestamp to seconds since the Unix epoch for an event export.

## Input

```json
"2025-01-01T12:00:00Z"
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Convert a UTC timestamp to epoch seconds"
  },
  "requires": {
    "transforms": {
      "parse-utc-timestamp": {
        "value": {"type": "string"}
      }
    }
  },
  "query": {
    "$transform": {
      "name": "parse-utc-timestamp",
      "value": {"$field": "$$ROOT"}
    }
  }
}
```

## Expected output

```json
1735732800
```

## jq reference

```jq
fromdateiso8601
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

The timestamp is already a decoded JSON string. This example uses UTC and whole seconds to make the output deterministic.
