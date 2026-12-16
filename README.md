# ForgeNet AI

[Open the live application](https://ghostcompilelabs.github.io/forgenet-ai/) · [Leadership briefing](https://ghostcompilelabs.github.io/forgenet-ai/#/briefing) · [Evaluation lab](https://ghostcompilelabs.github.io/forgenet-ai/#/Evaluation%20Lab)

Where would a project stall if one specialist stepped away? ForgeNet helps engineering leads find expertise, inspect mentor capacity and plan teams. The browser starts with 200 synthetic profiles, 40 skills, eight departments, five communities and 400 collaborations. No account, server or API key is needed.

![Network Explorer](screenshots/Overview-1440.png)

## Try it in two minutes

1. Select Cloud Engineering to expand its members. Switch to Table for keyboard access or use Ctrl/Cmd+K to find a skill.
2. Open Mentor Matching. Change the learning objective and inspect the top five matches. Check goal level, overlap and free slots before assigning.
3. Open Team Builder, generate the default network reliability team, lock a member and replace another.
4. Use More to explore Communities, Knowledge Exchange, Recognition and Leadership Insights. Run the Evaluation Lab before exporting results under Reports. Resetting demo records requires typing RESET.

![Team Builder](screenshots/Team1440.png)

## Evaluation

Seed 42, unedited synthetic data. Reproduce with `npx vite-node measure.ts`. [Measurements](docs/benchmark.csv) include timing and variation. Scores describe simulated cases only.

| Method | Held-out precision@5 | Recall@5 | MRR | nDCG@5 | Mean team skill coverage |
|---|---:|---:|---:|---:|---:|
| Random | 13.44% | 23.86% | 0.258 | 0.191 | 36.83% |
| Skills | 51.20% | 91.00% | 0.463 | 0.617 | 100% |
| Hybrid | 54.80% | 94.21% | 0.960 | 0.948 | 100% |

One held-out objective had no relevant candidate. The hybrid team search took longer than skill-only selection and tied it on coverage. It averaged 4.95 departments per team versus 4.50. Removing the highest concentration specialist eliminated BGP expert coverage. Removing five also left MongoDB without an expert.

## Architecture

```mermaid
flowchart TD
  Seed[Seeded profiles and events] --> Model[TypeScript data model]
  DB[(Dexie and IndexedDB)] --> Model
  Model --> Network[Graphology collaboration graph]
  Model --> Ranking[Matching and team optimization]
  Network --> UI[React 18 and D3]
  Ranking --> UI
  UI --> DB
  UI --> Export[CSV and print briefing]
```

The deployment bundles fonts, icons and application assets. Edits stay in this browser and origin. Use synthetic identities only. [Methods and limits](docs/methods.md) · [Program guide](docs/program.md) · [Prior art and comparison](research/README.md)

## Development and deployment

Use Node.js 22 or 24. Run `npm ci`, then `npm run dev`. Open the printed /forgenet-ai/ URL. Run `npm test` and `npm run build` for Vitest, TypeScript and Vite validation.

To reproduce browser checks install Python Playwright and Chromium, start the server and run `python review.py` followed by `python scenarios.py`. Set SITE to the local URL and CHROME to a browser executable if needed. The test contexts use isolated storage. Eight tests passed locally. Browser checks covered navigation, search, persistence, assignment, team saving, evaluation, CSV download and reset at 1440 and 390 pixels. Print on A4 at 100% without browser headers or footers.

Pages uses GitHub Actions. A push to main or a manual Deploy ForgeNet AI run installs the locked packages, tests, builds and uploads dist. A separate job publishes the artifact. Forks need the Pages source set to GitHub Actions and the Vite base updated if the repository is renamed.

## Scope

This is a single-browser portfolio demo. It has no real employee records, authentication, live calendar, shared approvals or predictive model. Future work includes independently rated matching trials, collaborative editing, recurring session scheduling and access controls.
