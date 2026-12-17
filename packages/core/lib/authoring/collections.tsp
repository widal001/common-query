using TypeSpec.Reflection;

namespace CommonQuery.Expr;

enum PositionFormat {
  number,
  letter,
  roman,
}

/**
 * Evaluate `Return` for each item and collect the results in input order. If your
 * query returns a named array, you can leave out `Return` and put `@value`
 * on the fields of its item model.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { sku: string; }
 * alias SKUs = Each<$$INPUT<Row[]>, Row.sku>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$each":{"items":{"$get":"$$INPUT"},"return":{"$get":"sku"}}}
 * ```
 *
 * Input `[{"sku":"A"},{"sku":"B"}]` gives you `["A","B"]`.
 */
model Each<Items, Return = never> {}

/**
 * Keep original items for which Where is true, in input order. The
 * predicate is evaluated in item scope.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { ready: boolean; }
 * alias Ready = Filter<$$INPUT<Row[]>, Row.ready>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$filter":{"items":{"$get":"$$INPUT"},"where":{"$get":"ready"}}}
 * ```
 *
 * Input `[{"ready":true},{"ready":false}]` gives you `[{"ready":true}]`.
 */
model Filter<Items, Where> {}

/**
 * Sort a list by By, evaluated in item scope. Omit By to sort the values
 * themselves. Order defaults to ascending, and equal keys keep their input
 * order.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias LargestFirst = Sort<$$INPUT<numeric[]>, $$CURRENT<numeric>, "desc">;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$sort":{"items":{"$get":"$$INPUT"},"by":[{"value":{"$get":"$$CURRENT"},"order":"desc"}]}}
 * ```
 *
 * Input `[2,1,3]` gives you `[3,2,1]`.
 */
model Sort<Items, By = never, Order extends "asc" | "desc" = never> {}

/** A sort key in a list such as Sort<Rows, [By<Row.priority, "desc">, By<Row.name>]>. */
model By<Value, Order extends "asc" | "desc" = never> {}

/**
 * Return the array length, including entries that are null or empty. To
 * count matching items, pass a Filter expression.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Length = Count<$$INPUT<(string | null)[]>>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$count":{"$get":"$$INPUT"}}
 * ```
 *
 * Input `["",null,"A"]` gives you `3`.
 */
model Count<Values> {}

/**
 * Use this inside `Each` to label the current row. `Of` names the list
 * being mapped. The label is Start + index × Step, formatted as a number
 * by default. The emitter still needs to track the enclosing list to
 * support this template.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Order { lines: string[]; }
 * alias LineNumber = Position<Order.lines, 1, 1>;
 * ```
 *
 * The planned expression is `{"$position":{"start":1,"step":1}}`.
 * For input `{"lines":["A","B"]}`, the positions in item scope would be
 * `1` and `2`.
 */
model Position<
  Of extends ModelProperty,
  Start extends valueof int32 = 1,
  Step extends valueof int32 = 1,
  Format extends valueof PositionFormat = PositionFormat.number
> {}
