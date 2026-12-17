import type { Format } from "./format.js";

export const jsonFormat: Format<string> = {
  parse: JSON.parse,
  serialize(value) {
    const serialized = JSON.stringify(value);
    if (serialized === undefined) {
      throw new TypeError("Expected a JSON value.");
    }
    return serialized;
  },
};
