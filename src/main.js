// main.js — bootstrap and event wiring for DeadFeed.

import './style.css'
import { fetchFeed } from './feeds.js'
import {
  loadState,
  saveState,
  makeFeed,
  findFeed,
  unreadCount,
  MAX_ITEMS,
} from './store.js'
import { mergeItems, renderRiver, renderFeedList } from './river.js'
import { buildDigest, renderDigest, isToday } from './digest.js'

const state = loadState()
let view = 'river' // session-only: 'river' | 'digest' (see design.md)
let refreshing = false

const riverEl = document.getElementById('river')
const riverEmptyEl = document.getElementById('river-empty')
const riverRestEl = document.getElementById('river-rest')
const riverLoadingEl = document.getElementById('river-loading')
const riverStatusEl = document.getElementById('river-status')
const riverViewEl = document.getElementById('river-view')
const digestViewEl = document.getElementById('digest-view')
const viewRiverBtn = document.getElementById('view-river-btn')
const viewDigestBtn = document.getElementById('view-digest-btn')
const feedListEl = document.getElementById('feed-list')
const unreadEl = document.getElementById('unread-count')
const formEl = document.getElementById('add-feed-form')
const urlInput = document.getElementById('feed-url')
const formMessageEl = document.getElementById('form-message')

function render() {
  renderRiver(riverEl, state, { onMarkRead: markRead })
  renderFeedList(feedListEl, state, { onRemove: removeFeed })
  renderDigest(digestViewEl, buildDigest(state), state, {
    onMarkRead: markRead,
    onBuryDay: buryDay,
  })
  const n = unreadCount(state)
  unreadEl.textContent = `${n} unread`
  riverEmptyEl.hidden = state.items.length > 0
  riverRestEl.hidden = !(state.items.length > 0 && n === 0)
  riverLoadingEl.hidden = !(refreshing && state.items.length === 0)
  riverViewEl.hidden = view !== 'river'
  digestViewEl.hidden = view !== 'digest'
  viewRiverBtn.classList.toggle('is-active', view === 'river')
  viewDigestBtn.classList.toggle('is-active', view === 'digest')
  viewRiverBtn.setAttribute('aria-pressed', String(view === 'river'))
  viewDigestBtn.setAttribute('aria-pressed', String(view === 'digest'))
}

function setView(next) {
  view = next
  render()
}

function setStatus(text) {
  riverStatusEl.textContent = text
}

// Fetch one feed and merge its items. Returns true on success.
// On failure the feed is marked error and its cached items are kept (R6.3).
async function refreshFeed(feed) {
  try {
    const { title, items } = await fetchFeed(feed.url)
    feed.title = title || feed.title
    feed.status = 'ok'
    const tagged = items.map((item) => ({ ...item, feedId: feed.id }))
    state.items = mergeItems(state.items, tagged, MAX_ITEMS)
    return true
  } catch {
    feed.status = 'error'
    return false
  }
}

async function refreshAll() {
  refreshing = true
  render()
  setStatus('Raising the feeds…')
  const results = await Promise.all(state.feeds.map((f) => refreshFeed(f)))
  refreshing = false
  saveState(state)
  render()
  const failed = results.filter((ok) => !ok).length
  setStatus(
    failed === 0
      ? 'Every feed answered. The river runs in pure time order.'
      : `${failed} feed(s) could not be reached — their last posts remain below.`
  )
}

function setFormMessage(text, kind) {
  formMessageEl.textContent = text
  formMessageEl.classList.toggle('is-error', kind === 'error')
}

async function addFeed(url) {
  if (findFeed(state, url)) {
    setFormMessage('That feed already haunts this crypt.', 'error')
    return
  }
  setFormMessage('Summoning…')
  const feed = makeFeed(url)
  try {
    const { title, items } = await fetchFeed(url)
    feed.title = title || url
    state.feeds.push(feed)
    const tagged = items.map((item) => ({ ...item, feedId: feed.id }))
    state.items = mergeItems(state.items, tagged, MAX_ITEMS)
    saveState(state)
    render()
    setFormMessage(`“${feed.title}” has risen with ${items.length} posts.`)
    formEl.reset()
  } catch {
    setFormMessage(
      `Could not fetch ${url} as an RSS or Atom feed. Check the address and try again.`,
      'error'
    )
  }
}

function removeFeed(feedId) {
  state.feeds = state.feeds.filter((f) => f.id !== feedId)
  state.items = state.items.filter((item) => item.feedId !== feedId)
  saveState(state)
  render()
}

function markRead(itemId) {
  if (!state.read.includes(itemId)) {
    state.read.push(itemId)
    saveState(state)
    render()
  }
}

function markAllRead() {
  state.read = [...new Set([...state.read, ...state.items.map((i) => i.id)])]
  saveState(state)
  render()
}

// Bury the day (R8.3): mark every item published today read.
function buryDay() {
  const now = Date.now()
  const todaysIds = state.items
    .filter((item) => isToday(item, now))
    .map((i) => i.id)
  state.read = [...new Set([...state.read, ...todaysIds])]
  saveState(state)
  render()
}

formEl.addEventListener('submit', (event) => {
  event.preventDefault()
  const url = urlInput.value.trim()
  if (url) addFeed(url)
})
document.getElementById('refresh-btn').addEventListener('click', refreshAll)
document.getElementById('mark-all-btn').addEventListener('click', markAllRead)
viewRiverBtn.addEventListener('click', () => setView('river'))
viewDigestBtn.addEventListener('click', () => setView('digest'))

// Boot: render whatever is cached immediately, then refresh (R5.2).
saveState(state)
render()
refreshAll()
