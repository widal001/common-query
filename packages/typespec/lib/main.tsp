import "../dist/index.js";
import "./vocabulary.tsp";
using TypeSpec.Reflection;

namespace CommonQuery.Expr {
  enum PositionFormat {
    number,
    letter,
    roman,
  }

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
  /**
   * Return the array length, including entries that are null or empty. To
   * count matching items, pass a Filter expression.
   *
   * @example Use this expression in `@value`
   * ```typespec
   * alias Length = Count<Root<(string | null)[]>>;
   * ```
   *
   * Emitted expression
   * ```json
   * {"$count":{"$field":"$$ROOT"}}
   * ```
   *
   * Input `["",null,"A"]` gives you `3`.
   */
  model Count<Values> {}

  /**
   * Run `Map` for each item and collect the results in input order. If your
   * query returns a named array, you can leave out `Map` and put `@value`
   * on the fields of its item model.
   *
   * @example Use this expression in `@value`
   * ```typespec
   * model Row { sku: string; }
   * alias SKUs = Each<Root<Row[]>, Row.sku>;
   * ```
   *
   * Emitted expression
   * ```json
   * {"$each":{"items":{"$field":"$$ROOT"},"map":{"$field":"sku"}}}
   * ```
   *
   * Input `[{"sku":"A"},{"sku":"B"}]` gives you `["A","B"]`.
   */
  model Each<Items, Map = never> {}
  /**
   * Keep original items for which Where is true, in input order. The
   * predicate is evaluated in item scope.
   *
   * @example Use this expression in `@value`
   * ```typespec
   * model Row { ready: boolean; }
   * alias Ready = Filter<Root<Row[]>, Row.ready>;
   * ```
   *
   * Emitted expression
   * ```json
   * {"$filter":{"items":{"$field":"$$ROOT"},"where":{"$field":"ready"}}}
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
   * alias LargestFirst = Sort<Root<numeric[]>, Current<numeric>, "desc">;
   * ```
   *
   * Emitted expression
   * ```json
   * {"$sort":{"items":{"$field":"$$ROOT"},"by":{"$field":"$$CURRENT"},"order":"desc"}}
   * ```
   *
   * Input `[2,1,3]` gives you `[3,2,1]`.
   */
  model Sort<Items, By = never, Order extends "asc" | "desc" = never> {}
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
}

namespace CommonQuery {
  /** Grammar versions supported by the CommonQuery emitter. */
  enum Versions {
    v0_1_0: "0.1.0",
  }

  /**
   * Put this on the model, property, or scalar you want the query to return.
   *
   * @param commonQueryVersion Version of the CommonQuery grammar.
   * @param metadata Optional query metadata, such as a title or application revision.
   * @param requires Optional features or transform contracts required by this query.
   *
   * @example Map a source field to an output field
   * ```typespec
   * model Row { sku: string; }
   *
   * @query(Versions.v0_1_0)
   * @input(Row)
   * model Inventory {
   *   @value(Row.sku)
   *   code: string;
   * }
   * ```
   *
   * `Inventory.query.json` contains
   * ```json
   * {"commonQueryVersion":"0.1.0","query":{"code":{"$field":"sku"}}}
   * ```
   *
   * Input `{"sku":"A123"}` gives you `{"code":"A123"}`.
   */
  extern dec query(
    target: Model | ModelProperty | Scalar,
    commonQueryVersion: valueof Versions,
    metadata?: valueof Record<unknown>,
    requires?: valueof CommonQuery.Vocabulary.Requirements
  );
  /**
   * Put this next to `@query` to show what goes in. The type describes
   * `$$ROOT` and lets the compiler check your field references.
   *
   * @param source Input type, which can come from an existing library.
   *
   * @example Count values in an input array
   * ```typespec
   * using CommonQuery.Expr;
   *
   * @query(Versions.v0_1_0)
   * @input(string[])
   * @value(Count<Root<string[]>>)
   * scalar CountLabels extends numeric;
   * ```
   *
   * Emitted query
   * ```json
   * {"commonQueryVersion":"0.1.0","query":{"$count":{"$field":"$$ROOT"}}}
   * ```
   *
   * Input `["small","large"]` gives you `2`.
   */
  extern dec input(target: Model | ModelProperty | Scalar, source: unknown);

  /**
   * Put this on an enum member to describe what your transform accepts.
   * Use the member's string value when you register the function.
   *
   * @param input TypeSpec type accepted by the transform.
   * @param params Model describing the named parameters, if any.
   *
   * @example Declare and use a text callback contract
   * ```typespec
   * enum TextTransforms {
   *   @transform(string, { text: string })
   *   containsText: "contains-text",
   * }
   *
   * @transforms(TextTransforms)
   * @query(Versions.v0_1_0)
   * @input(string)
   * @value(Expr.Transform<TextTransforms.containsText, Expr.Root<string>, #{ text: "A" }>)
   * scalar ContainsA extends boolean;
   * ```
   *
   * Emitted contract under `requires.transforms`
   * ```json
   * {"contains-text":{"value":{"type":"string"},"params":{"text":{"type":"string"}}}}
   * ```
   *
   * Input `"A123"` gives you `true` when the registered callback checks for the supplied text.
   */
  extern dec transform(target: EnumMember, input: unknown, params?: Model);
  /**
   * Give a query, or the queries in a namespace, access to a transform enum.
   * The emitter lists the transforms you use under `requires.transforms`.
   *
   * @param registry Enum whose members declare transform contracts.
   *
   * @example Attach a transform enum to a namespace
   * ```typespec
   * enum TextTransforms {
   *   @transform(string)
   *   upper: "upper",
   * }
   *
   * @transforms(TextTransforms)
   * namespace Output {
   *   @query(Versions.v0_1_0)
   *   @input(string)
   *   @value(Expr.Transform<TextTransforms.upper, Expr.Root<string>>)
   *   scalar Uppercase extends string;
   * }
   * ```
   *
   * Emitted query
   * ```json
   * {
   *   "commonQueryVersion": "0.1.0",
   *   "requires": {"transforms":{"upper":{"value":{"type":"string"}}}},
   *   "query": {"$transform":{"name":"upper","value":{"$field":"$$ROOT"}}}
   * }
   * ```
   *
   * Input `"a123"` gives you `"A123"` with an uppercase callback registered as `upper`.
   */
  extern dec transforms(
    target: Namespace | Model | ModelProperty | Scalar,
    registry: Enum
  );
  /**
   * Say how to fill this field or produce the whole query result. You can
   * use a field reference, a literal, or a calculation.
   *
   * @param expression Source property, literal, or template from `CommonQuery.Expr`.
   *
   * @example Count the rows in an input array
   * ```typespec
   * using CommonQuery.Expr;
   *
   * model Row { sku: string; }
   *
   * @query(Versions.v0_1_0)
   * @input(Row[])
   * @value(Count<Root<Row[]>>)
   * scalar RowCount extends numeric;
   * ```
   *
   * Emitted query
   * ```json
   * {"commonQueryVersion":"0.1.0","query":{"$count":{"$field":"$$ROOT"}}}
   * ```
   *
   * Input `[{"sku":"A123"},{"sku":"B456"}]` gives you `2`.
   */
  extern dec value(target: Model | ModelProperty | Scalar, expression: unknown);
}
