import { demo, root } from "./demo.ts";

export const collections = [
  demo("count-empty", "Count an empty list", [], { $count: root }, 0),
  demo(
    "count-null",
    "Include blank entries",
    [1, null, ""],
    { $count: root },
    3,
  ),
  demo(
    "positive",
    "Keep positive numbers",
    [-2, 0, 3, 5],
    {
      $filter: {
        items: root,
        where: {
          $is: { left: { $get: "$$CURRENT" }, operator: "gt", right: 0 },
        },
      },
    },
    [3, 5],
  ),
  demo(
    "sort-numbers",
    "Sort numbers",
    [8, 2, 5],
    { $sort: { items: root } },
    [2, 5, 8],
  ),
];
