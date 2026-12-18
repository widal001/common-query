import { test, expect } from "vitest";
import { evaluateQuery } from "../dist/index.js";

function run(query: unknown, input: unknown = {}) {
  return evaluateQuery({ commonQueryVersion: "0.1.0", query }, input);
}
test("like matches Unicode code points and escaped wildcards", () => {
  const match = (right: string) =>
    run({ $is: { left: "a🍐%", operator: "like", right } });
  expect(match("a_\\%")).toEqual({ present: true, value: true });
  expect(match("A%")).toEqual({ present: true, value: false });
  expect(() => match("a\\")).toThrow(/escape/);
});
test("sort breaks ties in order and puts null and missing last", () => {
  const input = [
    { a: null, b: 2 },
    { a: 3, b: 2 },
    { a: 3, b: 1 },
    { b: 3 },
    { a: 2, b: 0 },
  ];
  expect(
    run(
      {
        $sort: {
          items: { $get: "$$INPUT" },
          by: [
            { value: { $get: "a" }, order: "desc" },
            { value: { $get: "b" } },
          ],
        },
      },
      input,
    ),
  ).toEqual({ present: true, value: [2, 1, 4, 0, 3].map((i) => input[i]) });
});
test("literal dollar keys do not change scope", () => {
  expect(
    run(
      { $$result: { $get: "query.$field" }, other: { $get: "query.$$INPUT" } },
      { query: { $field: 1, $$INPUT: 2 } },
    ),
  ).toEqual({ present: true, value: { $result: 1, other: 2 } });
});
test("scalar and computed deductions preserve null and missing", () => {
  const minus = (minus: unknown) => ({ $subtract: { value: "10.1", minus } });
  expect(
    run(
      {
        a: minus("0.1"),
        b: minus({ $get: "fees" }),
        c: minus(null),
        d: minus({ $get: "absent" }),
      },
      { fees: ["1.1", 2] },
    ),
  ).toEqual({ present: true, value: { a: 10, b: 7, c: null, d: 10.1 } });
  expect(() => run(minus(""))).toThrow();
});
test("boolean lists are eager and if branches are lazy", () => {
  const bad = { $divide: { value: 1, by: 0 } };
  expect(() => run({ $or: [true, bad] })).toThrow();
  expect(run({ $if: { condition: true, then: 0, else: bad } })).toEqual({
    present: true,
    value: 0,
  });
});
