# Sum a field across a nested array

[TypeSpec source](query.tsp)

Add the recorded amounts on an invoice, skipping an explicit null amount.

## Input

```json
{ "lines": [{ "amount": 40 }, { "amount": null }, { "amount": 2.25 }] }
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Sum a field across a nested array"
  },
  "query": {
    "$sum": {
      "$each": {
        "items": {
          "$field": "lines"
        },
        "map": {
          "$field": "amount"
        }
      }
    }
  }
}
```

## Expected output

```json
42.25
```
