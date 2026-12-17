import "@typespec/json-schema";
import "../lib/main.tsp";
import "./metadata.mjs";
import "./examples.mjs";

@@TypeSpec.JsonSchema.jsonSchema(
  CommonQuery.Vocabulary.Query,
  "Query.json"
);
@@TypeSpec.JsonSchema.extension(
  CommonQuery.Vocabulary.Structure,
  "propertyNames",
  #{ pattern: "^(?!\\$(?!\\$))" }
);
