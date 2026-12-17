import { readFileSync } from "node:fs";
import { URL } from "node:url";
import { getAutoDecoratorTargets } from "@typespec/compiler";
import { setExtension } from "@typespec/json-schema";

function documentFor(fixture) {
  const file = new URL(
    "../../../fixtures/" + fixture + "/query.json",
    import.meta.url,
  );
  return JSON.parse(readFileSync(file, "utf8"));
}

export function $onValidate(program) {
  const [root] = program.resolveTypeReference("CommonQuery.Vocabulary.Query");
  setExtension(program, root, "examples", [
    documentFor("evaluation/valid/object/object/inventory"),
  ]);

  // Each example must match the schema at its own level in the document.
  for (const [model, { metadata }] of getAutoDecoratorTargets(
    program,
    "CommonQuery.Semantics.expression",
  )) {
    const { query } = documentFor(metadata.example);
    setExtension(program, model, "examples", [query]);
  }
}
