# Check membership in either direction

[TypeSpec source](query.tsp)

Check whether a shipping region is in a list and whether the list contains a given region.

## Input

```json
{
  "region": "east",
  "allowedRegions": ["east", "west"]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Check membership in either direction"
  },
  "query": {
    "regionAllowed": {
      "$compare": {
        "value": {"$field": "region"},
        "op": "in",
        "to": {"$field": "allowedRegions"}
      }
    },
    "centralAllowed": {
      "$compare": {
        "value": "central",
        "op": "in",
        "to": {"$field": "allowedRegions"}
      }
    },
    "listContainsEast": {
      "$compare": {
        "value": {"$field": "allowedRegions"},
        "op": "contains",
        "to": "east"
      }
    },
    "listContainsCentral": {
      "$compare": {
        "value": {"$field": "allowedRegions"},
        "op": "contains",
        "to": "central"
      }
    }
  }
}
```

## Expected output

```json
{
  "regionAllowed": true,
  "centralAllowed": false,
  "listContainsEast": true,
  "listContainsCentral": false
}
```
