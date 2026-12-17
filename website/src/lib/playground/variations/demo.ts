import type { Example } from "../store";

export const root = { $field: "$$ROOT" };
export function demo(
  id: string,
  title: string,
  input: unknown,
  query: unknown,
  expected: unknown,
) {
  const example: Example = {
    id,
    title,
    input,
    query: { commonQueryVersion: "0.1.0", query },
    hint: "Edit the input or query to see how the result changes.",
  };
  return { ...example, expected };
}
