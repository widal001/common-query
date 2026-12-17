namespace CommonQuery.Expr;

/**
 * Add numeric entries in a list, skipping null entries.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Total = Sum<Root<(numeric | null)[]>>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$sum":{"$field":"$$ROOT"}}
 * ```
 *
 * Input `[40,null,2.25]` gives you `42.25`.
 */
model Sum<Values> {}

/**
 * Subtract each amount from From. The emitter supports this expression.
 * The bundled runtimes do not evaluate it yet.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Balance = Subtract<Root<numeric>, [2, 3]>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$subtract":{"from":{"$field":"$$ROOT"},"amounts":[2,3]}}
 * ```
 *
 * Under the grammar, input `10` gives you `5`.
 */
model Subtract<From, Amounts extends unknown[]> {}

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
 * {"$multiply":[{"$field":"quantity"},{"$field":"unitPrice"}]}
 * ```
 *
 * Input `{"quantity":2,"unitPrice":4}` gives you `8`.
 */
model Multiply<Values extends unknown[]> {}

/**
 * Divide Dividend by Divisor. Division by zero is an error under the
 * grammar. The emitter supports this expression. The bundled runtimes do
 * not evaluate it yet.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Half = Divide<Root<numeric>, 2>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$divide":{"dividend":{"$field":"$$ROOT"},"divisor":2}}
 * ```
 *
 * Under the grammar, input `10` gives you `5`.
 */
model Divide<Dividend, Divisor> {}

/**
 * Round a number to Places decimal places, defaulting to zero.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Rounded = Round<Root<numeric>, 1>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$round":{"value":{"$field":"$$ROOT"},"places":1}}
 * ```
 *
 * Input `2.26` gives you `2.3`.
 */
model Round<Value, Places extends valueof int32 = 0> {}
