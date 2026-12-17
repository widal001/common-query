import { isDataObject } from "./value.js";
import type { Transforms } from "./transform.js";
import { handlers } from "./handlers/index.js";

/** Walk the target shape, evaluating words and omitting missing object properties. */
export function evaluate(
  expression: unknown,
  scope: unknown,
  location: string,
  root: unknown,
  transforms: Transforms,
  index?: number,
): unknown {
  const child = (
    expression: unknown,
    scope: unknown,
    path: string,
    itemIndex = index,
  ) => evaluate(expression, scope, path, root, transforms, itemIndex);
  if (Array.isArray(expression)) {
    return expression.map(
      (item, index) => child(item, scope, `${location}[${index}]`) ?? null,
    );
  }
  if (!isDataObject(expression)) return expression;

  const keys = Object.keys(expression);
  const word = keys.find((key) => key.startsWith("$") && !key.startsWith("$$"));
  if (!word) {
    const fields = Object.entries(expression).map(
      ([key, value]) =>
        [
          key.startsWith("$$") ? key.slice(1) : key,
          child(value, scope, `${location}.${key}`),
        ] as const,
    );
    return Object.fromEntries(
      fields.filter(([, value]) => value !== undefined),
    );
  }

  if (keys.length !== 1) {
    throw new Error(`${location}: invalid or unsupported word ${word}`);
  }
  const handler = handlers.get(word);
  if (!handler) {
    throw new Error(`${location}: invalid or unsupported word ${word}`);
  }
  return handler(expression[word], {
    scope,
    index,
    root,
    location,
    transforms,
    evaluate: child,
  });
}
