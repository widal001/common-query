import type { Example } from "../store";

export const root = { $get: "$$INPUT" };
export function demo(
  id: string,
  title: string,
  input: unknown,
  query: unknown,
  expected: unknown,
  features?: string[],
) {
  const example: Example = {
    id,
    title,
    input,
    query: {
      commonQueryVersion: "0.1.0",
      query,
      ...(features && { requires: { features } }),
    },
    hint: "Edit the input or query to see how the result changes.",
  };
  return { ...example, expected };
}
