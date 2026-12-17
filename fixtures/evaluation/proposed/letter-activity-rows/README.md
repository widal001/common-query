# Letter activity rows

[TypeSpec source](query.tsp)

Give each activity a letter when you map the list. The first row gets
`A` and the second gets `B`. The TypeSpec expression names the list that
gives the row its position. The JSON expression gets that context from
the enclosing `$each`.

The query validates against the schema. The TypeSpec compiler currently
rejects the reference to `Input.Plan.activities` because it only knows the
item type inside the mapping. It needs to carry the enclosing list into
that scope. The runtimes still need to evaluate `$position`.

## Input

```json
{
  "activities": [
    {"description": "Survey clinics"},
    {"description": "Select sites"}
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "query": {
    "$each": {
      "items": {
        "$get": "activities"
      },
      "return": {
        "activityLetter": {
          "$position": {
            "format": "letter"
          }
        },
        "description": {
          "$get": "description"
        }
      }
    }
  }
}
```

## Expected output

```json
[
  {"activityLetter": "A", "description": "Survey clinics"},
  {"activityLetter": "B", "description": "Select sites"}
]
```
