// store.js — all DeadFeed state, persisted to localStorage.
// Shape is defined in .kiro/steering/tech.md (key `deadfeed:v1`).

const STORAGE_KEY = 'deadfeed:v1'
export const MAX_ITEMS = 300

// Seeded on first run so the river is alive immediately (Requirement R2).
export const SEED_FEEDS = [
  { url: 'https://feeds.arstechnica.com/arstechnica/index', title: 'Ars Technica' },
  { url: 'https://www.theguardian.com/world/rss', title: 'The Guardian' },
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', title: 'BBC World News' },
  { url: 'https://xkcd.com/atom.xml', title: 'xkcd' },
]

function feedIdFor(url) {
  return `feed:${url}`
}

export function makeFeed(url, title) {
  return {
    id: feedIdFor(url),
    url,
    title: title || url,
    status: 'ok',
    addedAt: Date.now(),
  }
}

function seededState() {
  return {
    feeds: SEED_FEEDS.map((f) => makeFeed(f.url, f.title)),
    items: [],
    read: [],
  }
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seededState()
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.feeds) || !Array.isArray(parsed.items)) {
      return seededState()
    }
    return {
      feeds: parsed.feeds,
      items: parsed.items,
      read: Array.isArray(parsed.read) ? parsed.read : [],
    }
  } catch {
    return seededState()
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage full or unavailable: the app keeps working in-memory.
  }
}

export function findFeed(state, url) {
  return state.feeds.find((f) => f.url === url) || null
}

export function unreadCount(state) {
  const read = new Set(state.read)
  return state.items.filter((item) => !read.has(item.id)).length
}
