# Reformat a UTC timestamp

[TypeSpec source](query.tsp)

Turn an ISO 8601 event timestamp into a short UTC label for a report.

## Input

```json
"2025-01-01T12:00:00Z"
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Reformat a UTC timestamp"
  },
  "requires": {
    "transforms": {
      "format-utc-timestamp": {
        "value": {"type": "string"},
        "params": {
          "pattern": {"type": "string"},
          "locale": {
            "enum": ["en"]
          }
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "format-utc-timestamp",
      "value": {"$field": "$$ROOT"},
      "params": {"pattern": "MMM dd, yyyy HH:mm 'UTC'", "locale": "en"}
    }
  }
}
```

## Expected output

```json
"Jan 01, 2025 12:00 UTC"
```

## jq reference

```jq
fromdateiso8601 | strftime("%b %d, %Y %H:%M UTC")
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

The expected label uses English month names and UTC. This makes it possible to discuss whether a formatting contract needs an explicit locale as well as a time zone.
