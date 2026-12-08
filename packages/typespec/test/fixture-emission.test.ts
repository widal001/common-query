import assert from "node:assert/strict";
import { globSync } from "node:fs";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { compile, NodeHost } from "@typespec/compiler";
import { test } from "vitest";
import { validateQuery, validator } from "./schema.js";

const fixtures = new URL("../../../fixtures/evaluation/", import.meta.url);
const paths = globSync(["valid/*/*/*/query.json", "proposed/*/query.json"], {
  cwd: fixtures,
}).sort();

assert.ok(paths.length, "Expected evaluation fixtures");
const authoredPaths = globSync(
  ["valid/*/*/*/query.tsp", "proposed/*/query.tsp"],
  {
    cwd: fixtures,
  },
).sort();
assert.deepEqual(
  authoredPaths,
  paths.map((path) => path.replace(/\.json$/, ".tsp")),
);

for (const path of authoredPaths)
  test(`compiles TypeSpec fixture ${path}`, async (t) => {
    const outputDir = await mkdtemp(join(tmpdir(), "common-query-fixture-"));
    t.onTestFinished(() => rm(outputDir, { recursive: true, force: true }));
    const source = new URL(path, fixtures);
    const program = await compile(NodeHost, fileURLToPath(source), {
      emit: ["@common-query/typespec"],
      outputDir,
    });

    const expected = JSON.parse(
      await readFile(new URL("query.json", source), "utf8"),
    );
    assert.ok(
      validateQuery(expected),
      validator.errorsText(validateQuery.errors),
    );
    const diagnostics = program.diagnostics.map(({ message }) => message);
    if (path === "proposed/letter-activity-rows/query.tsp") {
      // Position names the mapped list while the emitter only knows the item.
      assert.deepEqual(diagnostics, [
        "Field reference does not belong to the query source model.",
      ]);
      return;
    }

    assert.deepEqual(diagnostics, []);
    const output = join(outputDir, "@common-query/typespec");
    const files = await readdir(output);
    assert.equal(files.length, 1);
    const emitted = JSON.parse(await readFile(join(output, files[0]), "utf8"));
    assert.deepEqual(emitted, expected);
  });
