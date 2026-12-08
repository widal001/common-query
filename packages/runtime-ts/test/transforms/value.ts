import assert from "node:assert/strict";
import type { DataObject } from "../../dist/index.js";

export function object(value: unknown): DataObject {
  assert.ok(value && typeof value === "object" && !Array.isArray(value));
  return value as DataObject;
}

export function list(value: unknown): unknown[] {
  assert.ok(Array.isArray(value));
  return value;
}

export function text(value: unknown): string {
  assert.ok(typeof value === "string");
  return value;
}

export function number(value: unknown): number {
  assert.ok(typeof value === "number" && Number.isFinite(value));
  return value;
}
