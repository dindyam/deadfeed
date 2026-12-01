// digest.js — the undertaker's digest (Requirement R8).
// buildDigest is pure (no DOM) so it can be exercised from Node; rendering
// lives below it, mirroring the split in river.js.

// Local start/end of the calendar day containing `ts`.
export function dayBounds(ts) {
  const d = new Date(ts)
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  return { start, end: start + 24 * 60 * 60 * 1000 }
}

export function isToday(item, now = Date.now()) {
  if (!item.timestamp) return false // unknown dates belong to no day (R8.5)
  const { start, end } = dayBounds(now)
  return item.timestamp >= start && item.timestamp < end
}

// Build the digest model for the day containing `now`.
// state.items is already sorted newest-first (river invariant), so the
// first items encountered per group are that group's latest.
export function buildDigest(state, now = Date.now()) {
  const read = new Set(state.read)
  const feedTitles = new Map(state.feeds.map((f) => [f.id, f.title]))
  const todays = state.items.filter((item) => isToday(item, now))

  const byFeed = new Map()
  for (const item of todays) {
    if (!byFeed.has(item.feedId)) byFeed.set(item.feedId, [])
    byFeed.get(item.feedId).push(item)
  }

  const sources = [...byFeed.entries()]
    .map(([feedId, items]) => ({
      feedId,
      title: feedTitles.get(feedId) || 'Unknown feed',
      count: items.length,
      unread: items.filter((i) => !read.has(i.id)).length,
      items: items.slice(0, 3),
    }))
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))

  const unreadToday = todays.filter((i) => !read.has(i.id)).length
  return {
    dateLabel: new Date(now).toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    totalToday: todays.length,
    unreadToday,
    sourceCount: sources.length,
    sources,
    topItems: todays.slice(0, 5),
    buried: todays.length > 0 && unreadToday === 0,
  }
}

function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text != null) node.textContent = text
  return node
}

function itemLink(item, onMarkRead) {
  const a = el('a', 'digest-item-link', item.title)
  a.href = item.link
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  a.addEventListener('click', () => onMarkRead(item.id))
  return a
}

// Render the digest panel. Handlers: { onMarkRead, onBuryDay }.
export function renderDigest(container, digest, state, { onMarkRead, onBuryDay }) {
  const read = new Set(state.read)
  container.replaceChildren()

  container.append(el('h2', 'digest-title', "The Undertaker's Digest"))
  container.append(el('p', 'digest-date', digest.dateLabel))

  if (digest.totalToday === 0) {
    container.append(
      el(
        'p',
        'digest-empty',
        'Nothing rose today. The crypt is quiet — check back after the next haunting, or raise the feeds.'
      )
    )
    return
  }

  container.append(
    el(
      'p',
      'digest-totals',
      `${digest.totalToday} posts rose today from ${digest.sourceCount} ` +
        `${digest.sourceCount === 1 ? 'source' : 'sources'} · ` +
        `${digest.unreadToday} still unread`
    )
  )

  const topSection = el('section', 'digest-section')
  topSection.append(el('h3', null, 'Latest from the crypt'))
  const topList = el('ol', 'digest-top-list')
  for (const item of digest.topItems) {
    const li = el('li', 'digest-top-item' + (read.has(item.id) ? ' is-read' : ''))
    li.append(itemLink(item, onMarkRead))
    topList.append(li)
  }
  topSection.append(topList)
  container.append(topSection)

  const sourcesSection = el('section', 'digest-section')
  sourcesSection.append(el('h3', null, 'By source'))
  for (const source of digest.sources) {
    const block = el('div', 'digest-source')
    block.append(
      el(
        'h4',
        'digest-source-name',
        `${source.title} — ${source.count} today` +
          (source.unread > 0 ? ` (${source.unread} unread)` : '')
      )
    )
    const list = el('ul', 'digest-source-list')
    for (const item of source.items) {
      const li = el('li', read.has(item.id) ? 'is-read' : '')
      li.append(itemLink(item, onMarkRead))
      list.append(li)
    }
    block.append(list)
    sourcesSection.append(block)
  }
  container.append(sourcesSection)

  if (digest.buried) {
    container.append(
      el(
        'p',
        'digest-buried',
        `† The day is buried. All ${digest.totalToday} of today's posts are at rest.`
      )
    )
  } else {
    const btn = el(
      'button',
      'bury-day-btn',
      `† Bury the day (mark today's ${digest.unreadToday} unread read)`
    )
    btn.type = 'button'
    btn.addEventListener('click', onBuryDay)
    container.append(btn)
  }
}
