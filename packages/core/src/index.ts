import {
  createTypeSpecLibrary,
  emitFile,
  getNamespaceFullName,
  isArrayModelType,
  joinPaths,
  paramMessage,
} from "@typespec/compiler";

import type {
  DecoratorContext,
  DiagnosticTarget,
  EmitContext,
  Enum,
  EnumMember,
  EnumValue,
  Namespace,
  Model,
  Program,
  Type,
} from "@typespec/compiler";
import {
  registeredRequirements,
  registryKey,
  transformKey,
} from "./transforms.js";

import {
  compileValue,
  compileObject,
  type Slot,
  type QueryTarget,
} from "./mapping.js";
import { type Expression } from "./expression.js";
import { expressionFeatures } from "./features.js";

export const $lib = createTypeSpecLibrary({
  name: "@common-query/core",
  diagnostics: {
    "invalid-slot": {
      severity: "error",
      messages: { default: paramMessage`${"reason"}` },
    },
  },
});

interface QueryDeclaration {
  node: DiagnosticTarget;
  commonQueryVersion: string;
  metadata?: Record<string, unknown>;
  requires?: Record<string, unknown>;
}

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
      const features = expressionFeatures(query);
      if (features.length) {
        const declared = (requires?.features ?? []) as string[];
        requires = {
          ...requires,
          features: [...new Set([...declared, ...features])],
        };
      }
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
