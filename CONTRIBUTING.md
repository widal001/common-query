# Contributing Guidelines

Thanks for taking the time to contribute to CommonQuery. Please read our [Code of Conduct](CODE_OF_CONDUCT.md) before participating.

## How can I contribute?

### Report a bug

Search [existing issues](https://github.com/widal001/common-query/issues) before filing a new report. If you find a related issue, add any reproduction steps or context there. Otherwise, use the bug report template and include a minimal example, the package version, and what you expected to happen.

### Request new functionality

Search for related proposals, then use the feature request template. Describe the problem, who encounters it, and an example of the behavior you need.

### Contribute to the codebase

1. Discuss the change in an issue so reviewers have the relevant context.
2. Fork the repository and create a branch with a descriptive name.
3. Follow the [development guide](DEVELOPMENT.md) and run the checks for the packages you change.
4. Open a pull request against `main`, link the issue, and describe how you verified the change.
5. Use a [Conventional Commit](https://www.conventionalcommits.org/en/v1.0.0/) title, such as `feat(typespec): support mapping declarations`. Release Please uses the resulting commits to select version bumps and generate changelogs.
