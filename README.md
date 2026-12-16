# ForgeNet AI

An engineering knowledge explorer for program leads. The review build covers the Overview, inspector and printable leadership briefing. All other navigation items are placeholders.

**[Live demo](https://ghostcompilelabs.github.io/forgenet-ai/)**

## Run locally

1. Install Node.js 22 or 24. Run `npm ci` in this folder.
2. Start with `npm run dev` and open the printed /forgenet-ai/ URL.
3. Select a hexagon to expand its engineers. Use the table for keyboard navigation. Search with Ctrl/Cmd+K. Escape closes the inspector. Drag to pan and use the zoom buttons or Ctrl+wheel.
4. Export briefing opens #/briefing. Print on A4 at 100% with browser headers and footers disabled.

## Verification

Run `npm test` and `npm run build`. The build includes TypeScript validation. For Playwright, install Python Playwright and its Chromium browser, start the dev server and run `python review.py`. Set SITE to the local application URL if needed and CHROME to an alternate executable. Captures go in screenshots/. The included PDF was generated using Chromium.

## Data and limitations

All records are synthetic. Seed 42 and the reference date in src/model.ts produce 200 profiles, five communities, 50 mentors and 400 undirected collaborations. The dated footer uses the browser date. Community activity counts distinct attendees over 60 days. Utilization is active assignments divided by offered slots. Risk counts group triggers by rule. Primary community assignments are exclusive in this sample.

Graphology runs on collaboration edges only. The SVG aggregates hidden cross-community links and shows membership spokes. D3 handles zoom and pan. Dashed suggestions are scored locally from normalized shared proficiency (35%), learning goal fit (25%), experience advantage (15%), capacity times working-hour overlap (15%) and cross-department exposure (10%). This is a weighted heuristic. The inspector provides exploratory suggestions without creating assignments. The full matching and evaluation screens are deferred. Fixed time offsets omit daylight saving changes.

Only relationship view preferences are persisted in IndexedDB. Reset demo clears ForgeNet preferences and filters. The dataset is generated read-only. No backend or keys are needed.

## Publish

Create the GhostCompileLabs/forgenet-ai repository, commit the source and workflow on main, and select GitHub Actions under Settings > Pages. Push to main or manually run Deploy ForgeNet AI. The workflow checks the source and uploads dist. The intended base is /forgenet-ai/. 
