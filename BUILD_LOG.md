# DeadFeed — Build Log

An honest record of how this project was built, including where Kiro was
used and where it could not be. (The Kiroween write-up draws on this file.)

## 2026-12-01 — Block 1: spec, scaffold, core river

### Kiro usage — attempted, blocked by an account suspension
The plan was to draft the spec and at least one code module through
`kiro-cli chat --no-interactive` (Kiro CLI 3.8.0, signed in with a Builder
ID). Two attempts were made on 2026-12-01 (Asia/Shanghai morning):

1. `kiro-cli chat --no-interactive "Reply with exactly one line: KIRO_OK"`
   → Error: *"Your User ID is temporarily suspended. We detected unusual
   user activity and locked it as a security precaution."*
   (request_id 8aed95ab-836f-4595-9027-b6030e0c5774)
2. Identical retry → same suspension error.
   (request_id aba7992b-de1b-4d13-8955-2a08829d7faf)

The Kiro service directs the account holder to Kiro support to verify
identity and restore access. That step belongs to the account holder and
was still pending when this block was built.

**Fallback, stated plainly:** the spec-driven workflow was followed
manually. Steering docs and the full spec (requirements → design → tasks)
were written *before* any application code, exactly as the workflow
prescribes, and implementation followed the spec section by section. The
`.kiro/` directory in this repo is real and complete. What is missing —
for now — is live Kiro generation of the spec/code text. If the account is
restored before the Dec 4 deadline, the Kiro steps will be re-run through
Kiro (spec refinement + at least one module) and this log updated, so the
final submission describes Kiro's role truthfully either way.

### What was built (in spec order)
1. `.kiro/steering/` — product.md, tech.md, structure.md.
2. `.kiro/specs/deadfeed/` — requirements.md (R1–R7), design.md, tasks.md.
3. `.kiro/hooks/` — `verify-build-on-save.kiro.hook` (runCommand:
   `npm run build` on source edits) and `spec-tasks-sync.kiro.hook`
   (askAgent: keep tasks.md honest when specs change).
4. Scaffold: Vite 5 + vanilla JS, `base: './'` for static hosting anywhere.
5. `src/feeds.js` — fetch fallback chain (direct → allorigins → corsproxy)
   + RSS 2.0 / Atom parser on DOMParser.
6. `src/store.js` — localStorage state (`deadfeed:v1`), 4 seeded feeds,
   300-item cap.
7. `src/river.js` — pure merge/dedupe/time-sort + rendering;
   `src/main.js` — wiring: add/remove/refresh feeds, mark read, mark all
   read, unread count, render-from-cache-then-refresh boot.
8. `src/style.css` — graveyard theme, basic form: dark palette, spectral
   accent, tombstone sidebar for dead platforms (final polish is block 3).
9. README.md + MIT LICENSE.

### Verification (what was actually run, and the results)
- `npm run build` — **passed** (Vite production build, 7 modules).
- Built `dist/` served statically (`python3 -m http.server`) and fetched —
  **HTTP 200**, correct page title and app shell.
- Pure logic exercised from Node — merge order strictly descending,
  dedupe by id (incoming wins), 300-item cap, relative-time labels: **all
  passed**.
- End-to-end harness (jsdom, kept outside the repo) running the app's real
  modules against the **live** seed feeds: all 4 feeds fetched and parsed
  (Hacker News 20 items, The Verge 10, BBC News 29, xkcd 4 → **63 items**
  merged), river strictly time-ordered, rendered DOM rows match state,
  all 4 source names visible, newest item first, mark-read persists across
  a save/load round trip, duplicate-feed detection works — **14/14 checks
  passed**.
- A real headless-Chrome render was attempted but the only Chromium on
  this machine is a managed build that refuses standalone startup
  ("Hatch WebGL domain policy is required"), so in-browser confirmation of
  the demo path is scheduled for block 2 on a normal browser.

### Known gaps after block 1
- Daily-digest view: not built yet (block 3, per plan).
- Visual polish: basic theme only (block 3).
- CORS-proxy fallback is implemented but untested in a real browser —
  the jsdom harness has no CORS, so direct fetch succeeded first
  (block 2 will confirm the proxy path in-browser).
- No GitHub repo / deployment yet (accounts handled separately).

## 2026-12-01 — Block 2 (local): daily digest + polish, pulled forward

Block numbering note: the digest and the polish pass were planned as
block 3 (Dec 3), but they are purely local work, so they were pulled
forward to Dec 1 while the demo-path browser test and the GitHub Pages
deploy (tasks 2.1/2.2) are handled separately. tasks.md records this.

### Kiro usage
Unchanged from block 1: the Kiro account is still suspended (support
case opened by the account holder, reply awaited), so no Kiro generation
was used or claimed. The spec-driven workflow was again followed
manually: the spec was extended *before* code (R8 added to
requirements.md, a digest section added to design.md, block tasks added
to tasks.md), then implementation followed the spec.

### What was built
1. **Spec first** — R8 (daily digest) in requirements.md; digest design
   (pure `buildDigest` + rendering + view switching) in design.md;
   Block 2-local section in tasks.md.
2. **`src/digest.js`** — the undertaker's digest (R8): `buildDigest`
   groups today's items (local calendar day; unknown dates excluded) by
   source with counts, unread counts, per-source latest 3, and the day's
   latest 5 overall; `renderDigest` renders totals, "Latest from the
   crypt", per-source sections, and either the "bury the day" button or
   the buried note; an honest empty state when nothing rose today.
3. **Wiring** — header view toggle (The River / Undertaker's Digest),
   digest container, and `buryDay()` in `src/main.js`; burying marks all
   of today's items read and persists.
4. **Polish pass (`src/style.css`)** — focus-visible rings, selection
   color, hover lift on river items, reading-column measure (760px),
   digest styling, loading ghost rows (shimmer) shown while the first
   raise is in flight with an empty river, an "all at rest" note when
   everything is read, a feed-list empty state, form success/error
   message styling, small-screen rules (stacked header/meta, 1-column
   tombstones), and `prefers-reduced-motion` support.
5. **Fetch-chain fix found by exercising the fallback** — design.md
   always said a strategy counts only if its body *parses* as a feed,
   but block 1's chain fell back only on network/HTTP errors, so a proxy
   answering an error page would have ended the chain with a parse
   error. `src/feeds.js` now tries the next strategy on parse failure
   too (code brought in line with the design; no spec change needed).
   The add-feed error message now also names the URL, as R1.3 requires.

### Verification (what was actually run, and the results)
- `npm run build` — **passed** (Vite production build, 8 modules).
- Block-1 harness re-run (regression) — **14/14 checks passed** against
  the live seed feeds (63 items merged, strictly time-ordered).
- New block-2 harness (`verify2.mjs`, jsdom, kept outside the repo) —
  **21/21 checks passed**: digest grouping/counts/caps/sorting, day
  boundaries (local midnight in, yesterday and unknown dates out),
  buried state, empty state, digest rendering (totals, source groups,
  bury button fires its handler, title click marks read), and the
  CORS-proxy fallback chain exercised via a fetch stub: direct failure
  → allorigins serves the feed; direct failure + a non-feed body from
  allorigins → corsproxy serves it; total failure → rejection.
- Built `dist/` served statically and fetched — **HTTP 200**, correct
  title, digest view present in the shell.
- `git init` + first local commit of source, `.kiro/`, README, LICENSE
  and this log (`.gitignore` covers node_modules/dist; `.kiro` is
  committed, per the rules). No remote, nothing pushed.

### Known gaps after block 2
- CORS-proxy fallback: the fallback *logic* is now exercised end to end
  in the harness, but a genuine browser CORS failure still cannot be
  reproduced in jsdom (it has no CORS enforcement) — real-browser
  confirmation remains part of the demo-path test (task 2.1).
- In-browser demo-path test (task 2.1) and GitHub repo + Pages deploy
  (task 2.2): still pending, handled outside this local block.
- Demo video, blog post, judge simulation, Devpost submission: later
  blocks, per plan.

## Block 2 — repo + deploy fix (2026-12-01)
- Repo populated on GitHub (github.com/dindyam/deadfeed) file by file via the
  web editor; afterwards every uploaded file was fetched back and diffed
  against the local copy — all identical (package.json and the two .kiro.hook
  files differ only in JSON formatting).
- GitHub Pages serves the repo root. To make the raw source run there,
  index.html now links src/style.css directly and loads src/main.js with a
  relative path, and main.js no longer imports the CSS (native browsers
  reject CSS module imports). The Vite build output is unchanged (same
  asset hashes), so the app runs both from the built dist and directly
  from source.

## Block 2 follow-up — fetch chain hardened (2026-12-01)

- Live-site check in a real browser: the app boots and renders on GitHub
  Pages, but all four seed feeds were unreachable through the original
  chain (direct → allorigins raw → corsproxy). Verified separately that
  all four seed feeds are alive (HTTP 200) and that corsproxy.io's
  anonymous endpoint now answers 401 (account required) — the chain, not
  the feeds, was the failure.
- feeds.js: strategies are now { makeUrl, unwrap? } objects and the chain
  is direct → codetabs → corsfix → allorigins raw → allorigins get (JSON
  envelope unwrapped) → cors.lol. Specs updated to match
  (design.md fetch-chain note, steering/tech.md strategy list).
- Verified: npm run build passes; jsdom smoke test with a stubbed fetch
  confirms the chain advances on failure (3 tries to a corsfix success),
  the allorigins-get unwrap parses (5 tries), and total failure throws.
  Real-browser confirmation on the live Pages site is still the open
  check — public proxies rate-limit unpredictably per network.
