# Double numbers

[TypeSpec source](query.tsp)

Apply a numeric conversion to each scalar item.

## Input

```json
[2, 7, 0]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Double numbers"
  },
  "query": {
    "$each": {
      "items": {
        "$get": "$$INPUT"
      },
      "return": {
        "$multiply": [
          {
            "$get": "$$CURRENT"
          },
          2
        ]
      }
    }
  }
}
```

## Expected output

```json
[4, 14, 0]
```
