# Convert units

[TypeSpec source](query.tsp)

Convert each package weight from kilograms to grams while building the output object. The vocabulary can express the conversion, but the runtimes need arithmetic support.

## Input

```json
{"sku": "A123", "weightKg": 2}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Convert units"},
  "query": {
    "sku": {"$field": "sku"},
    "weightGrams": {
      "$multiply": [
        {"$field": "weightKg"},
        1000
      ]
    }
  }
}
```

## Expected output

```json
{"sku": "A123", "weightGrams": 2000}
```
