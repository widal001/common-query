/** Collect required capabilities from evaluated expression syntax. */
export function expressionFeatures(query: unknown): string[] {
  const features = new Set<string>();
  function visit(value: unknown) {
    if (Array.isArray(value)) {
      value.forEach(visit);
    } else if (value && typeof value === "object") {
      if (Object.hasOwn(value, "$literal")) return;
      const fields = value as Record<string, unknown>;
      const comparison = fields.$is;
      if (comparison && typeof comparison === "object" && "as" in comparison)
        features.add("typed-comparisons");
      if ("$transform" in fields) {
        const transform = fields.$transform as { value: unknown };
        visit(transform.value);
      } else {
        Object.values(fields).forEach(visit);
      }
    }
  }
  visit(query);
  return [...features];
}
