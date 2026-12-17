import type { DataObject } from "./value.js";

/** A pure application-supplied operation on a decoded value. */
export type Transform = (value: unknown, params: DataObject) => unknown;
export type Transforms = Readonly<Record<string, Transform>>;
