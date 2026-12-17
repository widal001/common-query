import { demo, root } from "./demo.ts";

const active = { $field: "active" };
const enabled = [active, { $field: "verified" }];

export const logic = [
  demo(
    "has-null",
    "Find an explicit null",
    { label: null },
    { $exists: { $field: "label" } },
    true,
  ),
  demo(
    "missing-key",
    "Check a missing property",
    {},
    { $exists: { $field: "label" } },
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
    { $not: { $exists: { $field: "email" } } },
    true,
  ),
  demo(
    "membership",
    "Check a list of regions",
    "CA",
    { $compare: { value: root, op: "in", to: ["CA", "NY"] } },
    true,
  ),
  demo(
    "exact-match",
    "Match a status",
    "sent",
    { $compare: { value: root, op: "=", to: "sent" } },
    true,
  ),
];
