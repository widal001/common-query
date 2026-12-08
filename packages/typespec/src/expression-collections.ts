import { isArrayModelType } from "@typespec/compiler";
import type { Program, Type } from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type { CompiledExpression, Expression } from "./expression.js";

export function compileCollection(
  program: Program,
  name: "Each" | "Filter" | "Sort",
  source: Expression,
  mapper: Expression | undefined,
  ordering: Expression | undefined,
  scope: Type | undefined,
  visit: (expression: Expression, scope?: Type) => CompiledExpression,
): CompiledExpression {
  const items = visit(source, scope);
  const itemTypes = listItems(program, items, name);
  const item = itemTypes.length === 1 ? itemTypes[0] : undefined;
  const inItemScope = mapper === undefined ? undefined : visit(mapper, item);
  if (name === "Each") {
    const mappedType = inItemScope && knownType(program, inItemScope);
    return {
      json: {
        $each: {
          items: items.json,
          ...(inItemScope && { map: inItemScope.json }),
        },
      },
      itemTypes: inItemScope ? (mappedType ? [mappedType] : []) : itemTypes,
    };
  }
  if (name === "Filter") {
    if (!inItemScope) throw new Error("Filter needs a predicate.");
    requireBoolean(
      program,
      knownType(program, inItemScope),
      "Filter needs a boolean predicate.",
    );
    return {
      json: { $filter: { items: items.json, where: inItemScope.json } },
      itemTypes,
    };
  }
  const order = ordering === undefined ? undefined : visit(ordering).json;
  if (order !== undefined && order !== "asc" && order !== "desc")
    throw new Error("Sort order must be 'asc' or 'desc'.");
  return {
    json: {
      $sort: {
        items: items.json,
        ...(inItemScope && { by: inItemScope.json }),
        ...(order !== undefined && { order }),
      },
    },
    itemTypes,
  };
}

export function knownType(
  program: Program,
  value: CompiledExpression,
): Type | undefined {
  if (!value.itemTypes) return value.type;
  const types = [...new Set(value.itemTypes)];
  const item = types.length > 1 ? $(program).union.create(types) : types[0];
  return $(program).array.create(item ?? $(program).intrinsic.any);
}

export function listItems(
  program: Program,
  value: CompiledExpression,
  operator: string,
): readonly Type[] {
  if (value.itemTypes) return value.itemTypes;
  if (value.type?.kind === "Tuple") return value.type.values;
  if (value.type?.kind === "Model" && isArrayModelType(program, value.type))
    return [value.type.indexer.value];
  if (
    value.type &&
    !(value.type.kind === "Intrinsic" && value.type.name === "unknown")
  )
    throw new Error(`${operator} needs a list expression.`);
  return [];
}

export function requireBoolean(
  program: Program,
  type: Type | undefined,
  message: string,
) {
  if (
    type &&
    !(type.kind === "Intrinsic" && type.name === "unknown") &&
    !$(program).type.isAssignableTo(type, program.checker.getStdType("boolean"))
  )
    throw new Error(message);
}
