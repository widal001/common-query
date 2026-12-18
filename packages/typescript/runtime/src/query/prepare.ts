import {
  Ajv2020,
  type AnySchema,
  type ValidateFunction,
} from "ajv/dist/2020.js";
import { isDataObject } from "./value.js";
import type { Transform, Transforms } from "./transform.js";

const supportedFeatures = new Set([
  "filter",
  "sort",
  "computed-boolean-lists",
  "typed-comparisons",
]);

export function prepareQuery(query: unknown, transforms: Transforms) {
  if (!isDataObject(query) || !Object.hasOwn(query, "query"))
    throw new Error(
      "Expected a query object with commonQueryVersion and query.",
    );
  if (query.commonQueryVersion !== "0.1.0")
    throw new Error("Unsupported CommonQuery version. Expected 0.1.0.");
  if (Object.hasOwn(query, "metadata") && !isDataObject(query.metadata))
    throw new Error("Query metadata must be an object.");
  if (!Object.hasOwn(query, "requires"))
    return { expression: query.query, transforms };

  const requires = query.requires;
  if (!isDataObject(requires))
    throw new Error("Query requires must be an object.");
  if (Object.hasOwn(requires, "features")) {
    if (!Array.isArray(requires.features))
      throw new Error("Required features must be an array.");
    for (const feature of requires.features) {
      if (typeof feature !== "string" || !supportedFeatures.has(feature))
        throw new Error(`Unsupported required feature: ${String(feature)}.`);
    }
  }

  if (!Object.hasOwn(requires, "transforms"))
    return { expression: query.query, transforms };
  if (!isDataObject(requires.transforms))
    throw new Error("Required transforms must be an object.");
  const validator = new Ajv2020({
    strict: false,
    validateFormats: false,
    ownProperties: true,
    addUsedSchema: false,
  });
  const registered = { ...transforms };
  for (const [name, contract] of Object.entries(requires.transforms)) {
    if (
      !Object.hasOwn(transforms, name) ||
      typeof transforms[name] !== "function"
    )
      throw new Error(`Missing required transform: ${name}.`);
    Object.defineProperty(registered, name, {
      value: withContract(name, transforms[name], contract, validator),
      enumerable: true,
    });
  }
  return { expression: query.query, transforms: registered };
}

function withContract(
  name: string,
  transform: Transform,
  contract: unknown,
  validator: Ajv2020,
): Transform {
  if (
    !isDataObject(contract) ||
    !Object.hasOwn(contract, "value") ||
    (Object.hasOwn(contract, "params") && !isDataObject(contract.params))
  )
    throw new Error(`Invalid contract for transform ${name}.`);

  function compile(schema: unknown, label: string): ValidateFunction {
    if (typeof schema !== "boolean" && !isDataObject(schema))
      throw new Error(`Invalid schema for transform ${name} ${label}.`);
    try {
      return validator.compile(schema as AnySchema);
    } catch (error) {
      throw new Error(`Invalid schema for transform ${name} ${label}.`, {
        cause: error,
      });
    }
  }

  const input = compile(contract.value, "value");
  const params = new Map(
    Object.entries(contract.params ?? {}).map(
      ([key, schema]) => [key, compile(schema, `parameter ${key}`)] as const,
    ),
  );
  return (value, args) => {
    if (!input(value))
      throw new Error(`Transform ${name} value does not match its schema.`);
    if (
      Object.keys(args).length !== params.size ||
      [...params.keys()].some((key) => !Object.hasOwn(args, key))
    )
      throw new Error(
        `Transform ${name} parameters do not match their declaration.`,
      );
    for (const [key, validate] of params)
      if (!validate(args[key]))
        throw new Error(
          `Transform ${name} parameter ${key} does not match its schema.`,
        );
    return transform(value, args);
  };
}
