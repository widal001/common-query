import type { DataCodec } from "../codec.js";

export const jsonCodec: DataCodec<string> = {
  decode: JSON.parse,
  encode(value) {
    const encoded = JSON.stringify(value);
    if (encoded === undefined) {
      throw new TypeError("Expected a JSON value.");
    }
    return encoded;
  },
};
