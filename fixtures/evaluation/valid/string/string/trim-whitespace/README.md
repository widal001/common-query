# Trim whitespace

[TypeSpec source](query.tsp)

An application registers `trim` to remove leading and trailing whitespace from a decoded string.

## Input

```json
"  A123  "
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Trim whitespace"},
  "requires": {
    "transforms": {
      "trim": {
        "value": {"type": "string"}
      }
    }
  },
  "query": {
    "$transform": {
      "name": "trim",
      "value": {"$field": "$$CURRENT"}
    }
  }
}
```

## Expected output

```json
"A123"
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
