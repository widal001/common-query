import { demo, root } from "./demo.ts";

export const arithmetic = [
  demo(
    "line-cost",
    "Calculate a line total",
    { price: 4, units: 3 },
    { $multiply: [{ $field: "price" }, { $field: "units" }] },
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
