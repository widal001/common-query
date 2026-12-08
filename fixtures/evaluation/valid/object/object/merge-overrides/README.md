# Merge defaults and overrides

[TypeSpec source](query.tsp)

Combine two settings objects. An override wins on the same key, even when its value is null. The fixture leaves open whether this should be a shallow merge or part of a broader object update pattern.

## Input

```json
{
  "defaults": {"region": "east", "retries": 3},
  "overrides": {"region": null, "timeout": 10}
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Merge defaults and overrides"
  },
  "requires": {
    "transforms": {
      "merge-objects": {
        "value": {
          "type": "array",
          "items": {"type": "object"}
        },
        "params": {
          "precedence": {
            "enum": ["last"]
          }
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "merge-objects",
      "value": [
        {"$field": "defaults"},
        {"$field": "overrides"}
      ],
      "params": {"precedence": "last"}
    }
  }
}
```

## Expected output

```json
{
  "region": null,
  "retries": 3,
  "timeout": 10
}
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
