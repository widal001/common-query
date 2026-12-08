# Format an epoch timestamp as a UTC date

[TypeSpec source](query.tsp)

Show an event's UTC calendar date in a daily report.

## Input

```json
1735732800
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Format an epoch timestamp as a UTC date"
  },
  "requires": {
    "transforms": {
      "format-utc-date": {
        "value": {"type": "integer"},
        "params": {
          "pattern": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "format-utc-date",
      "value": {"$field": "$$ROOT"},
      "params": {"pattern": "yyyy-MM-dd"}
    }
  }
}
```

## Expected output

```json
"2025-01-01"
```

## jq reference

```jq
strftime("%Y-%m-%d")
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

The input is seconds since the Unix epoch. The fixture fixes UTC and the output pattern so the result is independent of the local machine.
