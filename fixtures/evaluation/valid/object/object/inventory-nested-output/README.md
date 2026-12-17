# Inventory nested output

[TypeSpec source](query.tsp)

Dotted paths read nested fields. Expressions inside a list evaluate in order. A constant object preserves its operator-looking key as data, and a missing bin omits only its output property.

## Input

```json
{
  "product": {"sku": "B456", "quantity": 12}
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Inventory nested output"
  },
  "query": {
    "item": {
      "code": {
        "$get": "product.sku"
      },
      "bin": {
        "$get": "product.bin"
      }
    },
    "summary": [
      {
        "$get": "product.sku"
      },
      {
        "$get": "product.quantity"
      }
    ],
    "metadata": {
      "$literal": {
        "$field": "literal",
        "origin": "warehouse"
      }
    }
  }
}
```

## Expected output

```json
{
  "item": {"code": "B456"},
  "summary": ["B456", 12],
  "metadata": {"$get": "literal", "origin": "warehouse"}
}
```
