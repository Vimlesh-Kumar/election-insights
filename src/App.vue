<template>
  <div id="app-root">
    <ElectNav />

    <!-- API Source Banner -->
    <div class="source-banner" :class="bannerClass" v-if="store.dataSource !== 'loading'">
      <span class="sb-icon">{{ bannerIcon }}</span>
      <span class="sb-text">{{ bannerText }}</span>
      <span class="sb-time" v-if="store.lastFetched">
        Updated {{ formatTime(store.lastFetched) }}
      </span>
      <button class="sb-refresh" @click="store.loadAll()" title="Refresh data">↻</button>
    </div>

    <!-- Loading overlay on first load -->
    <div class="global-loading" v-if="store.loading && !store.lastFetched">
      <div class="gl-spinner"></div>
      <div class="gl-text">Loading from Election Commission of India…</div>
    </div>

    <router-view v-slot="{ Component }">
      <transition name="page" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import ElectNav from './components/ElectNav.vue'
import { useElectionStore } from './stores/electionStore'

const store = useElectionStore()

onMounted(async () => {
  await store.loadAll()
  store.checkStatus()
})

const bannerClass = computed(() => ({
  'banner-api': store.dataSource === 'data.gov.in' || store.dataSource === 'eci-static',
  'banner-static': store.dataSource === 'static' || store.dataSource === 'eci-static-final',
  'banner-live': store.dataSource === 'eci-live-scrape',
}))

const bannerIcon = computed(() => {
  if (store.dataSource?.includes('live')) return '🟢'
  if (store.dataSource === 'data.gov.in') return '🔵'
  if (store.dataSource === 'static') return '🟡'
  return '⚪'
})

const bannerText = computed(() => {
  if (store.dataSource?.includes('live')) return 'Live ECI data – results.eci.gov.in'
  if (store.dataSource === 'data.gov.in') return 'data.gov.in OGD API – official government data'
  if (store.dataSource === 'eci-static' || store.dataSource === 'api') return 'Official ECI 2024 Lok Sabha final results'
  return 'Official ECI 2024 results (static fallback – backend offline)'
})

const formatTime = (iso) => {
  const d = new Date(iso)
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
#app-root { min-height: 100vh; display: flex; flex-direction: column; }

/* Source Banner */
.source-banner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 1.5rem;
  font-size: 0.78rem;
  font-weight: 500;
}
.banner-api { background: #eff6ff; border-bottom: 1px solid #bfdbfe; color: #1d4ed8; }
.banner-static { background: #fffbeb; border-bottom: 1px solid #fde68a; color: #92400e; }
.banner-live { background: #f0fdf4; border-bottom: 1px solid #bbf7d0; color: #166534; animation: pulse 2s ease infinite; }
.sb-icon { font-size: 0.9rem; }
.sb-time { margin-left: 1rem; color: inherit; opacity: 0.7; }
.sb-refresh {
  margin-left: auto;
  background: transparent; border: 1px solid currentColor; border-radius: 50%;
  width: 22px; height: 22px; font-size: 0.85rem; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: inherit; opacity: 0.7; transition: all 0.2s;
}
.sb-refresh:hover { opacity: 1; transform: rotate(180deg); }

/* Global Loading */
.global-loading {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(248, 250, 252, 0.9);
  backdrop-filter: blur(8px);
  display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 1rem;
}
.gl-spinner {
  width: 40px; height: 40px; border-radius: 50%;
  border: 3px solid #e2e8f0;
  border-top-color: #2563eb;
  animation: spin 0.8s linear infinite;
}
.gl-text { font-size: 0.9rem; color: #64748b; font-weight: 500; }

@keyframes spin { to { transform: rotate(360deg); } }
@keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.85; } }
</style>
