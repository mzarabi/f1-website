# F1 Website

A dashboard for the Formula 1 season: standings, the race calendar, race weekends, drivers and teams. Built with React and TypeScript, with no backend of its own.

## What's in it

| Page          | Shows                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------------- |
| **Home**      | Championship leaders (champions once the season ends), the title fight chart and the latest result  |
| **Standings** | Driver and constructor tables, with a season picker                                                |
| **Schedule**  | Every round with its circuit, dates and winner                                                     |
| **Race**      | Results, sprint, pole, tyre strategy, session times and a circuit map you can enlarge              |
| **Drivers**   | Cards by standings, team or name; each driver has season stats and a teammate head-to-head         |
| **Teams**     | Cars by championship position; each team has season stats and points by driver                     |

If the current year has no data yet, the site shows the previous season.

## Getting started

You need Node.js 22 (see `.node-version`) and pnpm 8.

```bash
git clone https://github.com/mzarabi/f1-website.git
cd f1-website
pnpm install
pnpm dev
```

The app runs at `http://localhost:5173`. No API keys or environment variables are needed.

| Command          | Does                               |
| ---------------- | ---------------------------------- |
| `pnpm dev`       | Start the development server       |
| `pnpm build`     | Type-check and build into `dist/`  |
| `pnpm preview`   | Serve the built site               |
| `pnpm typecheck` | Type-check only                    |
| `pnpm lint`      | Run ESLint                         |
| `pnpm test`      | Run the tests (Vitest)             |
| `pnpm format`    | Format `src/` with Prettier        |

## Data

| Source                                              | Used for                                 | Notes                                                        |
| --------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------ |
| [Jolpica](https://github.com/jolpica/jolpica-f1)    | Schedule, results, qualifying, standings | Ergast-compatible. Rate limited, so 429 responses are retried |
| [OpenF1](https://openf1.org)                        | Tyre stints, fallback driver photos      | Free historical data from 2023; live data is paid             |

Responses are cached in memory with TanStack Query for 30 minutes, so a reload fetches them again.

## Project layout

```
src/
├── api/          Jolpica and OpenF1 clients
├── components/   Reusable UI
├── data/         Team colours and image paths
├── hooks/        Data hooks
├── layouts/      Navigation bar
├── pages/        One folder per page
├── styles/       Shared CSS building blocks
├── types/        API types
└── utils/        Season stats, dates and formatting (with tests)
public/assets/    Driver, car, logo and circuit images
```

## Styling

CSS Modules, with a few MUI components. Colours, corners, spacing and type sizes are variables in `src/index.css`. Shared pieces such as panels and the team-colour glow live in `src/styles/shared.module.css`.

## Updating for a new season

Data comes from the APIs, but these are kept in the repository:

- **Driver photos:** `public/assets/drivers/`, listed in `src/data/driverPhotos.ts`
- **Team colours, cars and logos:** `src/data/teams.ts`
- **Circuit maps:** `public/assets/circuits/`, named by circuit ID: `<id>.webp` for the race page and `<id>-outline.webp` for the calendar

## Deployment

Cloudflare Pages builds and deploys from `main`:

- Build command: `pnpm build`
- Output directory: `dist`
- Node.js version: 22

## Disclaimer

An unofficial fan project, not affiliated with Formula 1. F1, team names, logos and photographs belong to their respective owners.
