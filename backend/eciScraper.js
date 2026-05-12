/**
 * eciScraper.js
 * Scrapes live results from results.eci.gov.in during election counting days.
 * Falls back to historical mock/static data when not in counting window.
 */

const axios = require('axios')
const cheerio = require('cheerio')

// Browser-like headers to avoid bot blocks
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'en-IN,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br',
  'Referer': 'https://results.eci.gov.in/',
  'Cache-Control': 'no-cache',
}

const ECI_BASE = process.env.ECI_RESULTS_URL || 'https://results.eci.gov.in'

/**
 * Attempt to scrape live ECI results page.
 * Returns null if unreachable (off-season / blocked).
 */
async function scrapeEciLiveResults() {
  try {
    const res = await axios.get(ECI_BASE, {
      headers: HEADERS,
      timeout: 10000,
    })

    const $ = cheerio.load(res.data)
    const results = []

    // ECI renders party-wise seats in a table with class "table-responsive"
    // The selectors below work for the 2024 GE results page structure
    $('table.table-responsive tbody tr, .tbl-result tr').each((i, row) => {
      const cols = $(row).find('td')
      if (cols.length < 3) return
      const party = $(cols[0]).text().trim()
      const won = parseInt($(cols[1]).text().trim()) || 0
      const leading = parseInt($(cols[2]).text().trim()) || 0
      const total = parseInt($(cols[3]).text().trim()) || won + leading
      if (party) results.push({ party, won, leading, total })
    })

    return results.length > 0 ? { source: 'eci-live', timestamp: new Date().toISOString(), results } : null
  } catch (err) {
    return null // Silently fail – ECI blocks or no election is active
  }
}

/**
 * Try to get partial / trend data from eci.gov.in
 */
async function scrapeEciTrends() {
  try {
    const url = `${ECI_BASE}/AcResultGenOct2024.aspx`
    const res = await axios.get(url, { headers: HEADERS, timeout: 8000 })
    const $ = cheerio.load(res.data)
    const trends = []

    $('table tr').each((i, row) => {
      const cols = $(row).find('td')
      if (cols.length >= 4) {
        trends.push({
          constituency: $(cols[0]).text().trim(),
          leadingCandidate: $(cols[1]).text().trim(),
          party: $(cols[2]).text().trim(),
          margin: $(cols[3]).text().trim(),
        })
      }
    })

    return trends.length > 0 ? trends : null
  } catch {
    return null
  }
}

module.exports = { scrapeEciLiveResults, scrapeEciTrends }
