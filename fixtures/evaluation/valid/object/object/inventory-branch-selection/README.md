# Inventory branch selection

[TypeSpec source](query.tsp)

Only the selected conditional branch is evaluated. The skipped branches would fail because `invalidItems` is a Boolean. A blank condition and a false condition without an alternative both omit their output fields.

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
      "$when": {
        "condition": true,
        "then": {
          "$const": ["A", "B"]
        },
        "else": {
          "$each": {"items": {"$field": "invalidItems"}}
        }
      }
    },
    "omitted": {
      "$when": {"condition": false, "then": "A"}
    },
    "blank": {
      "$when": {
        "condition": {"$field": "missing"},
        "then": "A",
        "else": "B"
      }
    },
    "fallback": {
      "$when": {
        "condition": false,
        "then": {
          "$each": {"items": {"$field": "invalidItems"}}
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
  "fallback": "B"
}
```
