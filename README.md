# CommonQuery

CommonQuery is a language for describing queries and mappings across data sources. This repository houses its TypeSpec authoring tools, transformation runtimes, and documentation.

A query evaluates one decoded JSON input and produces at most one JSON value. An object mapping names the fields to build. A root expression can also return a scalar or an array.

## Repository layout

| Path | Purpose |
| --- | --- |
| [packages/typespec](packages/typespec) | `@common-query/typespec` models, decorators, compiler diagnostics, and JSON emitter |
| [packages/typescript/runtime](packages/typescript/runtime) | `@common-query/runtime` for TypeScript |
| [packages/python/runtime](packages/python/runtime) | `common-query` for Python |
| [packages/go/runtime](packages/go/runtime) | Go runtime module |
| [fixtures](fixtures) | Shared test inputs for the language implementations |
| [website](website) | Astro Starlight documentation |

Use the [TypeSpec guide](website/src/content/docs/typespec.md) to author queries
or follow the [worked examples](website/src/content/docs/typespec-examples.md)
from TypeSpec to emitted JSON and evaluated results. The [runtime guide](website/src/content/docs/runtimes.md)
shows how to run a query in each language. See the [CommonQuery specification](SPEC.md)
for the grammar and runtime interfaces.

## Getting started

With Node.js 26 and pnpm installed, run `pnpm install`, then `pnpm build` and `pnpm test`. Run `pnpm docs:dev` for the documentation site. See [Development](DEVELOPMENT.md) for Python, Go, and deployment setup.

Please read the [contributing guidelines](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md) before opening an issue or pull request. CommonQuery is available under the [MIT License](LICENSE).
