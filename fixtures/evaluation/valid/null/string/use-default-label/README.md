# Use a default label for null

[TypeSpec source](query.tsp)

Compare the input with null explicitly to choose a fallback label.

## Input

```json
null
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Use a default label for null"
  },
  "query": {
    "$when": {
      "condition": {
        "$compare": {
          "value": {"$field": "$$CURRENT"},
          "op": "=",
          "to": null
        }
      },
      "then": "Untitled",
      "else": {"$field": "$$CURRENT"}
    }
  }
}
```

## Expected output

```json
"Untitled"
```
