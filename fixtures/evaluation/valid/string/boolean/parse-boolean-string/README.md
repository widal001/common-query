# Convert text to a Boolean

[TypeSpec source](query.tsp)

Convert the decoded text false to the Boolean false.

## Input

```json
"false"
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Convert text to a Boolean"
  },
  "requires": {
    "transforms": {
      "parse-boolean": {
        "value": {"type": "string"}
      }
    }
  },
  "query": {
    "$transform": {
      "name": "parse-boolean",
      "value": {"$field": "$$ROOT"}
    }
  }
}
```

## Expected output

```json
false
```

## jq reference

```jq
if . == "true" then true elif . == "false" then false else error("expected true or false") end
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

This proposed conversion recognizes exact text values. Rules for whitespace, case, and invalid text are separate from truthiness.
