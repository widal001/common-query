import { demo, root } from "./demo.ts";

const active = { $get: "active" };
const enabled = [active, { $get: "verified" }];

export const logic = [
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
