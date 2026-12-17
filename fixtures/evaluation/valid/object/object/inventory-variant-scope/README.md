# Inventory variant scope

[TypeSpec source](query.tsp)

Each variant reads its own label. A missing item label becomes a null in place, with no fallback to the outer record. A direct reference preserves the original list.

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
  "metadata": {
    "title": "Inventory variant scope"
  },
  "query": {
    "labels": {
      "$each": {
        "items": {
          "$get": "variants"
        },
        "return": {
          "$get": "label"
        }
      }
    },
    "originalVariants": {
      "$get": "variants"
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
