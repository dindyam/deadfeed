// river.js — merging, sorting, and rendering the chronological river.
// The merge/sort core is pure (no DOM) so it can be exercised from Node.

// Merge incoming items into existing ones: dedupe by id (incoming copy
// wins), sort strictly by timestamp descending, cap the total.
export function mergeItems(existing, incoming, maxItems = 300) {
  const byId = new Map()
  for (const item of existing) byId.set(item.id, item)
  for (const item of incoming) byId.set(item.id, item)
  const merged = [...byId.values()]
  merged.sort((a, b) => b.timestamp - a.timestamp)
  return merged.slice(0, maxItems)
}

export function formatTimestamp(ts) {
  if (!ts) return 'date unknown'
  return new Date(ts).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function timeAgo(ts, now = Date.now()) {
  if (!ts) return ''
  const seconds = Math.max(0, Math.floor((now - ts) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return ''
}

function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text != null) node.textContent = text
  return node
}

// Render the whole river. Full re-render on state change: at ≤300 items
// this is simple and fast enough (see design.md).
export function renderRiver(listEl, state, { onMarkRead }) {
  const read = new Set(state.read)
  const feedTitles = new Map(state.feeds.map((f) => [f.id, f.title]))
  listEl.replaceChildren()

  for (const item of state.items) {
    const li = el('li', 'river-item' + (read.has(item.id) ? ' is-read' : ''))

    const meta = el('div', 'item-meta')
    meta.append(
      el('span', 'item-source', feedTitles.get(item.feedId) || 'Unknown feed')
    )
    const ago = timeAgo(item.timestamp)
    meta.append(
      el(
        'time',
        'item-time',
        formatTimestamp(item.timestamp) + (ago ? ` · ${ago}` : '')
      )
    )
    li.append(meta)

    const heading = el('h3', 'item-title')
    const link = el('a', null, item.title)
    link.href = item.link
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.addEventListener('click', () => onMarkRead(item.id))
    heading.append(link)
    li.append(heading)

    if (item.summary) li.append(el('p', 'item-summary', item.summary))

    if (!read.has(item.id)) {
      const btn = el('button', 'mark-read-btn', '† Lay to rest (mark read)')
      btn.type = 'button'
      btn.addEventListener('click', () => onMarkRead(item.id))
      li.append(btn)
    } else {
      li.append(el('span', 'read-mark', '† at rest'))
    }

    listEl.append(li)
  }
}

// Render the sidebar feed list with per-feed status and a remove control.
export function renderFeedList(listEl, state, { onRemove }) {
  listEl.replaceChildren()
  if (state.feeds.length === 0) {
    listEl.append(
      el(
        'li',
        'feed-list-empty',
        'No feeds yet — your crypt awaits its first haunting.'
      )
    )
    return
  }
  for (const feed of state.feeds) {
    const li = el('li', 'feed-row')
    const info = el('div', 'feed-info')
    info.append(el('span', 'feed-title', feed.title))
    info.append(
      el(
        'span',
        'feed-status ' + (feed.status === 'error' ? 'is-error' : 'is-ok'),
        feed.status === 'error' ? '† unreachable — keeping last posts' : 'alive'
      )
    )
    li.append(info)
    const btn = el('button', 'remove-feed-btn', 'Bury')
    btn.type = 'button'
    btn.title = `Remove ${feed.title}`
    btn.addEventListener('click', () => onRemove(feed.id))
    li.append(btn)
    listEl.append(li)
  }
}
