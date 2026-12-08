import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default [
  { ignores: ["**/dist/", "**/.astro/", "**/.wrangler/"] },
  { ...js.configs.recommended, files: ["**/*.mjs", "**/*.ts"] },
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: ["**/*.ts"],
  })),
];
