# Contributing

chanx-js is a pnpm monorepo. [AGENTS.md](AGENTS.md) maps the packages and holds the code
conventions, for people and coding agents alike; [docs/design.md](docs/design.md)
explains why things are built the way they are. This file is the workflow: setting up,
checking a change, and releasing it.

## Setup

Node 20 or later, and pnpm at the version `package.json` pins
(`corepack enable` picks it up):

```bash
pnpm install
pnpm check    # lint, format, typecheck, test
```

No build is needed first: tests and typecheck read each workspace package's TypeScript
source through the `@chanx-js/source` export condition.

## Everyday commands

| Command                       | What it does                                                       |
| ----------------------------- | ------------------------------------------------------------------ |
| `pnpm check`                  | Lint, format, typecheck and test: run it before you push           |
| `pnpm test --project server`  | One package's tests (`client:solid` holds the Solid binding)       |
| `pnpm test <path>`            | One test file or directory                                         |
| `pnpm coverage`               | Tests with coverage; the HTML report lands in `coverage/`          |
| `pnpm lint:fix`, `format:fix` | Fix what ESLint and Prettier can                                   |
| `pnpm build`                  | Build every package, and the docs site                             |
| `pnpm check:conformance`      | Regenerate the clients from chanx's sandbox schema; fails on drift |
| `pnpm docs:dev`, `docs:build` | The docs site; TypeDoc warnings and dead links fail the build      |

## Tests beyond the default run

**Redis.** The layer and server tests against Redis run only with `REDIS_URL` set; two
servers exercise sharding:

```bash
docker compose up -d
REDIS_URL=redis://localhost:6389 REDIS_URL_2=redis://localhost:6390 pnpm test --project layers --project server
```

**Redis Sentinel.** The Sentinel tests, failover included, need a master, a replica and a
sentinel, behind a Compose profile so the usual `up` skips them:

```bash
docker compose --profile sentinel up -d
REDIS_SENTINEL=localhost:26379 pnpm test --project layers
```

**Bun and Deno.** A smoke script runs the built packages on each runtime, through its
crossws and Hono adapters:

```bash
pnpm build
pnpm --filter @chanx-js/server smoke:bun    # or smoke:deno
```

**Python chanx.** Where chanx-js mirrors chanx (wire format, error reasons, group names,
AsyncAPI), expected values come from running chanx, not from reading its source.

CI runs all of these on every pull request and push to `main`: lint and typecheck, one
test job per package, Redis and Sentinel, Bun and Deno, conformance, and the docs build.

## Making a change

Commits follow [Conventional Commits](https://www.conventionalcommits.org):
`feat(server): ...`, `fix(client): ...`, `docs: ...`, `test: ...`, `ci: ...`, imperative
and lowercase.

A change a user of a published package would notice comes with a **changeset**:

```bash
pnpm changeset
```

It asks which packages changed, whether each is a `patch` (a fix) or a `minor` (a
feature), and for a line for their changelogs. Commit the file it writes in
`.changeset/` with the change. Never choose `major`: see [Versions](#versions).

Tests, docs, CI and refactors that change nothing for a user need no changeset.

## Releasing

Maintainers release when they choose to, from `main`:

```bash
pnpm version-packages
git show            # read the bumps and changelogs
git push
```

`pnpm version-packages` turns the pending changesets into version bumps, only for the
packages they name, writes each package's `CHANGELOG.md`, and commits those files as
`chore: version packages`. Nothing else you have staged goes into that commit. With no
pending changesets it stops before committing.

Read the commit before you push it. To change a changelog line, edit it and
`git commit --amend`. To start over, `git reset --keep HEAD~1` brings the changesets
back and keeps your other local changes.

The push runs the Publish workflow, which checks the whole repo, builds the packages,
publishes each version not yet on npm (with provenance, through npm's trusted
publishing), tags and releases it on GitHub, and deploys the docs. A push with nothing
new to publish skips all of that.

To deploy only the docs, for a fix between releases, run the Docs workflow by hand from
the Actions tab.

### Versions

The major version is `contract * 100 + api`: 201 is chanx contract 2, API 1
([how versions work](https://chanx.dev/#versions)). Each package versions on its own, and
packages depend on each other by caret range.

| Change                                                  | Changeset | Result from 201.4.2 |
| ------------------------------------------------------- | --------- | ------------------- |
| A fix                                                   | `patch`   | 201.4.3             |
| A feature, or a wire addition older peers ignore safely | `minor`   | 201.5.0             |
| A breaking change to the package's API                  | `major`   | 202.0.0             |

A `major` of `@chanx-js/server` or `@chanx-js/layers` leaves the caret range of the
packages that depend on it, so Changesets releases those too, as a patch.

`pnpm check:versions` runs in `pnpm version-packages` and `pnpm release`, and refuses a
major ending in 00. A new contract is not a changeset: it is released by every
implementation together ([how](https://chanx.dev/#versions)), here by setting each version
to `301.0.0` by hand and committing as `chore: version packages`.

## Adding a package

A new package under `packages/` needs:

- [ ] `package.json` with `files`, `license`, `repository`, and an `exports` map whose
      entries start with `"@chanx-js/source": "./src/....ts"`
- [ ] a `LICENSE` copy and a `README.md`
- [ ] a `typedoc.json`, and the package in `docs/typedoc.json`'s `entryPoints`
- [ ] a Vitest project in `vitest.config.ts`, and that project in CI's test matrix in
      `.github/workflows/ci.yml`
- [ ] its row in AGENTS.md's package table
- [ ] internal dependencies as `workspace:^`

Its first version is published by hand, because npm's trusted publishing needs the
package to exist:

```bash
pnpm build
cd packages/<name> && pnpm publish --access public
```

npm holds a new name for review for a few minutes before releasing it. Then, on npmjs.com,
add the package's trusted publisher: GitHub Actions, repository
`chanx-dev/chanx-js`, workflow `publish.yml`, environment `deploy`. From then on,
releases publish it.
