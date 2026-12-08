# Missing and blank values

[TypeSpec source](query.tsp)

Object mappings omit missing properties and preserve explicit JSON values. An empty string exists. A missing list item becomes null. A conditional without a selected branch omits its property, while an explicit null branch writes null.

## Input

```json
{
  "null": null,
  "emptyText": "",
  "emptyList": [],
  "items": [
    {},
    {"value": ""}
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Missing and blank values"},
  "query": {
    "missing": {"$field": "missing"},
    "null": {"$field": "null"},
    "emptyText": {"$field": "emptyText"},
    "emptyList": {"$field": "emptyList"},
    "nested": {
      "missing": {"$field": "missing"}
    },
    "list": [
      {"$field": "missing"},
      {"$field": "emptyText"}
    ],
    "mapped": {
      "$each": {
        "items": {"$field": "items"},
        "map": {"$field": "value"}
      }
    },
    "exists": {
      "$exists": {"$field": "emptyText"}
    },
    "noAlternative": {
      "$when": {"condition": false, "then": true}
    },
    "nullAlternative": {
      "$when": {"condition": false, "then": true, "else": null}
    }
  }
}
```

## Expected output

```json
{
  "null": null,
  "emptyText": "",
  "emptyList": [],
  "nested": {},
  "list": [null, ""],
  "mapped": [null, ""],
  "exists": true,
  "nullAlternative": null
}
```
