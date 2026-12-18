# Inventory branch selection

[TypeSpec source](query.tsp)

Only the selected conditional branch is evaluated. The skipped branches would fail because `invalidItems` is a Boolean. A missing condition selects the alternative. A false condition without an alternative omits the output field.

## Input

```json
{"invalidItems": true}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Inventory branch selection"
  },
  "query": {
    "selected": {
      "$if": {
        "condition": true,
        "then": {
          "$literal": ["A", "B"]
        },
        "else": {
          "$each": {"items": {"$get": "invalidItems"}}
        }
      }
    },
    "omitted": {
      "$if": {"condition": false, "then": "A"}
    },
    "blank": {
      "$if": {
        "condition": {"$get": "missing"},
        "then": "A",
        "else": "B"
      }
    },
    "fallback": {
      "$if": {
        "condition": false,
        "then": {
          "$each": {"items": {"$get": "invalidItems"}}
        },
        "else": "B"
      }
    }
  }
}
```

## Expected output

```json
{
  "selected": ["A", "B"],
  "blank": "B",
  "fallback": "B"
}
```
