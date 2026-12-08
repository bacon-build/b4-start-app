Welcome to your new TanStack Start app!

# Getting Started

To run this application:

```bash
pnpm install
pnpm dev
```

# Building For Production

To build this application for production:

```bash
pnpm build
```

## Testing

This project uses [Vitest](https://vitest.dev/) for testing. You can run the tests with:

```bash
pnpm test
```

## Styling

This project uses [Tailwind CSS](https://tailwindcss.com/) for styling.

### Removing Tailwind CSS

If you prefer not to use Tailwind CSS:

1. Remove the demo pages in `src/routes/demo/`
2. Replace the Tailwind import in `src/styles.css` with your own styles
3. Remove `tailwindcss()` from the plugins array in `vite.config.ts`
4. Uninstall the packages: `pnpm add @tailwindcss/vite tailwindcss --dev`

## Linting & Formatting

This project uses [eslint](https://eslint.org/) and [prettier](https://prettier.io/) for linting and formatting. Eslint is configured using [tanstack/eslint-config](https://tanstack.com/config/latest/docs/eslint). The following scripts are available:

```bash
pnpm lint
pnpm format
pnpm check
```

## Routing

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are managed as files in `src/routes`.

### Adding A Route

To add a new route to your application just add a new file in the `./src/routes` directory.

TanStack will automatically generate the content of the route file for you.

Now that you have two routes you can use a `Link` component to navigate between them.

### Adding Links

To use SPA (Single Page Application) navigation you will need to import the `Link` component from `@tanstack/react-router`.

```tsx
import { Link } from '@tanstack/react-router'
```

Then anywhere in your JSX you can use it like so:

```tsx
<Link to='/about'>About</Link>
```

This will create a link that will navigate to the `/about` route.

More information on the `Link` component can be found in the [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent).

### Using A Layout

In the File Based Routing setup the layout is located in `src/routes/__root.tsx`. Anything you add to the root route will appear in all the routes. The route content will appear in the JSX where you render `{children}` in the `shellComponent`.

Here is an example layout that includes a header:

```tsx
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'My App' },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang='en'>
      <head>
        <HeadContent />
      </head>
      <body>
        <header>
          <nav>
            <Link to='/'>Home</Link>
            <Link to='/about'>About</Link>
          </nav>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  ),
})
```

More information on layouts can be found in the [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## Server Functions

TanStack Start provides server functions that allow you to write server-side code that seamlessly integrates with your client components.

```tsx
import { createServerFn } from '@tanstack/react-start'

const getServerTime = createServerFn({
  method: 'GET',
}).handler(async () => {
  return new Date().toISOString()
})

// Use in a component
function MyComponent() {
  const [time, setTime] = useState('')

  useEffect(() => {
    getServerTime().then(setTime)
  }, [])

  return <div>Server time: {time}</div>
}
```

## API Routes

You can create API routes by using the `server` property in your route definitions:

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'

export const Route = createFileRoute('/api/hello')({
  server: {
    handlers: {
      GET: () => json({ message: 'Hello, World!' }),
    },
  },
})
```

## Data Fetching

There are multiple ways to fetch data in your application. You can use TanStack Query to fetch data from a server. But you can also use the `loader` functionality built into TanStack Router to load the data for a route before it's rendered.

For example:

```tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/people')({
  loader: async () => {
    const response = await fetch('https://swapi.dev/api/people')
    return response.json()
  },
  component: PeopleComponent,
})

function PeopleComponent() {
  const data = Route.useLoaderData()
  return (
    <ul>
      {data.results.map(person => (
        <li key={person.name}>{person.name}</li>
      ))}
    </ul>
  )
}
```

Loaders simplify your data fetching logic dramatically. Check out more information in the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters).

# Demo files

Files prefixed with `demo` can be safely deleted. They are there to provide a starting point for you to play around with the features you've installed.

# Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).

For TanStack Start specific documentation, visit [TanStack Start](https://tanstack.com/start).

## create b4-start-app

```bash
pnpx @tanstack/cli create $APP_NAME
```

```bash
pnpm create @tanstack/start@latest b4-start-app

┌  Let's configure your TanStack Start application
│
◇  Select framework:
│  React
│
◇  Select build tool:
│  Vite
│
◇  Select toolchain
│  ESLint
│
◇  Select deployment adapter:
│  Nitro (agnostic)
│
◇  Would you like to include demo/example pages?
│  No
│
◇  Keyboard Shortcuts ────────────────────────────────────────────────╮
│                                                                     │
│  Use ↑/↓ to navigate • Space to select/deselect • Enter to confirm  │
│                                                                     │
├─────────────────────────────────────────────────────────────────────╯
│
◇  What add-ons would you like for your project? (Space to toggle, Enter to confirm)
│  Clerk, Drizzle, tRPC
│
◇  Drizzle: Database Provider
│  PostgreSQL
│
◇  Enter VITE_CLERK_PUBLISHABLE_KEY (Clerk publishable key)
│  XXX
│
◇  Enter CLERK_SECRET_KEY (Clerk secret key)
│  ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪
│
◇  Would you like to initialize a new git repository?
│  No
│
●  About to create:
│
│    Project:         sz
│    Location:        /Users/daniel/dev/$APP_NAME
│    Framework:       React
│    Build tool:      Vite
│    Mode:            file-router
│    Package manager: pnpm
│
│    Auth:            Clerk
│    ORM:             Drizzle
│    Deploy:          Nitro (agnostic)
│    Other add-ons:   ESLint, tRPC, Query
│
│    Initialize git:  no
│    Install deps:    yes
│    Agent skills:    yes
│
◇  Continue with these settings?
│  Yes
│
◇  Installed dependencies
│
└  Your TanStack Start app is ready in $APP_NAME.

Use the following commands to start your app:
% cd $APP_NAME
% pnpm dev

Please read the README.md file for information on testing, styling, adding routes, etc.
```

## update existing files

### `prettier.config.js`

```js
// original
//  @ts-check

/** @type {import('prettier').Config} */
const config = {
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
}

export default config
```

```js
/** @type {import('prettier').Config & import('prettier-plugin-tailwindcss').PluginOptions} */
const config = {
  plugins: ['prettier-plugin-tailwindcss'],
  singleQuote: true,
  jsxSingleQuote: true,
  printWidth: 80,
  trailingComma: 'es5',
  arrowParens: 'avoid',
  endOfLine: 'auto',
  semi: false,
}

export default config
```

NOTE1: You may need to install `prettier-plugin-tailwindcss` via `pnpm i -D prettier-plugin-tailwindcss` to get the formatting to work.
NOTE2: Run `Developer: Reload Window` in VSCode to apply the changes.

### `src/styles.css`

```css
@import 'tailwindcss';

/* tailwind plugins */
/* @plugin '@tailwindcss/forms'; */

@theme {
  --font-sans:
    var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif,
    'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';

  --color-cobalt: #193549;
  --color-cb-blue: #193549;
  --color-cb-yellow: #ffc600;
  --color-cb-orange: #ff9d00;
  --color-cb-mint: #2affdf;
  --color-cb-off-blue: #0d3a58;
  --color-cb-dusty-blue: #35434d;
  --color-cb-dark-blue: #15232d;
  --color-cb-pink: #fb94ff;
  --color-cb-light-blue: #9effff;
  --color-cb-white: #cccccc;

  --animate-spin-slow: spin 2s linear infinite;
}
```

## add files

- src/components/
  - layout.tsx, shell.tsx
  - `cp -r ~/dev/b4-start-app/src/components src`
- public/
  - `trash public/*`
  - favicon.png
  - icon.png
  - splash.png
  - manifest.json
  - `cp -r ~/dev/b4-start-app/public/* public/`
- `cp -r ~/dev/b4-start-app/.vscode/settings.json .vscode`
- replace `src/routes/__root.tsx`

```bash
mkdir src/components
cp -r ~/dev/b4-start-app/src/components src
trash public/*
cp -r ~/dev/b4-start-app/public/* public/
cp -r ~/dev/b4-start-app/.vscode/settings.json .vscode
cp -r ~/dev/b4-start-app/src/routes/__root.tsx src/routes/__root.tsx
```

## project specific changes

- `manifest.json` - update `name` and `short_name`
- `src/routes/__root.tsx` - update `DEFAULT_TITLE`
- `package.json` - update port in `dev` script
- `src/routes/index.tsx` - update homepage

## create b4-start-app using ai

- [SKILL.md](.opencode/skills/b4-start-bootstrap/SKILL.md) — the agent skill/runbook.
- [b4-start-bootstrap-prompt.md](docs/b4-start-bootstrap-prompt.md) — paste this into the agent after `@tanstack/cli create`.
- [bootstrap-b4-app.mjs](scripts/bootstrap-b4-app.mjs) — performs the copies/edits, cleans demo files, installs the Tailwind Prettier plugin, formats, and with `--verify` runs lint/check/build.
