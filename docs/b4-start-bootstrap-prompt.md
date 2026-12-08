# B4 Start Bootstrap Prompt

Paste this into the agent after running:

```bash
pnpx @tanstack/cli create "$APP_NAME"
```

---

You are bootstrapping a freshly created TanStack Start app so it matches my
`b4-start-app` baseline.

Read and follow:

```text
~/dev/b4-start-app/.opencode/skills/b4-start-bootstrap/SKILL.md
```

Use the automated path in that skill:

```bash
node "$HOME/dev/b4-start-app/scripts/bootstrap-b4-app.mjs" \
  --app-dir . \
  --title "APP_TITLE" \
  --short-name "SHORT_NAME" \
  --port "$PORT"
```

Ask me for `APP_TITLE` and `SHORT_NAME` if I did not provide them. Derive `PORT`
from the project directory name with the T9 mapping from the port project
(https://github.com/b4conjuice/port, `src/lib/getPort.ts`) and confirm it with
me before applying; do not default to `2472`. Pass the confirmed port explicitly
with `--port`.

After the script finishes:

```bash
pnpm format
pnpm lint
pnpm check
pnpm build
```

Fix any failures. Then verify the items in the skill's **Verify** section and
give me a short report covering the target directory, title/short name/port,
files changed, command results, and any add-on wiring left commented.

Do not initialize git or commit anything.
