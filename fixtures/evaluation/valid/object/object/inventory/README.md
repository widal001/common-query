# Inventory field selection

[TypeSpec source](query.tsp)

The query renames a field, keeps an explicitly empty location, and reads a label from each item in a list. Labels stay in input order.

The TypeSpec compiler test emits this query and compares it with the saved query's expression.

## Input

```json
{
  "sku": "A123",
  "bin": "",
  "variants": [
    {"label": "Small"},
    {"label": "Large"}
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Inventory field selection",
    "version": "2.0.0"
  },
  "query": {
    "code": {
      "$get": "sku"
    },
    "location": {
      "$if": {
        "condition": {
          "$exists": {
            "$get": "bin"
          }
        },
        "then": {
          "$get": "bin"
        }
      }
    },
    "labels": {
      "$each": {
        "items": {
          "$get": "variants"
        },
        "return": {
          "$get": "label"
        }
      }
    }
  }
}
```

## Expected output

```json
{
  "code": "A123",
  "location": "",
  "labels": ["Small", "Large"]
}
```
