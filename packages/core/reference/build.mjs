import {
  compile,
  getAutoDecoratorTargets,
  getAutoDecoratorValue,
  getDoc,
  getSourceLocation,
  getTypeName,
  NodeHost,
  resolveCompilerOptions,
} from "@typespec/compiler";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import process from "node:process";

const entrypoint = resolve("lib/main.tsp");
const [options, diagnostics] = await resolveCompilerOptions(NodeHost, {
  entrypoint,
  cwd: process.cwd(),
});
if (diagnostics.length) {
  throw new Error(diagnostics.map((d) => d.message).join("\n"));
}
const program = await compile(NodeHost, entrypoint, {
  ...options,
  noEmit: true,
});
if (program.diagnostics.length) {
  throw new Error(program.diagnostics.map((d) => d.message).join("\n"));
}

const schema = "./schema/Query.json";
const expressions = [];
for (const [model, semantics] of getAutoDecoratorTargets(
  program,
  "CommonQuery.Semantics.expression",
)) {
  const [operator] = model.properties.values();
  const args = {};
  const cases = argumentModels(operator.type);
  const named = cases.length > 0;
  const properties = named
    ? new Map([...cases].reverse().flatMap((c) => [...c.properties])).values()
    : [operator];
  for (const property of properties) {
    const evaluation = getAutoDecoratorValue(
      program,
      "CommonQuery.Semantics.evaluation",
      property,
    );
    if (!evaluation)
      throw new Error("Missing evaluation rule for " + property.name);
    const type =
      cases.length > 1
        ? sharedType(cases, property.name)
        : sourceText(property.node.value);
    if (type === "Expression" && !evaluation.metadata.expected)
      throw new Error(
        "Missing expected value for " + operator.name + "." + property.name,
      );
    const maturity = getAutoDecoratorValue(
      program,
      "CommonQuery.Semantics.maturity",
      property,
    );
    args[named ? property.name : "value"] = {
      type,
      required:
        !property.optional &&
        (!named ||
          cases.every(
            (c) =>
              c.properties.has(property.name) &&
              !c.properties.get(property.name).optional,
          )),
      description: getDoc(program, property),
      ...evaluation.metadata,
      ...(maturity && { status: maturity.status }),
    };
  }
  expressions.push({
    name: operator.name,
    typeSpec: [
      ...new Set([
        model.node,
        ...(named ? [operator.type.node, ...cases.map((c) => c.node)] : []),
      ]),
    ]
      .map(sourceText)
      .join("\n\n"),
    schemaRef: `${schema}#/$defs/${model.name}`,
    description: getDoc(program, model),
    ...semantics.metadata,
    argumentStyle: named ? "named" : "direct",
    arguments: args,
  });
}
const proposals = [];
for (const [target, { status }] of getAutoDecoratorTargets(
  program,
  "CommonQuery.Semantics.maturity",
)) {
  if (target.kind !== "Model") continue;
  const [operator] = target.properties.values();
  proposals.push({
    name: operator.name,
    status,
    schemaRef: `${schema}#/$defs/${target.name}`,
  });
}
if (!expressions.length) throw new Error("No annotated expressions");
await writeFile(
  "dist/reference.json",
  JSON.stringify({ schema, expressions, proposals }, serializeEnum, 2) + "\n",
);

// Auto decorators return compiler objects for enums, including cyclic AST references.
function serializeEnum(_key, value) {
  return value?.valueKind === "EnumValue"
    ? (value.value.value ?? value.value.name)
    : value;
}

function sourceText(node) {
  const { file, pos, end } = getSourceLocation(node);
  return file.text.slice(pos, end);
}

// Argument model variants share fields, with additional fields in some cases.
// Operand unions take a single direct value.
function argumentModels(type) {
  if (type.kind === "Model" && !type.indexer) return [type];
  if (type.kind !== "Union") return [];
  const variants = Array.from(type.variants.values(), (v) => v.type);
  return variants.every(
    (v) =>
      v.kind === "Model" &&
      v.templateMapper &&
      [...variants[0].properties.keys()].every((key) => v.properties.has(key)),
  )
    ? variants
    : [];
}

function sharedType(cases, key) {
  const types = new Set(
    cases
      .filter((model) => model.properties.has(key))
      .map((model) =>
        getTypeName(model.properties.get(key).type, {
          namespaceFilter: () => false,
        }),
      ),
  );
  return types.has("Expression") ? "Expression" : [...types].join(" | ");
}
