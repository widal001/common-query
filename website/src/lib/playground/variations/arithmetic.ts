import { demo, root } from "./demo.ts";

export const arithmetic = [
  demo("halve", "Halve a number", 7, { $divide: { value: root, by: 2 } }, 3.5),
  demo(
    "third",
    "Divide by three",
    1,
    { $divide: { value: root, by: 3 } },
    1 / 3,
  ),
  demo(
    "discount",
    "Apply a discount",
    35,
    { $subtract: { value: root, minus: 5 } },
    30,
  ),
  demo(
    "negative",
    "Go below zero",
    4,
    { $subtract: { value: root, minus: [3, 2] } },
    -1,
  ),
  demo(
    "multiply-factors",
    "Multiply a list from the input",
    { factors: [2, 3, 4] },
    { $multiply: { $get: "factors" } },
    24,
  ),
  demo(
    "line-cost",
    "Calculate a line total",
    { price: 4, units: 3 },
    { $multiply: [{ $get: "price" }, { $get: "units" }] },
    12,
  ),
  demo(
    "percentage",
    "Calculate a percentage",
    80,
    { $multiply: [root, 0.15] },
    12,
  ),
  demo("nearest", "Round to an integer", 2.5, { $round: { value: root } }, 3),
  demo(
    "cents",
    "Round to cents",
    12.345,
    { $round: { value: root, places: 2 } },
    12.35,
  ),
];
