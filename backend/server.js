/**
 * server.js – Election Insights Backend
 * 
 * Data pipeline:
 *   1. results.eci.gov.in  ← scraper (live during counting events)
 *   2. data.gov.in OGD API ← official datasets (requires free API key)
 *   3. staticFallback.js   ← official 2024 final results (always available)
 * 
 * Endpoints:
 *   GET /api/summary           - Election overview stats
 *   GET /api/parties           - Party-wise results (+ 2019 comparison)
 *   GET /api/phases            - Phase-wise turnout
 *   GET /api/states            - State-wise breakdown
 *   GET /api/constituencies    - All/filtered constituency results
 *   GET /api/live              - ECI live scrape attempt (counting day only)
 *   GET /api/candidates        - data.gov.in candidate data
 *   GET /api/cache/stats       - Cache status
 *   POST /api/cache/flush      - Flush cache
 *   GET /api/status            - Server & data source health check
 */

require('dotenv').config()
const express = require('express')
const cors = require('cors')
const cron = require('node-cron')
const cache = require('./cache')
const { scrapeEciLiveResults, scrapeEciTrends } = require('./eciScraper')
const { getCandidates2024, getPartyResults2024, validateApiKey } = require('./dataGovClient')
const fallback = require('./staticFallback')

const app = express()
const PORT = process.env.PORT || 3001

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5174', 'http://localhost:5173', 'http://127.0.0.1:5174'] }))
app.use(express.json())

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// ─── Helpers ──────────────────────────────────────────────────────────────────
function sendSuccess(res, data, meta = {}) {
  res.json({ ok: true, ...meta, data })
}

function sendError(res, message, status = 500) {
  res.status(status).json({ ok: false, error: message })
}

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /api/status
 * Health check + source availability info
 */
app.get('/api/status', async (req, res) => {
  const apiKeyValid = await validateApiKey(process.env.DATA_GOV_API_KEY)
  const eciLive = await scrapeEciLiveResults()

  sendSuccess(res, {
    server: 'online',
    dataSources: {
      eciLive: {
        available: !!eciLive,
        note: eciLive
          ? '✅ ECI live site is accessible – counting may be active'
          : '⚠️ ECI live site blocked/offline – using official static results (normal during non-counting period)',
        url: 'https://results.eci.gov.in',
      },
      dataGovIn: {
        available: apiKeyValid,
        note: apiKeyValid
          ? '✅ data.gov.in API key is valid'
          : '⚠️ data.gov.in API key invalid or missing – GET free key at https://data.gov.in/user/register',
        url: 'https://data.gov.in',
      },
      staticFallback: {
        available: true,
        note: '✅ Official 2024 Lok Sabha final results (sourced from eci.gov.in statistical reports)',
        lastUpdated: '2024-06-04',
      },
    },
    cacheStats: cache.stats(),
  })
})

/**
 * GET /api/summary
 * Overall election summary (totals, majority, etc.)
 */
app.get('/api/summary', (req, res) => {
  const cacheKey = 'summary'
  const cached = cache.get(cacheKey)
  if (cached) return sendSuccess(res, cached, { fromCache: true })

  const data = {
    ...fallback.SUMMARY_2024,
    majorityStatus: fallback.SUMMARY_2024.ndaTotal >= fallback.SUMMARY_2024.majorityMark
      ? { winner: 'NDA', label: 'NDA secures majority', clear: true }
      : fallback.SUMMARY_2024.indiaTotal >= fallback.SUMMARY_2024.majorityMark
        ? { winner: 'INDIA', label: 'INDIA Alliance secures majority', clear: true }
        : { winner: null, label: 'Hung Parliament – coalition required', clear: false },
  }

  cache.set(cacheKey, data)
  sendSuccess(res, data, { source: 'eci.gov.in official results', year: 2024 })
})

/**
 * GET /api/parties?year=2024
 * Party-wise results with optional 2019 comparison
 */
app.get('/api/parties', async (req, res) => {
  const year = parseInt(req.query.year) || 2024
  const cacheKey = `parties-${year}`
  const cached = cache.get(cacheKey)
  if (cached) return sendSuccess(res, cached, { fromCache: true })

  try {
    // Try data.gov.in first
    let source = 'eci-static'
    let parties = fallback.PARTY_RESULTS_2024

    if (year === 2024) {
      try {
        const govData = await getPartyResults2024()
        if (govData?.records?.length > 0) {
          // Map data.gov.in fields to our schema
          parties = govData.records.map(r => ({
            party: r.party || r.party_name || r.party_abbreviation,
            won: parseInt(r.won) || parseInt(r.seats_won) || 0,
            leading: parseInt(r.leading) || 0,
            total: parseInt(r.total) || parseInt(r.seats_won) || 0,
            voteSharePct: parseFloat(r.vote_share || r.vote_share_percentage || 0),
          }))
          source = 'data.gov.in'
        }
      } catch (err) {
        console.warn('[data.gov.in] Party results fetch failed, using static:', err.message)
      }
    } else if (year === 2019) {
      parties = fallback.PARTY_RESULTS_2019
    }

    // Merge with 2019 data for comparison
    const parties2019 = fallback.PARTY_RESULTS_2019
    const enriched = parties.map(p => ({
      ...p,
      seats2019: parties2019.find(p2 => p2.party === p.party)?.won ?? null,
      swing: p.total - (parties2019.find(p2 => p2.party === p.party)?.won ?? p.total),
    }))

    cache.set(cacheKey, enriched)
    sendSuccess(res, enriched, { source, year, total: enriched.length })
  } catch (err) {
    sendError(res, err.message)
  }
})

/**
 * GET /api/phases
 * Phase-wise voter turnout
 */
app.get('/api/phases', (req, res) => {
  const cacheKey = 'phases'
  const cached = cache.get(cacheKey)
  if (cached) return sendSuccess(res, cached, { fromCache: true })

  const data = fallback.PHASE_TURNOUT_2024
  cache.set(cacheKey, data)
  sendSuccess(res, data, { source: 'eci.gov.in', phases: data.length })
})

/**
 * GET /api/states
 * State-wise seat distribution
 */
app.get('/api/states', (req, res) => {
  const cacheKey = 'states'
  const cached = cache.get(cacheKey)
  if (cached) return sendSuccess(res, cached, { fromCache: true })

  const data = fallback.STATE_RESULTS_2024
  cache.set(cacheKey, data)
  sendSuccess(res, data, { source: 'eci.gov.in', states: data.length })
})

/**
 * GET /api/constituencies?state=&party=&search=&page=&limit=
 * Constituency results with filtering
 */
app.get('/api/constituencies', (req, res) => {
  const { state, party, search, page = 1, limit = 20 } = req.query
  const cacheKey = `constituencies-${state}-${party}-${search}-${page}-${limit}`
  const cached = cache.get(cacheKey)
  if (cached) return sendSuccess(res, cached, { fromCache: true })

  let results = [...fallback.CONSTITUENCIES_2024]

  if (state) results = results.filter(c => c.state.toLowerCase().includes(state.toLowerCase()))
  if (party) results = results.filter(c => c.winner === party || c.runnerUp === party)
  if (search) results = results.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.candidate.toLowerCase().includes(search.toLowerCase())
  )

  const total = results.length
  const offset = (parseInt(page) - 1) * parseInt(limit)
  const paginated = results.slice(offset, offset + parseInt(limit))

  cache.set(cacheKey, paginated)
  sendSuccess(res, paginated, {
    source: 'eci.gov.in',
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    pages: Math.ceil(total / parseInt(limit)),
  })
})

/**
 * GET /api/live
 * Attempt live scrape of ECI results site.
 * Returns scraped data during counting events, otherwise explains why not available.
 */
app.get('/api/live', async (req, res) => {
  const cacheKey = 'eci-live'
  const cached = cache.get(cacheKey)
  if (cached) return sendSuccess(res, cached, { fromCache: true })

  try {
    const liveResults = await scrapeEciLiveResults()
    if (liveResults) {
      cache.set(cacheKey, liveResults)
      return sendSuccess(res, liveResults, { source: 'eci-live-scrape' })
    }

    // ECI not live → return official final results with explanation
    sendSuccess(res, {
      source: 'eci-static-final',
      liveAvailable: false,
      message: 'ECI live results site is currently not serving live data. This is normal outside counting events. Showing official final results for Lok Sabha 2024.',
      countingDate: '2024-06-04',
      nextElection: 'Bihar Assembly 2025 / Delhi Assembly 2025',
      results: fallback.PARTY_RESULTS_2024,
    })
  } catch (err) {
    sendError(res, `ECI scrape failed: ${err.message}`)
  }
})

/**
 * GET /api/candidates?state=&limit=&page=
 * Fetch candidates from data.gov.in OGD API
 */
app.get('/api/candidates', async (req, res) => {
  const { state, limit = 50, page = 1 } = req.query
  const offset = (parseInt(page) - 1) * parseInt(limit)
  const cacheKey = `candidates-${state}-${limit}-${page}`
  const cached = cache.get(cacheKey)
  if (cached) return sendSuccess(res, cached, { fromCache: true })

  try {
    const data = await getCandidates2024(state, parseInt(limit))
    if (!data) throw new Error('No data returned from data.gov.in')

    cache.set(cacheKey, data.records)
    sendSuccess(res, data.records, {
      source: 'data.gov.in',
      total: data.total,
      count: data.count,
      fetchedAt: data.fetchedAt,
    })
  } catch (err) {
    // Fallback to constituency winners as candidates
    const fallbackCandidates = fallback.CONSTITUENCIES_2024.map(c => ({
      constituency: c.name,
      state: c.state,
      winner: c.candidate,
      winnerParty: c.winner,
      winnerVotes: c.votes,
      runnerUp: c.runnerCandidate,
      runnerParty: c.runnerUp,
      margin: c.margin,
      turnout: c.turnout,
    }))
    sendSuccess(res, fallbackCandidates, {
      source: 'eci-static',
      note: `data.gov.in unavailable: ${err.message}. Showing official ECI data.`,
    })
  }
})

/**
 * GET /api/cache/stats
 */
app.get('/api/cache/stats', (req, res) => {
  sendSuccess(res, cache.stats())
})

/**
 * POST /api/cache/flush
 */
app.post('/api/cache/flush', (req, res) => {
  const { key } = req.body
  cache.flush(key)
  sendSuccess(res, { flushed: key || 'all' })
})

// ─── Cron: Auto-poll ECI during counting events ────────────────────────────────
// Polls every 60 seconds – only useful on counting day (June 4, 2024 etc.)
// You can change the interval via ECI_POLL_INTERVAL_SECONDS in .env
cron.schedule(`*/${process.env.ECI_POLL_INTERVAL_SECONDS || 60} * * * * *`, async () => {
  console.log('[CRON] Polling ECI live results...')
  try {
    const live = await scrapeEciLiveResults()
    if (live) {
      cache.set('eci-live', live)
      console.log(`[CRON] ✅ ECI live data updated – ${live.results?.length} parties`)
    } else {
      console.log('[CRON] ⚠️ ECI not in live mode (off-season)')
    }
  } catch (err) {
    console.error('[CRON] ECI poll error:', err.message)
  }
})

// ─── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  sendError(res, `Endpoint ${req.path} not found. Available: /api/summary, /api/parties, /api/phases, /api/states, /api/constituencies, /api/live, /api/candidates, /api/status`, 404)
})

// ─── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════╗
║        🇮🇳  Election Insights API Server             ║
║  Port: ${PORT}  |  Data Sources:                         ║
║  • results.eci.gov.in (live scraper)                 ║
║  • data.gov.in OGD API (candidates & datasets)       ║
║  • ECI official final results (static fallback)      ║
╚══════════════════════════════════════════════════════╝
  `)
  console.log(`[API] Endpoints: http://localhost:${PORT}/api/status`)
})

module.exports = app
