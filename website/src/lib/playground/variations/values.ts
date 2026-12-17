import { demo, root } from "./demo.ts";

export const values = [
  demo(
    "constant-object",
    "Keep a literal field expression",
    { sku: "A123" },
    { $literal: { $get: "sku" } },
    { $get: "sku" },
  ),
  demo(
    "constant-list",
    "Return a fixed list",
    null,
    { $literal: ["red", "blue"] },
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
