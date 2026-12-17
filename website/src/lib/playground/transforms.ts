import type { Transforms } from "@common-query/runtime";

function text(value: unknown) {
  if (typeof value !== "string") throw new Error("Expected a string");
  return value;
}

export const transforms: Transforms = {
  trim: (value) => text(value).trim(),
  "split-literal": (value, { separator }) => text(value).split(text(separator)),
};
