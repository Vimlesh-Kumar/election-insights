<template>
  <main class="trends-view">
    <div class="tv-inner">
      <div class="tv-header">
        <h1 class="page-title">📈 Election Trends & Analytics</h1>
        <p class="page-sub">Historical patterns, voter behavior, and key election insights since 2004</p>
      </div>

      <!-- Turnout trend -->
      <div class="trend-card card">
        <div class="card-header">
          <h2 class="card-title">📊 Voter Turnout Trend (2004–2024)</h2>
          <span class="badge badge-info">20 years</span>
        </div>
        <div class="turnout-chart">
          <div class="tc-bars">
            <div class="tcb-item" v-for="yr in store.turnoutByYear" :key="yr.year">
              <div class="tcb-bar-wrap">
                <div
                  class="tcb-bar"
                  :style="{ height: (yr.turnout / 75 * 180) + 'px', background: getTurnoutColor(yr.turnout) }"
                >
                  <span class="tcb-val">{{ yr.turnout }}%</span>
                </div>
              </div>
              <div class="tcb-yr">{{ yr.year }}</div>
            </div>
          </div>
          <div class="tc-insight">
            <span class="ins-icon">💡</span>
            <span>Voter turnout peaked at <strong>67.1%</strong> in 2019 — the highest since independence. 2024 saw slight decline to 65.8%.</span>
          </div>
        </div>
      </div>

      <!-- Key Trend Metrics -->
      <div class="metrics-grid">
        <div class="metric-card card" v-for="m in trendMetrics" :key="m.title">
          <div class="mc-top">
            <span class="mc-icon">{{ m.icon }}</span>
            <span class="mc-trend" :class="m.positive ? 'up' : 'down'">
              {{ m.positive ? '↑' : '↓' }} {{ m.change }}
            </span>
          </div>
          <div class="mc-value">{{ m.value }}</div>
          <div class="mc-title">{{ m.title }}</div>
          <div class="mc-desc">{{ m.desc }}</div>
        </div>
      </div>

      <!-- Seat Swing Chart -->
      <div class="swing-card card">
        <div class="card-header">
          <h2 class="card-title">🔄 Major Party Seat Swings (2019 → 2024)</h2>
        </div>
        <div class="swing-list">
          <div class="swing-item" v-for="p in swingData" :key="p.name">
            <div class="si-party">
              <span class="si-symbol">{{ p.symbol }}</span>
              <span class="si-name">{{ p.name }}</span>
            </div>
            <div class="si-bars">
              <div class="sib-row">
                <span class="sib-yr">2019</span>
                <div class="sib-wrap">
                  <div class="sib-fill" :style="{ width: (p.seats2019 / 3.03) + '%', background: p.color + 'aa' }"></div>
                </div>
                <span class="sib-val">{{ p.seats2019 }}</span>
              </div>
              <div class="sib-row">
                <span class="sib-yr">2024</span>
                <div class="sib-wrap">
                  <div class="sib-fill" :style="{ width: (p.seats2024 / 3.03) + '%', background: p.color }"></div>
                </div>
                <span class="sib-val">{{ p.seats2024 }}</span>
              </div>
            </div>
            <div class="si-swing" :class="p.seats2024 > p.seats2019 ? 'swing-up' : 'swing-down'">
              {{ p.seats2024 > p.seats2019 ? '+' : '' }}{{ p.seats2024 - p.seats2019 }}
            </div>
          </div>
        </div>
      </div>

      <!-- Insights Cards -->
      <div class="insight-section">
        <h2 class="section-h2">🔍 Key Insights</h2>
        <div class="insights-grid">
          <div class="insight-card card" v-for="ins in keyInsights" :key="ins.title">
            <div class="ic-icon" :style="{ background: ins.bg }">{{ ins.icon }}</div>
            <h3 class="ic-title">{{ ins.title }}</h3>
            <p class="ic-desc">{{ ins.desc }}</p>
            <div class="ic-tag">{{ ins.tag }}</div>
          </div>
        </div>
      </div>

      <!-- Women Representation -->
      <div class="women-card card">
        <div class="card-header">
          <h2 class="card-title">👩 Women Representation in Lok Sabha</h2>
        </div>
        <div class="women-bars">
          <div class="wb-item" v-for="w in womenData" :key="w.year">
            <span class="wb-yr">{{ w.year }}</span>
            <div class="wb-wrap">
              <div class="wb-fill" :style="{ width: (w.count / 100 * 100) + '%', background: '#ec4899' }"></div>
              <span class="wb-val">{{ w.count }} MPs ({{ w.pct }}%)</span>
            </div>
          </div>
        </div>
        <div class="women-note">
          📝 Women's Reservation Bill (33% quota) passed in 2023, will be implemented after delimitation.
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { useElectionStore } from '../stores/electionStore'

const store = useElectionStore()

const getTurnoutColor = (t) => t >= 66 ? '#16a34a' : t >= 62 ? '#2563eb' : '#f59e0b'

const trendMetrics = [
  { icon: '📊', title: 'Avg Turnout (5 yrs)', value: '64.7%', change: '6.6%', positive: true, desc: 'Highest in democratic history since 2014', },
  { icon: '🏆', title: 'BJP Dominance', value: '3 Terms', change: '10 yrs', positive: true, desc: 'Consecutive majority from 2014–2024' },
  { icon: '📈', title: 'Opposition Resurgence', value: '+91 seats', change: '91', positive: true, desc: 'INC went from 52 to 99 seats in 2024' },
  { icon: '🗺️', title: 'South India Swing', value: 'INDIA Bloc', change: 'key', positive: false, desc: 'Southern states tilted away from NDA in 2024' },
]

const swingData = [
  { name: 'BJP', symbol: '🪷', color: '#f97316', seats2019: 303, seats2024: 240 },
  { name: 'INC', symbol: '✋', color: '#22c55e', seats2019: 52, seats2024: 99 },
  { name: 'SP', symbol: '🚲', color: '#e11d48', seats2019: 5, seats2024: 37 },
  { name: 'TMC', symbol: '🌸', color: '#0ea5e9', seats2019: 22, seats2024: 29 },
  { name: 'BSP', symbol: '🐘', color: '#7c3aed', seats2019: 10, seats2024: 0 },
]

const keyInsights = [
  { icon: '🧊', title: 'NOTA & Low Margins', desc: 'Over 5.9 Cr votes went to NOTA (None of the Above) — a record, signaling voter dissatisfaction in 142 constituencies decided by <5% margin.', bg: '#eff6ff', tag: 'Voter Behavior' },
  { icon: '📱', title: 'Youth Wave', desc: '18–35 age group showed highest turnout at 71.2% in urban centers, driven by social media campaigning and awareness drives.', bg: '#f0fdf4', tag: 'Demographics' },
  { icon: '🌾', title: 'Rural vs Urban Split', desc: 'NDA dominated rural constituencies (58% win rate) while INDIA alliance won urban centers in Maharashtra, Delhi, UP at higher rates.', bg: '#fff7ed', tag: 'Geographic' },
  { icon: '💸', title: 'Money in Politics', desc: 'Total election expenditure crossed ₹1.35 lakh crore — a 45% increase over 2019, the most expensive election globally in 2024.', bg: '#fdf4ff', tag: 'Finance' },
  { icon: '⚖️', title: 'Coalition Dynamics', desc: 'NDA needed coalition partners to cross 272 mark — BJP alone won 240, below majority. Regional allies like TDP (16), JD(U) (12) became kingmakers.', bg: '#f0fdf4', tag: 'Coalition' },
  { icon: '🗺️', title: 'State-wise Winners', desc: 'NDA swept Gujarat (26/26), Rajasthan (25/25). INDIA swept Tamil Nadu (39/39). Most contested: Uttar Pradesh (80 seats, split results).', bg: '#eff6ff', tag: 'Regional' },
]

const womenData = [
  { year: 2004, count: 45, pct: 8.3 },
  { year: 2009, count: 59, pct: 10.9 },
  { year: 2014, count: 62, pct: 11.4 },
  { year: 2019, count: 78, pct: 14.4 },
  { year: 2024, count: 74, pct: 13.6 },
]
</script>

<style scoped>
.trends-view { flex: 1; padding: 1.75rem 1.5rem; }
.tv-inner { max-width: 1280px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem; }
.page-title { font-size: 1.65rem; margin-bottom: 0.25rem; }
.page-sub { color: var(--clr-text-muted); font-size: 0.875rem; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
.card-title { font-size: 1rem; font-weight: 700; }

/* Turnout Chart */
.trend-card { padding: 1.5rem; }
.turnout-chart { }
.tc-bars { display: flex; align-items: flex-end; gap: 2rem; justify-content: center; padding: 1rem 0; min-height: 220px; }
.tcb-item { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
.tcb-bar-wrap { display: flex; align-items: flex-end; height: 180px; }
.tcb-bar {
  width: 56px; border-radius: 8px 8px 0 0;
  display: flex; align-items: flex-start; justify-content: center;
  padding-top: 0.4rem; transition: height 0.8s ease;
  min-height: 20px;
}
.tcb-val { font-size: 0.72rem; font-weight: 700; color: white; writing-mode: horizontal-tb; }
.tcb-yr { font-size: 0.82rem; font-weight: 700; color: var(--clr-text-muted); }
.tc-insight {
  display: flex; align-items: flex-start; gap: 0.75rem;
  background: var(--clr-primary-light); border: 1px solid #bfdbfe;
  border-radius: var(--radius-sm); padding: 0.75rem 1rem;
  font-size: 0.875rem; color: var(--clr-text-muted); margin-top: 1rem;
}
.tc-insight strong { color: var(--clr-text); }
.ins-icon { font-size: 1.1rem; flex-shrink: 0; margin-top: 0.1rem; }

/* Metrics */
.metrics-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
.metric-card { padding: 1.25rem; }
.mc-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem; }
.mc-icon { font-size: 1.5rem; }
.mc-trend { font-size: 0.8rem; font-weight: 700; }
.mc-trend.up { color: var(--clr-green); }
.mc-trend.down { color: var(--clr-red); }
.mc-value { font-size: 1.6rem; font-weight: 800; margin-bottom: 0.25rem; }
.mc-title { font-size: 0.875rem; font-weight: 700; margin-bottom: 0.25rem; }
.mc-desc { font-size: 0.78rem; color: var(--clr-text-muted); line-height: 1.5; }

/* Swing */
.swing-card { padding: 1.5rem; }
.swing-list { display: flex; flex-direction: column; gap: 1.25rem; }
.swing-item { display: flex; align-items: center; gap: 1.25rem; }
.si-party { display: flex; align-items: center; gap: 0.5rem; min-width: 80px; }
.si-symbol { font-size: 1.2rem; }
.si-name { font-size: 0.875rem; font-weight: 700; }
.si-bars { flex: 1; display: flex; flex-direction: column; gap: 0.35rem; }
.sib-row { display: flex; align-items: center; gap: 0.5rem; }
.sib-yr { font-size: 0.7rem; color: var(--clr-text-muted); width: 30px; }
.sib-wrap { flex: 1; height: 14px; background: var(--clr-surface2); border-radius: 7px; overflow: hidden; }
.sib-fill { height: 14px; border-radius: 7px; transition: width 0.8s ease; }
.sib-val { font-size: 0.78rem; font-weight: 700; width: 32px; text-align: right; }
.si-swing { font-size: 1rem; font-weight: 800; min-width: 50px; text-align: right; }
.swing-up { color: var(--clr-green); }
.swing-down { color: var(--clr-red); }

/* Insights */
.section-h2 { font-size: 1.2rem; margin-bottom: 1rem; font-weight: 700; }
.insights-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.25rem; }
.insight-card { padding: 1.25rem; transition: var(--transition); }
.insight-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
.ic-icon {
  width: 40px; height: 40px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.25rem; margin-bottom: 0.85rem;
}
.ic-title { font-size: 0.95rem; font-weight: 700; margin-bottom: 0.5rem; }
.ic-desc { font-size: 0.82rem; color: var(--clr-text-muted); line-height: 1.6; margin-bottom: 0.75rem; }
.ic-tag {
  display: inline-block; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.06em;
  text-transform: uppercase; background: var(--clr-surface2); color: var(--clr-text-muted);
  padding: 0.15rem 0.5rem; border-radius: 4px;
}

/* Women */
.women-card { padding: 1.5rem; }
.women-bars { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1rem; }
.wb-item { display: flex; align-items: center; gap: 1rem; }
.wb-yr { font-size: 0.82rem; font-weight: 700; width: 38px; color: var(--clr-text-muted); }
.wb-wrap { flex: 1; height: 28px; background: var(--clr-surface2); border-radius: 6px; overflow: hidden; position: relative; }
.wb-fill { height: 28px; border-radius: 6px; display: flex; align-items: center; transition: width 0.8s ease; }
.wb-val { position: absolute; left: 0.5rem; top: 50%; transform: translateY(-50%); font-size: 0.75rem; font-weight: 700; color: white; white-space: nowrap; }
.women-note {
  font-size: 0.82rem; color: var(--clr-text-muted); background: #fdf4ff;
  border: 1px solid #e9d5ff; border-radius: var(--radius-sm);
  padding: 0.75rem 1rem; line-height: 1.5;
}
</style>
