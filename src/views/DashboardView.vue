<template>
  <main class="dashboard-view">
    <div class="dash-inner">
      <!-- Header -->
      <div class="dash-header animate-up">
        <div>
          <h1 class="dash-title">India General Election {{ store.selectedYear }}</h1>
          <p class="dash-sub">Lok Sabha Results · {{ store.totalSeats }} Constituencies · 96.8 Crore Voters</p>
        </div>
        <div class="state-filter">
          <select v-model="store.selectedState" class="state-select">
            <option v-for="s in store.states" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="kpi-grid animate-up">
        <div class="kpi-card" v-for="kpi in kpiCards" :key="kpi.label">
          <div class="kpi-icon" :style="{ background: kpi.iconBg, color: kpi.iconColor }">{{ kpi.icon }}</div>
          <div class="kpi-info">
            <div class="kpi-value">{{ kpi.value }}</div>
            <div class="kpi-label">{{ kpi.label }}</div>
          </div>
          <div class="kpi-change" :class="kpi.trend > 0 ? 'up' : 'down'">
            {{ kpi.trend > 0 ? '↑' : '↓' }} {{ Math.abs(kpi.trend) }}
          </div>
        </div>
      </div>

      <!-- Majority Meter + Seat Distribution -->
      <div class="row-2">
        <!-- Majority Meter -->
        <div class="majority-card card animate-up">
          <div class="card-header">
            <h2 class="card-title">🏛️ Majority Meter</h2>
            <span class="badge badge-info">{{ store.selectedYear }}</span>
          </div>
          <div class="majority-target">
            <span>Majority: <strong>{{ store.magicNumber }} seats</strong></span>
            <span class="majority-total">/ {{ store.totalSeats }} total</span>
          </div>

          <div class="seat-bar-wrap">
            <div
              class="seat-bar-seg nda-seg"
              :style="{ width: (store.ndaSeats / store.totalSeats * 100) + '%' }"
              :title="`NDA: ${store.ndaSeats}`"
            >
              <span v-if="store.ndaSeats > 40" class="seg-label">NDA {{ store.ndaSeats }}</span>
            </div>
            <div
              class="seat-bar-seg india-seg"
              :style="{ width: (store.indiaSeats / store.totalSeats * 100) + '%' }"
              :title="`INDIA: ${store.indiaSeats}`"
            >
              <span v-if="store.indiaSeats > 40" class="seg-label">INDIA {{ store.indiaSeats }}</span>
            </div>
            <div class="seat-bar-seg other-seg" :style="{ width: (store.otherSeats / store.totalSeats * 100) + '%' }">
              <span v-if="store.otherSeats > 20" class="seg-label">Oth {{ store.otherSeats }}</span>
            </div>
          </div>

          <!-- Magic line -->
          <div class="magic-line" :style="{ left: (store.magicNumber / store.totalSeats * 100) + '%' }">
            <div class="magic-marker"></div>
            <div class="magic-label">↑ {{ store.magicNumber }}</div>
          </div>

          <div class="alliance-legend">
            <div class="al-item nda"><span class="al-dot"></span>NDA {{ store.ndaSeats }} seats</div>
            <div class="al-item india"><span class="al-dot"></span>INDIA {{ store.indiaSeats }} seats</div>
            <div class="al-item other"><span class="al-dot"></span>Others {{ store.otherSeats }} seats</div>
          </div>

          <div class="majority-status">
            <span v-if="store.ndaSeats >= store.magicNumber" class="status-won">🎉 NDA has majority with {{ store.ndaSeats }} seats</span>
            <span v-else-if="store.indiaSeats >= store.magicNumber" class="status-won">🎉 INDIA Alliance has majority</span>
            <span v-else class="status-hung">⚠️ Hung Parliament – coalition needed</span>
          </div>
        </div>

        <!-- Party Wise Donut -->
        <div class="party-donut card animate-up">
          <div class="card-header">
            <h2 class="card-title">🗳️ Vote Share %</h2>
          </div>
          <div class="donut-wrap">
            <svg viewBox="0 0 200 200" class="donut-svg">
              <circle cx="100" cy="100" r="70" fill="none" stroke="#f1f5f9" stroke-width="28" />
              <circle
                v-for="(seg, i) in donutSegments"
                :key="i"
                cx="100" cy="100" r="70"
                fill="none"
                :stroke="seg.color"
                stroke-width="28"
                :stroke-dasharray="`${seg.dash} ${seg.gap}`"
                :stroke-dashoffset="seg.offset"
                transform="rotate(-90 100 100)"
              />
              <text x="100" y="95" text-anchor="middle" class="donut-center-label">{{ store.selectedYear }}</text>
              <text x="100" y="115" text-anchor="middle" class="donut-center-sub">Vote Share</text>
            </svg>
          </div>
          <div class="donut-legend">
            <div class="dl-item" v-for="p in mainParties" :key="p.party">
              <span class="dl-dot" :style="{ background: p.color }"></span>
              <span class="dl-name">{{ p.party }}</span>
              <span class="dl-pct">{{ p.voteSharePct }}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Phase Wise Turnout -->
      <div class="phases-card card animate-up">
        <div class="card-header">
          <h2 class="card-title">📅 Phase-wise Voter Turnout</h2>
          <span class="badge badge-info">7 Phases</span>
        </div>
        <div class="phases-bars">
          <div class="phase-item" v-for="ph in store.phaseData" :key="ph.phase">
            <div class="phase-meta">
              <span class="phase-name">{{ ph.phase }}</span>
              <span class="phase-date">{{ ph.date }}</span>
            </div>
            <div class="phase-bar-wrap">
              <div
                class="phase-bar"
                :style="{ width: ph.turnout + '%', background: getBarColor(ph.turnout) }"
              >
                <span class="phase-bar-label">{{ ph.turnout }}%</span>
              </div>
            </div>
            <div class="phase-seats">{{ ph.seats }} seats</div>
          </div>
        </div>
      </div>

      <!-- Key Stats Row -->
      <div class="key-facts animate-up">
        <h2 class="section-h2">📌 Key Facts at a Glance</h2>
        <div class="facts-grid">
          <div class="fact-card" v-for="f in keyFacts" :key="f.label">
            <span class="fact-icon">{{ f.icon }}</span>
            <span class="fact-value">{{ f.value }}</span>
            <span class="fact-label">{{ f.label }}</span>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { useElectionStore } from '../stores/electionStore'

const store = useElectionStore()

const kpiCards = [
  { icon: '🏆', label: 'Leading Alliance', value: 'NDA', trend: 0, iconBg: '#fff7ed', iconColor: '#ea580c' },
  { icon: '🗳️', label: 'Voter Turnout', value: '65.8%', trend: -1.3, iconBg: '#eff6ff', iconColor: '#2563eb' },
  { icon: '🪑', label: 'NDA Seats', value: '293', trend: -10, iconBg: '#fff7ed', iconColor: '#ea580c' },
  { icon: '👥', label: 'Total Voters', value: '96.8 Cr', trend: 7, iconBg: '#f0fdf4', iconColor: '#16a34a' },
]

const mainParties = computed(() => store.parties.filter(p => p.party !== 'Others'))

const circumference = 2 * Math.PI * 70
const donutSegments = computed(() => {
  let offset = 0
  return store.parties.map(p => {
    const pct = (p.voteSharePct || 0) / 100
    const dash = pct * circumference
    const gap = circumference - dash
    const seg = { color: p.color, dash, gap, offset }
    offset -= dash
    return seg
  })
})

const getBarColor = (t) => t >= 65 ? '#16a34a' : t >= 60 ? '#2563eb' : '#f97316'

const keyFacts = [
  { icon: '🇮🇳', label: 'Total Constituencies', value: '543' },
  { icon: '📋', label: 'Phases', value: '7' },
  { icon: '📅', label: 'Result Date', value: 'Jun 4, 2024' },
  { icon: '👩', label: 'Women Elected', value: '74 (13.6%)' },
  { icon: '🔄', label: 'First-time MPs', value: '280 (52%)' },
  { icon: '💰', label: 'Total Expenditure', value: '₹1.35L Cr' },
]
</script>

<style scoped>
.dashboard-view { flex: 1; padding: 1.75rem 1.5rem; }
.dash-inner { max-width: 1280px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem; }

.dash-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; }
.dash-title { font-size: 1.65rem; margin-bottom: 0.25rem; }
.dash-sub { color: var(--clr-text-muted); font-size: 0.875rem; }
.state-select {
  padding: 0.5rem 1rem; border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-sm); font-family: inherit;
  font-size: 0.875rem; font-weight: 600; background: var(--clr-surface);
  color: var(--clr-text); cursor: pointer;
}
.state-select:focus { outline: none; border-color: var(--clr-primary); }

/* KPI Cards */
.kpi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
.kpi-card {
  background: var(--clr-surface); border: 1px solid var(--clr-border);
  border-radius: var(--radius-md); padding: 1.25rem;
  display: flex; align-items: center; gap: 0.85rem;
  box-shadow: var(--shadow-sm); transition: var(--transition);
}
.kpi-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
.kpi-icon {
  width: 44px; height: 44px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.3rem; flex-shrink: 0;
}
.kpi-info { flex: 1; }
.kpi-value { font-size: 1.4rem; font-weight: 800; line-height: 1.2; }
.kpi-label { font-size: 0.78rem; color: var(--clr-text-muted); font-weight: 500; }
.kpi-change { font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.kpi-change.up { color: var(--clr-green); }
.kpi-change.down { color: var(--clr-red); }

/* Row 2 */
.row-2 { display: grid; grid-template-columns: 1fr 320px; gap: 1.25rem; }
@media (max-width: 900px) { .row-2 { grid-template-columns: 1fr; } }

.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.card-title { font-size: 1rem; font-weight: 700; }

.majority-card, .party-donut { padding: 1.5rem; }
.majority-target { font-size: 0.85rem; color: var(--clr-text-muted); margin-bottom: 1rem; }
.majority-total { margin-left: 0.5rem; }

/* Seat bar */
.seat-bar-wrap {
  display: flex; height: 36px; border-radius: 10px; overflow: visible;
  position: relative; margin-bottom: 2rem; gap: 2px;
}
.seat-bar-seg {
  height: 100%; display: flex; align-items: center; padding: 0 0.5rem;
  position: relative; transition: width 0.8s ease; border-radius: 4px;
  overflow: hidden;
}
.nda-seg { background: linear-gradient(90deg, #f97316, #ea580c); min-width: 2px; }
.india-seg { background: linear-gradient(90deg, #22c55e, #16a34a); min-width: 2px; }
.other-seg { background: #cbd5e1; min-width: 2px; border-radius: 4px; }
.seg-label { font-size: 0.72rem; font-weight: 700; color: white; white-space: nowrap; }

.magic-line {
  position: relative; display: flex; flex-direction: column; align-items: center;
  margin-top: -2.2rem; pointer-events: none;
}
.magic-marker {
  width: 2px; height: 44px; background: #1e293b;
  margin-left: -1px;
}
.magic-label { font-size: 0.72rem; font-weight: 700; color: #1e293b; margin-top: 2px; }

.alliance-legend { display: flex; gap: 1.5rem; margin-bottom: 1rem; flex-wrap: wrap; }
.al-item { display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; font-weight: 600; }
.al-dot { width: 10px; height: 10px; border-radius: 50%; }
.al-item.nda .al-dot { background: #f97316; }
.al-item.india .al-dot { background: #22c55e; }
.al-item.other .al-dot { background: #cbd5e1; }

.majority-status { font-size: 0.875rem; font-weight: 600; padding: 0.6rem 1rem; border-radius: var(--radius-sm); }
.status-won { background: #f0fdf4; color: var(--clr-green); }
.status-hung { background: #fff7ed; color: var(--clr-accent); }

/* Donut */
.donut-wrap { display: flex; justify-content: center; margin-bottom: 1rem; }
.donut-svg { width: 160px; height: 160px; }
.donut-center-label { font-size: 14px; font-weight: 800; fill: var(--clr-text); font-family: 'Plus Jakarta Sans', sans-serif; }
.donut-center-sub { font-size: 9px; fill: var(--clr-text-muted); font-family: 'Plus Jakarta Sans', sans-serif; }
.donut-legend { display: flex; flex-direction: column; gap: 0.4rem; }
.dl-item { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; }
.dl-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.dl-name { flex: 1; }
.dl-pct { font-weight: 700; }

/* Phases */
.phases-card { padding: 1.5rem; }
.phases-bars { display: flex; flex-direction: column; gap: 0.85rem; margin-top: 0.5rem; }
.phase-item { display: flex; align-items: center; gap: 1rem; }
.phase-meta { width: 100px; flex-shrink: 0; }
.phase-name { display: block; font-size: 0.82rem; font-weight: 700; }
.phase-date { font-size: 0.72rem; color: var(--clr-text-muted); }
.phase-bar-wrap { flex: 1; height: 28px; background: var(--clr-surface2); border-radius: 6px; overflow: hidden; }
.phase-bar {
  height: 100%; border-radius: 6px; display: flex; align-items: center;
  padding-right: 0.5rem; justify-content: flex-end;
  animation: bar-grow 0.8s ease forwards;
  transition: width 0.8s ease;
}
.phase-bar-label { font-size: 0.72rem; font-weight: 700; color: white; }
.phase-seats { width: 60px; text-align: right; font-size: 0.78rem; color: var(--clr-text-muted); }

/* Key Facts */
.section-h2 { font-size: 1.2rem; margin-bottom: 1rem; }
.facts-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 1rem; }
.fact-card {
  background: var(--clr-surface); border: 1px solid var(--clr-border);
  border-radius: var(--radius-md); padding: 1.25rem;
  display: flex; flex-direction: column; align-items: center; text-align: center;
  gap: 0.35rem; box-shadow: var(--shadow-sm); transition: var(--transition);
}
.fact-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
.fact-icon { font-size: 1.5rem; }
.fact-value { font-size: 1.1rem; font-weight: 800; }
.fact-label { font-size: 0.75rem; color: var(--clr-text-muted); font-weight: 500; }
</style>
