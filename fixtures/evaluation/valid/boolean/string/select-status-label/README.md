# Select status label

[TypeSpec source](query.tsp)

Select a label based on the decoded scalar input.

## Input

```json
false
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Select status label"},
  "query": {
    "$if": {
      "condition": {"$get": "$$CURRENT"},
      "then": "active",
      "else": "inactive"
    }
  }
}
```

## Expected output

```json
"inactive"
```
