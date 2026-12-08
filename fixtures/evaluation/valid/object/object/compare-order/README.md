# Compare numeric order and thresholds

[TypeSpec source](query.tsp)

Check a stock count against lower, equal, and higher thresholds. The equal cases distinguish strict and inclusive comparisons.

## Input

```json
{"quantity": 10}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Compare numeric order and thresholds"
  },
  "query": {
    "lessThanHigherThreshold": {
      "$compare": {
        "value": {"$field": "quantity"},
        "op": "<",
        "to": 11
      }
    },
    "lessThanEqualThreshold": {
      "$compare": {
        "value": {"$field": "quantity"},
        "op": "<",
        "to": 10
      }
    },
    "atMostEqualThreshold": {
      "$compare": {
        "value": {"$field": "quantity"},
        "op": "<=",
        "to": 10
      }
    },
    "atMostLowerThreshold": {
      "$compare": {
        "value": {"$field": "quantity"},
        "op": "<=",
        "to": 9
      }
    },
    "greaterThanLowerThreshold": {
      "$compare": {
        "value": {"$field": "quantity"},
        "op": ">",
        "to": 9
      }
    },
    "greaterThanEqualThreshold": {
      "$compare": {
        "value": {"$field": "quantity"},
        "op": ">",
        "to": 10
      }
    },
    "atLeastEqualThreshold": {
      "$compare": {
        "value": {"$field": "quantity"},
        "op": ">=",
        "to": 10
      }
    },
    "atLeastHigherThreshold": {
      "$compare": {
        "value": {"$field": "quantity"},
        "op": ">=",
        "to": 11
      }
    }
  }
}
```

## Expected output

```json
{
  "lessThanHigherThreshold": true,
  "lessThanEqualThreshold": false,
  "atMostEqualThreshold": true,
  "atMostLowerThreshold": false,
  "greaterThanLowerThreshold": true,
  "greaterThanEqualThreshold": false,
  "atLeastEqualThreshold": true,
  "atLeastHigherThreshold": false
}
```
