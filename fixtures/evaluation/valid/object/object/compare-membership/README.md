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
      "$is": {
        "left": {
          "$get": "region"
        },
        "operator": "in",
        "right": {
          "$get": "allowedRegions"
        }
      }
    },
    "centralAllowed": {
      "$is": {
        "left": "central",
        "operator": "in",
        "right": {
          "$get": "allowedRegions"
        }
      }
    },
    "listContainsEast": {
      "$is": {
        "left": "east",
        "operator": "in",
        "right": {
          "$get": "allowedRegions"
        }
      }
    },
    "listContainsCentral": {
      "$is": {
        "left": "central",
        "operator": "in",
        "right": {
          "$get": "allowedRegions"
        }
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
