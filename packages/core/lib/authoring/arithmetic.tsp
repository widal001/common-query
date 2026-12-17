namespace CommonQuery.Expr;

/**
 * Add numeric entries in a list, skipping null entries.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Total = Sum<$$INPUT<(numeric | null)[]>>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$sum":{"$get":"$$INPUT"}}
 * ```
 *
 * Input `[40,null,2.25]` gives you `42.25`.
 */
model Sum<Values> {}

/**
 * Subtract one amount or a list of deductions from Value. The emitter supports this expression.
 * The bundled runtimes do not evaluate it yet.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Balance = Subtract<$$INPUT<numeric>, [2, 3]>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$subtract":{"value":{"$get":"$$INPUT"},"minus":[2,3]}}
 * ```
 *
 * Under the grammar, input `10` gives you `5`.
 */
model Subtract<Value, Minus> {}

/**
 * Multiply the entries in a tuple of expressions.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Line { quantity: numeric; unitPrice: numeric; }
 * alias Total = Multiply<[Line.quantity, Line.unitPrice]>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$multiply":[{"$get":"quantity"},{"$get":"unitPrice"}]}
 * ```
 *
 * Input `{"quantity":2,"unitPrice":4}` gives you `8`.
 */
model Multiply<Values> {}

/**
 * Divide Value by By. Division by zero is an error under the
 * grammar. The emitter supports this expression. The bundled runtimes do
 * not evaluate it yet.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Half = Divide<$$INPUT<numeric>, 2>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$divide":{"value":{"$get":"$$INPUT"},"by":2}}
 * ```
 *
 * Under the grammar, input `10` gives you `5`.
 */
model Divide<Value, By> {}

/**
 * Round a number to Places decimal places, defaulting to zero.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Rounded = Round<$$INPUT<numeric>, 1>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$round":{"value":{"$get":"$$INPUT"},"places":1}}
 * ```
 *
 * Input `2.26` gives you `2.3`.
 */
model Round<Value, Places extends valueof int32 = 0> {}
