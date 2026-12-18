import { groups } from "./src/lib/catalog/expressions.ts";
import process from "node:process";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: process.env.DOCS_SITE_URL || undefined,
  integrations: [
    starlight({
      title: "CommonQuery",
      description: "Author queries and mappings across data sources.",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/widal001/common-query",
        },
      ],
      customCss: ["./src/styles/custom.css"],
      sidebar: [
        {
          label: "Welcome",
          items: [
            { label: "Getting started", slug: "getting-started" },
            { label: "Playground", slug: "playground" },
          ],
        },
        {
          label: "Expressions",
          items: [
            { label: "Browse expressions", slug: "expressions" },
            { label: "Proposed vocabulary", slug: "proposals" },
            ...groups.map(({ title, entries }) => ({
              label: title,
              items: entries.map(({ name, href }) => ({
                label: name,
                link: href,
              })),
            })),
          ],
        },
        {
          label: "Reference",
          items: [
            { label: "Paths and scopes", slug: "paths" },
            { label: "TypeSpec", slug: "typespec" },
            { label: "TypeSpec examples", slug: "typespec-examples" },
            { label: "Runtimes", slug: "runtimes" },
          ],
        },
      ],
    }),
  ],
});
