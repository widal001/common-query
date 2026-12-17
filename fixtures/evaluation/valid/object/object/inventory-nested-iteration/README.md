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
        "items": {
          "$get": "warehouses"
        },
        "return": {
          "name": {
            "$get": "name"
          },
          "codes": {
            "$each": {
              "items": {
                "$get": "items"
              },
              "return": {
                "$if": {
                  "condition": {
                    "$exists": {
                      "$get": "sku"
                    }
                  },
                  "then": {
                    "$get": "sku"
                  },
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
