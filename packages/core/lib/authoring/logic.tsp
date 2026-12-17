namespace CommonQuery.Expr;

/**
 * Compare two values using a CommonQuery comparison operator. The result
 * is Boolean.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { quantity: numeric; }
 * alias Reorder = Compare<Row.quantity, "<", 10>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$compare":{"value":{"$field":"quantity"},"op":"<","to":10}}
 * ```
 *
 * Input `{"quantity":4}` gives you `true`.
 */
model Compare<
  Value,
  Op extends valueof CommonQuery.Vocabulary.Comparison,
  To
> {}

/**
 * Check whether there's a value. An explicit null, an empty list or
 * string, zero, and false all count as present.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { bin?: string | null; }
 * alias HasBin = Exists<Row.bin>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$exists":{"$field":"bin"}}
 * ```
 *
 * Input `{"bin":null}` gives you `true`. An input of `{}` returns `false`.
 */
model Exists<Value> {}

/**
 * Return true when every entry in a Boolean list is true. An empty list
 * returns true.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { active: boolean; ready: boolean; }
 * alias CanShip = And<[Row.active, Row.ready]>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$and":[{"$field":"active"},{"$field":"ready"}]}
 * ```
 *
 * Input `{"active":true,"ready":false}` gives you `false`.
 */
model And<Values> {}

/**
 * Return true when any entry in a Boolean list is true. An empty list
 * returns false.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { pickup: boolean; delivery: boolean; }
 * alias CanFulfill = Or<[Row.pickup, Row.delivery]>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$or":[{"$field":"pickup"},{"$field":"delivery"}]}
 * ```
 *
 * Input `{"pickup":false,"delivery":true}` gives you `true`.
 */
model Or<Values> {}

/**
 * Invert a Boolean value.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Available = Not<Root<boolean>>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$not":{"$field":"$$ROOT"}}
 * ```
 *
 * Input `false` gives you `true`.
 */
model Not<Value> {}

/**
 * Choose Then when Condition is true and Else otherwise. Without Else, a
 * false condition produces an absent result.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Label = When<Root<boolean>, "ready", "waiting">;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$when":{"condition":{"$field":"$$ROOT"},"then":"ready","else":"waiting"}}
 * ```
 *
 * Input `true` gives you `"ready"`.
 */
model When<Condition, Then, Else = never> {}

/**
 * Look up Value in Case, using its JSON spelling as the key, and use
 * Default when there is no match. The emitter supports this expression.
 * The bundled runtimes do not evaluate it yet.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Label = Match<Root<numeric>, #{ `1`: "ready" }, "waiting">;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$match":{"value":{"$field":"$$ROOT"},"case":{"1":"ready"},"default":"waiting"}}
 * ```
 *
 * Under the grammar, input `1` gives you `"ready"`.
 */
model Match<Value, Case extends valueof Record<unknown>, Default = never> {}
