# Invalid schema fixtures

These cases cover malformed expressions and bare expressions that require a wrapper to validate as complete queries.

- [`and`](and.json) — The operand must be a valid expression. Boolean item types are checked separately from expression syntax.
- [`array-at-root`](array-at-root.json) — An array is valid as a bare expression. A saved query must wrap it in an object with `commonQueryVersion` and `query`.
- [`compare`](compare.json) — The comparison operator must be one of the vocabulary's comparison tokens. The token => is rejected.
- [`const`](const.json) — A constant can hold any JSON value, while its operator wrapper must have exactly one key.
- [`count`](count.json) — The list expression is a field lookup with an invalid array path.
- [`divide`](divide.json) — The divisor argument is required.
- [`each`](each.json) — The source list expression is required even when a map expression is present.
- [`exists`](exists.json) — An existence check takes an expression, so an unknown nested operator is rejected.
- [`field`](field.json) — A field path must be a non-empty string.
- [`filter`](filter.json) — Filter requires both items and a predicate expression.
- [`match`](match.json) — The case table must be an object keyed by match values. A list is rejected.
- [`missing-required-argument`](missing-required-argument.json) — A conditional expression requires a then branch.
- [`mixed-word-and-field`](mixed-word-and-field.json) — An operator object has exactly one key. A field lookup cannot be mixed with an ordinary property.
- [`multiply`](multiply.json) — Multiplication takes a list of factors. A standalone number is rejected.
- [`not`](not.json) — Negation takes an expression. Its nested field reference has an invalid numeric path.
- [`or`](or.json) — The operand must be a valid expression. Boolean item types are checked separately from expression syntax.
- [`position`](position.json) — Position format accepts number, letter, or roman. Binary is rejected.
- [`round`](round.json) — The optional places argument must be an integer.
- [`sort`](sort.json) — Sort requires items and accepts ascending or descending order.
- [`subtract`](subtract.json) — The amounts argument must be a list of expressions. A single number is rejected.
- [`sum`](sum.json) — A sum accepts a list expression. This case supplies an unknown operator.
- [`transform`](transform.json) — The transform name must be a non-empty string.
- [`unknown-word`](unknown-word.json) — A dollar-prefixed key begins an operator. The query schema rejects an unrecognized operator.
- [`when`](when.json) — A conditional expression requires a condition. This case supplies only the then branch.
- [`word-at-root`](word-at-root.json) — An operator is valid as a bare expression. A saved query must wrap it in an object with `commonQueryVersion` and `query`.
