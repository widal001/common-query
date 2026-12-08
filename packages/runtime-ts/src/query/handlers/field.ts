import { isDataObject } from "../../document/index.js";
import type { EvaluationContext } from "./context.js";

const scopePrefix = /^\$\$(ROOT|CURRENT)(?=$|\.|\[)/;
const step =
  /(?:([^.[\]$]+)|\[("(?:[^"\\]|\\.)*")\]|\[(-?\d+)(?=\])\]|\[(-?\d+)?:(-?\d+)?\])/y;

/** Read a path from the item scope or the original input. */
export function evaluateField(
  argument: unknown,
  context: EvaluationContext,
): unknown {
  const { scope, root, location } = context;
  if (typeof argument !== "string")
    throw new Error(`${location}: expected a field path`);
  const prefix = scopePrefix.exec(argument);
  let value = prefix?.[1] === "ROOT" ? root : scope;
  let offset = prefix?.[0].length ?? 0;
  const badPath = () =>
    new Error(
      `${location}: unsupported field path ${JSON.stringify(argument)}`,
    );
  if (!argument || (!offset && argument.startsWith("."))) throw badPath();

  while (offset < argument.length) {
    const separator = argument[offset];
    const dotted = separator === ".";
    if (offset && !dotted && separator !== "[") throw badPath();
    step.lastIndex = offset + Number(dotted);
    const match = step.exec(argument);
    if (!match || (dotted && !match[1])) throw badPath();
    offset = step.lastIndex;
    const [, key, quoted, index, start, end] = match;
    if (key !== undefined || quoted !== undefined) {
      const field: string = key ?? JSON.parse(quoted);
      value =
        isDataObject(value) && Object.hasOwn(value, field)
          ? value[field]
          : undefined;
    } else if (index !== undefined) {
      value = Array.isArray(value) ? value.at(Number(index)) : undefined;
    } else {
      if (offset !== argument.length) throw badPath();
      value = Array.isArray(value)
        ? value.slice(
            start ? Number(start) : undefined,
            end ? Number(end) : undefined,
          )
        : undefined;
    }
  }
  return value;
}
