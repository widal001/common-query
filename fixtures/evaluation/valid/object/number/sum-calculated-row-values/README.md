# Calculate a value per row and sum the results

[TypeSpec source](query.tsp)

Multiply quantity by unit price for each line, then add the line totals.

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
    "title": "Calculate a value per row and sum the results"
  },
  "query": {
    "$sum": {
      "$each": {
        "items": {
          "$field": "lines"
        },
        "map": {
          "$multiply": [
            {
              "$field": "quantity"
            },
            {
              "$field": "unitPrice"
            }
          ]
        }
      }
    }
  }
}
```

## Expected output

```json
44.5
```
