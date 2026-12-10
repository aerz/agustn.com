# Deployment

Last verified: 2026-12-10 against the workflow files and the live site.
Cloudflare and GitHub account settings are not verifiable from the repository.

This is the runbook for production. It covers the normal deploy, verification,
rollback, failure triage and the external state that is not in the repository.

Source of truth:

- `.github/workflows/deploy.yml` - build, deploy and smoke test.
- `.github/workflows/refresh.yml` - weekly rebuild.
- `wrangler.jsonc` - Worker name, assets and custom domain.
- `package.json`, `.node-version` - build environment.
- `src/lib/siteMetadata.js` - footer metadata; requires full Git history.

Do not deploy unless the user explicitly asks for it.

## What production is

| Piece              | Value                                                    |
| ------------------ | -------------------------------------------------------- |
| Host               | Cloudflare Workers, Worker `agustn-com`                  |
| Content            | Static assets from `dist/`                               |
| Domain             | `agustn.com`, custom domain in `wrangler.jsonc`          |
| `www`              | Cloudflare Redirect Rule to the apex, not a Worker route |
| `workers.dev`      | Disabled (`workers_dev: false`)                          |
| 404                | `dist/404.html` via `not_found_handling: "404-page"`     |
| Build data         | GitHub contribution graph scraped at build time          |
| Runtime            | No server, database or bindings                          |
| GitHub environment | `production`                                             |
| Secret / variable  | `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`         |
| DNS                | Cloudflare, outside the repository                       |

The Worker serves the static build. There is no process to restart and no
runtime state to migrate.

Deployments run in the `production` environment, whose branch policy allows only
`deploy`. Administrators can bypass that policy, and `deploy` has no branch
protection. Anyone with push access to `deploy` can deploy. Recommended: disable
the admin bypass and add a ruleset to `deploy` that blocks force-pushes and
deletion, so the fast-forward invariant is enforced.

## How a deploy happens

```text
main --fast-forward--> deploy --push--> GitHub Actions
                                         |- pnpm install --frozen-lockfile
                                         |- pnpm build (astro check + astro build)
                                         |- pnpm exec wrangler deploy
                                         '- curl https://agustn.com
```

| Trigger                                  | What happens                                                    |
| ---------------------------------------- | --------------------------------------------------------------- |
| Push to `deploy`                         | Normal production deploy.                                       |
| `workflow_dispatch` on `deploy`          | Rebuild and deploy the current tip without a new commit.        |
| `refresh.yml` schedule, Monday 06:00 UTC | Dispatches `deploy.yml` on `deploy` to refresh build-time data. |
| `refresh.yml` manual dispatch            | Same, on demand.                                                |

`refresh.yml` runs from `main` but dispatches `deploy`, so it deploys the
`deploy` tip, not `main`.

Deploys share the `production-deploy` concurrency group with
`cancel-in-progress: false`. A newer push queues behind an in-flight deploy; it
does not cancel it.

Keep the workflow's action SHA pins and `persist-credentials: false`; do not
replace them with tags or enable persisted credentials.

## Preconditions

- The development environment from `README.md` is active (`nix develop`, or
  Node 24 and pnpm).
- `gh auth status` succeeds and has access to the repository.
- The commit you are about to deploy contains everything you intend to ship.
  CI builds the commit at the tip of `deploy`; uncommitted and untracked files
  are not shipped.
- `deploy` is a release pointer and must not have commits that `main` does not.
  The branch check in step 1 of "Normal deploy" covers this.
- Only relevant when you run `pnpm build` locally: the repository must not be
  shallow. `git rev-parse --is-shallow-repository` must print `false`;
  `src/lib/siteMetadata.js` throws on a shallow clone. CI checks out full
  history with `fetch-depth: 0`.
- `pnpm check` passes locally. `pnpm build` is optional locally because CI runs
  it, but run it when the change touches build-time code.

## Normal deploy

1. Inspect the tree and the branches:

```sh
git status --short
git switch main
git pull --ff-only
git fetch origin
git rev-list --left-right --count main...origin/deploy
```

`0 0` means `main` and `origin/deploy` point at the same commit. `N 0` means
`main` is ahead and the push below fast-forwards `deploy`. A non-zero second
number means `deploy` has commits that `main` does not; stop and do not
force-push.

2. Run the local checks:

```sh
pnpm install --frozen-lockfile
pnpm check
```

3. Push `main`, then fast-forward `deploy`:

```sh
git push origin main
git push origin main:deploy
```

The second push is the deploy trigger. It must fast-forward; a rejection means
`deploy` diverged.

4. Find the run for the commit you just pushed and watch it:

```sh
sha=$(git rev-parse HEAD)
gh run list --workflow deploy.yml --branch deploy --commit "$sha" \
  --json databaseId,headSha,status,conclusion
```

If no run appears yet, wait a few seconds and repeat; GitHub creates the run
asynchronously. The `--commit` filter can return more than one run if the same
commit was dispatched or refreshed; pick the newest run for the push, confirm
its `headSha` is `$sha`, then:

```sh
gh run watch <run-id> --exit-status
```

`--exit-status` makes the command fail if the run fails.

5. If the run fails, read the failed step:

```sh
gh run view <run-id> --log-failed
```

## Verify

The workflow's smoke test only checks that `https://agustn.com` returns a
successful response. Verify the rest by hand.

Hard checks:

```sh
curl --fail --silent --show-error --location --output /dev/null https://agustn.com
curl --fail --silent --show-error --location --output /dev/null https://agustn.com/writing/
```

- The run is green and its head SHA is the commit you intended to deploy.
- A second page loads, not just `/`.

Advisory checks:

```sh
curl --fail --silent --show-error --location https://agustn.com | grep -q 'data-contributions-graph'
```

- The graph check is advisory. If GitHub was unavailable during the build, the
  graph is omitted and the build still succeeds. Re-run the workflow or wait for
  the weekly refresh; do not treat it as a failed deploy.
- After domain or DNS changes, check that `https://www.agustn.com` redirects to
  `https://agustn.com`:

```sh
curl --silent --show-error --output /dev/null --dump-header - https://www.agustn.com | grep -i '^location:'
```

- When investigating a deploy, the Cloudflare dashboard shows the new
  deployment for `agustn-com`.

The footer shows the commit count and the last commit date from the deployed
commit. A deploy does not change them unless the commit changes.

## Rollback

Prefer a revert. It keeps `deploy`, `main` and production aligned and goes
through the same build and smoke test.

1. Identify the bad commit and the last good one:

```sh
git fetch origin
git log --oneline -10 origin/deploy
```

2. Revert the bad commit on `main`:

```sh
git switch main
git pull --ff-only
git revert <bad-sha>
git push origin main
git push origin main:deploy
```

3. Watch the new run and verify as in the normal deploy.

For an immediate emergency rollback in Cloudflare, while the revert is being
prepared:

```sh
pnpm exec wrangler versions list
pnpm exec wrangler deployments list
pnpm exec wrangler rollback <version-id> --message "Rollback: <reason>" --yes
```

Omit `<version-id>` to roll back to the version before the current one.

This needs Cloudflare credentials: `pnpm exec wrangler login`, or
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the environment. The
dashboard path is Workers & Pages -> `agustn-com` -> Deployments -> Rollback.

A Cloudflare rollback creates a new deployment but does not change Git. The
weekly refresh deploys the `deploy` tip again, so a rollback that is not
followed by a revert is temporary. This Worker has no bindings, so there is no
binding state to roll back.

Do not force-push `deploy` to an old commit. Rewriting the release pointer
makes the next deploy and the weekly refresh ambiguous; use a revert.

## Failure triage

| Symptom                               | Check                                                                                                                                                                                                                                                                             |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build fails                           | `gh run view <run-id> --log-failed`; reproduce with `pnpm build`. A shallow clone fails in `src/lib/siteMetadata.js`; check `git rev-parse --is-shallow-repository`.                                                                                                              |
| Wrangler authentication fails         | The `production` environment needs the `CLOUDFLARE_API_TOKEN` secret and the `CLOUDFLARE_ACCOUNT_ID` variable. Check the token's permissions and expiry.                                                                                                                          |
| Smoke test fails                      | If the failure is transient (network or Cloudflare), re-run the failed job. If the cause is code or configuration, fix it in a new commit and deploy normally; rerunning the same commit will fail again.                                                                         |
| Run is green but the graph is missing | The build could not read GitHub's public contribution HTML; the build logs may say `GitHub activity unavailable`. Trigger a new run with `gh workflow run deploy.yml --ref deploy`, or wait for the weekly refresh. `gh run rerun --failed` does not apply because no job failed. |
| The workflow did not start            | Run `git fetch origin`, then confirm the push landed on `deploy` (`git log --oneline -1 origin/deploy`). Trigger it manually with `gh workflow run deploy.yml --ref deploy`.                                                                                                      |
| The run is queued                     | Deploys share the `production-deploy` concurrency group and are not cancelled. Wait for the current run. If the queued run is no longer wanted, cancel it with `gh run cancel <run-id>`; do not cancel an in-flight deploy unless it is stuck.                                    |
| The run is stuck                      | The job has a 15-minute timeout. Cancel it with `gh run cancel <run-id>`, fix the cause, and dispatch again.                                                                                                                                                                      |

Useful commands:

```sh
gh run list --workflow deploy.yml --branch deploy --limit 5
gh run view <run-id>
gh run rerun <run-id> --failed
gh run cancel <run-id>
gh workflow run deploy.yml --ref deploy
```

## Rebuilding from scratch

The initial Cloudflare and GitHub setup is not repeated here. Use the official
docs:

- [Create a Cloudflare API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
- [Wrangler commands](https://developers.cloudflare.com/workers/wrangler/commands/)
- [Cloudflare Redirect Rules](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/)
- [GitHub environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
- [GitHub Actions secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)

The repo-specific state is the table in "What production is". Recreate
the `www` Redirect Rule with request URL `https://www.agustn.com/*` and target
URL `https://agustn.com/${1}`, status 301. This assumes Cloudflare's Always Use
HTTPS is enabled for `http://` requests.

## Token rotation

Create a new token with the "Edit Cloudflare Workers" template, update the
`CLOUDFLARE_API_TOKEN` secret in `production`, dispatch a deploy with
`gh workflow run deploy.yml --ref deploy`, verify it, and revoke the old token.

## Maintenance

Update this document when the workflow, the secrets, the domain, the branch
policy or the verification commands change. Then:

- Update `Last verified`.
- Re-run the commands in "Normal deploy" and "Verify" only when the pipeline or
  verification commands change, and only when a deploy is explicitly requested.
- After changing `wrangler.jsonc` or the workflow, run `pnpm build` and
  `pnpm exec wrangler deploy --dry-run`.
- If a check no longer applies, remove it instead of leaving a stale claim.
- Keep this file as the only deployment runbook. `AGENTS.md` and any agent
  instructions should link to it, not repeat it.
