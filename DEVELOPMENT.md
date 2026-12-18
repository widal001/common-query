# Development

Install Node.js 26, pnpm 12, uv, and Go. The root pnpm workspace contains the TypeSpec package, the TypeScript runtime, and the docs site. Run JavaScript installs and checks from the workspace root. Shared tooling versions are pinned in the workspace catalog. Generate and commit `pnpm-lock.yaml` with `pnpm install` on a machine with registry access. The GitHub Actions setup uses a frozen install once that file exists.

The website uses TypeScript 6 for compatibility with Astro's embedded-language checker. The standalone TypeScript runtime uses TypeScript 7.

## Checks

Run these from the repository root.

```sh
pnpm install
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm --filter @common-query/website check
(cd packages/python/runtime && uv run ruff check . && uv run ruff format --check . && uv run pytest && uv build)
(cd packages/go/runtime && go vet ./... && go test ./...)
```

Use `pnpm format` for TypeScript and `uv run ruff format .` from the Python package for Python. The JavaScript packages emit ES modules, and Vitest runs their TypeScript suites. The Python development group supplies Ruff and pytest.

See the [fixture guide](fixtures/README.md) for adding cross-runtime cases and serializations. The TypeSpec build generates a Draft 2020-12 JSON Schema for queries from its vocabulary models. The schema tests check the shared valid and invalid queries against it.

## Query implementation backlog

The [draft spec](SPEC.md) records the grammar. The [fixture index](fixtures/evaluation/valid/README.md) records the shared executable cases and the application transforms they require.

### TypeSpec authoring and schemas

- [x] Emit `Filter` and `Sort`, accept computed Boolean lists in `And` and `Or`, and type-check list expressions passed to `Count`.
- [x] Validate the versioned query envelope and general root expressions with the public schema.
- [x] Compile and validate all shared evaluation fixtures through the public TypeSpec authoring API.

### Runtime conformance in TypeScript, Python, and Go

All three runtimes execute the shared saved-query cases through their public evaluation APIs. Test hosts register the requested transforms. The production runtimes expose the same registration interface to callers.

- [x] General decoded JSON evaluation, separate presence information, and one public evaluation entry point per runtime.
- [x] `$$INPUT`, `$$CURRENT`, `$$INDEX`, indexed paths and quoted keys, and shared nested-scope coverage.
- [x] Filter, stable sort, computed Boolean lists, array-length count, comparisons, presence-based `$exists`, arithmetic used by the fixtures, and named transform dispatch.
- [ ] Extend runtime coverage to proposed vocabulary as its semantics solidify.
- [x] Check version compatibility, required capabilities, and declared transform contracts at the public evaluation boundary. Shared invalid fixtures exercise these checks across runtimes.

## Website

Use `pnpm docs:dev` for local development. The website builds core and the
TypeScript runtime before generating the expression pages. Edit the
[operator declarations](packages/core/lib/vocabulary/index.tsp) or the
[page template](website/scripts/render-expression.mjs). Restart the dev
server after changing those inputs to regenerate the pages. The generated
`website/src/content/docs/expressions/` and `website/public/reference/`
directories are ignored by Git.

### Website follow-up

- [ ] Move per-expression page rendering from `website/scripts/render-expression.mjs`
  into typed Astro components or TypeScript modules under `website/src/components/`.
  Keep expression pages available during `astro dev` hot reloads, with editor
  syntax highlighting and IntelliSense for the page layout.

### Website deployment

Docs CI runs independently of deployment. To enable publishing to the
`common-query-docs` Worker from GitHub Actions, configure the following
settings in GitHub.

1. Create the `cloudflare-production` environment and restrict it to `main`.
2. Add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as environment
   secrets. Scope the token to Workers Scripts edits for the target account.
3. Set the repository Actions variable `DOCS_DEPLOY_ENABLED` to `true`.
   Run **Deploy docs** on `main` for the first deployment. Subsequent
   changes to the website or its build inputs on `main` trigger deployment.
   Production uses `https://commonquery.dev` unless `DOCS_SITE_URL` overrides it.

For optional same-repository PR previews, configure the same secret names
in a separate `cloudflare-preview` environment, enable workers.dev, and set
`DOCS_PREVIEW_ENABLED` to `true`. Fork PRs run CI only.

For a local production build and deployment check without publishing, run

```sh
DOCS_SITE_URL=https://commonquery.dev pnpm --filter @common-query/website build
pnpm --filter @common-query/website exec wrangler deploy --dry-run
```

## Releases

Set the repository Actions variable `PACKAGE_RELEASE_ENABLED` to `true` when you're ready to start opening release PRs and publishing packages. Release Please creates separate release PRs from Conventional Commits. Configure `RELEASE_PLEASE_TOKEN` with a repository-scoped credential that can write contents and pull requests so release PRs trigger CI. Merging a release PR creates the component's GitHub release and tag. The publishing jobs run from those exact tags and use pnpm for JavaScript and uv for Python.

Configure npm trusted publishing for both npm packages with `release-please.yml` and the `npm` environment. Configure a PyPI trusted publisher for `common-query` with the same workflow and the `pypi` environment. Create the npm scope and claim the package names during registry setup.

Go reads the `packages/go/runtime/vX.Y.Z` tags directly from the repository. The Go module path assumes the repository will be published as `widal001/common-query`. If the destination changes before the first release, change the module path and repository links together.
