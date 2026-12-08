import {
  createTypeSpecLibrary,
  emitFile,
  getNamespaceFullName,
  isArrayModelType,
  joinPaths,
  paramMessage,
  walkPropertiesInherited,
} from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type {
  DecoratorContext,
  DiagnosticTarget,
  EmitContext,
  Enum,
  EnumMember,
  EnumValue,
  Namespace,
  Model,
  ModelProperty,
  Program,
  Scalar,
  Type,
} from "@typespec/compiler";
import {
  registeredRequirements,
  registryKey,
  transformKey,
} from "./transforms.js";
import { knownType } from "./expression-collections.js";
import { compileExpression, type Expression } from "./expression.js";

export const $lib = createTypeSpecLibrary({
  name: "@common-query/typespec",
  diagnostics: {
    "invalid-slot": {
      severity: "error",
      messages: { default: paramMessage`${"reason"}` },
    },
  },
});

interface Slot {
  expression: Expression;
  node: DiagnosticTarget;
}

interface QueryDeclaration {
  node: DiagnosticTarget;
  commonQueryVersion: string;
  metadata?: Record<string, unknown>;
  requires?: Record<string, unknown>;
}

type QueryTarget = Model | ModelProperty | Scalar;
type Documents = Map<string, Record<string, unknown>>;

const valueKey = $lib.createStateSymbol("values");
const queryKey = $lib.createStateSymbol("queries");
const inputKey = $lib.createStateSymbol("inputs");

function report(program: Program, target: DiagnosticTarget, reason: string) {
  $lib.reportDiagnostic(program, {
    code: "invalid-slot",
    target,
    format: { reason },
  });
}

export const $decorators = {
  CommonQuery: {
    transform(
      context: DecoratorContext,
      target: EnumMember,
      input: Type,
      params?: Model,
    ) {
      context.program.stateMap(transformKey).set(target, { input, params });
    },
    transforms(
      context: DecoratorContext,
      target: Namespace | QueryTarget,
      registry: Enum,
    ) {
      context.program.stateMap(registryKey).set(target, registry);
    },
    value(
      context: DecoratorContext,
      target: QueryTarget,
      expression: Expression,
    ) {
      const values = context.program.stateMap(valueKey) as Map<
        QueryTarget,
        Slot
      >;
      if (values.has(target)) {
        report(
          context.program,
          context.decoratorTarget,
          "This target already has a value expression.",
        );
        return;
      }
      values.set(target, { expression, node: context.decoratorTarget });
    },
    input(context: DecoratorContext, target: QueryTarget, source: Type) {
      const inputs = context.program.stateMap(inputKey);
      if (inputs.has(target)) {
        report(
          context.program,
          context.decoratorTarget,
          "This target already declares a query input.",
        );
        return;
      }
      inputs.set(target, source);
    },
    query(
      context: DecoratorContext,
      target: QueryTarget,
      version: EnumValue,
      metadata?: Record<string, unknown>,
      requires?: Record<string, unknown>,
    ) {
      const queries = context.program.stateMap(queryKey) as Map<
        QueryTarget,
        QueryDeclaration
      >;
      if (queries.has(target)) {
        report(
          context.program,
          context.decoratorTarget,
          "This target already declares a query.",
        );
        return;
      }
      queries.set(target, {
        node: context.decoratorTarget,
        commonQueryVersion: String(version.value.value),
        metadata,
        requires,
      });
    },
  },
};

function qualifiedName(target: QueryTarget): string {
  if (target.kind === "ModelProperty") {
    if (!target.model?.name)
      throw new Error("A query property requires a named model.");
    return `${qualifiedName(target.model)}.${target.name}`;
  }
  if (!target.name) throw new Error("A query requires a named target.");
  const namespace = target.namespace
    ? getNamespaceFullName(target.namespace)
    : "";
  return namespace ? `${namespace}.${target.name}` : target.name;
}

function compileValue(
  program: Program,
  slot: Slot,
  expected: Type,
  source: Type,
  values: Map<QueryTarget, Slot>,
  isTarget: (field: ModelProperty) => boolean = () => false,
  ancestors: ReadonlySet<Model> = new Set(),
) {
  const result = compileExpression(
    program,
    slot.expression,
    isTarget,
    slot.node,
    source,
  );
  const list =
    expected.kind === "Model" && isArrayModelType(program, expected)
      ? expected.indexer.value
      : undefined;
  if (
    list?.kind === "Model" &&
    result.itemTypes?.length === 1 &&
    result.json &&
    typeof result.json === "object" &&
    "$each" in result.json &&
    result.json.$each &&
    typeof result.json.$each === "object" &&
    !Object.hasOwn(result.json.$each, "map") &&
    hasValueMappings(list, values)
  ) {
    return {
      $each: {
        ...result.json.$each,
        map: compileObject(
          program,
          list,
          result.itemTypes[0],
          values,
          ancestors,
        ),
      },
    };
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

function compileObject(
  program: Program,
  model: Model,
  input: Type,
  values: Map<QueryTarget, Slot>,
  ancestors: ReadonlySet<Model> = new Set(),
  allowTargetReferences = true,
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
    if (Object.hasOwn(output, property.name)) return;
    if (active.has(property))
      throw new Error(`Query output cycle involving '${property.name}'.`);
    if (property.name.startsWith("$"))
      throw new Error("A query field name cannot start with '$'.");
    const slot = values.get(property);
    if (!slot) {
      const child = property.type;
      if (
        child.kind !== "Model" ||
        child.indexer ||
        ![...walkPropertiesInherited(child)].length
      )
        throw new Error(
          `Query output field '${property.name}' requires @value.`,
        );
      output[property.name] = compileObject(
        program,
        child,
        input,
        values,
        nestedAncestors,
        false,
      );
      return;
    }
    active.add(property);
    output[property.name] = compileValue(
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
    );
    active.delete(property);
  }

  for (const property of properties) compileProperty(property);
  return output;
}

function compileQueries(program: Program): Documents {
  const documents: Documents = new Map();
  const values = program.stateMap(valueKey) as Map<QueryTarget, Slot>;
  const queries = program.stateMap(queryKey) as Map<
    QueryTarget,
    QueryDeclaration
  >;
  const inputs = program.stateMap(inputKey) as Map<QueryTarget, Type>;
  for (const [target, entry] of queries) {
    try {
      const input = inputs.get(target);
      if (!input) throw new Error("A query requires @input.");
      const id = `${qualifiedName(target)}.query`;
      if (documents.has(id))
        throw new Error(`A query named ${id} already exists.`);
      const slot = values.get(target);
      let query: unknown;
      if (target.kind === "Model" && !isArrayModelType(program, target)) {
        if (slot) throw new Error("Put @value on each object query property.");
        query = compileObject(program, target, input, values);
      } else {
        if (!slot)
          throw new Error(
            "A scalar, array, or property query requires @value.",
          );
        const expected =
          target.kind === "Scalar"
            ? (target.baseScalar ?? target)
            : target.kind === "Model"
              ? target
              : target.type;
        query = compileValue(program, slot, expected, input, values);
      }
      const registries = program.stateMap(registryKey) as Map<
        Namespace | QueryTarget,
        Enum
      >;
      let registry = registries.get(target);
      let namespace =
        target.kind === "ModelProperty"
          ? target.model?.namespace
          : target.namespace;
      while (!registry && namespace) {
        registry = registries.get(namespace);
        namespace = namespace.namespace;
      }
      let requires = entry.requires;
      if (registry) {
        if (requires?.transforms)
          throw new Error(
            "Declare transform requirements through the registry or the query requirements.",
          );
        const transforms = registeredRequirements(program, registry, query);
        if (Object.keys(transforms).length)
          requires = { ...requires, transforms };
      }
      documents.set(id, {
        commonQueryVersion: entry.commonQueryVersion,
        query,
        metadata: entry.metadata,
        requires,
      });
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      report(program, entry.node, error.message);
    }
  }
  return documents;
}

const compiled = new WeakMap<Program, Documents>();
export function $onValidate(program: Program) {
  compiled.set(program, compileQueries(program));
}

export async function $onEmit({ program, emitterOutputDir }: EmitContext) {
  for (const [id, document] of compiled.get(program) ?? []) {
    await emitFile(program, {
      path: joinPaths(emitterOutputDir, `${encodeURIComponent(id)}.json`),
      content: JSON.stringify(document, null, 2) + "\n",
    });
  }
}
