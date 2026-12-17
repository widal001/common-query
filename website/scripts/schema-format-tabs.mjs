export function schemaFormatTabs(expression, query, definitions) {
  const { name, schemaRef, typeSpec } = expression;
  const pointer = schemaRef.split("#")[1];
  const schema = definition(pointer, definitions);
  const argumentRef = schema.properties[name].$ref;

  return [
    '<Tabs syncKey="expression-format">',
    '<TabItem label="Example">',
    ...block("json", JSON.stringify(query, null, 2)),
    "</TabItem>",
    '<TabItem label="JSON Schema">',
    "",
    "Definition `" +
      pointer +
      "` in the [query schema](/reference/schema/Query.json).",
    ...block("json", JSON.stringify(schema, null, 2)),
    ...(argumentRef && expression.argumentStyle === "named"
      ? argumentSchema(argumentRef, definitions)
      : []),
    '<a href="/reference/schema/Query.json" download>Download JSON Schema</a> · [Expression metadata](/reference/reference.json)',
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
  return [
    "Arguments at `" + ref + "`",
    ...block("json", JSON.stringify(schema, null, 2)),
  ];
}
