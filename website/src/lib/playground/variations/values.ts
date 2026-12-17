import { demo, root } from "./demo.ts";

export const values = [
  demo(
    "constant-object",
    "Keep a literal field expression",
    { sku: "A123" },
    { $const: { $field: "sku" } },
    { $field: "sku" },
  ),
  demo(
    "constant-list",
    "Return a fixed list",
    null,
    { $const: ["red", "blue"] },
    ["red", "blue"],
  ),
  demo(
    "split-tags",
    "Split tags",
    "red,blue",
    {
      $transform: {
        name: "split-literal",
        value: root,
        params: { separator: "," },
      },
    },
    ["red", "blue"],
  ),
];
