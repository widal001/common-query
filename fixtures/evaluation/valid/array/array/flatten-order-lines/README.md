# Flatten order lines

[TypeSpec source](query.tsp)

Combine the lines from several orders into one array. Mapping can produce one array per order. A flattening operation still needs a grammar decision.

## Input

```json
[
  {
    "lines": [
      {"sku": "A123"},
      {"sku": "B456"}
    ]
  },
  {
    "lines": [
      {"sku": "C789"}
    ]
  }
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Flatten order lines"
  },
  "requires": {
    "transforms": {
      "flatten-one": {
        "value": {
          "type": "array",
          "items": {
            "type": "array",
            "items": true
          }
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "flatten-one",
      "value": {
        "$each": {
          "items": {
            "$get": "$$INPUT"
          },
          "return": {
            "$get": "lines"
          }
        }
      }
    }
  }
}
```

## Expected output

```json
[
  {"sku": "A123"},
  {"sku": "B456"},
  {"sku": "C789"}
]
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
