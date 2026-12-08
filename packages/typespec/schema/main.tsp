import "@typespec/json-schema";
import "../lib/main.tsp";

@@TypeSpec.JsonSchema.jsonSchema(
  CommonQuery.Vocabulary.Query,
  "query.schema.json"
);
@@TypeSpec.JsonSchema.extension(
  CommonQuery.Vocabulary.Structure,
  "propertyNames",
  #{ pattern: "^(?!\\$)" }
);
