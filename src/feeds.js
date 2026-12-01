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

// Each strategy is { makeUrl, unwrap? }: makeUrl builds the request URL
// for a feed URL, and unwrap (when present) converts the response body
// into the raw feed XML before parsing. corsproxy.io was dropped: its
// anonymous endpoint now answers 401 (account required). The chain is
// deliberately long and diverse — public proxies rate-limit and go down
// independently, so depth here is what keeps the river flowing.
const FETCH_STRATEGIES = [
  { makeUrl: (url) => url },
  { makeUrl: (url) => `https://api.codetabs.com/v1/proxy?quest=${url}` },
  { makeUrl: (url) => `https://proxy.corsfix.com/?${url}` },
  {
    makeUrl: (url) =>
      `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  },
  {
    makeUrl: (url) =>
      `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
    unwrap: (text) => JSON.parse(text).contents,
  },
  {
    makeUrl: (url) => `https://api.cors.lol/?url=${encodeURIComponent(url)}`,
  },
]

// One strategy attempt: fetch the (possibly proxied) URL and parse the
// body. Throws on network failure, HTTP error, or a body that is not a
// feed — the caller treats all three the same way: try the next strategy.
async function fetchAndParse(strategy, url) {
  const res = await withTimeout(fetch(strategy.makeUrl(url)), FETCH_TIMEOUT_MS)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const text = await res.text()
  return parseFeed(strategy.unwrap ? strategy.unwrap(text) : text, url)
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
  for (const strategy of FETCH_STRATEGIES) {
    try {
      return await fetchAndParse(strategy, url)
    } catch (err) {
      lastError = err
    }
  }
  throw lastError || new Error('fetch failed')
}
