# Convert text to upper and lower case

[TypeSpec source](query.tsp)

An application registers `uppercase` and `lowercase`. The query builds an uppercase warehouse code and a lowercase lookup key from the same input. This fixture uses ASCII to avoid assuming locale-specific behavior.

## Input

```json
"East-01"
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Convert text to upper and lower case"
  },
  "requires": {
    "transforms": {
      "lowercase": {
        "value": {"type": "string"}
      },
      "uppercase": {
        "value": {"type": "string"}
      }
    }
  },
  "query": {
    "displayCode": {
      "$transform": {
        "name": "uppercase",
        "value": {"$field": "$$CURRENT"}
      }
    },
    "lookupKey": {
      "$transform": {
        "name": "lowercase",
        "value": {"$field": "$$CURRENT"}
      }
    }
  }
}
```

## Expected output

```json
{"displayCode": "EAST-01", "lookupKey": "east-01"}
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
