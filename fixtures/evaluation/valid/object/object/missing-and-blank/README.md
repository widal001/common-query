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
  "metadata": {
    "title": "Missing and blank values"
  },
  "query": {
    "missing": {
      "$get": "missing"
    },
    "null": {
      "$get": "null"
    },
    "emptyText": {
      "$get": "emptyText"
    },
    "emptyList": {
      "$get": "emptyList"
    },
    "nested": {
      "missing": {
        "$get": "missing"
      }
    },
    "list": [
      {
        "$get": "missing"
      },
      {
        "$get": "emptyText"
      }
    ],
    "mapped": {
      "$each": {
        "items": {
          "$get": "items"
        },
        "return": {
          "$get": "value"
        }
      }
    },
    "exists": {
      "$exists": {
        "$get": "emptyText"
      }
    },
    "noAlternative": {
      "$if": {
        "condition": false,
        "then": true
      }
    },
    "nullAlternative": {
      "$if": {
        "condition": false,
        "then": true,
        "else": null
      }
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
