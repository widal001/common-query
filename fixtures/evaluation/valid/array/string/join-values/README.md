# Join values into a string

[TypeSpec source](query.tsp)

Join strings using a separator. The core has no join operator. A named transform could supply it.

## Input

```json
["east", "west"]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Join values into a string"
  },
  "requires": {
    "transforms": {
      "join": {
        "value": {
          "type": "array",
          "items": {"type": "string"}
        },
        "params": {
          "separator": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "join",
      "value": {"$field": "$$ROOT"},
      "params": {"separator": ", "}
    }
  }
}
```

## Expected output

```json
"east, west"
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
