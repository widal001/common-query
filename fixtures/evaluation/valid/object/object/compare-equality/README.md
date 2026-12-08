# Compare equality and inequality

[TypeSpec source](query.tsp)

Check whether an order status matches or differs from a known status.

## Input

```json
{"status": "shipped"}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Compare equality and inequality"
  },
  "query": {
    "isShipped": {
      "$compare": {
        "value": {"$field": "status"},
        "op": "=",
        "to": "shipped"
      }
    },
    "isPending": {
      "$compare": {
        "value": {"$field": "status"},
        "op": "=",
        "to": "pending"
      }
    },
    "isNotPending": {
      "$compare": {
        "value": {"$field": "status"},
        "op": "!=",
        "to": "pending"
      }
    },
    "isNotShipped": {
      "$compare": {
        "value": {"$field": "status"},
        "op": "!=",
        "to": "shipped"
      }
    }
  }
}
```

## Expected output

```json
{
  "isShipped": true,
  "isPending": false,
  "isNotPending": true,
  "isNotShipped": false
}
```
