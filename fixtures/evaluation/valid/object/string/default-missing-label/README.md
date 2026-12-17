# Provide a fallback for an absent field

[TypeSpec source](query.tsp)

Read the label when present and nonblank. Use a fallback string otherwise.

## Input

```json
{"sku": "A123"}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Provide a fallback for an absent field"
  },
  "query": {
    "$if": {
      "condition": {
        "$exists": {"$get": "label"}
      },
      "then": {"$get": "label"},
      "else": "Untitled"
    }
  }
}
```

## Expected output

```json
"Untitled"
```
