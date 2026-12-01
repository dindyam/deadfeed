# DeadFeed — Tasks

## Block 1 (2026-12-01) — spec, scaffold, core river
- [x] 1.1 Write steering docs (product, tech, structure)
- [x] 1.2 Write spec: requirements.md, design.md, tasks.md (before code)
- [x] 1.3 Add agent hooks (.kiro/hooks/)
- [x] 1.4 Scaffold Vite + vanilla JS project (package.json, vite.config.js, index.html)
- [x] 1.5 Implement src/feeds.js — fetch fallback chain + RSS/Atom parser (R1, R2)
- [x] 1.6 Implement src/store.js — localStorage state, seeding, persistence (R2, R5)
- [x] 1.7 Implement src/river.js + src/main.js — merged chronological river,
      mark-as-read, unread count, add/remove/refresh (R3, R4, R6)
- [x] 1.8 Basic graveyard theme in src/style.css — dark, tombstone sidebar (R7 basic)
- [x] 1.9 README.md + MIT LICENSE
- [x] 1.10 Verify: production build, static serve + fetch, seed feeds return
      dated items, merge/sort logic exercised from Node
- [x] 1.11 BUILD_LOG.md — honest record incl. Kiro session notes

## Block 2 (planned 2026-12-02) — demo path end-to-end + deploy
- [ ] 2.1 Full demo-path test in a real browser (paste URL → items in order)
- [ ] 2.2 GitHub repo + GitHub Pages deploy (accounts handled separately)
- [x] 2.3 Empty states, loading states, error polish — done in the local
      block below (2026-12-01)

## Block 2-local (2026-12-01) — digest + polish, pulled forward from block 3
Local work only (no accounts, no deploy) — done early because it does not
depend on 2.1/2.2, which remain open above.
- [x] B2.1 Spec first: R8 (daily digest) added to requirements.md, digest
      section added to design.md, this section added to tasks.md
- [x] B2.2 Implement src/digest.js — buildDigest (pure) + renderDigest (R8)
- [x] B2.3 Wire view toggle (river/digest) + bury-the-day into
      index.html + src/main.js
- [x] B2.4 Graveyard polish pass in src/style.css — typography, spacing,
      responsive behavior, focus states, empty/loading/error states,
      reduced-motion support (R7 final form, 2.3)
- [x] B2.5 Exercise the CORS-proxy fallback path in the harness via a
      fetch stub; extend the harness with digest checks
- [x] B2.6 Verify: production build, full harness (block-1 checks +
      digest/proxy checks), static serve of dist/ → HTTP 200
- [x] B2.7 git init + clean local commit (source + .kiro + docs; no push)
- [x] B2.8 BUILD_LOG.md block-2 entry

## Block 3 (planned 2026-12-03) — presentation
- [x] 3.1 Daily-digest view — moved to Block 2-local (B2.2), done there
- [x] 3.2 Final graveyard visual polish pass — moved to Block 2-local
      (B2.4), done there
- [ ] 3.3 Demo video (<3 min, public YouTube) + blog post draft

## Block 4 (planned 2026-12-04) — judge sim + ship
- [ ] 4.1 Judge simulation against the 5 criteria; fix-now bucket only
- [ ] 4.2 Final verification; submit on Devpost before 20:00 Shanghai
- [ ] 4.3 Social post with #KiroweenHackathon26

## Deviations from spec
- 2026-12-01: Kiro CLI chat is unavailable (account-level suspension error
  from the Kiro service — see BUILD_LOG.md). Spec and code for block 1 are
  being produced manually following this same spec-driven workflow; the
  `.kiro/` artifacts are real, and the Kiro generation steps will be re-run
  through Kiro if the account is restored in time. Recorded here per the
  structure steering rule.
