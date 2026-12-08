import type { DataObject } from "../document/index.js";

/** A pure application-supplied operation on a decoded value. */
export type Transform = (value: unknown, params: DataObject) => unknown;
export type Transforms = Readonly<Record<string, Transform>>;
