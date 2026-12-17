import { URL } from "node:url";
import process from "node:process";
import { pretty } from "../src/lib/pretty.ts";

// Excerpts resolve against the hosted bundle. The downloadable file keeps
// fragment-only references so it works without a network connection.
const path = "/reference/schema/Query.json";
const bundle = process.env.DOCS_SITE_URL
  ? new URL(path, process.env.DOCS_SITE_URL).href
  : path;

function schemaBlock(schema) {
  const text = JSON.stringify(
    schema,
    (key, value) =>
      key === "$ref" && typeof value === "string" && value.startsWith("#")
        ? bundle + value
        : value,
    2,
  );
  return block("json", text);
}

export function schemaFormatTabs(expression, definitions) {
  const { name, schemaRef, typeSpec } = expression;
  const pointer = schemaRef.split("#")[1];
  const schema = definition(pointer, definitions);
  const [query] = schema.examples;
  if (!Object.hasOwn(query, name))
    throw new Error("Invalid example for " + name);
  const argumentRef = schema.properties[name].$ref;

  return [
    '<Tabs syncKey="expression-format">',
    '<TabItem label="Example">',
    ...block("json", pretty(query)),
    "</TabItem>",
    '<TabItem label="JSON Schema">',
    "",
    "[Definition `" +
      pointer +
      "`](" +
      path +
      "#" +
      pointer +
      ") in the bundled query schema.",
    ...schemaBlock(schema),
    ...(argumentRef && expression.argumentStyle === "named"
      ? argumentSchema(argumentRef, definitions)
      : []),
    '<a href="/reference/schema/Query.json" download>Download JSON Schema</a> · [Reference index](/reference/reference.json)',
    "</TabItem>",
    '<TabItem label="TypeSpec">',
    ...block("typespec", typeSpec),
    "</TabItem>",
    "</Tabs>",
  ];
}

function definition(pointer, definitions) {
  const key = pointer.split("/$defs/")[1];
  if (!Object.hasOwn(definitions, key))
    throw new Error("Unknown schema definition " + pointer);
  return definitions[key];
}

function block(language, source) {
  return ["", "~~~" + language, source, "~~~", ""];
}

function argumentSchema(ref, definitions) {
  const schema = definition(ref.slice(1), definitions);
  return ["Arguments at `" + ref + "`", ...schemaBlock(schema)];
}
