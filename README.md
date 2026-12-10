# agustn.com

Source code for my personal website, built with [Astro](https://astro.build).

## Getting Started

Requires [Nix](https://nixos.org) with flakes enabled.

```sh
nix develop
pnpm install --frozen-lockfile
pnpm dev
```

[direnv](https://direnv.net) is optional. Run `direnv allow` instead of entering the Nix shell manually.

## Commands

| Command                | Description                       |
| ---------------------- | --------------------------------- |
| `pnpm dev`             | Start the dev server              |
| `pnpm build`           | Type-check, build and validate OG |
| `pnpm preview`         | Preview the production build      |
| `pnpm check`           | Run Astro type checks             |
| `pnpm check:og`        | Validate the Open Graph image     |
| `pnpm format`          | Format with Prettier              |
| `pnpm generate:avatar` | Generate the avatar masks         |
| `pnpm generate:og`     | Generate the Open Graph image     |
