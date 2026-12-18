import type { Program, Type } from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type { Expression, CompiledExpression } from "./expression.js";
import {
  knownType,
  listItems,
  requireBoolean,
} from "./expression-collections.js";
import { acceptsTransformInput, transformDeclaration } from "./transforms.js";

type ScalarResult = "numeric" | "boolean";

export const unary = new Map<string, [string, ScalarResult]>([
  ["Exists", ["$exists", "boolean"]],
  ["Not", ["$not", "boolean"]],
  ["And", ["$and", "boolean"]],
  ["Or", ["$or", "boolean"]],
  ["Count", ["$count", "numeric"]],
  ["Sum", ["$sum", "numeric"]],
  ["Multiply", ["$multiply", "numeric"]],
]);

export const named = new Map<
  string,
  [string, ScalarResult | undefined, string[]]
>([
  ["Is", ["$is", "boolean", ["left", "operator", "right", "as"]]],
  ["Lookup", ["$lookup", undefined, ["value", "in", "else"]]],
  ["Subtract", ["$subtract", "numeric", ["value", "minus"]]],
  ["Divide", ["$divide", "numeric", ["value", "by"]]],
  ["Round", ["$round", "numeric", ["value", "places"]]],
  ["Transform", ["$transform", undefined, ["name", "value", "params"]]],
]);

export function isNever(arg: Expression) {
  return (
    arg.entityKind === "Type" &&
    arg.kind === "Intrinsic" &&
    arg.name === "never"
  );
}

export function compileOperator(
  program: Program,
  name: string,
  args: readonly Expression[],
  scope: Type | undefined,
  visit: (value: Expression, scope?: Type) => CompiledExpression,
): CompiledExpression {
  const single = unary.get(name);
  if (single) {
    const [word, result] = single;
    const operand = visit(args[0], scope);
    if (name === "And" || name === "Or" || name === "Count") {
      const items = listItems(program, operand, name);
      if (name !== "Count")
        for (const item of items)
          requireBoolean(program, item, `${name} needs boolean list items.`);
    }
    return {
      json: { [word]: operand.json },
      type: program.checker.getStdType(result),
    };
  }

  const definition = named.get(name);
  if (!definition) throw new Error(`Unsupported expression template ${name}.`);
  const [word, result, keys] = definition;
  const operands = args.map((arg) =>
    isNever(arg) ? undefined : visit(arg, scope),
  );
  const parts = Object.fromEntries(
    keys.flatMap((key, index) =>
      operands[index] ? [[key, operands[index].json]] : [],
    ),
  );
  if (name === "Is" && parts.as === "decimal") {
    if (parts.operator === "like")
      throw new Error("Decimal interpretation does not support like.");
    const check = (type: Type | undefined): void => {
      if (!type || (type.kind === "Intrinsic" && type.name === "unknown"))
        return;
      if (type.kind === "Union") {
        for (const variant of type.variants.values()) check(variant.type);
        return;
      }
      if (type.kind === "Intrinsic" && type.name === "null") return;
      if (
        !$(program).type.isAssignableTo(
          type,
          program.checker.getStdType("numeric"),
        ) &&
        !$(program).type.isAssignableTo(
          type,
          program.checker.getStdType("string"),
        )
      )
        throw new Error("Decimal comparisons need numeric or string operands.");
    };
    check(operands[0] && knownType(program, operands[0]));
    if (parts.operator === "in") {
      for (const item of listItems(program, operands[2]!, "Is")) check(item);
    } else {
      check(operands[2] && knownType(program, operands[2]));
    }
    const checkLiteral = (value: unknown) => {
      if (
        typeof value === "string" &&
        !/^[+-]?[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?$/.test(value)
      )
        throw new Error("Decimal comparison requires a valid decimal string.");
    };
    checkLiteral(parts.left);
    if (Array.isArray(parts.right)) parts.right.forEach(checkLiteral);
    else checkLiteral(parts.right);
  }
  if (name === "Round" && operands[1]) {
    const places = knownType(program, operands[1]);
    if (
      places &&
      !(places.kind === "Intrinsic" && places.name === "unknown") &&
      !$(program).type.isAssignableTo(
        places,
        program.checker.getStdType("numeric"),
      )
    )
      throw new Error("Round needs numeric decimal places.");
    if (
      typeof parts.places === "number" &&
      (!Number.isInteger(parts.places) || Math.abs(parts.places) > 308)
    )
      throw new Error(
        "Round needs integer decimal places between -308 and 308.",
      );
  }
  if (name === "Transform") {
    if (typeof parts.name !== "string" || !parts.name)
      throw new Error("Transform needs a nonempty name.");
    if (parts.params === null) delete parts.params;

    const member = operands[0]?.type;
    const declaration =
      member?.kind === "EnumMember"
        ? transformDeclaration(program, member)
        : undefined;
    if (declaration) {
      const value = operands[1] && knownType(program, operands[1]);
      if (
        value &&
        !(value.kind === "Intrinsic" && value.name === "unknown") &&
        !acceptsTransformInput(program, value, declaration.input)
      )
        throw new Error(
          `Transform '${parts.name}' input does not match its declaration.`,
        );
      const params = operands[2] && knownType(program, operands[2]);
      if (
        declaration.params
          ? !params ||
            !$(program).type.isAssignableTo(params, declaration.params)
          : parts.params !== undefined
      )
        throw new Error(
          `Transform '${parts.name}' parameters do not match its declaration.`,
        );
    }
  }
  return {
    json: { [word]: parts },
    type: result && program.checker.getStdType(result),
  };
}
