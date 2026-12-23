# Stitchmate

Stitchmate is a project organization and row-counting tool designed for knitters. It replaces traditional paper notes with a sleek, digital journal that lives wherever you knit.

Each project features a counter designed to mimic the satisfying interaction of a physical click counter. No matter how many projects you have, Stitchmate remembers exactly where you left off. An automatic sub-counter tracks pattern repeats so you can focus on your stitches, not the math.

The UI is kept intentionally minimal to get you started within seconds, then stays out of the way while you craft.

The project is under active development and frequently updated. You can view the live version at [stitchmate.net](https://www.stitchmate.net).
A guest login is available, allowing you to explore the full functionality before signing up. 

The project is written in Typescript and Next.js and deployed via Vercel. It utilizes a cloud-hosted database on Turso. To setup a local development environment, please follow the instructions below.

All design concepts are custom-crafted with Figma. Components feature Radix Primitives for enhanced accessibility. CSS and Interactions are realised using Tailwind CSS and Motion.

## Project Structure

This is a pnpm workspace:

- `apps/web`: the Next.js application
- `packages/design-system`: shared UI components and theme, documented in Storybook

See [ARCHITECTURE.md](ARCHITECTURE.md) for how it fits together and [GLOSSARY.md](GLOSSARY.md) for the domain terms.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 24 or newer (see `.nvmrc`)
- [pnpm](https://pnpm.io)

### Installation

Run all commands from the repository root.

1. Clone the repository:
```bash
git clone https://github.com/marlenemarbach/stitchmate-v2
cd stitchmate-v2
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
Create an `apps/web/.env` file:
```bash
TURSO_CONNECTION_URL=file:local.db
# Any non-empty value works for a local database file
TURSO_AUTH_TOKEN=local
# Any long random string, for example from `openssl rand -base64 32`
JWT_SECRET=replace-me
```

4. Set up the database:
```bash
pnpm --filter @stitchmate/web exec drizzle-kit migrate
```

5. Run the development server:
```bash
pnpm dev
```

The app runs at [localhost:3000](http://localhost:3000).

### Scripts

| Command | Does |
| --- | --- |
| `pnpm dev` | Starts the web app |
| `pnpm build` | Builds the web app |
| `pnpm lint` | Lints the web app |
| `pnpm test` | Runs the web app tests |
| `pnpm --filter @stitchmate/design-system storybook` | Starts Storybook on port 6006 |
| `pnpm --filter @stitchmate/design-system test` | Runs design system unit tests |

## License

© Marlene Marbach


