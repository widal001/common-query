# Inventory nested iteration

[TypeSpec source](query.tsp)

Nested iteration evaluates the list in its enclosing scope and its body in the new item scope. The output model maps each warehouse and uses a conditional for each item code. Mapping an empty list preserves the empty array.

## Input

```json
{
  "warehouses": [
    {
      "name": "North",
      "items": [
        {"sku": "A"},
        {}
      ]
    },
    {
      "name": "South",
      "items": []
    }
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Inventory nested iteration"
  },
  "query": {
    "bins": {
      "$each": {
        "items": {"$field": "warehouses"},
        "map": {
          "name": {"$field": "name"},
          "codes": {
            "$each": {
              "items": {"$field": "items"},
              "map": {
                "$when": {
                  "condition": {
                    "$exists": {"$field": "sku"}
                  },
                  "then": {"$field": "sku"},
                  "else": "unassigned"
                }
              }
            }
          }
        }
      }
    }
  }
}
```

## Expected output

```json
{
  "bins": [
    {
      "name": "North",
      "codes": ["A", "unassigned"]
    },
    {
      "name": "South",
      "codes": []
    }
  ]
}
```
