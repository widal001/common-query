# Match paths with a glob

[TypeSpec source](query.tsp)

An application registers `glob-match` to select CSV files directly under `inbound/`. In this example, `*` matches text within one path segment and does not cross a slash. The transform receives path strings as data and does not enumerate the filesystem.

## Input

```json
{
  "topLevelCsv": "inbound/order.csv",
  "nestedCsv": "inbound/archive/order.csv",
  "topLevelJson": "inbound/order.json"
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Match paths with a glob"},
  "requires": {
    "transforms": {
      "glob-match": {
        "value": {"type": "string"},
        "params": {
          "pattern": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "topLevelCsv": {
      "$transform": {
        "name": "glob-match",
        "value": {"$field": "topLevelCsv"},
        "params": {"pattern": "inbound/*.csv"}
      }
    },
    "nestedCsv": {
      "$transform": {
        "name": "glob-match",
        "value": {"$field": "nestedCsv"},
        "params": {"pattern": "inbound/*.csv"}
      }
    },
    "topLevelJson": {
      "$transform": {
        "name": "glob-match",
        "value": {"$field": "topLevelJson"},
        "params": {"pattern": "inbound/*.csv"}
      }
    }
  }
}
```

## Expected output

```json
{
  "topLevelCsv": true,
  "nestedCsv": false,
  "topLevelJson": false
}
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
