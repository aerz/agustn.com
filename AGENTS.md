[Astro 7](https://docs.astro.build) + MDX + Tailwind 4 on Cloudflare Workers,
TypeScript strict. Use pnpm; setup is in [README.md](README.md).

## Development

```sh
pnpm exec astro dev --background
pnpm exec astro dev stop    # or: status, logs
```

Before finishing: `pnpm check` (0 errors, 0 warnings) and
`pnpm exec prettier --write <files>`. For visible changes, check desktop,
tablet, mobile. Report measurements, not impressions.

## Code style

Code and comments in English. Inline comments brief, no trailing period. File
headers may be detailed.

## Deployment

Production is the Cloudflare Worker `agustn-com` at https://agustn.com, deployed
by GitHub Actions from `deploy`. Do not commit, push, deploy or publish unless
explicitly asked. Read [`docs/agents/deployment.md`](docs/agents/deployment.md)
before changing the pipeline, deploying, or rolling back.

## Content

Posts are MDX files in `src/pages/writing/`; `src/lib/posts.ts` builds the list.
