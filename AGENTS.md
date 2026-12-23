## Feature modules

`apps/web/src/features/*` are feature modules without barrel files. Import another feature's components, actions, queries, types and constants from their own files, not its helpers (`lib/`) or tests. `shared/db` is marked `server-only`, so everything that imports it is server-only too. Which feature may import which is enforced by ESLint (`featureDependencies` in `apps/web/eslint.config.mjs`).

Inside a feature, files live in a folder per kind: `components/`, `actions/`, `queries/` (the only place that may use the database), `contexts/`, `lib/` (helpers, schemas, pure logic), `types/`. Tests sit next to the file they test.
