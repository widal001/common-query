import { expect, test } from "vitest";
import { compileDocument } from "./compile.js";

test("vocabulary models accept compatible expressions before schema emission", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    using CommonQuery.Vocabulary;
    const factors: Multiply = #{ $multiply: #{ $get: "factors" } };
    const total: Multiply = #{ $multiply: #[1, 2] };
    const rows: Filter = #{ $filter: #{ items: #[1], where: true } };
    const ordered: Is = #{ $is: #{ left: 1, operator: "lt", right: 2 } };
  `,
  );
  expect(program.diagnostics.map((d) => d.message)).toEqual([]);
});

for (const [target, value, expected] of [
  ["Multiply", "#{ $multiply: #{ $count: #[1] } }", "NumericListExpression"],
  ["Filter", "#{ $filter: #{ items: #[1], where: 9 } }", "BooleanExpression"],
  ["Is", '#{ $is: #{ left: 1, operator: "lt", right: "two" } }', "IsArguments"],
]) {
  test(target + " rejects incompatible operands in TypeSpec", async (t) => {
    const { program } = await compileDocument(
      t,
      "const check: CommonQuery.Vocabulary." + target + " = " + value + ";",
    );
    expect(program.diagnostics.map((d) => d.code)).toEqual(["unassignable"]);
    expect(program.diagnostics[0].message).toContain(expected);
  });
}
