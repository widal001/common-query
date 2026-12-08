# Invert a Boolean flag

[TypeSpec source](query.tsp)

Invert the current Boolean value.

## Input

```json
true
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Invert a Boolean flag"},
  "query": {
    "$not": {"$field": "$$CURRENT"}
  }
}
```

## Expected output

```json
false
```
