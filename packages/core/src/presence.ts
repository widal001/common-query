import type { Type } from "@typespec/compiler";

/** Narrow T | null for mapping while preserving the original presence on output. */
export function presentType(type: Type | undefined) {
  if (type?.kind !== "Union") return type;
  const variants = [...type.variants.values()]
    .map((v) => v.type)
    .filter((t) => t.kind !== "Intrinsic" || t.name !== "null");
  return variants.length === 1 ? variants[0] : type;
}

export function preservePresence(
  source: unknown,
  mapping: unknown,
  optional: boolean,
  nullable: boolean,
) {
  const value = nullable
    ? {
        $if: {
          condition: { $is: { left: source, operator: "eq", right: null } },
          then: null,
          else: mapping,
        },
      }
    : mapping;
  return optional
    ? { $if: { condition: { $exists: source }, then: value } }
    : value;
}
