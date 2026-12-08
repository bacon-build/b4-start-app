---
name: b4-start-bootstrap
description: Use immediately after creating a TanStack Start app with @tanstack/cli create (or pnpm create @tanstack/start) when the app should match the b4-start-app baseline. Applies the b4 prettier config, Tailwind theme, layout/shell components, public assets, root route, manifest, dev port, ESLint ignores, and demo cleanup. Use ONLY for bootstrapping the b4 baseline, not for general TanStack Start work.
---

# B4 Start Bootstrap

Turn a fresh TanStack Start scaffold into the same baseline as
`~/dev/b4-start-app`.

## Inputs

Collect or infer these before starting:

- `TITLE` — human-readable app title, e.g. `B4`. If the user does not specify
  one, use the project directory name.
- `SHORT_NAME` — PWA manifest short name. Defaults to `TITLE`.
- `PORT` — dev server port. Derive it from the app name (the project directory
  name) using the T9 phone-keypad mapping from the port project
  (`https://github.com/b4conjuice/port`, `src/lib/getPort.ts`), then confirm the
  result with the user before applying
  it. Details in **Deriving `PORT`** below.

If the user already supplied these, do not ask again.

## Deriving `PORT`

Use the same T9 mapping as the port project's
`https://github.com/b4conjuice/port/blob/main/src/lib/getPort.ts`:

1. Lowercase the app name.
2. Map each letter to its phone-keypad digit:
   `a b c`→2, `d e f`→3, `g h i`→4, `j k l`→5, `m n o`→6, `p q r s`→7,
   `t u v`→8, `w x y z`→9.
3. Keep digits as-is and drop every other character (hyphens, spaces, etc.).
4. Concatenate the digits — that is the port.

For example, `slop` → `s l o p` → `7 5 6 7` → `7567`.

Confirm the derived port with the user before using it. If the result is not a
valid TCP port (1–65535), is privileged (<1024), or another app already uses it,
ask the user for a port instead. Do not fall back to `2472`.

## Preferred path

Run the bootstrap script from the new app root:

```bash
node "$HOME/dev/b4-start-app/scripts/bootstrap-b4-app.mjs" \
  --app-dir . \
  --title "$TITLE" \
  --short-name "$SHORT_NAME" \
  --port "$PORT"
```

The script is designed to be rerun during initial setup. It replaces
`public/`, so do not rerun it after adding custom public assets.

Useful flags:

- `--verify` — additionally run `lint`, `check`, and `build` after the
  default install and formatting steps.
- `--skip-install` — do not install `prettier-plugin-tailwindcss`.
- `--skip-format` — do not run Prettier.
- `--keep-demos` — keep example pages/components if the scaffold included
  them.

## What the script changes

1. Replaces `prettier.config.js` with the b4 config and installs
   `prettier-plugin-tailwindcss`.
2. Replaces `src/styles.css` with the b4 Tailwind theme (cobalt/cb color
   tokens and `--animate-spin-slow`).
3. Copies `src/components/layout.tsx` and `src/components/shell.tsx`.
4. Replaces `public/` with the b4 `favicon.png`, `icon.png`, `splash.png`,
   `manifest.json`, and `robots.txt`.
5. Copies `.vscode/settings.json`.
6. Replaces `src/routes/__root.tsx` and `src/routes/index.tsx`, substituting
   `TITLE` into `DEFAULT_TITLE` and the homepage `<h1>`.
7. Updates `public/manifest.json` `name` and `short_name`.
8. Updates the `dev` script in `package.json` to use `PORT`.
9. Adds `.output`, `.tanstack`, `dist`, and `dist-ssr` to ESLint ignores and
   `.prettierignore`, then removes the create-time `.output` directory so
   `lint` passes.
10. Removes the demo pages/components when `.cta.json` says examples were
    included (unless `--keep-demos`).
11. Formats the whole project so `pnpm check` passes on the scaffold's
    generated files too.

## Verify

Run these from the app root:

```bash
pnpm format
pnpm lint
pnpm check
pnpm build
```

All four must pass. Then confirm:

- `package.json` `dev` script uses the requested port.
- `public/manifest.json` has the new `name` and `short_name`.
- `src/routes/__root.tsx` has the new `DEFAULT_TITLE` and imports `Shell` from
  `@/components/shell`.
- `src/routes/index.tsx` shows the new title.
- `src/styles.css` defines `--color-cb-*` tokens and `--animate-spin-slow`.
- `src/components/shell.tsx` links `manifest.json`, `favicon.png`, and
  `icon.png`.
- `.vscode/settings.json` exists.
- `pnpm dev` starts on the requested port (stop it after checking).

## Add-ons

The replaced `__root.tsx` and `shell.tsx` contain commented tRPC and Clerk
blocks. Leave them commented for the standard b4 baseline.

If the app was created with Clerk or tRPC, only uncomment the relevant blocks
after confirming the generated import paths match (for example
`@/integrations/trpc/router` and `@/integrations/clerk/provider`). If the paths
differ, keep the baseline commented and tell the user what needs wiring.

## Guardrails

- Do not initialize git or create commits unless the user asks.
- Do not invent a new design. This skill only applies the b4 baseline.
- After replacing `prettier.config.js`, tell the user to run
  `Developer: Reload Window` in VS Code so its Prettier extension picks up the
  new config and plugin.
- The source of truth is `~/dev/b4-start-app`. If that path changed, adjust
  the script path.
- If the script is unavailable, copy these from the source repo manually:
  `prettier.config.js`, `src/styles.css`, `src/components/*`, `public/*`,
  `.vscode/settings.json`, `src/routes/__root.tsx`, and
  `src/routes/index.tsx`. Then apply the title, manifest, and dev-port edits
  yourself.

## Report

When done, report:

- The target app directory and chosen title/short name/port.
- Which files were copied or rewritten.
- The results of `lint`, `check`, and `build`.
- Any add-on wiring left commented or any follow-up the user needs to do.
