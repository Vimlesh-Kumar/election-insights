import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api/api'

// ─── Static fallback (used while API loads or on error) ───────────────────────
const FALLBACK_PARTIES = [
  { party: 'BJP', alliance: 'NDA', won: 240, total: 240, voteSharePct: 36.56, color: '#f97316', symbol: '🪷', seats2019: 303 },
  { party: 'INC', alliance: 'INDIA', won: 99, total: 99, voteSharePct: 21.19, color: '#22c55e', symbol: '✋', seats2019: 52 },
  { party: 'SP', alliance: 'INDIA', won: 37, total: 37, voteSharePct: 4.73, color: '#e11d48', symbol: '🚲', seats2019: 5 },
  { party: 'AITC', alliance: 'INDIA', won: 29, total: 29, voteSharePct: 5.67, color: '#0ea5e9', symbol: '🌸', seats2019: 22 },
  { party: 'DMK', alliance: 'INDIA', won: 22, total: 22, voteSharePct: 2.64, color: '#dc2626', symbol: '☀️', seats2019: 23 },
  { party: 'TDP', alliance: 'NDA', won: 16, total: 16, voteSharePct: 2.53, color: '#eab308', symbol: '🌻', seats2019: 3 },
  { party: 'JD(U)', alliance: 'NDA', won: 12, total: 12, voteSharePct: 1.87, color: '#22d3ee', symbol: '🏹', seats2019: 16 },
  { party: 'Others', alliance: 'Various', won: 87, total: 87, voteSharePct: 24.8, color: '#94a3b8', symbol: '🗳️', seats2019: 122 },
]

export const useElectionStore = defineStore('election', () => {
  // ─── UI state ───────────────────────────────────────────────────────────────
  const selectedState = ref('All India')
  const selectedYear = ref(2024)
  const searchQuery = ref('')

  // ─── API state ──────────────────────────────────────────────────────────────
  const loading = ref(false)
  const error = ref(null)
  const dataSource = ref('loading') // 'api' | 'static' | 'loading'
  const lastFetched = ref(null)
  const serverStatus = ref(null)

  // ─── Data ───────────────────────────────────────────────────────────────────
  const summary = ref(null)
  const parties = ref([...FALLBACK_PARTIES])
  const phases = ref([])
  const states = ref([])
  const constituencies = ref([])
  const liveData = ref(null)
  const candidates = ref([])

  // ─── Static config ──────────────────────────────────────────────────────────
  const availableStates = [
    'All India', 'Uttar Pradesh', 'Maharashtra', 'Bihar', 'West Bengal',
    'Tamil Nadu', 'Rajasthan', 'Madhya Pradesh', 'Karnataka', 'Gujarat', 'Delhi',
    'Andhra Pradesh', 'Telangana', 'Kerala', 'Odisha', 'Punjab', 'Haryana',
  ]
  const years = [2024, 2019, 2014, 2009, 2004]

  // ─── Computed ───────────────────────────────────────────────────────────────
  const totalSeats = computed(() => summary.value?.totalSeats || 543)
  const magicNumber = computed(() => summary.value?.majorityMark || 272)

  const ndaSeats = computed(() =>
    parties.value.filter(p => p.alliance === 'NDA').reduce((s, p) => s + (p.total || p.won || 0), 0)
  )
  const indiaSeats = computed(() =>
    parties.value.filter(p => p.alliance === 'INDIA').reduce((s, p) => s + (p.total || p.won || 0), 0)
  )
  const otherSeats = computed(() => totalSeats.value - ndaSeats.value - indiaSeats.value)

  const filteredConstituencies = computed(() => {
    return constituencies.value.filter(c => {
      const matchState = selectedState.value === 'All India' || c.state === selectedState.value
      const matchSearch = !searchQuery.value ||
        c.name?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        c.candidate?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        c.winner?.toLowerCase().includes(searchQuery.value.toLowerCase())
      return matchState && matchSearch
    })
  })

  const phaseData = computed(() => phases.value)
  const turnoutByYear = ref([
    { year: 2004, turnout: 58.1 },
    { year: 2009, turnout: 58.2 },
    { year: 2014, turnout: 66.4 },
    { year: 2019, turnout: 67.1 },
    { year: 2024, turnout: summary.value?.overallTurnout || 65.79 },
  ])

  // ─── Actions ────────────────────────────────────────────────────────────────

  /** Check backend health */
  async function checkStatus() {
    try {
      const res = await api.status()
      serverStatus.value = res.data
      return res.data
    } catch {
      serverStatus.value = null
    }
  }

  /** Load all election data from the Node.js backend */
  async function loadAll() {
    loading.value = true
    error.value = null

    try {
      // Run all API calls in parallel
      const [summaryRes, partiesRes, phasesRes, statesRes, constRes] = await Promise.allSettled([
        api.summary(),
        api.parties(selectedYear.value),
        api.phases(),
        api.states(),
        api.constituencies({ limit: 50 }),
      ])

      // Summary
      if (summaryRes.status === 'fulfilled') {
        summary.value = summaryRes.value.data
      }

      // Parties
      if (partiesRes.status === 'fulfilled' && partiesRes.value.data?.length > 0) {
        parties.value = partiesRes.value.data
        dataSource.value = partiesRes.value.source || 'api'
      } else {
        parties.value = FALLBACK_PARTIES
        dataSource.value = 'static'
      }

      // Phases
      if (phasesRes.status === 'fulfilled') {
        phases.value = phasesRes.value.data || []
      }

      // States
      if (statesRes.status === 'fulfilled') {
        states.value = statesRes.value.data || []
      }

      // Constituencies
      if (constRes.status === 'fulfilled') {
        constituencies.value = constRes.value.data || []
      }

      lastFetched.value = new Date().toISOString()
    } catch (err) {
      error.value = err.message
      dataSource.value = 'static'
    } finally {
      loading.value = false
    }
  }

  /** Fetch live ECI data */
  async function fetchLive() {
    try {
      const res = await api.live()
      liveData.value = res.data
      return res.data
    } catch (err) {
      console.error('Live fetch failed:', err.message)
      return null
    }
  }

  /** Search constituencies with real API */
  async function searchConstituencies(params = {}) {
    try {
      const res = await api.constituencies({
        state: selectedState.value !== 'All India' ? selectedState.value : undefined,
        search: searchQuery.value || undefined,
        ...params,
        limit: 50,
      })
      constituencies.value = res.data || []
    } catch (err) {
      console.error('Constituency search failed:', err.message)
    }
  }

  /** Change year and reload parties */
  async function setYear(year) {
    selectedYear.value = year
    try {
      const res = await api.parties(year)
      if (res.data?.length > 0) parties.value = res.data
    } catch {
      // fallback stays
    }
  }

  return {
    // State
    selectedState, selectedYear, searchQuery,
    loading, error, dataSource, lastFetched, serverStatus,
    // Data
    summary, parties, phases, states, constituencies,
    liveData, candidates, turnoutByYear,
    // Computed
    availableStates, years, totalSeats, magicNumber,
    ndaSeats, indiaSeats, otherSeats,
    filteredConstituencies, phaseData,
    // Actions
    loadAll, checkStatus, fetchLive, searchConstituencies, setYear,
  }
})
