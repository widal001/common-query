import { jsonCodec } from "./formats/json.js";

/** Converts an encoded source to and from decoded JSON-compatible values. */
export interface DataCodec<Encoded> {
  decode(source: Encoded): unknown;
  encode(value: unknown): Encoded;
}

export function parseData(source: string): unknown;
export function parseData<Encoded>(
  source: Encoded,
  codec: Pick<DataCodec<Encoded>, "decode">,
): unknown;
export function parseData<Encoded>(
  source: Encoded,
  codec?: Pick<DataCodec<Encoded>, "decode">,
): unknown {
  return codec ? codec.decode(source) : jsonCodec.decode(source as string);
}

export function serializeData(value: unknown): string;
export function serializeData<Encoded>(
  value: unknown,
  codec: Pick<DataCodec<Encoded>, "encode">,
): Encoded;
export function serializeData<Encoded>(
  value: unknown,
  codec?: Pick<DataCodec<Encoded>, "encode">,
): Encoded | string {
  return codec ? codec.encode(value) : jsonCodec.encode(value);
}
