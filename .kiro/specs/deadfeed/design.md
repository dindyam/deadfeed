# DeadFeed — Design

## Architecture
Static single-page app. Three runtime concerns, three modules:

```
index.html ──► src/main.js ──► src/store.js   (state + localStorage)
                    │
                    ├────────► src/feeds.js   (fetch chain + XML parsing)
                    └────────► src/river.js   (merge/sort + DOM rendering)
src/style.css ◄── graveyard theme, imported by main.js via Vite
```

No framework, no router, no build-time data. The browser does everything.

## Data flow
1. **Boot:** `store.load()` → if no saved state, seed the 4 demo feeds.
   Render cached items immediately (R5.2), then `refreshAll()`.
2. **Fetch:** for each feed, `fetchFeed(url)` walks the fallback chain
   (direct → codetabs → corsfix → allorigins raw → allorigins get →
   cors.lol) until a response parses as RSS/Atom. corsproxy.io was
   dropped after its anonymous endpoint began answering 401.
   Returns `{ title, items[] }` or throws.
4. **Merge:** `river.mergeItems(existing, incoming)` dedupes by item id,
   sorts by timestamp descending, caps at 300. This function is pure.
5. **Render:** full re-render of the river list on state change. At ≤300
   items this is fast enough and keeps the code honest; no virtual DOM.
6. **Mutations:** add/remove feed, mark read, mark all read → mutate store →
   `store.save()` → re-render.

## Key decisions
- **DOMParser for XML.** Built into every browser, handles both RSS and
  Atom with the same code path: look for `channel > item` (RSS) or
  `entry` (Atom) under the root.
- **Item id = link, falling back to guid/id element.** Stable across
  refreshes for the seeded feeds, which keeps read marks meaningful.
- **Full re-render over surgical DOM updates.** Simpler and, at this scale,
  indistinguishable in speed. The demo path stays easy to verify.
- **Errors are data, not exceptions, at the UI layer.** Each feed carries a
  `status` field; the sidebar lists feeds with their status so a dead feed
  is visible (and thematically appropriate — it gets a small tombstone).
- **Timestamps:** `Date.parse` on the raw date string; NaN → 0. Display
  uses `toLocaleString` plus a relative "xh ago" label.

## Digest (R8, added block 2)
A third view concern, one more module: `src/digest.js`.

- **Pure core:** `buildDigest(state, now)` returns
  `{ dateKey, totalToday, unreadToday, sourceCount, sources, topItems, buried }`.
  "Today" is the local calendar day of `now` (local midnight to local
  midnight). Items with timestamp 0 are excluded (R8.5). `sources` groups
  today's items by feed, sorted by item count descending then name, each
  carrying its 3 latest items; `topItems` is the day's 5 latest items
  overall. `buried` is true when `totalToday > 0 && unreadToday === 0`.
- **Rendering:** `renderDigest(container, digest, state, handlers)` builds
  the panel DOM: totals line, "latest today" list, per-source sections,
  and the "bury the day" button (hidden once buried, replaced by a buried
  note). Clicking a digest title marks it read, same as the river (R4.1).
- **View switching:** `main.js` holds a `view` variable (`river` |
  `digest`); two header toggle buttons switch which container is visible
  and re-render. The view is session-only state — persistence stays
  limited to feeds/items/read marks (R5).
- **Bury the day:** `main.js` collects the ids of today's items (same day
  test as `buildDigest`) into `state.read`, saves, re-renders (R8.3).

## Error handling
- Add-feed: any failure in the chain → inline error message, nothing saved.
- Refresh: per-feed failure → status `error`, cached items retained (R6.3).
- Corrupt localStorage JSON → fall back to seeding (wrapped in try/catch).

## Testing / verification approach
- `npm run build` must pass (Vite production build).
- Pure functions (merge/sort/dedupe, date handling) exercised from Node.
- Built page served statically and fetched to confirm the shell loads;
  seed-feed URLs independently fetched to confirm they return parseable,
  dated items.
