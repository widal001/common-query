import { getNamespaceFullName, serializeValueAsJson } from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type {
  DiagnosticTarget,
  IndeterminateEntity,
  ModelProperty,
  Program,
  Type,
  Value,
} from "@typespec/compiler";

import {
  compileCollection,
  knownType,
  requireBoolean,
} from "./expression-collections.js";

import { compilePath, pathStep, hasProperty } from "./expression-path.js";
import {
  compileOperator,
  isNever,
  unary,
  named,
} from "./expression-operators.js";

export type Expression = Type | Value | IndeterminateEntity;

export interface CompiledExpression {
  json: unknown;
  type?: Type;
  itemTypes?: readonly Type[];
}

function rejectUnsupportedRoutes(node: unknown) {
  if (!node || typeof node !== "object") return;
  if ("selector" in node && node.selector === "::") {
    throw new Error(
      "Routes using ::type are not supported by this emitter yet.",
    );
  }
  for (const key of ["arguments", "target", "base", "argument", "values"]) {
    const children: unknown = Reflect.get(node, key);
    if (Array.isArray(children))
      children.forEach((child) => rejectUnsupportedRoutes(child));
    else if (children && typeof children === "object")
      rejectUnsupportedRoutes(children);
  }
}

export function compileExpression(
  program: Program,
  expression: Expression,
  isTarget: (field: ModelProperty) => boolean | undefined,
  node: DiagnosticTarget,
  input: Type,
  prefix = "",
): CompiledExpression {
  rejectUnsupportedRoutes(node);
  function visit(arg: Expression, scope?: Type): CompiledExpression {
    if (
      typeof arg === "string" ||
      typeof arg === "boolean" ||
      typeof arg === "number"
    )
      return { json: arg, type: $(program).literal.create(arg) };
    if (arg === null) return { json: null, type: $(program).intrinsic.null };
    if (!("entityKind" in arg)) return { json: { $literal: arg } };
    if (arg.entityKind === "Indeterminate") return visit(arg.type, scope);
    if (arg.entityKind === "Value") {
      const json = serializeValueAsJson(program, arg, arg.type);
      if (json === undefined)
        throw new Error(
          "Expression argument could not be represented as JSON.",
        );
      return { json, type: arg.type };
    }
    switch (arg.kind) {
      case "ModelProperty": {
        const target = (scope === input || !scope) && isTarget(arg);
        if (
          scope &&
          !target &&
          !(scope.kind === "Intrinsic" && scope.name === "unknown")
        ) {
          if (!hasProperty(program, scope, arg)) {
            throw new Error(
              scope === input
                ? "Get reference does not belong to the query source model."
                : "Collection expression references a field outside the item model.",
            );
          }
        }
        const name = pathStep(arg.name);
        const path = target
          ? `$$TARGET${name.startsWith("[") ? "" : "."}${name}`
          : prefix && scope === input
            ? prefix + (name.startsWith("[") ? "" : ".") + name
            : name;
        return { json: { $get: path }, type: arg.type };
      }
      case "String":
      case "Boolean":
        return { json: arg.value, type: arg };
      case "Number": {
        const value = arg.numericValue.asNumber();
        const json =
          value === null ||
          (Number.isInteger(value) && !Number.isSafeInteger(value))
            ? arg.numericValue.toString()
            : value;
        return { json, type: arg };
      }
      case "Intrinsic":
        if (arg.name === "null") return { json: null, type: arg };
        break;
      case "EnumMember":
        return { json: arg.value ?? arg.name, type: arg };
      case "Tuple": {
        const items = arg.values.map((value) => visit(value, scope));
        return {
          json: items.map(({ json }) => json),
          itemTypes: items.flatMap((item) => {
            const type = knownType(program, item);
            return type ? [type] : [];
          }),
        };
      }
      case "Model":
        if (
          arg.namespace &&
          getNamespaceFullName(arg.namespace) === "CommonQuery.Expr"
        ) {
          if (arg.name === "$$INDEX")
            return {
              json: { $get: "$$INDEX" },
              type: program.checker.getStdType("integer"),
            };
          if (
            arg.templateMapper &&
            (unary.has(arg.name) ||
              named.has(arg.name) ||
              [
                "Item",
                "Slice",
                "Position",
                "Each",
                "Filter",
                "Sort",
                "If",
                "$$INPUT",
                "$$CURRENT",
                "Path",
                "Get",
                "Literal",
              ].includes(arg.name))
          ) {
            return template(arg.name, arg.templateMapper.args, scope);
          }
        }
    }
    throw new Error(
      "Use a literal, field reference, tuple, or CommonQuery expression template.",
    );
  }

  function template(
    name: string,
    args: readonly Expression[],
    scope?: Type,
  ): CompiledExpression {
    if (
      [
        "$$INPUT",
        "$$CURRENT",
        "Path",
        "Get",
        "Item",
        "Slice",
        "Position",
      ].includes(name)
    )
      return compilePath(program, name, args, input, scope, visit);
    if (name === "Literal") {
      const value = visit(args[0]);
      return { ...value, json: { $literal: value.json } };
    }

    if (name === "Each" || name === "Filter" || name === "Sort")
      return compileCollection(
        program,
        name,
        args[0],
        isNever(args[1]) ? undefined : args[1],
        name === "Sort" && !isNever(args[2]) ? args[2] : undefined,
        scope,
        visit,
      );

    if (name === "If") {
      const condition = visit(args[0], scope);
      requireBoolean(
        program,
        knownType(program, condition),
        "If needs a boolean condition.",
      );
      const then = visit(args[1], scope);
      const otherwise = isNever(args[2]) ? undefined : visit(args[2], scope);
      const parts: Record<string, unknown> = {
        condition: condition.json,
        then: then.json,
      };
      if (otherwise) parts.else = otherwise.json;
      if (!otherwise) return { ...then, json: { $if: parts } };
      const thenType = knownType(program, then);
      const elseType = knownType(program, otherwise);
      return {
        json: { $if: parts },
        type:
          thenType && elseType
            ? $(program).union.create([thenType, elseType])
            : undefined,
      };
    }
    return compileOperator(program, name, args, scope, visit);
  }

  return visit(expression, input);
}
