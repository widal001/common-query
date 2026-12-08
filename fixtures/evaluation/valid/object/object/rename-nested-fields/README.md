# Rename nested fields

[TypeSpec source](query.tsp)

Rename a field at its existing nesting level and copy the other field explicitly.

## Input

```json
{
  "shipping": {"postal_code": "02108", "city": "Boston"}
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Rename nested fields"},
  "query": {
    "shipping": {
      "zip": {"$field": "shipping.postal_code"},
      "city": {"$field": "shipping.city"}
    }
  }
}
```

## Expected output

```json
{
  "shipping": {"zip": "02108", "city": "Boston"}
}
```
