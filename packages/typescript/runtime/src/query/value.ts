/** An object parsed by an adapter or supplied directly by the caller. */
export type DataObject = Record<string, unknown>;

export function isDataObject(value: unknown): value is DataObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isBlank(value: unknown): boolean {
  return (
    value == null ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  );
}

/** Resolve missing array entries when a value crosses a JSON boundary. */
export function normalizeJson(value: unknown): unknown {
  if (Array.isArray(value))
    return value.map((item) => normalizeJson(item) ?? null);
  if (isDataObject(value))
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => [key, normalizeJson(item)]),
    );
  return value;
}
