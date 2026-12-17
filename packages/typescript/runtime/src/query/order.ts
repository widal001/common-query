/** Compare numbers numerically and strings by Unicode code point. */
export function order(left: number | string, right: number | string): number {
  if (typeof left === "number" && typeof right === "number") {
    return left < right ? -1 : left > right ? 1 : 0;
  }
  if (typeof left !== "string" || typeof right !== "string")
    throw new TypeError("Expected matching key types");
  const a = Array.from(left);
  const b = Array.from(right);
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const delta = a[i].codePointAt(0)! - b[i].codePointAt(0)!;
    if (delta) return delta;
  }
  return a.length - b.length;
}
