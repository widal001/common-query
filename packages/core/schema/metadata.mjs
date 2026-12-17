import { getAutoDecoratorTargets } from "@typespec/compiler";
import { setExtension } from "@typespec/json-schema";

// Loaded only by the schema entry point. Metadata describes evaluation and
// never changes the validation rules generated from the vocabulary models.
export function $onValidate(program) {
  for (const decorator of ["expression", "evaluation"]) {
    const targets = getAutoDecoratorTargets(
      program,
      "CommonQuery.Semantics." + decorator,
    );
    for (const [target, { metadata }] of targets) {
      const fields = Object.entries(metadata).map(([key, value]) => [
        key,
        value?.valueKind === "EnumValue"
          ? (value.value.value ?? value.value.name)
          : value,
      ]);
      setExtension(program, target, "x-metadata", Object.fromEntries(fields));
    }
  }
}
