import { isDataObject } from "../value.js";
import type { EvaluationContext } from "./context.js";

const scopePrefix = /^\$\$(INPUT|CURRENT|INDEX)(?=$|\.|\[)/;
const step = /(?:([^.[\]]+)|\[("(?:[^"\\]|\\.)*")\]|\[(-?\d+)(?=\])\])/y;

/** Read a path from the item scope or the original input. */
export function evaluateGet(
  argument: unknown,
  context: EvaluationContext,
): unknown {
  const { scope, root, location } = context;
  if (typeof argument !== "string")
    throw new Error(`${location}: expected a field path`);
  const prefix = scopePrefix.exec(argument);
  let value =
    prefix?.[1] === "INPUT"
      ? root
      : prefix?.[1] === "INDEX"
        ? context.index
        : scope;
  let offset = prefix?.[0].length ?? 0;
  const badPath = () =>
    new Error(
      `${location}: unsupported field path ${JSON.stringify(argument)}`,
    );
  if (
    (!prefix && argument.startsWith("$$")) ||
    !argument ||
    (!offset && argument.startsWith("."))
  )
    throw badPath();

  while (offset < argument.length) {
    const separator = argument[offset];
    const dotted = separator === ".";
    if (offset && !dotted && separator !== "[") throw badPath();
    step.lastIndex = offset + Number(dotted);
    const match = step.exec(argument);
    if (!match || (dotted && !match[1])) throw badPath();
    offset = step.lastIndex;
    const [, key, quoted, index] = match;
    if (key !== undefined || quoted !== undefined) {
      const field: string = key ?? JSON.parse(quoted);
      value =
        isDataObject(value) && Object.hasOwn(value, field)
          ? value[field]
          : undefined;
    } else if (index !== undefined) {
      value = Array.isArray(value) ? value.at(Number(index)) : undefined;
    }
  }
  return value;
}
