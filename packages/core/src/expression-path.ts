import {
  isArrayModelType,
  walkPropertiesInherited,
  type Program,
  type Type,
  type ModelProperty,
} from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type { Expression, CompiledExpression } from "./expression.js";

export function hasProperty(
  program: Program,
  type: Type,
  field: ModelProperty,
) {
  if (type.kind !== "Model" || isArrayModelType(program, type)) return false;
  for (const property of walkPropertiesInherited(type)) {
    for (
      let current: ModelProperty | undefined = property;
      current;
      current = current.sourceProperty
    ) {
      if (current === field) return true;
    }
  }
  return false;
}

export function pathStep(name: string) {
  return /^[^.$[\]]+$/.test(name) ? name : `[${JSON.stringify(name)}]`;
}

export function compilePath(
  program: Program,
  name: string,
  args: readonly Expression[],
  input: Type,
  scope: Type | undefined,
  visit: (value: Expression, scope?: Type) => CompiledExpression,
): CompiledExpression {
  if (name === "$$INPUT" || name === "$$CURRENT") {
    const arg = args[0];
    const type = arg.entityKind === "Type" ? arg : arg.type;
    if (name === "$$INPUT" && type.kind === "ModelProperty") {
      if (!hasProperty(program, input, type))
        throw new Error("Input property must belong to the query source.");
      const step = pathStep(type.name);
      return {
        json: { $get: "$$INPUT" + (step.startsWith("[") ? "" : ".") + step },
        type: type.type,
      };
    }
    const source = name === "$$INPUT" ? input : scope;
    if (
      source &&
      !$(program).type.isAssignableTo(source, type) &&
      !(source.kind === "Intrinsic" && source.name === "unknown")
    )
      throw new Error(`${name} type does not match the query source.`);
    return {
      json: { $get: name === "$$INPUT" ? "$$INPUT" : "$$CURRENT" },
      type,
    };
  }
  if (name === "Path") {
    const steps = args[0];
    if (
      steps.entityKind !== "Type" ||
      steps.kind !== "Tuple" ||
      !steps.values.length
    )
      throw new Error("Path needs a nonempty tuple.");
    const [first, ...rest] = steps.values;
    let result = visit(first, scope);
    for (const member of rest) {
      if (
        !result.type ||
        member.kind !== "ModelProperty" ||
        !hasProperty(program, result.type, member)
      )
        throw new Error("Path member must belong to the source model.");
      const json = result.json;
      if (
        !json ||
        typeof json !== "object" ||
        !("$get" in json) ||
        typeof json.$get !== "string"
      )
        throw new Error("Path needs a source field reference.");
      const step = pathStep(member.name);
      result = {
        json: { $get: json.$get + (step.startsWith("[") ? "" : ".") + step },
        type: member.type,
      };
    }
    return result;
  }
  if (name === "Get") {
    const type = args[1];
    const path = visit(args[0]).json;
    if (typeof path !== "string" || !path.length)
      throw new Error("Get needs a nonempty path.");
    return {
      json: { $get: path },
      type:
        type.entityKind === "Type" &&
        !(type.kind === "Intrinsic" && type.name === "unknown")
          ? type
          : undefined,
    };
  }

  if (name === "Item" || name === "Slice" || name === "Position") {
    const source = visit(args[0], scope);
    if (
      source.type?.kind !== "Model" ||
      !isArrayModelType(program, source.type)
    )
      throw new Error(`${name} needs a list field.`);
    if (
      !source.json ||
      typeof source.json !== "object" ||
      !("$get" in source.json) ||
      typeof source.json.$get !== "string"
    ) {
      throw new Error(`${name} needs a field reference.`);
    }
    if (name === "Item") {
      return {
        json: { $get: `${source.json.$get}[${visit(args[1]).json}]` },
        type: source.type.indexer.value,
      };
    }
    if (name === "Slice") {
      const start = visit(args[1]).json;
      const stop = visit(args[2]).json;
      const bound = (operator: string, right: unknown) => ({
        $is: { left: { $get: "$$INDEX" }, operator, right },
      });
      const lower = bound("gte", start);
      const where = stop == null ? lower : { $and: [lower, bound("lt", stop)] };
      return {
        json: { $filter: { items: source.json, where } },
        type: source.type,
      };
    }
    throw new Error("Position requires target-list scope support.");
  }

  throw new Error("Unknown path template " + name);
}
