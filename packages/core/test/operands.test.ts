import { expect, test } from "vitest";
import { validateQuery } from "./schema.js";

const valid = (query: unknown) =>
  validateQuery({ commonQueryVersion: "0.1.0", query });
const get = { $get: "input" };
const count = { $count: get };
const found = { $exists: get };

test("one lookup can supply each expected result shape", () => {
  for (const query of [
    { $not: get },
    { $and: get },
    { $multiply: get },
    { $round: { value: get } },
    { $count: get },
    { $is: { left: get, operator: "like", right: get } },
    { $is: { left: get, operator: "lt", right: get } },
  ])
    expect(valid(query), JSON.stringify(query)).toBe(true);
});

test("known handler outputs and literal list items must match the receiving slot", () => {
  expect(valid({ $multiply: { $filter: { items: get, where: found } } })).toBe(
    true,
  );
  expect(valid({ $multiply: [count, "2.5"] })).toBe(true);
  expect(valid({ $multiply: count })).toBe(false);
  expect(valid({ $multiply: [found] })).toBe(false);
  expect(valid({ $multiply: { $literal: [{ $get: "x" }] } })).toBe(false);
  expect(valid({ $and: [count] })).toBe(false);
  expect(valid({ $filter: { items: get, where: count } })).toBe(false);
});

test("comparison operators constrain both operands", () => {
  const compare = (left: unknown, operator: string, right: unknown) =>
    valid({ $is: { left, operator, right } });
  expect(compare(found, "eq", count)).toBe(true);
  expect(compare(found, "in", [true])).toBe(true);
  expect(compare(get, "in", count)).toBe(false);
  expect(compare("text", "like", get)).toBe(true);
  expect(compare(count, "like", "%")).toBe(false);
  expect(compare(get, "like", found)).toBe(false);
  for (const op of ["gt", "gte", "lt", "lte"]) {
    expect(compare(count, op, 3)).toBe(true);
    expect(compare("a", op, "b")).toBe(true);
    expect(compare(count, op, "3")).toBe(false);
    expect(compare(found, op, get)).toBe(false);
  }
});
