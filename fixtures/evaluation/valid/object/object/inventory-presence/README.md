# Inventory presence

[TypeSpec source](query.tsp)

Check presence for missing, null, empty, zero, and false values. Only the absent field returns false.

## Input

```json
{
  "nullValue": null,
  "emptyText": "",
  "emptyList": [],
  "zero": 0,
  "unavailable": false,
  "emptyObject": {}
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Inventory presence"},
  "query": {
    "missing": {
      "$exists": {"$field": "missing"}
    },
    "nullValue": {
      "$exists": {"$field": "nullValue"}
    },
    "emptyText": {
      "$exists": {"$field": "emptyText"}
    },
    "emptyList": {
      "$exists": {"$field": "emptyList"}
    },
    "zero": {
      "$exists": {"$field": "zero"}
    },
    "unavailable": {
      "$exists": {"$field": "unavailable"}
    },
    "emptyObject": {
      "$exists": {"$field": "emptyObject"}
    }
  }
}
```

## Expected output

```json
{
  "missing": false,
  "nullValue": true,
  "emptyText": true,
  "emptyList": true,
  "zero": true,
  "unavailable": true,
  "emptyObject": true
}
```
