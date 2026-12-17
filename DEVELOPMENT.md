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
- [x] `$$ROOT`, `$$CURRENT`, indexed and sliced paths, and shared nested-scope coverage.
- [x] Filter, stable sort, computed Boolean lists, array-length count, comparisons, presence-based `$exists`, arithmetic used by the fixtures, and named transform dispatch.
- [ ] Extend runtime coverage to vocabulary words without evaluation cases yet, including `$position`, `$match`, `$subtract`, and `$divide`. Add shared fixtures as their semantics solidify.
- [x] Check version compatibility, required capabilities, and declared transform contracts at the public evaluation boundary. Shared invalid fixtures exercise these checks across runtimes.

## Website

Use `pnpm docs:dev` for local development. The website builds core and the
TypeScript runtime before generating the expression pages. Edit the
[operator declarations](packages/core/lib/vocabulary/index.tsp) or the
[page template](website/scripts/render-expression.mjs). Restart the dev
server after changing those inputs to regenerate the pages. The generated
`website/src/content/docs/expressions/` and `website/public/reference/`
directories are ignored by Git.

Docs CI runs without deployment. When you're ready to publish to the `common-query-docs` Cloudflare Worker, set the repository Actions variable `DOCS_DEPLOY_ENABLED` to `true` to enable production deploys and PR previews. Set `DOCS_SITE_URL` for the canonical public URL.

Configure `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in the `cloudflare-production` and `cloudflare-preview` GitHub environments. Enable a workers.dev subdomain in the Cloudflare account and allow Workers Scripts edits for the deployment token. GitHub Actions runs the build and invokes Wrangler directly. A same-repository pull request gets a named preview on the same Worker. The preview updates on each push to the PR branch. Fork PRs run the CI checks. The Cloudflare Git integration can stay disconnected.

## Releases

Set the repository Actions variable `PACKAGE_RELEASE_ENABLED` to `true` when you're ready to start opening release PRs and publishing packages. Release Please creates separate release PRs from Conventional Commits. Configure `RELEASE_PLEASE_TOKEN` with a repository-scoped credential that can write contents and pull requests so release PRs trigger CI. Merging a release PR creates the component's GitHub release and tag. The publishing jobs run from those exact tags and use pnpm for JavaScript and uv for Python.

Configure npm trusted publishing for both npm packages with `release-please.yml` and the `npm` environment. Configure a PyPI trusted publisher for `common-query` with the same workflow and the `pypi` environment. Create the npm scope and claim the package names during registry setup.

Go reads the `packages/go/runtime/vX.Y.Z` tags directly from the repository. The Go module path assumes the repository will be published as `widal001/common-query`. If the destination changes before the first release, change the module path and repository links together.
