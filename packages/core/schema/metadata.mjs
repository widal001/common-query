import { getAutoDecoratorTargets } from "@typespec/compiler";
import { setExtension } from "@typespec/json-schema";

// Metadata describes evaluation and maturity independently of validation.
export function $onValidate(program) {
  const entries = new Map();
  for (const decorator of ["expression", "evaluation", "maturity"]) {
    const targets = getAutoDecoratorTargets(
      program,
      "CommonQuery.Semantics." + decorator,
    );
    for (const [target, args] of targets) {
      const metadata =
        decorator === "maturity" ? { status: args.status } : args.metadata;
      const fields = Object.entries(metadata).map(([key, value]) => [
        key,
        value?.valueKind === "EnumValue"
          ? (value.value.value ?? value.value.name)
          : value,
      ]);
      entries.set(target, {
        ...entries.get(target),
        ...Object.fromEntries(fields),
      });
    }
  }
  for (const [target, metadata] of entries)
    setExtension(program, target, "x-metadata", metadata);
}
