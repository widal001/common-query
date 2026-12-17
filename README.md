# CommonQuery

CommonQuery lets you describe a data transformation once in JSON and run it in TypeScript, Python, or Go. You can also write the query in TypeSpec to check field names and types before emitting JSON.

## Try a query

Suppose an inventory feed gives you a list of rows and you need only the product codes.

```json
[{"item_code":"A123","quantity":4},{"item_code":"B456","quantity":12}]
```

This query uses `$each` to visit every row in the input (`$$INPUT`). Inside `return`, `$get` reads the current row's `item_code`.

```json
{
  "commonQueryVersion": "0.1.0",
  "query": {
    "$each": {
      "items": { "$get": "$$INPUT" },
      "return": { "$get": "item_code" }
    }
  }
}
```

The result is `["A123", "B456"]`. Change `item_code` to `quantity` to get `[4, 12]`.

From a checkout with Node.js 26 and pnpm installed, run the local playground.

```sh
pnpm install --frozen-lockfile
pnpm docs:dev
```

Open [the local playground](http://localhost:4321/playground/) and select **Pluck field values**. The same [example files](fixtures/evaluation/valid/array/array/pluck-field-values) include the TypeSpec source and expected output.

Browse the [searchable expression reference](https://commonquery.dev/expressions/) to explore the runtime handlers by category. Each page includes runnable examples, TypeSpec usage and the corresponding fragment of the [full query schema](https://commonquery.dev/reference/schema/Query.json).

## Repository layout

| Path | Purpose |
| --- | --- |
| [packages/core](packages/core) | `@common-query/core` models, decorators, compiler diagnostics, and JSON emitter |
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

## Development

After installing dependencies, run `pnpm build` and `pnpm test`. See [Development](DEVELOPMENT.md) for Python, Go, and deployment setup.

Please read the [contributing guidelines](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md) before opening an issue or pull request. CommonQuery is available under the [MIT License](LICENSE).
