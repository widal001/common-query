# Nest flat fields

[TypeSpec source](query.tsp)

Nest flat shipping fields under an address for a delivery API.

## Input

```json
{"shipCity": "Baltimore", "shipState": "MD"}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Nest flat fields"},
  "query": {
    "shipping": {
      "city": {"$field": "shipCity"},
      "state": {"$field": "shipState"}
    }
  }
}
```

## Expected output

```json
{
  "shipping": {"city": "Baltimore", "state": "MD"}
}
```
