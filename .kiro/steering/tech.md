# Tech Steering — DeadFeed

## Stack (boring on purpose)
- **Vite + vanilla JavaScript.** No framework, no TypeScript, no build-time
  magic beyond Vite's default pipeline. If a feature seems to need a library,
  first prove vanilla cannot do it in ~50 lines.
- **Static output.** The app must build to plain HTML/CSS/JS that can be
  hosted on GitHub Pages. No server-side code, no environment variables,
  no API keys.
- **Browser APIs only:** `fetch`, `DOMParser` (for RSS/Atom XML),
  `localStorage`. Nothing else exotic.

## Feed fetching strategy
Feeds are third-party URLs and most do not send CORS headers, so fetching is
a fallback chain, in this order:
1. Direct `fetch(url)`.
2. `https://api.codetabs.com/v1/proxy?quest=<url>`.
3. `https://proxy.corsfix.com/?<url>`.
4. `https://api.allorigins.win/raw?url=<encoded>`.
5. `https://api.allorigins.win/get?url=<encoded>` (JSON envelope; the
   `contents` field carries the feed XML).
6. `https://api.cors.lol/?url=<encoded>`.

(corsproxy.io was removed 2026-12-01: its anonymous endpoint answers 401.)

A response only counts as success if it parses as RSS or Atom XML and yields
a channel/feed title. Record per-feed status (`ok` / `error`) so the UI can
be honest about failures (see product rule 4).

## Parsing rules
- Support RSS 2.0 (`channel > item`) and Atom (`feed > entry`).
- Normalize every item to: `{ id, feedId, title, link, timestamp, summary }`.
- `id` is the item link (or guid) — stable enough for read-marking and dedupe.
- Dates: try `pubDate` / `published` / `updated` / `dc:date`; unparseable
  dates sort as epoch 0 and display as "date unknown" — never crash on them.
- Strip HTML from summaries; truncate to ~240 characters for display.

## State shape (localStorage key `deadfeed:v1`)
```json
{
  "feeds": [{ "id": "...", "url": "...", "title": "...", "status": "ok|error", "addedAt": 0 }],
  "items": [{ "id": "...", "feedId": "...", "title": "...", "link": "...", "timestamp": 0, "summary": "..." }],
  "read": ["itemId", "..."]
}
```
Persist on every mutation. Cap cached items at 300 (drop oldest) so storage
stays small. On load, render from cache immediately, then refresh in the
background.

## Code conventions
- ES modules under `src/`, one concern per file (fetch/parse, store, render).
- Pure functions where possible (merge/sort/dedupe must be testable without
  a DOM).
- No dependencies in `dependencies`. Vite is the only devDependency.
