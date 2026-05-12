<template>
  <main class="constituency-view">
    <div class="cv-inner">
      <div class="cv-header">
        <h1 class="page-title">🗺️ Constituency Results</h1>
        <p class="page-sub">Search and filter results by state and constituency name</p>
      </div>

      <!-- Filters -->
      <div class="filters-row card">
        <div class="filter-group">
          <label class="filter-label">Search Constituency</label>
          <input
            v-model="store.searchQuery"
            type="text"
            class="filter-input"
            placeholder="e.g. Varanasi, Amethi…"
            id="search-constituency"
          />
        </div>
        <div class="filter-group">
          <label class="filter-label">State</label>
          <select v-model="store.selectedState" class="filter-select">
            <option v-for="s in store.states" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>
        <div class="filter-group">
          <label class="filter-label">Winner Party</label>
          <select v-model="filterParty" class="filter-select">
            <option value="">All Parties</option>
            <option v-for="p in store.parties.slice(0,-1)" :key="p.id" :value="p.name">{{ p.name }}</option>
          </select>
        </div>
        <div class="filter-results">
          <span>Showing <strong>{{ displayConstituencies.length }}</strong> of {{ store.constituencies.length }}</span>
        </div>
      </div>

      <!-- Table -->
      <div class="const-table card">
        <table class="c-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Constituency</th>
              <th>State</th>
              <th>Winner</th>
              <th>Candidate</th>
              <th>Votes</th>
              <th>Margin</th>
              <th>Turnout</th>
              <th>Runner-up</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(c, i) in displayConstituencies"
              :key="c.id"
              class="c-row"
              @click="selectedConst = c"
              :class="{ selected: selectedConst?.id === c.id }"
            >
              <td class="td-num">{{ i + 1 }}</td>
              <td class="td-name">{{ c.name }}</td>
              <td class="td-state">{{ c.state }}</td>
              <td>
                <span class="party-chip" :style="getPartyStyle(c.winner)">{{ c.winner }}</span>
              </td>
              <td class="td-cand">{{ c.candidate }}</td>
              <td class="td-votes">{{ c.votes.toLocaleString('en-IN') }}</td>
              <td class="td-margin">
                <span :class="c.margin > 100000 ? 'big-margin' : 'small-margin'">
                  {{ c.margin.toLocaleString('en-IN') }}
                </span>
              </td>
              <td>
                <div class="turnout-chip">
                  <div class="to-bar" :style="{ width: c.turnout + '%' }"></div>
                  <span class="to-val">{{ c.turnout }}%</span>
                </div>
              </td>
              <td>
                <span class="party-chip sm" :style="getPartyStyle(c.runner)">{{ c.runner }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Detail Panel -->
      <transition name="panel-slide">
        <div v-if="selectedConst" class="detail-panel card">
          <div class="dp-header">
            <h2 class="dp-title">📍 {{ selectedConst.name }}, {{ selectedConst.state }}</h2>
            <button class="dp-close" @click="selectedConst = null">✕</button>
          </div>
          <div class="dp-body">
            <div class="dp-stat" v-for="s in getDetailStats(selectedConst)" :key="s.label">
              <span class="dp-stat-label">{{ s.label }}</span>
              <span class="dp-stat-value" :style="{ color: s.color }">{{ s.value }}</span>
            </div>
          </div>
          <div class="dp-margin-bar">
            <div class="dmb-label">Win Margin Analysis</div>
            <div class="dmb-bar-wrap">
              <div class="dmb-bar winner" :style="{ width: '60%', background: getPartyColor(selectedConst.winner) }"></div>
              <div class="dmb-bar runner" :style="{ width: '40%', background: getPartyColor(selectedConst.runner) }"></div>
            </div>
            <div class="dmb-legend">
              <span>{{ selectedConst.winner }} {{ (selectedConst.votes).toLocaleString('en-IN') }}</span>
              <span>{{ selectedConst.runner }} {{ (selectedConst.votes - selectedConst.margin).toLocaleString('en-IN') }}</span>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </main>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useElectionStore } from '../stores/electionStore'

const store = useElectionStore()
const filterParty = ref('')
const selectedConst = ref(null)

const displayConstituencies = computed(() => {
  return store.filteredConstituencies.filter(c => !filterParty.value || c.winner === filterParty.value)
})

const partyColors = {
  BJP: '#f97316', INC: '#22c55e', SP: '#e11d48', AAP: '#3b82f6',
  TMC: '#0ea5e9', DMK: '#dc2626', AIADMK: '#f59e0b', BSP: '#7c3aed',
}

const getPartyColor = (name) => partyColors[name] || '#94a3b8'
const getPartyStyle = (name) => ({
  background: getPartyColor(name) + '18',
  color: getPartyColor(name),
  borderColor: getPartyColor(name) + '40',
})

const getDetailStats = (c) => [
  { label: 'Winner', value: c.candidate, color: getPartyColor(c.winner) },
  { label: 'Party', value: c.winner, color: getPartyColor(c.winner) },
  { label: 'Winning Votes', value: c.votes.toLocaleString('en-IN'), color: 'var(--clr-text)' },
  { label: 'Margin', value: c.margin.toLocaleString('en-IN'), color: c.margin > 100000 ? 'var(--clr-green)' : 'var(--clr-accent)' },
  { label: 'Voter Turnout', value: c.turnout + '%', color: 'var(--clr-primary)' },
  { label: 'Runner-up', value: c.runner, color: getPartyColor(c.runner) },
]
</script>

<style scoped>
.constituency-view { flex: 1; padding: 1.75rem 1.5rem; }
.cv-inner { max-width: 1280px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.25rem; }
.page-title { font-size: 1.65rem; margin-bottom: 0.25rem; }
.page-sub { color: var(--clr-text-muted); font-size: 0.875rem; }

.filters-row {
  padding: 1.25rem; display: flex; align-items: flex-end;
  gap: 1.25rem; flex-wrap: wrap;
}
.filter-group { display: flex; flex-direction: column; gap: 0.3rem; }
.filter-label { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: var(--clr-text-muted); }
.filter-input, .filter-select {
  padding: 0.5rem 0.85rem; border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-sm); font-family: inherit;
  font-size: 0.875rem; background: var(--clr-surface); color: var(--clr-text);
  min-width: 200px;
}
.filter-input:focus, .filter-select:focus { outline: none; border-color: var(--clr-primary); }
.filter-results { margin-left: auto; font-size: 0.85rem; color: var(--clr-text-muted); align-self: center; }

.const-table { overflow: hidden; }
.c-table { width: 100%; border-collapse: collapse; }
.c-table th {
  text-align: left; padding: 0.75rem 1rem;
  font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.07em;
  color: var(--clr-text-muted); border-bottom: 1.5px solid var(--clr-border);
  background: var(--clr-surface2);
}
.c-table td { padding: 0.85rem 1rem; border-bottom: 1px solid var(--clr-border); font-size: 0.875rem; }
.c-row { transition: var(--transition); cursor: pointer; }
.c-row:hover { background: var(--clr-surface2); }
.c-row.selected { background: var(--clr-primary-light); }
.c-table tbody tr:last-child td { border-bottom: none; }

.td-num { color: var(--clr-text-muted); font-size: 0.78rem; }
.td-name { font-weight: 700; }
.td-state { color: var(--clr-text-muted); font-size: 0.82rem; }
.td-cand { font-size: 0.82rem; }
.td-votes { font-weight: 600; }
.td-margin { }
.big-margin { color: var(--clr-green); font-weight: 700; }
.small-margin { color: var(--clr-accent); font-weight: 600; }

.party-chip {
  display: inline-block; padding: 0.2rem 0.55rem; border-radius: 6px;
  font-size: 0.78rem; font-weight: 700; border: 1px solid;
}
.party-chip.sm { font-size: 0.72rem; padding: 0.15rem 0.45rem; }

.turnout-chip { display: flex; align-items: center; gap: 0.5rem; min-width: 80px; }
.to-bar { height: 6px; border-radius: 3px; background: var(--clr-primary); flex-shrink: 0; }
.to-val { font-size: 0.78rem; font-weight: 600; white-space: nowrap; }

/* Detail Panel */
.detail-panel { padding: 1.5rem; }
.dp-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
.dp-title { font-size: 1.1rem; }
.dp-close { background: var(--clr-surface2); border: 1px solid var(--clr-border); border-radius: 6px; padding: 0.3rem 0.6rem; font-size: 0.9rem; }
.dp-close:hover { background: #fee2e2; color: var(--clr-red); }
.dp-body { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }
.dp-stat { display: flex; flex-direction: column; gap: 0.2rem; }
.dp-stat-label { font-size: 0.72rem; color: var(--clr-text-muted); text-transform: uppercase; letter-spacing: 0.07em; }
.dp-stat-value { font-size: 1rem; font-weight: 700; }

.dp-margin-bar { }
.dmb-label { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.07em; color: var(--clr-text-muted); margin-bottom: 0.5rem; }
.dmb-bar-wrap { display: flex; height: 12px; border-radius: 6px; overflow: hidden; gap: 2px; }
.dmb-bar { border-radius: 6px; }
.dmb-legend { display: flex; justify-content: space-between; font-size: 0.75rem; margin-top: 0.4rem; color: var(--clr-text-muted); }

.panel-slide-enter-active, .panel-slide-leave-active { transition: all 0.3s ease; }
.panel-slide-enter-from { opacity: 0; transform: translateY(12px); }
.panel-slide-leave-to { opacity: 0; transform: translateY(12px); }
</style>
