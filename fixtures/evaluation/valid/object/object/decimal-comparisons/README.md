# Decimal comparisons

[TypeSpec source](query.tsp)

Explicit decimal interpretation compares numeric values exactly while ordinary string equality preserves identifiers.

## Input

```json
{
  "amount": "100.00",
  "code": "02134",
  "large": "9007199254740993"
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Decimal comparisons"
  },
  "query": {
    "positive": {
      "$is": {
        "left": {
          "$get": "amount"
        },
        "operator": "gt",
        "right": 0,
        "as": "decimal"
      }
    },
    "equal": {
      "$is": {
        "left": {
          "$get": "amount"
        },
        "operator": "eq",
        "right": "100.0",
        "as": "decimal"
      }
    },
    "member": {
      "$is": {
        "left": {
          "$get": "amount"
        },
        "operator": "in",
        "right": [
          "100.0",
          200
        ],
        "as": "decimal"
      }
    },
    "exact": {
      "$is": {
        "left": {
          "$get": "large"
        },
        "operator": "gt",
        "right": "9007199254740992",
        "as": "decimal"
      }
    },
    "codeMatches": {
      "$is": {
        "left": {
          "$get": "code"
        },
        "operator": "eq",
        "right": "2134"
      }
    }
  },
  "requires": { "features": ["typed-comparisons"] }
}
```

## Expected output

```json
{
  "positive": true,
  "equal": true,
  "member": true,
  "exact": true,
  "codeMatches": false
}
```

