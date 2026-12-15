# Architecture

Static Next.js (App Router) + TypeScript, exported to `out/` and deployed to
GitHub Pages. No server runtime: everything dynamic happens at build time
(GitHub status/activity) or in the browser (terminal, themes, boot sequence).

## Layout

```
app/
  (en)/            English root layout + page (default locale, `/`)
  zh-Hant/         Traditional Chinese root layout + page (`/zh-Hant/`)
  globals.css      All styles. Design tokens at the top of the token block;
                   later sections override earlier ones — append, don't reorder.
  manifest.ts      PWA manifest
components/
  Portal.tsx       Page composition (hero, products, activity, contact)
  Terminal.tsx     Terminal UI + shell plumbing only (pipes, chaining,
                   history, completion); no command implementations
  BootSequence.tsx CRT power on/off, boot/shutdown typing, matrix rain
  ThemeSwitcher.tsx Phosphor theme dots + CRT toggle
  LangLink.tsx     EN | ZH switch, remembers manual choice
  CopyEmail.tsx    Copy-email button
  RebootButton.tsx Dispatches `portal-reboot`
lib/
  terminal/
    commands.ts    Command registry — single dispatch table
    types.ts       CommandContext contract for handlers
    core.ts        Filesystem commands (ls, cd, cat, grep, …)
    system.ts      System/info commands (whoami, ps, lang, …)
    eggs.ts        Easter eggs (sl, cmatrix, hack, eva, …)
  content.ts       All copy for both locales + product data. Single source
                   for tagline/intro; terminal and metadata read from here
                   where practical.
  terminal-fs.ts   Virtual filesystem, path resolution, tokeniser, banner
                   glyphs, ASCII art. Pure data/logic — no React, unit-testable.
  github.ts        Build-time GitHub API: repo status + recent commits
  metadata.ts      Shared SEO/Open Graph metadata
scripts/
  check-links.mjs  Post-build internal/external link check (CI gate)
```

## Conventions

- **Copy changes** go in `lib/content.ts` (both locales), then mirror the
  tagline in `lib/metadata.ts`, `app/manifest.ts`, `app/zh-Hant/*` and
  regenerate `public/og.png` if the slogan changes.
- **New product**: add to `content.products` (both locales) — the terminal
  filesystem, cards and activity log pick it up from there. In-development
  products go in `content.inDevProjects`.
- **New terminal command**: write a handler in `lib/terminal/core.ts`,
  `system.ts` or `eggs.ts` and add it to that module's map; register the
  name in `COMMANDS` (`lib/terminal-fs.ts`) for Tab completion. Handlers
  receive a `CommandContext` (see `types.ts`) and return `true`/`false`
  or a new cwd string. The filesystem mirrors Linux: `/bin` holds core
  commands only, `/usr/bin` normal commands, `/usr/games` easter eggs
  (add eggs to `EGG_COMMANDS`).
- **Styles**: use the design tokens (`--fs-*`, `--control-h`, theme colour
  variables). Theme colours must go through variables so green/amber/cyan
  stay consistent. Append new rules at the end of `globals.css`.
- **Cross-component effects** use window events: `portal-reboot`,
  `portal-matrix`. Keep new ones in the same `portal-*` namespace.

## Automation

- Push to `main` → build, typecheck, link check, deploy to Pages.
- Daily rebuild (03:17 UTC) refreshes GitHub release/activity data.
- Lighthouse CI on push; uptime check every 6 hours; Dependabot weekly.
