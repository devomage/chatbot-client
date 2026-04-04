# Chatbot Client

Vite + React + TypeScript + MUI (Material UI) frontend.

## Setup

```bash
npm install
```

## Scripts

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run preview` — preview production build
- `npm run lint` — run ESLint

## Stack

- [Vite](https://vitejs.dev/)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [MUI](https://mui.com/)

Managed with Cursor IDE; version control via Git (e.g. GitHub Desktop).

## Why this ESLint version

We keep ESLint on a fixed 9.x line (see `package.json`) for **compatibility with the flat config** (`eslint.config.js`) and the current set of plugins (typescript-eslint, react-hooks, react-refresh, eslint-config-prettier). Newer major/minor releases can introduce breaking changes or plugin mismatches, so we stay on a known-good version until we explicitly upgrade and re-validate the config.
