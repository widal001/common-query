# Valid schema fixtures

These expressions cover the serialized vocabulary. The TypeSpec suite also nests each keyword sample in expression argument slots.

- [`and`](and.json) — Conjunction takes a list of expressions. This fixture includes a singleton and a multi-operand list.
- [`compare`](compare.json) — Each supported comparison operator, including both directions of membership. Expected results are covered by the evaluation cases for [equality](../../evaluation/valid/object/object/compare-equality/README.md), [numeric ordering](../../evaluation/valid/object/object/compare-order/README.md), and [membership](../../evaluation/valid/object/object/compare-membership/README.md).
- [`const`](const.json) — A constant preserves literals, lists, and objects with operator-looking keys.
- [`count`](count.json) — Counting takes a list expression, including a literal list or a field reference.
- [`divide`](divide.json) — Division has a dividend and divisor. Both can be expressions.
- [`each`](each.json) — Iteration can return its source or evaluate a scalar or structure within item scope.
- [`exists`](exists.json) — Presence checks accept any expression, including blank literals and nested expressions.
- [`field`](field.json) — A direct reference, a nested path, list selectors, an output-root path, and a quoted field name.
- [`filter`](filter.json) — Filter requires both items and a predicate expression.
- [`match`](match.json) — A case table can include an explicit default and expression-valued entries.
- [`multiply`](multiply.json) — Multiplication takes a list of factors, including decimal strings.
- [`not`](not.json) — Negation takes one expression, including the result of another boolean operator.
- [`or`](or.json) — Disjunction takes a list of expressions. Its operands can include conjunction.
- [`position`](position.json) — Default position arguments and each output encoding.
- [`round`](round.json) — Rounding can use the default precision or specify integer decimal places.
- [`sort`](sort.json) — Sort requires items and accepts ascending or descending order.
- [`subtract`](subtract.json) — Subtraction has a starting expression and a list of amounts to subtract.
- [`sum`](sum.json) — A sum takes a list expression supplied as a tuple or a field reference.
- [`transform`](transform.json) — A named extension takes an expression and can take a parameter object.
- [`when`](when.json) — A conditional can include an alternative. Either branch can be an expression.
