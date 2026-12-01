# Product Steering — DeadFeed

## What DeadFeed is
DeadFeed resurrects the chronological feed. The user adds RSS/Atom feeds of
creators and publications they deliberately chose, and DeadFeed merges every
item into ONE river sorted strictly newest-first. There is no ranking, no
recommendation, no engagement metric, no "because you liked" — time is the
only ordering principle. That purity is the product.

## The story we are telling
Algorithmic feeds buried the chronological timeline around 2016, and beloved
readers (Google Reader, 2013) died with it. DeadFeed is a resurrection, staged
as a graveyard: dead platforms rest as tombstones in the sidebar while the
one thing they did right — showing you everything you subscribed to, in
order — walks again.

## Users
- Creators and heavy readers who feel their subscriptions are being filtered
  by an algorithm they never asked for.
- Anyone who can paste a URL. The demo must land in 10 seconds: paste a feed
  URL, watch real posts appear in pure time order.

## Product rules (non-negotiable)
1. **Time order only.** Items are sorted by publish timestamp, descending.
   Nothing may re-rank, pin, boost, or hide items.
2. **User-chosen sources only.** Nothing enters the river that the user did
   not subscribe to. No suggested content, ever.
3. **Local first.** All state (feeds, read marks, cached items) lives in the
   browser's localStorage. No accounts, no server, no tracking.
4. **Honest failures.** If a feed cannot be fetched, say so on that feed —
   never silently drop it.

## Voice and look
Haunting but usable: a graveyard at night. Dark surfaces, tombstone motifs
for dead platforms, restrained accent color. The joke never gets in the way
of reading — typography and timestamps stay crisp and legible.

## Out of scope (do not build)
Accounts, cloud sync, OPML import, full-text extraction, push notifications,
mobile apps, AI-generated summaries via external APIs, sharing/export.
