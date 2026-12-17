import {
  compile,
  getAutoDecoratorTargets,
  getAutoDecoratorValue,
  getDoc,
  getSourceLocation,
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
  const named = operator.type.kind === "Model" && !operator.type.indexer;
  const properties = named ? operator.type.properties.values() : [operator];
  for (const property of properties) {
    const evaluation = getAutoDecoratorValue(
      program,
      "CommonQuery.Semantics.evaluation",
      property,
    );
    if (!evaluation)
      throw new Error("Missing evaluation rule for " + property.name);
    args[named ? property.name : "value"] = {
      type: sourceText(property.node.value),
      required: !property.optional,
      description: getDoc(program, property),
      ...evaluation.metadata,
    };
  }
  expressions.push({
    name: operator.name,
    typeSpec: (named ? [model, operator.type] : [model])
      .map((model) => sourceText(model.node))
      .join("\n\n"),
    schemaRef: `${schema}#/$defs/${model.name}`,
    description: getDoc(program, model),
    ...semantics.metadata,
    argumentStyle: named ? "named" : "direct",
    arguments: args,
  });
}
if (!expressions.length) throw new Error("No annotated expressions");
await writeFile(
  "dist/reference.json",
  JSON.stringify({ schema, expressions }, serializeEnum, 2) + "\n",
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
