/**
 * api.js – Election Insights API Client
 * Connects the Vue app to the Node.js backend at localhost:3001
 */

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const http = axios.create({
  baseURL: BASE_URL,
  timeout: 12000,
})

// Response interceptor for unified error handling
http.interceptors.response.use(
  res => res.data,
  err => {
    const msg = err.response?.data?.error || err.message || 'API request failed'
    console.error(`[API Error] ${msg}`)
    return Promise.reject(new Error(msg))
  }
)

export const api = {
  /** GET /api/status – server + data source health */
  status: () => http.get('/status'),

  /** GET /api/summary – election overview */
  summary: () => http.get('/summary'),

  /** GET /api/parties?year= */
  parties: (year = 2024) => http.get('/parties', { params: { year } }),

  /** GET /api/phases */
  phases: () => http.get('/phases'),

  /** GET /api/states */
  states: () => http.get('/states'),

  /** GET /api/constituencies */
  constituencies: (params = {}) => http.get('/constituencies', { params }),

  /** GET /api/live – ECI real-time scrape */
  live: () => http.get('/live'),

  /** GET /api/candidates */
  candidates: (params = {}) => http.get('/candidates', { params }),

  /** POST /api/cache/flush */
  flushCache: (key = null) => http.post('/cache/flush', { key }),
}

export default api
