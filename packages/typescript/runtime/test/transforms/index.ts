import type { Transforms } from "../../dist/index.js";
import { collections } from "./collections.js";
import { objects } from "./objects.js";
import { textTransforms } from "./text.js";

export const fixtureTransforms: Transforms = {
  ...collections,
  ...objects,
  ...textTransforms,
};
