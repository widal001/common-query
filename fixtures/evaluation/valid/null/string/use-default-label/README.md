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
    "$if": {
      "condition": {
        "$is": {
          "left": {
            "$get": "$$CURRENT"
          },
          "operator": "eq",
          "right": null
        }
      },
      "then": "Untitled",
      "else": {
        "$get": "$$CURRENT"
      }
    }
  }
}
```

## Expected output

```json
"Untitled"
```
