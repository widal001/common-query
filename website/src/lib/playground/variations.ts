import { values } from "./variations/values.ts";
import { logic } from "./variations/logic.ts";
import { arithmetic } from "./variations/arithmetic.ts";
import { collections } from "./variations/collections.ts";

export const variations = [...values, ...logic, ...arithmetic, ...collections];
