# Inventory variant scope

[TypeSpec source](query.tsp)

Each variant reads its own label. A missing item label becomes a null in place, with no fallback to the outer record. Each without a map returns its source list.

## Input

```json
{
  "label": "Outer label",
  "variants": [
    {"label": "Small"},
    {"sku": "M"},
    {"label": "Large"}
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Inventory variant scope"},
  "query": {
    "labels": {
      "$each": {
        "items": {"$field": "variants"},
        "map": {"$field": "label"}
      }
    },
    "originalVariants": {
      "$each": {
        "items": {"$field": "variants"}
      }
    }
  }
}
```

## Expected output

```json
{
  "labels": ["Small", null, "Large"],
  "originalVariants": [
    {"label": "Small"},
    {"sku": "M"},
    {"label": "Large"}
  ]
}
```
