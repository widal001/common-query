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
      "$is": {
        "left": {
          "$get": "quantity"
        },
        "operator": "lt",
        "right": 11
      }
    },
    "lessThanEqualThreshold": {
      "$is": {
        "left": {
          "$get": "quantity"
        },
        "operator": "lt",
        "right": 10
      }
    },
    "atMostEqualThreshold": {
      "$is": {
        "left": {
          "$get": "quantity"
        },
        "operator": "lte",
        "right": 10
      }
    },
    "atMostLowerThreshold": {
      "$is": {
        "left": {
          "$get": "quantity"
        },
        "operator": "lte",
        "right": 9
      }
    },
    "greaterThanLowerThreshold": {
      "$is": {
        "left": {
          "$get": "quantity"
        },
        "operator": "gt",
        "right": 9
      }
    },
    "greaterThanEqualThreshold": {
      "$is": {
        "left": {
          "$get": "quantity"
        },
        "operator": "gt",
        "right": 10
      }
    },
    "atLeastEqualThreshold": {
      "$is": {
        "left": {
          "$get": "quantity"
        },
        "operator": "gte",
        "right": 10
      }
    },
    "atLeastHigherThreshold": {
      "$is": {
        "left": {
          "$get": "quantity"
        },
        "operator": "gte",
        "right": 11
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
