# Trim and normalize case

[TypeSpec source](query.tsp)

Compose two registered transforms to make an imported warehouse key safe to compare with stored keys. Trimming runs first, and its result is passed to `lowercase`.

## Input

```json
"  East-01  "
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Trim and normalize case"},
  "requires": {
    "transforms": {
      "lowercase": {
        "value": {"type": "string"}
      },
      "trim": {
        "value": {"type": "string"}
      }
    }
  },
  "query": {
    "$transform": {
      "name": "lowercase",
      "value": {
        "$transform": {
          "name": "trim",
          "value": {"$field": "$$CURRENT"}
        }
      }
    }
  }
}
```

## Expected output

```json
"east-01"
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
