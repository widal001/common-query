import { demo, root } from "./demo.ts";

const active = { $get: "active" };
const enabled = [active, { $get: "verified" }];

export const logic = [
  demo(
    "lookup-exact-key",
    "Look up a key containing a period",
    { code: "A.1", labels: { "A.1": "Approved" } },
    { $lookup: { value: { $get: "code" }, in: { $get: "labels" } } },
    "Approved",
  ),
  demo(
    "lookup-fallback",
    "Use a fallback for an unknown key",
    { code: "X", fallback: "Unknown" },
    {
      $lookup: {
        value: { $get: "code" },
        in: { $literal: { A: "Approved" } },
        else: { $get: "fallback" },
      },
    },
    "Unknown",
  ),
  demo(
    "decimal-comparison",
    "Compare decimal strings (experimental)",
    { amount: "100.00" },
    {
      $is: {
        left: { $get: "amount" },
        operator: "gt",
        right: "50.00",
        as: "decimal",
      },
    },
    true,
    ["typed-comparisons"],
  ),
  demo(
    "optional-checkbox",
    "Invert an unanswered checkbox",
    {},
    { $not: { $get: "agrees" } },
    true,
  ),
  demo(
    "like-code",
    "Match a product code",
    "AB-802",
    { $is: { left: root, operator: "like", right: "AB-___" } },
    true,
  ),
  demo(
    "has-null",
    "Find an explicit null",
    { label: null },
    { $exists: { $get: "label" } },
    true,
  ),
  demo(
    "missing-key",
    "Check a missing property",
    {},
    { $exists: { $get: "label" } },
    false,
  ),
  demo(
    "all-flags",
    "Require both flags",
    { active: true, verified: false },
    { $and: enabled },
    false,
  ),
  demo(
    "either-flag",
    "Accept either flag",
    { active: true, verified: false },
    { $or: enabled },
    true,
  ),
  demo("empty-any", "Check an empty list", [], { $or: root }, false),
  demo(
    "inactive",
    "Invert a property",
    { active: true },
    { $not: active },
    false,
  ),
  demo(
    "no-email",
    "Find a missing email",
    {},
    { $not: { $exists: { $get: "email" } } },
    true,
  ),
  demo(
    "membership",
    "Check a list of regions",
    "CA",
    { $is: { left: root, operator: "in", right: ["CA", "NY"] } },
    true,
  ),
  demo(
    "exact-match",
    "Match a status",
    "sent",
    { $is: { left: root, operator: "eq", right: "sent" } },
    true,
  ),
];
