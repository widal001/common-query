import {
  getNamespaceFullName,
  isArrayModelType,
  serializeValueAsJson,
  walkPropertiesInherited,
} from "@typespec/compiler";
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
  listItems,
  requireBoolean,
} from "./expression-collections.js";

import { acceptsTransformInput, transformDeclaration } from "./transforms.js";

export type Expression = Type | Value | IndeterminateEntity;

export interface CompiledExpression {
  json: unknown;
  type?: Type;
  itemTypes?: readonly Type[];
}

type ScalarResult = "numeric" | "boolean";

const unary = new Map<string, [string, ScalarResult]>([
  ["Exists", ["$exists", "boolean"]],
  ["Not", ["$not", "boolean"]],
  ["And", ["$and", "boolean"]],
  ["Or", ["$or", "boolean"]],
  ["Count", ["$count", "numeric"]],
  ["Sum", ["$sum", "numeric"]],
  ["Multiply", ["$multiply", "numeric"]],
]);

const named = new Map<string, [string, ScalarResult | undefined, string[]]>([
  ["Compare", ["$compare", "boolean", ["value", "op", "to"]]],
  ["Match", ["$match", undefined, ["value", "case", "default"]]],
  ["Subtract", ["$subtract", "numeric", ["from", "amounts"]]],
  ["Divide", ["$divide", "numeric", ["dividend", "divisor"]]],
  ["Round", ["$round", "numeric", ["value", "places"]]],
  ["Transform", ["$transform", undefined, ["name", "value", "params"]]],
]);

function hasProperty(program: Program, type: Type, field: ModelProperty) {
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

function pathStep(name: string) {
  return /^[^.$[\]]+$/.test(name) ? name : `[${JSON.stringify(name)}]`;
}

function isNever(arg: Expression) {
  return (
    arg.entityKind === "Type" &&
    arg.kind === "Intrinsic" &&
    arg.name === "never"
  );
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
): CompiledExpression {
  rejectUnsupportedRoutes(node);
  function visit(arg: Expression, scope?: Type): CompiledExpression {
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
                ? "Field reference does not belong to the query source model."
                : "Collection expression references a field outside the item model.",
            );
          }
        }
        const name = pathStep(arg.name);
        const path = target
          ? `$$TARGET${name.startsWith("[") ? "" : "."}${name}`
          : name;
        return { json: { $field: path }, type: arg.type };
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
                "When",
                "Root",
                "Current",
                "Property",
                "Field",
                "Const",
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
    if (name === "Root" || name === "Current") {
      const arg = args[0];
      const type = arg.entityKind === "Type" ? arg : arg.type;
      const source = name === "Root" ? input : scope;
      if (
        source &&
        !$(program).type.isAssignableTo(source, type) &&
        !(source.kind === "Intrinsic" && source.name === "unknown")
      )
        throw new Error(`${name} type does not match the query source.`);
      return {
        json: { $field: name === "Root" ? "$$ROOT" : "$$CURRENT" },
        type,
      };
    }
    if (name === "Property") {
      const source = visit(args[0], scope);
      const member = args[1];
      if (
        !source.type ||
        member.entityKind !== "Type" ||
        member.kind !== "ModelProperty" ||
        !hasProperty(program, source.type, member)
      ) {
        throw new Error("Property member must belong to the source model.");
      }
      if (
        !source.json ||
        typeof source.json !== "object" ||
        !("$field" in source.json) ||
        typeof source.json.$field !== "string"
      ) {
        throw new Error("Property needs a source field reference.");
      }
      const step = pathStep(member.name);
      return {
        json: {
          $field: `${source.json.$field}${step.startsWith("[") ? "" : "."}${step}`,
        },
        type: member.type,
      };
    }
    if (name === "Field") {
      const type = args[1];
      const path = visit(args[0]).json;
      if (typeof path !== "string" || !path.length)
        throw new Error("Field needs a nonempty path.");
      return {
        json: { $field: path },
        type:
          type.entityKind === "Type" &&
          !(type.kind === "Intrinsic" && type.name === "unknown")
            ? type
            : undefined,
      };
    }

    if (name === "Const") {
      const value = visit(args[0]);
      return { ...value, json: { $const: value.json } };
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

    if (name === "When") {
      const condition = visit(args[0], scope);
      requireBoolean(
        program,
        knownType(program, condition),
        "When needs a boolean condition.",
      );
      const then = visit(args[1], scope);
      const otherwise = isNever(args[2]) ? undefined : visit(args[2], scope);
      const parts: Record<string, unknown> = {
        condition: condition.json,
        then: then.json,
      };
      if (otherwise) parts.else = otherwise.json;
      if (!otherwise) return { ...then, json: { $when: parts } };
      const thenType = knownType(program, then);
      const elseType = knownType(program, otherwise);
      return {
        json: { $when: parts },
        type:
          thenType && elseType
            ? $(program).union.create([thenType, elseType])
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
        !("$field" in source.json) ||
        typeof source.json.$field !== "string"
      ) {
        throw new Error(`${name} needs a field reference.`);
      }
      if (name === "Item") {
        return {
          json: { $field: `${source.json.$field}[${visit(args[1]).json}]` },
          type: source.type.indexer.value,
        };
      }
      if (name === "Slice") {
        return {
          json: {
            $field: `${source.json.$field}[${visit(args[1]).json}:${visit(args[2]).json ?? ""}]`,
          },
          type: source.type,
        };
      }
      throw new Error("Position requires target-list scope support.");
    }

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
    if (!definition)
      throw new Error(`Unsupported expression template ${name}.`);
    const [word, result, keys] = definition;
    const operands = args.map((arg) =>
      isNever(arg) ? undefined : visit(arg, scope),
    );
    const parts = Object.fromEntries(
      keys.flatMap((key, index) =>
        operands[index] ? [[key, operands[index].json]] : [],
      ),
    );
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

  return visit(expression, input);
}
