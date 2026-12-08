# Shared fixtures

- [`evaluation/`](evaluation/) exercises the public evaluators in TypeScript, Python, and Go.
  - [`valid/`](evaluation/valid/README.md) pairs queries and inputs with expected outputs. The TypeSpec suite also validates and emits these queries.
  - [`invalid/`](evaluation/invalid/) pairs evaluator calls with expected errors, such as [a missing required transform](evaluation/invalid/missing-transform.json).
  - [`proposed/`](evaluation/proposed/README.md) records example inputs and expected behavior for capabilities still under design.
- [`schema/`](schema/) exercises the generated query schema.
  - [`valid/`](schema/valid/README.md) provides one sample per keyword, such as [`$filter`](schema/valid/filter.json). The TypeSpec suite also nests these samples in expression arguments.
  - [`invalid/`](schema/invalid/README.md) covers rejection cases such as [malformed `$filter` syntax](schema/invalid/filter.json) and [a bare expression without the query wrapper](schema/invalid/array-at-root.json).
- [`codecs/`](codecs/) exercises data decoding independently of queries. The [basic case](codecs/README.md) also checks JSON and YAML parity in TypeScript.

## Add an evaluation example

Use `evaluation/valid/<input shape>/<output shape>/<action>/`. The [query index](evaluation/valid/README.md)
groups examples by action. Each case has a README with the input, query, and
expected output, plus a JSON triplet.

```text
evaluation/valid/object/object/inventory/
  README.md
  input.json
  query.json
  query.tsp
  output.json
```

Use `commonQueryVersion` for the language version and `query` for the expression.
Use `metadata` for the case title and description, and `metadata.version` if the
query itself has a revision. Declare named transform contracts under
`requires.transforms` and vocabulary dependencies under `requires.features`.
Each positive case includes a `query.tsp` program. The TypeSpec suite compiles
it and compares the emitted query with `query.json`. Runtime suites discover
executable cases by file path.

Evaluation and schema fixtures use JSON. Add examples for format conversion or
parity under [`codecs/`](codecs/README.md). Use format subdirectories when a
case has multiple sets of files, such as input, query, and output in both JSON
and YAML.

## Add an evaluator rejection case

Use a single JSON file under `evaluation/invalid/` with `query` (the query
argument passed to the evaluator), `input`, and `error` (the expected substring
of the error message). If the check requires a transform to be registered, list
its name in the optional `register` array. The fixture harness registers a
callback that fails if it runs, so the case verifies that the evaluator rejects
the call before invoking the transform.
