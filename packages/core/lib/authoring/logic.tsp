namespace CommonQuery.Expr;

/**
 * Compare two values using a CommonQuery comparison operator. The result
 * is Boolean. Pass As.decimal to interpret numeric strings as exact decimals.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { quantity: numeric; }
 * alias Reorder = Is<Row.quantity, "lt", 10>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$is":{"left":{"$get":"quantity"},"operator":"lt","right":10}}
 * ```
 *
 * Input `{"quantity":4}` gives you `true`.
 */
model Is<
  Left,
  Operator extends Op | valueof CommonQuery.Vocabulary.Comparison,
  Right,
  Interpretation extends As | valueof "decimal" = never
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
 * {"$exists":{"$get":"bin"}}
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
 * {"$and":[{"$get":"active"},{"$get":"ready"}]}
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
 * {"$or":[{"$get":"pickup"},{"$get":"delivery"}]}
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
 * alias Available = Not<$$INPUT<boolean>>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$not":{"$get":"$$INPUT"}}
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
 * alias Label = If<$$INPUT<boolean>, "ready", "waiting">;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$if":{"condition":{"$get":"$$INPUT"},"then":"ready","else":"waiting"}}
 * ```
 *
 * Input `true` gives you `"ready"`.
 */
model If<Condition, Then, Else = never> {}

/**
 * Look up Value in In, an expression that produces a dictionary.
 * Use Else when no entry is found, or omit it for a missing result.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Input { status: string; labels: Record<string>; }
 * alias Label = Lookup<Input.status, Input.labels, "Unknown">;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$lookup":{"value":{"$get":"status"},"in":{"$get":"labels"},"else":"Unknown"}}
 * ```
 *
 * Input `{"status":"A","labels":{"A":"Approved"}}` gives you `"Approved"`.
 */
model Lookup<Value, In, Else = never> {}

enum Op { eq, lt, lte, gt, gte, in, like }

/** Explicit interpretation of comparison operands. */
enum As { decimal }
