<template>
  <nav class="elect-nav" :class="{ scrolled: isScrolled }">
    <div class="nav-inner">
      <router-link to="/" class="nav-brand">
        <div class="brand-icon-wrap">
          <span class="brand-icon">🗳️</span>
        </div>
        <div class="brand-text-wrap">
          <span class="brand-name">ElectViz</span>
          <span class="brand-sub">India Election Insights</span>
        </div>
      </router-link>

      <div class="nav-links">
        <router-link to="/" exact-active-class="active" class="nav-link">Dashboard</router-link>
        <router-link to="/constituency" active-class="active" class="nav-link">Constituencies</router-link>
        <router-link to="/parties" active-class="active" class="nav-link">Parties</router-link>
        <router-link to="/trends" active-class="active" class="nav-link">Trends</router-link>
      </div>

      <div class="nav-right">
        <span class="badge badge-live">LIVE RESULTS</span>
        <select v-model="store.selectedYear" class="year-select">
          <option v-for="y in store.years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useElectionStore } from '../stores/electionStore'

const store = useElectionStore()
const isScrolled = ref(false)
const handleScroll = () => { isScrolled.value = window.scrollY > 10 }
onMounted(() => window.addEventListener('scroll', handleScroll))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<style scoped>
.elect-nav {
  position: sticky; top: 0; z-index: 100;
  background: rgba(255,255,255,0.85);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--clr-border);
  padding: 0.75rem 1.5rem;
  transition: var(--transition);
}
.elect-nav.scrolled {
  box-shadow: var(--shadow-sm);
}
.nav-inner {
  max-width: 1280px; margin: 0 auto;
  display: flex; align-items: center; gap: 1.5rem;
}
.nav-brand { display: flex; align-items: center; gap: 0.65rem; text-decoration: none; }
.brand-icon-wrap {
  width: 36px; height: 36px; border-radius: 10px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.1rem;
  box-shadow: 0 2px 8px rgba(37,99,235,0.3);
}
.brand-text-wrap { display: flex; flex-direction: column; line-height: 1.2; }
.brand-name { font-size: 1.05rem; font-weight: 800; color: var(--clr-text); }
.brand-sub { font-size: 0.65rem; color: var(--clr-text-muted); font-weight: 500; letter-spacing: 0.03em; }

.nav-links { flex: 1; display: flex; justify-content: center; gap: 0.25rem; }
.nav-link {
  padding: 0.45rem 1rem; border-radius: var(--radius-sm);
  font-size: 0.875rem; font-weight: 600; color: var(--clr-text-muted);
  transition: var(--transition); text-decoration: none;
}
.nav-link:hover { background: var(--clr-surface2); color: var(--clr-text); }
.nav-link.active { background: var(--clr-primary-light); color: var(--clr-primary); }

.nav-right { display: flex; align-items: center; gap: 0.75rem; margin-left: auto; }
.year-select {
  padding: 0.35rem 0.75rem; border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-sm); background: var(--clr-surface);
  font-family: inherit; font-size: 0.85rem; font-weight: 600;
  color: var(--clr-text); cursor: pointer;
}
.year-select:focus { outline: none; border-color: var(--clr-primary); }
</style>
