/**
 * cache.js
 * Simple in-memory TTL cache for API responses.
 * Prevents hammering ECI / data.gov.in on every request.
 */

const TTL = parseInt(process.env.CACHE_TTL_MS) || 60_000 // 60 seconds default

const store = new Map()

function get(key) {
  const entry = store.get(key)
  if (!entry) return null
  if (Date.now() - entry.cachedAt > TTL) {
    store.delete(key)
    return null
  }
  return entry.data
}

function set(key, data) {
  store.set(key, { data, cachedAt: Date.now() })
}

function flush(key) {
  if (key) store.delete(key)
  else store.clear()
}

function stats() {
  const now = Date.now()
  return Array.from(store.entries()).map(([key, entry]) => ({
    key,
    cachedAt: new Date(entry.cachedAt).toISOString(),
    expiresIn: Math.round((TTL - (now - entry.cachedAt)) / 1000) + 's',
  }))
}

module.exports = { get, set, flush, stats, TTL }
