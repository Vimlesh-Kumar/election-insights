<template>
  <main class="party-view">
    <div class="pv-inner">
      <div class="pv-header">
        <h1 class="page-title">🏛️ Party Analysis</h1>
        <p class="page-sub">Detailed performance breakdown for all major parties in Lok Sabha {{ store.selectedYear }}</p>
      </div>

      <!-- Alliance Summary -->
      <div class="alliance-row">
        <div class="alliance-card nda-card card">
          <div class="ac-badge">NDA</div>
          <div class="ac-seats">{{ store.ndaSeats }}</div>
          <div class="ac-label">Seats Won</div>
          <div class="ac-parties">BJP, JD(U), TDP, Shivsena</div>
          <div class="ac-status won">🏆 Won Majority</div>
        </div>
        <div class="vs-center">
          <div class="vs-text">VS</div>
          <div class="majority-label">
            <span class="ml-num">{{ store.magicNumber }}</span>
            <span class="ml-text">seats for majority</span>
          </div>
        </div>
        <div class="alliance-card india-card card">
          <div class="ac-badge india">INDIA</div>
          <div class="ac-seats">{{ store.indiaSeats }}</div>
          <div class="ac-label">Seats Won</div>
          <div class="ac-parties">INC, SP, TMC, AAP, DMK</div>
          <div class="ac-status lost">📉 Opposition Bloc</div>
        </div>
      </div>

      <!-- Party Cards Grid -->
      <div class="party-grid">
        <div
          class="party-card card"
          v-for="party in store.parties"
          :key="party.party"
          :class="{ selected: selectedParty?.party === party.party }"
          @click="selectedParty = selectedParty?.party === party.party ? null : party"
        >
          <div class="pc-top">
            <div class="pc-symbol">{{ party.symbol || '🗳️' }}</div>
            <div class="pc-info">
              <div class="pc-name">{{ party.party }}</div>
              <div class="pc-full">{{ party.fullName || party.party }}</div>
            </div>
            <div class="pc-alliance" :class="party.alliance.toLowerCase()">{{ party.alliance }}</div>
          </div>

          <div class="pc-stats">
            <div class="pc-stat">
              <span class="pcs-val" :style="{ color: party.color }">{{ party[`seats${store.selectedYear}`] }}</span>
              <span class="pcs-label">Seats {{ store.selectedYear }}</span>
            </div>
            <div class="pc-stat">
              <span class="pcs-val">{{ party.voteSharePct }}%</span>
              <span class="pcs-label">Vote Share</span>
            </div>
            <div class="pc-stat">
              <span class="pcs-val" :class="seatTrend(party) > 0 ? 'trend-up' : seatTrend(party) < 0 ? 'trend-down' : ''">
                {{ seatTrend(party) > 0 ? '+' : '' }}{{ seatTrend(party) }}
              </span>
              <span class="pcs-label">vs {{ store.selectedYear - 5 }}</span>
            </div>
          </div>

          <!-- Seat comparison bar -->
          <div class="pc-bar-section">
            <div class="pcb-row">
              <span class="pcb-yr">{{ store.selectedYear }}</span>
              <div class="pcb-wrap">
                <div class="pcb-fill" :style="{ width: Math.min(100, party[`seats${store.selectedYear}`] / 3.43 ) + '%', background: party.color }"></div>
              </div>
              <span class="pcb-val">{{ party[`seats${store.selectedYear}`] }}</span>
            </div>
            <div class="pcb-row" v-if="party[`seats${store.selectedYear - 5}`] !== undefined">
              <span class="pcb-yr">{{ store.selectedYear - 5 }}</span>
              <div class="pcb-wrap">
                <div class="pcb-fill" :style="{ width: Math.min(100, party[`seats${store.selectedYear - 5}`] / 3.43) + '%', background: party.color + '60' }"></div>
              </div>
              <span class="pcb-val">{{ party[`seats${store.selectedYear - 5}`] }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Expanded Detail -->
      <transition name="panel-slide">
        <div v-if="selectedParty" class="party-detail card">
          <div class="pd-header">
            <div class="pd-title">
              <span class="pd-symbol">{{ selectedParty.symbol || '🗳️' }}</span>
              <div>
                <h2>{{ selectedParty.fullName || selectedParty.party }}</h2>
                <p class="pd-sub">{{ selectedParty.ideology || 'Political Party' }}</p>
              </div>
            </div>
            <button class="dp-close" @click="selectedParty = null">✕</button>
          </div>
          <div class="pd-body">
            <div class="pd-history">
              <h3 class="pd-h3">Historical Performance</h3>
              <div class="hist-bar-list">
                <div class="hbl-row" v-for="yr in store.years" :key="yr">
                  <span class="hbl-yr">{{ yr }}</span>
                  <div class="hbl-wrap">
                    <div
                      class="hbl-fill"
                      :style="{ width: Math.min(100, selectedParty[`seats${yr}`] / 3.43) + '%', background: selectedParty.color }"
                    ></div>
                  </div>
                  <span class="hbl-val">{{ selectedParty[`seats${yr}`] }} seats</span>
                </div>
              </div>
            </div>
            <div class="pd-insights">
              <h3 class="pd-h3">Quick Insights</h3>
              <div class="insight-list">
                <div class="insight-item" v-for="ins in getInsights(selectedParty)" :key="ins">
                  <span class="ins-dot" :style="{ background: selectedParty.color }"></span>
                  <span>{{ ins }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useElectionStore } from '../stores/electionStore'

const store = useElectionStore()
const selectedParty = ref(null)

const seatTrend = (party) => {
  const curr = party[`seats${store.selectedYear}`] || 0
  const prev = party[`seats${store.selectedYear - 5}`] || 0
  return curr - prev
}

const getInsights = (party) => {
  const curr = party[`seats${store.selectedYear}`] || party.total || 0
  const prev = party[`seats${store.selectedYear - 5}`] || party.seats2019 || 0
  const trend = curr - prev
  return [
    `${party.party} won ${curr} seats in ${store.selectedYear} Lok Sabha elections`,
    trend > 0 ? `Gained ${trend} seats compared to ${store.selectedYear - 5}` : trend < 0 ? `Lost ${Math.abs(trend)} seats compared to ${store.selectedYear - 5}` : `No change in seats compared to ${store.selectedYear - 5}`,
    `Vote share: ${party.voteSharePct}% of total votes polled`,
    `Alliance: ${!party.alliance || party.alliance === 'None' ? 'Contested independently' : party.alliance + ' alliance member'}`,
  ]
}
</script>

<style scoped>
.party-view { flex: 1; padding: 1.75rem 1.5rem; }
.pv-inner { max-width: 1280px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem; }
.page-title { font-size: 1.65rem; margin-bottom: 0.25rem; }
.page-sub { color: var(--clr-text-muted); font-size: 0.875rem; }

/* Alliance Row */
.alliance-row { display: flex; align-items: center; gap: 1.5rem; }
@media (max-width: 680px) { .alliance-row { flex-direction: column; } }
.alliance-card { flex: 1; padding: 1.5rem; text-align: center; }
.nda-card { border-top: 3px solid #f97316; }
.india-card { border-top: 3px solid #22c55e; }
.ac-badge {
  display: inline-block; padding: 0.25rem 0.85rem;
  border-radius: 999px; font-size: 0.78rem; font-weight: 800; letter-spacing: 0.08em;
  background: #fff7ed; color: #ea580c; border: 1.5px solid #fed7aa;
  margin-bottom: 0.75rem;
}
.ac-badge.india { background: #f0fdf4; color: #16a34a; border-color: #bbf7d0; }
.ac-seats { font-size: 3.5rem; font-weight: 800; line-height: 1; color: var(--clr-text); }
.ac-label { font-size: 0.8rem; color: var(--clr-text-muted); margin-bottom: 0.5rem; }
.ac-parties { font-size: 0.78rem; color: var(--clr-text-muted); margin-bottom: 0.75rem; }
.ac-status { font-size: 0.82rem; font-weight: 700; padding: 0.35rem 0.75rem; border-radius: 6px; display: inline-block; }
.ac-status.won { background: #f0fdf4; color: var(--clr-green); }
.ac-status.lost { background: #fff7ed; color: var(--clr-accent); }

.vs-center { text-align: center; flex-shrink: 0; }
.vs-text { font-size: 1.5rem; font-weight: 800; color: var(--clr-text-muted); margin-bottom: 0.5rem; }
.majority-label { }
.ml-num { display: block; font-size: 2rem; font-weight: 800; color: var(--clr-primary); }
.ml-text { font-size: 0.72rem; color: var(--clr-text-muted); text-transform: uppercase; letter-spacing: 0.08em; }

/* Party Cards */
.party-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.25rem; }
.party-card { padding: 1.25rem; cursor: pointer; transition: var(--transition); }
.party-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
.party-card.selected { box-shadow: var(--shadow-md); border-color: var(--clr-primary); }

.pc-top { display: flex; align-items: flex-start; gap: 0.75rem; margin-bottom: 1rem; }
.pc-symbol { font-size: 2rem; }
.pc-info { flex: 1; }
.pc-name { font-size: 1rem; font-weight: 800; }
.pc-full { font-size: 0.75rem; color: var(--clr-text-muted); }
.pc-alliance {
  font-size: 0.65rem; font-weight: 700; letter-spacing: 0.06em;
  padding: 0.15rem 0.5rem; border-radius: 999px;
  border: 1.5px solid;
}
.pc-alliance.nda { background: #fff7ed; color: #ea580c; border-color: #fed7aa; }
.pc-alliance.india { background: #f0fdf4; color: #16a34a; border-color: #bbf7d0; }
.pc-alliance.none { background: var(--clr-surface2); color: var(--clr-text-muted); border-color: var(--clr-border); }
.pc-alliance.various { background: var(--clr-surface2); color: var(--clr-text-muted); border-color: var(--clr-border); }

.pc-stats { display: flex; gap: 1.5rem; margin-bottom: 1rem; }
.pc-stat { display: flex; flex-direction: column; }
.pcs-val { font-size: 1.2rem; font-weight: 800; line-height: 1.2; }
.pcs-label { font-size: 0.7rem; color: var(--clr-text-muted); text-transform: uppercase; letter-spacing: 0.06em; }
.trend-up { color: var(--clr-green); }
.trend-down { color: var(--clr-red); }

.pc-bar-section { display: flex; flex-direction: column; gap: 0.4rem; }
.pcb-row { display: flex; align-items: center; gap: 0.5rem; }
.pcb-yr { font-size: 0.72rem; color: var(--clr-text-muted); width: 32px; flex-shrink: 0; }
.pcb-wrap { flex: 1; height: 8px; background: var(--clr-surface2); border-radius: 4px; overflow: hidden; }
.pcb-fill { height: 8px; border-radius: 4px; transition: width 0.8s ease; }
.pcb-val { font-size: 0.72rem; font-weight: 700; width: 32px; text-align: right; }

/* Detail Panel */
.party-detail { padding: 1.5rem; }
.pd-header { display: flex; justify-content: space-between; margin-bottom: 1.25rem; }
.pd-title { display: flex; align-items: center; gap: 0.75rem; }
.pd-symbol { font-size: 2.5rem; }
.pd-sub { font-size: 0.82rem; color: var(--clr-text-muted); margin-top: 0.25rem; }
.dp-close { background: var(--clr-surface2); border: 1px solid var(--clr-border); border-radius: 6px; padding: 0.3rem 0.6rem; font-size: 0.9rem; cursor: pointer; }
.dp-close:hover { background: #fee2e2; color: var(--clr-red); }

.pd-body { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
@media (max-width: 640px) { .pd-body { grid-template-columns: 1fr; } }
.pd-h3 { font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.07em; color: var(--clr-text-muted); margin-bottom: 1rem; }

.hist-bar-list { display: flex; flex-direction: column; gap: 0.65rem; }
.hbl-row { display: flex; align-items: center; gap: 0.75rem; }
.hbl-yr { font-size: 0.8rem; font-weight: 700; width: 38px; color: var(--clr-text-muted); }
.hbl-wrap { flex: 1; height: 10px; background: var(--clr-surface2); border-radius: 5px; overflow: hidden; }
.hbl-fill { height: 10px; border-radius: 5px; transition: width 0.8s ease; }
.hbl-val { font-size: 0.78rem; font-weight: 700; width: 70px; text-align: right; }

.insight-list { display: flex; flex-direction: column; gap: 0.65rem; }
.insight-item { display: flex; align-items: flex-start; gap: 0.6rem; font-size: 0.85rem; line-height: 1.5; }
.ins-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; margin-top: 0.4rem; }

.panel-slide-enter-active, .panel-slide-leave-active { transition: all 0.3s ease; }
.panel-slide-enter-from { opacity: 0; transform: translateY(12px); }
.panel-slide-leave-to { opacity: 0; transform: translateY(12px); }
</style>
