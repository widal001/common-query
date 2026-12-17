using TypeSpec.Reflection;

namespace CommonQuery.Expr;

/**
 * Pick one item from a list field. Index 0 is the first item.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { labels: string[]; }
 * alias FirstLabel = Item<Row.labels, 0>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$field":"labels[0]"}
 * ```
 *
 * Input `{"labels":["small","large"]}` gives you `"small"`.
 */
model Item<Source extends ModelProperty, Index extends valueof int32> {}

/**
 * Take a range of items starting at `Start` and stopping just before
 * `Stop`. Leave out `Stop` to take the rest of the list.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias FirstTwo = Slice<Root<string[]>, 0, 2>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$field":"$$ROOT[0:2]"}
 * ```
 *
 * Input `["A","B","C"]` gives you `["A","B"]`.
 */
model Slice<
  Source,
  Start extends valueof int32,
  Stop extends valueof int32 | null = null
> {}

/**
 * Refer to the original query input, including inside a collection
 * expression. Value is its TypeSpec type.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Original = Root<string>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$field":"$$ROOT"}
 * ```
 *
 * Input `"A123"` gives you `"A123"`.
 */
model Root<Value> {}

/**
 * Get the whole item you're on in `Each`, `Filter`, or `Sort`. Outside a
 * collection expression, this gives you the query input.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias CopyNumbers = Each<Root<numeric[]>, Current<numeric>>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$each":{"items":{"$field":"$$ROOT"},"map":{"$field":"$$CURRENT"}}}
 * ```
 *
 * Input `[2,3]` gives you `[2,3]`.
 */
model Current<Value> {}

/**
 * Read a nested property and check that Member belongs to the model at
 * Source.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model ItemData { sku: string; }
 * model Row { item: ItemData; }
 * alias SKU = Property<Row.item, ItemData.sku>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$field":"item.sku"}
 * ```
 *
 * Input `{"item":{"sku":"A123"}}` gives you `"A123"`.
 */
model Property<Source, Member extends ModelProperty> {}

/**
 * Read a serialized path directly. Value optionally declares the result
 * type. Use a typed property reference when the source model is known.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias SKU = Field<"legacy_code", string>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$field":"legacy_code"}
 * ```
 *
 * Input `{"legacy_code":"A123"}` gives you `"A123"`.
 */
model Field<Path extends valueof string, Value = unknown> {}

/**
 * Return a literal JSON value. Object keys inside the value are treated as
 * data.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Literal = Const<#{ `$field`: "sku" }>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$const":{"$field":"sku"}}
 * ```
 *
 * Input `{}` gives you `{"$field":"sku"}`.
 */
model Const<Value extends valueof unknown> {}

/**
 * Call a named runtime callback. Use an enum member for a typed contract
 * and attach its registry with @transforms. Params supplies literal named
 * arguments.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias ContainsA = Transform<"contains-text", Root<string>, #{ text: "A" }>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$transform":{"name":"contains-text","value":{"$field":"$$ROOT"},"params":{"text":"A"}}}
 * ```
 *
 * Input `"A123"` gives you `true` when the registered callback checks for the supplied text.
 */
model Transform<
  Name extends EnumMember | string,
  Value,
  Params extends valueof Record<unknown> | null = null
> {}
