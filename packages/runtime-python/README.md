# CommonQuery for Python

Call `evaluate_query` with the whole parsed query and the value you want to
query. Here, the input is a list and the query picks its first item.

```python
from common_query import evaluate_query

result = evaluate_query(
    {"commonQueryVersion": "0.1.0", "query": {"$field": "$$ROOT[0]"}}, ["A123"]
)
# EvaluationResult(present=True, value="A123")
```

Check `result.present` before using `result.value`. If the query calls a
named transform, pass a dictionary of functions as the third argument.

Reading JSON from a file? Use `parse_data` to turn the text into a value and
`serialize_data` to turn the result back into JSON. For another format,
pass your codec as the second argument. It can implement `decode(source)`,
`encode(value)`, or both. [Built-in JSON codec](src/common_query/_document/formats/json.py)

For an example that starts with a query file and prints the result, see
the runtime guide. [Run an emitted query](../../website/src/content/docs/runtimes.md#run-an-emitted-query)
