import { jsonFormat } from "./format-json.js";

/** Parse a serialized document into a JSON-compatible value and serialize it back. */
export interface Format<Serialized> {
  parse(source: Serialized): unknown;
  serialize(value: unknown): Serialized;
}

export function parseData(source: string): unknown;
export function parseData<Serialized>(
  source: Serialized,
  format: Pick<Format<Serialized>, "parse">,
): unknown;
export function parseData<Serialized>(
  source: Serialized,
  format?: Pick<Format<Serialized>, "parse">,
): unknown {
  return format ? format.parse(source) : jsonFormat.parse(source as string);
}

export function serializeData(value: unknown): string;
export function serializeData<Serialized>(
  value: unknown,
  format: Pick<Format<Serialized>, "serialize">,
): Serialized;
export function serializeData<Serialized>(
  value: unknown,
  format?: Pick<Format<Serialized>, "serialize">,
): Serialized | string {
  return format ? format.serialize(value) : jsonFormat.serialize(value);
}

/** The caller supplies the streams and controls their lifetime. */
export interface StreamFormat<
  Serialized,
  Input,
  Output,
> extends Format<Serialized> {
  read(source: Input): Promise<unknown>;
  write(value: unknown, target: Output): Promise<void>;
}
