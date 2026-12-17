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
      "$exists": {"$get": "missing"}
    },
    "nullValue": {
      "$exists": {"$get": "nullValue"}
    },
    "emptyText": {
      "$exists": {"$get": "emptyText"}
    },
    "emptyList": {
      "$exists": {"$get": "emptyList"}
    },
    "zero": {
      "$exists": {"$get": "zero"}
    },
    "unavailable": {
      "$exists": {"$get": "unavailable"}
    },
    "emptyObject": {
      "$exists": {"$get": "emptyObject"}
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
