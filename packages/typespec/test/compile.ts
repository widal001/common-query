import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { TestContext } from "vitest";
import { compile, NodeHost } from "@typespec/compiler";

export async function compileDocument(t: TestContext, declarations: string) {
  const directory = await mkdtemp(join(import.meta.dirname, "compile-"));
  t.onTestFinished(() => rm(directory, { recursive: true, force: true }));
  const scope = join(directory, "node_modules", "@common-query");
  await mkdir(scope, { recursive: true });
  await symlink(
    resolve(import.meta.dirname, ".."),
    join(scope, "typespec"),
    "junction",
  );
  const main = join(directory, "main.tsp");
  await writeFile(
    main,
    'import "@common-query/typespec";\nusing CommonQuery;\n' + declarations,
  );
  const program = await compile(NodeHost, main, {
    emit: ["@common-query/typespec"],
    outputDir: directory,
  });
  return { program, output: join(directory, "@common-query/typespec") };
}
