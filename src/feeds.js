// feeds.js — fetching and parsing RSS 2.0 / Atom feeds.
// Fetching walks a fallback chain (direct, then public CORS proxies)
// because most feed hosts do not send CORS headers. A response only
// counts as success if it parses as a feed and yields a title.

const FETCH_TIMEOUT_MS = 15000

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('request timed out')), ms)
    ),
  ])
}

const FETCH_STRATEGIES = [
  (url) => url,
  (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url) => `https://corsproxy.io/?url=${encodeURIComponent(url)}`,
]

// One strategy attempt: fetch the (possibly proxied) URL and parse the
// body. Throws on network failure, HTTP error, or a body that is not a
// feed — the caller treats all three the same way: try the next strategy.
async function fetchAndParse(makeUrl, url) {
  const res = await withTimeout(fetch(makeUrl(url)), FETCH_TIMEOUT_MS)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return parseFeed(await res.text(), url)
}

export function stripHtml(html) {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
}

export function parseDate(raw) {
  if (!raw) return 0
  const t = Date.parse(raw)
  return Number.isNaN(t) ? 0 : t
}

function textOf(parent, tag) {
  const el = parent.getElementsByTagName(tag)[0]
  return el ? (el.textContent || '').trim() : ''
}

function parseRss(doc, feedUrl) {
  const channel = doc.getElementsByTagName('channel')[0]
  if (!channel) return null
  const title = textOf(channel, 'title') || feedUrl
  const items = []
  for (const node of channel.getElementsByTagName('item')) {
    const link = textOf(node, 'link')
    const guid = textOf(node, 'guid')
    const id = link || guid
    if (!id) continue
    items.push({
      id,
      title: textOf(node, 'title') || '(untitled)',
      link: link || guid,
      timestamp: parseDate(
        textOf(node, 'pubDate') || textOf(node, 'dc:date')
      ),
      summary: stripHtml(textOf(node, 'description')).slice(0, 240),
    })
  }
  return { title, items }
}

function atomLink(entry) {
  const links = entry.getElementsByTagName('link')
  for (const link of links) {
    const rel = link.getAttribute('rel')
    if (!rel || rel === 'alternate') return link.getAttribute('href') || ''
  }
  return links[0] ? links[0].getAttribute('href') || '' : ''
}

function parseAtom(doc, feedUrl) {
  const feed = doc.getElementsByTagName('feed')[0]
  if (!feed) return null
  const title = textOf(feed, 'title') || feedUrl
  const items = []
  for (const entry of feed.getElementsByTagName('entry')) {
    const link = atomLink(entry)
    const id = textOf(entry, 'id') || link
    if (!id) continue
    items.push({
      id,
      title: textOf(entry, 'title') || '(untitled)',
      link: link || id,
      timestamp: parseDate(
        textOf(entry, 'published') || textOf(entry, 'updated')
      ),
      summary: stripHtml(
        textOf(entry, 'summary') || textOf(entry, 'content')
      ).slice(0, 240),
    })
  }
  return { title, items }
}

// Parse an XML string as RSS or Atom. Returns { title, items } where each
// item is { id, title, link, timestamp, summary } (feedId added by caller).
export function parseFeed(xmlText, feedUrl) {
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml')
  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new Error('response was not valid XML')
  }
  const parsed = parseRss(doc, feedUrl) || parseAtom(doc, feedUrl)
  if (!parsed) throw new Error('response was not an RSS or Atom feed')
  return parsed
}

// Fetch a feed URL through the fallback chain and parse it. A strategy
// only counts as success if its body parses as RSS/Atom (design.md), so a
// proxy that answers with an error page does not end the chain.
export async function fetchFeed(url) {
  let lastError = null
  for (const makeUrl of FETCH_STRATEGIES) {
    try {
      return await fetchAndParse(makeUrl, url)
    } catch (err) {
      lastError = err
    }
  }
  throw lastError || new Error('fetch failed')
}
