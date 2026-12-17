# Return calculated rows and sum their values

[TypeSpec source](query.tsp)

Return each calculated line total and reuse the resulting output array to compute the invoice total. The query lists the invoice total before the lines it depends on. The result contains the projected line fields.

## Input

```json
{
  "lines": [
    {
      "quantity": 2,
      "unitPrice": 20
    },
    {
      "quantity": 3,
      "unitPrice": 1.5
    }
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Return calculated rows and sum their values"
  },
  "requires": {
    "features": [
      "target-references"
    ]
  },
  "query": {
    "total": {
      "$sum": {
        "$each": {
          "items": {
            "$get": "$$TARGET.lines"
          },
          "return": {
            "$get": "lineTotal"
          }
        }
      }
    },
    "lines": {
      "$each": {
        "items": {
          "$get": "lines"
        },
        "return": {
          "lineTotal": {
            "$multiply": [
              {
                "$get": "quantity"
              },
              {
                "$get": "unitPrice"
              }
            ]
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
  "total": 44.5,
  "lines": [
    {
      "lineTotal": 40
    },
    {
      "lineTotal": 4.5
    }
  ]
}
```
