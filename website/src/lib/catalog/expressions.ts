import { readFileSync } from "node:fs";

export interface Expression {
  name: string;
  description: string;
  category: string;
  example: string;
  arguments: Record<string, { description: string }>;
}

const { expressions }: { expressions: Expression[] } = JSON.parse(
  readFileSync("public/reference/reference.json", "utf8"),
);

export const groups = Object.entries(
  Object.groupBy(expressions, (item) => item.category),
).map(([id, items]) => ({
  id,
  title: id[0].toUpperCase() + id.slice(1),
  entries: items!
    .map(({ name, description, arguments: args }) => ({
      name,
      description,
      href: "/expressions/" + name.slice(1) + "/",
      keywords: Object.entries(args)
        .flatMap(([key, arg]) => [key, arg.description])
        .join(" "),
    }))
    .sort((a, b) => a.name.localeCompare(b.name)),
}));
export { expressions };
