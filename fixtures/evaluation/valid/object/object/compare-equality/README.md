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
      "$is": {
        "left": {
          "$get": "status"
        },
        "operator": "eq",
        "right": "shipped"
      }
    },
    "isPending": {
      "$is": {
        "left": {
          "$get": "status"
        },
        "operator": "eq",
        "right": "pending"
      }
    },
    "isNotPending": {
      "$not": {
        "$is": {
          "left": {
            "$get": "status"
          },
          "operator": "eq",
          "right": "pending"
        }
      }
    },
    "isNotShipped": {
      "$not": {
        "$is": {
          "left": {
            "$get": "status"
          },
          "operator": "eq",
          "right": "shipped"
        }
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
