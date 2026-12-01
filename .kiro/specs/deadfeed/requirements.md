# DeadFeed — Requirements

## Introduction
DeadFeed is a single-page web app that resurrects the chronological feed.
Users subscribe to RSS/Atom feeds; DeadFeed merges all items into one river
sorted strictly by publish time, newest first. It is a Kiroween 2026 entry
in the Resurrection category. All state is local to the browser.

## Glossary
- **Feed**: an RSS 2.0 or Atom document at a user-supplied URL.
- **Item**: one post/entry from a feed, normalized per the tech steering doc.
- **River**: the single merged, time-ordered list of items from all feeds.
- **Read mark**: a persistent flag on an item the user has opened or dismissed.

## Requirements

### R1 — Add a feed
**User story:** As a reader, I want to paste an RSS/Atom URL and subscribe,
so the feed's posts join my river.
Acceptance criteria:
1. WHEN the user submits a URL, THE SYSTEM SHALL fetch it (direct, then
   CORS-proxy fallbacks) and parse it as RSS or Atom.
2. WHEN parsing succeeds, THE SYSTEM SHALL add the feed using the feed's own
   title and immediately merge its items into the river.
3. WHEN the URL cannot be fetched or parsed, THE SYSTEM SHALL show an error
   naming the URL and SHALL NOT add a broken feed silently.
4. WHEN the URL is already subscribed, THE SYSTEM SHALL say so instead of
   adding a duplicate.

### R2 — Seeded demo feeds
**User story:** As a first-time visitor, I want the river to be alive
immediately, so I understand the product in 10 seconds.
Acceptance criteria:
1. WHEN the app loads with no saved state, THE SYSTEM SHALL seed exactly 4
   working demo feeds (Hacker News, The Verge, BBC World News, xkcd) and
   fetch their items.
2. Seeded feeds SHALL behave like user-added feeds (removable, refreshable).

### R3 — The river (chronological merge)
**User story:** As a reader, I want every item from every feed in one list
ordered by time and nothing else.
Acceptance criteria:
1. THE SYSTEM SHALL sort all items by publish timestamp, descending.
2. Each rendered item SHALL show: title (linking to the original), source
   feed name, and publish timestamp.
3. Duplicate items (same id) SHALL appear once.
4. THE SYSTEM SHALL NOT rank, pin, recommend, or hide any item.

### R4 — Mark as read
**User story:** As a reader, I want to mark items read so the river shows me
what is new.
Acceptance criteria:
1. WHEN the user clicks an item's title or its "mark read" control, THE
   SYSTEM SHALL mark it read and render it visually dimmed.
2. THE SYSTEM SHALL show a live unread count.
3. A "mark all read" control SHALL mark every currently loaded item read.

### R5 — Persistence
**User story:** As a returning reader, I want my feeds and read marks to
survive reloads.
Acceptance criteria:
1. THE SYSTEM SHALL persist feeds, cached items (max 300), and read marks to
   localStorage on every mutation.
2. WHEN the app loads with saved state, THE SYSTEM SHALL render the cached
   river immediately, then refresh feeds in the background.

### R6 — Remove and refresh feeds
Acceptance criteria:
1. THE SYSTEM SHALL let the user remove a feed; its items leave the river.
2. THE SYSTEM SHALL provide a refresh action that re-fetches all feeds and
   merges new items without losing read marks.
3. WHEN a refresh fails for a feed, THE SYSTEM SHALL mark that feed's status
   as error in the UI and keep its previously cached items.

### R7 — Graveyard presentation (basic form in block 1; polished in block 2)
Acceptance criteria:
1. THE UI SHALL use a dark, haunting graveyard theme.
2. THE sidebar SHALL show tombstones for dead platforms (name + years),
   clearly decorative, never mixed into the river.
3. Final visual polish was delivered in block 2 (typography, spacing,
   responsive layout, focus states, empty/loading/error states); the
   daily-digest view is specified separately as R8.

### R8 — Daily digest (the undertaker's digest)
**User story:** As a reader, I want a closing summary of today's posts, so I
can catch up at a glance and put the day to rest.
Acceptance criteria:
1. THE SYSTEM SHALL provide a digest view of the items published on the
   current local calendar day, grouped by source feed, showing a per-source
   item count and the day's totals (items today, unread today, sources that
   posted today).
2. Each source group SHALL list its most recent items of the day (up to 3)
   as title links, and the digest SHALL list the day's latest items overall
   (up to 5).
3. A "bury the day" action SHALL mark every item from the current day read;
   once no unread items from today remain, THE SYSTEM SHALL show the day
   as buried.
4. WHEN no items carry today's date, THE SYSTEM SHALL show an empty state
   in place of the digest.
5. Items with unknown dates (timestamp 0) SHALL NOT be counted in the
   digest, since they cannot be attributed to a day.
6. THE SYSTEM SHALL compute the digest locally from already-loaded items —
   no extra fetches and no external service.
