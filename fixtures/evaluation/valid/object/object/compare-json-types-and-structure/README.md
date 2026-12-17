# Compare JSON types and structures

[TypeSpec source](query.tsp)

Check whether a numeric supplier ID differs from its text spelling and whether two records match after their keys are reordered.

## Input

```json
{
  "numericId": 1,
  "textId": "1",
  "before": {"sku": "A123", "onHand": 4},
  "after": {"onHand": 4, "sku": "A123"}
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Compare JSON types and structures"
  },
  "query": {
    "sameId": {
      "$is": {
        "left": {
          "$get": "numericId"
        },
        "operator": "eq",
        "right": {
          "$get": "textId"
        }
      }
    },
    "sameRecord": {
      "$is": {
        "left": {
          "$get": "before"
        },
        "operator": "eq",
        "right": {
          "$get": "after"
        }
      }
    }
  }
}
```

## Expected output

```json
{"sameId": false, "sameRecord": true}
```

## jq reference

```jq
{sameId: (.numericId == .textId), sameRecord: (.before == .after)}
```

This draft uses strict type equality and ignores the order of object keys.
