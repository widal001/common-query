# Split a string into values

[TypeSpec source](query.tsp)

An application registers `split-literal` to return the parts of an already-decoded string. The separator here is a literal pipe. It has no regular-expression meaning.

## Input

```json
"east|west"
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Split a string into values"
  },
  "requires": {
    "transforms": {
      "split-literal": {
        "value": {"type": "string"},
        "params": {
          "separator": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "split-literal",
      "value": {"$field": "$$CURRENT"},
      "params": {"separator": "|"}
    }
  }
}
```

## Expected output

```json
["east", "west"]
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
