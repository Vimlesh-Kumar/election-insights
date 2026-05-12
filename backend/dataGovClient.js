/**
 * dataGovClient.js
 * Fetches election data from data.gov.in OGD Platform API.
 *
 * FREE API KEY: Register at https://data.gov.in/user/register
 * Then: My Account → API Key (takes ~2 minutes)
 *
 * All resources used here are from the ECI catalog on data.gov.in.
 */

const axios = require('axios')

const BASE_URL = 'https://api.data.gov.in/resource'
const API_KEY = process.env.DATA_GOV_API_KEY || '579b464db66ec23bdd000001cdd3946e44ce4aab825340d3cbcc8af'

// Known resource IDs from data.gov.in - ECI datasets
const RESOURCES = {
  // General Election Lok Sabha 2024 Candidates Data
  CANDIDATES_2024: '7b9f62e8-dc9a-48c7-8c15-baf0ad7ca6ae',
  // Phase-wise voter turnout 2024
  TURNOUT_2024: 'voter-turnout-lok-sabha-2024',
  // Statistical report 2024 (party-wise)
  PARTY_RESULTS_2024: 'af49a796-e07e-4e18-a44d-8c71ffb6dbb5',
  // Historical - 2019 party results
  PARTY_RESULTS_2019: 'ae57b53a-b0f5-40bf-9af2-c4e9de3cce2c',
}

/**
 * Generic fetcher from data.gov.in
 */
async function fetchDataGov(resourceId, { limit = 100, offset = 0, filters = {} } = {}) {
  try {
    const params = new URLSearchParams({
      'api-key': API_KEY,
      format: 'json',
      limit,
      offset,
    })

    // Add field filters
    Object.entries(filters).forEach(([k, v]) => params.append(`filters[${k}]`, v))

    const url = `${BASE_URL}/${resourceId}?${params.toString()}`
    const res = await axios.get(url, { timeout: 10000 })

    if (res.data && res.data.records) {
      return {
        total: res.data.total,
        count: res.data.count,
        records: res.data.records,
        source: 'data.gov.in',
        resourceId,
        fetchedAt: new Date().toISOString(),
      }
    }
    return null
  } catch (err) {
    const status = err.response?.status
    if (status === 401) {
      throw new Error('Invalid data.gov.in API key. Register at https://data.gov.in/user/register')
    }
    if (status === 404) {
      throw new Error(`Resource ${resourceId} not found on data.gov.in`)
    }
    throw new Error(`data.gov.in fetch failed: ${err.message}`)
  }
}

/**
 * Get 2024 candidate data (all constituencies)
 */
async function getCandidates2024(state = null, limit = 100) {
  const filters = state ? { state_name: state } : {}
  return fetchDataGov(RESOURCES.CANDIDATES_2024, { limit, filters })
}

/**
 * Get 2024 party-wise results
 */
async function getPartyResults2024() {
  return fetchDataGov(RESOURCES.PARTY_RESULTS_2024, { limit: 50 })
}

/**
 * Get 2019 party results for comparison
 */
async function getPartyResults2019() {
  return fetchDataGov(RESOURCES.PARTY_RESULTS_2019, { limit: 50 })
}

/**
 * Validate API key by making a lightweight test call
 */
async function validateApiKey(key) {
  try {
    const res = await axios.get(`${BASE_URL}/${RESOURCES.CANDIDATES_2024}?api-key=${key}&format=json&limit=1`, {
      timeout: 8000,
    })
    return res.status === 200
  } catch {
    return false
  }
}

module.exports = {
  getCandidates2024,
  getPartyResults2024,
  getPartyResults2019,
  validateApiKey,
  RESOURCES,
}
