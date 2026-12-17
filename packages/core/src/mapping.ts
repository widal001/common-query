import {
  isArrayModelType,
  walkPropertiesInherited,
  type Model,
  type Program,
  type ModelProperty,
  type Scalar,
  type DiagnosticTarget,
  type Type,
} from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import { knownType } from "./expression-collections.js";
import { compileExpression, type Expression } from "./expression.js";
import { presentType, preservePresence } from "./presence.js";

export interface Slot {
  expression: Expression;
  node: DiagnosticTarget;
}
export type QueryTarget = Model | ModelProperty | Scalar;

export function compileValue(
  program: Program,
  slot: Slot,
  expected: Type,
  source: Type,
  values: Map<QueryTarget, Slot>,
  isTarget: (field: ModelProperty) => boolean = () => false,
  ancestors: ReadonlySet<Model> = new Set(),
  prefix = "",
  optionalTarget = false,
) {
  const result = compileExpression(
    program,
    slot.expression,
    isTarget,
    slot.node,
    source,
    prefix,
  );
  const destination = presentType(expected);
  const list =
    destination?.kind === "Model" && isArrayModelType(program, destination)
      ? destination.indexer.value
      : undefined;
  const original = knownType(program, result);
  const selected = presentType(original);
  const optional =
    slot.expression?.entityKind === "Type" &&
    slot.expression.kind === "ModelProperty" &&
    slot.expression.optional;
  function mapped(mapping: unknown) {
    if (optional && !optionalTarget)
      throw new Error("An optional mapping requires an optional destination.");
    if (original !== selected && expected === destination)
      throw new Error("A nullable mapping requires a nullable destination.");
    return preservePresence(
      result.json,
      mapping,
      optional,
      original !== selected,
    );
  }
  const json = result.json;
  if (
    list?.kind === "Model" &&
    hasValueMappings(list, values) &&
    selected?.kind === "Model" &&
    isArrayModelType(program, selected)
  ) {
    const each =
      json && typeof json === "object" && "$each" in json
        ? json.$each
        : undefined;
    if (!each || (typeof each === "object" && !("return" in each))) {
      const items =
        each && typeof each === "object" && "items" in each ? each.items : json;
      return mapped({
        $each: {
          items,
          return: compileObject(
            program,
            list,
            selected.indexer.value,
            values,
            ancestors,
          ),
        },
      });
    }
  }
  if (
    !list &&
    destination?.kind === "Model" &&
    hasValueMappings(destination, values) &&
    selected?.kind === "Model" &&
    json &&
    typeof json === "object" &&
    "$get" in json &&
    typeof json.$get === "string"
  ) {
    return mapped(
      compileObject(
        program,
        destination,
        selected,
        values,
        ancestors,
        false,
        json.$get,
      ),
    );
  }
  const unknown = expected.kind === "Intrinsic" && expected.name === "unknown";
  const actual = knownType(program, result);
  if (actual && !unknown) {
    const actualList =
      actual.kind === "Tuple" ||
      (actual.kind === "Model" && isArrayModelType(program, actual));
    if (actualList && !list && expected.kind !== "Union")
      throw new Error("A list expression requires a list target.");
    if (
      result.itemTypes && list
        ? result.itemTypes.some(
            (item) => !$(program).type.isAssignableTo(item, list),
          )
        : !$(program).type.isAssignableTo(actual, expected)
    )
      throw new Error("Expression type does not fit the query output.");
  }
  return result.json;
}

function hasValueMappings(
  model: Model,
  values: Map<QueryTarget, Slot>,
  seen = new Set<Model>(),
): boolean {
  if (seen.has(model)) return false;
  seen.add(model);
  for (const property of walkPropertiesInherited(model)) {
    if (values.has(property)) return true;
    const child = property.type;
    if (
      child.kind === "Model" &&
      !child.indexer &&
      hasValueMappings(child, values, seen)
    )
      return true;
  }
  return false;
}

export function compileObject(
  program: Program,
  model: Model,
  input: Type,
  values: Map<QueryTarget, Slot>,
  ancestors: ReadonlySet<Model> = new Set(),
  allowTargetReferences = true,
  prefix = "",
): Record<string, unknown> {
  if (ancestors.has(model))
    throw new Error(
      `Recursive output model '${model.name}' needs an explicit @value.`,
    );
  const nestedAncestors = new Set([...ancestors, model]);
  const output: Record<string, unknown> = Object.create(null);
  const properties = new Set(walkPropertiesInherited(model));
  const active = new Set<ModelProperty>();

  function compileProperty(property: ModelProperty) {
    const key = property.name.startsWith("$")
      ? "$" + property.name
      : property.name;
    if (Object.hasOwn(output, key)) return;
    if (active.has(property))
      throw new Error(`Query output cycle involving '${property.name}'.`);
    const slot = values.get(property);
    if (!slot) {
      const child = property.type;
      if (
        child.kind === "String" ||
        child.kind === "Number" ||
        child.kind === "Boolean" ||
        (child.kind === "Intrinsic" && child.name === "null")
      ) {
        output[key] = compileExpression(
          program,
          child,
          () => false,
          property,
          input,
        ).json;
        return;
      }
      if (
        child.kind !== "Model" ||
        child.indexer ||
        ![...walkPropertiesInherited(child)].length
      )
        throw new Error(
          `Query output field '${property.name}' requires @value.`,
        );
      output[key] = compileObject(
        program,
        child,
        input,
        values,
        nestedAncestors,
        false,
        prefix,
      );
      return;
    }
    active.add(property);
    output[key] = compileValue(
      program,
      slot,
      property.type,
      input,
      values,
      (field) => {
        if (!properties.has(field)) return false;
        if (!allowTargetReferences)
          throw new Error(
            "Output field references inside nested objects are not supported yet.",
          );
        compileProperty(field);
        return true;
      },
      nestedAncestors,
      prefix,
      property.optional,
    );
    active.delete(property);
  }

  for (const property of properties) compileProperty(property);
  return output;
}
