using TypeSpec.Reflection;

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
   * {"commonQueryVersion":"0.1.0","query":{"code":{"$get":"sku"}}}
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
   * `$$INPUT` and lets the compiler check your field references.
   *
   * @param source Input type, which can come from an existing library.
   *
   * @example Count values in an input array
   * ```typespec
   * using CommonQuery.Expr;
   *
   * @query(Versions.v0_1_0)
   * @input(string[])
   * @value(Count<$$INPUT<string[]>>)
   * scalar CountLabels extends numeric;
   * ```
   *
   * Emitted query
   * ```json
   * {"commonQueryVersion":"0.1.0","query":{"$count":{"$get":"$$INPUT"}}}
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
   * @value(Expr.Transform<TextTransforms.containsText, Expr.$$INPUT<string>, #{ text: "A" }>)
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
   *   @value(Expr.Transform<TextTransforms.upper, Expr.$$INPUT<string>>)
   *   scalar Uppercase extends string;
   * }
   * ```
   *
   * Emitted query
   * ```json
   * {
   *   "commonQueryVersion": "0.1.0",
   *   "requires": {"transforms":{"upper":{"value":{"type":"string"}}}},
   *   "query": {"$transform":{"name":"upper","value":{"$get":"$$INPUT"}}}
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
   * @value(Count<$$INPUT<Row[]>>)
   * scalar RowCount extends numeric;
   * ```
   *
   * Emitted query
   * ```json
   * {"commonQueryVersion":"0.1.0","query":{"$count":{"$get":"$$INPUT"}}}
   * ```
   *
   * Input `[{"sku":"A123"},{"sku":"B456"}]` gives you `2`.
   */
  extern dec value(target: Model | ModelProperty | Scalar, expression: unknown | valueof unknown);
}
