# Architecture

Stitchmate is a row counter and project organizer for knitters. This repository is a pnpm workspace with one Next.js application and one shared design system.

For domain terms (**Project**, **Count**, **Subcounter**), see [GLOSSARY.md](GLOSSARY.md).

## Repository layout

```
.
├── apps/
│   └── web/                  @stitchmate/web: the Next.js application
│       ├── drizzle/          SQL migrations and snapshots
│       └── src/
│           ├── app/          routes, layouts, route handlers
│           ├── features/     feature modules
│           └── shared/       code used across features
├── packages/
│   └── design-system/        @stitchmate/design-system: UI components and tokens
│       ├── .storybook/       Storybook configuration
│       └── src/
├── AGENTS.md                 conventions for coding agents
├── GLOSSARY.md               domain language
├── package.json              root scripts, Node and pnpm versions
├── pnpm-workspace.yaml       workspace globs and version overrides
└── vercel.json               Git deployment settings
```

`pnpm-workspace.yaml` pins React, React DOM, their types and `eslint-plugin-react-hooks` for the whole workspace.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, `cacheComponents`), React 19 |
| Language | TypeScript |
| Database | Turso (libSQL) with Drizzle ORM |
| Auth | Own implementation: `jose` (JWT), `bcryptjs` |
| Validation | Zod |
| Styling and motion | Tailwind CSS 4, Radix primitives, Motion |
| Testing | Vitest, happy-dom, Testing Library, Storybook with Playwright |
| Hosting | Vercel |

## Layers and dependency rules

```mermaid
graph TD
  app["app/ (routes)"] --> features
  app --> shared
  subgraph features
    counter --> projects
    counter --> auth
    projectlist["project-list"] --> projects
    projectlist --> auth
    projects --> auth
  end
  features --> shared
  features --> ds["design-system"]
```

The arrows show what is allowed to import what. The rules are enforced by ESLint in `apps/web/eslint.config.mjs`:

- `shared/` must not import from `features/` or `app/`.
- `features/` must not import from `app/`.
- A feature may import only the features listed for it in `featureDependencies`.
- In `projects`, `project-list` and `counter`, only `queries/` may import the database. Tests are exempt.

## Feature modules

| Feature | Responsibility |
| --- | --- |
| `auth` | Sign up, log in, guest accounts, sessions, guest cleanup |
| `projects` | Project and subcounter data: create, edit, delete, count |
| `project-list` | Sidebar and list: search, filter, sort, group, paginate |
| `counter` | The on-screen row counter, its toolbar and dialogs |

Each feature has a folder per kind of file:

| Folder | Contents |
| --- | --- |
| `components/` | React components |
| `actions/` | Server actions |
| `queries/` | Database access |
| `contexts/` | Client state providers |
| `lib/` | Helpers, schemas, pure logic |
| `types/` | Types |

There are no barrel files: import from the file that defines the thing. Do not import another feature's `lib/` helpers or tests. Tests sit next to the file they test.

## Routes

| Path | Purpose |
| --- | --- |
| `/` | Redirects to `/projects` or `/login` |
| `/login`, `/signup` | Auth pages, in the `(auth)` route group |
| `/projects` | Project home; on small screens, the project list |
| `/projects/[id]` | Counter for one project |
| `/projects/continue` | Route handler that redirects to the last touched project |
| `/api/cron/cleanUpExpiredGuests` | Deletes guest users older than 7 days |

Route-specific components live in a `_components/` folder beside the route.

## Data model

Defined in `apps/web/src/shared/db/schema.ts`.

```mermaid
erDiagram
  users ||--o{ projects : owns
  projects ||--|| sub_counters : has
  users {
    text id PK
    text role "user or guest"
    text email "unique unless guest"
    text password "bcrypt hash"
  }
  projects {
    integer id PK
    text userId FK
    text name
    text status "planned, wip, completed, frogged"
    integer count
    integer direction "1 or -1"
  }
  sub_counters {
    integer id PK
    integer projectId FK
    integer startRow
    integer interval
    boolean active
  }
```

The tables also have `createdAt` and `updatedAt` timestamps. Columns are `snake_case` in the database and `camelCase` in code. Deleting a user cascades to their projects and subcounters.

`shared/db/index.ts` is marked `server-only`. `shared/db/projectStatuses.ts` is kept separate so client components can use the status list without pulling in Drizzle.

## How data flows

```
Server component ──────────────► queries/ ──► Turso
Client component ──► actions/ ──► queries/ ──► Turso
                        │
                        └─► revalidatePath("/projects", "layout")
```

- **Reads:** server components call queries directly.
- **Writes:** client components call server actions, which validate input with Zod, run a query and revalidate the `/projects` layout.
- **Ownership:** every function in `projectQueries.ts` resolves the signed-in user itself and limits the query to that user's rows. The functions in `projectListQueries.ts` take a `userId`, so their callers must pass the authenticated one.

### Counting a row

1. `CountProvider` shows the new count at once with `useOptimistic`.
2. `updateProjectCount` sends a direction (`1` or `-1`), not a number.
3. The database adds it to the stored count and keeps the result within limits, so quick taps are not lost.
4. If saving fails, a toast asks the knitter to check the count.

### Project list

`ProjectListProvider` holds search, filters, view and pagination state on the client, and calls the `getProjectListPage` action. The server loads the user's project rows, then searches, filters, sorts and pages them in memory (`lib/projectListQuery.ts`). Pagination is cursor-based, so added or deleted projects cause no gaps or repeats.

The layout passes a version string (project count and latest `updatedAt`) to the provider. When it changes, the list is fetched again. View settings and sidebar state are stored in `localStorage`.

## Authentication

- A session is a signed JWT (HS256, 7 days) in the `httpOnly` cookie `auth_token`.
- There is no middleware. The `projects` layout, queries and actions check the user themselves.
- Guests are real `users` rows with `role: "guest"`. A guest can upgrade to a full account and keep their projects.
- A weekly Vercel cron job (`apps/web/vercel.json`) calls the cleanup route, protected by `CRON_SECRET`.

## Design system

`packages/design-system` holds the reusable components (`src/components/`), hooks, class helpers, icons and theme tokens (`src/styles.css`). It has no build step:

- Next.js compiles it through `transpilePackages`.
- The app imports components through the `@design-system/*` path alias, set in both `tsconfig.json` and `vitest.config.mts`.
- `app/globals.css` imports the tokens and adds the package as a Tailwind source.

Components are documented with `*.stories.tsx` files next to them. Agent instructions for Storybook work are in `packages/design-system/AGENTS.md`.

## Development

Run from the repository root. Requires Node 24 or newer and pnpm.

| Command | Does |
| --- | --- |
| `pnpm install` | Installs all workspace dependencies |
| `pnpm dev` | Starts the web app |
| `pnpm build` | Builds the web app |
| `pnpm lint` | Lints the web app |
| `pnpm test` | Runs the web app tests |
| `pnpm --filter @stitchmate/design-system storybook` | Starts Storybook on port 6006 |
| `pnpm --filter @stitchmate/design-system test` | Runs design system unit tests |
| `pnpm --filter @stitchmate/design-system typecheck` | Type-checks the design system |
| `pnpm --filter @stitchmate/web migrate` | Generates and applies migrations |

### Environment variables

Set these in env files in `apps/web/`, such as `.env` or `.env.development`. They are ignored by Git. `drizzle-kit` reads only `.env` on its own.

| Variable | Used for |
| --- | --- |
| `TURSO_CONNECTION_URL` | Database URL |
| `TURSO_AUTH_TOKEN` | Database token |
| `JWT_SECRET` | Signing sessions |
| `CRON_SECRET` | Authorizing the cleanup route |

### Tests

Database tests use `setupTestDb()` from `shared/db/testSetup.ts`, which creates a temporary SQLite file for each test and applies the migrations.

## Deployment

The app is deployed on Vercel. The root `vercel.json` turns off Git deployments for the `monorepo` branch.
