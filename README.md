# DeadFeed †

**The chronological feed died in 2016. We dug it up.**

DeadFeed resurrects the way feeds used to work: subscribe to RSS/Atom feeds
of creators and publications *you* chose, and DeadFeed merges every post
into one river sorted strictly by publish time — newest first. No ranking,
no recommendations, no engagement bait. Time is the only ordering principle.

A Kiroween 2026 entry in the **Resurrection** category.

## What it does

- **Add any RSS or Atom feed** by URL — it joins the river immediately.
- **One chronological river** across all your feeds, with the source name
  and timestamp on every item.
- **Mark as read** (click a title, or "lay it to rest") with a live unread
  count and a mark-all-read control.
- **The Undertaker's Digest** — a daily closing summary: today's posts
  grouped by source with counts, the day's latest headlines, and a
  "bury the day" action that lays all of today's posts to rest at once.
- **Local persistence** — feeds, cached posts, and read marks live in your
  browser's localStorage. No accounts, no server, no tracking.
- **Honest failures** — a feed that can't be reached is marked in your list
  and its last posts stay in the river.
- **The Graveyard** — a sidebar of tombstones for the dead platforms
  (Google Reader, Vine, the chronological feed itself…) that did it right.
- Ships with four living demo feeds (Hacker News, The Verge, BBC World
  News, xkcd) so the river is flowing the moment you open it.

## Run it

```bash
npm install
npm run dev        # development server (Vite)
```

Production build (plain static files, hostable anywhere — GitHub Pages,
Netlify, a $3 VPS, a haunted mansion's web server):

```bash
npm run build      # outputs to dist/
npm run preview    # serve the production build locally
```

## How it works

- `src/feeds.js` — fetch fallback chain (direct → public CORS proxies) and
  an RSS 2.0 / Atom parser built on the browser's `DOMParser`.
- `src/store.js` — state and localStorage persistence.
- `src/river.js` — the pure merge/dedupe/time-sort core and DOM rendering.
- `src/main.js` — bootstrap and event wiring.

## Built with Kiro

This project was developed spec-first with Kiro. The `.kiro/` directory is
part of the repository on purpose:

- `.kiro/specs/deadfeed/` — requirements, design, and task list, written
  before the code.
- `.kiro/steering/` — product, tech, and structure steering documents.
- `.kiro/hooks/` — agent hooks (build verification on save, spec/task sync).

See `BUILD_LOG.md` for an honest record of how the build went, including
where Kiro was used and where it could not be.

## License

MIT — see [LICENSE](LICENSE).
