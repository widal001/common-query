# Read the current row and the root

[TypeSpec source](query.tsp)

Multiply each line amount by the rate stored outside the array. The item scope changes for each line and the root stays the same.

## Input

```json
{
  "rate": 0.1,
  "lines": [
    {"amount": 25},
    {"amount": 40}
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Read the current row and the root"
  },
  "query": {
    "$each": {
      "items": {
        "$get": "lines"
      },
      "return": {
        "$multiply": [
          {
            "$get": "amount"
          },
          {
            "$get": "$$INPUT.rate"
          }
        ]
      }
    }
  }
}
```

## Expected output

```json
[2.5, 4]
```
