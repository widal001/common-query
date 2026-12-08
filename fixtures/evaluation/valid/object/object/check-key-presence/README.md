# Check whether a key is present

[TypeSpec source](query.tsp)

Distinguish an explicit null email from an absent email. The null field exists.

## Input

```json
{
  "cleared": {"email": null},
  "unknown": {}
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Check whether a key is present"
  },
  "query": {
    "cleared": {
      "$exists": {"$field": "cleared.email"}
    },
    "unknown": {
      "$exists": {"$field": "unknown.email"}
    }
  }
}
```

## Expected output

```json
{"cleared": true, "unknown": false}
```

## jq reference

```jq
{cleared: (.cleared | has("email")), unknown: (.unknown | has("email"))}
```
