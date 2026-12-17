import {
  getMaxValue,
  getMinValue,
  isArrayModelType,
  walkPropertiesInherited,
} from "@typespec/compiler";
import type {
  Enum,
  EnumMember,
  Model,
  Program,
  Scalar,
  Type,
} from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";

export const transformKey = Symbol("transform declaration");
export const registryKey = Symbol("transform registry");

export interface TransformDeclaration {
  input: Type;
  params?: Model;
}

type Schema = true | Record<string, unknown>;

export function transformDeclaration(program: Program, member: EnumMember) {
  return (
    program.stateMap(transformKey) as Map<EnumMember, TransformDeclaration>
  ).get(member);
}

export function transformName(member: EnumMember) {
  return member.value ?? member.name;
}

function schema(
  program: Program,
  type: Type,
  active = new Set<Type>(),
): Schema {
  if (active.has(type))
    throw new Error(
      "Recursive transform contracts require an explicit JSON Schema.",
    );
  active.add(type);
  try {
    switch (type.kind) {
      case "Intrinsic":
        if (type.name === "unknown") return true;
        if (type.name === "null") return { type: "null" };
        break;
      case "String":
      case "Number":
      case "Boolean":
        return { enum: [type.value] };
      case "Enum":
        return { enum: [...type.members.values()].map(transformName) };
      case "Union": {
        const variants = [...type.variants.values()].map(({ type }) =>
          schema(program, type, active),
        );
        if (
          variants.every(
            (item) => typeof item === "object" && Array.isArray(item.enum),
          )
        ) {
          return {
            enum: variants.flatMap(
              (item) => (item as { enum: unknown[] }).enum,
            ),
          };
        }
        return { anyOf: variants };
      }
      case "Model": {
        if (isArrayModelType(program, type))
          return {
            type: "array",
            items: schema(program, type.indexer.value, active),
          };
        const fields = [...walkPropertiesInherited(type)];
        const required = fields
          .filter((property) => !property.optional)
          .map(({ name }) => name);
        return {
          type: "object",
          ...(fields.length && {
            properties: Object.fromEntries(
              fields.map((field) => [
                field.name,
                schema(program, field, active),
              ]),
            ),
          }),
          ...(required.length && { required }),
        };
      }
      case "ModelProperty": {
        const result = schema(program, type.type, active);
        const minimum = getMinValue(program, type);
        const maximum = getMaxValue(program, type);
        if (typeof result !== "object") return result;
        if (minimum !== undefined) result.minimum = minimum;
        if (maximum !== undefined) result.maximum = maximum;
        return result;
      }
      case "Scalar":
        return scalarSchema(program, type);
    }
    throw new Error(
      `Unsupported TypeSpec transform contract type '${type.kind}'.`,
    );
  } finally {
    active.delete(type);
  }
}

function scalarSchema(program: Program, scalar: Scalar): Schema {
  for (const [name, jsonType] of [
    ["string", "string"],
    ["boolean", "boolean"],
    ["integer", "integer"],
    ["numeric", "number"],
  ] as const) {
    if (
      $(program).type.isAssignableTo(scalar, program.checker.getStdType(name))
    ) {
      const minimum = getMinValue(program, scalar);
      const maximum = getMaxValue(program, scalar);
      return {
        type: jsonType,
        ...(minimum !== undefined && { minimum }),
        ...(maximum !== undefined && { maximum }),
      };
    }
  }
  throw new Error(
    `Unsupported TypeSpec transform contract scalar '${scalar.name}'.`,
  );
}

export function registeredRequirements(
  program: Program,
  registry: Enum,
  query: unknown,
) {
  const declared = new Map<string, EnumMember>();
  for (const member of registry.members.values()) {
    const name = transformName(member);
    if (typeof name !== "string" || !name || declared.has(name))
      throw new Error(
        "Registered transforms require distinct nonempty string names.",
      );
    declared.set(name, member);
  }
  const transforms: Record<string, unknown> = Object.create(null);
  function visit(expression: unknown) {
    if (!expression || typeof expression !== "object") return;
    if ("$literal" in expression) return;
    if ("$transform" in expression) {
      const call = expression.$transform as { name: string; value: unknown };
      if (!Object.hasOwn(transforms, call.name)) {
        const member = declared.get(call.name);
        const declaration = member && transformDeclaration(program, member);
        if (!declaration)
          throw new Error(
            `Transform '${call.name}' has no registered declaration.`,
          );
        transforms[call.name] = {
          value: schema(program, declaration.input),
          ...(declaration.params && {
            params: Object.fromEntries(
              [...walkPropertiesInherited(declaration.params)].map(
                (property) => [property.name, schema(program, property)],
              ),
            ),
          }),
        };
      }
      visit(call.value);
      return;
    }
    for (const child of Object.values(expression)) visit(child);
  }
  visit(query);
  return transforms;
}

export function acceptsTransformInput(
  program: Program,
  actual: Type,
  expected: Type,
): boolean {
  if ($(program).type.isAssignableTo(actual, expected)) return true;
  if (actual.kind === "Union")
    return [...actual.variants.values()].every(({ type }) =>
      acceptsTransformInput(program, type, expected),
    );
  if (expected.kind === "Union")
    return [...expected.variants.values()].some(({ type }) =>
      acceptsTransformInput(program, actual, type),
    );
  if (actual.kind !== "Model" || expected.kind !== "Model") return false;
  if (isArrayModelType(program, expected))
    return (
      isArrayModelType(program, actual) &&
      acceptsTransformInput(
        program,
        actual.indexer.value,
        expected.indexer.value,
      )
    );
  if (isArrayModelType(program, actual)) return false;

  // JSON object contracts accept named TypeSpec models as well as records.
  const fields = new Map(
    [...walkPropertiesInherited(actual)].map((field) => [field.name, field]),
  );
  return [...walkPropertiesInherited(expected)].every((constraint) => {
    const field = fields.get(constraint.name);
    if (!field) return constraint.optional;
    return (
      (constraint.optional || !field.optional) &&
      acceptsTransformInput(program, field.type, constraint.type)
    );
  });
}
