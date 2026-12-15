# huanxiang.io

Personal portal for HuanXiang / Jimmy — a small collection of products I build and maintain.

- English (default): `/`
- 繁體中文： `/zh-Hant/`

Products featured: [Nexa Home](https://nexa.huanxiang.io) and [EVA Archive](https://eva.huanxiang.io).

## Stack

Next.js + TypeScript, static export, hosted on GitHub Pages.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run typecheck
npm run build   # static output in out/
```

Deployment runs from `.github/workflows/pages.yml` on pushes to `main`.
The custom domain `huanxiang.io` is configured in the repository's Pages settings
(add `public/CNAME` containing `huanxiang.io` when the domain is switched over).

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the code layout,
conventions for adding products/commands, and automation.
